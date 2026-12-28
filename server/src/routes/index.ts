import { Router } from "express";

import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import healthRoutes from "./health.routes.js";
import matrixRoutes from "./matrix.routes.js";
import discoveryRoutes from "./discovery.routes.js";
import storyRoutes from "./story.routes.js";
import lanternRoutes from "./lantern.routes.js";
import interactionRoutes from "./interaction.routes.js";
import interactiveStoryRoutes from "./interactive-story.routes.js";
import storySessionRoutes from "./story-session.routes.js";
import squareRoutes from "./square.routes.js";
import personalRoomRoutes from "./personal-room.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/health", healthRoutes);
router.use("/matrix", matrixRoutes);
router.use("/discovery", discoveryRoutes);
router.use("/stories", storyRoutes);
router.use("/lanterns", lanternRoutes);
router.use("/interactions", interactionRoutes);
router.use("/interactive-stories", interactiveStoryRoutes);
router.use("/story-sessions", storySessionRoutes);
router.use("/midnight-square", squareRoutes);
router.use("/personal-room", personalRoomRoutes);

export default router;
