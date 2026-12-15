import crypto from "node:crypto";
import { env } from "../../../config/env.js";
import { userRepo } from "../../users/repos/user.repo.js";
import { sendEmail } from "../../notifications/services/email.service.js";
import { otpEmail } from "../../notifications/services/templates.js";
import { ApiError } from "../../../utils/ApiError.js";

export const OTP_TTL_MIN = 10;
export const OTP_RESEND_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;

// Store only a keyed hash of the code, never the code itself
const hash = (otp) => crypto.createHmac("sha256", env.jwtSecret).update(String(otp)).digest("hex");
const safeEqual = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const otpService = {
  // Generates a code, stores its hash, emails it. `user` must be a doc loaded with findByEmailWithOtp.
  // force=true skips the resend cooldown (used right after registration).
  async issue(user, { force = false } = {}) {
    const waited = user.otpSentAt ? (Date.now() - user.otpSentAt.getTime()) / 1000 : Infinity;
    if (!force && waited < OTP_RESEND_SECONDS) {
      const wait = Math.ceil(OTP_RESEND_SECONDS - waited);
      throw new ApiError(429, `Please wait ${wait}s before requesting a new code`, undefined, "OTP_COOLDOWN");
    }
    const otp = String(crypto.randomInt(100000, 1000000));
    await userRepo.setOtp(user._id, hash(otp), new Date(Date.now() + OTP_TTL_MIN * 60_000));
    try {
      await sendEmail({ to: user.email, ...otpEmail({ name: user.name.split(" ")[0], otp, minutes: OTP_TTL_MIN }) });
    } catch (err) {
      console.error("OTP email failed:", err.message);
      throw new ApiError(502, "We couldn't send the verification email. Please try again in a moment.");
    }
  },

  // Throws unless `otp` is the current valid code for `user`
  async check(user, otp) {
    if (!user.otpHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      throw new ApiError(400, "This code has expired. Request a new one.", undefined, "OTP_EXPIRED");
    }
    if ((user.otpAttempts ?? 0) >= OTP_MAX_ATTEMPTS) {
      throw new ApiError(429, "Too many wrong attempts. Request a new code.", undefined, "OTP_LOCKED");
    }
    if (!safeEqual(hash(otp), user.otpHash)) {
      await userRepo.bumpOtpAttempts(user._id);
      const left = OTP_MAX_ATTEMPTS - (user.otpAttempts ?? 0) - 1;
      throw new ApiError(400, `Incorrect code. ${left > 0 ? `${left} attempt${left === 1 ? "" : "s"} left.` : "Request a new code."}`, undefined, "OTP_INVALID");
    }
  },
};
