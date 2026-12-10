import type { Person, PersonResult } from "./profile";

type BaseNotification = {
  id: string;
  isRead: boolean;
  createdAt: string;
};

export type FollowNotification = BaseNotification & {
  type: "FOLLOW";
  actor: PersonResult;
};

export type LikeNotification = BaseNotification & {
  type: "REVIEW_LIKE";
  actor: Person;
  othersCount: number;
  review: { title: string; imageUrl: string | null };
};

export type Notification = FollowNotification | LikeNotification;
