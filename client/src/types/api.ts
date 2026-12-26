export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiError = {
  success: false;
  message: string;
  code: string;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export type HealthStatus = {
  server: "online";
  database: "connected";
  timestamp: string;
};
