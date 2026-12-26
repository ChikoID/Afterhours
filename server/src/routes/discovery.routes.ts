import { Router } from "express";
import { postDiscovery } from "../controllers/discovery.controller.js";

const router = Router();

router.post("/stories", postDiscovery);

export default router;
