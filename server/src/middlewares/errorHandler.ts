import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

type HttpError = Error & { status?: number; expose?: boolean };

const CLIENT_ERROR_MESSAGES: Record<number, string> = {
  413: "Os dados enviados são grandes demais",
};

export function errorHandler(error: HttpError, _request: Request, response: Response, _next: NextFunction) {
  if (error.expose && error.status && error.status >= 400 && error.status < 500) {
    response.status(error.status).json({ message: CLIENT_ERROR_MESSAGES[error.status] ?? "Requisição inválida" });
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({ message: error.message });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({ message: error.issues[0]?.message ?? "Dados inválidos" });
    return;
  }

  console.error(error);
  response.status(500).json({ message: "Erro interno do servidor" });
}
