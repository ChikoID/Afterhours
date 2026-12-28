import type { Request, Response } from "express";

import {
  applyStateTransition,
  isNarrativeState,
  isStateTransitionMatrix,
  isPerspectiveVector,
  createPerspectiveMatrixLens,
} from "@afterhours/matrix";

import { sendSuccess, sendError } from "../utils/response.js";

export function postStateTransition(req: Request, res: Response) {
  const state: unknown = req.body?.state;
  const matrix: unknown = req.body?.matrix;

  if (!isNarrativeState(state)) {
    return sendError(res, 400, "INVALID_STATE", "Invalid narrative state.");
  }

  if (!isStateTransitionMatrix(matrix)) {
    return sendError(
      res,
      400,
      "INVALID_MATRIX",
      "Invalid state transition matrix.",
    );
  }

  return sendSuccess(res, applyStateTransition(state, matrix));
}

export function postPerspectiveMatrix(req: Request, res: Response) {
  const reference: unknown = req.body?.reference;
  const candidate: unknown = req.body?.candidate;

  if (!isPerspectiveVector(reference) || !isPerspectiveVector(candidate)) {
    return sendError(
      res,
      400,
      "INVALID_PERSPECTIVE",
      "Invalid perspective vector.",
    );
  }

  return sendSuccess(res, createPerspectiveMatrixLens(reference, candidate));
}
