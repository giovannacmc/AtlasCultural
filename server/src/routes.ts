import { Router } from "express";
import { countriesRoutes } from "./modules/countries/countries.routes.js";
import { moviesRoutes } from "./modules/movies/movies.routes.js";
import { musicRoutes } from "./modules/music/music.routes.js";
import { searchRoutes } from "./modules/search/search.routes.js";

export const routes = Router();

routes.get("/health", (request, response) => {
  response.json({ status: "ok" });
});

routes.use("/countries", countriesRoutes);
routes.use("/movies", moviesRoutes);
routes.use("/music", musicRoutes);
routes.use("/search", searchRoutes);
