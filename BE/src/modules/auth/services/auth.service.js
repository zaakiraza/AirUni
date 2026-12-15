import bcrypt from "bcryptjs";
import { userRepo } from "../../users/repos/user.repo.js";
import { env } from "../../../config/env.js";
import { ROLES } from "../../../constants/roles.js";
import { ApiError } from "../../../utils/ApiError.js";
import { signToken } from "../../../utils/jwt.js";
import { otpService } from "./otp.service.js";

// Only ADMIN_EMAIL is admin; everyone else is a regular user
const roleFor = (email) => (email === env.adminEmail ? ROLES.ADMIN : ROLES.USER);

const GENERIC_RESEND = "If that email is waiting for verification, we've sent a new code.";

export const authService = {
  // Step 1: create (or refresh) an UNVERIFIED account and email a code. No token yet.
  async register(data) {
    const password = await bcrypt.hash(data.password, 10);
    const existing = await userRepo.findByEmailWithOtp(data.email);

    let user = existing;
    if (existing) {
      if (existing.emailVerified) throw new ApiError(409, "Email is already registered");
      // Unverified account: let the person retry with updated details
      await userRepo.updateUnverified(existing._id, { name: data.name, password, university: data.university ?? "", department: data.department ?? "" });
    } else {
      user = await userRepo.create({ ...data, password, role: roleFor(data.email), emailVerified: false });
      user = await userRepo.findByEmailWithOtp(data.email);
    }
    await otpService.issue(user, { force: true });
    return { email: data.email, requiresVerification: true };
  },

  // Step 2: confirm the code, then sign in
  async verifyEmail({ email, otp }) {
    const user = await userRepo.findByEmailWithOtp(email);
    if (!user) throw new ApiError(400, "Incorrect code or email", undefined, "OTP_INVALID");
    if (user.emailVerified) throw new ApiError(409, "This email is already verified. Please log in.", undefined, "ALREADY_VERIFIED");

    await otpService.check(user, otp);
    await userRepo.markVerified(user._id);
    const fresh = await userRepo.findById(user._id);
    return { user: fresh, token: signToken({ id: fresh.id }) };
  },

  async resendOtp({ email }) {
    const user = await userRepo.findByEmailWithOtp(email);
    // Same answer whether or not the account exists (don't leak who is registered)
    if (!user || user.emailVerified) return { message: GENERIC_RESEND };
    await otpService.issue(user);
    return { message: GENERIC_RESEND };
  },

  async login({ email, password }) {
    const user = await userRepo.findByEmailWithPassword(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ApiError(401, "Invalid email or password");
    }
    if (!user.emailVerified) {
      // correct password but email never confirmed: send a fresh code (ignore cooldown errors) and ask to verify
      const withOtp = await userRepo.findByEmailWithOtp(email);
      await otpService.issue(withOtp).catch((err) => { if (err.code !== "OTP_COOLDOWN") throw err; });
      throw new ApiError(403, "Please verify your email first. We've sent you a code.", undefined, "EMAIL_NOT_VERIFIED");
    }
    // keep role in sync with ADMIN_EMAIL (e.g. account existed before the role system)
    if (user.role !== roleFor(user.email)) {
      user.role = roleFor(user.email);
      await user.save();
    }
    return { user, token: signToken({ id: user.id }) };
  },
};
