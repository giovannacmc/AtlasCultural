import bcrypt from "bcryptjs";
import { env } from "../../config/env.js";
import { AppError } from "../../errors/AppError.js";
import { EmailCodePurpose, type User } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import type { LoginInput, RegisterInput, ResetPasswordInput } from "./auth.schemas.js";
import type { Session } from "./auth.session.js";
import type { Avatar } from "./avatar.schema.js";
import { consumeEmailCode, sendEmailCode } from "./emailCodes.service.js";
import { generateUsername, isDuplicateError } from "./usernames.js";

const SALT_ROUNDS = 12;
const DUMMY_HASH = bcrypt.hashSync("senha-que-ninguem-usa", SALT_ROUNDS);
const LAST_SEEN_UPDATE_IN_MS = 5 * 60 * 1000;

export function isAdmin(user: User) {
  return Boolean(env.ADMIN_EMAIL) && user.email === env.ADMIN_EMAIL && user.emailVerifiedAt !== null;
}

export function toPublicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    birthDate: user.birthDate,
    avatar: user.avatar,
    emailVerified: user.emailVerifiedAt !== null,
    isAdmin: isAdmin(user),
    createdAt: user.createdAt,
  };
}

export function toSession(user: User): Session {
  return { userId: user.id, version: user.sessionVersion };
}

const CREATE_ATTEMPTS = 3;

async function createUserWithFreeUsername(data: { name: string; email: string; birthDate: Date; passwordHash: string }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await prisma.user.create({ data: { ...data, username: await generateUsername(data.name) } });
    } catch (error) {
      if (isDuplicateError(error, "email")) {
        throw new AppError("Já existe uma conta com esse e-mail", 409);
      }

      if (!isDuplicateError(error, "username") || attempt >= CREATE_ATTEMPTS) {
        throw error;
      }
    }
  }
}

export async function registerUser({ name, email, birthDate, password }: RegisterInput) {
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    throw new AppError("Já existe uma conta com esse e-mail", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUserWithFreeUsername({ name, email, birthDate: new Date(birthDate), passwordHash });

  await sendEmailCode(user, EmailCodePurpose.VERIFY_EMAIL).catch((error) => console.error(error));

  return user;
}

export async function loginUser({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const isPasswordCorrect = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !isPasswordCorrect) {
    throw new AppError("E-mail ou senha incorretos", 401);
  }

  return user;
}

export async function findSessionUser(session: Session | null) {
  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  return user && user.sessionVersion === session.version ? user : null;
}

export async function endAllSessions(session: Session | null) {
  if (!session) {
    return;
  }

  await prisma.user.updateMany({
    where: { id: session.userId, sessionVersion: session.version },
    data: { sessionVersion: { increment: 1 } },
  });
}

export async function markAsSeen(user: User) {
  const lastSeen = user.lastSeenAt?.getTime() ?? 0;

  if (Date.now() - lastSeen > LAST_SEEN_UPDATE_IN_MS) {
    await prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
  }
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    await sendEmailCode(user, EmailCodePurpose.RESET_PASSWORD);
  }
}

export async function resetPassword({ email, code, password }: ResetPasswordInput) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new AppError("Código inválido ou expirado. Peça um novo código.", 400);
  }

  await consumeEmailCode(user.id, EmailCodePurpose.RESET_PASSWORD, code);

  return prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
      sessionVersion: { increment: 1 },
      emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
    },
  });
}

export async function sendVerificationCode(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  if (user.emailVerifiedAt) {
    throw new AppError("Seu e-mail já está confirmado", 400);
  }

  await sendEmailCode(user, EmailCodePurpose.VERIFY_EMAIL);
}

export async function verifyEmail(userId: string, code: string) {
  await consumeEmailCode(userId, EmailCodePurpose.VERIFY_EMAIL, code);
  return prisma.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
}

export function updateAvatar(userId: string, avatar: Avatar) {
  return prisma.user.update({ where: { id: userId }, data: { avatar } });
}

export async function deleteUser(userId: string) {
  await prisma.user.delete({ where: { id: userId } });
}
