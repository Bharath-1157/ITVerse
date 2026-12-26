import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cCompileArguments, cppCompileArguments } from '../src/compiled-examples.mjs';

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
  sqlite: ['sqlite3', '--version'],
  typescript: ['tsc', '--version'],
};
const availability = new Map();

export function fixtureRuntimeAvailable(runtime) {
  if (!availability.has(runtime)) {
    const [command, ...args] = probes[runtime];
    availability.set(runtime, spawnSync(command, args, { timeout: 10_000 }).status === 0 &&
      (runtime !== 'postgres' || Boolean(postgres)));
  }
  return availability.get(runtime);
}

export function executeFixture([command, ...args], cwd, input) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', timeout: 90_000, input });
  if (result.error) throw result.error;
  return result;
}

function build(argv, cwd) {
  const result = executeFixture(argv, cwd);
  assert.equal(result.status, 0, argv[0] + ' failed:\n' + result.stdout + result.stderr);
  return result.stdout;
}

// Build using a fixed runtime adapter. The author-facing run instructions are never executed as shell text.
export function prepareFixture(example, cwd) {
  const file = example.filename;
  const name = file.replace(/\.[^.]+$/, '');
  switch (example.runtime) {
    case 'c':
      build(['cc', ...cCompileArguments(example, 'example')], cwd);
      return ['./example'];
    case 'cpp':
      build(['c++', ...cppCompileArguments(example, 'example')], cwd);
      return ['./example'];
    case 'go':
      build(['go', 'build', '-o', 'example', file], cwd);
      return ['./example'];
    case 'java':
      build(['javac', '--release', example.standard ?? '17', '-Xlint:all', '-Werror', file], cwd);
      return ['java', name];
    case 'python': return ['python3', '-B', file];
    case 'bash':
      build(['bash', '-n', file], cwd);
      return ['bash', file];
    case 'javascript': return [process.execPath, file];
    case 'typescript':
      if (example.emit) {
        build(['tsc', '--strict', '--target', 'ES2022', '--module', 'commonjs', '--outDir', 'compiled', file], cwd);
        return [process.execPath, 'compiled/' + name + '.js'];
      }
      build(['tsc', '--strict', '--noEmit', '--target', 'ES2022', file], cwd);
      return [process.execPath, file];
    case 'postgres': return ['psql', postgres, '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-f', file];
    case 'sqlite': return ['sqlite3', '-batch', '-bail', '-init', file, ':memory:', '.quit'];
    case 'rust': {
      const compiler = ['rustc', '--edition=' + (example.standard ?? '2021'), '-D', 'warnings', file];
      build([...compiler, '-o', 'example'], cwd);
      if (example.testCount) {
        build([...compiler, '--test', '-o', 'example-tests'], cwd);
        assert.match(build(['./example-tests'], cwd),
          new RegExp('test result: ok\\. ' + example.testCount + ' passed; 0 failed'));
      }
      return ['./example'];
    }
    default: throw new Error('Unsupported fixture language: ' + example.runtime);
  }
}
