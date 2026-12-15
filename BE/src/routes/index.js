import { Router } from "express";
import authRoutes from "../modules/auth/routes/auth.routes.js";

import userRoutes from "../modules/users/routes/user.routes.js";
import adminRoutes from "../modules/admin/routes/admin.routes.js";
import skillRoutes, { studentRouter } from "../modules/skills/routes/skill.routes.js";
import matchRoutes from "../modules/matches/routes/match.routes.js";
import exchangeRoutes from "../modules/exchanges/routes/exchange.routes.js";
import reviewRoutes from "../modules/reviews/routes/review.routes.js";
import aiRoutes from "../modules/ai/routes/ai.routes.js";

const router = Router();

router.get("/health", (_req, res) => res.success({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/skills", skillRoutes);
router.use("/students", studentRouter);
router.use("/matches", matchRoutes);
router.use("/exchanges", exchangeRoutes);
router.use("/reviews", reviewRoutes);
router.use("/ai", aiRoutes);
router.use("/admin", adminRoutes);

export default router;
