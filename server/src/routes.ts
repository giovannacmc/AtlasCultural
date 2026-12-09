import { Router } from "express";
import { adminRoutes } from "./modules/admin/admin.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { countriesRoutes } from "./modules/countries/countries.routes.js";
import { discoveriesRoutes } from "./modules/discoveries/discoveries.routes.js";
import { moviesRoutes } from "./modules/movies/movies.routes.js";
import { notificationsRoutes } from "./modules/notifications/notifications.routes.js";
import { profilesRoutes } from "./modules/profiles/profiles.routes.js";
import { reviewsRoutes } from "./modules/reviews/reviews.routes.js";
import { savedRoutes } from "./modules/saved/saved.routes.js";
import { musicRoutes } from "./modules/music/music.routes.js";
import { searchRoutes } from "./modules/search/search.routes.js";

export const routes = Router();

routes.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

routes.use("/admin", adminRoutes);
routes.use("/auth", authRoutes);
routes.use("/countries", countriesRoutes);
routes.use("/discoveries", discoveriesRoutes);
routes.use("/movies", moviesRoutes);
routes.use("/music", musicRoutes);
routes.use("/notifications", notificationsRoutes);
routes.use("/profiles", profilesRoutes);
routes.use("/reviews", reviewsRoutes);
routes.use("/saved", savedRoutes);
routes.use("/search", searchRoutes);
