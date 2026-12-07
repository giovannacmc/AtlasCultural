import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().default(3333),
  CLIENT_URL: z.string().default("http://localhost:5173"),
  DATABASE_URL: z.string().min(1, "Informe a DATABASE_URL no arquivo .env"),
  JWT_SECRET: z.string().min(32, "A JWT_SECRET precisa ter pelo menos 32 caracteres"),
  ADMIN_EMAIL: z.string().trim().toLowerCase().default(""),
  SMTP_HOST: z.string().default(""),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  EMAIL_FROM: z.string().default(""),
  TMDB_TOKEN: z.string().trim().default(""),
  OMDB_API_KEY: z.string().trim().default(""),
  LASTFM_API_KEY: z.string().default(""),
});

export const env = envSchema.parse(process.env);

export const isProduction = env.NODE_ENV === "production";
