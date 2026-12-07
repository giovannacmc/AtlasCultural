const REGION_COLORS: Record<string, string> = {
  "Américas": "244, 114, 182",
  "Europa": "129, 140, 248",
  "África": "45, 212, 191",
  "Ásia": "56, 189, 248",
  "Oceania": "192, 132, 252",
  "Antártida": "226, 232, 240",
};

const DEFAULT_REGION_COLOR = "167, 139, 250";

export const SELECTED_COLOR = "rgba(253, 224, 71, 0.95)";
export const ARC_COLORS = ["rgba(165, 180, 252, 0.9)", "rgba(253, 224, 71, 0.9)"];

export function regionColor(region: string | undefined, opacity: number) {
  const rgb = (region && REGION_COLORS[region]) || DEFAULT_REGION_COLOR;
  return `rgba(${rgb}, ${opacity})`;
}

export function visitedColor(opacity: number) {
  return `rgba(252, 211, 77, ${opacity})`;
}
