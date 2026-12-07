import nodemailer from "nodemailer";
import { env, isProduction } from "../config/env.js";
import { AppError } from "../errors/AppError.js";

type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

const isMailerConfigured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const transporter = isMailerConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

export async function sendEmail(email: Email) {
  if (!transporter) {
    if (isProduction) {
      throw new AppError("O envio de e-mails não está configurado", 503);
    }

    console.log(`\n[e-mail para ${email.to}] ${email.subject}\n${email.text}\n`);
    return;
  }

  await transporter.sendMail({ from: env.EMAIL_FROM || env.SMTP_USER, ...email });
}
