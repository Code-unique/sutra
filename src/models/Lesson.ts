import mongoose, { Schema, model, models } from "mongoose";

export type LessonKind = "module" | "chapter" | "lesson" | "sublesson";

export interface IResource {
  label: string;
  url: string;
}

export interface ILesson {
  classId: mongoose.Types.ObjectId;
  parentId: mongoose.Types.ObjectId | null;
  kind: LessonKind;
  title: string;
  description?: string;
  youtubeUrl?: string;
  youtubeId?: string;
  thumbnail?: string;
  duration?: string;
  content?: string;
  resources?: IResource[];
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceSchema = new Schema<IResource>(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false }
);

const LessonSchema = new Schema<ILesson>(
  {
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Lesson", default: null, index: true },
    kind: {
      type: String,
      enum: ["module", "chapter", "lesson", "sublesson"],
      default: "lesson",
      index: true,
    },
    title: { type: String, required: true },
    description: String,
    youtubeUrl: String,
    youtubeId: { type: String, index: true },
    thumbnail: String,
    duration: String,
    content: String,
    resources: { type: [ResourceSchema], default: [] },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

LessonSchema.index({ classId: 1, parentId: 1, order: 1 });

export const Lesson = models.Lesson || model<ILesson>("Lesson", LessonSchema);