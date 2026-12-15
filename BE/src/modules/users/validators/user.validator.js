import { z } from "zod";

// Trim, drop empties, de-duplicate case-insensitively
const skillList = z
  .array(z.string().trim().min(1).max(40, "Skill must be at most 40 characters"))
  .max(20, "Maximum 20 skills")
  .transform((arr) => {
    const seen = new Set();
    return arr.filter((s) => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  });

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
    university: z.string().trim().max(100),
    department: z.string().trim().max(100),
    phone: z.string().trim().max(20, "Phone must be at most 20 characters").regex(/^[0-9+\-\s()]*$/, "Only digits, +, - and spaces"),
    bio: z.string().trim().max(500, "Bio must be at most 500 characters"),
    offeredSkills: skillList,
    desiredSkills: skillList,
  })
  .partial();

export const userIdParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid user id"),
});
