import { Router } from "express";
import { getProfileController } from "./profiles.controller.js";

export const profilesRoutes = Router();

profilesRoutes.get("/:username", getProfileController);
