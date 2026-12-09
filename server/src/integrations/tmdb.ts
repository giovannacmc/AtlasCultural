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
  genre_ids?: number[];
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_count: number;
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
  iso_3166_1: string;
};

export type TmdbMovieDetails = TmdbMovie & {
  origin_country: string[];
  release_dates: {
    results: { iso_3166_1: string; release_dates: { certification: string }[] }[];
  };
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

export async function findKeywordId(text: string) {
  const page = await tmdbGet<{ results: { id: number; name: string }[] }>("/search/keyword", { query: text });
  const exact = page.results.find((keyword) => keyword.name.toLowerCase() === text.toLowerCase());
  return exact?.id ?? null;
}

export async function discoverMoviesByKeyword(keywordId: number) {
  const response = await tmdbGet<TmdbPage>("/discover/movie", {
    with_keywords: String(keywordId),
    sort_by: "vote_count.desc",
    include_adult: "false",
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

export async function getMovieBasics(movieId: number) {
  const movie = await tmdbGet<{ origin_country: string[]; imdb_id: string | null }>(`/movie/${movieId}`, {});
  return { originCountries: movie.origin_country, imdbId: movie.imdb_id };
}

export async function getMovieOverviewInEnglish(movieId: number) {
  const movie = await tmdbGet<{ overview: string }>(`/movie/${movieId}`, { language: "en-US" });
  return movie.overview;
}

export function getMovieDetails(movieId: number) {
  return tmdbGet<TmdbMovieDetails>(`/movie/${movieId}`, {
    append_to_response: "credits,videos,watch/providers,release_dates",
    include_video_language: "pt-BR,pt,en,null",
  });
}
