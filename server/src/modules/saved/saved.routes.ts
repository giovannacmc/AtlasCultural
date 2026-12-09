import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { listSavedItemsController, removeSavedItemController, saveItemController } from "./saved.controller.js";

export const savedRoutes = Router();

savedRoutes.use(requireAuth);
savedRoutes.get("/", listSavedItemsController);
savedRoutes.post("/", saveItemController);
savedRoutes.delete("/:kind/:itemId", removeSavedItemController);
