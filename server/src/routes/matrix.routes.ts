import { Router } from "express";

import {
  postEmotion,
  postTransformation,
  postSimilarity,
} from "../controllers/matrix.controller.js";

import { matrixModules } from "../services/matrix-modules.service.js";

import { sendSuccess } from "../utils/response.js";

const router = Router();

router.get("/modules", (_req, res) => {
  sendSuccess(res, matrixModules, "Matrix modules retrieved successfully.");
});

router.post("/emotion", postEmotion);
router.post("/transformation", postTransformation);
router.post("/similarity", postSimilarity);

export default router;
