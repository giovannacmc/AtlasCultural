import type { Country } from "./country";
import type { Movie } from "./movie";
import type { Person } from "./profile";
import type { Track } from "./track";

export type SearchResults = {
  countries: Country[];
  movies: Movie[];
  tracks: Track[];
  people: Person[];
};
