import { connectDB } from "@/lib/db";
import { Enrollment } from "@/models/Enrollment";

export async function getEnrollment(userId: string, classId: string) {
  await connectDB();
  return Enrollment.findOne({ userId, classId }).lean();
}

export async function isActiveEnrolled(userId: string, classId: string) {
  const e = await getEnrollment(userId, classId);
  return e?.status === "active";
}