import type { Discovery, DiscoveryKind, NewDiscovery } from "../types/discovery";
import { deleteJson, getJson, postJson } from "./http";

export function fetchSavedItems() {
  return getJson<Discovery[]>("/saved");
}

export function addSavedItem(item: NewDiscovery) {
  return postJson<Discovery>("/saved", item);
}

export function removeSavedItem(kind: DiscoveryKind, itemId: string) {
  return deleteJson(`/saved/${kind}/${itemId}`);
}
