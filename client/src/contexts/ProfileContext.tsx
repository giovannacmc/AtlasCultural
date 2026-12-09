import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const PROFILE_PARAM = "perfil";

type ProfileContextValue = {
  username: string | null;
  openProfile: (username: string) => void;
  closeProfile: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

function readUsernameFromUrl() {
  return new URLSearchParams(window.location.search).get(PROFILE_PARAM);
}

function writeUsernameToUrl(username: string | null) {
  const url = new URL(window.location.href);

  if (username) {
    url.searchParams.set(PROFILE_PARAM, username);
  } else {
    url.searchParams.delete(PROFILE_PARAM);
  }

  window.history.replaceState(null, "", url);
}

export function buildProfileUrl(username: string) {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set(PROFILE_PARAM, username);
  return url.toString();
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState<string | null>(readUsernameFromUrl);

  useEffect(() => {
    writeUsernameToUrl(username);
  }, [username]);

  return (
    <ProfileContext.Provider value={{ username, openProfile: setUsername, closeProfile: () => setUsername(null) }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile precisa estar dentro de ProfileProvider");
  }

  return context;
}
