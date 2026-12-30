import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ImageIcon } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { User } from "@/models/User";
import { ClassModel } from "@/models/Class";
import { getCurrentUser } from "@/lib/auth";
import PageHeader from "@/components/shared/page-header";
import EmptyState from "@/components/shared/empty-state";
import GalleryClient from "@/components/gallery/gallery-client";

async function Feed() {
  await connection();
  await connectDB();

  const viewer = await getCurrentUser();

  const [posts, classes] = await Promise.all([
    Post.find({ status: "approved" }).sort({ createdAt: -1 }).limit(80).lean(),
    ClassModel.find({ active: true }).select("_id title").sort({ order: 1 }).lean(),
  ]);

  if (!posts.length) {
    return (
      <EmptyState
        icon={ImageIcon}
        title="No approved posts yet"
        description="Student work will appear here as it gets approved."
        action={
          <Link href="/upload" className="btn btn-primary inline-flex">
            Share your work
          </Link>
        }
      />
    );
  }

  const userIds = [...new Set(posts.map((p: any) => String(p.userId)))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("_id firstName lastName email avatar")
    .lean();
  const userMap = new Map(users.map((u: any) => [String(u._id), u]));

  const list = posts.map((p: any) => {
    const u: any = userMap.get(String(p.userId));
    const likedBy = (p.likedBy ?? []) as any[];
    const liked = viewer ? likedBy.some((id) => String(id) === String(viewer._id)) : false;
    return {
      _id: String(p._id),
      imageUrl: p.imageUrl,
      caption: p.caption ?? "",
      likes: likedBy.length,
      liked,
      classId: p.classId ? String(p.classId) : null,
      author: {
        name:
          [u?.firstName, u?.lastName].filter(Boolean).join(" ") ||
          u?.email?.split("@")[0] ||
          "Student",
        avatar: u?.avatar ?? "",
      },
      createdAt: p.createdAt,
    };
  });

  const classList = classes.map((c: any) => ({ _id: String(c._id), title: c.title }));

  return <GalleryClient posts={list} classes={classList} />;
}

export default function GalleryPage() {
  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 px-4 md:px-6">
      <div className="w-full max-w-7xl mx-auto">
        <PageHeader
          label="Studio"
          title="Student work"
          subtitle="Real photos, uploaded by real students — approved by admin."
          action={
            <Link href="/upload" className="btn btn-primary text-sm">
              + Share work
            </Link>
          }
        />
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <Feed />
        </Suspense>
      </div>
    </div>
  );
}