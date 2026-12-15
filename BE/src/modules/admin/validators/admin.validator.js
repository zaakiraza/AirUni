import { z } from "zod";

export const listUsersQuerySchema = z.object({ q: z.string().trim().max(100).optional() });
