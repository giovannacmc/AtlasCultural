import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../lib/prisma.js";
import { getPassport } from "../discoveries/discoveries.service.js";
import { listUserReviews } from "../reviews/reviews.service.js";

const RECENT_REVIEWS_LIMIT = 20;

export async function getPublicProfile(username: string) {
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, name: true, username: true, avatar: true, createdAt: true, _count: { select: { reviews: true } } },
  });

  if (!user) {
    throw new AppError("Esse perfil não existe", 404);
  }

  const [passport, reviews] = await Promise.all([getPassport(user.id), listUserReviews(user.id, RECENT_REVIEWS_LIMIT)]);

  return {
    name: user.name,
    username: user.username,
    avatar: user.avatar,
    createdAt: user.createdAt,
    totalReviews: user._count.reviews,
    passport,
    reviews,
  };
}
