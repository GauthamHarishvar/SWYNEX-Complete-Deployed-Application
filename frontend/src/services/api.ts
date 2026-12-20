import axios from "axios";

const rawApiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";
const apiBaseUrl = rawApiBaseUrl.replace(/\/+$/, "");

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

interface ValidationDetailItem {
  loc?: Array<string | number>;
  msg?: string;
}

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return "An unexpected error occurred. Please try again.";
  }

  if (!error.response) {
    return "Unable to reach the backend server. Please verify that the API is running.";
  }

  const { status, data } = error.response;
  const detail = (data as { detail?: string | ValidationDetailItem[] } | undefined)?.detail;

  if (status === 400 || status === 404) {
    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
    return status === 404 ? "The requested issue was not found." : "Invalid request.";
  }

  if (status === 422) {
    if (Array.isArray(detail) && detail.length > 0) {
      const messages = detail
        .map((item) => {
          const field = item.loc && item.loc.length > 0 ? String(item.loc[item.loc.length - 1]) : "";
          const msg = item.msg || "Invalid value";
          return field && field !== "body" ? `${field}: ${msg}` : msg;
        })
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join(" | ");
      }
    }
    if (typeof detail === "string") {
      return detail;
    }
    return "Please check the entered form values and try again.";
  }

  if (status >= 500) {
    if (typeof detail === "string" && detail.trim() && status === 503) {
      return detail;
    }
    return "A server error occurred while processing your request. Please try again later.";
  }

  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  return "Request failed. Please try again.";
}
