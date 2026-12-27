import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { tracks, getTrack, getLesson, getStudyLessons } from './curriculum.mjs';
import { catalogView } from './catalog.mjs';
import { getProject, getProtocol, projects, protocols } from './field-guides.mjs';
import { getLayout, layouts } from './packet-tools.mjs';
import { captureLibrary } from './capture-library.mjs';
import { getVisual, lessonVisuals, trackEvidence } from './learning-evidence.mjs';
import { illustrationAssets } from './lesson-illustrations.mjs';
import { coverageReport, getChecklist } from './curriculum-coverage.mjs';
import { studyMode } from './study-modes.mjs';
import { SESSION_MAX_AGE_SECONDS } from './store.mjs';
import { renderPage } from './views.mjs';
import { arcadeDay, arcadeGames, arcadeModes, arcadeRevisions, arcadeRounds, arcadeSummary, availableState, getArcadeGame, isUnlocked, playArcadeTurn,
  readArcadeResponse } from './arcade.mjs';

const difficulties = ['beginner', 'advanced', 'interview'];
const difficultyWeights = { beginner: 1, advanced: 1.5, interview: 2 };
const bodyLimit = 65_536;
const tokenPattern = /^[a-zA-Z0-9_-]{43}$/;
const frameScript = readFileSync(new URL('../public/playground-frame.js', import.meta.url), 'utf8');
const frameHash = createHash('sha256').update(frameScript).digest('base64');
const framePolicy = "default-src 'none'; script-src 'sha256-" + frameHash +
  "'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; worker-src blob:; connect-src 'none'; " +
  "base-uri 'none'; form-action 'none'; frame-ancestors 'self'; sandbox allow-scripts";
const framePage = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Study example</title>' +
  '<body><main></main><script>' + frameScript + '</script></body></html>';
