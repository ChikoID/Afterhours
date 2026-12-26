import { Router } from "express";
import {
  postEmotion,
  postTransformation,
} from "../controllers/matrix.controller.js";

const router = Router();

router.post("/emotion", postEmotion);
router.post("/transformation", postTransformation);

export default router;
