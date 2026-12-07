import type { Movie, MovieDetails } from "../types/movie";
import { getJson } from "./http";

export function fetchMoviesByCountry(countryCode: string) {
  return getJson<Movie[]>(`/movies?country=${countryCode}`);
}

export function fetchMovie(movieId: number) {
  return getJson<MovieDetails>(`/movies/${movieId}`);
}