const practiceKit = readFileSync(new URL('../scripts/arcade-practice-kit.mjs', import.meta.url), 'utf8');
const staticFiles = new Map([
  ['/arcade.css', ['text/css; charset=utf-8', '../public/arcade.css']],
  ['/arcade-scene.css', ['text/css; charset=utf-8', '../public/arcade-scene.css']],
  ['/arcade-scene.js', ['text/javascript; charset=utf-8', '../public/arcade-scene.js']],
  ['/c-type-models.js', ['text/javascript; charset=utf-8', '../public/c-type-models.js']],
  ['/arcade.js', ['text/javascript; charset=utf-8', '../public/arcade.js']],
  ['/arcade-draft.js', ['text/javascript; charset=utf-8', '../public/arcade-draft.js']],
  ['/arcade-challenge.js', ['text/javascript; charset=utf-8', '../public/arcade-challenge.js']],
  ['/arcade-challenge.css', ['text/css; charset=utf-8', '../public/arcade-challenge.css']],
  ['/app.css', ['text/css; charset=utf-8', '../public/app.css']],
  ['/signal-lab-hero.jpg', ['image/jpeg', '../public/signal-lab-hero.jpg']],
  ['/design-system.css', ['text/css; charset=utf-8', '../public/design-system.css']],
  ['/study.css', ['text/css; charset=utf-8', '../public/study.css']],
  ['/study-modes.css', ['text/css; charset=utf-8', '../public/study-modes.css']],
  ['/conversion-lab.css', ['text/css; charset=utf-8', '../public/conversion-lab.css']],
  ['/conversion-lab.js', ['text/javascript; charset=utf-8', '../public/conversion-lab.js']],
  ...illustrationAssets,
  ['/guided-learning.css', ['text/css; charset=utf-8', '../public/guided-learning.css']],
  ['/guided-learning.js', ['text/javascript; charset=utf-8', '../public/guided-learning.js']],
  ['/practice-lab.css', ['text/css; charset=utf-8', '../public/practice-lab.css']],
  ['/practice-lab.js', ['text/javascript; charset=utf-8', '../public/practice-lab.js']],
  ['/practice-lab.engine.js', ['text/javascript; charset=utf-8', '../public/practice-lab.engine.js']],
  ['/language-workshops.css', ['text/css; charset=utf-8', '../public/language-workshops.css']],
  ['/network-studio.css', ['text/css; charset=utf-8', '../public/network-studio.css']],
  ['/network-studio.js', ['text/javascript; charset=utf-8', '../public/network-studio.js']],
  ['/c-workshop.css', ['text/css; charset=utf-8', '../public/c-workshop.css']],
  ['/c-workshop.js', ['text/javascript; charset=utf-8', '../public/c-workshop.js']],
  ['/interview.css', ['text/css; charset=utf-8', '../public/interview.css']],
  ['/interview.js', ['text/javascript; charset=utf-8', '../public/interview.js']],
  ['/theme.js', ['text/javascript; charset=utf-8', '../public/theme.js']],
  ['/site-shell.js', ['text/javascript; charset=utf-8', '../public/site-shell.js']],
  ['/catalog.css', ['text/css; charset=utf-8', '../public/catalog.css']],
  ['/learner.css', ['text/css; charset=utf-8', '../public/learner.css']],
  ['/switch-lab.js', ['text/javascript; charset=utf-8', '../public/switch-lab.js']],
  ['/copy-code.js', ['text/javascript; charset=utf-8', '../public/copy-code.js']],
  ['/frame-size.js', ['text/javascript; charset=utf-8', '../public/frame-size.js']],
  ['/packet-tools.js', ['text/javascript; charset=utf-8', '../public/packet-tools.js']],
  ['/lesson-visuals.js', ['text/javascript; charset=utf-8', '../public/lesson-visuals.js']],
  ['/code-workspace.js', ['text/javascript; charset=utf-8', '../public/code-workspace.js']],
  ['/study-controls.js', ['text/javascript; charset=utf-8', '../public/study-controls.js']],
  ['/labs/ospf/hello-sample.pcap', ['application/vnd.tcpdump.pcap', '../networking-labs/ospf-basics/hello-sample.pcap', 'hello-sample.pcap']],
  ['/labs/sctp/inspect_sctp.py', ['text/plain; charset=utf-8', '../networking-labs/sctp-chunks/inspect_sctp.py', 'inspect_sctp.py']],
  ['/labs/network-studio/itverse-protocol-worksheet.py', ['text/plain; charset=utf-8', '../networking-labs/studio-protocols/inspect_fixture.py', 'itverse-protocol-worksheet.py']],
  ...captureLibrary.map(entry => ['/captures/' + entry.id + '/download', [entry.type, entry.file, entry.filename]]),
]);
const sitemapPaths = [
  '/', '/learn', '/curriculum-map', '/coverage', '/coverage/computer-science', '/glossary', '/protocols',
  '/configurations', '/standards', '/captures', '/tools/osi', '/visuals', '/practice', '/start', '/concept-map', '/studio/network', '/c-workshop',
  '/interview', '/visual-inventory', '/language-reference', '/practice-lab', '/language-workshops',
  ...tracks.flatMap(track => ['/tracks/' + track.id, '/tracks/' + track.id + '/coverage',
    ...track.lessons.map(lesson => '/lessons/' + lesson.id)]),
  ...protocols.map(guide => '/protocols/' + guide.id),
  ...layouts.map(layout => '/tools/packet/' + layout.id),
  ...lessonVisuals.map(visual => '/visuals/' + visual.id),
  ...projects.map(project => '/practice/' + project.id),
];
const messages = {
  completed: 'Lesson marked complete.',
  bookmark: 'Bookmarks updated.',
  note: 'Note saved.',
  goal: 'Career goal updated.',
  deleted: 'Your account and learning records were deleted.',
};

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function setHeaders(res, secure) {
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; font-src 'self'; frame-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
  if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}

function cookieValue(headers, name) {
  const prefix = name + '=';
  const entry = (headers.cookie ?? '').split(';').map(part => part.trim()).find(part => part.startsWith(prefix));
  const value = entry?.slice(prefix.length) ?? '';
  return tokenPattern.test(value) ? value : '';
}

function setCookie(res, name, value, maxAge, secure) {
  const current = res.getHeader('Set-Cookie') ?? [];
  const settings = '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + maxAge + (secure ? '; Secure' : '');
  res.setHeader('Set-Cookie', [...current, name + '=' + value + settings]);
}

function sameToken(received, expected) {
  return typeof received === 'string' && tokenPattern.test(received) &&
    timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

async function readForm(req) {
  if ((req.headers['content-type'] ?? '').split(';')[0].trim() !== 'application/x-www-form-urlencoded') {
    throw new RequestError(415, 'This form requires URL encoded data.');
  }
  if (Number(req.headers['content-length']) > bodyLimit) throw new RequestError(413, 'This form is too large.');
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > bodyLimit) throw new RequestError(413, 'This form is too large.');
    chunks.push(chunk);
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  const keys = new Set();
  for (const key of form.keys()) {
    if (keys.has(key)) throw new RequestError(400, 'The form contains duplicate fields.');
    keys.add(key);
  }
  return form;
}

