import { User } from "../models/user.model.js";

const SKILLS = { path: "offeredSkills desiredSkills", select: "name key category" };

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const userRepo = {
  create: (data) => User.create(data),
  findById: (id) => User.findById(id).populate(SKILLS),
  updateById: (id, data) =>
    User.findByIdAndUpdate(id, data, { returnDocument: "after", runValidators: true }).populate(SKILLS),
  findAll: ({ q } = {}) => {
    const filter = q
      ? { $or: [{ name: new RegExp(escapeRegex(q), "i") }, { email: new RegExp(escapeRegex(q), "i") }] }
      : {};
    return User.find(filter).populate(SKILLS).sort({ createdAt: -1 });
  },
  // Lean public view of every student except `excludeId` (no email / password)
  findAllPublic: (excludeId) =>
    User.find({ _id: { $ne: excludeId } })
      .select("name university department bio offeredSkills desiredSkills createdAt")
      .populate(SKILLS)
      .lean(),
  deleteById: (id) => User.findByIdAndDelete(id),
  count: (filter = {}) => User.countDocuments(filter),
  findByEmail: (email) => User.findOne({ email }),
  findByEmailWithPassword: (email) => User.findOne({ email }).select("+password").populate(SKILLS),
};
