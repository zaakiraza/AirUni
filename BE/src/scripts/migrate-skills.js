// One-time: convert users' string skills into Skill documents + ObjectId refs.
// Usage: npm run migrate:skills   (safe to re-run)
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { resolveSkillIds } from "../modules/skills/services/skill-resolver.service.js";

await connectDB();
const users = mongoose.connection.collection("users");
let migrated = 0;
for (const u of await users.find({}).toArray()) {
  const convert = async (list = []) => {
    const strings = list.filter((x) => typeof x === "string");
    const ids = list.filter((x) => typeof x !== "string");
    return [...ids, ...(await resolveSkillIds(strings))];
  };
  const hasStrings = [...(u.offeredSkills || []), ...(u.desiredSkills || [])].some((x) => typeof x === "string");
  if (!hasStrings) continue;
  await users.updateOne({ _id: u._id }, { $set: { offeredSkills: await convert(u.offeredSkills), desiredSkills: await convert(u.desiredSkills) } });
  migrated++;
}
console.log(`Migrated ${migrated} users`);
await mongoose.disconnect();
