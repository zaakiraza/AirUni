import { z } from "zod";

export const createReviewSchema = z.object({
  exchangeId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid exchange id"),
  rating: z.coerce.number().int().min(1, "Rating must be 1-5").max(5, "Rating must be 1-5"),
  comment: z.string().trim().max(300, "Comment must be at most 300 characters").default(""),
});
