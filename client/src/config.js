// Base URL of the Express API. Empty string = same origin (Docker). Default = local dev server.
export const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000"
