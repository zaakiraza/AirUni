import bcrypt from "bcryptjs";
import { userRepo } from "../../users/repos/user.repo.js";
import { ApiError } from "../../../utils/ApiError.js";
import { env } from "../../../config/env.js";
import { ROLES } from "../../../constants/roles.js";
import { signToken } from "../../../utils/jwt.js";

// Only ADMIN_EMAIL is admin; everyone else is a regular user
const roleFor = (email) => (email === env.adminEmail ? ROLES.ADMIN : ROLES.USER);

export const authService = {
  async register(data) {
    if (await userRepo.findByEmail(data.email)) {
      throw new ApiError(409, "Email is already registered");
    }
    const password = await bcrypt.hash(data.password, 10);
    const created = await userRepo.create({ ...data, password, role: roleFor(data.email) });
    const user = await userRepo.findById(created.id);
    return { user, token: signToken({ id: user.id }) };
  },

  async login({ email, password }) {
    const user = await userRepo.findByEmailWithPassword(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ApiError(401, "Invalid email or password");
    }
    // keep role in sync with ADMIN_EMAIL (e.g. account existed before the role system)
    if (user.role !== roleFor(user.email)) {
      user.role = roleFor(user.email);
      await user.save();
    }
    return { user, token: signToken({ id: user.id }) };
  },
};
