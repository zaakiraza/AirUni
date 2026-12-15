import { Router } from "express";
import { adminController } from "../controllers/admin.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate, authorize } from "../../../middlewares/auth.js";
import { ROLES } from "../../../constants/roles.js";
import { userIdParamSchema } from "../../users/validators/user.validator.js";
import { listUsersQuerySchema } from "../validators/admin.validator.js";

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));
router.get("/stats", adminController.stats);
router.get("/users", validate(listUsersQuerySchema, "query"), adminController.listUsers);
router.delete("/users/:id", validate(userIdParamSchema, "params"), adminController.deleteUser);

export default router;
