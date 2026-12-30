import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Enrollment } from "@/models/Enrollment";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    await connectDB();
    const { id } = await params;
    const { action } = await req.json(); // "approve" | "reject"

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const updated = await Enrollment.findByIdAndUpdate(
      id,
      {
        $set: {
          status: action === "approve" ? "active" : "rejected",
          decidedAt: new Date(),
          decidedBy: admin._id,
        },
      },
      { returnDocument: "after" }
    );

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ enrollment: updated });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    await connectDB();
    const { id } = await params;
    await Enrollment.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}