import type { Request, Response } from "express";
import { getUserId } from "../../middlewares/requireAuth.js";
import { countUnread, listNotifications, markAllAsRead } from "./notifications.service.js";

export async function listNotificationsController(request: Request, response: Response) {
  response.json(await listNotifications(getUserId(request)));
}

export async function countUnreadController(request: Request, response: Response) {
  response.json({ total: await countUnread(getUserId(request)) });
}

export async function markAllAsReadController(request: Request, response: Response) {
  await markAllAsRead(getUserId(request));
  response.status(204).end();
}
