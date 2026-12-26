import { Router } from "express";

import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import healthRoutes from "./health.routes.js";
import matrixRoutes from "./matrix.routes.js";
import discoveryRoutes from "./discovery.routes.js";
import storyRoutes from "./story.routes.js";
import lanternRoutes from "./lantern.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/health", healthRoutes);
router.use("/matrix", matrixRoutes);
router.use("/discovery", discoveryRoutes);
router.use("/stories", storyRoutes);
router.use("/lanterns", lanternRoutes);

export default router;
