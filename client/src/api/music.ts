import type { Track, TrackDetails } from "../types/track";
import { getJson } from "./http";

export function fetchMusicByCountry(countryCode: string) {
  return getJson<Track[]>(`/music?country=${countryCode}`);
}

export function fetchReadyCountryCodes() {
  return getJson<string[]>("/music/ready-countries");
}

export function fetchTrackDetails(trackId: number) {
  return getJson<TrackDetails>(`/music/tracks/${trackId}`);
}

export async function fetchFreshPreviewUrl(trackId: number) {
  const { previewUrl } = await getJson<{ previewUrl: string }>(`/music/tracks/${trackId}/preview`);
  return previewUrl;
}

export async function fetchArtistCountryCode(artistId: number) {
  const { countryCode } = await getJson<{ countryCode: string }>(`/music/artists/${artistId}/country`);
  return countryCode;
}
