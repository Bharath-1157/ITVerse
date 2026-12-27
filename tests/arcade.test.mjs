import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createApp } from '../src/app.mjs';
import { arcadeFixture, arcadeFormats, arcadeGames, arcadeLevels, getArcadeGame, gradeArcadeRound,
  readArcadeResponse } from '../src/arcade.mjs';
import { getLesson, tracks } from '../src/curriculum.mjs';
import { openStore } from '../src/store.mjs';

const gamePath = id => '/arcade/' + id;
const field = (page, name) => page.body.match(new RegExp('name="' + name + '" value="([^"]+)"'))?.[1];

function expectStatus(response, expected) {
  assert.equal(response.status, expected,
    response.body.match(/role="alert">([^<]*)/)?.[1] ?? response.body.slice(0, 240));
}

function expectRedirect(response, path) {
  expectStatus(response, 303);
  assert.equal(response.headers.get('location'), path);
}

async function arcadeServer(t) {
  const directory = await mkdtemp(join(tmpdir(), 'itverse-arcade-'));
  const database = join(directory, 'arcade.sqlite');
  const clock = Date.parse('2026-08-12T12:00:00Z');
  let store;
  let server;
  let origin;

  async function close() {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    if (store) store.close();
    server = null;
    store = null;
  }

  async function start() {
    store = openStore(database);
    server = createApp({ store, now: () => clock });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
  }

  t.after(async () => {
    await close();
    await rm(directory, { recursive: true, force: true });
  });
  await start();

  return {
    async reopen() {
      await close();
      await start();
    },
    browser() {
      const cookies = new Map();
      async function request(path, options = {}) {
        const headers = new Headers(options.headers);
        if (cookies.size) headers.set('Cookie', Array.from(cookies, ([name, value]) => name + '=' + value).join('; '));
        const response = await fetch(origin + path, { ...options, headers, redirect: 'manual' });
        for (const item of response.headers.getSetCookie()) {
          const [name, value] = item.split(';')[0].split('=');
          if (value) cookies.set(name, value);
          else cookies.delete(name);
        }
        return { status: response.status, headers: response.headers, body: await response.text() };
      }
      return {
        get: request,
        post(path, page, data = {}, headers = {}) {
          const csrf = page && field(page, '_csrf');
          return request(path, { method: 'POST', headers: { Origin: origin, ...headers },
            body: new URLSearchParams({ ...(csrf ? { _csrf: csrf } : {}), ...data }) });
        },
      };
    },
  };
}

async function register(browser, name, email) {
  const page = await browser.get('/register');
  expectStatus(page, 200);
  expectRedirect(await browser.post('/register', page, { name, email, password: 'local arcade fixture passphrase' }), '/dashboard');
}

function answerFields(value) {
  if (Array.isArray(value)) return Object.fromEntries(value.map((choice, index) => ['slot-' + index, choice]));
  return { response: value };
}

function attempt(browser, path, page, step, extra = {}) {
  const turn = field(page, 'turn');
  assert.match(turn ?? '', /^\d+$/);
  const guest = field(page, 'guest');
  return browser.post(path, page, { step, turn, revision: field(page, 'revision'), ...(guest ? { guest } : {}), ...extra });
}

async function savedTurn(browser, path, page, step, extra) {
  assert.ok(page.body.includes('name="step" value="' + step + '"'), step + ' form missing');
  expectRedirect(await attempt(browser, path, page, step, extra), path + '#mission');
  const current = await browser.get(path);
  expectStatus(current, 200);
  return current;
}

async function finishIndependently(browser, game, page) {
  const path = gamePath(game.id);
  let current = await savedTurn(browser, path, page ?? await browser.get(path), 'start');
  for (const round of game.rounds) {
    current = await savedTurn(browser, path, current, 'answer', answerFields(round.answer));
    assert.match(current.body, /data-arcade-result="solved"/);
    current = await savedTurn(browser, path, current, 'next');
  }
  assert.match(current.body, /Mastery demonstrated|Independent replay completed/);
  return current;
}

