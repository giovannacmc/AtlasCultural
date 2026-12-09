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

export async function listNotifications(userId: string) {
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: NOTIFICATIONS_LIMIT,
    select: {
      id: true,
      type: true,
      readAt: true,
      createdAt: true,
      actor: { select: { ...ACTOR, followers: { where: { followerId: userId }, select: { followerId: true } } } },
    },
  });

  return notifications.map(({ actor: { followers, ...actor }, ...notification }) => ({
    ...notification,
    isRead: notification.readAt !== null,
    actor: { ...actor, isFollowing: followers.length > 0 },
  }));
}

export function countUnread(userId: string) {
  return prisma.notification.count({ where: { userId, readAt: null } });
}

export async function markAllAsRead(userId: string) {
  await prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
}
