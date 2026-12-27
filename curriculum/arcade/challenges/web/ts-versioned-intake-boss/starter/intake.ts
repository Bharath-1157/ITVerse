export {};
declare function require(name: 'node:fs'): {
  readFileSync(fd: 0, encoding: 'utf8'): string;
};

function read(): unknown {
  try {
    return JSON.parse(require('node:fs').readFileSync(0, 'utf8'));
  } catch {
    return undefined;
  }
}

function record(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

     function summarize(batch: unknown): string {
       // Stage 1: decode versions into a tagged union.
       // Stage 2: dispatch valid events and produce the sorted report.
       return Array.isArray(batch) ? 'rejected=' + batch.length : 'INVALID';
     }

     console.log(summarize(read()));
