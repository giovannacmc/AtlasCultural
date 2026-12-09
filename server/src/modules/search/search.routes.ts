import { Router } from "express";
import { optionalAuth } from "../../middlewares/requireAuth.js";
import { searchController } from "./search.controller.js";

export const searchRoutes = Router();

searchRoutes.get("/", optionalAuth, searchController);
