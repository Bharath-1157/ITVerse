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

     function report(input: unknown): string {
       // Build a validated discriminated union, then render it.
       return record(input) ? 'TODO' : 'INVALID';
     }

     console.log(report(read()));
