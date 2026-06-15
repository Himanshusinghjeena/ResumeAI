import { toast } from "@/components/ui/Toast";
import { getFriendlyErrorMessage } from "@/utils/errorMessages";

interface RetryOptions {
  /** Maximum number of retry attempts (default: 2, so 3 total attempts) */
  maxRetries?: number;
  /** Base delay in ms before first retry (default: 1000) */
  baseDelay?: number;
  /** Maximum delay in ms (default: 10000) */
  maxDelay?: number;
  /** Whether to show toast notifications for retries (default: true) */
  showToast?: boolean;
  /** Custom label for toast messages (e.g. "AI analysis") */
  label?: string;
}

/**
 * Returns true if the error is retryable (network errors, 5xx server errors).
 * Does NOT retry 4xx client errors (bad request, unauthorized, etc.).
 */
function isRetryable(error: unknown): boolean {
  // Network error (no response received)
  if (!error || typeof error !== "object") return false;

  const err = error as Record<string, unknown>;

  // Axios-style errors
  if (!err.response) {
    // No response = network error (ECONNREFUSED, timeout, etc.)
    return true;
  }

  const status = (err.response as Record<string, unknown>)?.status as number | undefined;
  if (typeof status === "number") {
    // Retry on 5xx server errors (502, 503, 504, etc.) and 429 (rate limit)
    return status >= 500 || status === 429;
  }

  return false;
}

/**
 * Wraps an async function with retry logic and exponential backoff.
 * Only retries on transient errors (network failures, 5xx, 429).
 * Shows toast notifications during retries so the user knows what's happening.
 *
 * @example
 * const data = await retryWithBackoff(
 *   () => aiAnalyzeResume(resumeText, jd),
 *   { label: "AI analysis", maxRetries: 2 }
 * );
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    maxRetries = 2,
    baseDelay = 1000,
    maxDelay = 10000,
    showToast = true,
    label = "Request",
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry if this is the last attempt or error is not retryable
      if (attempt >= maxRetries || !isRetryable(error)) {
        throw error;
      }

      // Calculate delay with exponential backoff + jitter
      const exponentialDelay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
      const jitter = Math.random() * 500; // 0-500ms random jitter
      const delay = exponentialDelay + jitter;

      const retryNumber = attempt + 1;
      const friendlyReason = getFriendlyErrorMessage(error, "Temporary error");

      if (showToast) {
        toast.info(
          `${label} failed — ${friendlyReason}. Retrying in ${Math.round(delay / 1000)}s... (${retryNumber}/${maxRetries})`,
          Math.min(delay, 4000),
        );
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // This should never be reached, but TypeScript needs it
  throw lastError;
}

/**
 * Convenience wrapper for retrying API calls with sensible defaults for AI endpoints.
 * Uses longer delays since AI APIs can be slow to recover.
 */
export async function retryAiCall<T>(
  fn: () => Promise<T>,
  label = "AI request",
): Promise<T> {
  return retryWithBackoff(fn, {
    maxRetries: 2,
    baseDelay: 1500,
    maxDelay: 8000,
    showToast: true,
    label,
  });
}
