import { userRepo } from "../../users/repos/user.repo.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ROLES } from "../../../constants/roles.js";

export const adminService = {
  listUsers: (q) => userRepo.findAll({ q }),

  async stats() {
    const [total, admins] = await Promise.all([userRepo.count(), userRepo.count({ role: ROLES.ADMIN })]);
    return { totalUsers: total, admins, students: total - admins };
  },

  async deleteUser(adminId, id) {
    if (adminId === id) throw new ApiError(400, "You cannot delete your own account");
    const target = await userRepo.findById(id);
    if (!target) throw new ApiError(404, "User not found");
    if (target.role === ROLES.ADMIN) throw new ApiError(403, "Admin accounts cannot be deleted");
    await userRepo.deleteById(id);
  },
};
