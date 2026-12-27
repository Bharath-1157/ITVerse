import { readFileSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';
import { getProtocol } from './field-guides.mjs';
import { matchesSearch, searchDocument, searchWords } from './search-terms.mjs';

export const interviewRoles = Object.freeze({
  systems: 'C, systems, and embedded',
  programming: 'General programming',
  backend: 'Backend development',
  networking: 'Networking and infrastructure',
});

export const interviewLevels = Object.freeze({
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
});

export const interviewKinds = Object.freeze({
  explain: 'Explain',
  prediction: 'Predict',
  debug: 'Debug',
  code: 'Write code',
  trace: 'Trace',
  tradeoff: 'Discuss a tradeoff',
  design: 'Design',
  'teach-back': 'Say it simply',
  behavior: 'Communication',
});

export const interviewDurations = Object.freeze({
  3: 'Up to 3 minutes',
  5: 'Up to 5 minutes',
  8: 'Up to 8 minutes',
});

const directory = new URL('../curriculum/interviews/', import.meta.url);
const list = JSON.parse(readFileSync(new URL('questions.json', directory), 'utf8'));
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const withText = (items, minimum = 1) => Array.isArray(items) && items.length >= minimum && items.every(hasText);

function checked(condition, question, description) {
  if (!condition) throw new Error('Invalid interview question ' + (question?.id ?? '(missing ID)') + '. ' + description);
}

function validReference(ref) {
  if (!hasText(ref?.title) || !hasText(ref.url)) return false;
  const url = URL.parse(ref.url);
  return url?.protocol === 'https:' && !url.username && !url.password;
}

function readExample(question) {
  const example = question.testedExample;
  if (!example) return null;
  checked(question.kind === 'code' && /^[a-z0-9_]+\.c$/u.test(example.filename) &&
    ['language', 'command', 'expected'].every(key => hasText(example[key])) &&
    hasText(question.sampleInput) && hasText(question.sampleOutput), question, 'Missing tested C example or sample I/O.');
  return Object.freeze({ ...example, code: readFileSync(new URL(example.filename, directory), 'utf8') });
}

const ids = new Set();
if (!Array.isArray(list) || list.length === 0) throw new Error('Missing interview bank.');

export const interviewQuestions = Object.freeze(list.map(question => {
  checked(typeof question?.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(question.id) &&
    !ids.has(question.id), question, 'Invalid or duplicate ID.');
  ids.add(question.id);
  checked(Object.hasOwn(interviewRoles, question.role) && Object.hasOwn(interviewLevels, question.level) &&
    Object.hasOwn(interviewKinds, question.kind) && Number.isSafeInteger(question.minutes) && question.minutes >= 1 &&
    question.minutes <= 20, question, 'Invalid role, level, kind, or duration.');
  checked(['title', 'prompt', 'shortAnswer', 'reasoning', 'followUp'].every(key => hasText(question[key])) &&
    withText(question.hints, 2) && ['core', 'detail', 'misconception'].every(key => hasText(question.rubric?.[key])),
    question, 'Missing response guidance.');
  checked(withText(question.lessonIds) && question.lessonIds.every(getLesson) &&
    (question.protocolIds === undefined || (withText(question.protocolIds) && question.protocolIds.every(getProtocol))),
    question, 'Missing or unknown prerequisite.');
  checked(Array.isArray(question.references) && question.references.every(validReference) &&
    (question.kind === 'behavior' || question.references.length > 0), question, 'Missing or invalid primary reference.');
  if (question.choices !== undefined) {
    checked(Array.isArray(question.choices) && question.choices.length >= 2 &&
      question.choices.every(choice => hasText(choice?.label) && hasText(choice.feedback) && typeof choice.correct === 'boolean') &&
      question.choices.filter(choice => choice.correct).length === 1, question, 'A choice activity requires exactly one correct option.');
  }
  const testedExample = readExample(question);
  checked(question.kind !== 'code' || testedExample, question, 'Missing tested code for a programming question.');
  return Object.freeze({ ...question, testedExample });
}));

const index = new Map(interviewQuestions.map(question => [question.id, searchDocument([
  question.title, question.prompt, interviewRoles[question.role], interviewLevels[question.level],
  interviewKinds[question.kind], ...question.lessonIds.map(id => getLesson(id).title),
  ...(question.protocolIds ?? []).map(id => getProtocol(id).title),
])]));

export const interviewHref = id => '/interview?question=' + encodeURIComponent(id) + '#' + encodeURIComponent(id);
export const interviewsForLesson = id => interviewQuestions.filter(question => question.lessonIds.includes(id));

export function interviewView(filters = new URLSearchParams()) {
  const selected = filters.get('question') ?? '';
  const query = (filters.get('q') ?? '').trim().slice(0, 80);
  const role = filters.get('role');
  const level = filters.get('level');
  const kind = filters.get('type');
  const time = filters.get('time');
  const chosen = {
    query,
    role: Object.hasOwn(interviewRoles, role) ? role : '',
    level: Object.hasOwn(interviewLevels, level) ? level : '',
    kind: Object.hasOwn(interviewKinds, kind) ? kind : '',
    time: Object.hasOwn(interviewDurations, time) ? time : '',
  };
  const terms = searchWords(query);
  const matching = interviewQuestions.filter(question =>
    (!chosen.role || question.role === chosen.role) &&
    (!chosen.level || question.level === chosen.level) &&
    (!chosen.kind || question.kind === chosen.kind) &&
    (!chosen.time || question.minutes <= Number(chosen.time)) &&
    (!query || (terms.length > 0 && matchesSearch(index.get(question.id), terms))),
  );
  const question = selected ? interviewQuestions.find(entry => entry.id === selected) : null;
  const next = question ? interviewQuestions[interviewQuestions.indexOf(question) + 1] : null;
  return {
    ...chosen,
    questions: selected ? (question ? [question] : []) : matching,
    focused: Boolean(question),
    next,
  };
}
