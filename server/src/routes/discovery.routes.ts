import { Router } from "express";
import { postDiscovery } from "../controllers/discovery.controller.js";
import { discoveryRateLimiter } from "../middlewares/public-rate-limit.middleware.js";

const router = Router();

router.post(
  "/stories",
  discoveryRateLimiter,
  postDiscovery,
);

export default router;
