import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import type { Country } from "../../types/country";

export type CountryShape = Feature<Geometry, { name: string }> & {
  country?: Country;
};

const NAMES_WITHOUT_CODE: Record<string, string> = {
  Kosovo: "XK",
  "N. Cyprus": "CY",
  Somaliland: "SO",
};

const topology = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const collection = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, { name: string }>;

export function buildCountryShapes(countries: Country[]): CountryShape[] {
  const countriesByNumericCode = new Map(countries.map((country) => [country.numericCode, country]));
  const countriesByCode = new Map(countries.map((country) => [country.code, country]));

  return collection.features.map((shape) => {
    const codeFromName = NAMES_WITHOUT_CODE[shape.properties.name];
    const country = codeFromName
      ? countriesByCode.get(codeFromName)
      : countriesByNumericCode.get(String(shape.id));

    return { ...shape, country };
  });
}
