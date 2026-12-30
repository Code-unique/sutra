import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Post } from "@/models/Post";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    await connectDB();
    const { id } = await params;

    const post = await Post.findById(id).lean();
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if ((post as any).status !== "approved") {
      return NextResponse.json({ error: "Not approved" }, { status: 400 });
    }

    const likedBy = ((post as any).likedBy ?? []) as any[];
    const liked = likedBy.some((uid) => String(uid) === String(user._id));

    if (liked) {
      await Post.updateOne({ _id: id }, { $pull: { likedBy: user._id } });
    } else {
      await Post.updateOne({ _id: id }, { $addToSet: { likedBy: user._id } });
    }

    const updated = await Post.findById(id).select("likedBy").lean();
    return NextResponse.json({
      liked: !liked,
      count: ((updated as any)?.likedBy ?? []).length,
    });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}