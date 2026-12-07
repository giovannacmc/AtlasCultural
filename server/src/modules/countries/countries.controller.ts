import type { Request, Response } from "express";
import { findCountryByCode, listCountries } from "./countries.service.js";

export function listCountriesController(request: Request, response: Response) {
  response.json(listCountries());
}

export function getCountryController(request: Request<{ code: string }>, response: Response) {
  response.json(findCountryByCode(request.params.code));
}
