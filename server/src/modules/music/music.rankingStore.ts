import { existsSync, readFileSync, writeFileSync } from "node:fs";

type SavedRanking = {
  trackIds: number[];
  updatedAt: string;
};

type RankingFile = Record<string, SavedRanking>;

const RANKINGS_FILE = new URL("../../../data/music-rankings.json", import.meta.url);

function readRankings(): RankingFile {
  if (!existsSync(RANKINGS_FILE)) {
    return {};
  }

  return JSON.parse(readFileSync(RANKINGS_FILE, "utf8")) as RankingFile;
}

export function getSavedRanking(countryCode: string) {
  return readRankings()[countryCode]?.trackIds ?? null;
}

export function saveRanking(countryCode: string, trackIds: number[]) {
  const rankings = readRankings();
  rankings[countryCode] = { trackIds, updatedAt: new Date().toISOString().slice(0, 10) };

  const sortedRankings = Object.fromEntries(Object.entries(rankings).sort(([first], [second]) => first.localeCompare(second)));
  writeFileSync(RANKINGS_FILE, `${JSON.stringify(sortedRankings, null, 2)}\n`);
}

export function listRankedCountries(minimumTracks: number) {
  return Object.entries(readRankings())
    .filter(([, ranking]) => ranking.trackIds.length >= minimumTracks)
    .map(([countryCode]) => countryCode);
}
