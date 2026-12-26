import { getSyllabus, tracks } from './curriculum.mjs';
import { protocols } from './field-guides.mjs';

function words(text) {
  return text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? [];
}

function findTerms(fields, terms) {
  const document = new Set(words(fields.filter(Boolean).join(' ')));
  return terms.every(term => document.has(term) ||
    (term.length > 2 && [...document].some(word => word.startsWith(term))));
}

export function catalogView(searchParams) {
  const query = (searchParams.get('q') ?? '').trim().slice(0, 80);
  const selected = searchParams.get('area');
  const area = ['programming', 'networking'].includes(selected) ? selected : 'all';
  const courses = tracks.filter(track => area === 'all' || (area === 'networking') === (track.icon === 'network'));
  const terms = [...new Set(words(query).flatMap(word => /^l[1-7]$/.test(word) ? ['layer', word[1]] : [word]))];
  if (!query) return { query, area, courses, lessons: [], modules: [], guides: [] };
  if (!terms.length) return { query, area, courses: [], lessons: [], modules: [], guides: [] };
  return {
    query,
    area,
    courses: courses.filter(track => findTerms([track.title, track.shortTitle, track.description], terms)),
    lessons: courses.flatMap(track => track.lessons
      .filter(lesson => findTerms([lesson.title, lesson.summary, lesson.skill, track.shortTitle], terms))
      .map(lesson => ({ track, lesson }))).slice(0, 20),
    modules: courses.flatMap(track => getSyllabus(track.id).modules
      .filter(module => findTerms([module.title, module.summary, module.group, track.shortTitle, ...module.topics], terms))
      .map(module => ({ track, module }))).slice(0, 24),
    guides: area === 'programming' ? [] : protocols
      .filter(guide => findTerms([guide.id, guide.title, guide.summary, guide.layer], terms)).slice(0, 12),
  };
}
