import { fetchOmdbMovie, isOmdbConfigured, type OmdbMovie } from "../../integrations/omdb.js";
import { cache } from "../../lib/cache.js";
import type { MovieRatings } from "./movies.types.js";

const ONE_WEEK = 60 * 60 * 24 * 7;
const ONE_HOUR = 60 * 60;

function parseNumber(text: string | undefined) {
  if (!text || text === "N/A") {
    return null;
  }

  const value = Number(text.replace(/[^0-9.]/g, ""));
  return Number.isFinite(value) ? value : null;
}

function findRating(movie: OmdbMovie, source: string) {
  return movie.Ratings?.find((rating) => rating.Source === source)?.Value;
}

function toRatings(movie: OmdbMovie): MovieRatings {
  const imdbScore = parseNumber(movie.imdbRating);
  const imdbVotes = parseNumber(movie.imdbVotes);

  return {
    imdb: imdbScore !== null && imdbVotes ? { score: imdbScore, votes: imdbVotes } : null,
    rottenTomatoes: parseNumber(findRating(movie, "Rotten Tomatoes")),
    metacritic: parseNumber(findRating(movie, "Metacritic")?.split("/")[0]),
  };
}

export async function getMovieRatings(imdbId: string | null): Promise<MovieRatings | null> {
  if (!imdbId || !isOmdbConfigured()) {
    return null;
  }

  const cacheKey = `movies:ratings:${imdbId}`;
  const cached = cache.get<MovieRatings | null>(cacheKey);

  if (cached !== undefined) {
    return cached;
  }

  try {
    const movie = await fetchOmdbMovie(imdbId);
    const ratings = movie.Response === "True" ? toRatings(movie) : null;
    cache.set(cacheKey, ratings, ONE_WEEK);
    return ratings;
  } catch {
    cache.set(cacheKey, null, ONE_HOUR);
    return null;
  }
}
