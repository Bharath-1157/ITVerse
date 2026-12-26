import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const entries = JSON.parse(readFileSync(new URL('../curriculum/diagrams/captures.json', import.meta.url), 'utf8'));
const labRoot = new URL('../networking-labs/', import.meta.url);
const ids = new Set();
export const captureLibrary = Object.freeze(entries.map(entry => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id) || ids.has(entry.id) ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*\.pcap(?:ng)?$/.test(entry.file) ||
      !Array.isArray(entry.cases) || !entry.cases.length) {
    throw new Error('Invalid capture registry entry: ' + entry.id);
  }
  ids.add(entry.id);
  const file = new URL(entry.file, labRoot);
  const content = readFileSync(file);
  const sha256 = createHash('sha256').update(content).digest('hex');
  if (entry.sha256 !== sha256) throw new Error('Capture checksum mismatch: ' + entry.id);
  const filename = entry.file.split('/').at(-1);
  const type = filename.endsWith('.pcapng') ? 'application/octet-stream' : 'application/vnd.tcpdump.pcap';
  return Object.freeze({ ...entry, file, filename, type, sha256 });
}));
