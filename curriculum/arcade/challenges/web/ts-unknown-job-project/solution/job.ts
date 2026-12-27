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

     type Job =
       | { status: 'queued'; id: string }
       | { status: 'running'; id: string; progress: number }
       | { status: 'failed'; id: string; reason: string };

     function decode(input: unknown): Job | undefined {
       if (!record(input) || typeof input.id !== 'string' || !input.id.trim()) return;
       const id = input.id;
       if (input.status === 'queued') return { status: 'queued', id };
       if (input.status === 'running' && typeof input.progress === 'number' &&
           Number.isInteger(input.progress) && input.progress >= 0 && input.progress <= 100) {
         return { status: 'running', id, progress: input.progress };
       }
       if (input.status === 'failed' && typeof input.reason === 'string' && input.reason.trim()) {
         return { status: 'failed', id, reason: input.reason };
       }
     }

     function report(job: Job | undefined): string {
       switch (job?.status) {
         case 'queued': return 'QUEUED ' + job.id;
         case 'running': return 'RUNNING ' + job.id + ' ' + job.progress;
         case 'failed': return 'FAILED ' + job.id + ' ' + job.reason;
         default: return 'INVALID';
       }
     }

     console.log(report(decode(read())));
