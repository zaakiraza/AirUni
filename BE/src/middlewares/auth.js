import { ApiError } from "../utils/ApiError.js";
import { verifyToken } from "../utils/jwt.js";
import { userRepo } from "../modules/users/repos/user.repo.js";

export async function authenticate(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new ApiError(401, "Authentication required");

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }
  const user = await userRepo.findById(payload.id);
  if (!user) throw new ApiError(401, "User no longer exists");
  req.user = user;
  next();
}

// Usage: router.use(authenticate, authorize(ROLES.ADMIN))
export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError(403, "You don't have permission to do this");
  next();
};
