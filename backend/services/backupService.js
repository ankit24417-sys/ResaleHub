import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BACKUP_COLLECTIONS = [
  'users',
  'listings',
  'ndaagreements',
  'offers',
  'transferapplications',
  'inquiries',
  'auditlogs',
  'feedbacks',
  'systemerrors',
  'dailyreports',
  'analyticsevents',
  'ratelimitbuckets',
];

const SNAPSHOT_ID_RE = /^snapshot-[a-zA-Z0-9_-]{8,64}$/;

export function getBackupRootDir() {
  if (process.env.BACKUP_DIR?.trim()) {
    return path.resolve(process.env.BACKUP_DIR.trim());
  }
  if (process.env.VERCEL) {
    return '/tmp/resalehub-backups';
  }
  return path.resolve(__dirname, '../backups');
}

function getEjson() {
  const ejson = mongoose.mongo?.BSON?.EJSON;
  if (!ejson?.stringify || !ejson?.parse) {
    throw new Error('Mongoose BSON EJSON utilities are unavailable.');
  }
  return ejson;
}

function sha256Buffer(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

async function resolveSafeSnapshotDir(snapshotId) {
  const backupRoot = getBackupRootDir();
  await fs.mkdir(backupRoot, { recursive: true });
  const realRoot = await fs.realpath(backupRoot);

  if (!SNAPSHOT_ID_RE.test(String(snapshotId || ''))) {
    throw new Error('Invalid backup snapshot identifier.');
  }

  const candidate = path.resolve(realRoot, snapshotId);
  if (!candidate.startsWith(realRoot + path.sep)) {
    throw new Error('Backup snapshot path rejected.');
  }
  return candidate;
}

/**
 * Inspects live MongoDB collection stats plus previously recorded local snapshots.
 */
export async function getDatabaseBackupOverview() {
  const db = mongoose.connection.db;
  if (!db || mongoose.connection.readyState !== 1) {
    throw new Error('Database connection is not active.');
  }

  const existingCols = await db.listCollections({}, { nameOnly: true }).toArray();
  const existingNames = new Set(existingCols.map((c) => c.name));

  const collectionStats = await Promise.all(
    BACKUP_COLLECTIONS.map(async (name) => {
      if (!existingNames.has(name)) {
        return { name, documents: 0 };
      }
      const count = await db.collection(name).estimatedDocumentCount();
      return { name, documents: count };
    })
  );

  const backups = await listDatabaseBackups();

  return {
    databaseName: db.databaseName,
    storageMode: process.env.VERCEL ? 'ephemeral-tmp' : 'local-archive',
    backupRoot: getBackupRootDir(),
    retentionDays: Math.max(1, Number(process.env.BACKUP_RETENTION_DAYS || 14)),
    totalDocuments: collectionStats.reduce((sum, c) => sum + c.documents, 0),
    collections: collectionStats,
    backups,
  };
}

/**
 * Lists valid snapshot manifests stored on disk, newest first.
 */
export async function listDatabaseBackups() {
  const root = getBackupRootDir();
  try {
    const entries = await fs.readdir(root, { withFileTypes: true });
    const dirs = entries
      .filter((d) => d.isDirectory() && SNAPSHOT_ID_RE.test(d.name))
      .map((d) => d.name)
      .sort()
      .reverse();

    const manifests = [];
    for (const dirName of dirs.slice(0, 30)) {
      const manifestPath = path.join(root, dirName, 'manifest.json');
      try {
        const raw = await fs.readFile(manifestPath, 'utf8');
        const parsed = JSON.parse(raw);
        manifests.push(parsed);
      } catch {
        // Ignore incomplete snapshot folders
      }
    }
    return manifests;
  } catch {
    return [];
  }
}

/**
 * Exports all MongoDB collections as compressed EJSON archives with SHA-256 verification.
 */
export async function createDatabaseBackup({
  trigger = 'manual',
  retentionDays = Number(process.env.BACKUP_RETENTION_DAYS || 14),
} = {}) {
  const db = mongoose.connection.db;
  if (!db || mongoose.connection.readyState !== 1) {
    throw new Error('Database connection is not active.');
  }

  const ejson = getEjson();
  const root = getBackupRootDir();
  await fs.mkdir(root, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const suffix = crypto.randomBytes(3).toString('hex');
  const snapshotId = `snapshot-${stamp}-${suffix}`;
  const snapshotDir = await resolveSafeSnapshotDir(snapshotId);
  await fs.mkdir(snapshotDir, { recursive: true });

  const existingCols = await db.listCollections({}, { nameOnly: true }).toArray();
  const existingNames = new Set(existingCols.map((c) => c.name));

  const collectionsMeta = [];
  let totalDocuments = 0;
  let totalBytes = 0;

  for (const name of BACKUP_COLLECTIONS) {
    const docs = existingNames.has(name)
      ? await db.collection(name).find({}).toArray()
      : [];

    const serialized = ejson.stringify(docs, { relaxed: false });
    const compressed = zlib.gzipSync(Buffer.from(serialized, 'utf8'));
    const fileName = `${name}.ejson.gz`;
    await fs.writeFile(path.join(snapshotDir, fileName), compressed);

    const sha256 = sha256Buffer(compressed);
    collectionsMeta.push({
      name,
      fileName,
      documents: docs.length,
      byteSize: compressed.length,
      sha256,
    });
    totalDocuments += docs.length;
    totalBytes += compressed.length;
  }

  const manifest = {
    id: snapshotId,
    databaseName: db.databaseName,
    trigger,
    createdAt: new Date().toISOString(),
    format: 'ejson-gzip-v1',
    totalDocuments,
    totalBytes,
    collections: collectionsMeta,
  };

  await fs.writeFile(
    path.join(snapshotDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  // Prune expired archives beyond retention window while keeping the newest snapshot
  const safeRetentionDays = Math.max(1, Number(retentionDays) || 14);
  const cutoffMs = Date.now() - safeRetentionDays * 24 * 60 * 60 * 1000;
  const allBackups = await listDatabaseBackups();
  for (let i = 1; i < allBackups.length; i += 1) {
    const item = allBackups[i];
    const createdMs = new Date(item.createdAt).getTime();
    if (Number.isFinite(createdMs) && createdMs < cutoffMs && SNAPSHOT_ID_RE.test(item.id)) {
      const target = await resolveSafeSnapshotDir(item.id).catch(() => null);
      if (target) {
        await fs.rm(target, { recursive: true, force: true }).catch(() => {});
      }
    }
  }

  return manifest;
}

/**
 * Verifies every gzipped EJSON file against SHA-256 hashes in manifest.json.
 */
export async function verifyDatabaseBackup(snapshotId) {
  const snapshotDir = await resolveSafeSnapshotDir(snapshotId);
  const manifestPath = path.join(snapshotDir, 'manifest.json');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const ejson = getEjson();

  const parsedCollections = [];
  for (const col of manifest.collections || []) {
    if (!BACKUP_COLLECTIONS.includes(col.name)) {
      throw new Error(`Unexpected collection in manifest: ${col.name}`);
    }
    const filePath = path.join(snapshotDir, col.fileName);
    const compressed = await fs.readFile(filePath);
    const actualHash = sha256Buffer(compressed);
    if (actualHash !== col.sha256) {
      throw new Error(`Checksum mismatch for ${col.fileName}`);
    }
    const jsonText = zlib.gunzipSync(compressed).toString('utf8');
    const docs = ejson.parse(jsonText);
    if (!Array.isArray(docs) || docs.length !== col.documents) {
      throw new Error(`Document count mismatch for ${col.name}`);
    }
    parsedCollections.push({ name: col.name, docs });
  }

  return { manifest, parsedCollections };
}

/**
 * Verifies and optionally restores collections from a recorded backup snapshot.
 */
export async function restoreDatabaseBackup({ snapshotId, dryRun = true } = {}) {
  const db = mongoose.connection.db;
  if (!db || mongoose.connection.readyState !== 1) {
    throw new Error('Database connection is not active.');
  }

  let targetId = snapshotId;
  if (!targetId) {
    const existing = await listDatabaseBackups();
    if (existing.length === 0) {
      throw new Error('No database backup snapshots found.');
    }
    targetId = existing[0].id;
  }

  const { manifest, parsedCollections } = await verifyDatabaseBackup(targetId);

  if (dryRun) {
    return {
      dryRun: true,
      snapshotId: manifest.id,
      verifiedAt: new Date().toISOString(),
      collections: parsedCollections.map((c) => ({ name: c.name, documents: c.docs.length })),
      totalDocuments: manifest.totalDocuments,
    };
  }

  const restored = [];
  for (const { name, docs } of parsedCollections) {
    const collection = db.collection(name);
    await collection.deleteMany({});
    if (docs.length > 0) {
      await collection.insertMany(docs, { ordered: false });
    }
    restored.push({ name, documents: docs.length });
  }

  return {
    dryRun: false,
    snapshotId: manifest.id,
    restoredAt: new Date().toISOString(),
    collections: restored,
    totalDocuments: manifest.totalDocuments,
  };
}
