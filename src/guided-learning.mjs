import { readFileSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';
import { matchesSearch, searchDocument, searchWords } from './search-terms.mjs';

function read(name) {
  return JSON.parse(readFileSync(new URL('../curriculum/guided-learning/' + name + '.json', import.meta.url), 'utf8'));
}

const validId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const text = value => typeof value === 'string' && Boolean(value.trim());
function check(valid, label) {
  if (!valid) throw new Error('Invalid guided learning entry: ' + label);
}

export const regions = Object.freeze(read('regions').map(([id, title, summary]) => {
  check(validId.test(id) && text(title) && text(summary), id);
  return { id, title, summary };
}));
const regionIds = new Set(regions.map(region => region.id));
check(regionIds.size === regions.length, 'repeated region');

const conceptById = new Map();
export const concepts = Object.freeze(read('concepts').map(entry => {
  check(validId.test(entry.id) && !conceptById.has(entry.id) && regionIds.has(entry.region) &&
    [entry.title, entry.label, entry.outcome, entry.keywords].every(text) &&
    Array.isArray(entry.prerequisites) && entry.prerequisites.every(id => conceptById.has(id)), entry.id);
  const lesson = getLesson(entry.lesson);
  check(lesson, entry.id + ' missing canonical lesson');
  const concept = { ...entry, lesson };
  conceptById.set(entry.id, concept);
  return concept;
}));

const conceptsIndex = concepts.map(concept => ({
  concept,
  words: searchDocument([concept.title, concept.label, concept.outcome, concept.keywords, concept.lesson.title]),
}));

export const getConcept = id => conceptById.get(id);
export const conceptFollowers = id => concepts.filter(concept => concept.prerequisites.includes(id));

export const extensions = Object.freeze({
  workshop: { href: '/c-workshop', title: 'Experiment in the C Workshop' },
  network: { href: '/studio/network', title: 'Trace a packet in the Network Studio' },
  interview: { href: '/interview', title: 'Explain a system in Interview Prep' },
});

const checks = new Map(read('checks').map(entry => {
  const source = URL.parse(entry.source?.url ?? '');
  check(validId.test(entry.id) && conceptById.has(entry.concept) &&
    [entry.title, entry.prompt, entry.code, entry.hint, entry.recap, entry.source?.title].every(text) &&
    source?.protocol === 'https:' && !source.username && !source.password &&
    Array.isArray(entry.choices) && entry.choices.length >= 2 &&
    entry.choices.every(item => Array.isArray(item) && item.length === 2 && item.every(text)) &&
    Number.isInteger(entry.answer) && entry.answer >= 0 && entry.answer < entry.choices.length, entry.id);
  return [entry.id, entry];
}));

const pathIds = new Set();
export const paths = Object.freeze(read('paths').map(entry => {
  check(validId.test(entry.id) && !pathIds.has(entry.id) && text(entry.title) && text(entry.summary) &&
    Array.isArray(entry.concepts) && entry.concepts.length &&
    entry.concepts.every(id => conceptById.has(id)) && checks.has(entry.check) &&
    entry.concepts.includes(checks.get(entry.check).concept) && Object.hasOwn(extensions, entry.extension), entry.id);
  pathIds.add(entry.id);
  const ordered = new Set();
  function place(id) {
    conceptById.get(id).prerequisites.forEach(place);
    ordered.add(id);
  }
  entry.concepts.forEach(place);
  return { ...entry, concepts: [...ordered].map(getConcept) };
}));

const conversational = new Set(['why', 'did', 'does', 'how', 'a', 'the', 'my', 'is', 'it', 'do', 'can', 'choose', 'change', 'work']);
export function conceptSelection(params) {
  const query = (params.get('q') ?? '').trim().slice(0, 80);
  const region = regionIds.has(params.get('region')) ? params.get('region') : '';
  const words = searchWords(query);
  const meaningful = words.filter(word => !conversational.has(word));
  const wanted = meaningful.length ? meaningful : words;
  const matches = conceptsIndex.filter(({ concept, words }) => (!region || concept.region === region) &&
    (!query || wanted.length > 0 && matchesSearch(words, wanted))).map(({ concept }) => concept);
  const focus = matches.find(concept => concept.id === params.get('concept')) ?? matches[0];
  return { query, region, matches, focus };
}

export function guidedSelection(params) {
  const path = paths.find(entry => entry.id === params.get('goal'));
  const mode = ['practice', 'reference'].includes(params.get('mode')) ? params.get('mode') : 'guided';
  const pace = ['15', '30', '45'].includes(params.get('pace')) ? Number(params.get('pace')) : 30;
  const experience = params.get('experience') === 'some' ? 'some' : 'new';
  const exercise = path ? checks.get(path.check) : null;
  const value = params.get('answer') ?? '';
  const selected = /^[0-9]$/u.test(value) && exercise?.choices[Number(value)] ? Number(value) : null;
  return { path, mode, pace, experience, exercise, selected };
}

export const guidedChecks = Object.freeze([...checks.values()]);
