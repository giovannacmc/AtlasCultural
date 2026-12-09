import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { env, isProduction } from "../../config/env.js";

export const SESSION_COOKIE = "atlas_session";

const SESSION_DURATION_IN_DAYS = 7;
const SIGNING_ALGORITHM = "HS256";
const SESSION_DURATION_IN_MS = SESSION_DURATION_IN_DAYS * 24 * 60 * 60 * 1000;

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
};

export type Session = {
  userId: string;
  version: number;
};

export function startSession(response: Response, { userId, version }: Session) {
  const token = jwt.sign({ version }, env.JWT_SECRET, {
    algorithm: SIGNING_ALGORITHM,
    subject: userId,
    expiresIn: `${SESSION_DURATION_IN_DAYS}d`,
  });

  response.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_DURATION_IN_MS });
}

export function endSession(response: Response) {
  response.clearCookie(SESSION_COOKIE, cookieOptions);
}

export function readSession(token: unknown): Session | null {
  if (typeof token !== "string") {
    return null;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: [SIGNING_ALGORITHM] });

    if (typeof payload !== "object" || !payload.sub || typeof payload.version !== "number") {
      return null;
    }

    return { userId: payload.sub, version: payload.version };
  } catch {
    return null;
  }
}
