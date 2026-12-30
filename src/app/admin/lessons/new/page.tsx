import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import { Lesson } from "@/models/Lesson";
import LessonForm from "@/components/admin/lesson-form";
import PageHeader from "@/components/shared/page-header";

async function Loader() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const classes = await ClassModel.find().select("_id title").lean();
  const list = classes.map((c: any) => ({ _id: String(c._id), title: c.title }));

  if (list.length === 0) {
    return (
      <div className="card p-6">
        <p className="text-muted-foreground">Create a class first.</p>
        <a href="/admin/classes/new" className="btn btn-primary mt-4 inline-flex">+ Create class</a>
      </div>
    );
  }

  const all = await Lesson.find().select("_id title kind parentId classId").lean();
  const map = new Map(all.map((l: any) => [String(l._id), l]));

  function depthOf(id: string): number {
    let d = 0, cur: any = map.get(id);
    while (cur?.parentId) {
      d++;
      cur = map.get(String(cur.parentId));
      if (!cur) break;
    }
    return d;
  }

  const parents = all.map((l: any) => ({
    _id: String(l._id),
    title: l.title,
    kind: l.kind,
    classId: String(l.classId),
    depth: depthOf(String(l._id)),
  }));
  parents.sort((a: any, b: any) => a.depth - b.depth || a.title.localeCompare(b.title));

  return <LessonForm classes={list} parents={parents} />;
}

export default function NewLessonPage() {
  return (
    <>
      <PageHeader label="Lessons" title="New item" backHref="/admin/lessons" backLabel="Back to lessons" />
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}><Loader /></Suspense>
    </>
  );
}