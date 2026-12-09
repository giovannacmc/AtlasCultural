import {
  discoverMoviesByCountry,
  discoverMoviesByKeyword,
  findKeywordId,
  getMovieDetails,
  getMovieOverviewInEnglish,
  getMovieBasics,
  searchMovies,
  type TmdbMovie,
  type TmdbMovieDetails,
  type TmdbVideo,
} from "../../integrations/tmdb.js";
import { cache } from "../../lib/cache.js";
import { withFallback } from "../../lib/withFallback.js";
import { toTwoLetterCodes } from "../../lib/languages.js";
import { findCountryByCode, findCountryLanguages, listNeighbors } from "../countries/countries.service.js";
import { getMovieRatings } from "./movies.ratings.js";
import type { Movie, MovieDetails, MovieOrigin, MovieRatings } from "./movies.types.js";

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
const MIN_VOTES_FOR_ABOUT = 0;

type CountryMovie = {
  movie: TmdbMovie;
  imdbId: string | null;
  position: number;
};

type PickedMovie = {
  movie: TmdbMovie;
  imdbId: string | null;
  origin: MovieOrigin;
};

function buildImageUrl(path: string | null, size: string) {
  return path ? `${TMDB_IMAGE_URL}/${size}${path}` : null;
}

function toMovie(tmdbMovie: TmdbMovie, ratings: MovieRatings | null = null, origin: MovieOrigin = "local"): Movie {
  return {
    id: tmdbMovie.id,
    origin,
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
    const discovered = pages.flat();
    const inLocalLanguage = discovered.filter(
      (movie) => languages.length === 0 || languages.includes(movie.original_language),
    );

    const picked: PickedMovie[] = [];
    const addMovies = (movies: { movie: TmdbMovie; imdbId: string | null }[], origin: MovieOrigin) => {
      for (const { movie, imdbId } of movies) {
        if (picked.length < MOVIES_PER_COUNTRY && !picked.some((item) => item.movie.id === movie.id)) {
          picked.push({ movie, imdbId, origin });
        }
      }
    };

    addMovies(await keepMoviesFromCountry(inLocalLanguage, country.code, false), "local");

    if (picked.length < MOVIES_PER_COUNTRY) {
      const others = discovered.filter((movie) => !picked.some((item) => item.movie.id === movie.id));
      addMovies(await keepMoviesFromCountry(others, country.code, true), "country");
    }

    if (picked.length < MOVIES_PER_COUNTRY) {
      addMovies(await findMoviesAboutCountry(country.englishName), "about");
    }

    if (picked.length < MOVIES_PER_COUNTRY) {
      addMovies(await findMoviesFromRegion(country.code), "region");
    }

    const ratings = await Promise.all(picked.map(({ imdbId }) => getMovieRatings(imdbId)));
    return picked.map(({ movie, origin }, index) => toMovie(movie, ratings[index], origin));
  });
}

async function findMoviesAboutCountry(englishName: string) {
  const keywordId = await withFallback(() => findKeywordId(englishName), null);
  const [byKeyword, byTitle] = await Promise.all([
    keywordId ? withFallback(() => discoverMoviesByKeyword(keywordId), []) : [],
    withFallback(() => searchMovies(englishName), []),
  ]);

  const movies = [...byKeyword, ...byTitle.sort((first, second) => second.vote_count - first.vote_count)].filter(
    (movie) => Boolean(movie.poster_path) && movie.vote_count >= MIN_VOTES_FOR_ABOUT,
  );

  const basics = await Promise.all(
    movies.slice(0, MOVIES_PER_COUNTRY * 2).map((movie) =>
      cache.remember(`movies:basics:${movie.id}`, ONE_DAY, () => getMovieBasics(movie.id)),
    ),
  );

  return basics.map((basic, index) => ({ movie: movies[index], imdbId: basic.imdbId }));
}

async function findMoviesFromRegion(countryCode: string) {
  const neighbors = listNeighbors(countryCode).filter((neighbor) => neighbor.code !== HOLLYWOOD);
  const pages = await Promise.all(
    neighbors.map((neighbor) =>
      cache.remember(`movies:discover:${neighbor.code}`, TWELVE_HOURS, () =>
        withFallback(() => discoverMoviesByCountry(neighbor.code, 1), []),
      ),
    ),
  );

  const movies = pages
    .flat()
    .filter((movie) => Boolean(movie.poster_path))
    .sort((first, second) => second.vote_count - first.vote_count)
    .slice(0, MOVIES_PER_COUNTRY);

  const basics = await Promise.all(
    movies.map((movie) => cache.remember(`movies:basics:${movie.id}`, ONE_DAY, () => getMovieBasics(movie.id))),
  );

  return basics.map((basic, index) => ({ movie: movies[index], imdbId: basic.imdbId }));
}

function belongsToCountry(originCountries: string[], countryCode: string, allowHollywood: boolean) {
  if (!originCountries.includes(countryCode)) {
    return false;
  }

  const isHollywoodCoproduction = countryCode !== HOLLYWOOD && originCountries.includes(HOLLYWOOD);
  return allowHollywood || !isHollywoodCoproduction;
}

function isAnimation(movie: TmdbMovie) {
  return movie.genre_ids?.includes(ANIMATION_GENRE_ID) ?? false;
}

async function keepMoviesFromCountry(candidates: TmdbMovie[], countryCode: string, allowHollywood: boolean) {
  const movies: CountryMovie[] = [];
  const extraAnimations: CountryMovie[] = [];
  let animationCount = 0;

  for (let start = 0; start < candidates.length && movies.length < MOVIES_PER_COUNTRY; start += ORIGIN_CHECK_BATCH) {
    const batch = candidates.slice(start, start + ORIGIN_CHECK_BATCH);
    const basics = await Promise.all(
      batch.map((movie) => cache.remember(`movies:basics:${movie.id}`, ONE_DAY, () => getMovieBasics(movie.id))),
    );

    batch.forEach((movie, index) => {
      if (!belongsToCountry(basics[index].originCountries, countryCode, allowHollywood)) {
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
