import type { DiscoveryKind, NewDiscovery } from "./discovery";

export type ReportReason = "spoiler" | "offensive" | "spam" | "other";

export type ReviewAuthor = {
  id: string;
  name: string;
  username: string;
  avatar: unknown;
};

export type Review = {
  id: string;
  kind: DiscoveryKind;
  itemId: string;
  countryCode: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  rating: number | null;
  text: string | null;
  hasSpoilers: boolean;
  createdAt: string;
  updatedAt: string;
  author: ReviewAuthor;
  likesCount: number;
  likedByMe: boolean;
};

export type ItemReviews = {
  average: number | null;
  ratingsCount: number;
  mine: Review | null;
  reviews: Review[];
};

export type ReviewInput = Omit<NewDiscovery, "kind" | "itemId"> & {
  rating: number | null;
  text: string | null;
  hasSpoilers: boolean;
};

export type ReviewReport = {
  id: string;
  reason: ReportReason;
  createdAt: string;
  reporterName: string;
  review: Review;
};
