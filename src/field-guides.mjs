import { readFileSync, readdirSync } from 'node:fs';
import { getLesson, getTrack, tracks } from './curriculum.mjs';

const curriculumDirectory = new URL('../curriculum/', import.meta.url);
const protocolDirectory = new URL('protocols/', curriculumDirectory);
const projectDirectory = new URL('projects/', curriculumDirectory);
const standardsDirectory = new URL('standards/', curriculumDirectory);
const stages = ['Foundation', 'Intermediate', 'Advanced'];
const protocolById = new Map();
const projectById = new Map();

function fail(path, message) {
  throw new Error('Field guide ' + path + ': ' + message);
}

function record(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(path, 'expected an object');
}

function textFields(value, names, path) {
  record(value, path);
  for (const name of names) {
    if (typeof value[name] !== 'string' || !value[name].trim()) fail(path + '.' + name, 'expected nonempty text');
  }
}

function list(value, minimum, path) {
  if (!Array.isArray(value) || value.length < minimum) fail(path, 'expected at least ' + minimum + ' entries');
  return value;
}

function textList(value, minimum, path) {
  for (const item of list(value, minimum, path)) {
    if (typeof item !== 'string' || !item.trim()) fail(path, 'expected nonempty text entries');
  }
}

function sources(value, path) {
  for (const reference of list(value, 1, path)) {
    textFields(reference, ['title', 'url'], path);
    const url = URL.parse(reference.url);
    if (url?.protocol !== 'https:' || url.username || url.password) fail(path, 'an HTTPS source is required');
  }
}

function uniqueId(value, registry, path) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || registry.has(value)) fail(path, 'expected a unique URL slug');
}

function freeze(value) {
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) freeze(item);
    return Object.freeze(value);
  }
  return value;
}

function records(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter(file => file.isFile() && file.name.endsWith('.json'))
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap(({ name }) => list(JSON.parse(readFileSync(new URL(name, directory), 'utf8')), 1, name)
      .map((item, index) => [item, name + '[' + index + ']']));
}

for (const [guide, path] of records(protocolDirectory)) {
  textFields(guide, ['id', 'title', 'layer', 'stage', 'summary'], path);
  uniqueId(guide.id, protocolById, path);
  if (!stages.includes(guide.stage)) fail(path, 'invalid study stage');
  for (const section of list(guide.sections, 4, path + '.sections')) {
    textFields(section, ['title', 'text'], path);
    if (section.code !== undefined) textFields(section, ['code'], path);
  }
  for (const table of list(guide.wire, 1, path + '.wire')) {
    textFields(table, ['title', 'note'], path);
    for (const field of list(table.fields, 1, path + '.fields')) textFields(field, ['name', 'size', 'meaning'], path);
  }
  for (const block of list(guide.cli, 1, path + '.cli')) {
    textFields(block, ['platform', 'context'], path);
    for (const step of list(block.steps, 1, path + '.steps')) textFields(step, ['command', 'purpose', 'expected'], path);
  }
  textFields(guide.lab, ['title', 'setup'], path + '.lab');
  textList(guide.lab.tasks, 2, path + '.lab.tasks');
  textList(guide.lab.expected, 1, path + '.lab.expected');
  sources(guide.references, path + '.references');
  for (const lessonId of list(guide.lessonIds, 0, path + '.lessonIds')) {
    if (!getLesson(lessonId)) fail(path, 'unknown related lesson ' + lessonId);
  }
  protocolById.set(guide.id, freeze(guide));
}

for (const [project, path] of records(projectDirectory)) {
  textFields(project, ['id', 'trackId', 'title', 'summary', 'setup', 'filename', 'code', 'run', 'expected'], path);
  uniqueId(project.id, projectById, path);
  if (!getTrack(project.trackId) || getTrack(project.trackId).icon === 'network') fail(path, 'a programming path is required');
  if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(project.filename)) fail(path, 'invalid download filename');
  for (const step of list(project.steps, 3, path + '.steps')) textFields(step, ['title', 'text'], path);
  textList(project.checks, 3, path + '.checks');
  textList(project.extensions, 2, path + '.extensions');
  sources(project.references, path + '.references');
  projectById.set(project.id, freeze(project));
}

for (const track of tracks.filter(track => track.icon !== 'network')) {
  if (![...projectById.values()].some(project => project.trackId === track.id)) {
    fail(track.id, 'programming path requires a guided project');
  }
}

export const protocols = Object.freeze([...protocolById.values()]);
export const projects = Object.freeze([...projectById.values()]);
export const stagesInOrder = Object.freeze(stages);
export const getProtocol = id => protocolById.get(id);
export const getProject = id => projectById.get(id);

const rfcNumbers = new Set();
export const rfcReadingIndex = Object.freeze(records(standardsDirectory).map(([entry, path]) => {
  textFields(entry, ['title', 'published', 'status', 'group', 'focus'], path);
  if (!Number.isSafeInteger(entry.number) || entry.number < 1 || rfcNumbers.has(entry.number)) fail(path, 'invalid RFC number');
  rfcNumbers.add(entry.number);
  for (const relation of ['obsoletedBy', 'updates', 'updatedBy']) {
    if (list(entry[relation], 0, path + '.' + relation).some(number => !Number.isSafeInteger(number) || number < 1)) {
      fail(path, 'invalid related RFC number');
    }
  }
  if (typeof entry.guide !== 'string' || (entry.guide && !getProtocol(entry.guide))) fail(path, 'unknown protocol guide');
  return freeze(entry);
}));
