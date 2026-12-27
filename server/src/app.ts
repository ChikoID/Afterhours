import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";

import routes from "./routes/index.js";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import { sendSuccess } from "./utils/response.js";
import interactionRoutes from "./routes/interaction.routes.js";
import interactiveStoryRoutes from "./routes/interactive-story.routes.js";
import storySessionRoutes from "./routes/story-session.routes.js";
import squareRoutes from "./routes/square.routes.js";

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  sendSuccess(
    res,
    { name: "AFTERHOURS API" },
    "Everyone deserves a place to be heard.",
  );
});

app.use("/api", routes);
app.use("/api/interactions", interactionRoutes);
app.use("/api/interactive-stories", interactiveStoryRoutes);
app.use("/api/story-sessions", storySessionRoutes);
app.use("/api/midnight-square", squareRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
