import {
  discoverMoviesByCountry,
  getMovieDetails,
  getMovieOverviewInEnglish,
  getMovieBasics,
  searchMovies,
  type TmdbMovie,
  type TmdbMovieDetails,
  type TmdbVideo,
} from "../../integrations/tmdb.js";
import { cache } from "../../lib/cache.js";
import { toTwoLetterCodes } from "../../lib/languages.js";
import { findCountryByCode, findCountryLanguages } from "../countries/countries.service.js";
import { getMovieRatings } from "./movies.ratings.js";
import type { Movie, MovieDetails, MovieRatings } from "./movies.types.js";

const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";
const TWELVE_HOURS = 60 * 60 * 12;
const ONE_DAY = 60 * 60 * 24;
const MOVIES_PER_COUNTRY = 15;
const PAGES_CHECKED = [1, 2, 3, 4, 5];
const CAST_SIZE = 6;
const STREAMING_REGION = "BR";
const TRAILER_LANGUAGES = ["pt", "en"];
const TRAILER_TYPES = ["Trailer", "Teaser"];
const ORIGIN_CHECK_BATCH = 10;
const HOLLYWOOD = "US";
const ANIMATION_GENRE_ID = 16;
const MAX_ANIMATIONS = 5;

type CountryMovie = {
  movie: TmdbMovie;
  imdbId: string | null;
  position: number;
};

function buildImageUrl(path: string | null, size: string) {
  return path ? `${TMDB_IMAGE_URL}/${size}${path}` : null;
}

function toMovie(tmdbMovie: TmdbMovie, ratings: MovieRatings | null = null): Movie {
  return {
    id: tmdbMovie.id,
    title: tmdbMovie.title,
    originalTitle: tmdbMovie.original_title,
    overview: tmdbMovie.overview,
    year: tmdbMovie.release_date?.slice(0, 4) ?? "",
    ratings,
    posterUrl: buildImageUrl(tmdbMovie.poster_path, "w342"),
    backdropUrl: buildImageUrl(tmdbMovie.backdrop_path, "w780"),
  };
}

export function getMoviesByCountry(countryCode: string) {
  const country = findCountryByCode(countryCode);

  return cache.remember(`movies:country:${country.code}`, TWELVE_HOURS, async () => {
    const languages = toTwoLetterCodes(findCountryLanguages(country.code));
    const pages = await Promise.all(PAGES_CHECKED.map((page) => discoverMoviesByCountry(country.code, page)));

    const candidates = pages
      .flat()
      .filter((movie) => languages.length === 0 || languages.includes(movie.original_language));

    const movies = await keepMoviesFromCountry(candidates, country.code);
    const ratings = await Promise.all(movies.map(({ imdbId }) => getMovieRatings(imdbId)));
    return movies.map(({ movie }, index) => toMovie(movie, ratings[index]));
  });
}

function belongsToCountry(originCountries: string[], countryCode: string) {
  if (!originCountries.includes(countryCode)) {
    return false;
  }

  const isHollywoodCoproduction = countryCode !== HOLLYWOOD && originCountries.includes(HOLLYWOOD);
  return !isHollywoodCoproduction;
}

function isAnimation(movie: TmdbMovie) {
  return movie.genre_ids?.includes(ANIMATION_GENRE_ID) ?? false;
}

async function keepMoviesFromCountry(candidates: TmdbMovie[], countryCode: string) {
  const movies: CountryMovie[] = [];
  const extraAnimations: CountryMovie[] = [];
  let animationCount = 0;

  for (let start = 0; start < candidates.length && movies.length < MOVIES_PER_COUNTRY; start += ORIGIN_CHECK_BATCH) {
    const batch = candidates.slice(start, start + ORIGIN_CHECK_BATCH);
    const basics = await Promise.all(
      batch.map((movie) => cache.remember(`movies:basics:${movie.id}`, ONE_DAY, () => getMovieBasics(movie.id))),
    );

    batch.forEach((movie, index) => {
      if (!belongsToCountry(basics[index].originCountries, countryCode)) {
        return;
      }

      const countryMovie = { movie, imdbId: basics[index].imdbId, position: start + index };

      if (!isAnimation(movie)) {
        movies.push(countryMovie);
      } else if (animationCount < MAX_ANIMATIONS) {
        movies.push(countryMovie);
        animationCount++;
      } else {
        extraAnimations.push(countryMovie);
      }
    });
  }

  const missing = Math.max(0, MOVIES_PER_COUNTRY - movies.length);

  return [...movies, ...extraAnimations.slice(0, missing)]
    .sort((first, second) => first.position - second.position)
    .slice(0, MOVIES_PER_COUNTRY);
}

function orderIn(list: string[], value: string) {
  const index = list.indexOf(value);
  return index === -1 ? list.length : index;
}

function findTrailer(videos: TmdbVideo[]) {
  const trailers = videos.filter((video) => video.site === "YouTube" && TRAILER_TYPES.includes(video.type));

  const [bestTrailer] = trailers.sort(
    (first, second) =>
      orderIn(TRAILER_LANGUAGES, first.iso_639_1) - orderIn(TRAILER_LANGUAGES, second.iso_639_1) ||
      Number(second.iso_3166_1 === STREAMING_REGION) - Number(first.iso_3166_1 === STREAMING_REGION) ||
      orderIn(TRAILER_TYPES, first.type) - orderIn(TRAILER_TYPES, second.type) ||
      Number(second.official) - Number(first.official),
  );

  return bestTrailer ?? null;
}

function findAgeRating(details: TmdbMovieDetails) {
  const releases = details.release_dates.results.find((release) => release.iso_3166_1 === STREAMING_REGION);
  const rating = releases?.release_dates.find((release) => release.certification)?.certification;
  return rating || null;
}

function toMovieDetails(details: TmdbMovieDetails, englishOverview: string, ratings: MovieRatings | null): MovieDetails {
  const streamingInRegion = details["watch/providers"].results[STREAMING_REGION];
  const trailer = findTrailer(details.videos.results);
  const overview = details.overview || englishOverview;

  return {
    ...toMovie(details, ratings),
    overview,
    overviewLanguage: details.overview ? "pt" : englishOverview ? "en" : null,
    originalLanguage: details.original_language,
    ageRating: findAgeRating(details),
    countryCodes: details.origin_country,
    releaseDate: details.release_date || null,
    runtimeInMinutes: details.runtime || null,
    tagline: details.tagline,
    genres: details.genres.map((genre) => genre.name),
    directors: details.credits.crew.filter((person) => person.job === "Director").map((person) => person.name),
    cast: details.credits.cast.slice(0, CAST_SIZE).map(({ name, character }) => ({ name, character })),
    trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
    trailerYoutubeId: trailer?.key ?? null,
    trailerLanguage: trailer?.iso_639_1 ?? null,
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
    const [englishOverview, ratings] = await Promise.all([
      details.overview ? "" : getMovieOverviewInEnglish(movieId),
      getMovieRatings(details.imdb_id),
    ]);
    return toMovieDetails(details, englishOverview, ratings);
  });
}

export function searchMoviesByTitle(text: string, limit: number) {
  return cache.remember(`movies:search:${text}`, ONE_DAY, async () => {
    const tmdbMovies = await searchMovies(text);
    return tmdbMovies.slice(0, limit).map((movie) => toMovie(movie));
  });
}
