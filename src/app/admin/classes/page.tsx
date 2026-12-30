import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import PageHeader from "@/components/shared/page-header";

export const instant = false;

async function ClassList() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const classes = await ClassModel.find().sort({ order: 1 }).lean();

  return (
    <>
      <PageHeader
        label="Programs"
        title="Classes"
        subtitle="Create and manage the academy's program catalog."
        action={<Link href="/admin/classes/new" className="btn btn-primary">+ New class</Link>}
      />

      {classes.length === 0 ? (
        <p className="text-muted-foreground">No classes yet. Create your first one.</p>
      ) : (
        <div className="border-t border-border">
          {classes.map((c: any) => (
            <Link
              key={String(c._id)}
              href={`/admin/classes/${c._id}`}
              className="grid grid-cols-12 items-center gap-4 py-4 border-b border-border hover:bg-muted/40 px-2 -mx-2 rounded"
            >
              <div className="col-span-1 text-xs font-mono text-muted-foreground">{c.order}</div>
              <div className="col-span-7">
                <p className="font-medium text-foreground">{c.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{c.level} · {c.duration}</p>
              </div>
              <div className="col-span-3 text-xs text-muted-foreground">/{c.slug}</div>
              <div className="col-span-1 text-right">
                <span className={`text-xs px-2 py-0.5 rounded-full ${c.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                  {c.active ? "active" : "draft"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export default function AdminClassesPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <ClassList />
    </Suspense>
  );
}