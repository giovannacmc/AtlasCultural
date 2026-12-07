import {
  findArtistTrack,
  getArtistFans,
  getArtistTopTracks,
  isLiveOrRemix,
  type DeezerTrack,
} from "../../integrations/deezer.js";
import { getArtistListeners, getMostPlayedSongTitles, isLastfmEnabled } from "../../integrations/lastfm.js";
import { findLyrics } from "../../integrations/lrclib.js";
import { findFamousSongs, type WikidataArtist, type WikidataSong } from "../../integrations/wikidata.js";
import { detectLanguage, isOneOfLanguages } from "../../lib/languages.js";
import { mapInBatches } from "../../lib/mapInBatches.js";
import { withFallback } from "../../lib/withFallback.js";

const BATCH_SIZE = 8;
const WIKIPEDIA_SONGS_PER_ARTIST = 3;
const PLAYED_SONGS_PER_ARTIST = 5;
const EXTRA_SONGS_FOR_ORDERING = 10;

type RankedArtist = {
  artist: WikidataArtist;
  fame: number;
};

type Candidate = {
  title: string;
  links: number;
  language: string | null;
  track?: DeezerTrack;
};

type ArtistSong = {
  trackId: number;
  score: number;
  inCountryLanguage: boolean;
};

function isDefined<T>(value: T | null): value is T {
  return value !== null;
}

function toPercentiles(values: number[]) {
  const sorted = [...values].sort((first, second) => first - second);
  const lastIndex = Math.max(sorted.length - 1, 1);
  return values.map((value) => sorted.indexOf(value) / lastIndex);
}

async function rankArtistsByFame(artists: WikidataArtist[]): Promise<RankedArtist[]> {
  const fameSources = [
    await mapInBatches(artists, BATCH_SIZE, (artist) => withFallback(() => getArtistFans(artist.deezerId), 0)),
    artists.map((artist) => artist.links),
  ];

  if (isLastfmEnabled()) {
    fameSources.push(await mapInBatches(artists, BATCH_SIZE, (artist) => getArtistListeners(artist.name)));
  }

  const scores = fameSources.map(toPercentiles);

  return artists
    .map((artist, index) => ({
      artist,
      fame: scores.reduce((total, source) => total + source[index], 0) / scores.length,
    }))
    .sort((first, second) => second.fame - first.fame);
}

async function findPlayedSongs(artist: WikidataArtist): Promise<Candidate[]> {
  if (isLastfmEnabled()) {
    const titles = await getMostPlayedSongTitles(artist.name, PLAYED_SONGS_PER_ARTIST);
    return titles.map((title) => ({ title, links: 0, language: null }));
  }

  const tracks = await withFallback(() => getArtistTopTracks(artist.deezerId, PLAYED_SONGS_PER_ARTIST), []);
  return tracks.map((track) => ({ title: track.title, links: 0, language: null, track }));
}

async function listCandidates(artist: WikidataArtist, wikipediaSongs: WikidataSong[]): Promise<Candidate[]> {
  const famousSongs = wikipediaSongs
    .filter((song) => song.deezerArtistId === artist.deezerId)
    .slice(0, WIKIPEDIA_SONGS_PER_ARTIST);

  const playedSongs = await findPlayedSongs(artist);
  return [...famousSongs, ...playedSongs];
}

async function findTrackLanguage(track: DeezerTrack, candidate: Candidate) {
  if (candidate.language) {
    return candidate.language;
  }

  const lyrics = await findLyrics(track.artist.name, track.title);
  return lyrics ? detectLanguage(lyrics) : null;
}

async function findArtistSong(
  { artist, fame }: RankedArtist,
  wikipediaSongs: WikidataSong[],
  languages: string[],
): Promise<ArtistSong | null> {
  const candidates = await listCandidates(artist, wikipediaSongs);
  let songWithoutLanguage: ArtistSong | null = null;

  for (const candidate of candidates) {
    const canUseTrack = candidate.track && !isLiveOrRemix(candidate.track.title);
    const track = canUseTrack
      ? candidate.track
      : await withFallback(() => findArtistTrack(artist.deezerId, artist.name, candidate.title), null);

    if (!track) {
      continue;
    }

    const language = await findTrackLanguage(track, candidate);
    const song = { trackId: track.id, score: fame + Math.log10(1 + candidate.links) / 4, inCountryLanguage: true };

    if (!language) {
      songWithoutLanguage ??= { ...song, inCountryLanguage: false };
      continue;
    }

    if (isOneOfLanguages(language, languages)) {
      return song;
    }
  }

  return songWithoutLanguage;
}

function byScore(first: ArtistSong, second: ArtistSong) {
  return second.score - first.score;
}

export async function rankCountrySongs(artists: WikidataArtist[], languages: string[], amount: number) {
  const rankedArtists = await rankArtistsByFame(artists);
  const wikipediaSongs = await findFamousSongs(artists.map((artist) => artist.deezerId));
  const localSongs: ArtistSong[] = [];
  const songsWithoutLanguage: ArtistSong[] = [];

  for (let start = 0; start < rankedArtists.length; start += BATCH_SIZE) {
    if (localSongs.length >= amount + EXTRA_SONGS_FOR_ORDERING) {
      break;
    }

    const batch = rankedArtists.slice(start, start + BATCH_SIZE);
    const songs = await Promise.all(batch.map((artist) => findArtistSong(artist, wikipediaSongs, languages)));

    for (const song of songs.filter(isDefined)) {
      const list = song.inCountryLanguage ? localSongs : songsWithoutLanguage;
      list.push(song);
    }
  }

  return [...localSongs.sort(byScore), ...songsWithoutLanguage.sort(byScore)]
    .slice(0, amount)
    .map((song) => song.trackId);
}
