import type { Request, Response } from "express";
import { getUserId } from "../../middlewares/requireAuth.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.schemas.js";
import {
  deleteUser,
  endAllSessions,
  findSessionUser,
  loginUser,
  markAsSeen,
  registerUser,
  requestPasswordReset,
  resetPassword,
  sendVerificationCode,
  toPublicUser,
  toSession,
  updateAvatar,
  verifyEmail,
} from "./auth.service.js";
import { updateUsername, updateUsernameSchema } from "./usernames.js";
import { endSession, readSession, SESSION_COOKIE, startSession } from "./auth.session.js";
import { avatarSchema } from "./avatar.schema.js";

export async function registerController(request: Request, response: Response) {
  const input = registerSchema.parse(request.body);
  const user = await registerUser(input);
  startSession(response, toSession(user));
  response.status(201).json(toPublicUser(user));
}

export async function loginController(request: Request, response: Response) {
  const input = loginSchema.parse(request.body);
  const user = await loginUser(input);
  startSession(response, toSession(user));
  response.json(toPublicUser(user));
}

export async function logoutController(request: Request, response: Response) {
  await endAllSessions(readSession(request.cookies?.[SESSION_COOKIE]));
  endSession(response);
  response.status(204).end();
}

export async function getCurrentUserController(request: Request, response: Response) {
  const user = await findSessionUser(readSession(request.cookies?.[SESSION_COOKIE]));

  if (!user) {
    endSession(response);
    response.json(null);
    return;
  }

  await markAsSeen(user);
  response.json(toPublicUser(user));
}

export async function forgotPasswordController(request: Request, response: Response) {
  const { email } = forgotPasswordSchema.parse(request.body);
  await requestPasswordReset(email);
  response.json({ message: "Se esse e-mail tiver uma conta, enviamos um código para ele." });
}

export async function resetPasswordController(request: Request, response: Response) {
  const input = resetPasswordSchema.parse(request.body);
  const user = await resetPassword(input);
  startSession(response, toSession(user));
  response.json(toPublicUser(user));
}

export async function sendVerificationCodeController(request: Request, response: Response) {
  await sendVerificationCode(getUserId(request));
  response.status(204).end();
}

export async function verifyEmailController(request: Request, response: Response) {
  const { code } = verifyEmailSchema.parse(request.body);
  const user = await verifyEmail(getUserId(request), code);
  response.json(toPublicUser(user));
}

export async function updateAvatarController(request: Request, response: Response) {
  const avatar = avatarSchema.parse(request.body);
  const user = await updateAvatar(getUserId(request), avatar);
  response.json(toPublicUser(user));
}

export async function deleteAccountController(request: Request, response: Response) {
  await deleteUser(getUserId(request));
  endSession(response);
  response.status(204).end();
}

export async function updateUsernameController(request: Request, response: Response) {
  const { username } = updateUsernameSchema.parse(request.body);
  const user = await updateUsername(getUserId(request), username);
  response.json(toPublicUser(user));
}
