import type { Avatar } from "../components/avatar/avatarOptions";

export type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  birthDate: string | null;
  avatar: Avatar | null;
  emailVerified: boolean;
  isAdmin: boolean;
  createdAt: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = LoginInput & {
  name: string;
  birthDate: string;
};

export type ResetPasswordInput = {
  email: string;
  code: string;
  password: string;
};
