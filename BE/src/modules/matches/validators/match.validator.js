import { z } from "zod";

export const listMatchesQuerySchema = z.object({
  type: z.enum(["mutual", "all"]).default("mutual"),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});
