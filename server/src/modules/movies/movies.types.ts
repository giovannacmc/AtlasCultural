export type Movie = {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  year: string;
  rating: number;
  posterUrl: string | null;
  backdropUrl: string | null;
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
  streaming: StreamingService[];
  streamingUrl: string | null;
  links: {
    tmdb: string;
    imdb: string | null;
  };
};
