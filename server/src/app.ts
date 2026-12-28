import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";

import routes from "./routes/index.js";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import { sendSuccess } from "./utils/response.js";

const app = express();
import { apiSecurityHeaders } from "./middlewares/security.middleware.js";

app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
  }),
);

app.disable("x-powered-by");

app.use("/api", apiSecurityHeaders);
app.use(express.json({ limit: "64kb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: "64kb",
    parameterLimit: 100,
  }),
);
app.use(cookieParser());

app.get("/", (_req, res) => {
  sendSuccess(
    res,
    { name: "AFTERHOURS API" },
    "Everyone deserves a place to be heard.",
  );
});

// Central API Router
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
