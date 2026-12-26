import { Router } from "express";
import { postEmotion } from "../controllers/matrix.controller.js";

const router = Router();

router.post("/emotion", postEmotion);

export default router;
