import { AppError } from "../../errors/AppError.js";
import {
  findArtistByName,
  findPlaylistTracks,
  getTrack,
  searchTracks,
  type DeezerTrack,
} from "../../integrations/deezer.js";
import {
  findArtistArticles,
  findArtistCountryCode,
  findCountryId,
  findMusicArtists,
  findMusicArtistsBornIn,
  findMusicArtistsWithoutDeezer,
  findSongDetails,
  type WikidataArtist,
  type WikidataSongDetails,
} from "../../integrations/wikidata.js";
import { getWikipediaSummary } from "../../integrations/wikipedia.js";
import { cleanSongTitle } from "../../lib/cleanSongTitle.js";
import { cache } from "../../lib/cache.js";
import { mapInBatches } from "../../lib/mapInBatches.js";
import { withFallback } from "../../lib/withFallback.js";
import { findCountryByCode, findCountryLanguages, listNeighbors } from "../countries/countries.service.js";
import { rankCountrySongs } from "./music.ranking.js";
import {
  getSavedAboutCount,
  getSavedLocalCount,
  getSavedRanking,
  listRankedCountries,
  saveRanking,
} from "./music.rankingStore.js";
import type { ExternalLink, Track, TrackDetails, TrackOrigin } from "./music.types.js";

const ONE_HOUR = 60 * 60;
const TEN_MINUTES = 60 * 10;
const ONE_WEEK = 60 * 60 * 24 * 7;
const ONE_MONTH = 60 * 60 * 24 * 30;
const TRACKS_PER_COUNTRY = 15;
const MIN_TRACKS_FOR_SURPRISE = 5;
const ENOUGH_ARTISTS = 30;
const PLAYLISTS_TO_CHECK = 3;
const MAX_PLAYLIST_SONGS_PER_ARTIST = 2;
const DEEZER_SEARCH_BATCH = 5;
const MIN_FANS_FOR_NAME_MATCH = 50;

function toTrack(deezerTrack: DeezerTrack, origin: TrackOrigin = "local"): Track {
  return {
    id: deezerTrack.id,
    origin,
    title: deezerTrack.title,
    artist: deezerTrack.artist.name,
    artistId: deezerTrack.artist.id,
    coverUrl: deezerTrack.album.cover_medium,
    previewUrl: deezerTrack.preview,
    deezerUrl: deezerTrack.link,
  };
}

async function findArtistsOnDeezer(countryId: string, knownArtists: WikidataArtist[]) {
  const knownIds = new Set(knownArtists.map((artist) => artist.deezerId));
  const names = await findMusicArtistsWithoutDeezer(countryId);
  const found = await mapInBatches(names, DEEZER_SEARCH_BATCH, async (artist) => {
    const deezerArtist = await withFallback(() => findArtistByName(artist.name), null);
    return deezerArtist && deezerArtist.nb_fan >= MIN_FANS_FOR_NAME_MATCH && !knownIds.has(deezerArtist.id)
      ? { deezerId: deezerArtist.id, name: artist.name, links: artist.links }
      : null;
  });

  return found.filter((artist): artist is WikidataArtist => artist !== null);
}

function findLocalArtists(countryCode: string) {
  return cache.remember(`music:artists:${countryCode}`, ONE_WEEK, async () => {
    const countryId = await cache.remember(`wikidata:country:${countryCode}`, ONE_MONTH, () =>
      findCountryId(countryCode),
    );

    if (!countryId) {
      return [];
    }

    const artists = await findMusicArtists(countryId);

    if (artists.length >= ENOUGH_ARTISTS) {
      return artists;
    }

    const knownIds = new Set(artists.map((artist) => artist.deezerId));
    const bornHere = await withFallback(() => findMusicArtistsBornIn(countryId), []);
    const withBirthplace = [...artists, ...bornHere.filter((artist) => !knownIds.has(artist.deezerId))];

    if (withBirthplace.length >= ENOUGH_ARTISTS) {
      return withBirthplace;
    }

    return [...withBirthplace, ...(await findArtistsOnDeezer(countryId, withBirthplace))];
  });
}

