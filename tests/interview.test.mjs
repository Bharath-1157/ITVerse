import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { interviewHref, interviewQuestions, interviewRoles, interviewView } from '../src/interview.mjs';
import { interviewPage } from '../src/interview-views.mjs';

test('interview filters combine role, difficulty, time, and question type', () => {
  for (const role of Object.keys(interviewRoles)) {
    assert.ok(interviewQuestions.filter(question => question.role === role).length >= 4);
  }

  const params = new URLSearchParams({ role: 'networking', level: 'intermediate', time: '5', type: 'prediction', q: 'TCP' });
  const filtered = interviewView(params);
  assert.deepEqual(filtered.questions.map(question => question.id), ['tcp-sequence-after-data']);
  assert.equal(interviewView(new URLSearchParams({ role: 'systems', q: 'DNS' })).questions.length, 0);

  const page = interviewPage(params);
  assert.match(page, /Predict the acknowledgment after five TCP bytes/);
  assert.doesNotMatch(page, /data-interview-question="ipv4-next-hop-macs"/);
  assert.match(page, /role="status"/);
  assert.match(page, /value="5" selected/);
});

test('stable focused question links render static interview content and optional tools', () => {
  const question = interviewQuestions.find(question => question.id === 'c-first-reading-over-limit');
  assert.equal(interviewHref(question.id), '/interview?question=c-first-reading-over-limit#c-first-reading-over-limit');
  const page = interviewPage(new URLSearchParams({ question: question.id }));

  assert.match(page, /<h1>Interview Prep<\/h1>/);
  assert.match(page, /data-interview-timer="8" hidden/);
  assert.match(page, /href="\/lessons\/c-arrays-pointers"/);
  assert.match(page, /Reveal the answer and rubric/);
  assert.match(page, /first_over: 4 cases passed/);
  assert.match(page, /O\(1\)/);
  assert.match(page, /<script src="\/interview.js" defer><\/script>/);
  assert.doesNotMatch(page, /data-interview-question="tcp-sequence-after-data"/);
  assert.match(interviewPage(new URLSearchParams({ question: '"<missing>' })), /No matching questions/);
});

test('the published C17 interview exercise compiles and verifies all boundary cases', async t => {
  const question = interviewQuestions.find(question => question.id === 'c-first-reading-over-limit');
  const directory = await mkdtemp(join(tmpdir(), 'itverse-interview-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = new URL('../curriculum/interviews/first_over.c', import.meta.url);
  const program = join(directory, 'first_over');
  const build = spawnSync('cc', ['-std=c17', '-Wall', '-Wextra', '-Wpedantic', '-Wconversion', '-Werror',
    fileURLToPath(source), '-o', program], { encoding: 'utf8', timeout: 10_000 });
  if (build.error?.code === 'ENOENT') {
    t.skip('Local C compiler unavailable');
    return;
  }
  assert.equal(build.error, undefined);
  assert.equal(build.status, 0, build.stderr);
  const output = spawnSync(program, { encoding: 'utf8', timeout: 10_000 });
  assert.equal(output.error, undefined);
  assert.equal(output.status, 0, output.stderr);
  assert.equal(output.stdout.trim(), question.testedExample.expected);
});
