import {
  discoverMoviesByCountry,
  getMovieDetails,
  searchMovies,
  type TmdbMovie,
  type TmdbMovieDetails,
  type TmdbVideo,
} from "../../integrations/tmdb.js";
import { cache } from "../../lib/cache.js";
import { toTwoLetterCodes } from "../../lib/languages.js";
import { findCountryByCode, findCountryLanguages } from "../countries/countries.service.js";
import type { Movie, MovieDetails } from "./movies.types.js";

const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";
const TWELVE_HOURS = 60 * 60 * 12;
const ONE_DAY = 60 * 60 * 24;
const MOVIES_PER_COUNTRY = 15;
const PAGES_CHECKED = [1, 2, 3, 4, 5];
const CAST_SIZE = 6;
const STREAMING_REGION = "BR";
const TRAILER_LANGUAGES = ["pt", "en"];

function buildImageUrl(path: string | null, size: string) {
  return path ? `${TMDB_IMAGE_URL}/${size}${path}` : null;
}

function toMovie(tmdbMovie: TmdbMovie): Movie {
  return {
    id: tmdbMovie.id,
    title: tmdbMovie.title,
    originalTitle: tmdbMovie.original_title,
    overview: tmdbMovie.overview,
    year: tmdbMovie.release_date?.slice(0, 4) ?? "",
    rating: Math.round(tmdbMovie.vote_average * 10) / 10,
    posterUrl: buildImageUrl(tmdbMovie.poster_path, "w342"),
    backdropUrl: buildImageUrl(tmdbMovie.backdrop_path, "w780"),
  };
}

export function getMoviesByCountry(countryCode: string) {
  const country = findCountryByCode(countryCode);

  return cache.remember(`movies:country:${country.code}`, TWELVE_HOURS, async () => {
    const languages = toTwoLetterCodes(findCountryLanguages(country.code));
    const pages = await Promise.all(PAGES_CHECKED.map((page) => discoverMoviesByCountry(country.code, page)));

    return pages
      .flat()
      .filter((movie) => languages.length === 0 || languages.includes(movie.original_language))
      .slice(0, MOVIES_PER_COUNTRY)
      .map(toMovie);
  });
}

function findTrailerUrl(videos: TmdbVideo[]) {
  const trailers = videos.filter((video) => video.site === "YouTube" && video.type === "Trailer");
  const languageOrder = (video: TmdbVideo) => {
    const index = TRAILER_LANGUAGES.indexOf(video.iso_639_1);
    return index === -1 ? TRAILER_LANGUAGES.length : index;
  };

  const [bestTrailer] = trailers.sort(
    (first, second) => Number(second.official) - Number(first.official) || languageOrder(first) - languageOrder(second),
  );

  return bestTrailer ? `https://www.youtube.com/watch?v=${bestTrailer.key}` : null;
}

function toMovieDetails(details: TmdbMovieDetails): MovieDetails {
  const streamingInRegion = details["watch/providers"].results[STREAMING_REGION];

  return {
    ...toMovie(details),
    countryCodes: details.origin_country,
    releaseDate: details.release_date || null,
    runtimeInMinutes: details.runtime || null,
    tagline: details.tagline,
    genres: details.genres.map((genre) => genre.name),
    directors: details.credits.crew.filter((person) => person.job === "Director").map((person) => person.name),
    cast: details.credits.cast.slice(0, CAST_SIZE).map(({ name, character }) => ({ name, character })),
    trailerUrl: findTrailerUrl(details.videos.results),
    streaming: (streamingInRegion?.flatrate ?? []).map((provider) => ({
      name: provider.provider_name,
      logoUrl: buildImageUrl(provider.logo_path, "w92") ?? "",
    })),
    streamingUrl: streamingInRegion?.link ?? null,
    links: {
      tmdb: `https://www.themoviedb.org/movie/${details.id}`,
      imdb: details.imdb_id ? `https://www.imdb.com/title/${details.imdb_id}` : null,
    },
  };
}

export function getMovieById(movieId: number) {
  return cache.remember(`movies:details:${movieId}`, ONE_DAY, async (): Promise<MovieDetails> => {
    const details = await getMovieDetails(movieId);
    return toMovieDetails(details);
  });
}

export function searchMoviesByTitle(text: string, limit: number) {
  return cache.remember(`movies:search:${text}`, ONE_DAY, async () => {
    const tmdbMovies = await searchMovies(text);
    return tmdbMovies.slice(0, limit).map(toMovie);
  });
}
