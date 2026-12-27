import { readFileSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';

const directory = new URL('../curriculum/language-workshops/', import.meta.url);
const route = '/language-workshops';
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const validFile = /^[a-z0-9_]+\.(?:swift|rb|lua|kt|php|scala|dart|cs|exs|erl|hs|r)$/iu;
const hasText = value => typeof value === 'string' && Boolean(value.trim());
const list = (value, check) => Array.isArray(value) && value.length > 0 && value.every(check);

function requireContent(condition, resource) {
  if (!condition) throw new Error('Invalid language workshop: ' + resource);
}

function lessonWithCode(lesson) {
  const { example, practice } = lesson;
  requireContent(slug.test(lesson.id) &&
    [lesson.title, lesson.level, lesson.summary, example?.command, example?.output].every(hasText) &&
    Number.isSafeInteger(lesson.minutes) && lesson.minutes > 0 &&
    validFile.test(example?.file ?? '') &&
    list(lesson.sections, section => hasText(section.title) && hasText(section.text)), lesson.id);
  requireContent(list(lesson.fixtures, fixture =>
    Array.isArray(fixture.args) && fixture.args.every(arg => typeof arg === 'string') &&
    [fixture.stdout, fixture.stderr].every(line => typeof line === 'string') &&
    Number.isSafeInteger(fixture.status) && fixture.status >= 0 && fixture.status <= 125) &&
    lesson.fixtures[0].stdout === example.output && lesson.fixtures[0].status === 0 && lesson.fixtures[0].stderr === '',
  lesson.id + ' fixture');
  requireContent([practice?.prompt, practice?.extension].every(hasText) &&
    list(practice?.choices, choice => slug.test(choice.id) && hasText(choice.label) && hasText(choice.feedback)) &&
    practice.choices.length >= 2 && new Set(practice.choices.map(choice => choice.id)).size === practice.choices.length &&
    practice.choices.some(choice => choice.id === practice.answer), lesson.id + ' practice');
  const code = readFileSync(new URL(example.file, directory), 'utf8');
  requireContent(hasText(code), lesson.id + ' source');
  return Object.freeze({ ...lesson, example: Object.freeze({ ...example, code }) });
}

const records = JSON.parse(readFileSync(new URL('workshops.json', directory), 'utf8'));
requireContent(Array.isArray(records) && records.length > 0 && new Set(records.map(record => record.id)).size === records.length, 'language inventory');
export const languageWorkshops = Object.freeze(records.map(record => {
  const reference = URL.parse(record.reference ?? '');
  requireContent(slug.test(record.id) && [record.title, record.version, record.overview, record.setup].every(hasText) &&
    reference?.protocol === 'https:' && !reference.username && !reference.password && getLesson(record.prerequisite) &&
    Array.isArray(record.lessons) && record.lessons.length > 0 &&
    new Set(record.lessons.map(lesson => lesson.id)).size === record.lessons.length, record.id);
  return Object.freeze({ ...record, lessons: Object.freeze(record.lessons.map(lessonWithCode)) });
}));

export function languageWorkshopHref(language, lesson) {
  const params = new URLSearchParams({ language });
  if (lesson) params.set('lesson', lesson);
  return route + '?' + params.toString();
}

export function languageWorkshopSelection(filters) {
  const workshop = languageWorkshops.find(item => item.id === filters.get('language')) ?? languageWorkshops[0];
  const lesson = workshop.lessons.find(item => item.id === filters.get('lesson')) ?? workshop.lessons[0];
  const submitted = filters.get('language') === workshop.id && filters.get('lesson') === lesson.id ?
    lesson.practice.choices.find(item => item.id === filters.get('choice')) : undefined;
  return { workshop, lesson, submitted };
}
