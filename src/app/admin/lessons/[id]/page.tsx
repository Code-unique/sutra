import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import { ClassModel } from "@/models/Class";
import LessonForm from "@/components/admin/lesson-form";
import PageHeader from "@/components/shared/page-header";

async function Loader({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  await connection();
  const { id } = await paramsPromise;
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const lesson = await Lesson.findById(id).lean();
  if (!lesson) notFound();

  const classes = await ClassModel.find().select("_id title").lean();
  const list = classes.map((c: any) => ({ _id: String(c._id), title: c.title }));

  const all = await Lesson.find({ _id: { $ne: id } }).select("_id title kind parentId classId").lean();
  const map = new Map(all.map((l: any) => [String(l._id), l]));

  function depthOf(pid: string): number {
    let d = 0, cur: any = map.get(pid);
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

  return (
    <LessonForm
      initial={JSON.parse(JSON.stringify(lesson))}
      classes={list}
      parents={parents}
    />
  );
}

export default function EditLessonPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <PageHeader label="Lessons" title="Edit item" backHref="/admin/lessons" backLabel="Back to lessons" />
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Loader paramsPromise={params} />
      </Suspense>
    </>
  );
}