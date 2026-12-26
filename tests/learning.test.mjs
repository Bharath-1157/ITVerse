import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createApp } from '../src/app.mjs';
import { getLesson, getStudyLessons, getSyllabus, tracks } from '../src/curriculum.mjs';
import { trackEvidence, visualsForLesson } from '../src/learning-evidence.mjs';
import { protocols, projects } from '../src/field-guides.mjs';
import { openStore } from '../src/store.mjs';
import { createBackup } from '../scripts/backup-sqlite.mjs';

function browser(origin) {
  const cookies = new Map();

  async function request(path, options = {}) {
    const headers = new Headers(options.headers);
    headers.set('Cookie', [...cookies].map(([key, value]) => key + '=' + value).join('; '));
    const response = await fetch(origin + path, { ...options, headers, redirect: 'manual' });
    for (const cookie of response.headers.getSetCookie()) {
      const [name, value] = cookie.split(';')[0].split('=');
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    }
    return { headers: response.headers, status: response.status, body: await response.text() };
  }

  return {
    get: request,
    async post(path, source, data = {}, headers = {}) {
      const token = source?.body.match(/name="_csrf" value="([A-Za-z0-9_-]{43})"/)?.[1];
      return request(path, {
        method: 'POST',
        headers: { Origin: origin, ...headers },
        body: new URLSearchParams({ ...(token ? { _csrf: token } : {}), ...data }),
      });
    },
  };
}

function assertRedirect(response, destination) {
  assert.equal(response.status, 303, response.body);
  assert.equal(response.headers.get('location'), destination);
}

