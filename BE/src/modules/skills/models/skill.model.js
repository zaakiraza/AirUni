import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    key: { type: String, required: true, unique: true, index: true }, // canonical, see skillKey()
    category: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

skillSchema.set("toJSON", {
  transform: (_doc, ret) => ({ id: ret._id, name: ret.name, category: ret.category }),
});

export const Skill = mongoose.model("Skill", skillSchema);
