import { AppError } from "../../errors/AppError.js";
import { getTrack, searchTracks, type DeezerTrack } from "../../integrations/deezer.js";
import {
  findArtistArticles,
  findArtistCountryCode,
  findCountryId,
  findMusicArtists,
  findSongDetails,
  type WikidataSongDetails,
} from "../../integrations/wikidata.js";
import { getWikipediaSummary } from "../../integrations/wikipedia.js";
import { cleanSongTitle } from "../../lib/cleanSongTitle.js";
import { cache } from "../../lib/cache.js";
import { withFallback } from "../../lib/withFallback.js";
import { findCountryByCode, findCountryLanguages } from "../countries/countries.service.js";
import { rankCountrySongs } from "./music.ranking.js";
import { getSavedRanking, listRankedCountries, saveRanking } from "./music.rankingStore.js";
import type { ExternalLink, Track, TrackDetails } from "./music.types.js";

const ONE_HOUR = 60 * 60;
const TEN_MINUTES = 60 * 10;
const ONE_WEEK = 60 * 60 * 24 * 7;
const ONE_MONTH = 60 * 60 * 24 * 30;
const TRACKS_PER_COUNTRY = 15;
const MIN_TRACKS_FOR_SURPRISE = 5;

function toTrack(deezerTrack: DeezerTrack): Track {
  return {
    id: deezerTrack.id,
    title: deezerTrack.title,
    artist: deezerTrack.artist.name,
    artistId: deezerTrack.artist.id,
    coverUrl: deezerTrack.album.cover_medium,
    previewUrl: deezerTrack.preview,
    deezerUrl: deezerTrack.link,
  };
}

function isTrack<T extends DeezerTrack>(track: T | null): track is T {
  return track !== null;
}

function findLocalArtists(countryCode: string) {
  return cache.remember(`music:artists:${countryCode}`, ONE_WEEK, async () => {
    const countryId = await cache.remember(`wikidata:country:${countryCode}`, ONE_MONTH, () =>
      findCountryId(countryCode),
    );

    return countryId ? findMusicArtists(countryId) : [];
  });
}

export async function refreshMusicRanking(countryCode: string) {
  const artists = await findLocalArtists(countryCode);
  const trackIds = await rankCountrySongs(artists, findCountryLanguages(countryCode), TRACKS_PER_COUNTRY);
  saveRanking(countryCode, trackIds);
  return trackIds;
}

function findMostFamousTrackIds(countryCode: string) {
  const savedTrackIds = getSavedRanking(countryCode);

  if (savedTrackIds) {
    return Promise.resolve(savedTrackIds);
  }

  return cache.remember(`music:ranking:${countryCode}`, ONE_WEEK, () => refreshMusicRanking(countryCode));
}

export function getMusicByCountry(countryCode: string) {
  const country = findCountryByCode(countryCode);

  return cache.remember(`music:country:${country.code}`, TEN_MINUTES, async () => {
    const trackIds = await findMostFamousTrackIds(country.code);
    const tracks = await Promise.all(trackIds.map(getTrack));

    return tracks.filter(isTrack).map(toTrack);
  });
}

export function searchTracksByText(text: string, limit: number) {
  return cache.remember(`music:search:${text}`, ONE_HOUR, async () => {
    const deezerTracks = await searchTracks(text, limit);
    return deezerTracks.filter((track) => Boolean(track.preview)).map(toTrack);
  });
}

export function getArtistCountryCode(deezerArtistId: number) {
  return cache.remember(`music:artist-country:${deezerArtistId}`, ONE_MONTH, () =>
    findArtistCountryCode(deezerArtistId),
  );
}

function buildLinks(track: Track, song: WikidataSongDetails | null): ExternalLink[] {
  const search = encodeURIComponent(`${track.artist} ${cleanSongTitle(track.title)}`);

  return [
    song?.spotifyId
      ? { platform: "spotify", url: `https://open.spotify.com/track/${song.spotifyId}`, isDirect: true }
      : { platform: "spotify", url: `https://open.spotify.com/search/${search}`, isDirect: false },
    song?.youtubeId
      ? { platform: "youtube", url: `https://www.youtube.com/watch?v=${song.youtubeId}`, isDirect: true }
      : { platform: "youtube", url: `https://www.youtube.com/results?search_query=${search}`, isDirect: false },
    { platform: "deezer", url: track.deezerUrl, isDirect: true },
  ];
}


export function getTrackDetails(trackId: number) {
  return cache.remember(`music:details:${trackId}`, ONE_HOUR, async (): Promise<TrackDetails> => {
    const deezerTrack = await getTrack(trackId);

    if (!deezerTrack) {
      throw new AppError("Música não encontrada", 404);
    }

    const track = toTrack(deezerTrack);
    const [song, artistArticles] = await Promise.all([
      withFallback(() => findSongDetails(track.artistId, cleanSongTitle(track.title)), null),
      withFallback(() => findArtistArticles(track.artistId), {}),
    ]);
    const [aboutSong, aboutArtist] = await Promise.all([
      song ? getWikipediaSummary(song.articles) : null,
      getWikipediaSummary(artistArticles),
    ]);

    return {
      ...track,
      album: deezerTrack.album.title,
      releaseDate: song?.releaseDate ?? deezerTrack.release_date ?? null,
      durationInSeconds: deezerTrack.duration,
      composers: song?.composers ?? [],
      genres: song?.genres ?? [],
      links: buildLinks(track, song),
      aboutSong,
      aboutArtist,
    };
  });
}

export async function getFreshPreviewUrl(trackId: number) {
  const deezerTrack = await getTrack(trackId);

  if (!deezerTrack) {
    throw new AppError("Música não encontrada", 404);
  }

  return deezerTrack.preview;
}

export function listCountriesReadyForSurprise() {
  return listRankedCountries(MIN_TRACKS_FOR_SURPRISE);
}
