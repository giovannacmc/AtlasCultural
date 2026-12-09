import type { Person, PersonResult, PublicProfile } from "../types/profile";
import { deleteJson, getJson, postJson } from "./http";

export function fetchProfile(username: string) {
  return getJson<PublicProfile>(`/profiles/${username}`);
}

export function followProfile(username: string) {
  return postJson<void>(`/profiles/${username}/follow`);
}

export function unfollowProfile(username: string) {
  return deleteJson(`/profiles/${username}/follow`);
}

export function searchPeople(text: string) {
  const query = new URLSearchParams({ q: text });
  return getJson<PersonResult[]>(`/profiles?${query}`);
}

export function fetchFollowers(username: string) {
  return getJson<Person[]>(`/profiles/${username}/followers`);
}

export function fetchFollowing(username: string) {
  return getJson<Person[]>(`/profiles/${username}/following`);
}
