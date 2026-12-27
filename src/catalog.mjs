import { getLesson, getSyllabus, tracks } from './curriculum.mjs';
import { protocols } from './field-guides.mjs';
import { filterGlossary } from './glossary.mjs';
import { conceptSelection } from './guided-learning.mjs';
import { lessonVisuals, trackEvidence } from './learning-evidence.mjs';
import { matchesSearch, searchDocument, searchWords } from './search-terms.mjs';

const conceptsByLesson = new Map();
for (const track of tracks) {
  for (const module of trackEvidence(track.id)?.modules ?? []) {
    for (const concept of module.concepts) {
      if (!concept.lessonId) continue;
      const names = conceptsByLesson.get(concept.lessonId) ?? [];
      names.push(concept.title);
      conceptsByLesson.set(concept.lessonId, names);
    }
  }
}

function indexItem(value, fields, extra = []) {
  return {
    value,
    primary: searchDocument(fields),
    full: extra.length ? searchDocument([...fields, ...extra]) : null,
  };
}

function matches(index, terms, eligible, limit) {
  const primary = [];
  const full = [];
  for (const item of index) {
    if (!eligible(item.value)) continue;
    if (matchesSearch(item.primary, terms)) {
      primary.push(item.value);
      if (primary.length >= limit) return primary;
    } else if (item.full && full.length < limit && matchesSearch(item.full, terms)) {
      full.push(item.value);
    }
  }
  return [...primary, ...full.slice(0, limit - primary.length)];
}

const courseIndex = tracks.map(track => indexItem(track, [track.title, track.shortTitle, track.description]));
const lessonIndex = tracks.flatMap(track => track.lessons.map(lesson => indexItem({ track, lesson },
  [lesson.title, lesson.summary, lesson.skill, track.shortTitle, ...(lesson.objectives ?? []),
    ...(conceptsByLesson.get(lesson.id) ?? []), ...lesson.body.map(section => section.title)],
  lesson.body.flatMap(section => [section.text, section.code, section.filename, section.example?.filename]))));
const moduleIndex = tracks.flatMap(track => getSyllabus(track.id).modules.map(module => indexItem({ track, module },
  [module.title, module.summary, module.group, track.shortTitle, ...module.topics])));
const guideIndex = protocols.map(guide => indexItem(guide, [guide.id, guide.title, guide.summary, guide.layer],
  [...guide.sections.flatMap(section => [section.title, section.text, section.code]),
    ...guide.wire.flatMap(table => [table.title, table.note,
      ...table.fields.flatMap(field => [field.name, field.size, field.meaning])])]));
const visualIndex = lessonVisuals.map(visual => indexItem(visual,
  [visual.title, visual.summary, ...visual.frames.map(frame => frame.title)]));

export function catalogView(searchParams) {
  const query = (searchParams.get('q') ?? '').trim().slice(0, 80);
  const selected = searchParams.get('area');
  const area = ['programming', 'networking'].includes(selected) ? selected : 'all';
  const availableCourses = tracks.filter(track => area === 'all' || (area === 'networking') === (track.icon === 'network'));
  const selectedCourse = availableCourses.find(track => track.id === searchParams.get('track'));
  const courses = selectedCourse ? [selectedCourse] : availableCourses;
  const scope = { query, area, availableCourses, selectedCourse };
  const terms = [...new Set(searchWords(query).flatMap(word => /^l[1-7]$/.test(word) ? ['layer', word[1]] : [word]))];
  if (!query) return { ...scope, courses, lessons: [], modules: [], guides: [], visuals: [], glossary: [], concepts: [] };
  if (!terms.length) return { ...scope, courses: [], lessons: [], modules: [], guides: [], visuals: [], glossary: [], concepts: [] };
  const courseIds = new Set(courses.map(track => track.id));
  return {
    ...scope,
    courses: matches(courseIndex, terms, track => courseIds.has(track.id), courses.length),
    lessons: matches(lessonIndex, terms, ({ track }) => courseIds.has(track.id), 20),
    modules: matches(moduleIndex, terms, ({ track }) => courseIds.has(track.id), 24),
    guides: area === 'programming' || (selectedCourse && selectedCourse.icon !== 'network') ? [] :
      matches(guideIndex, terms, () => true, 12),
    visuals: matches(visualIndex, terms, visual => courseIds.has(getLesson(visual.lessonId).trackId), 12),
    glossary: filterGlossary({ terms, area, trackId: selectedCourse?.id, limit: 8 }),
    concepts: conceptSelection(new URLSearchParams({ q: query })).matches
      .filter(item => courseIds.has(item.lesson.trackId)).slice(0, 8),
  };
}
