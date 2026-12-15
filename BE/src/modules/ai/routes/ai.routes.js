import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { aiController } from "../controllers/ai.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import { matchInsightSchema, requestMessageSchema, suggestSkillsSchema } from "../validators/ai.validator.js";

const router = Router();

// AI calls cost money: limit per user
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  keyGenerator: (req) => req.user?.id ?? req.ip,
  validate: { keyGeneratorIpFallback: false },
  message: { success: false, message: "AI request limit reached, try again later" },
});

router.use(authenticate, aiLimiter);
router.post("/suggest-skills", validate(suggestSkillsSchema), aiController.suggestSkills);
router.post("/request-message", validate(requestMessageSchema), aiController.requestMessage);
router.post("/match-insight", validate(matchInsightSchema), aiController.matchInsight);

export default router;
