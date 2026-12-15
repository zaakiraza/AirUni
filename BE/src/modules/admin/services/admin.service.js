import { userRepo } from "../../users/repos/user.repo.js";
import { exchangeRepo } from "../../exchanges/repos/exchange.repo.js";
import { EXCHANGE_STATUS } from "../../../constants/exchangeStatus.js";
import { notifyExchange } from "../../notifications/services/notification.service.js";
import { ApiError } from "../../../utils/ApiError.js";
import { ROLES } from "../../../constants/roles.js";

export const adminService = {
  listUsers: (q) => userRepo.findAll({ q }),

  async stats() {
    const [total, admins] = await Promise.all([userRepo.count(), userRepo.count({ role: ROLES.ADMIN })]);
    return { totalUsers: total, admins, students: total - admins };
  },

  listExchanges: (status) => exchangeRepo.listAll({ status }),

  // Admin override: can move an exchange to any status
  async setExchangeStatus(id, status) {
    const exchange = await exchangeRepo.findById(id);
    if (!exchange) throw new ApiError(404, "Exchange not found");
    const now = new Date();
    const updated = await exchangeRepo.updateStatus(id, {
      status,
      ...(status === EXCHANGE_STATUS.COMPLETED ? { completedAt: now } : { respondedAt: now }),
    });
    if (status !== exchange.status) notifyExchange("admin", updated);
    return updated;
  },

  async deleteUser(adminId, id) {
    if (adminId === id) throw new ApiError(400, "You cannot delete your own account");
    const target = await userRepo.findById(id);
    if (!target) throw new ApiError(404, "User not found");
    if (target.role === ROLES.ADMIN) throw new ApiError(403, "Admin accounts cannot be deleted");
    await userRepo.deleteById(id);
  },
};
