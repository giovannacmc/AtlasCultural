import type { Passport } from "./discovery";
import type { Review, ReviewAuthor } from "./review";

export type Person = ReviewAuthor;

export type PersonResult = Person & {
  isFollowing: boolean;
};

export type PublicProfile = {
  name: string;
  username: string;
  avatar: unknown;
  createdAt: string;
  totalReviews: number;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  isMe: boolean;
  passport: Passport;
  reviews: Review[];
};
