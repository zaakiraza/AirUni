import { adminService } from "../services/admin.service.js";

export const adminController = {
  listUsers: async (req, res) =>
    res.success({ users: await adminService.listUsers(req.validatedQuery.q) }),
  stats: async (_req, res) => res.success(await adminService.stats()),
  deleteUser: async (req, res) => {
    await adminService.deleteUser(req.user.id, req.params.id);
    res.success(null, "User deleted");
  },
};
