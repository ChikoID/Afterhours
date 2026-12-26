import { Router } from "express";

import { getProfile, editProfile } from "../controllers/profile.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

router.get("/me", getProfile);
router.put("/me", editProfile);

export default router;
