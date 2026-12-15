import { Router } from "express";
import { userController } from "../controllers/user.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import { updateProfileSchema, userIdParamSchema } from "../validators/user.validator.js";

const router = Router();

router.use(authenticate);
router.put("/me", validate(updateProfileSchema), userController.updateMe);
router.get("/:id", validate(userIdParamSchema, "params"), userController.getById);

export default router;
