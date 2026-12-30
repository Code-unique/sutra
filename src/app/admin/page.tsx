import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { BookOpen, PlayCircle, Users, Clock, Plus, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import { Lesson } from "@/models/Lesson";
import { User } from "@/models/User";
import { Enrollment } from "@/models/Enrollment";
import PageHeader from "@/components/shared/page-header";
import EmptyState from "@/components/shared/empty-state";

async function Overview() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const [classCount, lessonCount, studentCount, pendingCount, recentClasses, recentLessons] =
    await Promise.all([
      ClassModel.countDocuments(),
      Lesson.countDocuments(),
      User.countDocuments({ role: "student" }),
      Enrollment.countDocuments({ status: "pending" }),
      ClassModel.find().sort({ createdAt: -1 }).limit(3).lean(),
      Lesson.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  const stats = [
    { label: "Classes", value: classCount, href: "/admin/classes", icon: BookOpen },
    { label: "Lessons", value: lessonCount, href: "/admin/lessons", icon: PlayCircle },
    { label: "Students", value: studentCount, href: "/admin/students", icon: Users },
    {
      label: "Pending",
      value: pendingCount,
      href: "/admin/students",
      icon: Clock,
      highlight: pendingCount > 0,
    },
  ];

  return (
    <>
      <PageHeader label="Studio control" title="Overview" subtitle="Everything at a glance." />

      {pendingCount > 0 && (
        <Link
          href="/admin/students"
          className="block mb-6 p-4 rounded-lg bg-amber-50 border border-amber-200 hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-900">
                  {pendingCount} enrollment {pendingCount === 1 ? "request" : "requests"} waiting
                </p>
                <p className="text-xs text-amber-700 mt-0.5">Review and approve →</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-amber-700 shrink-0" />
          </div>
        </Link>
      )}

      {/* Stats — 2x2 on mobile, 4 cols on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-10">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className={`card p-4 md:p-6 hover:border-primary transition-colors ${
                s.highlight ? "bg-amber-50 border-amber-200" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] md:text-xs uppercase tracking-widest text-muted-foreground">
                  {s.label}
                </p>
                <Icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <p className="font-serif text-3xl md:text-5xl text-foreground">{s.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick actions */}
      <h2 className="font-serif text-xl md:text-2xl text-foreground mb-4">Quick actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        <Link
          href="/admin/classes/new"
          className="card p-4 hover:border-primary transition-colors flex flex-col items-center text-center gap-2"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Plus className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">New class</p>
        </Link>
        <Link
          href="/admin/lessons/new"
          className="card p-4 hover:border-primary transition-colors flex flex-col items-center text-center gap-2"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Plus className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">New lesson</p>
        </Link>
        <Link
          href="/admin/students"
          className="card p-4 hover:border-primary transition-colors flex flex-col items-center text-center gap-2"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">Students</p>
        </Link>
        <Link
          href="/admin/gallery"
          className="card p-4 hover:border-primary transition-colors flex flex-col items-center text-center gap-2"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">Gallery</p>
        </Link>
      </div>

      {/* Two-column recent */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="font-serif text-xl text-foreground mb-3">Recent classes</h2>
          {recentClasses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <div className="border-t border-border">
              {recentClasses.map((c: any) => (
                <Link
                  key={String(c._id)}
                  href={`/admin/classes/${c._id}`}
                  className="flex items-center justify-between py-3 border-b border-border hover:bg-muted/40 px-2 -mx-2 rounded"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.level}</p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                      c.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {c.active ? "active" : "draft"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-serif text-xl text-foreground mb-3">Recent lessons</h2>
          {recentLessons.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <div className="border-t border-border">
              {recentLessons.map((l: any) => (
                <Link
                  key={String(l._id)}
                  href={`/admin/lessons/${l._id}`}
                  className="flex items-center gap-3 py-3 border-b border-border hover:bg-muted/40 px-2 -mx-2 rounded"
                >
                  {l.thumbnail ? (
                    <img src={l.thumbnail} alt="" className="w-14 h-10 object-cover rounded shrink-0" />
                  ) : (
                    <div className="w-14 h-10 rounded bg-muted flex items-center justify-center shrink-0">
                      <PlayCircle className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground truncate text-sm">{l.title}</p>
                    <p className="text-xs text-muted-foreground">{l.kind}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <Overview />
    </Suspense>
  );
}