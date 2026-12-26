import { chmodSync, linkSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { backup, DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

export async function createBackup(source, destination) {
  const target = resolve(destination);
  const staging = mkdtempSync(join(dirname(target), '.itverse-backup-'));
  const snapshot = join(staging, 'snapshot.sqlite');
  let opened;
  try {
    opened = new DatabaseSync(resolve(source), { readOnly: true });
    opened.exec('PRAGMA busy_timeout = 5000');
    await backup(opened, snapshot);
    chmodSync(snapshot, 0o600);
    const copied = new DatabaseSync(snapshot, { readOnly: true });
    try {
      const checks = copied.prepare('PRAGMA integrity_check').all();
      if (checks.length !== 1 || checks[0].integrity_check !== 'ok') {
        throw new Error('SQLite integrity check failed for the snapshot');
      }
    } finally {
      copied.close();
    }
    // Publish on the destination filesystem without replacing an existing snapshot.
    linkSync(snapshot, target);
  } finally {
    opened?.close();
    rmSync(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [, , source, destination] = process.argv;
  if (!source || !destination || process.argv.length !== 4) {
    console.error('Usage: node scripts/backup-sqlite.mjs SOURCE.sqlite NEW_BACKUP.sqlite');
    process.exitCode = 2;
  } else {
    try {
      await createBackup(source, destination);
      console.log('Private SQLite snapshot written and verified.');
    } catch (error) {
      console.error('Backup failed:', error.code ?? error.message);
      process.exitCode = 1;
    }
  }
}
