import { getLesson, getSyllabus, tracks } from './curriculum.mjs';
import { protocols } from './field-guides.mjs';
import { lessonVisuals, trackEvidence } from './learning-evidence.mjs';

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
  const availableCourses = tracks.filter(track => area === 'all' || (area === 'networking') === (track.icon === 'network'));
  const selectedCourse = availableCourses.find(track => track.id === searchParams.get('track'));
  const courses = selectedCourse ? [selectedCourse] : availableCourses;
  const scope = { query, area, availableCourses, selectedCourse };
  const terms = [...new Set(words(query).flatMap(word => /^l[1-7]$/.test(word) ? ['layer', word[1]] : [word]))];
  if (!query) return { ...scope, courses, lessons: [], modules: [], guides: [], visuals: [] };
  if (!terms.length) return { ...scope, courses: [], lessons: [], modules: [], guides: [], visuals: [] };
  const courseIds = new Set(courses.map(track => track.id));
  return {
    ...scope,
    courses: courses.filter(track => findTerms([track.title, track.shortTitle, track.description], terms)),
    lessons: courses.flatMap(track => track.lessons
      .filter(lesson => findTerms([lesson.title, lesson.summary, lesson.skill, track.shortTitle,
        ...(lesson.objectives ?? []), ...(conceptsByLesson.get(lesson.id) ?? []),
        ...lesson.body.map(section => section.title)], terms))
      .map(lesson => ({ track, lesson }))).slice(0, 20),
    modules: courses.flatMap(track => getSyllabus(track.id).modules
      .filter(module => findTerms([module.title, module.summary, module.group, track.shortTitle, ...module.topics], terms))
      .map(module => ({ track, module }))).slice(0, 24),
    guides: area === 'programming' || (selectedCourse && selectedCourse.icon !== 'network') ? [] : protocols
      .filter(guide => findTerms([guide.id, guide.title, guide.summary, guide.layer], terms)).slice(0, 12),
    visuals: lessonVisuals.filter(visual => courseIds.has(getLesson(visual.lessonId).trackId) &&
      findTerms([visual.title, visual.summary, ...visual.frames.map(frame => frame.title)], terms)).slice(0, 12),
  };
}
