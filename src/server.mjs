import { chownSync, mkdirSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { createApp } from './app.mjs';
import { openStore } from './store.mjs';
import { createMentor } from './mentor.mjs';

const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT_ID);
const host = process.env.ITVERSE_HOST ?? (onRailway ? '0.0.0.0' : '127.0.0.1');
const port = Number(process.env.PORT ?? 3000);
const domain = process.env.RAILWAY_PUBLIC_DOMAIN;
const origin = process.env.ITVERSE_ORIGIN ?? (onRailway && domain ? 'https://' + domain : undefined);
const volume = process.env.RAILWAY_VOLUME_MOUNT_PATH;
if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be between 1 and 65535.');
if (!['127.0.0.1', '::1', 'localhost'].includes(host) && !origin) {
  throw new Error('Set ITVERSE_ORIGIN or provision a Railway public domain before starting.');
}
if (onRailway && (!volume || !isAbsolute(volume))) {
  throw new Error('Attach a Railway persistent volume before starting ITVerse.');
}

const filename = resolve(process.env.ITVERSE_DB_PATH ?? (onRailway ? resolve(volume, 'itverse/learning.sqlite') : 'data/itverse.sqlite'));
if (onRailway) {
  const location = relative(volume, dirname(filename));
  if (!location || location === '..' || location.startsWith('..' + sep) || isAbsolute(location)) {
    throw new Error('ITVerse needs a private data directory inside the Railway volume.');
  }
}
process.umask(0o077);
const dataDirectory = dirname(filename);
mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
if (onRailway && process.getuid?.() === 0) {
  // Railway mounts the volume as root. Give the app's Docker user its own directory.
  chownSync(dataDirectory, 1000, 1000);
  process.setgroups([]);
  process.setgid(1000);
  process.setuid(1000);
}
const store = openStore(filename);
const mentor = createMentor({
  origin: process.env.ITVERSE_MENTOR_ORIGIN,
  model: process.env.ITVERSE_MENTOR_MODEL,
});
const server = createApp({ store, origin, railwayIngress: onRailway, mentor });

server.listen(port, host, () => console.log('ITVerse listening at ' + (origin ?? 'http://localhost:' + port)));
function stop() {
  server.close(() => store.close());
}
process.once('SIGTERM', stop);
process.once('SIGINT', stop);
