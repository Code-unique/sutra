import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import { Lesson } from "@/models/Lesson";
import { Progress } from "@/models/Progress";
import { Enrollment } from "@/models/Enrollment";
import { buildTree, flattenWatchable } from "@/lib/lesson-tree";
import LessonTree from "@/components/learn/lesson-tree";

async function Detail({ paramsPromise }: { paramsPromise: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await paramsPromise;
  const user = await getCurrentUser();
  if (!user) redirect("/");

  await connectDB();
  const cls = await ClassModel.findOne({ slug }).lean();
  if (!cls) notFound();

  const enrollment = await Enrollment.findOne({ userId: user._id, classId: cls._id }).lean();
  if (!enrollment || (enrollment as any).status !== "active") {
    redirect(`/classes/${slug}`);
  }

  const lessons = await Lesson.find({ classId: cls._id, published: true }).lean();
  const tree = buildTree(lessons);
  const flat = flattenWatchable(tree);

  const progress = await Progress.find({ userId: user._id, classId: cls._id }).lean();
  const doneSet = new Set(progress.map((p: any) => String(p.lessonId)));

  const total = flat.length;
  const completed = flat.filter((l) => doneSet.has(l._id)).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <>
      <Link href="/learn" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft className="w-4 h-4" /> My classes
      </Link>

      <div className="mb-8">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          {(cls as any).level} · {(cls as any).duration}
        </p>
        <h1 className="font-serif text-2xl md:text-4xl text-foreground mb-3 leading-tight">
          {(cls as any).title}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl line-clamp-2">
          {(cls as any).description}
        </p>
      </div>

      {/* Progress — always visible, sticky on mobile */}
      <div className="card p-4 mb-8">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Progress</p>
          <p className="font-serif text-3xl text-foreground leading-none">{percent}%</p>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          {completed} of {total} lessons completed
        </p>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full ${percent === 100 ? "bg-green-600" : "bg-primary"} transition-all`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <h2 className="font-serif text-xl md:text-2xl text-foreground mb-4">Lessons</h2>
      {tree.length === 0 ? (
        <p className="text-muted-foreground">Lessons coming soon.</p>
      ) : (
        <LessonTree nodes={tree} completedIds={doneSet} canWatch={true} enrollState="active" />
      )}
    </>
  );
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="pt-24 md:pt-32 pb-8 md:pb-20 px-4 md:px-6">
      <div className="container mx-auto max-w-5xl">
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <Detail paramsPromise={params} />
        </Suspense>
      </div>
    </div>
  );
}