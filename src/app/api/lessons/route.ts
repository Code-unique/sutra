import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Lesson } from "@/models/Lesson";
import { extractYouTubeId, youtubeThumbnail } from "@/lib/youtube";

const KINDS = ["module", "chapter", "lesson", "sublesson"] as const;
type Kind = typeof KINDS[number];

export async function POST(req: Request) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();

    const kind: Kind = KINDS.includes(body.kind) ? body.kind : "lesson";
    const parentId = body.parentId ? body.parentId : null;

    if (!body.classId || !body.title) {
      return NextResponse.json({ error: "Missing classId/title" }, { status: 400 });
    }

    let youtubeId = "";
    let thumbnail = "";

    if (body.youtubeUrl) {
      const ytId = extractYouTubeId(body.youtubeUrl);
      if (!ytId && kind === "lesson") {
        return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
      }
      if (ytId) {
        youtubeId = ytId;
        thumbnail = youtubeThumbnail(ytId);
      }
    } else if (kind === "lesson") {
      return NextResponse.json({ error: "Lesson needs a YouTube URL" }, { status: 400 });
    }

    const lesson = await Lesson.create({
      classId: body.classId,
      parentId,
      kind,
      title: body.title,
      description: body.description || "",
      youtubeUrl: body.youtubeUrl || "",
      youtubeId,
      thumbnail,
      duration: body.duration || "",
      content: body.content || "",
      resources: Array.isArray(body.resources) ? body.resources : [],
      order: Number(body.order) || 0,
      published: body.published !== false,
    });

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}