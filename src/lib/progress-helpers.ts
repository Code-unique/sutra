import { connectDB } from "@/lib/db";
import { Enrollment } from "@/models/Enrollment";
import { Lesson } from "@/models/Lesson";
import { Progress } from "@/models/Progress";
import { ClassModel } from "@/models/Class";
import { buildTree, flattenWatchable } from "@/lib/lesson-tree";

export type ClassProgress = {
  classId: string;
  title: string;
  slug: string;
  coverImage: string;
  level: string;
  duration: string;
  totalLessons: number;
  completedLessons: number;
  percent: number;
  nextLessonId: string | null;
  status: "pending" | "active" | "rejected";
  enrolledAt: string;
};

export async function getEnrolledClassesWithProgress(
  userId: string,
  onlyActive = false
): Promise<ClassProgress[]> {
  await connectDB();

  const filter: any = { userId };
  if (onlyActive) filter.status = "active";

  const enrollments = await Enrollment.find(filter).sort({ updatedAt: -1 }).lean();
  if (!enrollments.length) return [];

  const classIds = enrollments.map((e) => e.classId);

  const [classes, lessons, progress] = await Promise.all([
    ClassModel.find({ _id: { $in: classIds } }).lean(),
    Lesson.find({ classId: { $in: classIds }, published: true }).lean(),
    Progress.find({ userId, classId: { $in: classIds } }).select("classId lessonId").lean(),
  ]);

  const classMap = new Map(classes.map((c: any) => [String(c._id), c]));

  const lessonsByClass = new Map<string, any[]>();
  lessons.forEach((l: any) => {
    const k = String(l.classId);
    if (!lessonsByClass.has(k)) lessonsByClass.set(k, []);
    lessonsByClass.get(k)!.push(l);
  });

  const completedSet = new Set(
    progress.map((p: any) => `${String(p.classId)}:${String(p.lessonId)}`)
  );

  return enrollments
    .map((e: any) => {
      const cls: any = classMap.get(String(e.classId));
      if (!cls) return null;

      const flat = flattenWatchable(buildTree(lessonsByClass.get(String(e.classId)) ?? []));
      const totalLessons = flat.length;
      const completedLessons = flat.filter((l) =>
        completedSet.has(`${String(e.classId)}:${l._id}`)
      ).length;
      const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
      const next = flat.find((l) => !completedSet.has(`${String(e.classId)}:${l._id}`));

      return {
        classId: String(cls._id),
        title: cls.title,
        slug: cls.slug,
        coverImage: cls.coverImage,
        level: cls.level,
        duration: cls.duration,
        totalLessons,
        completedLessons,
        percent,
        nextLessonId: next ? next._id : null,
        status: e.status,
        enrolledAt: new Date(e.requestedAt ?? e.updatedAt).toISOString(),
      };
    })
    .filter(Boolean) as ClassProgress[];
}