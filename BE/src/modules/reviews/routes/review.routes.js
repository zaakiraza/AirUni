import { Router } from "express";
import { reviewController } from "../controllers/review.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import { userIdParamSchema } from "../../users/validators/user.validator.js";
import { createReviewSchema } from "../validators/review.validator.js";

const router = Router();

router.use(authenticate);
router.post("/", validate(createReviewSchema), reviewController.create);
router.get("/user/:id", validate(userIdParamSchema, "params"), reviewController.forUser);

export default router;
