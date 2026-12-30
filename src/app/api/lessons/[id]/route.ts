import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Lesson } from "@/models/Lesson";
import { extractYouTubeId, youtubeThumbnail } from "@/lib/youtube";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const update: any = { ...body };
    delete update._id;

    if (body.parentId !== undefined) {
      update.parentId = body.parentId ? body.parentId : null;
    }

    if (body.youtubeUrl !== undefined) {
      if (body.youtubeUrl) {
        const ytId = extractYouTubeId(body.youtubeUrl);
        if (!ytId && body.kind === "lesson") {
          return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
        }
        if (ytId) {
          update.youtubeId = ytId;
          update.thumbnail = youtubeThumbnail(ytId);
        }
      } else {
        update.youtubeId = "";
        update.thumbnail = "";
      }
    }

    const updated = await Lesson.findByIdAndUpdate(id, update, { returnDocument: "after" });
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ lesson: updated });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}

/** Recursive delete — deletes node and all descendants */
async function deleteSubtree(id: string) {
  const children = await Lesson.find({ parentId: id }).select("_id").lean();
  for (const c of children) {
    await deleteSubtree(String(c._id));
  }
  await Lesson.findByIdAndDelete(id);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    await connectDB();
    const { id } = await params;
    await deleteSubtree(id);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}