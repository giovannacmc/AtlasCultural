import { Router } from "express";
import { optionalAuth, requireAuth } from "../../middlewares/requireAuth.js";
import {
  deleteReviewController,
  getItemReviewsController,
  listMyReviewsController,
  reportReviewController,
  saveReviewController,
} from "./reviews.controller.js";

export const reviewsRoutes = Router();

reviewsRoutes.get("/mine", requireAuth, listMyReviewsController);
reviewsRoutes.post("/:id/report", requireAuth, reportReviewController);
reviewsRoutes.get("/:kind/:itemId", optionalAuth, getItemReviewsController);
reviewsRoutes.put("/:kind/:itemId", requireAuth, saveReviewController);
reviewsRoutes.delete("/:kind/:itemId", requireAuth, deleteReviewController);
