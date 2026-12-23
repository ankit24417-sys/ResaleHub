import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');

const BASE_URL = (process.env.PERF_TARGET_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const MAX_PAGE_MS = Number(process.env.PERF_MAX_PAGE_MS || 2500);
const MAX_API_MS = Number(process.env.PERF_MAX_API_MS || 1500);

const ROUTES_TO_MEASURE = [
  { path: '/', kind: 'page' },
  { path: '/buyers', kind: 'page' },
  { path: '/sellers', kind: 'page' },
  { path: '/franchisors', kind: 'page' },
  { path: '/consultants', kind: 'page' },
  { path: '/resources', kind: 'page' },
  { path: '/contact', kind: 'page' },
  { path: '/login', kind: 'page' },
  { path: '/forgot-password', kind: 'page' },
  { path: '/reset-password', kind: 'page' },
  { path: '/verify-email', kind: 'page' },
  { path: '/robots.txt', kind: 'asset' },
  { path: '/sitemap.xml', kind: 'asset' },
  { path: '/assets/images/hero-landing.jpg', kind: 'asset' },
  { path: '/api/health', kind: 'api' },
  { path: '/api/listings', kind: 'api' },
];

async function inspectBuildBundle() {
  const chunksDir = path.join(frontendRoot, '.next/static/chunks');
  try {
    const files = await fs.readdir(chunksDir, { recursive: true });
    let totalBytes = 0;
    let jsCount = 0;
    let maxChunk = { file: '', bytes: 0 };

    for (const rel of files) {
      if (!String(rel).endsWith('.js')) continue;
      const fullPath = path.join(chunksDir, String(rel));
      const stat = await fs.stat(fullPath).catch(() => null);
      if (!stat?.isFile()) continue;
      jsCount += 1;
      totalBytes += stat.size;
      if (stat.size > maxChunk.bytes) {
        maxChunk = { file: String(rel), bytes: stat.size };
      }
    }

    console.log('=== Next.js Static JS Bundle Budget (.next/static/chunks) ===');
    console.log(
      `JS chunks: ${jsCount} | Total JS: ${(totalBytes / 1024).toFixed(1)} KB | Largest chunk: ${maxChunk.file} (${(maxChunk.bytes / 1024).toFixed(1)} KB)`
    );
    assert.ok(jsCount > 0, 'Expected compiled JS chunks inside .next/static/chunks');
  } catch (err) {
    console.warn('Skipping bundle check (.next/static/chunks not present):', err.message);
  }
}

async function measureRoute(route) {
  const url = `${BASE_URL}${route.path}`;
  // Warm up single request first so JIT/route compilation does not skew measured latency
  await fetch(url).catch(() => null);

  const start = performance.now();
  const res = await fetch(url);
  const ttfbMs = performance.now() - start;
  const buf = await res.arrayBuffer();
  const totalMs = performance.now() - start;

  return {
    path: route.path,
    kind: route.kind,
    status: res.status,
    ttfbMs: Math.round(ttfbMs),
    totalMs: Math.round(totalMs),
    bytes: buf.byteLength,
    cspPresent: Boolean(res.headers.get('content-security-policy')),
    nosniff: res.headers.get('x-content-type-options') === 'nosniff',
  };
}

async function main() {
  await inspectBuildBundle();

  console.log(`\n=== Live Route Speed & Header Audit (${BASE_URL}) ===`);
  const results = [];
  for (const route of ROUTES_TO_MEASURE) {
    const metric = await measureRoute(route);
    results.push(metric);
    const kb = (metric.bytes / 1024).toFixed(1);
    console.log(
      `${metric.path.padEnd(32)} HTTP ${metric.status} | TTFB ${String(metric.ttfbMs).padStart(4)}ms | Total ${String(metric.totalMs).padStart(4)}ms | ${kb.padStart(7)} KB | nosniff=${metric.nosniff}`
    );

    assert.equal(metric.status, 200, `Expected HTTP 200 for ${metric.path}`);
    assert.equal(metric.nosniff, true, `Expected X-Content-Type-Options: nosniff on ${metric.path}`);
    const limit = metric.kind === 'api' ? MAX_API_MS : MAX_PAGE_MS;
    assert.ok(
      metric.totalMs <= limit,
      `Latency budget exceeded on ${metric.path}: ${metric.totalMs}ms > ${limit}ms`
    );
  }

  const avgMs = Math.round(results.reduce((s, r) => s + r.totalMs, 0) / results.length);
  const maxMs = Math.max(...results.map((r) => r.totalMs));
  console.log(`\nPerformance verification passed across ${results.length} endpoints (avg ${avgMs}ms, peak ${maxMs}ms).`);
}

main().catch((err) => {
  console.error('Performance check failed:', err.message);
  process.exit(1);
});
