import { Router } from "express";
import { socialRateLimit } from "../../middlewares/rateLimits.js";
import { optionalAuth, requireAuth } from "../../middlewares/requireAuth.js";
import {
  deleteReviewController,
  getFeedController,
  getItemReviewsController,
  likeReviewController,
  listMyReviewsController,
  reportReviewController,
  saveReviewController,
  unlikeReviewController,
} from "./reviews.controller.js";

export const reviewsRoutes = Router();

reviewsRoutes.get("/mine", requireAuth, listMyReviewsController);
reviewsRoutes.get("/feed", requireAuth, getFeedController);
reviewsRoutes.post("/:id/like", requireAuth, socialRateLimit, likeReviewController);
reviewsRoutes.delete("/:id/like", requireAuth, socialRateLimit, unlikeReviewController);
reviewsRoutes.post("/:id/report", requireAuth, socialRateLimit, reportReviewController);
reviewsRoutes.get("/:kind/:itemId", optionalAuth, getItemReviewsController);
reviewsRoutes.put("/:kind/:itemId", requireAuth, socialRateLimit, saveReviewController);
reviewsRoutes.delete("/:kind/:itemId", requireAuth, socialRateLimit, deleteReviewController);
