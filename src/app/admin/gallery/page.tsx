import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { User } from "@/models/User";
import PageHeader from "@/components/shared/page-header";
import GalleryModeration from "@/components/admin/gallery-moderation";

async function Loader() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();

  const [pending, recent] = await Promise.all([
    Post.find({ status: "pending" }).sort({ createdAt: 1 }).lean(),
    Post.find({ status: { $in: ["approved", "rejected"] } })
      .sort({ decidedAt: -1 })
      .limit(40)
      .lean(),
  ]);

  const allIds = [...pending, ...recent].map((p) => p.userId);
  const userIds = [...new Set(allIds.map((id) => String(id)))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("_id firstName lastName email avatar")
    .lean();
  const userMap = new Map(users.map((u: any) => [String(u._id), u]));

  function enrich(p: any) {
    const u: any = userMap.get(String(p.userId));
    return {
      _id: String(p._id),
      imageUrl: p.imageUrl,
      caption: p.caption ?? "",
      status: p.status,
      createdAt: p.createdAt,
      author: {
        name:
          [u?.firstName, u?.lastName].filter(Boolean).join(" ") ||
          u?.email?.split("@")[0] ||
          "Student",
        avatar: u?.avatar ?? "",
      },
    };
  }

  return (
    <GalleryModeration
      pending={pending.map(enrich)}
      recent={recent.map(enrich)}
    />
  );
}

export default function AdminGalleryPage() {
  return (
    <>
      <PageHeader
        label="Studio"
        title="Gallery"
        subtitle="Approve or reject student photo posts."
      />
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Loader />
      </Suspense>
    </>
  );
}