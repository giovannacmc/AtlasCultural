import type { Notification } from "../types/notification";
import { getJson, postJson } from "./http";

export function fetchNotifications() {
  return getJson<Notification[]>("/notifications");
}

export async function fetchUnreadCount() {
  const { total } = await getJson<{ total: number }>("/notifications/unread-count");
  return total;
}

export function markNotificationsAsRead() {
  return postJson<void>("/notifications/read");
}
