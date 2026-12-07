import { env } from "../config/env.js";
import { fetchJson } from "../lib/fetchJson.js";

const OMDB_API_URL = "https://www.omdbapi.com/";

export type OmdbMovie = {
  Response: "True" | "False";
  imdbRating?: string;
  imdbVotes?: string;
  Ratings?: { Source: string; Value: string }[];
};

export function isOmdbConfigured() {
  return Boolean(env.OMDB_API_KEY);
}

export function fetchOmdbMovie(imdbId: string) {
  const query = new URLSearchParams({ i: imdbId, apikey: env.OMDB_API_KEY });
  return fetchJson<OmdbMovie>(`${OMDB_API_URL}?${query}`);
}
