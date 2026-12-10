import { NotificationType } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";

const NOTIFICATIONS_LIMIT = 30;
const ACTOR = { id: true, name: true, username: true, avatar: true } as const;

export async function notifyFollow(userId: string, actorId: string) {
  await prisma.notification.upsert({
    where: { userId_actorId_type: { userId, actorId, type: NotificationType.FOLLOW } },
    update: { createdAt: new Date(), readAt: null },
    create: { userId, actorId, type: NotificationType.FOLLOW },
  });
}

export async function removeFollowNotification(userId: string, actorId: string) {
  await prisma.notification.deleteMany({ where: { userId, actorId, type: NotificationType.FOLLOW, readAt: null } });
}

async function listFollowNotifications(userId: string) {
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: NOTIFICATIONS_LIMIT,
    select: {
      id: true,
      readAt: true,
      createdAt: true,
      actor: { select: { ...ACTOR, followers: { where: { followerId: userId }, select: { followerId: true } } } },
    },
  });

  return notifications.map(({ id, readAt, createdAt, actor: { followers, ...actor } }) => ({
    id,
    type: "FOLLOW" as const,
    isRead: readAt !== null,
    createdAt,
    actor: { ...actor, isFollowing: followers.length > 0 },
  }));
}

async function listLikeNotifications(userId: string) {
  const likedReviews = await prisma.reviewLike.groupBy({
    by: ["reviewId"],
    where: { review: { userId } },
    _max: { createdAt: true },
    orderBy: { _max: { createdAt: "desc" } },
    take: NOTIFICATIONS_LIMIT,
  });

  const reviews = await prisma.review.findMany({
    where: { id: { in: likedReviews.map((like) => like.reviewId) } },
    select: {
      id: true,
      title: true,
      imageUrl: true,
      _count: { select: { likes: true } },
      likes: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true, seenAt: true, user: { select: ACTOR } },
      },
    },
  });

  return reviews.flatMap(({ id, title, imageUrl, _count, likes }) =>
    likes.map((latestLike) => ({
      id: `like-${id}`,
      type: "REVIEW_LIKE" as const,
      isRead: latestLike.seenAt !== null,
      createdAt: latestLike.createdAt,
      actor: latestLike.user,
      othersCount: _count.likes - 1,
      review: { title, imageUrl },
    })),
  );
}

export async function listNotifications(userId: string) {
  const [follows, likes] = await Promise.all([listFollowNotifications(userId), listLikeNotifications(userId)]);

  return [...follows, ...likes]
    .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .slice(0, NOTIFICATIONS_LIMIT);
}

export async function countUnread(userId: string) {
  const [follows, likedReviews] = await Promise.all([
    prisma.notification.count({ where: { userId, readAt: null } }),
    prisma.review.count({ where: { userId, likes: { some: { seenAt: null } } } }),
  ]);

  return follows + likedReviews;
}

export async function markAllAsRead(userId: string) {
  const now = new Date();

  await Promise.all([
    prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: now } }),
    prisma.reviewLike.updateMany({ where: { review: { userId }, seenAt: null }, data: { seenAt: now } }),
  ]);
}
