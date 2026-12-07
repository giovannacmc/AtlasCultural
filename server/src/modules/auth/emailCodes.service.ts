import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import { AppError } from "../../errors/AppError.js";
import { EmailCodePurpose } from "../../generated/prisma/client.js";
import { sendEmail } from "../../lib/mailer.js";
import { prisma } from "../../lib/prisma.js";

const CODE_DURATION_IN_MINUTES = 15;
const MAX_ATTEMPTS = 5;
const RESEND_WAIT_IN_SECONDS = 60;

const EMAIL_TEXTS: Record<EmailCodePurpose, { subject: string; intro: string }> = {
  VERIFY_EMAIL: {
    subject: "Confirme seu e-mail no Atlas Cultural",
    intro: "Use o código abaixo para confirmar seu e-mail no Atlas Cultural.",
  },
  RESET_PASSWORD: {
    subject: "Código para criar uma nova senha no Atlas Cultural",
    intro: "Recebemos um pedido para criar uma nova senha na sua conta do Atlas Cultural.",
  },
};

function hashCode(code: string) {
  return createHmac("sha256", env.JWT_SECRET).update(code).digest("hex");
}

function isSameHash(first: string, second: string) {
  return timingSafeEqual(Buffer.from(first, "hex"), Buffer.from(second, "hex"));
}

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

function buildEmail(name: string, purpose: EmailCodePurpose, code: string) {
  const { subject, intro } = EMAIL_TEXTS[purpose];
  const ending = `O código vale por ${CODE_DURATION_IN_MINUTES} minutos. Se não foi você, é só ignorar este e-mail.`;

  return {
    subject,
    text: `Olá, ${name}!\n\n${intro}\n\n${code}\n\n${ending}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f1b3a; max-width: 480px">
        <p>Olá, ${escapeHtml(name)}!</p>
        <p>${intro}</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 24px 0">${code}</p>
        <p style="color: #6b6880">${ending}</p>
      </div>
    `,
  };
}

export async function sendEmailCode(user: { id: string; name: string; email: string }, purpose: EmailCodePurpose) {
  const lastCode = await prisma.emailCode.findFirst({
    where: { userId: user.id, purpose },
    orderBy: { createdAt: "desc" },
  });

  const secondsSinceLastCode = lastCode ? (Date.now() - lastCode.createdAt.getTime()) / 1000 : Infinity;

  if (secondsSinceLastCode < RESEND_WAIT_IN_SECONDS) {
    throw new AppError("Espere um minuto antes de pedir outro código", 429);
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  await prisma.emailCode.deleteMany({ where: { userId: user.id, purpose } });
  await prisma.emailCode.create({
    data: {
      userId: user.id,
      purpose,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + CODE_DURATION_IN_MINUTES * 60 * 1000),
    },
  });

  await sendEmail({ to: user.email, ...buildEmail(user.name, purpose, code) });
}

export async function consumeEmailCode(userId: string, purpose: EmailCodePurpose, code: string) {
  const savedCode = await prisma.emailCode.findFirst({
    where: { userId, purpose, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  if (!savedCode || savedCode.attempts >= MAX_ATTEMPTS) {
    throw new AppError("Código inválido ou expirado. Peça um novo código.", 400);
  }

  if (!isSameHash(savedCode.codeHash, hashCode(code))) {
    await prisma.emailCode.update({ where: { id: savedCode.id }, data: { attempts: { increment: 1 } } });
    throw new AppError("Código incorreto", 400);
  }

  await prisma.emailCode.deleteMany({ where: { userId, purpose } });
}
