import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { arcadeGames } from '../src/arcade.mjs';
import { executeFixture, fixtureRuntimeAvailable, prepareFixture } from './fixture-runtime.mjs';

let total = 0;
for (const game of arcadeGames) {
  for (const { fixture } of [...game.rounds, ...(game.transfer ?? [])]) {
    if (!fixture?.runtime) continue;
    const label = game.id + '/' + fixture.filename;
    assert.ok(fixtureRuntimeAvailable(fixture.runtime), 'Missing runtime for ' + label);
    const directory = mkdtempSync(join(tmpdir(), 'itverse-arcade-fixture-'));
    try {
      writeFileSync(join(directory, fixture.filename), fixture.code + '\n');
      const command = prepareFixture(fixture, directory);
      const result = executeFixture(command, directory);
      assert.equal(result.status, 0, label + ' exit status: ' + result.stderr);
      assert.equal(result.stdout.replaceAll('\r\n', '\n').trim(), fixture.expected.trim(), label + ' stdout');
      assert.equal(result.stderr.trim(), '', label + ' stderr');
      total++;
      console.log('PASS ' + label);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
}
assert.ok(total > 0, 'No standalone Arcade fixtures were verified.');
console.log(total + ' Arcade fixtures passed.');
