import type { Request, Response } from "express";
import { checkHealth } from "../services/health.service.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function getHealth(_req: Request, res: Response): Promise<void> {
  try {
    const health = await checkHealth();

    sendSuccess(res, health, "AFTERHOURS server is healthy");
  } catch (error) {
    console.error("Health check failed:", error);

    sendError(
      res,
      503,
      "DATABASE_UNAVAILABLE",
      "Database sedang tidak tersedia",
    );
  }
}
