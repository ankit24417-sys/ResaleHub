import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { restoreDatabaseBackup } from '../services/backupService.js';

function parseArgs(argv) {
  const args = { dryRun: true, snapshotId: undefined };
  for (const arg of argv) {
    if (arg === '--confirm') {
      args.dryRun = false;
    } else if (arg === '--dry-run') {
      args.dryRun = true;
    } else if (arg.startsWith('--id=')) {
      args.snapshotId = arg.slice(5).trim();
    }
  }
  return args;
}

async function main() {
  const { dryRun, snapshotId } = parseArgs(process.argv.slice(2));
  await connectDB();
  const result = await restoreDatabaseBackup({ snapshotId, dryRun });

  console.log('=======================================================');
  console.log(
    result.dryRun
      ? ` Backup checksum verification passed (DRY RUN): ${result.snapshotId}`
      : ` Database restored cleanly from snapshot: ${result.snapshotId}`
  );
  console.log(` Total verified documents: ${result.totalDocuments}`);
  for (const col of result.collections) {
    console.log(`   - ${col.name}: ${col.documents}`);
  }
  if (result.dryRun) {
    console.log(' Re-run with --confirm to apply this snapshot to the database.');
  }
  console.log('=======================================================');

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Database restore failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
