import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { countUnreadController, listNotificationsController, markAllAsReadController } from "./notifications.controller.js";

export const notificationsRoutes = Router();

notificationsRoutes.use(requireAuth);
notificationsRoutes.get("/", listNotificationsController);
notificationsRoutes.get("/unread-count", countUnreadController);
notificationsRoutes.post("/read", markAllAsReadController);
