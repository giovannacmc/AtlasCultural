export type TrackOrigin = "local" | "about" | "region";

export type Track = {
  id: number;
  origin: TrackOrigin;
  title: string;
  artist: string;
  artistId: number;
  coverUrl: string;
  previewUrl: string;
  deezerUrl: string;
};

export type ExternalLink = {
  platform: "deezer" | "spotify" | "youtube";
  url: string;
  isDirect: boolean;
};

export type ArticleSummary = {
  text: string;
  url: string;
  language: string;
};

export type TrackDetails = Track & {
  album: string;
  releaseDate: string | null;
  durationInSeconds: number;
  composers: string[];
  genres: string[];
  links: ExternalLink[];
  aboutSong: ArticleSummary | null;
  aboutArtist: ArticleSummary | null;
};