test('the Arcade catalog has each course and all formats, and every published round grades its form', () => {
  assert.equal(tracks.filter(track => track.id !== 'networking-engineer').length, 12);
  for (const track of tracks) {
    assert.deepEqual([...new Set(arcadeGames.filter(game => game.group === track.id).map(game => game.level))],
      arcadeLevels, track.id);
  }
  assert.deepEqual([...new Set(arcadeGames.filter(game => game.group === 'computer-science').map(game => game.level))],
    arcadeLevels);
  assert.deepEqual(new Set(arcadeGames.map(game => game.format)), new Set(Object.keys(arcadeFormats)));
  const kinds = new Set();
  for (const game of arcadeGames) {
    const lesson = getLesson(game.lessonId);
    assert.equal(lesson.trackId, game.trackId, game.id);
    for (const round of [...game.rounds, ...(game.transfer ?? [])]) {
      kinds.add(round.kind);
      if (round.fixture) {
        const fixture = arcadeFixture(round, lesson);
        assert.equal(fixture?.example?.filename ?? fixture?.filename, round.fixture.filename, game.id);
        if (fixture.filename?.endsWith('.html') && !fixture.example) assert.ok(fixture.browserChecks.length, game.id);
      }
      const parse = value => readArcadeResponse(round, new URLSearchParams(answerFields(value)));
      assert.equal(gradeArcadeRound(round, parse(round.answer)), true, game.id);
      for (const alias of round.accept ?? []) {
        assert.equal(gradeArcadeRound(round, parse('\r\n' + alias.replaceAll('\n', '\r\n') + '\r\n')), true, game.id);
      }
      let wrong;
      if (round.kind === 'text') wrong = round.answer + '\n[extra line]';
      if (round.kind === 'choice') wrong = (round.answer + 1) % round.choices.length;
      if (round.kind === 'order') wrong = [round.answer[1], round.answer[0], ...round.answer.slice(2)];
      if (round.kind === 'match') wrong = [(round.answer[0] + 1) % round.choices.length, ...round.answer.slice(1)];
      assert.equal(gradeArcadeRound(round, parse(wrong)), false, game.id);
      assert.equal(gradeArcadeRound(round, readArcadeResponse(round, new URLSearchParams())), null, game.id);
      if (round.kind === 'order') {
        assert.equal(gradeArcadeRound(round, parse(round.answer.map(() => 0))), null, game.id);
      }
    }
  }
  assert.deepEqual(kinds, new Set(['choice', 'order', 'match', 'text']));
});

test('the public catalog discovers and filters missions and connects lessons in both directions', async t => {
  const app = await arcadeServer(t);
  const guest = app.browser();
  const catalog = await guest.get('/arcade');
  expectStatus(catalog, 200);
  assert.match(catalog.body, /<h1>ITVerse Arcade<\/h1>/);
  assert.match(catalog.body, /Daily challenge · UTC/);
  assert.match(catalog.body, /Weekly mission/);

  const filter = await guest.get('/arcade?area=programming&track=sql-developer&level=professional&format=boss&q=last+sensor');
  expectStatus(filter, 200);
  assert.match(filter.body, />1 mission</);
  assert.match(filter.body, /href="\/arcade\/sql-reservation-retry"/);
  assert.doesNotMatch(filter.body, /href="\/arcade\/sql-empty-measurements"/);
  const empty = await guest.get('/arcade?area=networking&track=sql-developer');
  expectStatus(empty, 200);
  assert.match(empty.body, /No missions match these filters/);

  const game = getArcadeGame('sql-reservation-retry');
  const mission = await guest.get(gamePath(game.id));
  expectStatus(mission, 200);
  assert.ok(mission.body.includes('href="/lessons/' + game.lessonId + '"'));
  assert.match(mission.body, /Start mission/);
  const lesson = await guest.get('/lessons/' + game.lessonId);
  expectStatus(lesson, 200);
  assert.match(lesson.body, /href="\/arcade\/sql-reservation-retry"/);
  expectStatus(await guest.get('/arcade/unknown-test-mission'), 404);
  expectStatus(await guest.get('/arcade.css'), 200);
  expectStatus(await guest.get('/arcade.js'), 200);
});

