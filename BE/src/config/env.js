import "dotenv/config";

export const env = {
  port: process.env.PORT || 8080,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/skillswap",
  jwtSecret: process.env.JWT_SECRET || "dev_secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  adminEmail: (process.env.ADMIN_EMAIL || "").toLowerCase(),
  openRouterKey: process.env.OPENROUTER_API_KEY || "",
  openRouterModel: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
  openRouterBaseUrl: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true", // true for port 465
    user: process.env.SMTP_USER || "",
    pass: (process.env.SMTP_PASS || "").replace(/\s+/g, ""), // Google shows app passwords with spaces; they are not part of the password
    from: process.env.SMTP_FROM || "TaleemLink <no-reply@taleemlink.app>",
  },
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
};
