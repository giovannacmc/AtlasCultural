import { Router } from "express";
import { socialRateLimit } from "../../middlewares/rateLimits.js";
import { optionalAuth, requireAuth } from "../../middlewares/requireAuth.js";
import {
  followController,
  getProfileController,
  listFollowersController,
  listFollowingController,
  unfollowController,
} from "./profiles.controller.js";

export const profilesRoutes = Router();

profilesRoutes.get("/:username", optionalAuth, getProfileController);
profilesRoutes.get("/:username/followers", listFollowersController);
profilesRoutes.get("/:username/following", listFollowingController);
profilesRoutes.post("/:username/follow", requireAuth, socialRateLimit, followController);
profilesRoutes.delete("/:username/follow", requireAuth, socialRateLimit, unfollowController);
