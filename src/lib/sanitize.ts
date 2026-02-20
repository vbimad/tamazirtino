/**
 * Input sanitization utilities.
 * Pure TypeScript - no external dependencies.
 * Defends against XSS, injection, and ReDoS attacks.
 */

/**
 * Coerce any input to a string safely.
 * Handles null, undefined, numbers, and other non-string types.
 */
function toString(input: unknown): string {
  if (input === null || input === undefined) return '';
  return String(input);
}

/**
 * Escape a string for safe interpolation into HTML.
 * Converts the five dangerous characters to their HTML entity equivalents.
 */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Sanitize text input: strip HTML tags, collapse whitespace, trim.
 * Prevents XSS by removing all HTML/script content.
 */
export function sanitizeText(input: string): string {
  const str = toString(input);
  if (!str) return '';

  return str
    // Remove HTML tags (including self-closing and malformed)
    .replace(/<[^>]*>/g, '')
    // Decode common HTML entities that could hide payloads
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, '/')
    // After decoding, strip any tags that were hidden in entities
    .replace(/<[^>]*>/g, '')
    // Remove null bytes and other control characters (keep newlines and tabs)
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Collapse multiple spaces into one
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Sanitize email: lowercase, trim, basic format validation.
 * Returns empty string if the email format is clearly invalid.
 */
export function sanitizeEmail(input: string): string {
  const str = toString(input);
  if (!str) return '';

  const cleaned = str
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove null bytes and control characters
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]/g, '')
    // Remove spaces (emails never have spaces)
    .replace(/\s/g, '')
    .toLowerCase()
    .trim();

  // Basic email format check: something@something.something
  // Intentionally simple regex to avoid ReDoS - no nested quantifiers
  const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
  if (!emailPattern.test(cleaned)) {
    return '';
  }

  // Limit length (RFC 5321 max is 254)
  if (cleaned.length > 254) {
    return '';
  }

  return cleaned;
}

/**
 * Sanitize phone number: keep only digits, +, -, spaces, and parentheses.
 * Strips everything else to prevent injection.
 */
export function sanitizePhone(input: string): string {
  const str = toString(input);
  if (!str) return '';

  return str
    // Keep only digits, +, -, spaces, parens
    .replace(/[^\d+\-\s()]/g, '')
    // Collapse multiple spaces
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Sanitize URL: ensure it starts with http/https.
 * Blocks javascript:, data:, vbscript:, and other dangerous protocols.
 * Returns empty string if the URL is invalid or dangerous.
 */
export function sanitizeUrl(input: string): string {
  const str = toString(input);
  if (!str) return '';

  const trimmed = str.trim();

  // Remove null bytes and control characters that can bypass protocol checks
  // eslint-disable-next-line no-control-regex
  const cleaned = trimmed.replace(/[\x00-\x1F\x7F]/g, '');

  // Block dangerous protocols (case-insensitive, whitespace-stripped)
  const protocolCheck = cleaned.replace(/\s/g, '').toLowerCase();
  const dangerousProtocols = [
    'javascript:',
    'data:',
    'vbscript:',
    'file:',
    'blob:',
  ];

  for (const protocol of dangerousProtocols) {
    if (protocolCheck.startsWith(protocol)) {
      return '';
    }
  }

  // Must start with http:// or https://
  if (!/^https?:\/\//i.test(cleaned)) {
    // If it looks like a domain without protocol, prepend https://
    if (/^[a-zA-Z0-9]/.test(cleaned) && cleaned.includes('.')) {
      return 'https://' + cleaned;
    }
    return '';
  }

  return cleaned;
}

/**
 * Sanitize search query: prevent ReDoS, limit length, strip dangerous chars.
 * Removes characters that are commonly used in regex attacks and SQL injection.
 */
export function sanitizeSearch(input: string, maxLength: number = 200): string {
  const str = toString(input);
  if (!str) return '';

  return str
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove null bytes and control characters
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]/g, '')
    // Remove characters that can cause ReDoS or injection when used in regex
    // Strips: backslash, brackets, braces, pipes, carets, dollar signs, asterisks,
    // plus signs, question marks, parentheses, equal signs, backticks
    .replace(/[\\[\]{}|^$*+?()=`]/g, '')
    // Collapse whitespace
    .replace(/\s+/g, ' ')
    .trim()
    // Enforce max length
    .slice(0, maxLength);
}

/**
 * Validate and sanitize a slug.
 * Slugs should only contain lowercase alphanumeric characters and hyphens.
 * Consecutive hyphens are collapsed. Leading/trailing hyphens are removed.
 */
export function sanitizeSlug(input: string): string {
  const str = toString(input);
  if (!str) return '';

  return str
    .toLowerCase()
    .trim()
    // Replace spaces and underscores with hyphens
    .replace(/[\s_]+/g, '-')
    // Remove everything except lowercase alphanumeric and hyphens
    .replace(/[^a-z0-9-]/g, '')
    // Collapse consecutive hyphens into one
    .replace(/-+/g, '-')
    // Remove leading and trailing hyphens
    .replace(/^-+|-+$/g, '');
}
