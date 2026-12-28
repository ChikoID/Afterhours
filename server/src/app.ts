import { existsSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";

import routes from "./routes/index.js";

import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import { sendSuccess } from "./utils/response.js";

const app = express();
const clientDist = fileURLToPath(
  new URL("../../client/dist/", import.meta.url),
);

import { apiSecurityHeaders } from "./middlewares/security.middleware.js";

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed =
        origin === undefined ||
        origin === env.CLIENT_ORIGIN ||
        (env.NODE_ENV !== "production" &&
          origin === "http://localhost:5173");

      callback(null, allowed);
    },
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

if (!env.SERVE_CLIENT) {
  app.get("/", (_req, res) => {
    sendSuccess(
      res,
      { name: "AFTERHOURS API" },
      "Everyone deserves a place to be heard.",
    );
  });
}

// Central API Router
app.use("/api", routes);

// Unknown API endpoints
app.use("/api", notFound);

// Serve production frontend
if (env.SERVE_CLIENT) {
  const indexFile = join(clientDist, "index.html");

  if (!existsSync(indexFile)) {
    throw new Error("Frontend build not found. Run npm run build first.");
  }

  app.use(
    express.static(clientDist, {
      index: false,
      maxAge: 0,
    }),
  );

  // React Router fallback
  app.use((req, res, next) => {
    const isNavigation = req.method === "GET" || req.method === "HEAD";

    const isReservedPath = /^\/(?:assets|socket\.io)(?:\/|$)/i.test(req.path);

    if (
      !isNavigation ||
      isReservedPath ||
      extname(req.path) ||
      !req.accepts("html")
    ) {
      return next();
    }

    res.setHeader("Cache-Control", "no-cache");

    res.sendFile(indexFile, (error) => {
      if (error) {
        next(error);
      }
    });
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
