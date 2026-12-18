import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';

export const TOKEN_STORAGE_KEY = 'resalehub_token';
export const USER_STORAGE_KEY = 'resalehub_user';

function resolveApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  const isRelease = typeof __DEV__ !== 'undefined' && !__DEV__;
  const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];

  if (configured) {
    const normalized = configured.replace(/\/+$/, '');
    if (normalized.startsWith('http://') && normalized.includes('.vercel.app')) {
      return normalized.replace('http://', 'https://');
    }
    if (normalized.startsWith('https://')) {
      return normalized;
    }
    if (isRelease) {
      throw new Error('EXPO_PUBLIC_API_URL must use https:// in release builds.');
    }
    if (metroHost && (normalized.includes('localhost') || normalized.includes('127.0.0.1'))) {
      return `http://${metroHost}:5000/api`;
    }
    return normalized;
  }

  if (isRelease) {
    throw new Error('EXPO_PUBLIC_API_URL must be configured with https:// in release builds.');
  }

  if (metroHost) {
    return `http://${metroHost}:5000/api`;
  }
  return 'http://10.0.2.2:5000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();
export const ASSET_BASE_URL = API_BASE_URL.replace(/\/api$/, '');

export function resolveAssetUrl(rawPath?: string): string | null {
  if (!rawPath) return null;
  if (rawPath.startsWith('http://') || rawPath.startsWith('https://')) {
    try {
      const parsed = new URL(rawPath);
      const isRelease = typeof __DEV__ !== 'undefined' && !__DEV__;
      if (isRelease && parsed.protocol !== 'https:') {
        return null;
      }
      const assetOrigin = new URL(ASSET_BASE_URL).origin;
      if (parsed.origin === assetOrigin || parsed.hostname === 'images.unsplash.com') {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  }
  const normalized = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  return `${ASSET_BASE_URL}${normalized}`;
}

export function formatCurrency(value: number | null | undefined, compact = false): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'NDA Gated';
  }
  if (compact) {
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
    if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { ndaAccessToken?: string } = {}
): Promise<T> {
  const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('x-client-type', 'mobile');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.ndaAccessToken) {
    headers.set('x-nda-access-token', options.ndaAccessToken);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Request timed out after 12s. Verify your backend URL and network.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(payload.message || `API request failed (${response.status})`) as Error & {
      status?: number;
      data?: unknown;
    };
    err.status = response.status;
    err.data = payload;
    throw err;
  }

  return payload as T;
}

/**
 * Downloads Bearer-protected PDFKit documents cleanly using Expo SDK 58 File API
 * and opens the native preview/share sheet on Android and iOS.
 */
export async function downloadAndOpenPdf(apiPath: string, filename: string): Promise<void> {
  const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
  const normalizedPath = apiPath.startsWith('/api') ? apiPath : `/api${apiPath}`;
  const targetUrl = `${ASSET_BASE_URL}${normalizedPath}`;
  const targetFile = new File(Paths.cache, filename.replace(/[^a-zA-Z0-9._-]/g, '_'));

  const downloaded = await File.downloadFileAsync(targetUrl, targetFile, {
    idempotent: true,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(downloaded.uri, {
      mimeType: 'application/pdf',
      dialogTitle: filename,
      UTI: 'com.adobe.pdf',
    });
    return;
  }

  await downloaded.preview({ mimeType: 'application/pdf', title: filename });
}
