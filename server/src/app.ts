import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env, isProduction } from "./config/env.js";
import { checkOrigin } from "./middlewares/checkOrigin.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";
import { apiRateLimit } from "./middlewares/rateLimits.js";
import { routes } from "./routes.js";

export const app = express();

if (isProduction) {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use("/api", apiRateLimit, checkOrigin, routes);
app.use(notFound);
app.use(errorHandler);
