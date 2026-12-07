import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import {
  addDiscoveryController,
  getPassportController,
  listDiscoveriesController,
  removeDiscoveryController,
} from "./discoveries.controller.js";

export const discoveriesRoutes = Router();

discoveriesRoutes.use(requireAuth);
discoveriesRoutes.get("/", listDiscoveriesController);
discoveriesRoutes.post("/", addDiscoveryController);
discoveriesRoutes.get("/passport", getPassportController);
discoveriesRoutes.delete("/:kind/:itemId", removeDiscoveryController);
