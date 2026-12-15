import { z } from "zod";
import { CATEGORY_NAMES } from "../data/catalog.js";

const q = z.string().trim().max(100).optional();
const category = z.enum(CATEGORY_NAMES).optional();

export const listSkillsQuerySchema = z.object({
  q,
  category,
  type: z.enum(["offered", "desired"]).default("offered"),
});

export const listStudentsQuerySchema = z.object({
  q,
  category,
  skill: z.string().trim().max(40).optional(),
  type: z.enum(["offered", "desired", "all"]).default("offered"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
