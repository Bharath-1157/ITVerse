import { readdirSync, readFileSync } from 'node:fs';
import { getLesson, getTrack } from './curriculum.mjs';
import { readArcadeChallenge } from './arcade-challenges.mjs';

const directory = new URL('../curriculum/arcade/', import.meta.url);
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const names = /^[\w-]+\.[a-z]+$/;
const gameById = new Map();
const lessonGames = new Map();
const browserChecks = JSON.parse(readFileSync(new URL('../curriculum/verification/browser-lessons.json', import.meta.url), 'utf8'));
export const arcadeLevels = Object.freeze(['beginner', 'intermediate', 'advanced', 'professional']);
export const arcadeModes = Object.freeze(['traditional', 'arcade', 'combined']);
export const arcadeFormats = Object.freeze({
  detective: 'Code Detective', predict: 'Predict the Output', build: 'Build the Code',
  memory: 'Memory Master', debug: 'Debugging Challenge', logic: 'Logic Builder',
  speed: 'Speed Coding', boss: 'Boss Battle',
});
export const arcadeAreas = Object.freeze({
  programming: 'Programming', networking: 'Networking', 'computer-science': 'Computer science',
});
const runtimes = ['c', 'cpp', 'python', 'java', 'javascript', 'typescript', 'bash', 'go', 'rust', 'postgres', 'sqlite'];

function demand(ok, game, message) {
  if (!ok) throw new Error('Arcade ' + game + ': ' + message);
}
const text = (value, max = 1800) => typeof value === 'string' && Boolean(value.trim()) && value.length <= max;
const textList = (value, min, max) => Array.isArray(value) && value.length >= min &&
  value.length <= max && value.every(item => text(item));
const isIndex = (value, choices) => Number.isInteger(value) && value >= 0 && value < choices.length;

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function verifiedAssembly(round) {
  return round.kind === 'order' && round.fixture?.runtime === 'javascript' &&
    round.answer.map(index => round.choices[index]).join('\n') === round.fixture.code.trim();
}

export function arcadeFixture(round, lesson) {
  if (!round.fixture) return null;
  const { fixture } = round;
  if (fixture.runtime) return { title: verifiedAssembly(round) ? 'Run your assembled program' : 'Run the verified reference',
    code: fixture.code, example: fixture };
  const section = lesson.body.find(item => item.example?.filename === fixture.filename);
  if (section) return { ...section, title: 'Run the verified lesson example' };
  const document = lesson.body.find(item => item.filename === fixture.filename && item.filename.endsWith('.html'));
  const checks = document && browserChecks.filter(item => item.lessonId === lesson.id && item.title === document.title);
  return checks?.length ? { ...document, title: 'Open the verified browser document',
    browserChecks: [...new Set(checks.flatMap(check => check.checks.map(test => test.name)))] } : null;
}

function validateRound(round, game, lesson) {
  demand(round && ['choice', 'order', 'match', 'text'].includes(round.kind), game, 'unknown round kind');
  for (const attr of ['prompt', 'hint', 'explanation']) demand(text(round[attr]), game, 'missing round ' + attr);
  for (const attr of ['code', 'corrected', 'diagnostic']) {
    demand(round[attr] === undefined || text(round[attr], 9000), game, 'invalid round ' + attr);
  }
  demand(round.trace === undefined || textList(round.trace, 1, 10), game, 'invalid trace');
  if (round.scene !== undefined) {
    const { fields, states } = round.scene ?? {};
    demand(textList(fields, 2, 6) && new Set(fields).size === fields.length && fields.every(field => text(field, 80)),
      game, 'scene fields must be distinct short labels');
    demand(Array.isArray(states) && states.length >= 2 && states.length <= 8 && states.every(state =>
      state && text(state.label, 100) && text(state.note, 300) &&
      textList(state.values, fields.length, fields.length) && state.values.every(value => text(value, 140))),
    game, 'scene states must describe the same fields in each step');
  }
  if (round.kind === 'text') {
    demand(text(round.answer, 1500), game, 'text answer required');
    demand(round.accept === undefined || textList(round.accept, 1, 9), game, 'invalid accepted answers');
    demand(round.responseMode === undefined || round.responseMode === 'c-bound-expression' && /^INT_(MAX|MIN) - b$/.test(round.answer),
      game, 'unsupported response form');
  } else {
    const options = round.choices;
    demand(textList(options, round.kind === 'order' ? 3 : 2, 12) && new Set(options).size === options.length,
      game, 'expected distinct options');
    if (round.kind === 'choice') demand(isIndex(round.answer, options), game, 'invalid choice');
    if (round.kind === 'order') {
      demand(Array.isArray(round.answer) && round.answer.length === options.length &&
        new Set(round.answer).size === options.length && round.answer.every(index => isIndex(index, options)),
      game, 'order must use every option exactly once');
    }
    if (round.kind === 'match') {
      demand(textList(round.slots, 2, 12) && Array.isArray(round.answer) &&
        round.slots.length === round.answer.length && round.answer.every(index => isIndex(index, options)),
      game, 'matching needs one target per slot');
    }
  }
  if (round.fixture !== undefined) {
    const fixture = round.fixture;
    demand(fixture && names.test(fixture.filename), game, 'invalid reference filename');
    if (fixture.runtime) {
      demand(runtimes.includes(fixture.runtime) && text(fixture.code, 16000) &&
        typeof fixture.expected === 'string' && fixture.expected.length <= 6000,
      game, 'missing reference fixture source or expected output');
      demand(!fixture.companions && (fixture.browser === undefined || fixture.browser === true && verifiedAssembly(round)),
        game, 'a standalone browser fixture must match the assembled JavaScript exactly');
    }
    demand(arcadeFixture(round, lesson), game, 'fixture filename is not published in this lesson');
  }
}

