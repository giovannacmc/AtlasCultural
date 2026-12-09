import type { Request, Response } from "express";
import { z } from "zod";
import { getPublicProfile } from "./profiles.service.js";

const profileParamsSchema = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "Perfil inválido"),
});

export async function getProfileController(request: Request, response: Response) {
  const { username } = profileParamsSchema.parse(request.params);
  response.json(await getPublicProfile(username));
}
