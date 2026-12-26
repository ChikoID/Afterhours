import { Router } from "express";

import healthRoutes from "./health.routes.js";
import matrixRoutes from "./matrix.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/matrix", matrixRoutes);

export default router;
