import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireUser, requireAdmin, getCurrentUser } from "@/lib/auth";
import { Post } from "@/models/Post";
import { User } from "@/models/User";

export async function GET(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const scope = url.searchParams.get("scope");
    const classId = url.searchParams.get("classId");
    const limit = Math.min(Number(url.searchParams.get("limit")) || 40, 100);

    const filter: any = {};
    if (scope === "pending") {
      await requireAdmin();
      filter.status = "pending";
    } else if (scope === "mine") {
      const user = await requireUser();
      filter.userId = user._id;
    } else {
      filter.status = "approved";
    }
    if (classId) filter.classId = classId;

    const posts = await Post.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
    const viewer = await getCurrentUser();

    return NextResponse.json({ posts: await enrichPosts(posts, viewer?._id) });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    await connectDB();
    const body = await req.json();
    const { imageUrl, publicId, width, height, bytes, caption, classId } = body || {};
    if (!imageUrl || !publicId) {
      return NextResponse.json({ error: "Missing image fields" }, { status: 400 });
    }
    const post = await Post.create({
      userId: user._id,
      classId: classId || null,
      imageUrl,
      publicId,
      width: width || 0,
      height: height || 0,
      bytes: bytes || 0,
      caption: caption ? String(caption).slice(0, 280) : "",
      status: "pending",
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}

async function enrichPosts(posts: any[], viewerId?: any) {
  if (!posts.length) return [];
  const userIds = [...new Set(posts.map((p) => String(p.userId)))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("_id firstName lastName email avatar")
    .lean();
  const userMap = new Map(users.map((u: any) => [String(u._id), u]));
  return posts.map((p) => {
    const u: any = userMap.get(String(p.userId));
    const likedBy = (p.likedBy ?? []) as any[];
    const liked = viewerId ? likedBy.some((id) => String(id) === String(viewerId)) : false;
    return {
      _id: String(p._id),
      imageUrl: p.imageUrl,
      caption: p.caption ?? "",
      width: p.width,
      height: p.height,
      bytes: p.bytes,
      status: p.status,
      classId: p.classId ? String(p.classId) : null,
      likes: likedBy.length,
      liked,
      createdAt: p.createdAt,
      author: {
        name:
          [u?.firstName, u?.lastName].filter(Boolean).join(" ") ||
          u?.email?.split("@")[0] ||
          "Student",
        avatar: u?.avatar ?? "",
      },
    };
  });
}