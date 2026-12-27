import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gradeMerge, inspectMerge } from '../public/practice-lab.engine.js';
import { mergeLab } from '../src/practice-lab.mjs';
import { practiceLabPage } from '../src/practice-lab-view.mjs';

const correct = { guard: 'both', order: 'earliest', tie: 'a', tail: 'append' };

test('each incorrect merge rule is detected with an observable failure', () => {
  const proof = gradeMerge(mergeLab.cases, correct);
  assert.equal(proof.passed, 6);
  assert.equal(proof.demonstrated, true);

  const corrections = [
    [{ guard: 'either' }, 'left-only', 'bounds', /B is exhausted/],
    [{ order: 'latest' }, 'alternating', 'order', /appears before an earlier timestamp/],
    [{ tie: 'b' }, 'equal-times', 'ties', /gives A priority/],
    [{ tail: 'discard' }, 'long-remainder', 'complete', /Missing B1@2, B2@4, B3@6/],
  ];
  for (const [wrong, id, evidence, clue] of corrections) {
    const result = gradeMerge(mergeLab.cases, { ...correct, ...wrong });
    const failed = result.cases.find(item => item.id === id);
    assert.equal(result.demonstrated, false, id);
    assert.equal(failed.passed, false, id);
    assert.equal(failed.evidence[evidence], false, id);
    assert.ok(failed.issues.some(issue => clue.test(issue)), id);
  }
  assert.throws(() => inspectMerge({ left: [2, 1], right: [] }, correct), /ordered streams/u);
  assert.throws(() => inspectMerge({ left: [], right: [] }, { ...correct, guard: 'custom code' }), /supported controls/u);
});

function orderedCombinations(minimum, limit) {
  const result = [[]];
  if (!limit) return result;
  for (let value = minimum; value <= 2; value++) {
    for (const rest of orderedCombinations(value, limit - 1)) result.push([value, ...rest]);
  }
  return result;
}

test('the merge matches independent stable ordering for every short ordered input', () => {
  const streams = orderedCombinations(-2, 3);
  for (const left of streams) {
    for (const right of streams) {
      const observed = inspectMerge({ left, right }, correct);
      const readings = [...left.map((time, offset) => [time, 'A', offset]),
        ...right.map((time, offset) => [time, 'B', offset])];
      readings.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]) || a[2] - b[2]);
      assert.deepEqual(observed.output.map(entry => entry.token),
        readings.map(([time, stream, offset]) => stream + offset + '@' + time));
      assert.equal(observed.frames.at(-1).i, left.length);
      assert.equal(observed.frames.at(-1).j, right.length);
    }
  }
});

test('C17 and Python references produce the same result for all six lab cases', t => {
  const cc = spawnSync('cc', ['--version']);
  const python = spawnSync('python3', ['--version']);
  if (cc.error?.code === 'ENOENT' || python.error?.code === 'ENOENT') {
    t.skip('A C compiler and Python 3 are required for fixture execution.');
    return;
  }
  const workspace = mkdtempSync(join(tmpdir(), 'itverse-merge-'));
  t.after(() => rmSync(workspace, { recursive: true, force: true }));
  const directory = new URL('../curriculum/practice-lab/', import.meta.url);
  const executable = join(workspace, 'merge');
  const compile = spawnSync('cc', [
    '-std=c17', '-Wall', '-Wextra', '-Werror', '-pedantic', fileURLToPath(new URL('merge.c', directory)), '-o', executable,
  ], { encoding: 'utf8', timeout: 10000 });
  assert.equal(compile.status, 0, compile.stderr);
  const runs = [
    [executable],
    ['python3', '-B', fileURLToPath(new URL('merge.py', directory))],
  ];
  for (const [command, ...prefix] of runs) {
    for (const item of mergeLab.cases) {
      const result = spawnSync(command, [...prefix, item.left.join(','), item.right.join(',')], {
        encoding: 'utf8', timeout: 10000,
      });
      assert.equal(result.status, 0, item.id + ' · ' + result.stderr);
      assert.equal(result.stdout, item.expected.join(' ') + '\n', item.id);
    }
    for (const invalid of ['3,2', '8,', '1,x', '51', ' 1', '99999999999999999999999999']) {
      const result = spawnSync(command, [...prefix, invalid, ''], { encoding: 'utf8', timeout: 10000 });
      assert.ok(Number.isInteger(result.status) && result.status !== 0, invalid);
      assert.match(result.stderr, /Expected two ordered comma-separated streams/);
    }
  }
});

test('the server-rendered lab includes code, a printable rubric and the no-script fixtures', () => {
  const markup = practiceLabPage(new URLSearchParams('case=equal-times'));
  assert.match(markup, /data-merge-initial-case="equal-times"/);
  assert.match(markup, /<h2 id="merge-rubric">Assessment rubric<\/h2>/);
  assert.match(markup, /<summary>Equal times<\/summary>/);
  assert.match(markup, /<noscript>/);
  assert.match(markup, /C17 reference/);
  assert.match(markup, /Python 3 reference/);
});
