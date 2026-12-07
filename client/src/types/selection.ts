import type { Country } from "./country";
import type { Movie } from "./movie";

export type PanelTab = "movies" | "music";

export type Selection = {
  id: number;
  country: Country;
  lat: number;
  lng: number;
  tab: PanelTab;
  movie?: Movie;
};
