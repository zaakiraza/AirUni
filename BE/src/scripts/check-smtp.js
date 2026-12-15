// Usage: npm run check:smtp  - logs in to your SMTP server (sends NO email) and reports the result.
import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const { host, port, secure, user, pass } = env.smtp;
if (!host || !user || !pass) {
  console.log("SMTP is not configured: set SMTP_HOST, SMTP_USER and SMTP_PASS in BE/.env");
  process.exit(1);
}
const transport = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
try {
  await transport.verify();
  console.log(`OK: connected to ${host}:${port} and logged in as ${user}`);
} catch (err) {
  console.log(`FAILED: ${err.message}`);
  if (/535|Username and Password not accepted|Invalid login/i.test(err.message)) {
    console.log("-> Gmail rejected the login. Use a 16-character APP PASSWORD (not your normal Gmail password), and 2-Step Verification must be on.");
  }
  process.exit(1);
}
