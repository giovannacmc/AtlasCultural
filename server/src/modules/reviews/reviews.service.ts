import { DiscoveryKind, type Review } from "../../generated/prisma/client.js";
import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../lib/prisma.js";
import { addDiscovery } from "../discoveries/discoveries.service.js";
import type { DiscoveryKindInput } from "../discoveries/discoveries.schemas.js";
import type { REPORT_REASONS, SaveReviewInput } from "./reviews.schemas.js";

const KIND_TO_DATABASE: Record<DiscoveryKindInput, DiscoveryKind> = {
  song: DiscoveryKind.SONG,
  movie: DiscoveryKind.MOVIE,
};

const RECENT_REVIEWS_LIMIT = 30;
const FEED_LIMIT = 50;
const HALF_STARS_PER_STAR = 2;

type ReviewWithAuthor = Review & {
  user: { id: string; name: string; username: string; avatar: unknown };
  _count?: { likes: number };
  likes?: { userId: string }[];
};

function toStars(halfStars: number | null) {
  return halfStars === null ? null : halfStars / HALF_STARS_PER_STAR;
}

function toPublicReview(review: ReviewWithAuthor) {
  return {
    id: review.id,
    kind: review.kind === DiscoveryKind.SONG ? "song" : "movie",
    itemId: review.itemId,
    countryCode: review.countryCode,
    title: review.title,
    subtitle: review.subtitle,
    imageUrl: review.imageUrl,
    rating: toStars(review.rating),
    text: review.text,
    hasSpoilers: review.hasSpoilers,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    author: { id: review.user.id, name: review.user.name, username: review.user.username, avatar: review.user.avatar },
    likesCount: review._count?.likes ?? 0,
    likedByMe: (review.likes?.length ?? 0) > 0,
  };
}

const AUTHOR = { user: { select: { id: true, name: true, username: true, avatar: true } } } as const;

export function reviewDetails(viewerId: string | undefined) {
  return {
    ...AUTHOR,
    _count: { select: { likes: true } },
    likes: { where: { userId: viewerId ?? "" }, select: { userId: true } },
  } as const;
}

export async function getItemReviews(kind: DiscoveryKindInput, itemId: string, viewerId: string | undefined) {
  const where = { kind: KIND_TO_DATABASE[kind], itemId };

  const [summary, reviews, mine] = await Promise.all([
    prisma.review.aggregate({ where: { ...where, rating: { not: null } }, _avg: { rating: true }, _count: { rating: true } }),
    prisma.review.findMany({
      where: { ...where, ...(viewerId ? { userId: { not: viewerId } } : {}) },
      orderBy: { createdAt: "desc" },
      take: RECENT_REVIEWS_LIMIT,
      include: reviewDetails(viewerId),
    }),
    viewerId
      ? prisma.review.findUnique({ where: { userId_kind_itemId: { userId: viewerId, ...where } }, include: reviewDetails(viewerId) })
      : null,
  ]);

  const average = summary._avg.rating;

  return {
    average: average === null ? null : Math.round((average / HALF_STARS_PER_STAR) * 10) / 10,
    ratingsCount: summary._count.rating,
    mine: mine ? toPublicReview(mine) : null,
    reviews: reviews.map(toPublicReview),
  };
}

export async function saveReview(userId: string, kind: DiscoveryKindInput, itemId: string, input: SaveReviewInput) {
  const item = {
    countryCode: input.countryCode,
    title: input.title,
    subtitle: input.subtitle,
    imageUrl: input.imageUrl,
  };
  const content = {
    rating: input.rating === null ? null : input.rating * HALF_STARS_PER_STAR,
    text: input.text,
    hasSpoilers: input.text ? input.hasSpoilers : false,
  };

  await addDiscovery(userId, { kind, itemId, ...item });

  const review = await prisma.review.upsert({
    where: { userId_kind_itemId: { userId, kind: KIND_TO_DATABASE[kind], itemId } },
    update: { ...item, ...content },
    create: { userId, kind: KIND_TO_DATABASE[kind], itemId, ...item, ...content },
    include: reviewDetails(userId),
  });

  return toPublicReview(review);
}

export async function deleteReview(userId: string, kind: DiscoveryKindInput, itemId: string) {
  await prisma.review.deleteMany({ where: { userId, kind: KIND_TO_DATABASE[kind], itemId } });
}

export async function listUserReviews(userId: string, viewerId: string | undefined, limit?: number) {
  const reviews = await prisma.review.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: reviewDetails(viewerId),
  });

  return reviews.map(toPublicReview);
}

export async function reportReview(reporterId: string, reviewId: string, reason: (typeof REPORT_REASONS)[number]) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }, select: { userId: true } });

  if (!review) {
    throw new AppError("Essa avaliação não existe mais", 404);
  }

  if (review.userId === reporterId) {
    throw new AppError("Você não pode denunciar a sua própria avaliação", 400);
  }

  await prisma.reviewReport.upsert({
    where: { reviewId_reporterId: { reviewId, reporterId } },
    update: { reason, resolvedAt: null },
    create: { reviewId, reporterId, reason },
  });
}

export async function listOpenReports() {
  const reports = await prisma.reviewReport.findMany({
    where: { resolvedAt: null },
    orderBy: { createdAt: "asc" },
    include: { review: { include: AUTHOR }, reporter: { select: { name: true } } },
  });

  return reports.map((report) => ({
    id: report.id,
    reason: report.reason,
    createdAt: report.createdAt,
    reporterName: report.reporter.name,
    review: toPublicReview(report.review),
  }));
}

export async function likeReview(userId: string, reviewId: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }, select: { userId: true } });

  if (!review) {
    throw new AppError("Essa avaliação não existe mais", 404);
  }

  if (review.userId === userId) {
    throw new AppError("Você não pode curtir a sua própria avaliação", 400);
  }

  await prisma.reviewLike.upsert({
    where: { userId_reviewId: { userId, reviewId } },
    update: {},
    create: { userId, reviewId },
  });
}

export async function unlikeReview(userId: string, reviewId: string) {
  await prisma.reviewLike.deleteMany({ where: { userId, reviewId } });
}

export async function getFeed(viewerId: string) {
  const reviews = await prisma.review.findMany({
    where: { user: { followers: { some: { followerId: viewerId } } } },
    orderBy: { updatedAt: "desc" },
    take: FEED_LIMIT,
    include: reviewDetails(viewerId),
  });

  return reviews.map(toPublicReview);
}

export async function dismissReport(reportId: string) {
  await prisma.reviewReport.updateMany({ where: { id: reportId }, data: { resolvedAt: new Date() } });
}

export async function removeReviewAsAdmin(reviewId: string) {
  await prisma.review.deleteMany({ where: { id: reviewId } });
}
