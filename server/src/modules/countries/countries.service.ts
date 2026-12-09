import type { Countries, Country as WorldCountry } from "world-countries";
import worldCountriesJson from "world-countries/countries.json" with { type: "json" };
import { AppError } from "../../errors/AppError.js";
import { normalizeText } from "../../lib/normalizeText.js";
import type { Country } from "./countries.types.js";

const worldCountries = worldCountriesJson as unknown as Countries;

const REGION_NAMES: Record<string, string> = {
  Africa: "África",
  Americas: "Américas",
  Antarctic: "Antártida",
  Asia: "Ásia",
  Europe: "Europa",
  Oceania: "Oceania",
};

const SUBREGION_NAMES: Record<string, string> = {
  Caribbean: "Caribe",
  "Southern Asia": "Sul da Ásia",
  "Middle Africa": "África Central",
  "Northern Europe": "Norte da Europa",
  "Southeast Europe": "Sudeste da Europa",
  "Southern Europe": "Sul da Europa",
  "Western Asia": "Oeste da Ásia",
  "South America": "América do Sul",
  Polynesia: "Polinésia",
  "Australia and New Zealand": "Austrália e Nova Zelândia",
  "Central Europe": "Europa Central",
  "Eastern Africa": "Leste da África",
  "Western Europe": "Oeste da Europa",
  "Western Africa": "Oeste da África",
  "Eastern Europe": "Leste Europeu",
  "Central America": "América Central",
  "North America": "América do Norte",
  "South-Eastern Asia": "Sudeste Asiático",
  "Southern Africa": "Sul da África",
  "Eastern Asia": "Leste da Ásia",
  "Northern Africa": "Norte da África",
  Melanesia: "Melanésia",
  Micronesia: "Micronésia",
  "Central Asia": "Ásia Central",
};

function toCountry(worldCountry: WorldCountry): Country {
  const [lat, lng] = worldCountry.latlng;

  return {
    code: worldCountry.cca2,
    numericCode: worldCountry.ccn3,
    name: worldCountry.translations.por?.common ?? worldCountry.name.common,
    englishName: worldCountry.name.common,
    capital: worldCountry.capital[0] ?? "",
    region: REGION_NAMES[worldCountry.region] ?? worldCountry.region,
    subregion: SUBREGION_NAMES[worldCountry.subregion] ?? worldCountry.subregion,
    lat,
    lng,
  };
}

const allCountries = worldCountries
  .map(toCountry)
  .sort((first, second) => first.name.localeCompare(second.name, "pt-BR"));

export function listCountries() {
  return allCountries;
}

export function listNeighbors(code: string) {
  const country = findCountryByCode(code);
  const sameArea = (other: Country) =>
    country.subregion ? other.subregion === country.subregion : other.region === country.region;

  return allCountries.filter((other) => other.code !== country.code && sameArea(other));
}

export function findCountryByCode(code: string) {
  const country = allCountries.find((item) => item.code === code.toUpperCase());

  if (!country) {
    throw new AppError("País não encontrado", 404);
  }

  return country;
}

export function searchCountries(text: string, limit: number) {
  const search = normalizeText(text);

  const matches = allCountries.filter((country) => {
    const name = normalizeText(country.name);
    const englishName = normalizeText(country.englishName);
    return name.includes(search) || englishName.includes(search);
  });

  const startsWithSearch = (country: Country) => normalizeText(country.name).startsWith(search);

  return matches
    .sort((first, second) => Number(startsWithSearch(second)) - Number(startsWithSearch(first)))
    .slice(0, limit);
}

export function findCountryLanguages(code: string) {
  const worldCountry = worldCountries.find((item) => item.cca2 === code.toUpperCase());
  return Object.keys(worldCountry?.languages ?? {});
}
