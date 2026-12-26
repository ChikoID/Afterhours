import express from "express";
import cors from "cors";

import { env } from "./config/env.js";

import routes from "./routes/index.js";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import { sendSuccess } from "./utils/response.js";

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  sendSuccess(
    res,
    { name: "AFTERHOURS API" },
    "Everyone deserves a place to be heard.",
  );
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
