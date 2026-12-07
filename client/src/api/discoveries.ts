import type { Discovery, DiscoveryKind, NewDiscovery, Passport } from "../types/discovery";
import { deleteJson, getJson, postJson } from "./http";

export function fetchDiscoveries() {
  return getJson<Discovery[]>("/discoveries");
}

export function fetchPassport() {
  return getJson<Passport>("/discoveries/passport");
}

export function addDiscovery(discovery: NewDiscovery) {
  return postJson<Discovery>("/discoveries", discovery);
}

export function removeDiscovery(kind: DiscoveryKind, itemId: string) {
  return deleteJson(`/discoveries/${kind}/${itemId}`);
}
