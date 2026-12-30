import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { UserButton } from "@clerk/nextjs";
import { getCurrentUser } from "@/lib/auth";
import { getDisplayName } from "@/lib/utils-roles";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import PageHeader from "@/components/shared/page-header";
import MyPosts from "@/components/profile/my-posts";

async function Profile() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");

  await connectDB();
  const posts = await Post.find({ userId: user._id }).sort({ createdAt: -1 }).limit(60).lean();

  const myPosts = posts.map((p: any) => ({
    _id: String(p._id),
    imageUrl: p.imageUrl,
    caption: p.caption ?? "",
    status: p.status,
    createdAt: p.createdAt,
  }));

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        <div className="card p-5">
          <div className="flex items-center gap-4 mb-4">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-14 h-14 rounded-full object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-muted" />
            )}
            <div className="min-w-0">
              <p className="font-serif text-xl text-foreground truncate">{getDisplayName(user)}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
          <div className="pt-3 border-t border-border flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">Role</span>
            <span className="text-sm font-medium text-foreground capitalize">{user.role}</span>
          </div>
        </div>

        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Account</p>
          <p className="text-sm text-muted-foreground mb-4">
            Update your name, email, and picture via Clerk.
          </p>
          <UserButton showName />
        </div>
      </div>

      <div className="flex items-end justify-between mb-4">
        <h2 className="font-serif text-2xl text-foreground">My posts</h2>
        <Link href="/upload" className="btn btn-primary text-sm">+ New post</Link>
      </div>

      <MyPosts posts={myPosts} />
    </>
  );
}

export default function ProfilePage() {
  return (
    <div className="pt-24 md:pt-32 pb-8 md:pb-20 px-4 md:px-6">
      <div className="w-full max-w-5xl mx-auto">
        <PageHeader
          label="Account"
          title="Your profile"
          backHref="/dashboard"
          backLabel="Back to dashboard"
        />
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <Profile />
        </Suspense>
      </div>
    </div>
  );
}