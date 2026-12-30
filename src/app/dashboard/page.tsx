import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Clock, BookOpen } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDisplayName } from "@/lib/utils-roles";
import { getEnrolledClassesWithProgress } from "@/lib/progress-helpers";
import PageHeader from "@/components/shared/page-header";
import EnrolledClassCard from "@/components/dashboard/enrolled-class-card";

async function DashboardContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const enrolled = await getEnrolledClassesWithProgress(String(user._id));
  const pending = enrolled.filter((e) => e.status === "pending");
  const active = enrolled.filter((e) => e.status === "active");

  // Find one "continue" target — the most recently active unfinished class
  const continueClass = active
    .filter((c) => c.nextLessonId)
    .sort((a, b) => b.percent - a.percent)[0];

  return (
    <>
      <PageHeader
        label="Dashboard"
        title={`Namaste, ${getDisplayName(user)}.`}
        subtitle="Your learning home."
      />

      {/* Sticky continue bar */}
      {continueClass && (
        <Link
          href={`/learn/${continueClass.nextLessonId}`}
          className="block mb-6 p-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs opacity-80 mb-0.5">Continue learning</p>
              <p className="font-serif text-lg truncate">{continueClass.title}</p>
            </div>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </div>
        </Link>
      )}

      {pending.length > 0 && (
        <div className="card p-4 mb-6 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-900">
                {pending.length} enrollment {pending.length === 1 ? "request" : "requests"} pending
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                You'll get access as soon as Merina approves.
              </p>
            </div>
          </div>
        </div>
      )}

      {active.length === 0 ? (
        <div className="card p-8 text-center">
          <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-serif text-xl text-foreground mb-1">No active classes</p>
          <p className="text-sm text-muted-foreground mb-5">
            Browse programs and request enrollment to start.
          </p>
          <Link href="/classes" className="btn btn-primary inline-flex">
            Explore programs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl md:text-2xl text-foreground">My classes</h2>
            <Link href="/learn" className="text-xs text-muted-foreground hover:text-primary">
              See all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {active.map((c) => (
              <EnrolledClassCard key={c.classId} cls={c} />
            ))}
          </div>
        </section>
      )}

      {user.role === "admin" && (
        <Link
          href="/admin"
          className="block card p-5 bg-primary/5 border-primary/20 hover:border-primary transition-colors"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">Admin panel</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Manage classes, lessons, students, gallery
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-primary shrink-0" />
          </div>
        </Link>
      )}
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="pt-24 md:pt-32 pb-8 md:pb-20 px-4 md:px-6">
      <div className="container mx-auto max-w-6xl">
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <DashboardContent />
        </Suspense>
      </div>
    </div>
  );
}