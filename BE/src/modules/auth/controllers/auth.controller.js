import { authService } from "../services/auth.service.js";

export const authController = {
  register: async (req, res) =>
    res.created(await authService.register(req.body), "Registered successfully"),
  login: async (req, res) =>
    res.success(await authService.login(req.body), "Logged in successfully"),
  me: async (req, res) => res.success({ user: req.user }),
};
