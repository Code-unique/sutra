import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Progress } from "@/models/Progress";
import { Enrollment } from "@/models/Enrollment";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    await connectDB();
    const { lessonId, classId } = await req.json();
    if (!lessonId || !classId) {
      return NextResponse.json({ error: "Missing lessonId/classId" }, { status: 400 });
    }

    const enrollment = await Enrollment.findOne({ userId: user._id, classId }).lean();
    if (!enrollment || enrollment.status !== "active") {
      return NextResponse.json(
        { error: "Not enrolled. Request enrollment first." },
        { status: 403 }
      );
    }

    await Progress.updateOne(
      { userId: user._id, lessonId },
      { $setOnInsert: { userId: user._id, lessonId, classId, completedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}