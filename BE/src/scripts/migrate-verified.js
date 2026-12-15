// One-time: mark every account created BEFORE email verification existed as verified.
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";

await connectDB();
const r = await mongoose.connection.collection("users").updateMany({ emailVerified: { $exists: false } }, { $set: { emailVerified: true } });
console.log(`Marked ${r.modifiedCount} existing users as verified`);
await mongoose.disconnect();
