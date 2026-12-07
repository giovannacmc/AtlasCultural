import type { SearchResults } from "../types/search";
import { getJson } from "./http";

export function searchEverything(text: string) {
  const query = new URLSearchParams({ q: text });
  return getJson<SearchResults>(`/search?${query}`);
}
