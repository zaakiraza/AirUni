import { userService } from "../services/user.service.js";

export const userController = {
  getById: async (req, res) => res.success({ user: await userService.getById(req.params.id, req.user) }),
  updateMe: async (req, res) =>
    res.success({ user: await userService.updateProfile(req.user.id, req.body) }, "Profile updated"),
};
