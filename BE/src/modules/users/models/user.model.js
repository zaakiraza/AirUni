import mongoose from "mongoose";
import { ROLES } from "../../../constants/roles.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },
    password: { type: String, required: true, select: false },
    university: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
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
    return ret;
  },
});

export const User = mongoose.model("User", userSchema);
