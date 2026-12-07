import { env } from "../config/env.js";
import { fetchJson } from "../lib/fetchJson.js";

const LASTFM_API_URL = "https://ws.audioscrobbler.com/2.0/";

type LastfmArtistInfoResponse = {
  artist?: {
    stats: { listeners: string };
  };
};

type LastfmTopTracksResponse = {
  toptracks?: {
    track: { name: string }[];
  };
};

export function isLastfmEnabled() {
  return Boolean(env.LASTFM_API_KEY);
}

function buildUrl(params: Record<string, string>) {
  const query = new URLSearchParams({ ...params, api_key: env.LASTFM_API_KEY, autocorrect: "1", format: "json" });
  return `${LASTFM_API_URL}?${query}`;
}

export async function getArtistListeners(artistName: string) {
  try {
    const response = await fetchJson<LastfmArtistInfoResponse>(buildUrl({ method: "artist.getinfo", artist: artistName }));
    return Number(response.artist?.stats.listeners ?? 0);
  } catch {
    return 0;
  }
}

export async function getMostPlayedSongTitles(artistName: string, limit: number) {
  try {
    const url = buildUrl({ method: "artist.gettoptracks", artist: artistName, limit: String(limit) });
    const response = await fetchJson<LastfmTopTracksResponse>(url);
    return (response.toptracks?.track ?? []).map((track) => track.name);
  } catch {
    return [];
  }
}
