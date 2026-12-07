import type { Request, Response } from "express";
import { getUserId } from "../../middlewares/requireAuth.js";
import { createDiscoverySchema, discoveryParamsSchema } from "./discoveries.schemas.js";
import { addDiscovery, getPassport, listDiscoveries, removeDiscovery } from "./discoveries.service.js";

export async function listDiscoveriesController(request: Request, response: Response) {
  const discoveries = await listDiscoveries(getUserId(request));
  response.json(discoveries);
}

export async function addDiscoveryController(request: Request, response: Response) {
  const input = createDiscoverySchema.parse(request.body);
  const discovery = await addDiscovery(getUserId(request), input);
  response.status(201).json(discovery);
}

export async function removeDiscoveryController(request: Request, response: Response) {
  const { kind, itemId } = discoveryParamsSchema.parse(request.params);
  await removeDiscovery(getUserId(request), kind, itemId);
  response.status(204).end();
}

export async function getPassportController(request: Request, response: Response) {
  const passport = await getPassport(getUserId(request));
  response.json(passport);
}
