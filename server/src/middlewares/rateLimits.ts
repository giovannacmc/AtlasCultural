import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES_IN_MS = 15 * 60 * 1000;

export const apiRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES_IN_MS,
  limit: 900,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas requisições seguidas. Espere um pouco e tente de novo." },
});

export const authRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES_IN_MS,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas tentativas de login. Espere alguns minutos e tente de novo." },
});

export const socialRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES_IN_MS,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas ações seguidas. Espere alguns minutos e tente de novo." },
});

export const emailRateLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES_IN_MS,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitos códigos pedidos seguidos. Espere alguns minutos e tente de novo." },
});
