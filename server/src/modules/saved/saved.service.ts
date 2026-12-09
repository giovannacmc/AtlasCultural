import { DiscoveryKind, type SavedItem } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { findCountryByCode } from "../countries/countries.service.js";
import type { CreateDiscoveryInput, DiscoveryKindInput } from "../discoveries/discoveries.schemas.js";

const KIND_TO_DATABASE: Record<DiscoveryKindInput, DiscoveryKind> = {
  song: DiscoveryKind.SONG,
  movie: DiscoveryKind.MOVIE,
};

function toPublicSavedItem(item: SavedItem) {
  return {
    kind: item.kind === DiscoveryKind.SONG ? "song" : "movie",
    itemId: item.itemId,
    countryCode: item.countryCode,
    title: item.title,
    subtitle: item.subtitle,
    imageUrl: item.imageUrl,
    createdAt: item.createdAt,
  };
}

export async function listSavedItems(userId: string) {
  const items = await prisma.savedItem.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return items.map(toPublicSavedItem);
}

export async function saveItem(userId: string, input: CreateDiscoveryInput) {
  const country = findCountryByCode(input.countryCode);
  const kind = KIND_TO_DATABASE[input.kind];

  const item = await prisma.savedItem.upsert({
    where: { userId_kind_itemId: { userId, kind, itemId: input.itemId } },
    update: {},
    create: { ...input, kind, countryCode: country.code, userId },
  });

  return toPublicSavedItem(item);
}

export async function removeSavedItem(userId: string, kind: DiscoveryKindInput, itemId: string) {
  await prisma.savedItem.deleteMany({ where: { userId, kind: KIND_TO_DATABASE[kind], itemId } });
}
