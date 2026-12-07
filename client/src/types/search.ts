import type { Country } from "./country";
import type { Movie } from "./movie";
import type { Track } from "./track";

export type SearchResults = {
  countries: Country[];
  movies: Movie[];
  tracks: Track[];
};
