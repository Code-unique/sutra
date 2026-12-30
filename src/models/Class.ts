import mongoose, { Schema, model, models } from "mongoose";

export type ClassLevel = "foundation" | "craft" | "heritage" | "advanced";

export interface IClass {
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  level: ClassLevel;
  duration: string;
  coverImage: string;
  instructor: string;
  active: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ClassSchema = new Schema<IClass>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    shortDescription: String,
    level: {
      type: String,
      enum: ["foundation", "craft", "heritage", "advanced"],
      default: "foundation",
      index: true,
    },
    duration: { type: String, required: true },
    coverImage: { type: String, required: true },
    instructor: { type: String, default: "Merina Giri" },
    active: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ClassModel = models.Class || model<IClass>("Class", ClassSchema);