function guestArcadeToken(key, browser, game, state) {
  const payload = Buffer.from(JSON.stringify({ game: game.id, state })).toString('base64url');
  const signature = createHmac('sha256', key).update('arcade-v1:' + browser + ':' + payload).digest('base64url');
  return payload + '.' + signature;
}

function readGuestArcade(key, browser, game, token) {
  if (!token || token.length > 2400) return null;
  const match = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match) return null;
  const [, payload, signature] = match;
  const expected = createHmac('sha256', key).update('arcade-v1:' + browser + ':' + payload).digest('base64url');
  if (!sameToken(signature, expected)) return null;
  const saved = JSON.parse(Buffer.from(payload, 'base64url'));
  return saved.game === game.id ? availableState(game, saved.state) : null;
}

function normalizeEmail(input) {
  const email = (input ?? '').trim().toLowerCase();
  const pattern = /^[^\s@\u0000-\u001f]+@[^\s@\u0000-\u001f]+\.[^\s@\u0000-\u001f]+$/u;
  return email.length <= 254 && pattern.test(email) ? email : '';
}

function isValidPassword(input, minimum) {
  return typeof input === 'string' && input.length >= minimum && input.length <= 128;
}

function quizQuestions(lesson, requestedDifficulty) {
  return lesson.questions.filter(question => question.difficulty === requestedDifficulty);
}

function revisionFor(lesson) {
  return String(lesson.revision ?? 1);
}

function currentAttempts(learning) {
  return learning.attempts.filter(attempt => {
    const lesson = getLesson(attempt.lessonId);
    return lesson && attempt.revision === revisionFor(lesson);
  });
}

function gradeQuiz(questions, form) {
  const feedback = questions.map(question => {
    if (question.type === 'multi-select') {
      const selected = question.options.flatMap((_, index) => form.get(question.id + '--' + index) === '1' ? [index] : []);
      if (!selected.length) throw new RequestError(422, 'Select at least one answer for each multiple-select question.');
      return {
        prompt: question.prompt,
        selected: selected.map(index => question.options[index]).join(' · '),
        correct: question.answers.map(index => question.options[index]).join(' · '),
        explanation: question.explanation,
        passed: selected.length === question.answers.length && selected.every(index => question.answers.includes(index)),
      };
    }
    const response = form.get(question.id);
    if (response === null || !/^\d{1,3}$/.test(response) || Number(response) >= question.options.length) {
      throw new RequestError(422, 'Select one answer for each question.');
    }
    const selectedIndex = Number(response);
    return {
      prompt: question.prompt,
      selected: question.options[selectedIndex],
      correct: question.options[question.answer],
      explanation: question.explanation,
      passed: selectedIndex === question.answer,
    };
  });
  return { score: feedback.filter(item => item.passed).length, maxScore: feedback.length, feedback };
}

function careerRecommendation(learning) {
  const track = getTrack(learning.goal);
  if (!track) return null;
  const lessons = getStudyLessons(track.id);

  const recent = new Map();
  for (const attempt of currentAttempts(learning)) {
    if (!recent.has(attempt.lessonId)) recent.set(attempt.lessonId, attempt);
  }
  const revision = lessons.find(lesson => {
    const attempt = recent.get(lesson.id);
    return attempt && attempt.maxScore > 0 && attempt.score / attempt.maxScore < 0.6;
  });
  if (revision) return { track, lesson: revision, reason: 'Review this topic based on your most recent assessment.' };
  const next = lessons.find(lesson => !learning.completed.includes(lesson.id));
  return next ? { track, lesson: next, reason: 'Next lesson in your selected career path.' } : null;
}

function readiness(learning, now) {
  const grouped = new Map();
  const counted = new Set();
  for (const attempt of currentAttempts(learning)) {
    const key = attempt.lessonId + ':' + attempt.difficulty;
    const date = new Date(attempt.createdAt);
    if (counted.has(key) || attempt.maxScore <= 0 || Number.isNaN(date.getTime())) continue;
    counted.add(key);
    const age = Math.max(0, (now - date.getTime()) / 86_400_000);
    const weight = (difficultyWeights[attempt.difficulty] ?? 1) / (1 + age / 30);
    const group = grouped.get(attempt.skill) ?? { skill: attempt.skill, weightedScore: 0, weight: 0, attempts: 0, updatedAt: attempt.createdAt };
    group.weightedScore += attempt.score / attempt.maxScore * weight;
    group.weight += weight;
    group.attempts += 1;
    grouped.set(attempt.skill, group);
  }
  return [...grouped.values()].map(group => ({
    skill: group.skill,
    score: Math.round(100 * group.weightedScore / group.weight),
    attempts: group.attempts,
    updatedAt: group.updatedAt,
  }));
}

