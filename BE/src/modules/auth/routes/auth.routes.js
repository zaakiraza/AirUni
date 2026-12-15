import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { validate } from "../../../middlewares/validate.js";
import { authenticate } from "../../../middlewares/auth.js";
import { authLimiter } from "../../../middlewares/rateLimiter.js";
import { registerSchema, loginSchema, verifyEmailSchema, resendOtpSchema } from "../validators/auth.validator.js";

const router = Router();

router.use(authLimiter);

router.post("/register", validate(registerSchema), authController.register);
router.post("/verify-email", validate(verifyEmailSchema), authController.verifyEmail);
router.post("/resend-otp", validate(resendOtpSchema), authController.resendOtp);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authenticate, authController.me);

export default router;
