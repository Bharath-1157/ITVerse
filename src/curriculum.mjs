import { readdirSync, readFileSync } from 'node:fs';

const curriculumDirectory = new URL('../curriculum/', import.meta.url);
const syllabusDirectory = new URL('syllabi/', curriculumDirectory);
const difficultyLevels = ['beginner', 'advanced', 'interview'];
const lessonLevels = ['beginner', 'intermediate', 'advanced'];
const challengeLevels = [...lessonLevels, 'interview'];
const languageExtensions = {
  bash: 'sh', c: 'c', cpp: 'cpp', go: 'go', java: 'java', javascript: 'mjs',
  postgres: 'sql', python: 'py', rust: 'rs', sqlite: 'sql', typescript: 'ts',
};
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const filenamePattern = /^[a-zA-Z][a-zA-Z0-9_-]*\.(?:d\.ts|[a-z]+)$/;
const rfcNumberPattern = /^[1-9][0-9]*$/;
const tracksById = new Map();
const lessonsById = new Map();
const syllabiByTrack = new Map();
const studyByTrack = new Map();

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
  for (const field of ['organization', 'authority']) {
    if (reference[field] !== undefined) requiredText(reference[field], context + '.' + field);
  }
  if (reference.accessed !== undefined) {
    checked(/^\d{4}-\d{2}-\d{2}$/.test(reference.accessed) &&
      Number.isFinite(Date.parse(reference.accessed)), context, 'accessed must be a calendar date');
  }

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
    const validIndex = answer => Number.isInteger(answer) && answer >= 0 && answer < question.options.length;
    checked(question.type === undefined || question.type === 'multi-select', location, 'unrecognized question type');
    if (question.type === 'multi-select') {
      list(question.answers, location + '.answers', 2);
      checked(question.answers.every(validIndex) && new Set(question.answers).size === question.answers.length &&
        question.answers.length < question.options.length, location, 'expected distinct correct choices and a distractor');
    } else {
      checked(validIndex(question.answer), location, 'answer must be a zero-based option index');
    }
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
  if (lesson.timing !== undefined) {
    object(lesson.timing, context + '.timing');
    const { study, practice } = lesson.timing;
    checked([study, practice].every(value => Number.isSafeInteger(value) && value > 0) &&
      study + practice === lesson.minutes, context, 'study and practice minutes must add up to the lesson estimate');
  }
  if (lesson.challenges !== undefined) {
    list(lesson.challenges, context + '.challenges', challengeLevels.length);
    const levels = new Set();
    for (const challenge of lesson.challenges) {
      const location = context + '.challenges';
      object(challenge, location);
      checked(challengeLevels.includes(challenge.level) && !levels.has(challenge.level), location, 'expected distinct challenge levels');
      levels.add(challenge.level);
      for (const field of ['title', 'prompt', 'solution']) {
        requiredText(challenge[field], location + '.' + field);
      }
    }
  }
  if (lesson.projectIds !== undefined) {
    list(lesson.projectIds, context + '.projectIds');
    for (const projectId of lesson.projectIds) slug(projectId, context + '.projectIds');
  }
  if (lesson.relatedLessonIds !== undefined) {
    list(lesson.relatedLessonIds, context + '.relatedLessonIds');
    for (const id of lesson.relatedLessonIds) {
      slug(id, context + '.relatedLessonIds');
      checked(id !== lesson.id, context, 'a lesson cannot link to itself as related reading');
    }
  }
  const levelsDeclared = ['level', 'objectives', 'prerequisites', 'revisionNotes', 'flow'].some(key => lesson[key] !== undefined);
  if (levelsDeclared) {
    checked(lessonLevels.includes(lesson.level), context, 'expected an explicit publication level');
    list(lesson.objectives, context + '.objectives', 3);
    lesson.objectives.forEach(objective => requiredText(objective, context + '.objectives'));
    list(lesson.prerequisites, context + '.prerequisites', 0);
    lesson.prerequisites.forEach(prerequisite => slug(prerequisite, context + '.prerequisites'));
    checked(new Set(lesson.prerequisites).size === lesson.prerequisites.length, context, 'duplicate prerequisite');
    requiredText(lesson.revisionNotes, context + '.revisionNotes');
    object(lesson.flow, context + '.flow');
    requiredText(lesson.flow.title, context + '.flow.title');
    list(lesson.flow.steps, context + '.flow.steps', 2);
    for (const step of lesson.flow.steps) {
      object(step, context + '.flow.steps');
      requiredText(step.label, context + '.flow.steps.label');
      requiredText(step.detail, context + '.flow.steps.detail');
    }
  }
  list(lesson.body, `${context}.body`);
  for (const [index, section] of lesson.body.entries()) {
    const location = `${context}.body[${index}]`;
    object(section, location);
    requiredText(section.title, `${location}.title`);
    requiredText(section.text, `${location}.text`);
    if (section.code !== undefined) requiredText(section.code, `${location}.code`);
    if (section.filename !== undefined) {
      checked(typeof section.filename === 'string' && filenamePattern.test(section.filename),
        location, 'invalid example filename');
      requiredText(section.code, location + '.code');
    }
    if (section.example !== undefined) {
      const example = section.example;
      object(example, location + '.example');
      const extension = Object.hasOwn(languageExtensions, example.runtime) && languageExtensions[example.runtime];
      checked(extension && typeof example.filename === 'string' && filenamePattern.test(example.filename) &&
        !example.filename.endsWith('.d.ts') &&
        example.filename.endsWith('.' + extension), location, 'invalid runnable example runtime or filename');
      const allowed = example.runtime === 'cpp' ? ['c++17', 'c++20'] :
        example.runtime === 'rust' ? ['2021'] : example.runtime === 'c' ? ['c17'] :
        example.runtime === 'java' ? ['17', '21'] : [];
      checked(example.standard === undefined || allowed.includes(example.standard), location, 'unsupported example standard');
      checked(example.testCount === undefined || (example.runtime === 'rust' &&
        Number.isInteger(example.testCount) && example.testCount > 0), location, 'invalid embedded test count');
      checked(example.threaded === undefined || (example.runtime === 'c' && typeof example.threaded === 'boolean'),
        location, 'invalid POSIX threads build option');
      checked(example.emit === undefined || (example.runtime === 'typescript' && typeof example.emit === 'boolean'),
        location, 'invalid TypeScript emit option');
      checked(example.browser === undefined || (example.runtime === 'javascript' && typeof example.browser === 'boolean'),
        location, 'invalid browser runner option');
      if (example.companions !== undefined) {
        list(example.companions, location + '.example.companions');
        const companionType = example.runtime === 'c' ? /\.[ch]$/ : example.runtime === 'cpp' ? /\.(cpp|hpp|h)$/ : null;
        checked(companionType && new Set(example.companions).size === example.companions.length &&
          example.companions.every(name => typeof name === 'string' && filenamePattern.test(name) &&
            companionType.test(name) && name !== example.filename &&
            lesson.body.some(candidate => candidate.filename === name && typeof candidate.code === 'string')),
        location, 'invalid companion source or header');
      }
      if (example.args !== undefined) {
        list(example.args, location + '.example.args', 0);
        checked(example.args.every(arg => typeof arg === 'string' && !arg.includes('\0')), location, 'invalid example arguments');
      }
      checked(example.stdin === undefined || typeof example.stdin === 'string', location, 'invalid example input');
      requiredText(section.code, location + '.code');
      requiredText(example.expected, location + '.example.expected');
    }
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
  const priorLessons = new Set();
  for (const [index, lesson] of track.lessons.entries()) {
    const context = `${filename}.lessons[${index}]`;
    validateLesson(lesson, context);
    checked(!lessonsById.has(lesson.id), context, `duplicate lesson id '${lesson.id}'`);
    for (const prerequisite of lesson.prerequisites ?? []) {
      checked(priorLessons.has(prerequisite), context, 'prerequisite must precede this lesson in the same track: ' + prerequisite);
    }
    priorLessons.add(lesson.id);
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
for (const lesson of lessonsById.values()) {
  for (const id of lesson.relatedLessonIds ?? []) {
    checked(lessonsById.has(id), lesson.id, 'unknown related lesson ' + id);
  }
}

function readSyllabus(syllabus, location) {
  object(syllabus, location);
  const track = tracksById.get(syllabus.trackId);
  checked(track && !syllabiByTrack.has(track.id), location, 'expected a unique existing track');
  list(syllabus.modules, location + '.modules');
  const modules = new Set();
  const mappedLessons = new Set();

  for (const [index, module] of syllabus.modules.entries()) {
    const context = location + '.modules[' + index + ']';
    object(module, context);
    slug(module.id, context + '.id');
    checked(!modules.has(module.id), context, 'duplicate module ID');
    modules.add(module.id);
    requiredText(module.title, context + '.title');
    requiredText(module.summary, context + '.summary');
    if (module.group !== undefined) requiredText(module.group, context + '.group');
    list(module.topics, context + '.topics', 3);
    module.topics.forEach((topic, topicIndex) => requiredText(topic, context + '.topics[' + topicIndex + ']'));
    list(module.references, context + '.references');
    module.references.forEach((reference, referenceIndex) => validateReference(reference, context + '.references[' + referenceIndex + ']'));
    list(module.lessonIds, context + '.lessonIds', 0);
    for (const lessonId of module.lessonIds) {
      checked(lessonsById.get(lessonId)?.trackId === track.id && !mappedLessons.has(lessonId), context,
        'lesson ID must belong to this track and appear in one module: ' + lessonId);
      mappedLessons.add(lessonId);
    }
  }

  const missing = track.lessons.filter(lesson => !mappedLessons.has(lesson.id));
  checked(missing.length === 0, location, 'syllabus does not include: ' + missing.map(lesson => lesson.id).join(', '));
  syllabiByTrack.set(track.id, freezeData(syllabus));

  const ordered = new Map();
  function includeLesson(lessonId) {
    if (ordered.has(lessonId)) return;
    const lesson = lessonsById.get(lessonId);
    for (const prerequisite of lesson.prerequisites ?? []) includeLesson(prerequisite);
    ordered.set(lessonId, lesson);
  }
  for (const lessonId of mappedLessons) includeLesson(lessonId);
  studyByTrack.set(track.id, Object.freeze([...ordered.values()]));
}

const syllabusFiles = readdirSync(syllabusDirectory).filter(name => name.endsWith('.json')).sort();
for (const name of syllabusFiles) {
  const file = JSON.parse(readFileSync(new URL(name, syllabusDirectory), 'utf8'));
  list(file, name);
  file.forEach((syllabus, index) => readSyllabus(syllabus, name + '[' + index + ']'));
}
for (const track of tracks) checked(syllabiByTrack.has(track.id), track.id, 'track is missing its syllabus');

export function getSyllabus(trackId) {
  return syllabiByTrack.get(trackId);
}

export function getTrack(id) {
  return tracksById.get(id);
}

export function getStudyLessons(trackId) {
  return studyByTrack.get(trackId);
}

export function getLesson(id) {
  return lessonsById.get(id);
}
