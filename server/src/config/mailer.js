import nodemailer from 'nodemailer';
import { env } from './env.js';

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transporter;
}

/** Send an email. In development without SMTP configured, the message is logged instead. */
export async function sendMail({ to, subject, html, text }) {
  if (!env.smtp.host) {
    console.log(`[mail:dev] To: ${to}\nSubject: ${subject}\n${text || html}\n`);
    return { dev: true };
  }
  return getTransporter().sendMail({ from: env.smtp.from, to, subject, html, text });
}
