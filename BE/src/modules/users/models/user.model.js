import mongoose from "mongoose";
import { ROLES } from "../../../constants/roles.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    emailVerified: { type: Boolean, default: false },
    otpHash: { type: String, select: false },
    otpExpiresAt: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
    otpSentAt: { type: Date, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },
    password: { type: String, required: true, select: false },
    university: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, default: "" },
    offeredSkills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    desiredSkills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    delete ret.otpHash;
    delete ret.otpExpiresAt;
    delete ret.otpAttempts;
    delete ret.otpSentAt;
    return ret;
  },
});

export const User = mongoose.model("User", userSchema);
