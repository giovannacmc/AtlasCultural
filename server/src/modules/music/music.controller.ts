import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../errors/AppError.js";
import {
  getArtistCountryCode,
  getFreshPreviewUrl,
  getMusicByCountry,
  getTrackDetails,
  listCountriesReadyForSurprise,
} from "./music.service.js";

const listQuerySchema = z.object({
  country: z.string().length(2, "Informe o código do país com 2 letras"),
});

const artistParamsSchema = z.object({
  artistId: z.coerce.number().int().positive(),
});

export async function listMusicController(request: Request, response: Response) {
  const { country } = listQuerySchema.parse(request.query);
  const tracks = await getMusicByCountry(country);
  response.json(tracks);
}

export async function getArtistCountryController(request: Request, response: Response) {
  const { artistId } = artistParamsSchema.parse(request.params);
  const countryCode = await getArtistCountryCode(artistId);

  if (!countryCode) {
    throw new AppError("Não descobrimos de onde é esse artista", 404);
  }

  response.json({ countryCode });
}

const trackParamsSchema = z.object({
  trackId: z.coerce.number().int().positive(),
});

export async function getTrackDetailsController(request: Request, response: Response) {
  const { trackId } = trackParamsSchema.parse(request.params);
  const track = await getTrackDetails(trackId);
  response.json(track);
}

export async function getTrackPreviewController(request: Request, response: Response) {
  const { trackId } = trackParamsSchema.parse(request.params);
  const previewUrl = await getFreshPreviewUrl(trackId);
  response.json({ previewUrl });
}

export function listReadyCountriesController(_request: Request, response: Response) {
  response.json(listCountriesReadyForSurprise());
}
