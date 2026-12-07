import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import { fetchJson } from "../lib/fetchJson.js";

const TMDB_API_URL = "https://api.themoviedb.org/3";
const LANGUAGE = "pt-BR";

export type TmdbMovie = {
  id: number;
  title: string;
  original_title: string;
  original_language: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
};

type TmdbProvider = {
  provider_name: string;
  logo_path: string;
};

export type TmdbVideo = {
  key: string;
  site: string;
  type: string;
  official: boolean;
  iso_639_1: string;
};

export type TmdbMovieDetails = TmdbMovie & {
  origin_country: string[];
  runtime: number | null;
  tagline: string;
  imdb_id: string | null;
  genres: { name: string }[];
  credits: {
    cast: { name: string; character: string }[];
    crew: { name: string; job: string }[];
  };
  videos: { results: TmdbVideo[] };
  "watch/providers": {
    results: Record<string, { link: string; flatrate?: TmdbProvider[] }>;
  };
};

type TmdbPage = {
  results: TmdbMovie[];
};

function tmdbGet<T>(path: string, params: Record<string, string>) {
  if (!env.TMDB_TOKEN) {
    throw new AppError("Filmes indisponíveis: configure a variável TMDB_TOKEN", 503);
  }

  const query = new URLSearchParams({ language: LANGUAGE, ...params });
  const url = `${TMDB_API_URL}${path}?${query}`;

  return fetchJson<T>(url, { headers: { Authorization: `Bearer ${env.TMDB_TOKEN}` } });
}

export async function discoverMoviesByCountry(countryCode: string, page: number) {
  const response = await tmdbGet<TmdbPage>("/discover/movie", {
    with_origin_country: countryCode,
    sort_by: "vote_count.desc",
    include_adult: "false",
    page: String(page),
  });

  return response.results;
}

export async function searchMovies(text: string) {
  const page = await tmdbGet<TmdbPage>("/search/movie", {
    query: text,
    include_adult: "false",
  });

  return page.results;
}

export function getMovieDetails(movieId: number) {
  return tmdbGet<TmdbMovieDetails>(`/movie/${movieId}`, {
    append_to_response: "credits,videos,watch/providers",
    include_video_language: "pt,en,null",
  });
}
