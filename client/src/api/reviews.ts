import type { DiscoveryKind } from "../types/discovery";
import type { ItemReviews, ReportReason, Review, ReviewInput } from "../types/review";
import { deleteJson, getJson, postJson, putJson } from "./http";

export function fetchItemReviews(kind: DiscoveryKind, itemId: string) {
  return getJson<ItemReviews>(`/reviews/${kind}/${itemId}`);
}

export function fetchMyReviews() {
  return getJson<Review[]>("/reviews/mine");
}

export function saveReview(kind: DiscoveryKind, itemId: string, input: ReviewInput) {
  return putJson<Review>(`/reviews/${kind}/${itemId}`, input);
}

export function deleteReview(kind: DiscoveryKind, itemId: string) {
  return deleteJson(`/reviews/${kind}/${itemId}`);
}

export function fetchFeed() {
  return getJson<Review[]>("/reviews/feed");
}

export function likeReview(reviewId: string) {
  return postJson<void>(`/reviews/${reviewId}/like`);
}

export function unlikeReview(reviewId: string) {
  return deleteJson(`/reviews/${reviewId}/like`);
}

export function reportReview(reviewId: string, reason: ReportReason) {
  return postJson<void>(`/reviews/${reviewId}/report`, { reason });
}
