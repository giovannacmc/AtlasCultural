import type { Request, Response } from "express";
import { getUserId } from "../../middlewares/requireAuth.js";
import { reportReviewSchema, reviewIdParamsSchema, reviewItemParamsSchema, saveReviewSchema } from "./reviews.schemas.js";
import {
  deleteReview,
  getFeed,
  getItemReviews,
  likeReview,
  listUserReviews,
  reportReview,
  saveReview,
  unlikeReview,
} from "./reviews.service.js";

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
  const userId = getUserId(request);
  response.json(await listUserReviews(userId, userId));
}

export async function reportReviewController(request: Request, response: Response) {
  const { id } = reviewIdParamsSchema.parse(request.params);
  const { reason } = reportReviewSchema.parse(request.body);
  await reportReview(getUserId(request), id, reason);
  response.status(204).end();
}

export async function likeReviewController(request: Request, response: Response) {
  const { id } = reviewIdParamsSchema.parse(request.params);
  await likeReview(getUserId(request), id);
  response.status(204).end();
}

export async function unlikeReviewController(request: Request, response: Response) {
  const { id } = reviewIdParamsSchema.parse(request.params);
  await unlikeReview(getUserId(request), id);
  response.status(204).end();
}

export async function getFeedController(request: Request, response: Response) {
  response.json(await getFeed(getUserId(request)));
}
