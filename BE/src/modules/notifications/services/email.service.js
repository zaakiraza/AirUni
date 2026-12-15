import nodemailer from "nodemailer";
import { env } from "../../../config/env.js";

const configured = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
const transport = configured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

export const emailConfigured = () => configured;

// Sends an email. Without SMTP config the email is printed to the server console (development mode).
export async function sendEmail({ to, subject, html, text }) {
  if (!transport) {
    console.log(`\n--- EMAIL (SMTP not configured, printed instead) ---\nTo: ${to}\nSubject: ${subject}\n${text}\n---------------------------------------------------\n`);
    return { sent: false };
  }
  await transport.sendMail({ from: env.smtp.from, to, subject, html, text });
  return { sent: true };
}
