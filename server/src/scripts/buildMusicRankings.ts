import { mapInBatches } from "../lib/mapInBatches.js";
import type { Country } from "../modules/countries/countries.types.js";
import { listCountries } from "../modules/countries/countries.service.js";
import { getSavedRanking } from "../modules/music/music.rankingStore.js";
import { refreshMusicRanking } from "../modules/music/music.service.js";

const PARALLEL_COUNTRIES = 3;
const FULL_RANKING = 15;
const RETRY_ROUNDS = 2;
const POPULAR_FIRST = [
  "BR", "US", "JP", "KR", "GB", "FR", "MX", "AR", "ES", "IT", "DE", "PT", "IN", "NG", "CO",
  "CA", "AU", "CU", "JM", "ZA", "CL", "PE", "TR", "SE", "EG", "CN", "RU", "IE", "NL", "PH",
];

function popularity(countryCode: string) {
  const position = POPULAR_FIRST.indexOf(countryCode);
  return position === -1 ? POPULAR_FIRST.length : position;
}
const shouldRefreshAll = process.argv.includes("--all");

const countries = listCountries()
  .filter((country) => shouldRefreshAll || (getSavedRanking(country.code)?.length ?? 0) < FULL_RANKING)
  .sort((first, second) => popularity(first.code) - popularity(second.code));
let finished = 0;

async function buildRankings(pending: Country[]) {
  const failed: Country[] = [];

  await mapInBatches(pending, PARALLEL_COUNTRIES, async (country) => {
    try {
      const trackIds = await refreshMusicRanking(country.code);

      if (trackIds.length === 0) {
        failed.push(country);
        return;
      }

      finished++;
      console.log(`${finished}/${countries.length} ${country.name}: ${trackIds.length} músicas`);
    } catch (error) {
      failed.push(country);
      console.warn(`Falhou em ${country.name}: ${error instanceof Error ? error.message : "erro desconhecido"}`);
    }
  });

  return failed;
}

console.log(`Calculando as músicas de ${countries.length} países…`);

const failedCountries = await buildRankings(countries);

let pending = failedCountries;

for (let round = 1; round <= RETRY_ROUNDS && pending.length > 0; round++) {
  console.log(`Tentando de novo ${pending.length} países…`);
  pending = await buildRankings(pending);
}

if (pending.length > 0) {
  console.log(`Sem músicas encontradas: ${pending.map((country) => country.name).join(", ")}`);
}

console.log("Rankings salvos em data/music-rankings.json");
