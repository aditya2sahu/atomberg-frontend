import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

export default api;

export interface ApiError {
  message: string;
  fieldErrors: Record<string, string>;
  status?: number;
  raw?: unknown;
}

const flatten = (value: unknown): string =>
  Array.isArray(value) ? value.join(" ") : String(value);


export function parseApiError(err: unknown): ApiError {
  if (!axios.isAxiosError(err)) {
    return { message: "Something went wrong.", fieldErrors: {} };
  }

  if (!err.response) {
    return { message: "Cannot reach the server. Check your connection.", fieldErrors: {} };
  }

  const { status, data } = err.response;

  if (typeof data === "string" || data == null) {
    return { message: (data as string) || err.message, fieldErrors: {}, status, raw: data };
  }

  const fieldErrors: Record<string, string> = {};
  let message = "";

  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (key === "detail" || key === "non_field_errors") message = flatten(value);
    else fieldErrors[key] = flatten(value);
  }

  if (!message) {
    message = Object.keys(fieldErrors).length
      ? "Please fix the highlighted fields."
      : `Request failed (${status}).`;
  }

  return { message, fieldErrors, status, raw: data };
}
