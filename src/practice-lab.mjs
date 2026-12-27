import { readFileSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';
import { gradeMerge, orderedStream } from '../public/practice-lab.engine.js';

const directory = new URL('../curriculum/practice-lab/', import.meta.url);
const exercise = JSON.parse(readFileSync(new URL('merge.json', directory), 'utf8'));
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const nonempty = value => typeof value === 'string' && Boolean(value.trim());

function requireLab(condition, detail) {
  if (!condition) throw new Error('Practice lab · ' + detail);
}

function httpsReference(reference) {
  const url = URL.parse(reference?.url ?? '');
  return nonempty(reference?.title) && url?.protocol === 'https:' && !url.username && !url.password;
}

requireLab(exercise.version === 1 && slug.test(exercise.id) && nonempty(exercise.title) &&
  nonempty(exercise.goal) && Number.isSafeInteger(exercise.minutes) && exercise.minutes > 0, 'invalid exercise metadata');
requireLab(exercise.lessons.length > 0 && exercise.lessons.every(getLesson) &&
  exercise.references.length > 0 && exercise.references.every(httpsReference), 'missing lesson or source');

const caseIds = new Set();
for (const fixture of exercise.cases) {
  requireLab(slug.test(fixture.id) && !caseIds.has(fixture.id) && nonempty(fixture.title) &&
    nonempty(fixture.purpose) && orderedStream(fixture.left) && orderedStream(fixture.right) &&
    Array.isArray(fixture.expected) && fixture.expected.every(nonempty), 'invalid case ' + fixture.id);
  caseIds.add(fixture.id);
}
requireLab(caseIds.size >= 5 && gradeMerge(exercise.cases, {
  guard: 'both', order: 'earliest', tie: 'a', tail: 'append',
}).demonstrated, 'expected outputs disagree with the merge contract');

export const mergeLab = Object.freeze(exercise);
const reference = filename => readFileSync(new URL(filename, directory), 'utf8').trimEnd();
export const mergeSources = Object.freeze({ c: reference('merge.c'), python: reference('merge.py') });
