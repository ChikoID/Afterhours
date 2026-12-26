import { Router } from "express";

import {
  postEmotion,
  postTransformation,
  postSimilarity,
} from "../controllers/matrix.controller.js";

const router = Router();

router.post("/emotion", postEmotion);
router.post("/transformation", postTransformation);
router.post("/similarity", postSimilarity);

export default router;
