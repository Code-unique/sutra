import mongoose, { Schema, model, models } from "mongoose";

export type EnrollmentStatus = "pending" | "active" | "rejected";

export interface IEnrollment {
  userId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  status: EnrollmentStatus;
  requestedAt: Date;
  decidedAt?: Date;
  decidedBy?: mongoose.Types.ObjectId;
  updatedAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true, index: true },
    status: {
      type: String,
      enum: ["pending", "active", "rejected"],
      default: "pending",
      index: true,
    },
    requestedAt: { type: Date, default: Date.now },
    decidedAt: Date,
    decidedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

EnrollmentSchema.index({ userId: 1, classId: 1 }, { unique: true });

export const Enrollment = models.Enrollment || model<IEnrollment>("Enrollment", EnrollmentSchema);