for (const name of readdirSync(directory).filter(entry => entry.endsWith('.json')).sort()) {
  const entries = JSON.parse(readFileSync(new URL(name, directory), 'utf8'));
  demand(Array.isArray(entries), name, 'expected a game catalog');
  for (const entry of entries) {
    const { id, lesson: lessonId, title, objective, level, format, rounds, transfer, revision = 1 } = entry;
    demand(typeof id === 'string' && slug.test(id) && !gameById.has(id), name, 'invalid or duplicate mission ID');
    const lesson = getLesson(lessonId);
    demand(lesson, id, 'unknown lesson ' + lessonId);
    const track = getTrack(lesson.trackId);
    const area = entry.area ?? (track.icon === 'network' ? 'networking' : 'programming');
    demand(Object.hasOwn(arcadeAreas, area) && (area === 'networking') === (track.icon === 'network'),
      id, 'area and lesson do not match');
    demand(text(title, 100) && text(objective, 320) && arcadeLevels.includes(level) &&
      Object.hasOwn(arcadeFormats, format) && Number.isInteger(revision) && revision > 0, id, 'invalid mission metadata');
    demand(Array.isArray(rounds) && rounds.length >= 2 && rounds.length <= 8, id, 'expected two to eight rounds');
    const validatePack = pack => {
      pack.forEach(round => validateRound(round, id, lesson));
      demand(pack.some(round => round.kind !== 'choice'), id, 'add a constructed response');
    };
    validatePack(rounds);
    if (transfer !== undefined) {
      demand(Array.isArray(transfer) && transfer.length === rounds.length, id, 'transfer and main runs need matching round counts');
      validatePack(transfer);
    }
    const challenge = readArcadeChallenge(entry.challenge, name, id);
    const game = freeze({ id, lessonId, trackId: track.id, group: area === 'computer-science' ? area : track.id,
      area, title, objective, level, format, rounds, transfer, revision, challenge });
    gameById.set(id, game);
    if (!lessonGames.has(lessonId)) lessonGames.set(lessonId, []);
    lessonGames.get(lessonId).push(game);
  }
}

const difficultyIndex = game => arcadeLevels.indexOf(game.level);
export const arcadeGames = Object.freeze([...gameById.values()].sort((a, b) =>
  a.group.localeCompare(b.group) || difficultyIndex(a) - difficultyIndex(b) || a.id.localeCompare(b.id)));
export const arcadeRevisions = Object.freeze(Object.fromEntries(arcadeGames.map(game => [game.id, game.revision])));
export const getArcadeGame = id => gameById.get(id);
export const gamesForLesson = id => lessonGames.get(id) ?? [];
export const arcadeRounds = (game, state) => state?.variant === 'transfer' ? game.transfer ?? game.rounds : game.rounds;

export function courseEvidenceDate(game, state) {
  if (state.courseEvidenceAt !== undefined) return state.courseEvidenceAt;
  const first = state.runs === state.history?.length ? state.history?.[0] : null;
  return state.mastered && first?.score === game.rounds.length ? first.at : null;
}
export const arcadeDay = now => new Date(now).toISOString().slice(0, 10);

