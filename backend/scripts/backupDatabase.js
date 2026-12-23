import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { createDatabaseBackup } from '../services/backupService.js';

async function main() {
  await connectDB();
  const manifest = await createDatabaseBackup({ trigger: 'cli' });

  console.log('=======================================================');
  console.log(` Database backup complete: ${manifest.id}`);
  console.log(` Database: ${manifest.databaseName}`);
  console.log(` Documents archived: ${manifest.totalDocuments}`);
  console.log(` Archive size: ${(manifest.totalBytes / 1024).toFixed(1)} KB`);
  console.log('=======================================================');

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Database backup failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
