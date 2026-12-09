import { Router } from "express";
import {
  getArtistCountryController,
  getTrackDetailsController,
  getTrackPreviewController,
  listMusicController,
} from "./music.controller.js";

export const musicRoutes = Router();

musicRoutes.get("/", listMusicController);
musicRoutes.get("/artists/:artistId/country", getArtistCountryController);
musicRoutes.get("/tracks/:trackId", getTrackDetailsController);
musicRoutes.get("/tracks/:trackId/preview", getTrackPreviewController);
