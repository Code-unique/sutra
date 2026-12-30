import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import { Lesson } from "@/models/Lesson";
import { getCurrentUser } from "@/lib/auth";
import { Progress } from "@/models/Progress";
import { Enrollment } from "@/models/Enrollment";
import { buildTree, flattenWatchable } from "@/lib/lesson-tree";
import LessonTree from "@/components/learn/lesson-tree";
import RequestEnrollButton from "@/components/learn/request-enroll-button";

async function ClassDetail({ paramsPromise }: { paramsPromise: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await paramsPromise;

  await connectDB();
  const cls = await ClassModel.findOne({ slug }).lean();
  if (!cls) notFound();

  const lessons = await Lesson.find({ classId: cls._id, published: true }).lean();
  const tree = buildTree(lessons);
  const flat = flattenWatchable(tree);

  const user = await getCurrentUser();
  const completedIds = new Set<string>();
  let enrollState: "none" | "pending" | "active" | "rejected" = "none";

  if (user) {
    const [progress, enrollment] = await Promise.all([
      Progress.find({ userId: user._id, classId: cls._id }).lean(),
      Enrollment.findOne({ userId: user._id, classId: cls._id }).lean(),
    ]);
    progress.forEach((p: any) => completedIds.add(String(p.lessonId)));
    if (enrollment) enrollState = (enrollment as any).status;
  }

  const canWatch = enrollState === "active";

  const primaryCTA = !user ? (
    <Link href="/dashboard" className="btn btn-primary w-full justify-center">Sign in to request</Link>
  ) : canWatch ? (
    <Link href={`/dashboard/classes/${(cls as any).slug}`} className="btn btn-primary w-full justify-center">
      Continue learning →
    </Link>
  ) : enrollState === "pending" ? (
    <span className="btn btn-outline opacity-70 cursor-default w-full justify-center">⏳ Pending approval</span>
  ) : enrollState === "rejected" ? (
    <span className="btn btn-outline opacity-70 cursor-default w-full justify-center">Request declined</span>
  ) : (
    <RequestEnrollButton classId={String(cls._id)} />
  );

  return (
    <>
      <div className="container mx-auto max-w-5xl px-4 md:px-6 pt-20 md:pt-24 pb-4">
        <Link href="/classes" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          ← All programs
        </Link>
      </div>

      {/* Hero — compact, mobile-first */}
      <div className="container mx-auto max-w-5xl px-4 md:px-6">
        <div className="rounded-2xl overflow-hidden border border-border">
          <div className="aspect-[16/9] md:aspect-[21/9] overflow-hidden bg-muted relative">
            <img src={(cls as any).coverImage} alt={(cls as any).title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 md:p-10">
              <p className="text-[10px] md:text-xs uppercase tracking-widest text-muted-foreground mb-2">
                {(cls as any).level} · {(cls as any).duration}
              </p>
              <h1 className="font-serif text-3xl md:text-6xl text-foreground leading-tight">
                {(cls as any).title}
              </h1>
            </div>
          </div>
          <div className="p-5 md:p-8 bg-background">
            <p className="text-muted-foreground leading-relaxed text-sm md:text-base max-w-2xl">
              {(cls as any).description}
            </p>

            {/* Desktop CTA */}
            <div className="hidden md:flex mt-6 gap-3 flex-wrap">
              {primaryCTA}
              <Link href="/classes" className="btn btn-outline">All programs</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons tree */}
      <div className="container mx-auto max-w-5xl px-4 md:px-6 py-10 md:py-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-serif text-2xl md:text-3xl text-foreground">Curriculum</h2>
          <p className="text-xs md:text-sm text-muted-foreground">{flat.length} lessons</p>
        </div>
        {tree.length === 0 ? (
          <p className="text-muted-foreground">Lessons are being prepared. Check back soon.</p>
        ) : (
          <LessonTree
            nodes={tree}
            completedIds={completedIds}
            canWatch={canWatch}
            enrollState={enrollState}
          />
        )}
      </div>

      {/* Mobile sticky CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-background/95 backdrop-blur border-t border-border p-3">
        {primaryCTA}
      </div>
      <div className="md:hidden h-20" />
    </>
  );
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="pt-32 px-6 text-muted-foreground">Loading…</div>}>
      <ClassDetail paramsPromise={params} />
    </Suspense>
  );
}