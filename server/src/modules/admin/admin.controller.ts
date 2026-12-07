import type { Request, Response } from "express";
import { getAdminOverview } from "./admin.service.js";

export async function getOverviewController(_request: Request, response: Response) {
  response.json(await getAdminOverview());
}
