import { searchCountries } from "../countries/countries.service.js";
import type { Country } from "../countries/countries.types.js";
import { searchMoviesByTitle } from "../movies/movies.service.js";
import type { Movie } from "../movies/movies.types.js";
import { searchTracksByText } from "../music/music.service.js";
import type { Track } from "../music/music.types.js";

const RESULTS_PER_GROUP = 5;

export type SearchResults = {
  countries: Country[];
  movies: Movie[];
  tracks: Track[];
};

function valueOrEmpty<T>(result: PromiseSettledResult<T[]>) {
  return result.status === "fulfilled" ? result.value : [];
}

export async function searchEverything(text: string): Promise<SearchResults> {
  const countries = searchCountries(text, RESULTS_PER_GROUP);

  const [moviesResult, tracksResult] = await Promise.allSettled([
    searchMoviesByTitle(text, RESULTS_PER_GROUP),
    searchTracksByText(text, RESULTS_PER_GROUP),
  ]);

  return {
    countries,
    movies: valueOrEmpty(moviesResult),
    tracks: valueOrEmpty(tracksResult),
  };
}
