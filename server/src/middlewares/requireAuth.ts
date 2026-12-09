import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { findSessionUser, isAdmin } from "../modules/auth/auth.service.js";
import { readSession, SESSION_COOKIE } from "../modules/auth/auth.session.js";

export async function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const user = await findSessionUser(readSession(request.cookies?.[SESSION_COOKIE]));

  if (!user) {
    throw new AppError("Entre na sua conta para continuar", 401);
  }

  request.userId = user.id;
  request.isAdmin = isAdmin(user);
  next();
}

export function requireAdmin(request: Request, _response: Response, next: NextFunction) {
  if (!request.isAdmin) {
    throw new AppError("Área restrita", 403);
  }

  next();
}

export function getUserId(request: Request) {
  if (!request.userId) {
    throw new AppError("Entre na sua conta para continuar", 401);
  }

  return request.userId;
}

export async function optionalAuth(request: Request, _response: Response, next: NextFunction) {
  const user = await findSessionUser(readSession(request.cookies?.[SESSION_COOKIE]));

  if (user) {
    request.userId = user.id;
    request.isAdmin = isAdmin(user);
  }

  next();
}
