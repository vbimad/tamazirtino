// ============================================================================
// Tamazirtino — Shared utilities
// ============================================================================

/**
 * Format a date string for display.
 *
 * @param dateString  ISO date string (or any string parseable by `new Date()`)
 * @param locale      BCP-47 locale, e.g. 'en-US', 'ar-MA', 'en-GB'. Defaults to 'en-US'.
 * @param options     Intl.DateTimeFormatOptions overrides. Defaults to
 *                    `{ year: 'numeric', month: 'short', day: 'numeric' }`.
 * @returns           The formatted date, or `'-'` when `dateString` is falsy.
 */
export function formatDate(
  dateString: string,
  locale?: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString(locale || 'en-US', options || {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Wraps a promise with a timeout. If the promise does not resolve within `ms`,
 * the returned promise rejects with an error. Use this to avoid infinite loading
 * when Supabase (or network) requests hang.
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message?: string
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(message ?? `Request timed out after ${ms}ms`)),
        ms
      )
    ),
  ]);
}

/**
 * Retry a function up to `retries` times with exponential backoff.
 * Useful for Supabase calls that may fail on cold-start / sleeping projects.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = 1,
  delayMs: number = 2000
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, delayMs * (i + 1)));
      }
    }
  }
  throw lastError;
}
