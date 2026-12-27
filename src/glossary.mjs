import { readFileSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';
import { getProtocol } from './field-guides.mjs';
import { matchesSearch, searchDocument, searchWords } from './search-terms.mjs';

export const glossaryGroups = Object.freeze({
  foundations: 'Programming foundations',
  c: 'C',
  networking: 'Networking',
});

function hasText(value) {
  return typeof value === 'string' && Boolean(value.trim());
}

function namedList(values, minimum = 0) {
  return Array.isArray(values) && values.length >= minimum && values.every(hasText) &&
    new Set(values).size === values.length;
}

function validReference(reference) {
  if (!hasText(reference?.title) || !hasText(reference.url) || !/^\d{4}-\d{2}-\d{2}$/u.test(reference.accessed)) {
    return false;
  }
  const accessed = Date.parse(reference.accessed);
  const url = URL.parse(reference.url);
  return Boolean(url?.protocol === 'https:' && !url.username && !url.password && Number.isFinite(accessed) &&
    new Date(accessed).toISOString().slice(0, 10) === reference.accessed);
}

const records = JSON.parse(readFileSync(new URL('../curriculum/glossary/terms.json', import.meta.url), 'utf8'));
if (!Array.isArray(records) || !records.length) throw new Error('Glossary requires an array of terms');

const ids = new Set();
const titles = new Set();
const glossaryDocuments = records.map(item => {
  if (typeof item?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(item.id) || ids.has(item.id) ||
    !Object.hasOwn(glossaryGroups, item.group) || !hasText(item.title) || titles.has(item.title.toLowerCase()) ||
    !hasText(item.summary) || !hasText(item.example) || !namedList(item.aliases) ||
    !namedList(item.lessonIds, 1) || !item.lessonIds.every(id => getLesson(id)) ||
    !namedList(item.protocolIds) || !item.protocolIds.every(id => getProtocol(id)) ||
    !Array.isArray(item.references) || !item.references.length || !item.references.every(validReference)) {
    throw new Error('Invalid glossary term ' + (item?.id ?? '(missing id)'));
  }
  ids.add(item.id);
  titles.add(item.title.toLowerCase());
  const entry = Object.freeze({
    id: item.id,
    url: '/glossary#' + item.id,
    title: item.title,
    group: item.group,
    summary: item.summary,
    example: item.example,
    aliases: Object.freeze(item.aliases),
    lessonIds: Object.freeze(item.lessonIds),
    protocolIds: Object.freeze(item.protocolIds),
    references: Object.freeze(item.references.map(reference => Object.freeze(reference))),
  });
  return {
    entry,
    area: item.group === 'networking' ? 'networking' : 'programming',
    tracks: new Set(item.lessonIds.map(id => getLesson(id).trackId)),
    words: searchDocument([entry.title, entry.summary, entry.example, glossaryGroups[entry.group], ...entry.aliases]),
  };
}).sort((left, right) => left.entry.title.localeCompare(right.entry.title, 'en'));

export const glossaryEntries = Object.freeze(glossaryDocuments.map(({ entry }) => entry));

export function filterGlossary({ query = '', group, area = 'all', trackId, terms, limit } = {}) {
  const selectedTerms = terms ?? [...new Set(searchWords(query))];
  if (query.trim() && !selectedTerms.length) return [];
  const matches = glossaryDocuments.filter(document =>
    (!group || document.entry.group === group) && (area === 'all' || document.area === area) &&
    (!trackId || document.tracks.has(trackId)) && matchesSearch(document.words, selectedTerms));
  return matches.slice(0, limit).map(({ entry }) => entry);
}
