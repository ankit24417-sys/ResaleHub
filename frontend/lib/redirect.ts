/**
 * Validates that a user-supplied post-auth redirect target is a strict relative
 * internal path on the same origin. Blocks open redirects, protocol-relative
 * URLs (`//`), backslashes, encoded slashes/backslashes, and control chars.
 */
export function sanitizeInternalRedirect(raw: string | null | undefined, fallback = '/'): string {
  if (!raw || typeof raw !== 'string') {
    return fallback;
  }

  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }

  // Reject backslashes, control characters, or encoded slash/backslash tricks.
  if (
    trimmed.includes('\\') ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    /%2f|%5c/i.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost.invalid');
    if (parsed.origin !== 'http://localhost.invalid') {
      return fallback;
    }
    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (!normalized.startsWith('/') || normalized.startsWith('//')) {
      return fallback;
    }
    return normalized;
  } catch {
    return fallback;
  }
}
