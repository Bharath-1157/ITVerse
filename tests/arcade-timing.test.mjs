import assert from 'node:assert/strict';
import test from 'node:test';
import { playArcadeTurn } from '../src/arcade.mjs';

const game = {
  format: 'speed',
  level: 'beginner',
  revision: 1,
  rounds: [
    { kind: 'text', answer: 'INT_MAX - b' },
    { kind: 'text', answer: 'INT_MIN - b' },
  ],
};
const startedAt = Date.UTC(2026, 0, 1, 12);

function step(state, action, elapsed, option) {
  const turn = playArcadeTurn(game, state, action, startedAt + elapsed, option);
  assert.ok(turn, 'expected a valid ' + action + ' turn');
  return turn.state;
}

function correct(state, elapsed) {
  return step(state, 'answer', elapsed, game.rounds[state.round].answer);
}

test('timed recognition is finalized at the last answer, including the deadline boundary', () => {
  let state = step(null, 'start', 0, 'timed');
  assert.equal(state.deadline, startedAt + 90_000);
  assert.equal(state.timedResult, null);

  state = step(correct(state, 20_000), 'next', 30_000);
  assert.equal(state.answeredAt, null);
  state = correct(state, 90_000);
  assert.equal(state.phase, 'review');
  assert.equal(state.answeredAt, startedAt + 90_000);
  assert.equal(state.timedResult, 'within-limit');

  state = step(state, 'next', 145_000);
  assert.equal(state.phase, 'complete');
  assert.equal(state.finishedAt, startedAt + 145_000);
  assert.equal(state.elapsed, 90_000);
  assert.equal(state.history.at(-1).elapsed, 90_000);
  assert.equal(state.timedResult, 'within-limit');
  assert.equal(state.mastered, true);
  assert.equal(state.xp, 30);
});

test('an expired speed run continues as ordinary practice and cannot earn timed recognition', () => {
  let state = step(null, 'start', 0, 'timed');
  state = correct(state, 90_001);
  assert.equal(state.timedResult, 'expired');
  assert.equal(state.answeredAt, null);
  state = step(state, 'next', 100_000);
  state = correct(state, 111_000);
  assert.equal(state.answeredAt, startedAt + 111_000);
  state = step(state, 'next', 130_000);
  assert.equal(state.timedResult, 'expired');
  assert.equal(state.elapsed, 111_000);
  assert.equal(state.mastered, true);
  assert.equal(state.xp, 30);

  state = step(state, 'start', 150_000, 'untimed');
  assert.equal(state.deadline, null);
  assert.equal(state.answeredAt, null);
  assert.equal(state.timedResult, null);
  state = step(correct(state, 165_000), 'next', 166_000);
  state = step(correct(state, 250_000), 'next', 260_000);
  assert.equal(state.timedResult, null);
  assert.equal(state.elapsed, 100_000);
});

test('the timing result is available when the final solution is revealed', () => {
  let state = step(null, 'start', 0, 'timed');
  state = step(correct(state, 20_000), 'next', 21_000);
  state = step(state, 'reveal', 70_000);
  assert.equal(state.review, 'revealed');
  assert.equal(state.answeredAt, startedAt + 70_000);
  assert.equal(state.timedResult, 'within-limit');
  state = step(state, 'next', 95_000);
  assert.equal(state.elapsed, 70_000);
  assert.equal(state.mastered, false);
});

test('a saved review from before timing data was recorded can finish', () => {
  let state = step(null, 'start', 0, 'timed');
  state = step(correct(state, 20_000), 'next', 21_000);
  state = correct(state, 80_000);
  const { answeredAt, timedResult, ...savedReview } = state;
  assert.equal(answeredAt, startedAt + 80_000);
  assert.equal(timedResult, 'within-limit');

  state = step(savedReview, 'next', 100_000);
  assert.equal(state.elapsed, 100_000);
  assert.equal(state.timedResult, 'expired');
  assert.equal(state.mastered, true);
});

test('two misses open the authored hint once on each round', () => {
  let state = step(null, 'start', 0, 'untimed');
  assert.equal(playArcadeTurn(game, state, 'answer', startedAt + 500, ' '), null);
  state = step(state, 'answer', 1_000, 'wrong');
  assert.equal(state.misses, 1);
  assert.equal(state.hintOpen, false);
  assert.equal(state.hints, 0);

  state = step(state, 'answer', 2_000, 'wrong');
  assert.equal(state.misses, 2);
  assert.equal(state.hintOpen, true);
  assert.equal(state.hints, 1);
  state = step(state, 'answer', 3_000, 'wrong');
  state = step(state, 'hint', 4_000);
  assert.equal(state.hints, 1);

  state = step(correct(state, 5_000), 'next', 6_000);
  assert.equal(state.runScore, 0);
  assert.equal(state.hintOpen, false);
  assert.equal(state.misses, 0);

  state = step(state, 'hint', 7_000);
  state = step(state, 'answer', 8_000, 'wrong');
  state = step(state, 'answer', 9_000, 'wrong');
  state = step(state, 'reveal', 10_000);
  assert.equal(state.hints, 2);
  assert.equal(state.mistakes, 5);
  assert.equal(state.answeredAt, startedAt + 10_000);
});
