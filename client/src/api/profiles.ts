import type { PublicProfile } from "../types/profile";
import { getJson } from "./http";

export function fetchProfile(username: string) {
  return getJson<PublicProfile>(`/profiles/${username}`);
}
