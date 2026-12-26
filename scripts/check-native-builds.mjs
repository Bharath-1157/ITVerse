import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getLesson } from '../src/curriculum.mjs';
import { executeFixture } from './fixture-runtime.mjs';

const workspace = mkdtempSync(join(tmpdir(), 'itverse-native-builds-'));

function sources(lessonId) {
  const directory = join(workspace, lessonId);
  mkdirSync(directory);
  for (const section of getLesson(lessonId).body) {
    const filename = section.filename ?? section.example?.filename;
    if (filename) writeFileSync(join(directory, filename), section.code + '\n');
  }
  return directory;
}

function run(directory, ...program) {
  const result = executeFixture(program, directory);
  assert.equal(result.status, 0, program.join(' ') + '\n' + result.stderr + result.stdout);
  return result.stdout.trim();
}

try {
  const build = sources('c-build-graphs-and-libraries');
  run(build, 'make', '-f', 'build.mk');
  assert.equal(run(build, './stamp'), 'stage');
  assert.match(run(build, 'ar', 't', 'libstamp.a'), /build_stamp\.o/);
  const rebuild = run(build, 'make', '-f', 'build.mk', '-n', '-W', 'build_stamp.h');
  assert.match(rebuild, /-c stamp_main\.c/);
  assert.match(rebuild, /-c build_stamp\.c/);

  for (const [name, shared] of [['static', 'OFF'], ['shared', 'ON']]) {
    run(build, 'cmake', '-S', '.', '-B', name, '-DBUILD_SHARED_LIBS=' + shared);
    run(build, 'cmake', '--build', name);
    assert.equal(run(build, './' + name + '/stamp'), 'stage');
  }
  console.log('PASS C source bundle, Make rebuild, static archive and shared library');

  const adapters = sources('c-platform-adapters');
  for (const [name, force] of [['probe', 'OFF'], ['portable', 'ON']]) {
    run(adapters, 'cmake', '-S', '.', '-B', name, '-DITVERSE_FORCE_PORTABLE=' + force);
    run(adapters, 'cmake', '--build', name);
    assert.equal(run(adapters, './' + name + '/platform_choice'), 'zero=0 early=2 capped=3');
  }
  console.log('PASS C compile/link probe and ISO fallback');

  const cpp = sources('cpp-project-linkage-and-cmake');
  run(cpp, 'cmake', '-S', '.', '-B', 'build');
  run(cpp, 'cmake', '--build', 'build');
  run(cpp, 'ctest', '--test-dir', 'build', '--output-on-failure');
  assert.equal(run(cpp, './build/cpp_progress'), 'weighted batches: 6\none inline object: true');
  console.log('PASS C++ source bundle and CTest');

  const goModule = sources('go-modules-build-and-release');
  mkdirSync(join(goModule, 'queue'));
  mkdirSync(join(goModule, 'cmd', 'queue'), { recursive: true });
  for (const file of ['remaining.go', 'remaining_test.go']) {
    renameSync(join(goModule, file), join(goModule, 'queue', file));
  }
  renameSync(join(goModule, 'main.go'), join(goModule, 'cmd', 'queue', 'main.go'));
  run(goModule, 'go', 'mod', 'init', 'example.com/itverse/goqueue');
  run(goModule, 'go', 'mod', 'edit', '-go=1.22');
  run(goModule, 'go', 'fmt', './...');
  run(goModule, 'go', 'vet', './...');
  run(goModule, 'go', 'test', './...');
  run(goModule, 'go', 'build', '-o', 'queue-report', './cmd/queue');
  assert.equal(run(goModule, './queue-report'), 'remaining: 3\nremaining: 0\nclosed exceeds open');
  assert.match(run(goModule, 'go', 'version', '-m', './queue-report'), /example\.com\/itverse\/goqueue/);
  console.log('PASS Go module, package tests and command artifact');

  const goWorkers = sources('go-mutexes-joins-and-race-checking');
  assert.equal(run(goWorkers, 'go', 'run', '-race', 'joined_totals.go'), 'count=6 sum=21');
  console.log('PASS Go race detector with synchronized workers');

  const goProfiles = sources('go-gc-profiles-and-runtime-metrics');
  run(goProfiles, 'go', 'mod', 'init', 'example.com/itverse/allocation');
  run(goProfiles, 'go', 'mod', 'edit', '-go=1.22');
  const results = run(goProfiles, 'go', 'test', 'allocation_test.go', '-bench', 'Benchmark(Grown|Reserved)$',
    '-benchmem', '-benchtime', '10x', '-memprofile', 'mem.out');
  assert.match(results, /BenchmarkGrown[\s\S]*BenchmarkReserved/);
  assert.match(run(goProfiles, 'go', 'tool', 'pprof', '-alloc_space', '-top', 'mem.out'), /Type: alloc_space/);
  console.log('PASS Go output equivalence, allocation benchmarks and readable heap profile');
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