function learningStreak(learning, time) {
  const dayLength = 86_400_000;
  const dates = [...Object.values(learning.completedAt), ...learning.attempts.map(attempt => attempt.createdAt)];
  const activeDays = new Set(dates.map(date => Math.floor(Date.parse(date) / dayLength)));
  let day = Math.floor(time / dayLength);
  if (!activeDays.has(day)) day -= 1;
  let streak = 0;
  while (activeDays.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

export function createApp({ store, origin, railwayIngress = false, mentor = null, now = Date.now } = {}) {
  const configured = origin ? new URL(origin) : null;
  if (configured && (configured.origin !== configured.href.slice(0, -1) || !['https:', 'http:'].includes(configured.protocol))) {
    throw new Error('ITVERSE_ORIGIN must be an http or https origin without a path.');
  }
  const secure = configured?.protocol === 'https:';
  const prefix = secure ? '__Host-' : '';
  const sessionName = prefix + 'itverse_session';
  const csrfName = prefix + 'itverse_browser';
  const csrfKey = store.getCsrfKey();
  let passwordChecks = 0;
  let activeMentorQuestions = 0;
  const assets = new Map([...staticFiles].map(([route, [type, file, filename]]) =>
    [route, { type, filename, data: readFileSync(new URL(file, import.meta.url)) }]));

  async function checkPassword(work) {
    if (passwordChecks >= 4) throw new RequestError(503, 'Sign-in is busy. Try again in a few seconds.');
    passwordChecks += 1;
    try {
      return await work();
    } finally {
      passwordChecks -= 1;
    }
  }

  const server = createServer(async (req, res) => {
    setHeaders(res, secure);
    const session = cookieValue(req.headers, sessionName);
    let browser = cookieValue(req.headers, csrfName);
    let user = null;
    let csrfToken = '';
    let message;
    function page(view, fields = {}, code = 200) {
      const output = renderPage(view, { user, tracks, csrfToken, message, mentorAvailable: Boolean(mentor), ...fields });
      res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : output);
    }

    function redirect(location) {
      res.writeHead(303, { Location: location });
      res.end();
    }

    try {
      const host = req.headers.host;
      if (railwayIngress && host === 'healthcheck.railway.app' && req.url === '/healthz' &&
          ['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(req.method === 'HEAD' ? undefined : 'ok\n');
        return;
      }
      const port = server.address()?.port;
      const allowedLocal = new Set(['127.0.0.1:' + port, 'localhost:' + port, '[::1]:' + port]);
      if (configured ? host !== configured.host : !allowedLocal.has(host)) {
        throw new RequestError(400, 'The request host is invalid.');
      }
      const requestOrigin = configured?.origin ?? 'http://' + host;
      if (!req.url?.startsWith('/') || req.url.startsWith('//')) throw new RequestError(400, 'The request path is invalid.');
      const url = new URL(req.url, requestOrigin);
      if (url.origin !== requestOrigin) throw new RequestError(400, 'The request path is invalid.');
      const path = url.pathname;
      if (!['GET', 'HEAD', 'POST'].includes(req.method)) {
        res.setHeader('Allow', 'GET, HEAD, POST');
        throw new RequestError(405, 'This request method is unsupported.');
      }

      if (req.method !== 'POST' && assets.has(path)) {
        const asset = assets.get(path);
        if (asset.filename) res.setHeader('Content-Disposition', 'attachment; filename="' + asset.filename + '"');
        res.writeHead(200, { 'Content-Type': asset.type, 'Cache-Control': 'public, max-age=300' });
        res.end(req.method === 'HEAD' ? undefined : asset.data);
        return;
      }
      if (req.method !== 'POST' && path === '/study/playground-frame') {
        res.setHeader('Content-Security-Policy', framePolicy);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(req.method === 'HEAD' ? undefined : framePage);
        return;
      }
      if (req.method !== 'POST' && path === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(req.method === 'HEAD' ? undefined : 'ok\n');
        return;
      }
      if (req.method !== 'POST' && path === '/robots.txt') {
        const body = configured ?
          'User-agent: *\nDisallow: /dashboard\nDisallow: /profile\nDisallow: /login\nDisallow: /register\nSitemap: ' +
            configured.origin + '/sitemap.xml\n' :
          'User-agent: *\nDisallow: /\n';
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      }
      if (req.method !== 'POST' && path === '/sitemap.xml') {
        const entries = sitemapPaths.map(path => '<url><loc>' + requestOrigin + path + '</loc></url>').join('\n');
        res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
        res.end(req.method === 'HEAD' ? undefined :
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            entries + '\n</urlset>\n');
        return;
      }
      const practiceDownload = /^\/arcade\/([a-z0-9-]+)\/(kit|starter)$/.exec(path);
      if (practiceDownload && req.method !== 'POST') {
        const [, id, resource] = practiceDownload;
        const project = getArcadeGame(id)?.challenge;
        if (project && (resource === 'starter' || project.execution === 'local')) {
          const filename = resource === 'starter' ? project.filename : id + '.mjs';
          const content = resource === 'starter' ? project.starter : practiceKit + '\nrunPracticeKit(' + JSON.stringify({
            runtime: project.runtime, filename: project.filename, standard: project.standard,
            starter: project.starter, cases: project.cases,
          }) + ', process.argv.slice(2));\n';
          res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
          res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(req.method === 'HEAD' ? undefined : content);
          return;
        }
      }

      user = session ? store.getSession(session) : null;
      if (!browser && req.method !== 'POST') {
        browser = randomBytes(32).toString('base64url');
        setCookie(res, csrfName, browser, SESSION_MAX_AGE_SECONDS, secure);
      }
      csrfToken = createHmac('sha256', csrfKey).update(browser + ':' + session).digest('base64url');

      const queryMessage = url.searchParams.get('notice');
      message = Object.hasOwn(messages, queryMessage) ? messages[queryMessage] : undefined;
      const trackMatch = /^\/tracks\/([a-z0-9-]+)$/.exec(path);
      const lessonMatch = /^\/lessons\/([a-z0-9-]+)(?:\/(complete|bookmark|note|quiz))?$/.exec(path);
      const lesson = lessonMatch && getLesson(lessonMatch[1]);
      const track = lesson ? getTrack(lesson.trackId) :
        trackMatch && getTrack(trackMatch[1]);
      const action = lessonMatch?.[2];
      const gameMatch = /^\/arcade\/([a-z0-9-]+)$/.exec(path);
      const game = gameMatch && getArcadeGame(gameMatch[1]);
      const getArcade = () => arcadeSummary(user ? store.getArcade(user.id) : { progress: [], activity: [] }, now());
      function gamePage(arcade, extras = {}, status = 200) {
        return page('arcade-game', { game, arcade, state: arcade.states.get(game.id), arcadeNow: now(),
          unlocked: !user || isUnlocked(game, arcade.states), ...extras }, status);
      }

      if (req.method !== 'POST') {
        if (path === '/') return page('home');
        if (path === '/learn') return page('learn', {
          catalog: catalogView(url.searchParams), learning: user ? store.getLearning(user.id) : null,
          learningMode: ['traditional', 'combined'].includes(url.searchParams.get('mode'))
            ? url.searchParams.get('mode') : user && getArcade().mode === 'traditional' ? 'traditional' : 'combined',
        });
        if (path === '/arcade') {
          const arcade = getArcade();
          const completed = new Set(user ? store.getLearning(user.id).completed : []);
          const rewards = tracks.filter(course => {
            const games = arcadeGames.filter(item => item.group === course.id);
            return games.length && games.every(item => arcade.states.get(item.id)?.mastered) &&
              course.lessons.every(item => completed.has(item.id));
          });
          return page('arcade', { arcade, filters: url.searchParams, rewards });
        }
        if (path === '/arcade/leaderboard') return page('arcade-leaderboard', { rankings: store.getArcadeRankings(arcadeRevisions), arcade: getArcade() });
        if (game) return gamePage(getArcade());
        if (path === '/protocols') return page('protocols', {
          search: (url.searchParams.get('q') ?? '').trim().slice(0, 80),
          stage: url.searchParams.get('stage'),
        });
        if (path === '/configurations') return page('configurations', {
          search: (url.searchParams.get('q') ?? '').trim().slice(0, 80),
          platformFilter: url.searchParams.get('platform'),
        });
        if (path === '/standards') return page('standards', { search: (url.searchParams.get('q') ?? '').trim().slice(0, 80) });
        if (path === '/tools/osi') return page('osi-tool');
        if (path === '/visuals') return page('visual-index', { visualFilters: url.searchParams });
        if (path === '/coverage') return page('coverage-index');
        if (path === '/curriculum-map') return page('scope-map', { scopeFilters: url.searchParams });
        if (path === '/start') return page('guided-start', { guidedFilters: url.searchParams });
        if (path === '/concept-map') return page('concept-map', { guidedFilters: url.searchParams });
        if (path === '/studio/network') return page('network-studio', { studioFilters: url.searchParams });
        if (path === '/c-workshop') return page('c-workshop', { workshopFilters: url.searchParams });
        if (path === '/interview') return page('interview', { interviewFilters: url.searchParams });
        if (path === '/visual-inventory') return page('visual-inventory', { inventoryFilters: url.searchParams });
        if (path === '/language-reference') return page('language-reference', { referenceFilters: url.searchParams });
        if (path === '/practice-lab') return page('practice-lab', { practiceLabFilters: url.searchParams });
        if (path === '/language-workshops') return page('language-workshops', { languageWorkshopFilters: url.searchParams });
        if (path === '/glossary') return page('glossary', { glossaryFilters: url.searchParams });
        if (path === '/coverage/checklist.json') {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': 'attachment; filename="itverse-curriculum-checklist.json"' });
          return res.end(req.method === 'HEAD' ? undefined : JSON.stringify(coverageReport()));
        }
        if (path === '/coverage/computer-science') {
          const checklist = getChecklist('computer-science');
          return checklist ? page('cs-coverage', { checklist, coverageFilters: url.searchParams }) : page('not-found', {}, 404);
        }
        const visualMatch = /^\/visuals\/([a-z0-9-]+)$/.exec(path);
        if (visualMatch) {
          const visual = getVisual(visualMatch[1]);
          return visual ? page('visual', { visual, lesson: getLesson(visual.lessonId) }) : page('not-found', {}, 404);
        }
        const coverageMatch = /^\/tracks\/([a-z0-9-]+)\/coverage$/.exec(path);
        if (coverageMatch) {
          const evidence = trackEvidence(coverageMatch[1]);
          return evidence ? page('track-coverage', { evidence, coverageFilters: url.searchParams }) : page('not-found', {}, 404);
        }
        if (path === '/captures') return page('captures');
        if (path === '/mentor') {
          const mentorLesson = getLesson(url.searchParams.get('lesson'));
          return page('mentor', { mentorLesson });
        }
        const packetMatch = /^\/tools\/packet\/([a-z0-9-]+)$/.exec(path);
        if (packetMatch) {
          const layout = getLayout(packetMatch[1]);
          return layout ? page('packet-tool', { layout }) : page('not-found', {}, 404);
        }
        if (path === '/practice') return page('practice', {
          trackFilter: url.searchParams.get('track'),
          levelFilter: url.searchParams.get('level'),
        });
        const guideMatch = /^\/protocols\/([a-z0-9-]+)$/.exec(path);
        if (guideMatch) {
          const guide = getProtocol(guideMatch[1]);
          return guide ? page('protocol', { guide }) : page('not-found', {}, 404);
        }
        const projectMatch = /^\/practice\/([a-z0-9-]+)(\/download)?$/.exec(path);
        if (projectMatch) {
          const project = getProject(projectMatch[1]);
          if (!project) return page('not-found', {}, 404);
          if (!projectMatch[2]) return page('project', { project, track: getTrack(project.trackId), studyMode: studyMode(url.searchParams.get('mode')) });
          res.writeHead(200, {
            'Content-Type': 'text/plain; charset=utf-8',
            'Content-Disposition': 'attachment; filename="' + project.filename + '"',
          });
          return res.end(req.method === 'HEAD' ? undefined : project.code);
        }
        if (path === '/privacy') return page('privacy');
        if (path === '/login' || path === '/register') return user ? redirect('/dashboard') : page(path.slice(1));
        if (path === '/dashboard' || path === '/profile') {
          if (!user) return redirect('/login');
          const learning = store.getLearning(user.id);
          const time = now();
          return page(path.slice(1), {
            learning,
            recommendation: careerRecommendation(learning),
            readiness: readiness(learning, time),
            streak: learningStreak(learning, time), arcade: getArcade(),
          });
        }
        if (trackMatch && track) return page('track', { track, learning: user ? store.getLearning(user.id) : null,
          arcade: user ? getArcade() : null });
        if (lesson && !action) {
          const prefetch = req.headers['sec-purpose']?.includes('prefetch') || req.headers.purpose === 'prefetch';
          if (user && req.method === 'GET' && !prefetch && req.headers['sec-fetch-site'] !== 'cross-site') {
            store.recordLessonOpen(user.id, lesson.id);
          }
          return page('lesson', { track, lesson, studyMode: studyMode(url.searchParams.get('mode')),
            learning: user ? store.getLearning(user.id) : null });
        }
        if (lesson && action === 'quiz') {
          if (!user) return redirect('/login');
          const difficulty = url.searchParams.get('difficulty') ?? 'beginner';
          const questions = quizQuestions(lesson, difficulty).map(({ id, prompt, options, type }) => ({ id, prompt, options, type }));
          if (questions.length) return page('quiz', { track, lesson, difficulty, questions });
        }
        return page('not-found', {}, 404);
      }

      if ((req.headers.origin && req.headers.origin !== requestOrigin) || req.headers['sec-fetch-site'] === 'cross-site') {
        throw new RequestError(403, 'This form must be submitted from ITVerse.');
      }
      const form = await readForm(req);
      if (!browser || !sameToken(form.get('_csrf'), csrfToken)) {
        throw new RequestError(403, 'This form has expired. Reload the page and try again.');
      }

      if (path === '/register' || path === '/login') {
        if (user) return redirect('/dashboard');
        const registering = path === '/register';
        const email = normalizeEmail(form.get('email'));
        const password = form.get('password');
        const name = (form.get('name') ?? '').trim();
        const view = path.slice(1);
        if (!email || !isValidPassword(password, registering ? 12 : 1) ||
            (registering && (!name || name.length > 80 || /\p{Cc}/u.test(name)))) {
          return page(view, { error: registering ? 'Enter a name, a valid email address and a password of 12–128 characters.' : 'Enter a valid email address and password.' }, 422);
        }
        const forwarded = railwayIngress && req.headers['x-real-ip'];
        const address = forwarded && isIP(forwarded) ? forwarded : req.socket.remoteAddress ?? 'unknown';
        if (!store.allowAuthAttempt('address:' + address, 60) || !store.allowAuthAttempt('identity:' + email)) {
          res.setHeader('Retry-After', '900');
          return page(view, { error: 'Too many attempts. Try again in 15 minutes.' }, 429);
        }
        const account = await checkPassword(() => registering ?
          store.register(email, password, name) : store.authenticate(email, password));
        if (!account) return page(view, { error: registering ? 'Unable to create an account with these details. Try signing in.' : 'The email or password was incorrect.' }, 422);
        setCookie(res, sessionName, store.createSession(account.id), SESSION_MAX_AGE_SECONDS, secure);
        return redirect('/dashboard');
      }

      if (game) {
        const arcade = getArcade();
        if (user && !isUnlocked(game, arcade.states)) return gamePage(arcade, {}, 403);
        const step = form.get('step');
        const time = now();
        const perform = stored => {
          if (form.get('revision') !== String(game.revision) || stored?.revision > game.revision) return null;
          const state = availableState(game, stored);
          if (String(state?.turn ?? 0) !== form.get('turn')) return null;
          const option = step === 'answer' && state ? readArcadeResponse(arcadeRounds(game, state)[state.round], form) : form.get('pace');
          return playArcadeTurn(game, state, step, time, option);
        };
        if (user) {
          const result = store.updateArcade(user.id, game.id, arcadeDay(time), perform);
          if (!result) return gamePage(getArcade(), { error: 'This move is incomplete or the game advanced in another tab. Check the current round.' }, 422);
          return redirect('/arcade/' + game.id + '#mission');
        }
        const token = form.get('guest');
        const prior = readGuestArcade(csrfKey, browser, game, token);
        if ((token || step === 'resume') && !prior) {
          return gamePage(arcade, { guestExpired: true, error: 'This practice session has expired. Start a new run.' }, 403);
        }
        if (step === 'resume') {
          if (form.get('revision') !== String(game.revision)) {
            return gamePage(arcade, { guestExpired: true, error: 'This mission was updated. Start a new run.' }, 403);
          }
          return gamePage(arcade, { guest: token, state: prior });
        }
        const result = perform(prior);
        const state = result?.state ?? prior;
        const guest = state ? guestArcadeToken(csrfKey, browser, game, state) : '';
        return gamePage(arcade, { guest, state, error: result ? undefined : 'Complete the round to submit your answer.' }, result ? 200 : 422);
      }
      if (!user) return redirect('/login');
      if (path === '/arcade/preferences') {
        const preference = form.get('preference');
        const mode = form.get('mode');
        if (preference === 'mode' && arcadeModes.includes(mode)) {
          store.setArcadePreferences(user.id, { mode });
        } else if (preference === 'ranking' && [null, '1'].includes(form.get('public'))) {
          store.setArcadePreferences(user.id, { publicRank: form.get('public') === '1' });
        } else {
          throw new RequestError(422, 'Select a supported Arcade preference.');
        }
        return redirect('/arcade#preferences');
      }
      if (path === '/mentor') {
        const question = (form.get('question') ?? '').trim();
        const mentorLesson = getLesson(form.get('lesson'));
        if (!mentor) return page('mentor', { mentorLesson }, 503);
        if (!question || question.length > 800) {
          return page('mentor', { mentorLesson, error: 'Enter a question between 1 and 800 characters.' }, 422);
        }
        if (activeMentorQuestions >= 2) {
          res.setHeader('Retry-After', '5');
          return page('mentor', { question, mentorLesson, error: 'The mentor is busy. Try again in a few seconds.' }, 503);
        }
        if (!store.allowAuthAttempt('mentor:' + user.id, 10)) {
          res.setHeader('Retry-After', '900');
          return page('mentor', { question, mentorLesson, error: 'Question limit reached. Try again in 15 minutes.' }, 429);
        }
        activeMentorQuestions += 1;
        try {
          const response = await mentor.ask(question, { lessonId: mentorLesson?.id });
          return page('mentor', { question, mentorLesson, response });
        } catch {
          return page('mentor', { question, mentorLesson, error: 'The model is temporarily unavailable. Try again later.' }, 503);
        } finally {
          activeMentorQuestions -= 1;
        }
      }
      if (path === '/logout') {
        store.endSession(session);
        setCookie(res, sessionName, '', 0, secure);
        return redirect('/');
      }
      if (path === '/profile/delete') {
        const password = form.get('password');
        if (!store.allowAuthAttempt('identity:' + user.email) || !isValidPassword(password, 1) ||
            !(await checkPassword(() => store.authenticate(user.email, password)))) {
          return page('profile', { learning: store.getLearning(user.id), error: 'Unable to confirm your password. Try again later.' }, 422);
        }
        store.deleteAccount(user.id);
        setCookie(res, sessionName, '', 0, secure);
        return redirect('/?notice=deleted');
      }
      if (path === '/dashboard/goal') {
        const goal = form.get('goal');
        if (!getTrack(goal)) throw new RequestError(422, 'Select an available career path.');
        store.setGoal(user.id, goal);
        return redirect('/dashboard?notice=goal');
      }
      if (!lesson || !action) return page('not-found', {}, 404);

      const lessonPath = '/lessons/' + lesson.id;
      function lessonNotice(notice) {
        const query = new URLSearchParams({ notice });
        const mode = studyMode(url.searchParams.get('mode'));
        if (mode) query.set('mode', mode);
        return redirect(lessonPath + '?' + query);
      }
      if (action === 'complete') {
        store.completeLesson(user.id, lesson.id);
        return lessonNotice('completed');
      }
      if (action === 'bookmark') {
        store.toggleBookmark(user.id, lesson.id);
        return lessonNotice('bookmark');
      }
      if (action === 'note') {
        const body = (form.get('body') ?? '').trim();
        if (body.length > 4_000 || body.includes('\0')) {
          throw new RequestError(422, 'Enter a plain text note of at most 4,000 characters.');
        }
        store.saveNote(user.id, lesson.id, body);
        return lessonNotice('note');
      }
      const difficulty = form.get('difficulty');
      if (!difficulties.includes(difficulty)) throw new RequestError(422, 'Select a supported difficulty.');
      const questions = quizQuestions(lesson, difficulty);
      if (!questions.length) throw new RequestError(422, 'This lesson has no questions at that level.');
      const result = gradeQuiz(questions, form);
      store.saveAttempt(user.id, {
        lessonId: lesson.id,
        revision: revisionFor(lesson),
        score: result.score,
        maxScore: result.maxScore,
        difficulty,
        skill: lesson.skill,
      });
      return page('result', { track, lesson, difficulty, result });
    } catch (error) {
      if (error instanceof RequestError) {
        if (error.status === 503) res.setHeader('Retry-After', '5');
        if (error.status === 413) {
          res.setHeader('Connection', 'close');
          req.resume();
        }
        return page('error', { error: error.message }, error.status);
      }
      console.error('ITVerse request failed', error);
      if (!res.headersSent) return page('error', { error: 'The server could not complete your request.' }, 500);
      res.end();
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 15_000;
  return server;
}
