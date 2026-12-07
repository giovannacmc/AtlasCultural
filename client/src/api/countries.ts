import type { Country } from "../types/country";
import { getJson } from "./http";

export function fetchCountries() {
  return getJson<Country[]>("/countries");
}
