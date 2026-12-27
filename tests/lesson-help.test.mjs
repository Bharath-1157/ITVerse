import assert from 'node:assert/strict';
import test from 'node:test';
import { getLesson } from '../src/curriculum.mjs';
import { lessonHelp } from '../src/guided-learning-view.mjs';
import { visualsForLesson } from '../src/learning-evidence.mjs';

const lesson = getLesson('c-types-conversions');
const visuals = visualsForLesson(lesson.id);
const path = `/lessons/${lesson.id}`;

test('lesson help uses existing prerequisites, objectives, and a diagram transcript', () => {
  const markup = lessonHelp(lesson, true, visuals, null);
  const frame = visuals[0].frames[0];

  assert.match(markup, /<summary>I’m stuck<\/summary>/);
  assert.ok(markup.includes('href="/lessons/c-build-functions"'));
  assert.ok(markup.includes(lesson.objectives[0]));
  assert.ok(markup.includes(frame.nodes[0].label));
  assert.ok(markup.includes(frame.caption));
  assert.ok(markup.includes('data-local-note'));
});

test('lesson help links to the relevant anchors from every study mode', () => {
  const visualAnchor = `#${visuals[0].id}`;
  const targets = [
    [null, visualAnchor, '#section-3', '#practice'],
    ['read', `${path}?mode=visual${visualAnchor}`, '#section-3', `${path}?mode=practice#practice`],
    ['visual', visualAnchor, `${path}?mode=read#section-3`, `${path}?mode=practice#practice`],
    ['practice', `${path}?mode=visual${visualAnchor}`, '#section-3', '#practice'],
  ];

  for (const [mode, ...links] of targets) {
    const markup = lessonHelp(lesson, false, visuals, mode);
    for (const link of links) {
      assert.ok(markup.includes(`href="${link}"`), `${mode ?? 'all'} must link to ${link}`);
    }
  }
});

test('lessons without prerequisites, diagrams, or code point to the lesson text and practice', () => {
  const firstLesson = {
    id: 'first-lesson',
    summary: 'Begin with the core idea.',
    body: [{ title: 'Core idea' }],
  };
  const markup = lessonHelp(firstLesson, false, [], 'practice');

  assert.match(markup, /href="\/lessons\/first-lesson\?mode=read#section-1">Reread Core idea/);
  assert.match(markup, /href="#practice">Try the practice exercise/);
  assert.doesNotMatch(markup, /See the walkthrough|Trace the example|diagram as text/);
});
