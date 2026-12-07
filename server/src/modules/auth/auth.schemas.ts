import { z } from "zod";

const MIN_AGE = 13;
const MAX_AGE = 120;

function ageOn(birthDate: string, today: Date) {
  const [year, month, day] = birthDate.split("-").map(Number);
  const hadBirthdayThisYear = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthdayThisYear ? 0 : 1);
}

const birthDateSchema = z
  .iso.date("Informe sua data de nascimento")
  .refine((birthDate) => ageOn(birthDate, new Date()) >= MIN_AGE, `É preciso ter pelo menos ${MIN_AGE} anos`)
  .refine((birthDate) => ageOn(birthDate, new Date()) <= MAX_AGE, "Confira sua data de nascimento");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "E-mail muito longo")
  .pipe(z.email("Informe um e-mail válido"));

const newPasswordSchema = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres")
  .max(72, "A senha pode ter no máximo 72 caracteres");

const codeSchema = z.string().trim().regex(/^\d{6}$/, "O código tem 6 números");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(60, "Nome muito longo"),
  email: emailSchema,
  birthDate: birthDateSchema,
  password: newPasswordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe sua senha").max(72, "Senha inválida"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  email: emailSchema,
  code: codeSchema,
  password: newPasswordSchema,
});

export const verifyEmailSchema = z.object({
  code: codeSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
