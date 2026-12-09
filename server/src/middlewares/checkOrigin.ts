import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

function isSameSite(origin: string, host: string | undefined) {
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function checkOrigin(request: Request, _response: Response, next: NextFunction) {
  const origin = request.get("origin");

  if (
    SAFE_METHODS.includes(request.method) ||
    !origin ||
    origin === env.CLIENT_URL ||
    isSameSite(origin, request.get("host"))
  ) {
    next();
    return;
  }

  throw new AppError("Origem não permitida", 403);
}
