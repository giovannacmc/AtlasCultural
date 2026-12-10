import type { PersonResult } from "./profile";

export type Notification = {
  id: string;
  type: "FOLLOW";
  isRead: boolean;
  createdAt: string;
  actor: PersonResult;
};
