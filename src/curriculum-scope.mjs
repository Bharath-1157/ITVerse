import { readFileSync } from 'node:fs';
import { getLesson, getStudyLessons, getTrack, tracks } from './curriculum.mjs';
import { getChecklist } from './curriculum-coverage.mjs';
import { getProtocol, protocols } from './field-guides.mjs';

const directory = new URL('../curriculum/scope/', import.meta.url);
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const layers = ['Physical', 'Link', 'Internet', 'Transport', 'Session and security', 'Application', 'Cross-layer'];
export const scopeStatuses = Object.freeze({ 'in-progress': 'In progress', planned: 'Planned' });

function check(valid, context) {
  if (!valid) throw new Error('Invalid curriculum scope entry: ' + context);
}

const text = value => typeof value === 'string' && Boolean(value.trim());
const https = value => {
  const url = URL.parse(value);
  return url?.protocol === 'https:' && !url.username && !url.password;
};

function readRegistry(file, map) {
  const data = JSON.parse(readFileSync(new URL(file, directory), 'utf8'));
  const ids = new Set();
  check(Array.isArray(data) && data.length > 0, file);
  const entries = data.map(entry => {
    const { id, title, next, prerequisite } = entry;
    check(slug.test(id) && !ids.has(id) && text(title) && text(next) &&
      (prerequisite === undefined || getLesson(prerequisite)), file + ' / ' + id);
    ids.add(id);
    return Object.freeze(map(entry));
  });
  return Object.freeze(entries);
}

export const languageScope = readRegistry('languages.json', entry => {
  const track = getTrack(entry.id);
  check((!track || track.icon !== 'network') && text(entry.comparison) &&
    Array.isArray(entry.paradigms) && entry.paradigms.length > 0 && entry.paradigms.every(text) &&
    (entry.source === undefined || https(entry.source)) && (track || entry.prerequisite), entry.id);
  return {
    ...entry,
    status: track ? 'in-progress' : 'planned',
    lessons: track?.lessons.length,
    coverage: track ? getChecklist(track.id).counts : null,
    start: track ? getStudyLessons(track.id)[0]?.id : null,
  };
});

export const protocolScope = readRegistry('protocols.json', entry => {
  const guide = getProtocol(entry.guide ?? entry.id);
  check(layers.includes(entry.layer) && text(entry.family) &&
    (entry.guide === undefined || guide) && (entry.lesson === undefined || getLesson(entry.lesson)) &&
    (entry.historical === undefined || typeof entry.historical === 'boolean') &&
    (guide || entry.lesson || entry.prerequisite), entry.id);
  return {
    ...entry,
    guide: guide?.id ?? null,
    status: guide || entry.lesson ? 'in-progress' : 'planned',
  };
});

for (const track of tracks.filter(track => track.icon !== 'network')) {
  check(languageScope.some(entry => entry.id === track.id), track.id + ' missing from language scope');
}
for (const guide of protocols) {
  check(protocolScope.some(entry => entry.guide === guide.id), guide.id + ' missing from protocol scope');
}

export const sharedFoundations = Object.freeze([
  { title: 'Write, run, and trace a program', lessonId: 'c-build-functions' },
  { title: 'Represent values and choose types', lessonId: 'c-types-conversions' },
  { title: 'Follow object lifetimes and references', lessonId: 'c-storage-duration-map' },
  { title: 'Distinguish file, data, and validation errors', lessonId: 'python-files-errors' },
  { title: 'Check a program at its boundaries', lessonId: 'c-testing-checks' },
  { title: 'Follow data across a network', lessonId: 'network-packet-journey' },
].map(({ title, lessonId }) => {
  check(getLesson(lessonId), lessonId);
  return { title, lessonId };
}));

const distinct = values => [...new Set(values)].sort((left, right) => left.localeCompare(right));

export function scopeView(params) {
  const kind = params.get('kind') === 'protocols' ? 'protocols' : 'languages';
  const protocol = kind === 'protocols';
  const registry = protocol ? protocolScope : languageScope;
  const query = (params.get('q') ?? '').trim().slice(0, 80);
  const terms = query.toLowerCase().split(/\s+/u).filter(Boolean);
  const status = Object.hasOwn(scopeStatuses, params.get('status')) ? params.get('status') : '';
  const families = protocol ? distinct(registry.map(entry => entry.family)) : [];
  const paradigms = protocol ? [] : distinct(registry.flatMap(entry => entry.paradigms));
  const layer = protocol && layers.includes(params.get('layer')) ? params.get('layer') : '';
  const family = families.includes(params.get('family')) ? params.get('family') : '';
  const paradigm = paradigms.includes(params.get('paradigm')) ? params.get('paradigm') : '';
  const prerequisites = [...new Set(registry.map(entry => entry.prerequisite).filter(Boolean))]
    .map(getLesson).sort((left, right) => left.title.localeCompare(right.title));
  const prerequisite = prerequisites.some(lesson => lesson.id === params.get('prerequisite')) ?
    params.get('prerequisite') : '';
  const matches = registry.filter(entry => {
    const searchable = [entry.title, entry.id, entry.family, entry.layer, entry.next, entry.comparison,
      ...(entry.paradigms ?? [])].filter(Boolean).join(' ').toLowerCase();
    return terms.every(term => searchable.includes(term)) &&
      (!status || entry.status === status) && (!layer || entry.layer === layer) &&
      (!family || entry.family === family) && (!paradigm || entry.paradigms.includes(paradigm)) &&
      (!prerequisite || entry.prerequisite === prerequisite);
  });
  const pageSize = 24;
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const rawPage = params.get('page') ?? '';
  const page = /^\d+$/u.test(rawPage) ? Math.min(Math.max(Number(rawPage), 1), pages) : 1;
  return {
    kind, protocol, query, status, layer, family, paradigm, prerequisite, prerequisites,
    layers: protocol ? layers : [], families, paradigms, page, pages,
    total: matches.length, entries: matches.slice((page - 1) * pageSize, page * pageSize),
    filtered: Boolean(query || status || layer || family || paradigm || prerequisite),
  };
}
