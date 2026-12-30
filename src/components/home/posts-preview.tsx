import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import GalleryGrid from "@/components/gallery/gallery-grid";

export default async function PostsPreview() {
  await connection();
  await connectDB();
  const viewer = await getCurrentUser();

  const posts = await Post.find({ status: "approved" })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  if (!posts.length) return null;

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
      caption: p.caption,
      likes: likedBy.length,
      liked,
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

  return (
    <section id="studio" className="py-20 md:py-32 bg-muted/20 border-t border-border/50">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-14 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3 md:mb-4">
              <div className="h-px w-10 md:w-12 bg-primary" />
              <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Live from the studio
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-6xl tracking-tight text-foreground">
              From our students.
            </h2>
          </div>
          <Link
            href="/gallery"
            className="group inline-flex items-center gap-2 text-sm text-foreground border-b border-foreground pb-1 hover:text-primary hover:border-primary transition-colors whitespace-nowrap"
          >
            View full gallery
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
        <GalleryGrid posts={list} compact />
      </div>
    </section>
  );
}