export function isUnlocked(game, states) {
  if (states.has(game.id)) return true;
  const earlier = arcadeGames.filter(candidate => candidate.group === game.group && difficultyIndex(candidate) < difficultyIndex(game));
  if (!earlier.length) return true;
  const prerequisiteLevel = Math.max(...earlier.map(difficultyIndex));
  return earlier.some(candidate => difficultyIndex(candidate) === prerequisiteLevel && states.get(candidate.id)?.mastered);
}

export function availableState(game, state) {
  if (!state || state.revision === game.revision) return state;
  return null;
}

const normalized = value => value.replaceAll('\r\n', '\n').trim();
export function gradeArcadeRound(round, submitted) {
  if (round.kind === 'text') {
    if (!text(submitted, 1500) || submitted.includes('\0')) return null;
    if (round.responseMode === 'c-bound-expression') {
      const expression = normalized(submitted);
      const unwrapped = expression.startsWith('(') && expression.endsWith(')') ? expression.slice(1, -1).trim() : expression;
      const parts = /^(INT_(?:MAX|MIN))\s*-\s*(?:b|\(\s*b\s*\))$/.exec(unwrapped);
      if (parts && parts[1] + ' - b' === round.answer) return true;
    }
    return [round.answer, ...(round.accept ?? [])].some(answer => normalized(answer) === normalized(submitted));
  }
  if (round.kind === 'choice') return isIndex(submitted, round.choices) ? submitted === round.answer : null;
  if (!Array.isArray(submitted) || submitted.length !== round.answer.length ||
      submitted.some(index => !isIndex(index, round.choices))) return null;
  if (round.kind === 'order' && new Set(submitted).size !== submitted.length) return null;
  return round.answer.every((value, index) => value === submitted[index]);
}

export function readArcadeResponse(round, form) {
  const index = value => /^\d{1,2}$/.test(value ?? '') ? Number(value) : -1;
  if (round.kind === 'text') return form.get('response');
  if (round.kind === 'choice') return index(form.get('response'));
  return round.answer.map((_, n) => index(form.get('slot-' + n)));
}

const baseXp = [30, 50, 75, 110];
const maxCount = 1_000_000;
const increment = value => Math.min(value + 1, maxCount);
const speedLimitMs = 90_000;

function openArcadeHint(state) {
  if (state.hintOpen) return;
  state.hintOpen = true;
  state.hints = increment(state.hints);
}

function updateArcadeClock(state, now, finalRound = false) {
  if (finalRound) state.answeredAt ??= now;
  if (state.deadline == null || state.timedResult) return;
  if ((state.answeredAt ?? now) > state.deadline) state.timedResult = 'expired';
  else if (state.answeredAt != null) state.timedResult = 'within-limit';
}

export function playArcadeTurn(game, prior, action, now, option) {
  if (action === 'start') {
    if (prior && prior.phase !== 'complete') return null;
    const variant = game.transfer && prior?.runs > 0 ? 'transfer' : 'main';
    const fresh = variant === 'transfer' ? prior.variant !== 'transfer' : !(prior?.runs > 0);
    return { state: {
      ...prior,
      revision: game.revision, turn: (prior?.turn ?? 0) + 1, phase: 'question', round: 0, variant, fresh,
      courseEvidenceAt: prior ? courseEvidenceDate(game, prior) : null,
      runScore: 0, misses: 0, hintOpen: false, startedAt: now,
      deadline: game.format === 'speed' && option === 'timed' ? now + speedLimitMs : null,
      answeredAt: null, timedResult: null,
      attempts: prior?.attempts ?? 0, mistakes: prior?.mistakes ?? 0, hints: prior?.hints ?? 0,
      runs: prior?.runs ?? 0, best: prior?.best ?? 0, xp: prior?.xp ?? 0, mastered: prior?.mastered ?? false,
      masteredAt: prior?.masteredAt ?? null, runStartHints: prior?.hints ?? 0, runStartMistakes: prior?.mistakes ?? 0,
    } };
  }
  if (!prior) return null;
  const state = { ...prior, turn: prior.turn + 1 };
  const finalRound = state.round + 1 === game.rounds.length;
  if (action === 'next' && state.phase === 'review') {
    updateArcadeClock(state, now, finalRound);
    if (!finalRound) {
      Object.assign(state, { round: state.round + 1, phase: 'question', hintOpen: false, misses: 0 });
      return { state };
    }
    const best = Math.max(state.runScore, state.best);
    const mastered = best === game.rounds.length;
    const elapsed = Math.max(0, state.answeredAt - state.startedAt);
    const fresh = state.fresh ?? state.runs === 0;
    const courseEvidenceAt = courseEvidenceDate(game, state) ??
      (fresh && state.runScore === game.rounds.length ? state.answeredAt : null);
    Object.assign(state, { phase: 'complete', best, mastered, courseEvidenceAt, runs: increment(state.runs), elapsed,
      finishedAt: now, masteredAt: state.masteredAt ?? (mastered ? now : null),
      xp: Math.round(baseXp[difficultyIndex(game)] * best / game.rounds.length) });
    state.history = [...(prior.history ?? []), { at: now, score: state.runScore, elapsed,
      mistakes: state.mistakes - state.runStartMistakes, hints: state.hints - state.runStartHints }].slice(-8);
    return { state, activity: state.runScore > 0 };
  }
  if (state.phase !== 'question') return null;
  if (action === 'hint' || action === 'reveal') {
    openArcadeHint(state);
    updateArcadeClock(state, now, finalRound && action === 'reveal');
    if (action === 'reveal') {
      state.phase = 'review';
      state.review = 'revealed';
    }
    return { state };
  }
  if (action !== 'answer') return null;
  const correct = gradeArcadeRound(arcadeRounds(game, state)[state.round], option);
  if (correct === null) return null;
  if (state.misses >= 2) openArcadeHint(state);
  updateArcadeClock(state, now, correct && finalRound);
  state.attempts = increment(state.attempts);
  if (!correct) {
    state.mistakes = increment(state.mistakes);
    state.misses = increment(state.misses);
    if (state.misses >= 2) openArcadeHint(state);
    return { state };
  }
  if (!state.hintOpen && state.misses === 0) state.runScore += 1;
  state.phase = 'review';
  state.review = 'solved';
  return { state };
}

