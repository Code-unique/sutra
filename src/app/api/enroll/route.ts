import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Enrollment } from "@/models/Enrollment";

/**
 * Student requests enrollment. Status = pending until admin approves.
 */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    await connectDB();
    const { classId } = await req.json();
    if (!classId) return NextResponse.json({ error: "classId required" }, { status: 400 });

    const existing = await Enrollment.findOne({ userId: user._id, classId }).lean();

    if (existing) {
      return NextResponse.json({ enrollment: existing });
    }

    const enrollment = await Enrollment.create({
      userId: user._id,
      classId,
      status: "pending",
      requestedAt: new Date(),
    });

    return NextResponse.json({ enrollment });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}