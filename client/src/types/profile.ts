import type { Passport } from "./discovery";
import type { Review } from "./review";

export type PublicProfile = {
  name: string;
  username: string;
  avatar: unknown;
  createdAt: string;
  totalReviews: number;
  passport: Passport;
  reviews: Review[];
};
