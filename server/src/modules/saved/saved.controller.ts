import type { Request, Response } from "express";
import { getUserId } from "../../middlewares/requireAuth.js";
import { createDiscoverySchema, discoveryParamsSchema } from "../discoveries/discoveries.schemas.js";
import { listSavedItems, removeSavedItem, saveItem } from "./saved.service.js";

export async function listSavedItemsController(request: Request, response: Response) {
  response.json(await listSavedItems(getUserId(request)));
}

export async function saveItemController(request: Request, response: Response) {
  const input = createDiscoverySchema.parse(request.body);
  response.status(201).json(await saveItem(getUserId(request), input));
}

export async function removeSavedItemController(request: Request, response: Response) {
  const { kind, itemId } = discoveryParamsSchema.parse(request.params);
  await removeSavedItem(getUserId(request), kind, itemId);
  response.status(204).end();
}
