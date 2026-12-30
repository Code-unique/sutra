import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ClassModel } from "@/models/Class";
import { slugify } from "@/lib/slugify";

export async function GET() {
  await connectDB();
  const classes = await ClassModel.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
  return NextResponse.json({ classes });
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    await connectDB();
    const body = await req.json();

    if (!body.title || !body.description || !body.coverImage) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(body.title);
    const existing = await ClassModel.findOne({ slug });
    if (existing) return NextResponse.json({ error: "Slug already exists" }, { status: 409 });

    const created = await ClassModel.create({
      title: body.title,
      slug,
      description: body.description,
      shortDescription: body.shortDescription || "",
      level: body.level || "foundation",
      duration: body.duration || "",
      coverImage: body.coverImage,
      instructor: body.instructor || "Merina Giri",
      active: body.active !== false,
      order: Number(body.order) || 0,
    });

    return NextResponse.json({ class: created }, { status: 201 });
  } catch (e: any) {
    const status = e?.message === "FORBIDDEN" ? 403 : e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: e?.message || "Failed" }, { status });
  }
}