async function findPlaylistSongs(countryCode: string, knownTrackIds: number[], amount: number) {
  const country = findCountryByCode(countryCode);
  const tracks = await withFallback(() => findPlaylistTracks(country.englishName, PLAYLISTS_TO_CHECK), []);
  const songsPerArtist = new Map<number, number>();
  const picked: number[] = [];

  for (const track of tracks.sort((first, second) => second.rank - first.rank)) {
    const artistSongs = songsPerArtist.get(track.artist.id) ?? 0;

    if (picked.length >= amount || knownTrackIds.includes(track.id) || picked.includes(track.id)) {
      continue;
    }

    if (artistSongs < MAX_PLAYLIST_SONGS_PER_ARTIST) {
      picked.push(track.id);
      songsPerArtist.set(track.artist.id, artistSongs + 1);
    }
  }

  return picked;
}

function findRegionSongs(countryCode: string, knownTrackIds: number[], amount: number) {
  const neighbors = listNeighbors(countryCode);
  const localLists = neighbors.map((neighbor) =>
    (getSavedRanking(neighbor.code) ?? []).slice(0, getSavedLocalCount(neighbor.code)),
  );
  const fullLists = neighbors.map((neighbor) => getSavedRanking(neighbor.code) ?? []);
  const fromLocal = pickInTurns(localLists, knownTrackIds, amount);

  if (fromLocal.length >= amount) {
    return fromLocal;
  }

  return [...fromLocal, ...pickInTurns(fullLists, [...knownTrackIds, ...fromLocal], amount - fromLocal.length)];
}

function pickInTurns(neighborLists: number[][], knownTrackIds: number[], amount: number) {
  const picked: number[] = [];
  const longest = Math.max(0, ...neighborLists.map((list) => list.length));

  for (let position = 0; position < longest && picked.length < amount; position++) {
    for (const list of neighborLists) {
      const trackId = list[position];

      if (trackId && picked.length < amount && !knownTrackIds.includes(trackId) && !picked.includes(trackId)) {
        picked.push(trackId);
      }
    }
  }

  return picked;
}

export async function refreshMusicRanking(countryCode: string) {
  const artists = await findLocalArtists(countryCode);
  const localTrackIds = await rankCountrySongs(artists, findCountryLanguages(countryCode), TRACKS_PER_COUNTRY);
  const missing = TRACKS_PER_COUNTRY - localTrackIds.length;
  const playlistTrackIds = missing > 0 ? await findPlaylistSongs(countryCode, localTrackIds, missing) : [];
  const knownTrackIds = [...localTrackIds, ...playlistTrackIds];
  const stillMissing = TRACKS_PER_COUNTRY - knownTrackIds.length;
  const regionTrackIds = stillMissing > 0 ? findRegionSongs(countryCode, knownTrackIds, stillMissing) : [];
  const trackIds = [...knownTrackIds, ...regionTrackIds];

  const previousTrackIds = getSavedRanking(countryCode) ?? [];
  const previousLocalCount = getSavedLocalCount(countryCode);
  const isBetter =
    trackIds.length > previousTrackIds.length ||
    (trackIds.length === previousTrackIds.length && localTrackIds.length >= previousLocalCount);

  if (!isBetter) {
    return previousTrackIds;
  }

  saveRanking(countryCode, trackIds, localTrackIds.length, playlistTrackIds.length);
  return trackIds;
}

function findMostFamousTrackIds(countryCode: string) {
  const savedTrackIds = getSavedRanking(countryCode);

  if (savedTrackIds) {
    return Promise.resolve(savedTrackIds);
  }

  return cache.remember(`music:ranking:${countryCode}`, ONE_WEEK, () => refreshMusicRanking(countryCode));
}

function trackOrigin(index: number, localCount: number, aboutEnd: number): TrackOrigin {
  if (index < localCount) {
    return "local";
  }

  return index < aboutEnd ? "about" : "region";
}

export function getMusicByCountry(countryCode: string) {
  const country = findCountryByCode(countryCode);

  return cache.remember(`music:country:${country.code}`, TEN_MINUTES, async () => {
    const trackIds = await findMostFamousTrackIds(country.code);
    const localCount = getSavedLocalCount(country.code) || trackIds.length;
    const aboutEnd = localCount + getSavedAboutCount(country.code);
    const tracks = await Promise.all(trackIds.map(getTrack));

    return tracks
      .map((track, index) => (track ? toTrack(track, trackOrigin(index, localCount, aboutEnd)) : null))
      .filter((track): track is Track => track !== null);
  });
}

export function searchTracksByText(text: string, limit: number) {
  return cache.remember(`music:search:${text}`, ONE_HOUR, async () => {
    const deezerTracks = await searchTracks(text, limit);
    return deezerTracks.filter((track) => Boolean(track.preview)).map((track) => toTrack(track));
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
