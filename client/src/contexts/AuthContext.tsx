import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useState, type ReactNode } from "react";
import * as authApi from "../api/auth";
import type { Avatar } from "../components/avatar/avatarOptions";
import type { LoginInput, RegisterInput, ResetPasswordInput, User } from "../types/user";

const PUBLIC_QUERIES = ["me", "countries", "movies", "movie", "music", "track"];

export type AuthMode = "login" | "register" | "forgot";

type AuthContextValue = {
  user: User | null;
  authMode: AuthMode | null;
  authReason: string | null;
  openAuth: (mode: AuthMode, reason?: string) => void;
  closeAuth: () => void;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  resetPassword: (input: ResetPasswordInput) => Promise<void>;
  verifyEmail: (code: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  isAvatarEditorOpen: boolean;
  openAvatarEditor: () => void;
  closeAvatarEditor: () => void;
  saveAvatar: (avatar: Avatar) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [isAvatarEditorOpen, setIsAvatarEditorOpen] = useState(false);

  const { data: user = null } = useQuery({
    queryKey: ["me"],
    queryFn: authApi.fetchCurrentUser,
    staleTime: Infinity,
  });

  function openAuth(mode: AuthMode, reason?: string) {
    setAuthMode(mode);
    setAuthReason(reason ?? null);
  }

  function closeAuth() {
    setAuthMode(null);
    setAuthReason(null);
  }

  function signIn(signedUser: User) {
    queryClient.setQueryData(["me"], signedUser);
    closeAuth();
  }

  function signOut() {
    queryClient.setQueryData(["me"], null);
    setIsAvatarEditorOpen(false);
    queryClient.removeQueries({ predicate: (query) => !PUBLIC_QUERIES.includes(String(query.queryKey[0])) });
  }

  async function login(input: LoginInput) {
    signIn(await authApi.login(input));
  }

  async function register(input: RegisterInput) {
    signIn(await authApi.register(input));
    setIsAvatarEditorOpen(true);
  }

  async function resetPassword(input: ResetPasswordInput) {
    signIn(await authApi.resetPassword(input));
  }

  async function verifyEmail(code: string) {
    queryClient.setQueryData(["me"], await authApi.verifyEmail(code));
  }

  async function saveAvatar(avatar: Avatar) {
    queryClient.setQueryData(["me"], await authApi.saveAvatar(avatar));
    setIsAvatarEditorOpen(false);
  }

  async function logout() {
    await authApi.logout();
    signOut();
  }

  async function deleteAccount() {
    await authApi.deleteAccount();
    signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        authMode,
        authReason,
        openAuth,
        closeAuth,
        login,
        register,
        resetPassword,
        verifyEmail,
        logout,
        deleteAccount,
        isAvatarEditorOpen,
        openAvatarEditor: () => setIsAvatarEditorOpen(true),
        closeAvatarEditor: () => setIsAvatarEditorOpen(false),
        saveAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth precisa estar dentro de AuthProvider");
  }

  return context;
}
