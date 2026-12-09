import { existsSync, readFileSync, writeFileSync } from "node:fs";

type SavedRanking = {
  trackIds: number[];
  localCount?: number;
  aboutCount?: number;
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

export function getSavedLocalCount(countryCode: string) {
  const ranking = readRankings()[countryCode];
  return ranking ? (ranking.localCount ?? ranking.trackIds.length) : 0;
}

export function getSavedAboutCount(countryCode: string) {
  return readRankings()[countryCode]?.aboutCount ?? Number.POSITIVE_INFINITY;
}

export function saveRanking(countryCode: string, trackIds: number[], localCount: number, aboutCount: number) {
  const rankings = readRankings();
  rankings[countryCode] = { trackIds, localCount, aboutCount, updatedAt: new Date().toISOString().slice(0, 10) };

  const sortedRankings = Object.fromEntries(Object.entries(rankings).sort(([first], [second]) => first.localeCompare(second)));

  try {
    writeFileSync(RANKINGS_FILE, `${JSON.stringify(sortedRankings, null, 2)}\n`);
  } catch {
    return;
  }
}

export function listRankedCountries(minimumTracks: number) {
  return Object.entries(readRankings())
    .filter(([, ranking]) => ranking.trackIds.length >= minimumTracks)
    .map(([countryCode]) => countryCode);
}
