import { fetchJson } from "../lib/fetchJson.js";
import { cleanSongTitle } from "../lib/cleanSongTitle.js";
import { normalizeText } from "../lib/normalizeText.js";

const LRCLIB_SEARCH_URL = "https://lrclib.net/api/search";

type LrclibResult = {
  artistName: string;
  plainLyrics: string | null;
};

function isSameArtist(first: string, second: string) {
  const firstName = normalizeText(first);
  const secondName = normalizeText(second);
  return firstName.includes(secondName) || secondName.includes(firstName);
}

export async function findLyrics(artistName: string, title: string) {
  const query = new URLSearchParams({ artist_name: artistName, track_name: cleanSongTitle(title) });

  try {
    const results = await fetchJson<LrclibResult[]>(`${LRCLIB_SEARCH_URL}?${query}`, {
      headers: { "User-Agent": "AtlasCultural/1.0 (portfolio project)" },
    });

    const match = results.find((result) => result.plainLyrics && isSameArtist(result.artistName, artistName));
    return match?.plainLyrics ?? null;
  } catch {
    return null;
  }
}
