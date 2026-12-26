import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tracks } from '../src/curriculum.mjs';
import { executeFixture, fixtureRuntimeAvailable, prepareFixture } from './fixture-runtime.mjs';

const requireAll = process.argv.includes('--require-all');
const count = { passed: 0, skipped: 0 };
for (const track of tracks) {
  for (const lesson of track.lessons) {
    for (const section of lesson.body) {
      const example = section.example;
      if (!example) continue;
      const label = lesson.id + '/' + example.filename;
      if (!fixtureRuntimeAvailable(example.runtime)) {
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
          const program = prepareFixture(example, directory);
          const result = executeFixture([...program, ...(example.args ?? [])], directory, example.stdin);
          assert.equal(result.status, 0, result.stderr);
          actual = result.stdout.trim().replaceAll('\r\n', '\n');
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
