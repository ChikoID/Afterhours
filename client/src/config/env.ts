const apiUrl = import.meta.env.PROD
  ? window.location.origin
  : import.meta.env.VITE_API_URL?.trim() || "http://localhost:3001";

export const env = {
  API_URL: apiUrl.replace(/\/+$/, ""),
};
