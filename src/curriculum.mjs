import { readdirSync, readFileSync } from 'node:fs';

const curriculumDirectory = new URL('../curriculum/', import.meta.url);
const difficultyLevels = ['beginner', 'advanced', 'interview'];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const rfcNumberPattern = /^[1-9][0-9]*$/;
const tracksById = new Map();
const lessonsById = new Map();

function checked(condition, context, detail) {
  if (!condition) throw new Error(`Curriculum at ${context}: ${detail}`);
}

function object(value, context) {
  checked(value !== null && typeof value === 'object' && !Array.isArray(value), context, 'expected an object');
}

function requiredText(value, context) {
  checked(typeof value === 'string' && value.trim().length > 0, context, 'expected nonempty text');
}

function slug(value, context) {
  checked(typeof value === 'string' && slugPattern.test(value), context, 'expected a lowercase slug');
}

function list(value, context, minimum = 1) {
  checked(Array.isArray(value) && value.length >= minimum, context, `expected at least ${minimum} items`);
}

function validateReference(reference, context) {
  object(reference, context);
  requiredText(reference.title, `${context}.title`);
  requiredText(reference.url, `${context}.url`);
  const url = URL.parse(reference.url);
  checked(url?.protocol === 'https:' && !url.username && !url.password, context, 'expected an HTTPS reference URL');

  if (reference.kind === 'RFC') {
    checked(typeof reference.identifier === 'string' && rfcNumberPattern.test(reference.identifier), context, 'expected an RFC number');
    checked(url.origin === 'https://www.rfc-editor.org' && url.pathname === `/info/rfc${reference.identifier}/`, context, 'expected the matching RFC Editor record URL');
    requiredText(reference.status, `${context}.status`);
    checked(typeof reference.published === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(reference.published), context, 'expected a YYYY-MM publication date');
    for (const relationship of ['updates', 'updatedBy', 'obsoletes', 'partiallyObsoletes', 'obsoletedBy']) {
      if (reference[relationship] === undefined) continue;
      const location = `${context}.${relationship}`;
      list(reference[relationship], location);
      checked(reference[relationship].every(number => typeof number === 'string' && rfcNumberPattern.test(number)), location, 'expected RFC numbers');
    }
  }
}

function validateQuestions(questions, context) {
  list(questions, context, difficultyLevels.length);
  const questionIds = new Set();
  const difficultySeen = new Set();

  for (const [index, question] of questions.entries()) {
    const location = `${context}[${index}]`;
    object(question, location);
    slug(question.id, `${location}.id`);
    checked(!questionIds.has(question.id), location, `duplicate question id '${question.id}'`);
    questionIds.add(question.id);
    requiredText(question.prompt, `${location}.prompt`);
    requiredText(question.explanation, `${location}.explanation`);
    checked(difficultyLevels.includes(question.difficulty), location, 'unrecognized question difficulty');
    difficultySeen.add(question.difficulty);
    list(question.options, `${location}.options`, 2);
    question.options.forEach((option, optionIndex) => requiredText(option, `${location}.options[${optionIndex}]`));
    checked(new Set(question.options.map(option => option.trim().toLowerCase())).size === question.options.length, location, 'duplicate options');
    checked(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, location, 'answer must be a zero-based option index');
  }

  checked(difficultySeen.size === difficultyLevels.length, context, 'include beginner, advanced, and interview questions');
}

function validateLesson(lesson, context) {
  object(lesson, context);
  slug(lesson.id, `${context}.id`);
  for (const field of ['title', 'summary', 'skill', 'exercise']) {
    requiredText(lesson[field], `${context}.${field}`);
  }
  checked(Number.isSafeInteger(lesson.revision) && lesson.revision > 0, context, 'revision must be a positive integer');
  checked(Number.isSafeInteger(lesson.minutes) && lesson.minutes > 0, context, 'minutes must be a positive integer');
  list(lesson.body, `${context}.body`);
  for (const [index, section] of lesson.body.entries()) {
    const location = `${context}.body[${index}]`;
    object(section, location);
    requiredText(section.title, `${location}.title`);
    requiredText(section.text, `${location}.text`);
    if (section.code !== undefined) requiredText(section.code, `${location}.code`);
  }
  list(lesson.references, `${context}.references`);
  lesson.references.forEach((reference, index) => validateReference(reference, `${context}.references[${index}]`));
  validateQuestions(lesson.questions, `${context}.questions`);
}

function readTrack(filename) {
  let track;
  try {
    const content = readFileSync(new URL(filename, curriculumDirectory), 'utf8');
    track = JSON.parse(content);
  } catch (error) {
    throw new Error(`Could not read curriculum file '${filename}': ${error.message}`, {cause: error});
  }

  object(track, filename);
  slug(track.id, `${filename}.id`);
  checked(filename === `${track.id}.json`, filename, 'filename must match the track id');
  checked(Number.isSafeInteger(track.position) && track.position >= 0, filename, 'position must be a nonnegative integer');
  for (const field of ['title', 'shortTitle', 'description', 'icon']) {
    requiredText(track[field], `${filename}.${field}`);
  }
  list(track.lessons, `${filename}.lessons`);
  for (const [index, lesson] of track.lessons.entries()) {
    const context = `${filename}.lessons[${index}]`;
    validateLesson(lesson, context);
    checked(!lessonsById.has(lesson.id), context, `duplicate lesson id '${lesson.id}'`);
    lesson.trackId = track.id;
    lessonsById.set(lesson.id, lesson);
  }
  tracksById.set(track.id, track);
  return track;
}

function freezeData(value) {
  if (value === null || typeof value !== 'object') return value;

  for (const entry of Object.values(value)) freezeData(entry);
  return Object.freeze(value);
}

const trackFiles = readdirSync(curriculumDirectory, {withFileTypes: true})
  .filter(entry => entry.isFile() && entry.name.endsWith('.json'))
  .map(entry => entry.name)
  .sort();

checked(trackFiles.length > 0, 'curriculum/', 'no track files found');

export const tracks = freezeData(trackFiles.map(readTrack).sort((left, right) => left.position - right.position || left.id.localeCompare(right.id)));

export function getTrack(id) {
  return tracksById.get(id);
}

export function getLesson(id) {
  return lessonsById.get(id);
}