test('assisted attempts and stale turns earn no credit, and clean mastery unlocks without replay XP', async t => {
  const app = await arcadeServer(t);
  const learner = app.browser();
  await register(learner, 'Bash Test Learner', 'arcade-bash@example.test');
  const game = getArcadeGame('bash-three-arguments');
  const path = gamePath(game.id);
  const nextPath = gamePath('bash-partial-pipeline');
  const nextGame = await learner.get(nextPath);
  assert.match(nextGame.body, /Mission locked/);
  expectStatus(await learner.post(nextPath, nextGame, { step: 'start', turn: 0 }), 403);

  const first = await savedTurn(learner, path, await learner.get(path), 'start');
  assert.match(first.body, /Round 1 of 2/);
  assert.doesNotMatch(first.body, /Reference answer|Run the verified lesson example/);
  expectStatus(await attempt(learner, path, first, 'answer', { ...answerFields(game.rounds[0].answer), revision: '0' }), 422);
  expectStatus(await attempt(learner, path, first, 'next'), 422);
  const tabs = await Promise.all([attempt(learner, path, first, 'hint'), attempt(learner, path, first, 'hint')]);
  assert.deepEqual(tabs.map(response => response.status).sort((a, b) => a - b), [303, 422]);
  expectStatus(await attempt(learner, path, first, 'answer', answerFields(game.rounds[0].answer)), 422);

  const hint = await learner.get(path);
  assert.match(hint.body, /class="arcade-hint"/);
  assert.match(hint.body, /<dt>Hints used<\/dt><dd>1<\/dd>/);
  const review = await savedTurn(learner, path, hint, 'answer', answerFields(game.rounds[0].answer));
  assert.match(review.body, /Round solved/);
  assert.match(review.body, /Reference answer/);
  assert.match(review.body, /argument_boundaries\.sh/);
  const second = await savedTurn(learner, path, review, 'next');
  assert.match(second.body, /Round 2 of 2/);
  expectStatus(await attempt(learner, path, second, 'answer', { 'slot-0': 0 }), 422);
  const secondReview = await savedTurn(learner, path, second, 'answer', answerFields(game.rounds[1].answer));
  assert.match(secondReview.body, /<dt>Answers checked<\/dt><dd>2<\/dd>/);
  const finishes = await Promise.all([
    attempt(learner, path, secondReview, 'next'), attempt(learner, path, secondReview, 'next'),
  ]);
  assert.deepEqual(finishes.map(response => response.status).sort((a, b) => a - b), [303, 422]);
  const assisted = await learner.get(path);
  assert.match(assisted.body, /Run reviewed/);
  assert.match(assisted.body, /<strong>1 \/ 2<\/strong><span>Independent rounds/);
  assert.match(assisted.body, /<strong>15<\/strong><span>Mission XP/);
  assert.match((await learner.get(nextPath)).body, /Mission locked/);

  const retryStart = await savedTurn(learner, path, assisted, 'start');
  const wrong = (game.rounds[0].answer + 1) % game.rounds[0].choices.length;
  const retry = await savedTurn(learner, path, retryStart, 'answer', answerFields(wrong));
  assert.match(retry.body, /That response does not match/);
  assert.match(retry.body, /<dt>Misses<\/dt><dd>1<\/dd>/);
  const retryReview = await savedTurn(learner, path, retry, 'answer', answerFields(game.rounds[0].answer));
  const retrySecond = await savedTurn(learner, path, retryReview, 'next');
  const retrySecondReview = await savedTurn(learner, path, retrySecond, 'answer', answerFields(game.rounds[1].answer));
  const retryFinished = await savedTurn(learner, path, retrySecondReview, 'next');
  assert.match(retryFinished.body, /<strong>1 \/ 2<\/strong><span>Independent rounds/);
  assert.match(retryFinished.body, /<strong>15<\/strong><span>Mission XP/);
  assert.match((await learner.get(nextPath)).body, /Mission locked/);

  const mastered = await finishIndependently(learner, game, retryFinished);
  assert.match(mastered.body, /<strong>30<\/strong><span>Mission XP/);
  assert.match(mastered.body, /Independent replay completed/);
  const trackPage = await learner.get('/tracks/bash-scripting');
  assert.match(trackPage.body, /Combined course progress/);
  assert.match(trackPage.body, /Arcade concepts demonstrated 0 \/ [0-9]+/);
  assert.match((await learner.get(nextPath)).body, /Ready to play/);
  const replayed = await finishIndependently(learner, game, mastered);
  assert.match(replayed.body, /<strong>30<\/strong><span>Mission XP/);
  assert.match(replayed.body, /<dt>Runs finished<\/dt><dd>4<\/dd>/);
  assert.match((await learner.get('/arcade')).body, /1 of 3 qualifying finishes/);

  const freshMission = getArcadeGame('bash-partial-pipeline');
  let practice = await savedTurn(learner, nextPath, await learner.get(nextPath), 'start');
  for (let index = 0; index < freshMission.rounds.length; index++) {
    practice = await savedTurn(learner, nextPath, practice, 'reveal');
    assert.match(practice.body, /data-arcade-result="revealed"/);
    practice = await savedTurn(learner, nextPath, practice, 'next');
  }
  assert.match(practice.body, /<strong>0<\/strong><span>Mission XP/);
  assert.match((await learner.get('/arcade')).body, /1 of 3 qualifying finishes/);
  assert.match((await learner.get(gamePath('bash-stage-publish-review'))).body, /Mission locked/);
});