function utcWeek(now) {
  const date = new Date(now);
  const midnight = Date.parse(arcadeDay(now));
  return arcadeDay(midnight - ((date.getUTCDay() + 6) % 7) * 86_400_000);
}

export function arcadeSummary(records, now) {
  const states = new Map(records.progress.flatMap(({ gameId, state }) => {
    const game = getArcadeGame(gameId);
    return game && availableState(game, state) ? [[gameId, state]] : [];
  }));
  const entries = [...states.entries()];
  const mastered = entries.filter(([, state]) => state.mastered);
  const skills = new Set(mastered.flatMap(([id, state]) => {
    const game = getArcadeGame(id);
    return courseEvidenceDate(game, state) !== null ? [game.lessonId] : [];
  }));
  const xp = entries.reduce((total, [, state]) => total + state.xp, 0);
  const today = arcadeDay(now);
  const activity = records.activity.filter(row => getArcadeGame(row.gameId));
  const days = new Set(activity.map(item => item.day));
  let offset = days.has(today) ? 0 : 1;
  let streak = 0;
  while (days.has(arcadeDay(now - offset * 86_400_000))) { streak++; offset++; }
  let previous = null;
  let consecutive = 0;
  let earnedThreeDayStreak = false;
  for (const day of [...days].sort()) {
    const timestamp = Date.parse(day);
    consecutive = previous !== null && timestamp - previous === 86_400_000 ? consecutive + 1 : 1;
    if (consecutive >= 3) {
      earnedThreeDayStreak = true;
      break;
    }
    previous = timestamp;
  }
  const week = utcWeek(now);
  const weekCount = new Set(activity.filter(item => item.day >= week && item.day <= today).map(item => item.gameId)).size;
  const candidates = arcadeGames.filter(game => game.level === 'beginner');
  const dayNumber = Math.floor(now / 86_400_000);
  const daily = candidates.length ? candidates[((dayNumber % candidates.length) + candidates.length) % candidates.length] : null;
  const dailyComplete = activity.some(row => row.day === today && row.gameId === daily?.id);
  const resume = entries.filter(([, state]) => state.phase !== 'complete')
    .sort((a, b) => b[1].startedAt - a[1].startedAt)[0]?.[0];
  const badges = [
    ...(mastered.length ? ['First mastery'] : []),
    ...(earnedThreeDayStreak ? ['Three-day streak'] : []),
    ...(mastered.length >= 5 ? ['Five mastered missions'] : []),
    ...(mastered.some(([id]) => getArcadeGame(id).level === 'professional') ? ['Professional mission'] : []),
    ...(weekCount >= 3 ? ['Weekly mission complete'] : []),
  ];
  return { states, skills, xp, level: 1 + Math.floor(xp / 150), daily, dailyComplete, weekCount,
    streak, resume: getArcadeGame(resume), badges, mode: records.preferences?.mode ?? 'combined',
    leaderboard: Boolean(records.preferences?.public), alias: records.preferences?.alias };
}
