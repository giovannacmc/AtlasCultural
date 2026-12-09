import type { Request, Response } from "express";
import { z } from "zod";
import { searchEverything } from "./search.service.js";

const searchQuerySchema = z.object({
  q: z.string().trim().min(2, "Digite pelo menos 2 letras").max(60),
});

export async function searchController(request: Request, response: Response) {
  const { q } = searchQuerySchema.parse(request.query);
  const results = await searchEverything(q, request.userId);
  response.json(results);
}
