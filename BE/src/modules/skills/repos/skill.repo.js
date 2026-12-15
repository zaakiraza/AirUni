import { Skill } from "../models/skill.model.js";

export const skillRepo = {
  findByKeys: (keys) => Skill.find({ key: { $in: keys } }),
  createMany: (docs) => Skill.insertMany(docs, { ordered: false }),
  findAll: () => Skill.find().sort({ name: 1 }),
};
