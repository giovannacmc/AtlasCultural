import { Router } from "express";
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
reviewsRoutes.post("/:id/like", requireAuth, likeReviewController);
reviewsRoutes.delete("/:id/like", requireAuth, unlikeReviewController);
reviewsRoutes.post("/:id/report", requireAuth, reportReviewController);
reviewsRoutes.get("/:kind/:itemId", optionalAuth, getItemReviewsController);
reviewsRoutes.put("/:kind/:itemId", requireAuth, saveReviewController);
reviewsRoutes.delete("/:kind/:itemId", requireAuth, deleteReviewController);
