import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/auth";
import { Post } from "@/models/Post";
import { deleteFromCloudinary } from "@/lib/cloudinary-admin";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    // Admin decision
    if (body.action) {
      const admin = await requireAdmin();
      if (!["approve", "reject"].includes(body.action)) {
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
      }
      const updated = await Post.findByIdAndUpdate(
        id,
        {
          $set: {
            status: body.action === "approve" ? "approved" : "rejected",
            decidedAt: new Date(),
            decidedBy: admin._id,
          },
        },
        { returnDocument: "after" }
      );
      if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ post: updated });
    }

    // Owner edit caption
    if (typeof body.caption === "string") {
      const user = await requireUser();
      const post = await Post.findById(id).lean();
      if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const isOwner = String((post as any).userId) === String(user._id);
      if (!isOwner && user.role !== "admin") {
        return NextResponse.json({ error: "Not allowed" }, { status: 403 });
      }
      const updated = await Post.findByIdAndUpdate(
        id,
        { $set: { caption: body.caption.slice(0, 280) } },
        { returnDocument: "after" }
      );
      return NextResponse.json({ post: updated });
    }

    return NextResponse.json({ error: "No valid fields" }, { status: 400 });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    await connectDB();
    const { id } = await params;

    const post = await Post.findById(id).lean();
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isOwner = String((post as any).userId) === String(user._id);
    if (!isOwner && user.role !== "admin") {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    // 1. Delete the image on Cloudinary first (no-op if missing)
    const publicId = (post as any).publicId;
    let cloudinaryWarning: string | undefined;
    if (publicId) {
      const result = await deleteFromCloudinary(publicId);
      if (!result.ok) {
        cloudinaryWarning = result.error;
        console.warn(`[posts/delete] Cloudinary destroy failed for ${publicId}: ${result.error}`);
      }
    }

    // 2. Delete the Mongo doc
    await Post.findByIdAndDelete(id);

    return NextResponse.json({
      ok: true,
      ...(cloudinaryWarning ? { warning: cloudinaryWarning } : {}),
    });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}