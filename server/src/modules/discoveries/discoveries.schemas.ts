import { z } from "zod";

const IMAGE_HOSTS = ["image.tmdb.org"];
const IMAGE_HOST_ENDINGS = [".dzcdn.net"];

function isCatalogImage(url: string) {
  const { hostname } = new URL(url);
  return IMAGE_HOSTS.includes(hostname) || IMAGE_HOST_ENDINGS.some((ending) => hostname.endsWith(ending));
}

export const discoveryKindSchema = z.enum(["song", "movie"]);

export const createDiscoverySchema = z.object({
  kind: discoveryKindSchema,
  itemId: z.coerce.string().regex(/^\d{1,15}$/, "Item inválido"),
  countryCode: z.string().length(2, "Informe o código do país com 2 letras").toUpperCase(),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(200).nullable().default(null),
  imageUrl: z
    .url({ protocol: /^https$/ })
    .max(500)
    .refine(isCatalogImage, "Imagem inválida")
    .nullable()
    .default(null),
});

export const discoveryParamsSchema = z.object({
  kind: discoveryKindSchema,
  itemId: z.string().regex(/^\d{1,15}$/, "Item inválido"),
});

export type DiscoveryKindInput = z.infer<typeof discoveryKindSchema>;
export type CreateDiscoveryInput = z.infer<typeof createDiscoverySchema>;
