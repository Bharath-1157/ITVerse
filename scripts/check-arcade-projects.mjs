import assert from 'node:assert/strict';
import { arcadeGames } from '../src/arcade.mjs';
import { tracks } from '../src/curriculum.mjs';
import { checkPracticeCode } from './arcade-practice-kit.mjs';

let entries = 0;
let cases = 0;
const projects = arcadeGames.filter(game => game.challenge);
for (const track of tracks) {
  const levels = new Set(projects.filter(game => game.trackId === track.id).map(game => game.format));
  assert.ok(levels.has('build') && levels.has('boss'), track.id + ' needs a code project and a tested boss');
}
for (const game of projects) {
  const project = game.challenge;
  assert.ok(game.transfer, game.id + ' needs independent transfer rounds after review');
  if (['html', 'css'].includes(project.runtime)) continue;
  const results = checkPracticeCode(project, project.solution);
  for (const [index, result] of results.entries()) {
    const expected = project.cases[index];
    assert.ok(result.passed, game.id + ' / ' + result.name + '\nExpected ' + JSON.stringify(expected) +
      '\nObserved ' + JSON.stringify(result));
  }
  assert.ok(checkPracticeCode(project, project.starter).some(result => !result.passed), game.id + ' starter already solves every case');
  cases += results.length;
  entries++;
  console.log('PASS ' + game.id + ' · ' + results.length + ' cases');
}
console.log(entries + ' command-line challenge submissions verified against ' + cases + ' authored cases.');
