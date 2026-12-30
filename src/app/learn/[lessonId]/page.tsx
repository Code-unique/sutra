import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  PlayCircle,
  ListVideo,
} from "lucide-react";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import { ClassModel } from "@/models/Class";
import { getCurrentUser } from "@/lib/auth";
import { Progress } from "@/models/Progress";
import { Enrollment } from "@/models/Enrollment";
import { buildTree, flattenWatchable } from "@/lib/lesson-tree";
import YouTubePlayer from "@/components/learn/youtube-player";

async function LessonView({
  paramsPromise,
}: {
  paramsPromise: Promise<{ lessonId: string }>;
}) {
  await connection();
  const { lessonId } = await paramsPromise;

  const user = await getCurrentUser();
  if (!user) redirect("/");

  await connectDB();
  const lesson = await Lesson.findById(lessonId).lean();
  if (!lesson) notFound();

  const enrollment = await Enrollment.findOne({
    userId: user._id,
    classId: (lesson as any).classId,
  }).lean();
  if (!enrollment || (enrollment as any).status !== "active") {
    const cls = await ClassModel.findById((lesson as any).classId).lean();
    redirect(`/classes/${(cls as any)?.slug ?? ""}`);
  }

  const cls = await ClassModel.findById((lesson as any).classId).lean();
  const done = await Progress.exists({ userId: user._id, lessonId });

  const all = await Lesson.find({
    classId: (lesson as any).classId,
    published: true,
  }).lean();
  const flat = flattenWatchable(buildTree(all));
  const currentIndex = flat.findIndex((n) => n._id === lessonId);
  const prevLessonId = currentIndex > 0 ? flat[currentIndex - 1]._id : null;
  const nextLessonId =
    currentIndex >= 0 && currentIndex < flat.length - 1
      ? flat[currentIndex + 1]._id
      : null;

  const parent = (lesson as any).parentId
    ? await Lesson.findById((lesson as any).parentId).lean()
    : null;

  const totalLessons = flat.length;
  const completedCount = done ? 1 : 0; // rough — full progress comes from dashboard
  const position = currentIndex + 1;
  const percent =
    totalLessons > 0 ? Math.round((position / totalLessons) * 100) : 0;

  return (
    <div className="pt-20 md:pt-28 pb-28 md:pb-16 px-4 md:px-6">
      <div className="w-full max-w-6xl mx-auto">
        {/* Back */}
        <Link
          href={`/dashboard/classes/${(cls as any)?.slug ?? ""}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="truncate max-w-[280px]">
            {(cls as any)?.title ?? "Back"}
          </span>
        </Link>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
          {parent && (
            <>
              <span>{(parent as any).title}</span>
              <ChevronRight className="w-3 h-3" />
            </>
          )}
          <span>Lesson {position} of {totalLessons}</span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-2xl md:text-4xl text-foreground leading-tight mb-2">
          {(lesson as any).title}
        </h1>

        {/* Meta row */}
        <div className="flex items-center flex-wrap gap-3 text-xs text-muted-foreground mb-5">
          {(lesson as any).duration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {(lesson as any).duration} min
            </span>
          )}
          {done ? (
            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-600">
              <PlayCircle className="w-3.5 h-3.5" /> Not watched yet
            </span>
          )}
        </div>

        {/* Video player — the fixed component */}
        <div className="w-full mb-6">
          <YouTubePlayer
            youtubeId={(lesson as any).youtubeId}
            lessonId={String((lesson as any)._id)}
            classId={String((lesson as any).classId)}
            alreadyCompleted={Boolean(done)}
          />
        </div>

        {/* Description */}
        {(lesson as any).description && (
          <div className="prose prose-sm max-w-none mb-8">
            <p className="text-sm md:text-base text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {(lesson as any).description}
            </p>
          </div>
        )}

        {/* Progress bar */}
        <div className="mb-8 p-4 rounded-lg bg-muted/40 border border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Class progress</span>
            <span className="font-medium text-foreground">{percent}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            Lesson {position} of {totalLessons} in {(cls as any)?.title}
          </p>
        </div>

        {/* Mobile-first prev/next — big buttons */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {prevLessonId ? (
            <Link
              href={`/learn/${prevLessonId}`}
              className="btn btn-outline justify-center py-3"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Link>
          ) : (
            <span />
          )}
          {nextLessonId ? (
            <Link
              href={`/learn/${nextLessonId}`}
              className="btn btn-primary justify-center py-3"
            >
              Next <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href={`/dashboard/classes/${(cls as any)?.slug ?? ""}`}
              className="btn btn-primary justify-center py-3"
            >
              Finish class <CheckCircle2 className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Lesson list — desktop only */}
        <div className="hidden md:block">
          <div className="flex items-center gap-2 mb-3">
            <ListVideo className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Lessons in {(cls as any)?.title}
            </p>
          </div>
          <div className="border-t border-border">
            {flat.map((s, i) => {
              const active = s._id === lessonId;
              return (
                <Link
                  key={s._id}
                  href={`/learn/${s._id}`}
                  className={`flex items-center gap-3 px-3 py-2.5 border-b border-border text-sm transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  <span
                    className={`font-mono text-xs shrink-0 w-6 ${
                      active ? "opacity-80" : "text-muted-foreground"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 truncate">{s.title}</span>
                  {s._id === lessonId && (
                    <span className="text-[10px] uppercase tracking-widest opacity-80">
                      Now
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="pt-32 px-6 text-muted-foreground">Loading lesson…</div>
      }
    >
      <LessonView paramsPromise={params} />
    </Suspense>
  );
}