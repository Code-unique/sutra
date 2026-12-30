import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Enrollment } from "@/models/Enrollment";
import { ClassModel } from "@/models/Class";
import PageHeader from "@/components/shared/page-header";
import StudentsView from "@/components/admin/students-view";

async function Loader() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();

  const [pending, students] = await Promise.all([
    Enrollment.find({ status: "pending" }).sort({ requestedAt: 1 }).lean(),
    User.find({ role: "student" }).sort({ createdAt: -1 }).lean(),
  ]);

  const pendingUserIds = pending.map((e) => e.userId);
  const pendingClassIds = pending.map((e) => e.classId);

  const [pUsers, pClasses] = await Promise.all([
    User.find({ _id: { $in: pendingUserIds } }).select("_id firstName lastName email avatar").lean(),
    ClassModel.find({ _id: { $in: pendingClassIds } }).select("_id title slug").lean(),
  ]);

  const userMap = new Map(pUsers.map((u: any) => [String(u._id), u]));
  const classMap = new Map(pClasses.map((c: any) => [String(c._id), c]));

  const pendingRows = pending
    .map((e: any) => {
      const u: any = userMap.get(String(e.userId));
      const c: any = classMap.get(String(e.classId));
      if (!u || !c) return null;
      return {
        enrollmentId: String(e._id),
        user: {
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          avatar: u.avatar,
        },
        cls: { title: c.title, slug: c.slug },
        requestedAt: new Date(e.requestedAt).toLocaleString(),
      };
    })
    .filter(Boolean) as any[];

  const studentRows = students.map((s: any) => ({
    _id: String(s._id),
    name: [s.firstName, s.lastName].filter(Boolean).join(" ") || "Unnamed",
    email: s.email,
    avatar: s.avatar,
    joinedAt: new Date(s.createdAt).toLocaleDateString(),
  }));

  return <StudentsView pending={pendingRows} students={studentRows} />;
}

export default function AdminStudentsPage() {
  return (
    <>
      <PageHeader label="People" title="Students" subtitle="Approve enrollment requests and see everyone enrolled." />
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Loader />
      </Suspense>
    </>
  );
}