import { env } from "../config/env";
import type { ApiResponse } from "../types/api";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);

    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const baseURL = env.API_URL.replace(/\/+$/, "");

  let response: Response;

  try {
    response = await fetch(`${baseURL}${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new ApiRequestError(
      "Tidak dapat terhubung ke server",
      0,
      "NETWORK_ERROR",
    );
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (
    !payload ||
    typeof payload.success !== "boolean" ||
    typeof payload.message !== "string"
  ) {
    throw new ApiRequestError(
      "Response server tidak valid",
      response.status,
      "INVALID_RESPONSE",
    );
  }

  if (!payload.success) {
    throw new ApiRequestError(
      payload.message,
      response.status,
      payload.code ?? "API_ERROR",
    );
  }

  if (!response.ok || !("data" in payload)) {
    throw new ApiRequestError(
      "Request gagal",
      response.status,
      "REQUEST_FAILED",
    );
  }

  return payload.data;
}
