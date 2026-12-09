import { z } from "zod";
import { createDiscoverySchema, discoveryParamsSchema } from "../discoveries/discoveries.schemas.js";

export const REPORT_REASONS = ["spoiler", "offensive", "spam", "other"] as const;

export const reviewItemParamsSchema = discoveryParamsSchema;

export const reviewIdParamsSchema = z.object({
  id: z.uuid("Avaliação inválida"),
});

export const saveReviewSchema = createDiscoverySchema
  .omit({ kind: true, itemId: true })
  .extend({
    rating: z.number().min(0.5).max(5).multipleOf(0.5).nullable().default(null),
    text: z
      .string()
      .trim()
      .max(2000, "A avaliação pode ter no máximo 2000 caracteres")
      .nullable()
      .default(null)
      .transform((text) => text || null),
    hasSpoilers: z.boolean().default(false),
  })
  .refine((input) => input.rating !== null || input.text !== null, {
    message: "Dê uma nota ou escreva alguma coisa",
  });

export const reportReviewSchema = z.object({
  reason: z.enum(REPORT_REASONS),
});

export type SaveReviewInput = z.infer<typeof saveReviewSchema>;
