import { AppError } from "../errors/AppError.js";
import { cleanSongTitle } from "../lib/cleanSongTitle.js";
import { createRateLimiter } from "../lib/createRateLimiter.js";
import { fetchJson } from "../lib/fetchJson.js";
import { normalizeText } from "../lib/normalizeText.js";
import { wait } from "../lib/wait.js";

const DEEZER_API_URL = "https://api.deezer.com";
const QUOTA_ERROR_CODE = 4;
const MAX_ATTEMPTS = 6;
const RETRY_DELAY_IN_MS = 2000;
const LIVE_OR_REMIX = /ao vivo|en vivo|live|remix|ac[úu]stico|acoustic|instrumental/i;
const MAX_REQUESTS_PER_WINDOW = 35;
const WINDOW_IN_MS = 5000;

const waitForDeezer = createRateLimiter(MAX_REQUESTS_PER_WINDOW, WINDOW_IN_MS);

export type DeezerTrack = {
  id: number;
  title: string;
  preview: string;
  link: string;
  rank: number;
  artist: {
    id: number;
    name: string;
  };
  album: {
    cover_medium: string;
  };
};

export type DeezerTrackDetails = DeezerTrack & {
  duration: number;
  release_date: string;
  album: { title: string; cover_xl: string };
};

type DeezerError = {
  error?: { code: number; message: string };
};

type DeezerList<T> = DeezerError & {
  data?: T[];
};

async function deezerGet<T extends DeezerError>(path: string): Promise<T> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    await waitForDeezer();
    const body = await fetchJson<T>(`${DEEZER_API_URL}${path}`);

    if (body.error?.code === QUOTA_ERROR_CODE) {
      await wait(RETRY_DELAY_IN_MS * attempt);
      continue;
    }

    return body;
  }

  throw new AppError("O Deezer está ocupado agora, tente de novo em instantes", 503);
}

async function deezerGetList<T>(path: string) {
  const body = await deezerGet<DeezerList<T>>(path);

  if (body.error) {
    throw new AppError("O Deezer não conseguiu responder agora", 502);
  }

  return body.data ?? [];
}

export async function getArtistFans(artistId: number) {
  const body = await deezerGet<DeezerError & { nb_fan?: number }>(`/artist/${artistId}`);
  return body.nb_fan ?? 0;
}

export async function getArtistTopTracks(artistId: number, limit: number) {
  const tracks = await deezerGetList<DeezerTrack>(`/artist/${artistId}/top?limit=${limit}`);
  return tracks.filter((track) => track.artist.id === artistId && Boolean(track.preview));
}

export async function getTrack(trackId: number) {
  const body = await deezerGet<DeezerTrackDetails & DeezerError>(`/track/${trackId}`);
  return body.error || !body.preview ? null : body;
}

export function isLiveOrRemix(title: string) {
  return LIVE_OR_REMIX.test(title);
}

function mostPopular(tracks: DeezerTrack[]) {
  return tracks.reduce<DeezerTrack | null>((best, track) => (!best || track.rank > best.rank ? track : best), null);
}

export async function findArtistTrack(artistId: number, artistName: string, title: string) {
  const query = new URLSearchParams({ q: `artist:"${artistName}" track:"${cleanSongTitle(title)}"`, limit: "25" });
  const tracks = await deezerGetList<DeezerTrack>(`/search/track?${query}`);
  const artistTracks = tracks.filter((track) => track.artist.id === artistId && Boolean(track.preview));
  const studioTracks = artistTracks.filter((track) => !isLiveOrRemix(track.title));
  return mostPopular(studioTracks.length > 0 ? studioTracks : artistTracks);
}

type DeezerArtist = {
  id: number;
  name: string;
  nb_fan: number;
};

export async function findArtistByName(name: string) {
  const query = new URLSearchParams({ q: name, limit: "5" });
  const artists = await deezerGetList<DeezerArtist>(`/search/artist?${query}`);
  const sameName = artists.filter((artist) => normalizeText(artist.name) === normalizeText(name));
  return sameName.sort((first, second) => second.nb_fan - first.nb_fan)[0] ?? null;
}

type DeezerPlaylist = {
  id: number;
  title: string;
  nb_tracks: number;
};

const PLAYLIST_SEARCH_SIZE = 25;
const MIN_PLAYLIST_TRACKS = 8;

export async function findPlaylistTracks(text: string, playlistsToCheck: number) {
  const query = new URLSearchParams({ q: text, limit: String(PLAYLIST_SEARCH_SIZE) });
  const name = normalizeText(text);
  const found = await deezerGetList<DeezerPlaylist>(`/search/playlist?${query}`);
  const playlists = found
    .filter((playlist) => playlist.nb_tracks >= MIN_PLAYLIST_TRACKS && normalizeText(playlist.title).includes(name))
    .slice(0, playlistsToCheck);
  const lists = await Promise.all(
    playlists.map((playlist) => deezerGetList<DeezerTrack>(`/playlist/${playlist.id}/tracks?limit=50`).catch(() => [])),
  );
  const fromPlaylists = lists.flat();
  const searched = await searchTracks(text, 50).catch(() => []);
  const withCountryName = searched.filter((track) => normalizeText(`${track.title} ${track.artist.name}`).includes(name));

  return [...fromPlaylists, ...withCountryName].filter((track) => Boolean(track.preview) && !isLiveOrRemix(track.title));
}

export function searchTracks(text: string, limit: number) {
  const query = new URLSearchParams({ q: text, limit: String(limit) });
  return deezerGetList<DeezerTrack>(`/search/track?${query}`);
}
