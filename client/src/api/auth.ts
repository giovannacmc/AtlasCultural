import type { Avatar } from "../components/avatar/avatarOptions";
import type { LoginInput, RegisterInput, ResetPasswordInput, User } from "../types/user";
import { deleteJson, getJson, postJson, putJson } from "./http";

export function fetchCurrentUser() {
  return getJson<User | null>("/auth/me");
}

export function register(input: RegisterInput) {
  return postJson<User>("/auth/register", input);
}

export function login(input: LoginInput) {
  return postJson<User>("/auth/login", input);
}

export function logout() {
  return postJson<void>("/auth/logout");
}

export function deleteAccount() {
  return deleteJson("/auth/me");
}

export function saveUsername(username: string) {
  return putJson<User>("/auth/me/username", { username });
}

export function saveAvatar(avatar: Avatar) {
  return putJson<User>("/auth/me/avatar", avatar);
}

export function requestPasswordReset(email: string) {
  return postJson<{ message: string }>("/auth/password/forgot", { email });
}

export function resetPassword(input: ResetPasswordInput) {
  return postJson<User>("/auth/password/reset", input);
}

export function sendVerificationCode() {
  return postJson<void>("/auth/me/email/code");
}

export function verifyEmail(code: string) {
  return postJson<User>("/auth/me/email/verify", { code });
}
