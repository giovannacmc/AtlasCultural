export type MovieOrigin = "local" | "country" | "about" | "region";

export type Movie = {
  id: number;
  origin: MovieOrigin;
  title: string;
  originalTitle: string;
  overview: string;
  year: string;
  ratings: MovieRatings | null;
  posterUrl: string | null;
  backdropUrl: string | null;
};

export type MovieRatings = {
  imdb: { score: number; votes: number } | null;
  rottenTomatoes: number | null;
  metacritic: number | null;
};

export type CastMember = {
  name: string;
  character: string;
};

export type StreamingService = {
  name: string;
  logoUrl: string;
};

export type MovieDetails = Movie & {
  countryCodes: string[];
  releaseDate: string | null;
  runtimeInMinutes: number | null;
  tagline: string;
  genres: string[];
  directors: string[];
  cast: CastMember[];
  trailerUrl: string | null;
  trailerYoutubeId: string | null;
  trailerLanguage: string | null;
  originalLanguage: string;
  overviewLanguage: "pt" | "en" | null;
  ageRating: string | null;
  streaming: StreamingService[];
  streamingUrl: string | null;
  links: {
    tmdb: string;
    imdb: string | null;
  };
};
