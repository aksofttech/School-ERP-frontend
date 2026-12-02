/**
 * Centralized User-Friendly Error Message Translator
 * Ensures internal stack traces, HTTP 500 messages, or raw SQL errors
 * are never exposed directly to end users.
 */

export const FRIENDLY_ERROR_MESSAGES = {
  SERVER_ERROR: 'Kuch technical dikkat aa gayi hai. Kripya 2 minute baad try karein.',
  NETWORK_ERROR: 'Internet connection check karein. Server se connect nahi ho pa raha hai.',
  TIMEOUT: 'Server se response aane mein zyada samay lag raha hai. Kripya dubara try karein.',
  UNAUTHORIZED: 'Aapka session expire ho gaya hai. Kripya dubara login karein.',
  FORBIDDEN: 'Aapko is action ke liye permission nahi hai.',
  NOT_FOUND: 'Requested record ya page nahi mila.',
  CONFLICT: 'Ye record pehle se maujood hai.',
  TOO_MANY_REQUESTS: 'Bahut zyada requests bheji gayi hain. Thodi der baad try karein.',
  VALIDATION_FAILED: 'Kripya form mein di gayi jankari dubara check karein.',
  DEFAULT: 'Kuch galat ho gaya hai. Kripya thodi der baad dubara koshish karein.',
} as const;

const TECHNICAL_PATTERN =
  /internal\s*server\s*error|error\s*5\d{2}|status\s*code\s*5\d{2}|econnrefused|enotfound|etimedout|prisma|postgres|syntaxerror|typeerror|referenceerror|select\s+\*|undefined is not/i;

export function getFriendlyErrorMessage(
  error: any,
  fallback: string = FRIENDLY_ERROR_MESSAGES.SERVER_ERROR
): string {
  if (!error) return fallback;

  const status: number | undefined = error?.response?.status ?? error?.status;
  const rawPayloadMessage = error?.response?.data?.message ?? error?.response?.data?.error ?? error?.message;

  const rawText = Array.isArray(rawPayloadMessage)
    ? rawPayloadMessage.filter(Boolean).join('. ')
    : typeof rawPayloadMessage === 'string'
      ? rawPayloadMessage.trim()
      : '';

  if (status !== undefined) {
    if (status >= 500) return FRIENDLY_ERROR_MESSAGES.SERVER_ERROR;
    if (status === 401) return FRIENDLY_ERROR_MESSAGES.UNAUTHORIZED;
    if (status === 403) return FRIENDLY_ERROR_MESSAGES.FORBIDDEN;
    if (status === 404) {
      return rawText && !TECHNICAL_PATTERN.test(rawText)
        ? rawText
        : FRIENDLY_ERROR_MESSAGES.NOT_FOUND;
    }
    if (status === 409) {
      return rawText && !TECHNICAL_PATTERN.test(rawText)
        ? rawText
        : FRIENDLY_ERROR_MESSAGES.CONFLICT;
    }
    if (status === 429) return FRIENDLY_ERROR_MESSAGES.TOO_MANY_REQUESTS;
    if (status === 400 || status === 422) {
      return rawText && !TECHNICAL_PATTERN.test(rawText)
        ? rawText
        : FRIENDLY_ERROR_MESSAGES.VALIDATION_FAILED;
    }
  }

  if (error?.code === 'ECONNABORTED' || /timeout/i.test(rawText)) {
    return FRIENDLY_ERROR_MESSAGES.TIMEOUT;
  }

  if (
    error?.code === 'ERR_NETWORK' ||
    (!error?.response && error?.request) ||
    /network\s*error|failed to fetch/i.test(rawText)
  ) {
    return FRIENDLY_ERROR_MESSAGES.NETWORK_ERROR;
  }

  if (!rawText || TECHNICAL_PATTERN.test(rawText)) {
    return FRIENDLY_ERROR_MESSAGES.SERVER_ERROR;
  }

  return rawText;
}
