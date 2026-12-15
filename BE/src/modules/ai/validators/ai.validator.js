import { z } from "zod";

const objectId = (label) => z.string().regex(/^[a-f\d]{24}$/i, `Invalid ${label}`);

export const suggestSkillsSchema = z.object({ goal: z.string().trim().max(300).optional() });
export const requestMessageSchema = z.object({
  recipientId: objectId("recipient"),
  offerSkillId: objectId("skill you teach"),
  wantSkillId: objectId("skill you want"),
});
export const matchInsightSchema = z.object({ studentId: objectId("student") });
