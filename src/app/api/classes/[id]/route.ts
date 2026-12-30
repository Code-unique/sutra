import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ClassModel } from "@/models/Class";
import { slugify } from "@/lib/slugify";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const update: any = { ...body };
    if (body.title && !body.slug) update.slug = slugify(body.title);
    if (body.slug) update.slug = slugify(body.slug);
    delete update._id;

    const updated = await ClassModel.findByIdAndUpdate(id, update, { returnDocument: "after" });
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ class: updated });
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
    await ClassModel.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}