import { z } from "zod";
import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../lib/prisma.js";

const MIN_LENGTH = 3;
const MAX_LENGTH = 20;
const BASE_MAX_LENGTH = 15;
const GENERATION_ATTEMPTS = 20;
const FALLBACK_BASE = "viajante";
const RESERVED = ["admin", "administrador", "atlas", "atlascultural", "suporte", "ajuda", "perfil", "api", "root", "sistema", "moderador"];

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((username) => username.replace(/^@/, ""))
  .pipe(
    z
      .string()
      .regex(
        new RegExp(`^[a-z0-9_]{${MIN_LENGTH},${MAX_LENGTH}}$`),
        `Use de ${MIN_LENGTH} a ${MAX_LENGTH} letras sem acento, números ou _`,
      )
      .refine((username) => !RESERVED.includes(username), "Esse nome de usuário não está disponível"),
  );

export const updateUsernameSchema = z.object({ username: usernameSchema });

function toBase(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/\s+/)[0]
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, BASE_MAX_LENGTH);

  return base.length >= MIN_LENGTH && !RESERVED.includes(base) ? base : FALLBACK_BASE;
}

async function isTaken(username: string) {
  const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });
  return user !== null;
}

export async function generateUsername(name: string) {
  const base = toBase(name);

  if (!(await isTaken(base))) {
    return base;
  }

  for (let attempt = 0; attempt < GENERATION_ATTEMPTS; attempt++) {
    const candidate = `${base}${Math.floor(Math.random() * 10000)}`;

    if (!(await isTaken(candidate))) {
      return candidate;
    }
  }

  throw new AppError("Não foi possível criar sua conta agora. Tente de novo.", 500);
}

export function isDuplicateError(error: unknown, field: string) {
  const prismaError = error as { code?: string; meta?: { target?: unknown } };
  return prismaError.code === "P2002" && JSON.stringify(prismaError.meta ?? "").includes(field);
}

export async function updateUsername(userId: string, requestedUsername: string) {
  const username = usernameSchema.parse(requestedUsername);
  const owner = await prisma.user.findUnique({ where: { username }, select: { id: true } });

  if (owner && owner.id !== userId) {
    throw new AppError("Esse nome de usuário já está em uso", 409);
  }

  try {
    return await prisma.user.update({ where: { id: userId }, data: { username } });
  } catch (error) {
    if (isDuplicateError(error, "username")) {
      throw new AppError("Esse nome de usuário já está em uso", 409);
    }

    throw error;
  }
}
