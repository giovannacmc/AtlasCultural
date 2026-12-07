export type DiscoveryKind = "song" | "movie";

export type NewDiscovery = {
  kind: DiscoveryKind;
  itemId: string;
  countryCode: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
};

export type Discovery = NewDiscovery & {
  createdAt: string;
};

export type VisitedCountry = {
  code: string;
  name: string;
  songs: number;
  movies: number;
  firstVisitAt: string;
};

export type Passport = {
  countries: VisitedCountry[];
  totalSongs: number;
  totalMovies: number;
};
