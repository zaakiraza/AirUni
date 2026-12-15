import { skillService } from "../services/skill.service.js";

export const skillController = {
  categories: async (_req, res) => res.success(skillService.categories()),
  listSkills: async (req, res) =>
    res.success({ skills: await skillService.listSkills(req.user.id, req.validatedQuery) }),
  listStudents: async (req, res) =>
    res.success(await skillService.listStudents(req.user.id, req.validatedQuery)),
};
