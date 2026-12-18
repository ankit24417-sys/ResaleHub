/**
 * Restricts Expo Router post-auth redirect targets to safe internal paths.
 */
export function sanitizeInternalRedirect(
  raw: string | string[] | null | undefined,
  fallback = '/'
): string {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (!candidate || typeof candidate !== 'string') {
    return fallback;
  }

  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }

  if (
    trimmed.includes('\\') ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    /%2f|%5c/i.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}
