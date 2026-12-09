import { notifyFollow, removeFollowNotification } from "../notifications/notifications.service.js";
import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../lib/prisma.js";
import { getPassport } from "../discoveries/discoveries.service.js";
import { listUserReviews } from "../reviews/reviews.service.js";

const RECENT_REVIEWS_LIMIT = 20;
const PEOPLE_LIMIT = 100;

const PERSON = { id: true, name: true, username: true, avatar: true } as const;

const PEOPLE_SEARCH_LIMIT = 5;
const MIN_PEOPLE_SEARCH_LENGTH = 2;

export async function searchPeople(text: string, viewerId?: string) {
  const search = text
    .replace(/^@/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  if (!viewerId || search.length < MIN_PEOPLE_SEARCH_LENGTH) {
    return [];
  }

  const people = await prisma.user.findMany({
    where: {
      username: { startsWith: search },
      id: { not: viewerId },
    },
    select: { ...PERSON, followers: { where: { followerId: viewerId }, select: { followerId: true } } },
    orderBy: [{ username: "asc" }],
    take: PEOPLE_SEARCH_LIMIT,
  });

  return people.map(({ followers, ...person }) => ({ ...person, isFollowing: followers.length > 0 }));
}

async function findUserIdByUsername(username: string) {
  const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });

  if (!user) {
    throw new AppError("Esse perfil não existe", 404);
  }

  return user.id;
}

export async function getPublicProfile(username: string, viewerId: string | undefined) {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      avatar: true,
      createdAt: true,
      _count: { select: { reviews: true, followers: true, following: true } },
      followers: { where: { followerId: viewerId ?? "" }, select: { followerId: true } },
    },
  });

  if (!user) {
    throw new AppError("Esse perfil não existe", 404);
  }

  const [passport, reviews] = await Promise.all([
    getPassport(user.id),
    listUserReviews(user.id, viewerId, RECENT_REVIEWS_LIMIT),
  ]);

  return {
    name: user.name,
    username: user.username,
    avatar: user.avatar,
    createdAt: user.createdAt,
    totalReviews: user._count.reviews,
    followersCount: user._count.followers,
    followingCount: user._count.following,
    isFollowing: user.followers.length > 0,
    isMe: user.id === viewerId,
    passport,
    reviews,
  };
}

export async function followUser(followerId: string, username: string) {
  const followingId = await findUserIdByUsername(username);

  if (followingId === followerId) {
    throw new AppError("Você não pode seguir o seu próprio perfil", 400);
  }

  const existing = await prisma.follow.findUnique({ where: { followerId_followingId: { followerId, followingId } } });

  if (existing) {
    return;
  }

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId } },
    update: {},
    create: { followerId, followingId },
  });
  await notifyFollow(followingId, followerId);
}

export async function unfollowUser(followerId: string, username: string) {
  const followingId = await findUserIdByUsername(username);
  await prisma.follow.deleteMany({ where: { followerId, followingId } });
  await removeFollowNotification(followingId, followerId);
}

export async function listFollowers(username: string) {
  const userId = await findUserIdByUsername(username);
  const follows = await prisma.follow.findMany({
    where: { followingId: userId },
    orderBy: { createdAt: "desc" },
    take: PEOPLE_LIMIT,
    select: { follower: { select: PERSON } },
  });

  return follows.map((follow) => follow.follower);
}

export async function listFollowing(username: string) {
  const userId = await findUserIdByUsername(username);
  const follows = await prisma.follow.findMany({
    where: { followerId: userId },
    orderBy: { createdAt: "desc" },
    take: PEOPLE_LIMIT,
    select: { following: { select: PERSON } },
  });

  return follows.map((follow) => follow.following);
}
