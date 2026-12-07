import { Router } from "express";
import { getMovieController, listMoviesController } from "./movies.controller.js";

export const moviesRoutes = Router();

moviesRoutes.get("/", listMoviesController);
moviesRoutes.get("/:id", getMovieController);
