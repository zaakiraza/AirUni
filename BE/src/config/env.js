import "dotenv/config";

export const env = {
  port: process.env.PORT || 8080,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/skillswap",
  jwtSecret: process.env.JWT_SECRET || "dev_secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  adminEmail: (process.env.ADMIN_EMAIL || "").toLowerCase(),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
};
