import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tracks } from '../src/curriculum.mjs';

const requireAll = process.argv.includes('--require-all');
const postgres = process.env.ITVERSE_TEST_POSTGRES_URL;
const probes = {
  bash: ['bash', '--version'],
  c: ['cc', '--version'],
  cpp: ['c++', '--version'],
  go: ['go', 'version'],
  java: ['javac', '-version'],
  javascript: [process.execPath, '--version'],
  postgres: ['psql', '--version'],
  python: ['python3', '--version'],
  rust: ['rustc', '--version'],
  typescript: ['tsc', '--version'],
};

function run(command, cwd) {
  const result = spawnSync(command[0], command.slice(1), { cwd, encoding: 'utf8', timeout: 90_000 });
  assert.equal(result.status, 0, command[0] + ' failed: ' + (result.stderr || result.error));
  return result.stdout.trim().replaceAll('\r\n', '\n');
}

function buildAndExecute(example, directory) {
  const file = example.filename;
  const name = file.replace(/\.[^.]+$/, '');
  const strictFlags = ['-Wall', '-Wextra', '-Wconversion', '-Werror', '-pedantic'];
  switch (example.runtime) {
    case 'c':
      run(['cc', '-std=' + (example.standard ?? 'c17'), ...strictFlags, file, '-o', 'example'], directory);
      return run(['./example'], directory);
    case 'cpp':
      run(['c++', '-std=' + (example.standard ?? 'c++17'), ...strictFlags, '-pthread', file, '-o', 'example'], directory);
      return run(['./example'], directory);
    case 'java':
      run(['javac', '--release', '17', '-Xlint:all', '-Werror', file], directory);
      return run(['java', name], directory);
    case 'python': return run(['python3', '-B', file], directory);
    case 'bash':
      run(['bash', '-n', file], directory);
      return run(['bash', file], directory);
    case 'go': return run(['go', 'run', file], directory);
    case 'javascript': return run([process.execPath, file], directory);
    case 'typescript':
      run(['tsc', '--strict', '--noEmit', '--target', 'ES2022', file], directory);
      return run([process.execPath, file], directory);
    case 'postgres': return run(['psql', postgres, '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-f', file], directory);
    case 'rust': {
      const compiler = ['rustc', '--edition=' + (example.standard ?? '2021'), '-D', 'warnings', file];
      run([...compiler, '-o', 'example'], directory);
      if (example.testCount) {
        run([...compiler, '--test', '-o', 'example-tests'], directory);
        assert.match(run(['./example-tests'], directory), new RegExp('test result: ok\\. ' + example.testCount + ' passed; 0 failed'));
      }
      return run(['./example'], directory);
    }
    default: throw new Error('Unsupported example language: ' + example.runtime);
  }
}

const count = { passed: 0, skipped: 0 };
const availability = new Map();
for (const track of tracks) {
  for (const lesson of track.lessons) {
    for (const section of lesson.body) {
      const example = section.example;
      if (!example) continue;
      const label = lesson.id + '/' + example.filename;
      if (!availability.has(example.runtime)) {
        const [command, ...args] = probes[example.runtime];
        availability.set(example.runtime, spawnSync(command, args, { timeout: 10_000 }).status === 0 &&
          (example.runtime !== 'postgres' || Boolean(postgres)));
      }
      if (!availability.get(example.runtime)) {
        if (requireAll) throw new Error('Runtime or local test service unavailable for ' + label);
        console.log('SKIP ' + label);
        count.skipped++;
        continue;
      }
      const directory = mkdtempSync(join(tmpdir(), 'itverse-lesson-'));
      try {
        writeFileSync(join(directory, example.filename), section.code + '\n');
        let actual;
        try {
          actual = buildAndExecute(example, directory);
        } catch (error) {
          throw new Error(label + ': ' + error.message, { cause: error });
        }
        assert.equal(actual, example.expected.trim().replaceAll('\r\n', '\n'), label);
        console.log('PASS ' + label);
        count.passed++;
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    }
  }
}
assert.ok(count.passed > 0, 'No lesson examples ran');
console.log(count.passed + ' passed, ' + count.skipped + ' skipped');
