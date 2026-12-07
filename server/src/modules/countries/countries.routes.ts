import { Router } from "express";
import { getCountryController, listCountriesController } from "./countries.controller.js";

export const countriesRoutes = Router();

countriesRoutes.get("/", listCountriesController);
countriesRoutes.get("/:code", getCountryController);
