import mongoose, { Schema, model, models } from "mongoose";

export type Role = "student" | "admin";

export interface IUser {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: Role;
  enrolledClasses: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, index: true },
    firstName: String,
    lastName: String,
    avatar: String,
    role: { type: String, enum: ["student", "admin"], default: "student", index: true },
    enrolledClasses: [{ type: Schema.Types.ObjectId, ref: "Class", default: [] }],
  },
  { timestamps: true }
);

export const User = models.User || model<IUser>("User", UserSchema);