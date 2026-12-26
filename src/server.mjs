import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createApp } from './app.mjs';
import { openStore } from './store.mjs';

const host = process.env.ITVERSE_HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);
const origin = process.env.ITVERSE_ORIGIN;
if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be between 1 and 65535.');
if (!['127.0.0.1', '::1', 'localhost'].includes(host) && !origin) {
  throw new Error('ITVERSE_ORIGIN is required when binding outside loopback.');
}
const filename = resolve(process.env.ITVERSE_DB_PATH ?? 'data/itverse.sqlite');
mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
const store = openStore(filename);
const server = createApp({ store, origin });

server.listen(port, host, () => console.log('ITVerse listening at ' + (origin ?? 'http://localhost:' + port)));
function stop() {
  server.close(() => store.close());
}
process.once('SIGTERM', stop);
process.once('SIGINT', stop);