test('learner can study, save progress, take a quiz and manage their account', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'itverse-test-'));
  const database = join(directory, 'learning.sqlite');
  const store = openStore(database);
  const server = createApp({ store });
  t.after(async () => {
    if (server.listening) await new Promise(resolve => server.close(resolve));
    store.close();
    await rm(directory, { recursive: true, force: true });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const learner = browser(origin);
  const secondLearner = browser(origin);
  const password = 'local fixture password 123';
  const python = tracks.find(track => track.id === 'python-developer');
  const lesson = getLesson(python.lessons[0].id);
  const path = '/lessons/' + lesson.id;
  const account = { name: 'Jamie Learner', email: 'jamie@example.test', password };

  const home = await learner.get('/');
  assert.equal(home.status, 200);
  assert.match(home.body, /ITVerse/);
  assert.match(home.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const runner = await learner.get('/study/playground-frame');
  assert.equal(runner.status, 200);
  assert.match(runner.headers.get('content-security-policy'), /sandbox allow-scripts/);
  assert.match(runner.headers.get('content-security-policy'), /connect-src 'none'/);
  assert.match(runner.headers.get('content-security-policy'), /frame-ancestors 'self'/);
  assert.equal((await learner.get('/app.css')).status, 200);
  assert.equal((await learner.get('/theme.js')).status, 200);
  const packetCapture = await learner.get('/labs/ospf/hello-sample.pcap', { method: 'HEAD' });
  assert.equal(packetCapture.status, 200);
  assert.equal(packetCapture.headers.get('content-disposition'), 'attachment; filename="hello-sample.pcap"');
  const realCapture = await learner.get('/captures/packet-foundations/download', { method: 'HEAD' });
  assert.equal(realCapture.status, 200);
  assert.equal(realCapture.headers.get('content-disposition'), 'attachment; filename="foundations.pcap"');
  const ospfCapture = await learner.get('/captures/ospf-live-link/download', { method: 'HEAD' });
  assert.equal(ospfCapture.status, 200);
  assert.equal(ospfCapture.headers.get('content-disposition'), 'attachment; filename="ospf-link.pcapng"');
  assert.match((await learner.get('/lessons/network-ospf')).body, /href="\/captures#ospf-live-link"/);
  assert.match((await learner.get('/captures')).body, /Refusal with healthy IP reachability/);
  assert.match((await learner.get('/tools/osi')).body, /Follow one request through the OSI layers/);
  assert.match((await learner.get('/tools/packet/ipv4')).body, /ip\.hdr_len/);
  assert.match((await learner.get('/tools/packet/icmp-pmtu')).body, /Inspect frame 73/);
  assert.equal((await learner.get('/tools/packet/missing')).status, 404);
  assert.match((await learner.get('/mentor')).body, /no inference model connected/);
  assert.equal((await learner.get('/learn')).status, 200);
  const pythonSearch = await learner.get('/learn?area=programming&track=python-developer&q=generator');
  assert.equal(pythonSearch.status, 200);
  assert.match(pythonSearch.body, /value="python-developer" selected/);
  assert.match(pythonSearch.body, /\/lessons\/python-generator-frame-visual/);
  assert.doesNotMatch(pythonSearch.body, /href="\/lessons\/(?:c-|network-)/);
  const layerTwo = await learner.get('/learn?area=networking&q=L2');
  assert.equal(layerTwo.status, 200);
  assert.match(layerTwo.body, /Spanning Tree and loop free forwarding/);
  assert.doesNotMatch(layerTwo.body, /C Programming/);
  const cCourse = await learner.get('/tracks/c-developer');
  assert.match(cCourse.body, /Published lessons/);
  assert.match((await learner.get('/tracks/cpp-developer')).body, /module-class-design/);
  assert.match(cCourse.body, /\/lessons\/c-project-study-log/);
  const cConversions = await learner.get('/lessons/c-types-conversions');
  assert.equal(cConversions.status, 200);
  assert.match(cConversions.body, /24 min with practice/);
  assert.match(cConversions.body, /About 10 min to read and trace, plus 14 min for hands-on practice/);
  assert.match(cConversions.body, /division\.c/);
  assert.match(cConversions.body, /progress\.c/);
  assert.match(cConversions.body, /Expected program output/);
  assert.match(cConversions.body, /Compile and run locally/);
  assert.match(cConversions.body, /checked_add\.c/);
  assert.equal((cConversions.body.match(/<summary>Worked solution<\/summary>/g) ?? []).length, 4);
  assert.equal((await learner.get('/visuals/c-conversion-order')).status, 200);
  assert.match((await learner.get('/lessons/network-services')).body,
    /networking-labs\/dns-tcp-fallback/);
  assert.match((await learner.get('/lessons/network-switch-forwarding')).body, /data-switch-lab/);
  assert.equal((await learner.get('/switch-lab.js')).status, 200);
  const protocolIndex = await learner.get('/protocols?q=LACP');
  assert.match(protocolIndex.body, /href="\/protocols\/lacp"/);
  const ethernet = await learner.get('/protocols/ethernet');
  assert.equal(ethernet.status, 200);
  assert.match(ethernet.body, /Wire format/);
  assert.match(ethernet.body, /Commands and configuration/);
  assert.match(ethernet.body, /Calculate Ethernet frame size/);
  assert.equal((await learner.get('/frame-size.js')).status, 200);
  const rfc = await learner.get('/standards?q=RFC+9293');
  assert.equal(rfc.status, 200);
  assert.match(rfc.body, /rfc-editor.org\/info\/rfc9293\//);
  assert.match(rfc.body, /href="\/protocols\/tcp"/);
  assert.match((await learner.get('/practice')).body, /\/practice\/rust-developer/);
  const beginnerCProjects = await learner.get('/practice?track=c-developer&level=beginner');
  assert.match(beginnerCProjects.body, /\/practice\/c-developer/);
  assert.doesNotMatch(beginnerCProjects.body, /href="\/practice\/rust-developer/);
  assert.match((await learner.get('/tracks/c-developer')).body, /\/practice\?track=c-developer/);
  const commandSearch = await learner.get('/configurations?q=show+ip+ospf+neighbor');
  assert.equal(commandSearch.status, 200);
  assert.match(commandSearch.body, /show ip ospf neighbor/);
  assert.match(commandSearch.body, /\/protocols\/ospfv2#configuration/);
  const workerProject = await learner.get('/practice/go-developer-ordered-worker-report');
  assert.equal(workerProject.status, 200);
  assert.match(workerProject.body, /Test cases \(6\)/);
  assert.match(workerProject.body, /malformed reading after valid reading/);
  assert.match(workerProject.body, /invalid reading 2/);
  assert.match(workerProject.body, /Exit status/);
  const filterProject = await learner.get('/practice/javascript-developer-stage4-incident-filter');
  assert.match(filterProject.body, /Browser checks \(9\)/);
  const packaging = await learner.get('/lessons/python-package-build-release');
  assert.match(packaging.body, /data-filename="pyproject\.toml"/);
  const project = await learner.get('/practice/c-developer/download');
  assert.equal(project.headers.get('content-disposition'), 'attachment; filename="measure.c"');
  assert.match(project.body, /parse_measurement/);
  for (const guide of protocols) {
    const response = await learner.get('/protocols/' + guide.id);
    assert.equal(response.status, 200, guide.title);
    assert.match(response.body, /Check your result/);
  }
  for (const sample of projects) {
    const response = await learner.get('/practice/' + sample.id + '/download');
    assert.equal(response.status, 200, sample.title);
    assert.equal(response.body, sample.code);
  }
  assert.equal((await learner.get('/privacy')).status, 200);
  assert.equal((await learner.get('/tracks/' + python.id)).status, 200);
  assert.equal((await learner.get('/lessons/missing')).status, 404);
  assert.equal((await learner.get(path)).status, 200);
  assertRedirect(await learner.get('/dashboard'), '/login');
  assertRedirect(await learner.get(path + '/quiz'), '/login');

  const registration = await learner.get('/register');
  assert.equal((await learner.post('/register', null, account)).status, 403);
  assert.equal((await learner.post('/register', registration, account, { Origin: 'https://other.example.test' })).status, 403);
  assertRedirect(await learner.post('/register', registration, account), '/dashboard');
  const dashboard = await learner.get('/dashboard');
  assert.match(dashboard.body, /Jamie Learner/);
  assertRedirect(await learner.post('/dashboard/goal', dashboard, { goal: python.id }), '/dashboard?notice=goal');

  const note = 'Private note <script>alert("test")</script>';
  const lessonPage = await learner.get(path);
  assertRedirect(await learner.post(path + '/note', lessonPage, { body: note }), path + '?notice=note');
  assertRedirect(await learner.post(path + '/bookmark', lessonPage), path + '?notice=bookmark');
  assertRedirect(await learner.post(path + '/complete', lessonPage), path + '?notice=completed');
  assertRedirect(await learner.post(path + '/complete', lessonPage), path + '?notice=completed');
  const savedLesson = await learner.get(path);
  assert.match(savedLesson.body, /Private note &lt;script&gt;/);
  assert.doesNotMatch(savedLesson.body, /<script>alert/);

  const quiz = await learner.get(path + '/quiz?difficulty=beginner');
  assert.equal(quiz.status, 200);
  const questions = lesson.questions.filter(question => question.difficulty === 'beginner');
  assert.ok(questions.length > 0);
  for (const question of questions) {
    assert.doesNotMatch(quiz.body, /Answer review/);
    assert.ok(quiz.body.includes('name="' + question.id + '"'));
  }
  assert.equal((await learner.post(path + '/quiz', quiz, { difficulty: 'beginner' })).status, 422);
  const answers = Object.fromEntries(questions.map(question => [question.id, String(question.answer)]));
  const result = await learner.post(path + '/quiz', quiz, { difficulty: 'beginner', ...answers });
  assert.equal(result.status, 200);
  assert.match(result.body, /Answer review/);
  assert.match(result.body, /Correct/);
  assert.match((await learner.get('/dashboard')).body, /100%/);

  const captureLesson = getLesson('network-capture-failure-triage');
  const capturePath = '/lessons/' + captureLesson.id;
  const captureQuestions = captureLesson.questions.filter(question => question.difficulty === 'advanced');
  const checkboxes = captureQuestions.find(question => question.type === 'multi-select');
  assert.ok(checkboxes);
  const captureQuiz = await learner.get(capturePath + '/quiz?difficulty=advanced');
  assert.match(captureQuiz.body, /Select all that apply/);
  const captureAnswers = { difficulty: 'advanced' };
  for (const question of captureQuestions) {
    if (question.type === 'multi-select') {
      for (const index of question.answers) captureAnswers[question.id + '--' + index] = '1';
    } else {
      captureAnswers[question.id] = String(question.answer);
    }
  }
  const extra = checkboxes.options.findIndex((_, index) => !checkboxes.answers.includes(index));
  assert.notEqual(extra, -1);
  assert.equal((await learner.post(capturePath + '/quiz', captureQuiz, {
    ...captureAnswers, [checkboxes.id + '--' + extra]: '1',
  })).status, 200);
  assert.equal((await learner.post(capturePath + '/quiz', captureQuiz, captureAnswers)).status, 200);
  await learner.get(capturePath);
  await learner.get(path, { headers: { 'Sec-Purpose': 'prefetch' } });
  await learner.get(path, { method: 'HEAD' });
  assert.match((await learner.get('/dashboard')).body, /Resume Use a real capture/);

  const secondRegistration = await secondLearner.get('/register');
  assertRedirect(await secondLearner.post('/register', secondRegistration, {
    name: 'Robin Learner', email: 'robin@example.test', password,
  }), '/dashboard');
  assert.doesNotMatch((await secondLearner.get(path)).body, /Private note/);
  assert.doesNotMatch((await secondLearner.get('/dashboard')).body, /Jamie Learner/);

  const reopened = openStore(database);
  try {
    assert.deepEqual(reopened.getCsrfKey(), store.getCsrfKey());
    const saved = await reopened.authenticate(account.email, password);
    const learning = reopened.getLearning(saved.id);
    assert.equal(learning.goal, python.id);
    assert.deepEqual(learning.completed, [lesson.id]);
    assert.deepEqual(learning.bookmarks, [lesson.id]);
    assert.equal(learning.notes[lesson.id], note);
    assert.equal(learning.resumeLessonId, captureLesson.id);
    assert.equal(learning.attempts.length, 3);
    const pythonAttempt = learning.attempts.find(attempt => attempt.lessonId === lesson.id);
    assert.equal(pythonAttempt.score, questions.length);
    assert.equal(pythonAttempt.revision, String(lesson.revision ?? 1));
    assert.deepEqual(
      learning.attempts.filter(attempt => attempt.lessonId === captureLesson.id).map(attempt => attempt.score).sort(),
      [captureQuestions.length - 1, captureQuestions.length],
    );

    const snapshot = join(directory, 'snapshot.sqlite');
    await createBackup(database, snapshot);
    assert.equal((await stat(snapshot)).mode & 0o777, 0o600);
    await assert.rejects(createBackup(database, snapshot), { code: 'EEXIST' });
    const restored = openStore(snapshot);
    try {
      const restoredLearner = await restored.authenticate(account.email, password);
      assert.deepEqual(restored.getLearning(restoredLearner.id), learning);
    } finally {
      restored.close();
    }
  } finally {
    reopened.close();
  }

  assertRedirect(await learner.post('/logout', savedLesson), '/');
  assertRedirect(await learner.get('/dashboard'), '/login');
  const login = await learner.get('/login');
  assert.equal((await learner.post('/login', login, { email: account.email, password: 'incorrect' })).status, 422);
  assertRedirect(await learner.post('/login', login, { email: account.email, password }), '/dashboard');
  const profile = await learner.get('/profile');
  assertRedirect(await learner.post('/profile/delete', profile, { password }), '/?notice=deleted');
  assert.equal(await store.authenticate(account.email, password), null);
  assert.equal((await secondLearner.get('/dashboard')).status, 200);
});

test('each published lesson has traceable references and a quiz at every level', () => {
  assert.ok(tracks.length >= 2);
  for (const track of tracks) {
    const syllabus = getSyllabus(track.id);
    assert.ok(syllabus.modules.every(module => module.lessonIds.length > 0),
      track.title + ' must publish a lesson in every syllabus module');
    assert.deepEqual(syllabus.modules.flatMap(module => module.lessonIds).sort(), track.lessons.map(lesson => lesson.id).sort());
    const order = getStudyLessons(track.id).map(lesson => lesson.id);
    assert.deepEqual(order.toSorted(), track.lessons.map(lesson => lesson.id).sort());
    for (const lesson of track.lessons) {
      assert.equal(getLesson(lesson.id), lesson);
      for (const prerequisite of lesson.prerequisites ?? []) {
        assert.ok(order.indexOf(prerequisite) < order.indexOf(lesson.id), lesson.id + ' study prerequisite');
      }
      assert.ok(lesson.references.every(reference => URL.parse(reference.url)?.protocol === 'https:'));
      assert.deepEqual([...new Set(lesson.questions.map(question => question.difficulty))].sort(),
        ['advanced', 'beginner', 'interview']);
    }
  }
});

test('every published lesson has a timing breakdown, a walkthrough, and an executable exercise', async () => {
  const browserExamplesUrl = new URL('../curriculum/verification/browser-lessons.json', import.meta.url);
  const browserExamples = JSON.parse(await readFile(browserExamplesUrl, 'utf8'));
  const browserLessonIds = new Set();
  for (const example of browserExamples) {
    const lesson = getLesson(example.lessonId);
    assert.ok(lesson?.body.some(section => section.title === example.title && section.code),
      example.lessonId + ' browser example must resolve to a section with source code');
    assert.ok(example.checks.length > 0, example.lessonId + ' browser example checks');
    browserLessonIds.add(lesson.id);
  }
  for (const track of tracks) {
    const evidence = trackEvidence(track.id);
    assert.ok(evidence, track.id + ' concept inventory');
    assert.equal(evidence.modules.length, getSyllabus(track.id).modules.length);
    assert.ok(evidence.identified > evidence.modules.length);
    assert.ok(evidence.written > 0 && evidence.written <= evidence.identified);
    assert.ok(evidence.examples >= track.lessons.length, track.id + ' coverage includes browser fixtures');
    for (const lesson of track.lessons) {
      assert.ok(lesson.timing, lesson.id + ' study and practice timing');
      assert.ok(visualsForLesson(lesson.id).length > 0, lesson.id + ' walkthrough');
      assert.ok(lesson.body.some(section => section.example) || browserLessonIds.has(lesson.id),
        lesson.id + ' executable lesson fixture');
    }
  }
});

test('expanded courses have ordered study paths, worked challenges, and valid project links', () => {
  for (const trackId of [
    'c-developer', 'cpp-developer', 'python-developer', 'java-developer',
    'javascript-developer', 'typescript-developer', 'html-developer', 'css-developer',
    'sql-developer', 'bash-scripting', 'go-developer', 'rust-developer',
  ]) {
    const syllabus = getSyllabus(trackId);
    const lessons = getStudyLessons(trackId);
    assert.deepEqual(lessons.map(lesson => lesson.id), syllabus.modules.flatMap(module => module.lessonIds));
    for (const lesson of lessons) {
      assert.ok(lesson.objectives.length >= 3, lesson.id + ' learning objectives');
      assert.deepEqual(lesson.challenges.map(challenge => challenge.level).sort(),
        ['advanced', 'beginner', 'intermediate', 'interview'], lesson.id + ' challenge levels');
      for (const id of lesson.projectIds ?? []) {
        assert.ok(projects.some(project => project.trackId === trackId && project.id === id), lesson.id + ' project link');
      }
    }
  }
});
