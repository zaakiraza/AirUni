import { Router } from "express";
import { exchangeController } from "../controllers/exchange.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import {
  createExchangeSchema,
  exchangeActionSchema,
  exchangeIdParamSchema,
  listExchangesQuerySchema,
} from "../validators/exchange.validator.js";

const router = Router();

router.use(authenticate);
router.post("/", validate(createExchangeSchema), exchangeController.create);
router.get("/", validate(listExchangesQuerySchema, "query"), exchangeController.list);
router.get("/summary", exchangeController.summary);
router.get("/:id", validate(exchangeIdParamSchema, "params"), exchangeController.get);
router.patch("/:id/status", validate(exchangeIdParamSchema, "params"), validate(exchangeActionSchema), exchangeController.act);

export default router;
