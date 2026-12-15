import { Router } from "express";
import { skillController } from "../controllers/skill.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import { listSkillsQuerySchema, listStudentsQuerySchema } from "../validators/skill.validator.js";

const router = Router();

router.use(authenticate);
router.get("/categories", skillController.categories);
router.get("/", validate(listSkillsQuerySchema, "query"), skillController.listSkills);

export const studentRouter = Router();
studentRouter.use(authenticate);
studentRouter.get("/", validate(listStudentsQuerySchema, "query"), skillController.listStudents);

export default router;
