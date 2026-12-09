import type { Request, Response } from "express";
import { getUserId } from "../../middlewares/requireAuth.js";
import { reportReviewSchema, reviewIdParamsSchema, reviewItemParamsSchema, saveReviewSchema } from "./reviews.schemas.js";
import { deleteReview, getItemReviews, listUserReviews, reportReview, saveReview } from "./reviews.service.js";

export async function getItemReviewsController(request: Request, response: Response) {
  const { kind, itemId } = reviewItemParamsSchema.parse(request.params);
  response.json(await getItemReviews(kind, itemId, request.userId));
}

export async function saveReviewController(request: Request, response: Response) {
  const { kind, itemId } = reviewItemParamsSchema.parse(request.params);
  const input = saveReviewSchema.parse(request.body);
  response.json(await saveReview(getUserId(request), kind, itemId, input));
}

export async function deleteReviewController(request: Request, response: Response) {
  const { kind, itemId } = reviewItemParamsSchema.parse(request.params);
  await deleteReview(getUserId(request), kind, itemId);
  response.status(204).end();
}

export async function listMyReviewsController(request: Request, response: Response) {
  response.json(await listUserReviews(getUserId(request)));
}

export async function reportReviewController(request: Request, response: Response) {
  const { id } = reviewIdParamsSchema.parse(request.params);
  const { reason } = reportReviewSchema.parse(request.body);
  await reportReview(getUserId(request), id, reason);
  response.status(204).end();
}
