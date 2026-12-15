import { Router } from "express";
import { matchController } from "../controllers/match.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import { userIdParamSchema } from "../../users/validators/user.validator.js";
import { listMatchesQuerySchema } from "../validators/match.validator.js";

const router = Router();

router.use(authenticate);
router.get("/", validate(listMatchesQuerySchema, "query"), matchController.list);
router.get("/:id", validate(userIdParamSchema, "params"), matchController.withUser);

export default router;
