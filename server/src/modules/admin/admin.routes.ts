import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/requireAuth.js";
import { getOverviewController } from "./admin.controller.js";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireAdmin);
adminRoutes.get("/overview", getOverviewController);
