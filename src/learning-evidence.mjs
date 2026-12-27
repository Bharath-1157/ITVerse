import { readFileSync, readdirSync } from 'node:fs';
import { getLesson, getSyllabus, getTrack } from './curriculum.mjs';
import { captureLibrary } from './capture-library.mjs';
import { layouts } from './packet-tools.mjs';
import { getProject } from './field-guides.mjs';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
export const visualWidth = 800;
export const visualHeight = 330;
const kinds = new Set(['default', 'active', 'warning', 'muted', 'success']);
const visualById = new Map();
const projectVisualById = new Map();
const inventoryByTrack = new Map();
const conceptLevels = new Set(['beginner', 'intermediate', 'advanced', 'professional', 'interview']);
const browserExamples = JSON.parse(readFileSync(
  new URL('../curriculum/verification/browser-lessons.json', import.meta.url), 'utf8',
));

function check(condition, context, message) {
  if (!condition) throw new Error('Learning evidence ' + context + ': ' + message);
}

function text(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function entries(directory, optional = false) {
  const base = new URL('../curriculum/' + directory + '/', import.meta.url);
  let files;
  try { files = readdirSync(base); } catch (error) {
    if (optional && error.code === 'ENOENT') return [];
    throw error;
  }
  return files.filter(file => file.endsWith('.json')).sort().flatMap(file =>
    JSON.parse(readFileSync(new URL(file, base), 'utf8')));
}

function loadVisuals(directory, index, field, lookup) {
  for (const diagram of entries(directory, directory === 'project-visuals')) {
    validateVisual(diagram, index, field, lookup);
    index.set(diagram.id, diagram);
  }
}

function validateVisual(diagram, index, field, lookup) {
  const id = diagram.id;
  check(slug.test(id) && !index.has(id) && lookup(diagram[field]), id, 'expected a unique visual with a published learning resource');
  check(text(diagram.title) && text(diagram.summary), id, 'missing title or summary');
  check(Array.isArray(diagram.frames) && diagram.frames.length >= 2, id, 'a walkthrough requires at least two steps');
  check(Array.isArray(diagram.notes) && diagram.notes.length && diagram.notes.every(text), id, 'missing reading notes');
  for (const [index, frame] of diagram.frames.entries()) {
    const location = id + ' step ' + (index + 1);
    check(text(frame.title) && text(frame.caption) && Array.isArray(frame.nodes) && frame.nodes.length, location, 'missing teaching content');
    const ids = new Set();
    for (const node of frame.nodes) {
      check(text(node.id) && !ids.has(node.id) && text(node.label) && text(node.detail) &&
        kinds.has(node.kind ?? 'default'), location, 'invalid diagram node');
      check([node.x, node.y, node.w, node.h].every(Number.isFinite) &&
        node.x >= 0 && node.y >= 0 && node.w >= 68 && node.h >= 40 &&
        node.x + node.w <= visualWidth && node.y + node.h <= visualHeight, location, 'node outside diagram bounds');
      ids.add(node.id);
    }
    check(Array.isArray(frame.edges) && frame.edges.every(edge => ids.has(edge.from) && ids.has(edge.to) &&
      edge.from !== edge.to && (edge.label === undefined || text(edge.label))), location, 'edge must connect two existing nodes');
  }
}

loadVisuals('lesson-visuals', visualById, 'lessonId', getLesson);
loadVisuals('project-visuals', projectVisualById, 'projectId', getProject);

export const lessonVisuals = Object.freeze([...visualById.values()]);
export const getVisual = id => visualById.get(id);
export const visualsForLesson = id => lessonVisuals.filter(visual => visual.lessonId === id);
export const projectVisuals = Object.freeze([...projectVisualById.values()]);
export const visualsForProject = id => projectVisuals.filter(visual => visual.projectId === id);
export const inventoryForTrack = id => inventoryByTrack.get(id);

const assertedBrowserExamples = browserExamples.filter(({ checks }) => Array.isArray(checks) && checks.length &&
  checks.every(check => text(check.selector) &&
    (typeof check.text === 'string' || (Number.isSafeInteger(check.count) && check.count >= 0) ||
      (check.style && Object.values(check.style).length > 0 && Object.values(check.style).every(text)))));

export const lessonHasBrowserFixture = id => assertedBrowserExamples.some(example => example.lessonId === id);

export function lessonExampleEvidence(lesson, evidence) {
  const native = evidence.filename && lesson.body.find(section => section.example?.filename === evidence.filename);
  if (native) {
    const companions = lesson.body.filter(section => native.example.companions?.includes(section.filename));
    return { section: native, companions };
  }
  const registrations = assertedBrowserExamples.filter(example => example.lessonId === lesson.id);
  const sections = lesson.body.filter(section => section.code &&
    (evidence.section ? section.title === evidence.section : evidence.filename && section.filename === evidence.filename) &&
    registrations.some(example => example.title === section.title));
  if (sections.length !== 1) return undefined;
  const [section] = sections;
  return { section, fixtures: registrations.filter(example => example.title === section.title) };
}

function validSource(reference) {
  const url = URL.parse(reference?.url ?? '');
  return text(reference?.title) && url?.protocol === 'https:' && !url.username && !url.password;
}

for (const inventory of entries('concepts')) {
  const { trackId } = inventory;
  const syllabus = getSyllabus(trackId);
  check(syllabus && !inventoryByTrack.has(trackId), trackId, 'unknown or duplicate inventory');
  check(Array.isArray(inventory.sources) && inventory.sources.length > 0 && inventory.sources.every(validSource), trackId, 'cite curriculum research sources');
  check(Array.isArray(inventory.modules) && inventory.modules.length === syllabus.modules.length, trackId, 'inventory must cover every syllabus module');
  const moduleIds = new Set();
  for (const module of inventory.modules) {
    const syllabusModule = syllabus.modules.find(entry => entry.id === module.moduleId);
    const context = trackId + '/' + module.moduleId;
    check(syllabusModule && !moduleIds.has(module.moduleId), context, 'unknown or duplicate module');
    check(Array.isArray(module.concepts) && module.concepts.length > 0, context, 'missing tracked concepts');
    const topics = new Set();
    for (const concept of module.concepts) {
      check(text(concept.title) && !topics.has(concept.title.toLowerCase()), context, 'missing or duplicate concept title');
      check(concept.lessonId === undefined || getLesson(concept.lessonId)?.trackId === trackId, context, 'concept must link to a lesson in its course');
      check(concept.source === undefined || validSource(concept.source), context, 'invalid concept source');
      check(concept.level === undefined || conceptLevels.has(concept.level), context, 'invalid concept level');
      check(concept.subtopics === undefined || (Array.isArray(concept.subtopics) && concept.subtopics.every(text)),
        context, 'subtopics must be a list of named concepts');
      check(concept.notes === undefined || text(concept.notes), context, 'expected actionable concept notes');
      topics.add(concept.title.toLowerCase());
    }
    moduleIds.add(module.moduleId);
  }
  inventoryByTrack.set(trackId, inventory);
}

export function conceptStatus(concept) {
  const lesson = getLesson(concept.lessonId);
  return {
    lesson,
    researched: Boolean(concept.source || lesson?.references.some(ref => ref.accessed)),
  };
}

export function trackEvidence(trackId) {
  const inventory = inventoryByTrack.get(trackId);
  if (!inventory) return null;
  const track = getTrack(trackId);
  const concepts = inventory.modules.flatMap(module => module.concepts);
  const evidence = concepts.map(conceptStatus);
  const visuals = lessonVisuals.filter(visual => getLesson(visual.lessonId).trackId === trackId);
  return {
    ...inventory,
    track,
    identified: concepts.length,
    written: evidence.filter(item => item.lesson).length,
    researched: evidence.filter(item => item.researched).length,
    lessons: track.lessons.length,
    visuals: visuals.length + (track.icon === 'network' ? layouts.length : 0),
    examples: track.lessons.flatMap(lesson => lesson.body).filter(section => section.example).length +
      browserExamples.filter(example => getLesson(example.lessonId)?.trackId === trackId).length,
    exercises: track.lessons.filter(lesson => lesson.exercise).length,
    questions: track.lessons.flatMap(lesson => lesson.questions).length,
    references: new Set(track.lessons.flatMap(lesson => lesson.references).filter(ref => ref.accessed).map(ref => ref.url)).size,
    captures: track.icon === 'network' ? captureLibrary.filter(entry => entry.runUrl) : [],
  };
}
