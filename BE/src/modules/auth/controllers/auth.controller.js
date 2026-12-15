import { authService } from "../services/auth.service.js";

export const authController = {
  register: async (req, res) =>
    res.created(await authService.register(req.body), "Verification code sent to your email"),
  verifyEmail: async (req, res) =>
    res.success(await authService.verifyEmail(req.body), "Email verified"),
  resendOtp: async (req, res) => {
    const { message } = await authService.resendOtp(req.body);
    res.success(null, message);
  },
  login: async (req, res) =>
    res.success(await authService.login(req.body), "Logged in successfully"),
  me: async (req, res) => res.success({ user: req.user }),
};
