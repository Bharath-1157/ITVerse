import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { getLesson, getSyllabus, tracks } from './curriculum.mjs';
import { inventoryForTrack, lessonExampleEvidence, lessonHasBrowserFixture, visualsForLesson } from './learning-evidence.mjs';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const reviewRoot = new URL('../curriculum/topic-reviews/', import.meta.url);
const csFile = new URL('../curriculum/audit/computer-science.json', import.meta.url);

export const reviewLabels = Object.freeze({
  explanation: 'Explanation', example: 'Runnable example', diagram: 'Visualization',
  exercise: 'Practical exercise', assessment: 'Assessment', reference: 'References',
});
export const evidenceAreas = Object.freeze({
  coverage: 'Coverage', teaching: 'Teaching quality', practical: 'Practical learning',
});
const areaChecks = {
  coverage: ['reference'],
  teaching: ['explanation', 'diagram'],
  practical: ['example', 'exercise', 'assessment'],
};
export const topicStates = Object.freeze({
  missing: 'Not started', drafted: 'Drafted', reviewing: 'In review', complete: 'Fully reviewed',
});

const sections = Object.keys(reviewLabels);
const evidenceVersion = 'itverse-topic-review-v1';
const hasText = value => typeof value === 'string' && Boolean(value.trim());
const topicKey = (subject, module, title) => JSON.stringify([subject, module, title]);

function requireValue(valid, context, reason) {
  if (!valid) throw new Error('Curriculum coverage ' + context + ': ' + reason);
}

function officialLink(source) {
  const url = URL.parse(source?.url ?? '');
  return hasText(source?.title) && url?.protocol === 'https:' && !url.username && !url.password;
}

function courseScope(track) {
  const inventory = inventoryForTrack(track.id);
  const syllabus = getSyllabus(track.id);
  requireValue(inventory && syllabus, track.id, 'missing course inventory');
  return {
    id: track.id, title: track.title, shortTitle: track.shortTitle, sources: inventory.sources,
    modules: inventory.modules.map(module => ({
      id: module.moduleId, title: syllabus.modules.find(entry => entry.id === module.moduleId).title,
      concepts: module.concepts,
    })),
  };
}

function computerScience() {
  const scope = JSON.parse(readFileSync(csFile, 'utf8'));
  requireValue(scope.id === 'computer-science' && hasText(scope.title) &&
    scope.sources?.length && scope.sources.every(officialLink) &&
    Array.isArray(scope.modules) && scope.modules.length, 'computer-science', 'missing index metadata');
  const moduleIds = new Set();
  const prerequisites = new Set();
  for (const module of scope.modules) {
    requireValue(slug.test(module.id) && !moduleIds.has(module.id) && hasText(module.title) &&
      Array.isArray(module.concepts) && module.concepts.length, 'computer-science', 'invalid or duplicate module');
    moduleIds.add(module.id);
    const titles = new Set();
    for (const topic of module.concepts) {
      requireValue(slug.test(topic.id) && !prerequisites.has(topic.id) && hasText(topic.title) &&
        !titles.has(topic.title.toLowerCase()) &&
        ['beginner', 'intermediate', 'advanced', 'professional', 'interview'].includes(topic.level) &&
        Array.isArray(topic.prerequisites) && new Set(topic.prerequisites).size === topic.prerequisites.length &&
        topic.prerequisites.every(id => prerequisites.has(id)) && Array.isArray(topic.subtopics) &&
        topic.subtopics.every(hasText) && hasText(topic.notes) &&
        (topic.lessonId === undefined || getLesson(topic.lessonId)), topic.id, 'invalid index entry or prerequisite order');
      prerequisites.add(topic.id);
      titles.add(topic.title.toLowerCase());
    }
  }
  return { ...scope, shortTitle: scope.title };
}

const scopes = [...tracks.map(courseScope), computerScience()];
const conceptByKey = new Map(scopes.flatMap(scope => scope.modules.flatMap(module =>
  module.concepts.map(concept => [topicKey(scope.id, module.id, concept.title), concept]))));
const reviews = new Map();

function existingChecks(lesson, visual, source) {
  return {
    explanation: Boolean(lesson?.body.some(section => hasText(section.text))),
    example: Boolean(lesson?.body.some(section => section.example) || (lesson && lessonHasBrowserFixture(lesson.id))),
    diagram: Boolean(visual.length),
    exercise: hasText(lesson?.exercise),
    assessment: Boolean(lesson?.questions.length),
    reference: Boolean(source || lesson?.references.length),
  };
}

function boundEvidence(kind, evidence, lesson, diagrams, source) {
  if (!hasText(evidence?.note)) return undefined;
  switch (kind) {
    case 'explanation': return lesson.body.find(section => section.title === evidence.section && hasText(section.text));
    case 'example': return lessonExampleEvidence(lesson, evidence);
    case 'diagram': return evidence.notApplicable === true ? { notApplicable: true } :
      diagrams.find(visual => visual.id === evidence.id);
    case 'exercise': return hasText(lesson.exercise) ? { exercise: lesson.exercise, challenges: lesson.challenges } : undefined;
    case 'assessment': return lesson.questions.find(question => question.id === evidence.id);
    case 'reference': return [source, ...lesson.references].filter(Boolean).find(ref => ref.url === evidence.url && officialLink(ref));
    default: return undefined;
  }
}

