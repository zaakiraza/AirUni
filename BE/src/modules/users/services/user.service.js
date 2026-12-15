import { userRepo } from "../repos/user.repo.js";
import { ROLES } from "../../../constants/roles.js";
import { resolveSkillIds } from "../../skills/services/skill-resolver.service.js";
import { ApiError } from "../../../utils/ApiError.js";

export const userService = {
  async getById(id, viewer) {
    const user = await userRepo.findById(id);
    if (!user) throw new ApiError(404, "Student not found");
    const canSeeEmail = viewer.id === id || viewer.role === ROLES.ADMIN;
    if (canSeeEmail) return user;
    const { email: _email, phone: _phone, ...publicUser } = user.toJSON();
    return publicUser;
  },

  async updateProfile(userId, data) {
    const update = { ...data };
    if (data.offeredSkills) update.offeredSkills = await resolveSkillIds(data.offeredSkills);
    if (data.desiredSkills) update.desiredSkills = await resolveSkillIds(data.desiredSkills);
    return userRepo.updateById(userId, update);
  },
};