test('guest practice is stateless and separates browser CSRF, mission state and account progress', async t => {
  const app = await arcadeServer(t);
  const guest = app.browser();
  const other = app.browser();
  const game = getArcadeGame('sql-empty-measurements');
  const path = gamePath(game.id);
  const initial = await guest.get(path);
  const otherPage = await other.get(path);
  assert.notEqual(field(initial, '_csrf'), field(otherPage, '_csrf'));
  const start = { step: 'start', turn: 0 };
  expectStatus(await guest.post(path, null, start), 403);
  expectStatus(await guest.post(path, otherPage, start), 403);
  expectStatus(await guest.post(path, initial, start, { Origin: 'https://example.test' }), 403);

  const first = await attempt(guest, path, initial, 'start');
  expectStatus(first, 200);
  assert.match(first.body, /Round 1 of 2/);
  assert.match(field(first, 'guest'), /^[A-Za-z0-9_.-]+$/);
  const response = answerFields(game.rounds[0].answer);
  expectStatus(await other.post(path, otherPage, { step: 'answer', turn: field(first, 'turn'),
    guest: field(first, 'guest'), ...response }), 403);
  expectStatus(await attempt(guest, gamePath('sql-ticket-fanout'), first, 'answer', response), 403);
  const refreshed = await guest.get(path);
  assert.match(refreshed.body, /Ready to play/);
  assert.equal(field(refreshed, 'guest'), undefined);
  const resumed = await guest.post(path, refreshed, { step: 'resume', revision: field(refreshed, 'revision'), guest: field(first, 'guest') });
  expectStatus(resumed, 200);
  assert.match(resumed.body, /Round 1 of 2/);
  const crossBrowser = await other.post(path, otherPage,
    { step: 'resume', revision: field(otherPage, 'revision'), guest: field(first, 'guest') });
  expectStatus(crossBrowser, 403);

  const solved = await attempt(guest, path, first, 'answer', response);
  expectStatus(solved, 200);
  const second = await attempt(guest, path, solved, 'next');
  expectStatus(second, 200);
  const order = game.rounds[1].answer;
  expectStatus(await attempt(guest, path, second, 'answer', answerFields(order.map(() => 0))), 422);
  const ordered = await attempt(guest, path, second, 'answer', answerFields(order));
  expectStatus(ordered, 200);
  const complete = await attempt(guest, path, ordered, 'next');
  expectStatus(complete, 200);
  assert.match(complete.body, /Mastery demonstrated/);
  assert.doesNotMatch(complete.body, /Mission XP/);

  await register(guest, 'Previous Guest Learner', 'arcade-former-guest@example.test');
  assert.match((await guest.get(path)).body, /Ready to play/);
  assert.match((await guest.get(gamePath('sql-ticket-fanout'))).body, /Mission locked/);
  assert.match((await guest.get('/arcade')).body, /<strong>0<\/strong><span>XP/);
});

