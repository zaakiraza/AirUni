// Re-categorize all skills with the current catalog + remove skills nobody uses.
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Skill } from "../modules/skills/models/skill.model.js";
import { User } from "../modules/users/models/user.model.js";
import { categorize } from "../modules/skills/data/catalog.js";

await connectDB();
for (const s of await Skill.find()) {
  const category = categorize(s.name);
  if (category !== s.category) await Skill.updateOne({ _id: s._id }, { category });
}
const used = new Set([...(await User.distinct("offeredSkills")), ...(await User.distinct("desiredSkills"))].map(String));
const unused = (await Skill.find()).filter((s) => !used.has(String(s._id)));
await Skill.deleteMany({ _id: { $in: unused.map((s) => s._id) } });
console.log(`Re-categorized; removed ${unused.length} unused skills`);
await mongoose.disconnect();
