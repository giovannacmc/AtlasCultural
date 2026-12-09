import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/requireAuth.js";
import {
  dismissReportController,
  getOverviewController,
  listReportsController,
  removeReviewController,
} from "./admin.controller.js";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireAdmin);
adminRoutes.get("/overview", getOverviewController);
adminRoutes.get("/reports", listReportsController);
adminRoutes.post("/reports/:id/dismiss", dismissReportController);
adminRoutes.delete("/reviews/:id", removeReviewController);
