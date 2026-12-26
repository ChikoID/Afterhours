import { env } from "@/config/env";

import type { ApiResponse } from "@/types/api";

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

async function apiRequest<T>(path: string, options: RequestInit): Promise<T> {
  const baseURL = env.API_URL.replace(/\/+$/, "");

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  let response: Response;

  try {
    response = await fetch(`${baseURL}${path}`, {
      ...options,
      headers,
      credentials: "include",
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

  if (!response.ok) {
  throw new ApiError(
    payload.message || "Request failed.",
    response.status,
  );
}

  return payload.data;
}

export function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>(path, {
    method: "GET",
  });
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiRequest<T>(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function apiPut<T>(path: string, body: unknown) {
  return apiRequest<T>(path, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export class ApiError extends Error {
  constructor(message: string, status: number) {
    super(message);

    this.name = "ApiError";
    this.status = status;
  }

  readonly status: number;
}
