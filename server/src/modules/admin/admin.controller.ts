import type { Request, Response } from "express";
import { reviewIdParamsSchema } from "../reviews/reviews.schemas.js";
import { dismissReport, listOpenReports, removeReviewAsAdmin } from "../reviews/reviews.service.js";
import { getAdminOverview } from "./admin.service.js";

export async function getOverviewController(_request: Request, response: Response) {
  response.json(await getAdminOverview());
}

export async function listReportsController(_request: Request, response: Response) {
  response.json(await listOpenReports());
}

export async function dismissReportController(request: Request, response: Response) {
  const { id } = reviewIdParamsSchema.parse(request.params);
  await dismissReport(id);
  response.status(204).end();
}

export async function removeReviewController(request: Request, response: Response) {
  const { id } = reviewIdParamsSchema.parse(request.params);
  await removeReviewAsAdmin(id);
  response.status(204).end();
}
