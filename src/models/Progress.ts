import mongoose, { Schema, model, models } from "mongoose";

export interface IProgress {
  userId: mongoose.Types.ObjectId;
  lessonId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  completedAt: Date;
}

const ProgressSchema = new Schema<IProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true, index: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

ProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const Progress = models.Progress || model<IProgress>("Progress", ProgressSchema);