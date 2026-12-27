import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { getChecklist } from '../src/curriculum-coverage.mjs';

function aliasingTopic(getScope) {
  return getScope('python-developer').modules
    .find(module => module.id === 'collections-and-algorithms').topics
    .find(topic => topic.title === 'List mutation and aliasing');
}

async function copyCurriculum(t) {
  const directory = await mkdtemp(join(tmpdir(), 'itverse-review-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await Promise.all(['curriculum', 'src', 'networking-labs'].map(name => cp(
    new URL('../' + name, import.meta.url), join(directory, name), { recursive: true },
  )));
  return directory;
}

test('editing a reviewed exercise returns its topic to review', async t => {
  const reviewed = aliasingTopic(getChecklist);
  assert.equal(reviewed.state, 'complete');
  assert.deepEqual(reviewed.quality, { coverage: true, teaching: true, practical: true });

  const directory = await copyCurriculum(t);
  const trackFile = join(directory, 'curriculum/python-developer.json');
  const track = JSON.parse(await readFile(trackFile, 'utf8'));
  const lesson = track.lessons.find(lesson => lesson.id === reviewed.lesson.id);
  lesson.exercise = 'Try one different list operation.';
  await writeFile(trackFile, JSON.stringify(track));

  const copy = await import(pathToFileURL(join(directory, 'src/curriculum-coverage.mjs')).href);
  const changed = aliasingTopic(copy.getChecklist);
  assert.equal(changed.state, 'reviewing');
  assert.equal(changed.checks.exercise.state, 'needs-review');
  assert.ok(changed.checks.exercise.proof.note);
  assert.deepEqual(changed.quality, { coverage: false, teaching: false, practical: false });
  assert.equal(copy.getChecklist('python-developer').counts.complete, getChecklist('python-developer').counts.complete - 1);
});

test('a browser registration without assertions cannot approve a runnable example', async t => {
  const directory = await copyCurriculum(t);
  const reviewFile = join(directory, 'curriculum/topic-reviews/linked-web-2026-12-27.json');
  const review = JSON.parse(await readFile(reviewFile, 'utf8')).find(record => record.title === 'Fieldsets and legends');
  const lessonId = getChecklist('html-developer').modules.find(module => module.id === review.moduleId)
    .topics.find(topic => topic.title === review.title).lesson.id;
  const track = JSON.parse(await readFile(join(directory, 'curriculum/html-developer.json'), 'utf8'));
  const section = track.lessons.find(lesson => lesson.id === lessonId)
    .body.find(section => section.filename === review.checks.example.filename);
  const file = join(directory, 'curriculum/verification/browser-lessons.json');
  const registrations = JSON.parse(await readFile(file, 'utf8'));
  const matches = registrations.filter(entry => entry.lessonId === lessonId && entry.title === section.title);
  assert.ok(matches.length > 0);
  for (const match of matches) match.checks = [];
  await writeFile(file, JSON.stringify(registrations));

  const copy = await import(pathToFileURL(join(directory, 'src/curriculum-coverage.mjs')).href);
  assert.equal(copy.topicReviewFingerprint(review), null);
  const changed = copy.getChecklist('html-developer').modules.find(module => module.id === review.moduleId)
    .topics.find(topic => topic.title === review.title);
  assert.equal(changed.state, 'reviewing');
  assert.equal(changed.quality.practical, false);
});
