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

     type IntakeEvent =
       | { kind: 'opened'; project: string; count: number }
       | { kind: 'closed'; project: string; count: number };

     function decode(value: unknown): IntakeEvent | undefined {
       if (!record(value) || (value.kind !== 'opened' && value.kind !== 'closed')) return;
       const payload = value.version === 1 ? value : value.version === 2 ? value.data : null;
       if (!record(payload) || typeof payload.project !== 'string' || !/^[A-Za-z0-9_-]+$/.test(payload.project) ||
           typeof payload.count !== 'number' || !Number.isInteger(payload.count) || payload.count < 1 || payload.count > 100) return;
       return { kind: value.kind, project: payload.project, count: payload.count };
     }

     function unreachable(event: never): never {
       throw new Error('Unexpected event: ' + String(event));
     }

     function summarize(batch: unknown): string {
       if (!Array.isArray(batch)) return 'INVALID';
       const counters = new Map<string, { opened: number; closed: number }>();
       let rejected = 0;
       for (const entry of batch as unknown[]) {
         const event = decode(entry);
         if (!event) {
           rejected++;
           continue;
         }
         const count = counters.get(event.project) ?? { opened: 0, closed: 0 };
         switch (event.kind) {
           case 'opened': count.opened += event.count; break;
           case 'closed': count.closed += event.count; break;
           default: unreachable(event);
         }
         counters.set(event.project, count);
       }
       const lines = [...counters.keys()].sort().map(project => {
         const count = counters.get(project);
         if (!count) throw new Error('Missing counter');
         return project + ' opened=' + count.opened + ' closed=' + count.closed;
       });
  return [...lines, 'rejected=' + rejected].join('\n');
     }

     console.log(summarize(read()));
