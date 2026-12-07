import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
  CLIENT_URL: z.string().default("http://localhost:5173"),
  TMDB_TOKEN: z.string().default(""),
  LASTFM_API_KEY: z.string().default(""),
});

export const env = envSchema.parse(process.env);
