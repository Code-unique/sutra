import mongoose, { Schema, model, models } from "mongoose";

export type PostStatus = "pending" | "approved" | "rejected";

export interface IPost {
  userId: mongoose.Types.ObjectId;
  classId?: mongoose.Types.ObjectId | null;
  imageUrl: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
  caption?: string;
  status: PostStatus;
  decidedAt?: Date;
  decidedBy?: mongoose.Types.ObjectId;
  likedBy: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    classId: { type: Schema.Types.ObjectId, ref: "Class", default: null, index: true },
    imageUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    bytes: { type: Number, default: 0 },
    caption: { type: String, maxlength: 280 },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    decidedAt: Date,
    decidedBy: { type: Schema.Types.ObjectId, ref: "User" },
    likedBy: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
  },
  { timestamps: true }
);

PostSchema.index({ status: 1, createdAt: -1 });
PostSchema.index({ classId: 1, status: 1 });

export const Post = models.Post || model<IPost>("Post", PostSchema);