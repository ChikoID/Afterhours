import { Router } from "express";

import {
  postEmotion,
  postTransformation,
  postSimilarity,
} from "../controllers/matrix.controller.js";

import {
  postStateTransition,
  postPerspectiveMatrix,
} from "../controllers/matrix-dashboard.controller.js";

import { matrixModules } from "../services/matrix-modules.service.js";

import { sendSuccess } from "../utils/response.js";
import { matrixRateLimiter } from "../middlewares/public-rate-limit.middleware.js";

const router = Router();

router.use(matrixRateLimiter);

router.get("/modules", (_req, res) => {
  sendSuccess(res, matrixModules, "Matrix modules retrieved successfully.");
});

router.post("/emotion", postEmotion);
router.post("/transformation", postTransformation);
router.post("/similarity", postSimilarity);
router.post("/state-transition", postStateTransition);
router.post("/perspective", postPerspectiveMatrix);

export default router;
