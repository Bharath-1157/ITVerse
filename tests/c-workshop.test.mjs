import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { cWorkshopLabs, getCWorkshopLab } from '../src/c-workshop.mjs';
import { cWorkshopPage } from '../src/c-workshop-view.mjs';

function scratch(t, id) {
  const dir = mkdtempSync(join(tmpdir(), 'itverse-c-workshop-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const { name, code } of getCWorkshopLab(id).files) writeFileSync(join(dir, name), code + '\n');
  return dir;
}

function run(dir, command, args, expectedStatus = 0) {
  const result = spawnSync(command, args, { cwd: dir, encoding: 'utf8', timeout: 10_000 });
  assert.ifError(result.error);
  assert.equal(result.status, expectedStatus, result.stderr);
  return result;
}

const hasClang = spawnSync('clang', ['--version']).status === 0;
const hasPython = spawnSync('python3', ['--version']).status === 0;
const strictC = ['-std=c17', '-Wall', '-Wextra', '-Wconversion', '-Werror', '-pedantic'];

test('the selected C Workshop lab publishes all scenario steps as ordinary HTML', () => {
  assert.deepEqual(cWorkshopLabs.map(lab => lab.id), ['build', 'memory', 'search']);
  const html = cWorkshopPage(new URLSearchParams('lab=memory&scenario=outside'));
  assert.match(html, /Return before the attempted access/);
  assert.match(html, /cells=4 7 9/);
  assert.equal((html.match(/\bdata-cw-step\b/g) ?? []).length, 6);
  assert.match(html, /<mark class="cw-line">/);
  assert.match(html, /Previous step/u);
  assert.match(html, /href="\/lessons\/c-pointer-lifetimes"/);
  assert.doesNotMatch(html, /cells=4 12 9/);
});

test('the build trace preprocesses, assembles, links, and reproduces the omitted object error',
  { skip: !hasClang }, t => {
    const dir = scratch(t, 'build');
    run(dir, 'clang', ['-std=c17', '-E', '-P', 'demo.c', '-o', 'demo.i']);
    assert.match(readFileSync(join(dir, 'demo.i'), 'utf8'), /adjust\(7\)/);
    run(dir, 'clang', ['-std=c17', '-O0', '-S', 'demo.i', '-o', 'demo.s']);
    assert.match(readFileSync(join(dir, 'demo.s'), 'utf8'), /\badjust\b|_adjust/);
    run(dir, 'clang', ['-std=c17', '-c', 'demo.s', '-o', 'demo.o']);
    run(dir, 'clang', [...strictC, '-c', 'reading.c', '-o', 'reading.o']);
    run(dir, 'clang', ['demo.o', 'reading.o', '-o', 'reading-demo']);
    assert.equal(run(dir, './reading-demo', []).stdout, 'reading=9\n');
    const missing = run(dir, 'clang', ['demo.o', '-o', 'reading-missing'], 1);
    assert.match(missing.stderr, /adjust/);
  });

test('the memory trace mutates one allowed index and rejects one-past without reading it',
  { skip: !hasClang }, t => {
    const dir = scratch(t, 'memory');
    run(dir, 'clang', [...strictC, 'memory.c', '-o', 'memory-demo']);
    assert.equal(run(dir, './memory-demo', []).stdout, 'index=1 changed=yes\ncells=4 12 9\n');
    assert.equal(run(dir, './memory-demo', ['outside']).stdout, 'index=3 changed=no\ncells=4 7 9\n');
  });

test('the C and Python lower-bound exercises agree on duplicates and an insertion after the last element',
  { skip: !hasClang || !hasPython }, t => {
    const dir = scratch(t, 'search');
    run(dir, 'clang', [...strictC, 'lower-bound.c', '-o', 'search-demo']);
    for (const [args, expected] of [[[], 'key=5 boundary=1 found=yes\n'],
      [['high'], 'key=18 boundary=6 found=no\n']]) {
      assert.equal(run(dir, './search-demo', args).stdout, expected);
      assert.equal(run(dir, 'python3', ['-B', 'lower_bound.py', ...args]).stdout, expected);
    }
  });