export function topicReviewFingerprint(review) {
  const concept = conceptByKey.get(topicKey(review.trackId, review.moduleId, review.title));
  const lesson = getLesson(concept?.lessonId);
  if (!lesson) return null;
  const diagrams = visualsForLesson(lesson.id);
  const evidence = sections.map(kind => boundEvidence(kind, review.checks?.[kind], lesson, diagrams, concept.source));
  if (evidence.some(item => !item)) return null;
  const { fingerprint, ...record } = review;
  const teaching = { id: lesson.id, objectives: lesson.objectives, flow: lesson.flow, body: lesson.body };
  const snapshot = JSON.stringify([evidenceVersion, record, concept, teaching, evidence], (_key, value) =>
    value && typeof value === 'object' && !Array.isArray(value) ?
      Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value);
  return createHash('sha256').update(snapshot).digest('hex');
}

for (const file of existsSync(reviewRoot) ? readdirSync(reviewRoot).filter(name => name.endsWith('.json')).sort() : []) {
  const records = JSON.parse(readFileSync(new URL(file, reviewRoot), 'utf8'));
  requireValue(Array.isArray(records), file, 'expected review records');
  for (const review of records) {
    const key = topicKey(review.trackId, review.moduleId, review.title);
    const concept = conceptByKey.get(key);
    requireValue(concept && !reviews.has(key), key, 'review must match one topic');
    const date = Date.parse(review.reviewed);
    requireValue(/^\d{4}-\d{2}-\d{2}$/u.test(review.reviewed) && Number.isFinite(date) &&
      new Date(date).toISOString().slice(0, 10) === review.reviewed &&
      (review.subtopics === undefined || Array.isArray(review.subtopics) && review.subtopics.every(hasText)),
    key, 'invalid review date or subtopics');
    const checks = Object.entries(review.checks ?? {});
    requireValue(checks.length && checks.every(([kind, detail]) => sections.includes(kind) && hasText(detail?.note)) &&
      (review.fingerprint === undefined || /^[a-f0-9]{64}$/u.test(review.fingerprint)),
    key, 'expected named checks with review notes and a valid evidence fingerprint when present');
    const approved = Boolean(review.fingerprint && review.fingerprint === topicReviewFingerprint(review));
    reviews.set(key, { review, approved });
  }
}

function makeTopic(concept, subject, moduleId, csNames) {
  const lesson = getLesson(concept.lessonId);
  const diagrams = lesson ? visualsForLesson(lesson.id) : [];
  const { review, approved } = reviews.get(topicKey(subject.id, moduleId, concept.title)) ?? {};
  const available = existingChecks(lesson, diagrams, concept.source);
  const checks = Object.fromEntries(sections.map(kind => {
    const proof = review?.checks[kind];
    let state = available[kind] ? 'available' : 'missing';
    if (proof && lesson) {
      state = approved ? (kind === 'diagram' && proof.notApplicable === true ? 'not-applicable' : 'verified') : 'needs-review';
    }
    return [kind, { state, ...(proof ? { proof } : {}) }];
  }));
  const quality = Object.fromEntries(Object.entries(areaChecks).map(([area, required]) =>
    [area, Boolean(lesson && required.every(kind => ['verified', 'not-applicable'].includes(checks[kind].state)))]));
  const state = !lesson ? 'missing' : !review ? 'drafted' : Object.values(quality).every(Boolean) ? 'complete' : 'reviewing';
  return {
    id: concept.id,
    title: concept.title,
    subtopics: review?.subtopics ?? concept.subtopics ?? [],
    level: concept.level ?? lesson?.level ?? null,
    prerequisites: concept.prerequisites ? concept.prerequisites.map(id => ({ id, title: csNames.get(id) })) :
      (lesson?.prerequisites ?? []).map(getLesson).map(item => ({ title: item.title, lessonId: item.id })),
    prerequisitesKnown: Boolean(concept.prerequisites ?? lesson?.prerequisites),
    lesson: lesson ? { id: lesson.id, title: lesson.title } : null,
    visuals: diagrams.map(({ id, title }) => ({ id, title })),
    source: concept.source ?? null,
    state, checks, quality, reviewed: review?.reviewed ?? null,
    notes: concept.notes ?? (lesson ? null : 'A published lesson must be mapped and its teaching evidence reviewed.'),
  };
}

export function checklistSummary(topics) {
  return {
    total: topics.length,
    missing: topics.filter(topic => topic.state === 'missing').length,
    drafted: topics.filter(topic => topic.state === 'drafted').length,
    reviewing: topics.filter(topic => topic.state === 'reviewing').length,
    complete: topics.filter(topic => topic.state === 'complete').length,
    explanation: topics.filter(topic => topic.lesson && topic.checks.explanation.state !== 'verified').length,
    diagram: topics.filter(topic => topic.lesson && !['verified', 'not-applicable'].includes(topic.checks.diagram.state)).length,
    practice: topics.filter(topic => topic.lesson && !topic.quality.practical).length,
    technical: topics.filter(topic => topic.lesson &&
      [topic.checks.example.state, topic.checks.reference.state].some(state => state !== 'verified')).length,
  };
}

export const checklist = scopes.map(scope => {
  const names = new Map(scope.modules.flatMap(module => module.concepts.map(concept => [concept.id, concept.title])));
  const modules = scope.modules.map(module => ({
    id: module.id, title: module.title, topics: module.concepts.map(concept => makeTopic(concept, scope, module.id, names)),
  }));
  return { ...scope, modules, counts: checklistSummary(modules.flatMap(module => module.topics)) };
});
export const getChecklist = id => checklist.find(scope => scope.id === id);

export function coverageReport() {
  const modules = checklist.flatMap(scope => scope.modules);
  return { subjects: checklist.length, modules: modules.length,
    counts: checklistSummary(modules.flatMap(module => module.topics)), checklist };
}