test('public rankings require opt-in and durable Arcade state survives reopening SQLite', async t => {
  const app = await arcadeServer(t);
  const publicLearner = app.browser();
  const privateLearner = app.browser();
  const guest = app.browser();
  const publicFixture = { name: 'Public Fixture Learner', email: 'arcade-public@example.test' };
  const privateFixture = { name: 'Private Fixture Learner', email: 'arcade-private@example.test' };
  await register(publicLearner, publicFixture.name, publicFixture.email);
  await register(privateLearner, privateFixture.name, privateFixture.email);
  const game = getArcadeGame('sql-empty-measurements');
  await finishIndependently(publicLearner, game);
  await finishIndependently(privateLearner, game);

  const textGame = getArcadeGame('sql-ticket-fanout');
  const textPath = gamePath(textGame.id);
  const textQuestion = await savedTurn(publicLearner, textPath, await publicLearner.get(textPath), 'start');
  expectStatus(await attempt(publicLearner, textPath, textQuestion, 'answer', { response: '   ' }), 422);
  const textReview = await savedTurn(publicLearner, textPath, textQuestion, 'answer', { response: '  six  ' });
  assert.match(textReview.body, /Round solved/);
  assert.match((await guest.get('/arcade/leaderboard')).body, /Public rankings are empty/);
  expectRedirect(await guest.get('/profile'), '/login');

  const settings = await publicLearner.get('/arcade');
  expectStatus(await publicLearner.post('/arcade/preferences', settings, { preference: 'mode', mode: 'fixture-invalid' }), 422);
  expectRedirect(await publicLearner.post('/arcade/preferences', settings, { preference: 'mode', mode: 'arcade' }), '/arcade#preferences');
  expectRedirect(await publicLearner.post('/arcade/preferences', settings, { preference: 'ranking', public: '1' }), '/arcade#preferences');
  const publicBoard = await guest.get('/arcade/leaderboard');
  expectStatus(publicBoard, 200);
  const aliases = publicBoard.body.match(/Player [0-9A-F]{14}/g) ?? [];
  assert.equal(aliases.length, 1);
  const [alias] = aliases;
  assert.match(publicBoard.body, /<strong>30 XP<\/strong>/);
  for (const value of [...Object.values(publicFixture), ...Object.values(privateFixture)]) {
    assert.ok(!publicBoard.body.includes(value), 'Leaderboard publicly exposed a profile field');
  }
  const ownerSettings = await publicLearner.get('/arcade');
  assert.ok(ownerSettings.body.includes(alias));
  assert.match(ownerSettings.body, /value="arcade" selected/);

  await app.reopen();
  const dashboard = await publicLearner.get('/dashboard');
  expectStatus(dashboard, 200);
  assert.match(dashboard.body, /Resume Arcade mission/);
  assert.match((await publicLearner.get(textPath)).body, /Round solved/);
  assert.match((await privateLearner.get(gamePath(game.id))).body, /Mastery demonstrated/);
  assert.ok((await guest.get('/arcade/leaderboard')).body.includes(alias));

  expectRedirect(await publicLearner.post('/arcade/preferences', ownerSettings, { preference: 'ranking' }), '/arcade#preferences');
  expectRedirect(await publicLearner.post('/arcade/preferences', ownerSettings,
    { preference: 'mode', mode: 'traditional', public: '1' }), '/arcade#preferences');
  assert.match((await guest.get('/arcade/leaderboard')).body, /Public rankings are empty/);
  const traditional = await publicLearner.get('/dashboard');
  assert.doesNotMatch(traditional.body, /Resume Arcade mission/);
  assert.match((await publicLearner.get('/arcade')).body, /<strong>30<\/strong><span>XP/);
});

test('rankings only count current catalog revisions', async () => {
  const store = openStore(':memory:');
  try {
    const user = await store.register('arcade-revision@example.test', 'local arcade fixture passphrase', 'Revision Learner');
    const day = '2026-08-12';
    store.setArcadePreferences(user.id, { publicRank: true });
    store.updateArcade(user.id, 'fixture-retired', day, () => ({ state: { revision: 1, xp: 350 } }));
    store.updateArcade(user.id, 'fixture-archived', day, () => ({ state: { revision: 1, xp: 250 } }));
    store.updateArcade(user.id, 'fixture-current', day, () => ({ state: { revision: 2, xp: 30 } }));
    const ranks = store.getArcadeRankings({ 'fixture-archived': 2, 'fixture-current': 2 });
    assert.equal(ranks.length, 1);
    assert.equal(ranks[0].xp, 30);
  } finally {
    store.close();
  }
});


test('course evidence comes from a fresh clean transfer rather than a disclosed answer', async t => {
  const app = await arcadeServer(t);
  const learner = app.browser();
  await register(learner, 'Transfer Learner', 'transfer@example.test');
  const game = getArcadeGame('c-bounds-sprint');
  const path = gamePath(game.id);
  let current = await savedTurn(learner, path, await learner.get(path), 'start');
  for (const round of game.rounds) {
    current = await savedTurn(learner, path, current, 'reveal');
    current = await savedTurn(learner, path, current, 'next');
  }
  assert.match(current.body, /Run reviewed/);
  current = await savedTurn(learner, path, current, 'start');
  assert.match(current.body, /Transfer challenge/);
  await attempt(learner, path, current, 'resume').then(result => expectStatus(result, 422));
  for (const round of game.transfer) {
    assert.ok(current.body.includes('Transfer challenge'));
    current = await savedTurn(learner, path, current, 'answer', answerFields(round.answer));
    current = await savedTurn(learner, path, current, 'next');
  }
  assert.match(current.body, /Mastery demonstrated/);
  const track = await learner.get('/tracks/c-developer');
  assert.match(track.body, /Arcade concepts demonstrated 1 \/ [0-9]+/);
  assert.match(track.body, /Combined course progress/);
});
