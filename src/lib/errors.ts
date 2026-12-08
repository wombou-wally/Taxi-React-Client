import { ApiError } from "./api";

// The text to show the user when a call to the API fails.
export function describeError(err: unknown, fallback: string): string {
  if (err instanceof ApiError && err.status === 401) {
    return "Your session expired. Please log in again.";
  }
  if (err instanceof ApiError) {
    return err.message;
  }
  return fallback;
}
