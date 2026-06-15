/**
 * errorMessages.ts
 *
 * Maps raw API / network errors to user-friendly messages for toast notifications.
 * The goal: never expose error codes, stack traces, or internal details to the user.
 */

/**
 * Known error patterns and their user-friendly replacements.
 * Keys are regex patterns matched against the error message string.
 */
const FRIENDLY_PATTERNS: Array<{ match: RegExp; message: string }> = [
  // Rate limiting
  { match: /429/i, message: "AI service is busy. Please try again in a moment." },
  { match: /rate.?limit/i, message: "AI service is busy. Please try again in a moment." },
  { match: /quota/i, message: "AI usage limit reached. Please try again later." },
  { match: /too many requests/i, message: "AI service is busy. Please try again in a moment." },

  // API key / auth
  { match: /api.?key/i, message: "AI service configuration error. Please contact support." },
  { match: /unauthorized/i, message: "AI service authentication failed. Please contact support." },
  { match: /permission.?denied/i, message: "AI service access denied. Please contact support." },
  { match: /forbidden/i, message: "AI service access denied. Please contact support." },

  // Model / content issues
  { match: /model.*not.?found/i, message: "AI model is temporarily unavailable. Please try again." },
  { match: /safety.?block/i, message: "The content was flagged by our AI safety filters. Please adjust your input and try again." },
  { match: /recitation/i, message: "The AI could not generate a response for this input. Please try rephrasing." },
  { match: /invalid.?request/i, message: "Invalid request sent to AI. Please check your input and try again." },
  { match: /prompt.?too.?long/i, message: "The input is too long for the AI to process. Please shorten it and try again." },
  { match: /context.?length/i, message: "The input is too long for the AI to process. Please shorten it and try again." },
  { match: /token.?limit/i, message: "The input exceeds the AI token limit. Please shorten it and try again." },

  // Service availability
  { match: /service.?unavailable/i, message: "AI service is temporarily unavailable. Please try again shortly." },
  { match: /overloaded/i, message: "AI service is experiencing heavy traffic. Please try again in a moment." },
  { match: /503/i, message: "AI service is temporarily unavailable. Please try again shortly." },
  { match: /502/i, message: "AI service is temporarily unavailable. Please try again shortly." },
  { match: /504/i, message: "AI service timed out. Please try again." },

  // Network / timeout
  { match: /timeout/i, message: "AI service took too long to respond. Please try again." },
  { match: /econnrefused/i, message: "Unable to reach AI service. Please check your connection." },
  { match: /econnreset/i, message: "Connection to AI service was interrupted. Please try again." },
  { match: /enotfound/i, message: "Unable to reach the server. Please check your internet connection." },
  { match: /network/i, message: "Network error. Please check your internet connection." },
  { match: /fetch.?failed/i, message: "Failed to reach AI service. Please check your connection." },

  // Parse errors (when AI returns malformed JSON)
  { match: /json/i, message: "AI returned an unexpected response. Please try again." },
  { match: /parse/i, message: "AI returned an unexpected response. Please try again." },

  // Generic fallback
  { match: /failed to fetch/i, message: "Unable to reach the server. Please check your internet connection." },
];

/**
 * Given an error (unknown type), extract a user-friendly message.
 * Works with Axios errors, standard Error objects, and strings.
 *
 * @param error - The caught error
 * @param fallback - Fallback message if no pattern matches
 * @returns A user-friendly error message string
 */
export function getFriendlyErrorMessage(
  error: unknown,
  fallback = "An unexpected error occurred. Please try again.",
): string {
  // Extract the raw message string from various error shapes
  let raw = "";

  if (typeof error === "string") {
    raw = error;
  } else if (error && typeof error === "object") {
    // Axios-style: error.response.data.message
    const data = (error as Record<string, unknown>).response as Record<string, unknown> | undefined;
    if (data?.data && typeof data.data === "object") {
      const msg = (data.data as Record<string, unknown>).message;
      if (msg) raw = String(msg);
    }
    if (!raw && typeof (error as Record<string, unknown>).message === "string") {
      raw = String((error as Record<string, unknown>).message);
    }
  }

  if (!raw) return fallback;

  // Try to match against known patterns
  const lower = raw.toLowerCase();
  for (const { match, message } of FRIENDLY_PATTERNS) {
    if (match.test(lower)) {
      return message;
    }
  }

  // If the message looks like a raw technical error, return a generic fallback
  if (
    /[A-Z]{2,}(:|\/)/.test(raw) ||
    /\d{3}/.test(raw) ||
    /at\s+.*\(/.test(raw) ||
    /Error:/.test(raw) ||
    raw.length > 120
  ) {
    return fallback;
  }

  // If the message is short and readable, it might already be user-friendly
  // (e.g. from our own validation in the controller). Use it as-is.
  return raw;
}
