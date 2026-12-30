import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import { cloudinaryFull } from "@/lib/cloudinary-url";
import PostLikeButton from "@/components/gallery/post-like-button";

async function Detail({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  await connection();
  const { id } = await paramsPromise;

  await connectDB();
  const post = await Post.findById(id).lean();
  if (!post) notFound();
  if ((post as any).status !== "approved") notFound();

  const viewer = await getCurrentUser();

  const u = await User.findById((post as any).userId)
    .select("firstName lastName email avatar")
    .lean();

  const authorName =
    [(u as any)?.firstName, (u as any)?.lastName].filter(Boolean).join(" ") ||
    (u as any)?.email?.split("@")[0] ||
    "Student";

  const likedBy = ((post as any).likedBy ?? []) as any[];
  const liked = viewer ? likedBy.some((uid) => String(uid) === String(viewer._id)) : false;

  return (
    <>
      <Link
        href="/gallery"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to gallery
      </Link>

      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3">
          <div className="rounded-lg overflow-hidden bg-muted">
            <img
              src={cloudinaryFull((post as any).imageUrl, 1400)}
              alt={(post as any).caption || "Student work"}
              className="w-full h-auto"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="card p-5 sticky top-24">
            <div className="flex items-center gap-3 mb-4">
              {(u as any)?.avatar ? (
                <img
                  src={(u as any).avatar}
                  alt=""
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-muted" />
              )}
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">{authorName}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date((post as any).createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {(post as any).caption && (
              <p className="text-sm text-foreground leading-relaxed mb-4 whitespace-pre-wrap">
                {(post as any).caption}
              </p>
            )}

            <div className="pt-4 border-t border-border">
              <PostLikeButton
                postId={String((post as any)._id)}
                initialCount={likedBy.length}
                initialLiked={liked}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 px-4 md:px-6">
      <div className="w-full max-w-5xl mx-auto">
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <Detail paramsPromise={params} />
        </Suspense>
      </div>
    </div>
  );
}