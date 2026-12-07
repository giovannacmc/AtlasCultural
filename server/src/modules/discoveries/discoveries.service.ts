import { DiscoveryKind, type Discovery } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { findCountryByCode } from "../countries/countries.service.js";
import type { CreateDiscoveryInput, DiscoveryKindInput } from "./discoveries.schemas.js";

const KIND_TO_DATABASE: Record<DiscoveryKindInput, DiscoveryKind> = {
  song: DiscoveryKind.SONG,
  movie: DiscoveryKind.MOVIE,
};

type VisitedCountry = {
  code: string;
  name: string;
  songs: number;
  movies: number;
  firstVisitAt: Date;
};

function toPublicDiscovery(discovery: Discovery) {
  return {
    kind: discovery.kind === DiscoveryKind.SONG ? "song" : "movie",
    itemId: discovery.itemId,
    countryCode: discovery.countryCode,
    title: discovery.title,
    subtitle: discovery.subtitle,
    imageUrl: discovery.imageUrl,
    createdAt: discovery.createdAt,
  };
}

export async function listDiscoveries(userId: string) {
  const discoveries = await prisma.discovery.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return discoveries.map(toPublicDiscovery);
}

export async function addDiscovery(userId: string, input: CreateDiscoveryInput) {
  const country = findCountryByCode(input.countryCode);
  const kind = KIND_TO_DATABASE[input.kind];

  const discovery = await prisma.discovery.upsert({
    where: { userId_kind_itemId: { userId, kind, itemId: input.itemId } },
    update: {},
    create: { ...input, kind, countryCode: country.code, userId },
  });

  return toPublicDiscovery(discovery);
}

export async function removeDiscovery(userId: string, kind: DiscoveryKindInput, itemId: string) {
  await prisma.discovery.deleteMany({
    where: { userId, kind: KIND_TO_DATABASE[kind], itemId },
  });
}

export async function getPassport(userId: string) {
  const discoveries = await prisma.discovery.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { kind: true, countryCode: true, createdAt: true },
  });

  const countriesByCode = new Map<string, VisitedCountry>();

  for (const discovery of discoveries) {
    let country = countriesByCode.get(discovery.countryCode);

    if (!country) {
      const { code, name } = findCountryByCode(discovery.countryCode);
      country = { code, name, songs: 0, movies: 0, firstVisitAt: discovery.createdAt };
      countriesByCode.set(code, country);
    }

    if (discovery.kind === DiscoveryKind.SONG) {
      country.songs++;
    } else {
      country.movies++;
    }
  }

  const countries = [...countriesByCode.values()];

  return {
    countries,
    totalSongs: countries.reduce((total, country) => total + country.songs, 0),
    totalMovies: countries.reduce((total, country) => total + country.movies, 0),
  };
}
