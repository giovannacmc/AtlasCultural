import type { Request, Response } from "express";
import { z } from "zod";
import { getMovieById, getMoviesByCountry } from "./movies.service.js";

const listQuerySchema = z.object({
  country: z.string().length(2, "Informe o código do país com 2 letras"),
});

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export async function listMoviesController(request: Request, response: Response) {
  const { country } = listQuerySchema.parse(request.query);
  const movies = await getMoviesByCountry(country);
  response.json(movies);
}

export async function getMovieController(request: Request, response: Response) {
  const { id } = idParamsSchema.parse(request.params);
  const movie = await getMovieById(id);
  response.json(movie);
}
