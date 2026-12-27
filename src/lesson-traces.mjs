import { readFileSync, readdirSync } from 'node:fs';
import { captureLibrary } from './capture-library.mjs';
import { getLesson, tracks } from './curriculum.mjs';
import { getVisual, lessonExampleEvidence, lessonVisuals, visualsForLesson } from './learning-evidence.mjs';
import { networkScenarios, networkStudioUrl } from './network-studio.mjs';

const visualSources = new URL('../curriculum/visual-trace-sources/', import.meta.url);
const assignments = new Map();
const collapseSpaces = value => value.trim().replace(/\s+/gu, ' ');

function fail(id, message) {
  throw new Error('Lesson trace ' + id + ': ' + message);
}

function lessonCode(lesson) {
  return lesson.body.flatMap((section, index) => {
    if (!section.code) return [];
    const evidence = lessonExampleEvidence(lesson, section.example
      ? { filename: section.example.filename } : { section: section.title });
    return [{
      title: section.title,
      filename: section.example?.filename ?? section.filename,
      index,
      lines: section.code.replaceAll('\r\n', '\n').split('\n'),
      registered: Boolean(evidence),
    }];
  });
}

const diagramsByLesson = new Map();
const lessonData = new Map();
for (const track of tracks) {
  const isNetwork = track.icon === 'network';
  for (const lesson of track.lessons) {
    if (!visualsForLesson(lesson.id).length) fail(lesson.id, 'a published lesson needs a diagram');
    const code = isNetwork ? [] : lessonCode(lesson);
    const examples = code.filter(section => section.registered);
    if (!isNetwork && !examples.length) fail(lesson.id, 'a programming trace needs a registered code example');
    const scenarios = isNetwork ? networkScenarios.filter(scenario => scenario.prerequisites.includes(lesson.id)) : [];
    const captures = isNetwork ? captureLibrary.filter(capture => capture.lesson === lesson.id) : [];
    lessonData.set(lesson.id, { lesson, isNetwork, code, examples, scenarios, captures });
  }
}

let sourceFiles;
try {
  sourceFiles = readdirSync(visualSources);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  sourceFiles = [];
}
for (const file of sourceFiles.filter(name => name.endsWith('.json')).sort()) {
  const records = JSON.parse(readFileSync(new URL(file, visualSources), 'utf8'));
  if (!Array.isArray(records)) fail(file, 'expected source mappings');
  for (const record of records) {
    const visual = getVisual(record.visualId);
    const context = lessonData.get(visual?.lessonId);
    if (!context || context.isNetwork || assignments.has(record.visualId) ||
      !Array.isArray(record.frames) || !record.frames.length) fail(file, 'invalid mapping for ' + record.visualId);
    const map = new Map();
    for (const entry of record.frames) {
      const { step, line, endLine = line, snippet } = entry;
      const matches = context.code.filter(example => example.title === entry.section);
      const [example] = matches;
      if (!Number.isInteger(step) || step < 1 || step > visual.frames.length || map.has(step) ||
        matches.length !== 1 || !Number.isInteger(line) || line < 1 || !Number.isInteger(endLine) ||
        endLine < line || endLine > example.lines.length) {
        fail(record.visualId, 'invalid source section or line range for step ' + step);
      }
      if (snippet !== undefined && (typeof snippet !== 'string' || !snippet.trim() ||
        !example.lines.slice(line - 1, endLine).join('\n').includes(snippet))) {
        fail(record.visualId, 'excerpt is outside the bound lines for step ' + step);
      }
      map.set(step, { example, line, endLine, snippet, exact: true });
    }
    assignments.set(visual.id, map);
  }
}

function findSource(marker, examples) {
  if (typeof marker !== 'string' || !marker.trim()) return null;
  const target = collapseSpaces(marker);
  if (target.length < 4 || /^\d+$/u.test(target)) return null;
  const matches = [];
  for (const example of examples) {
    for (const [index, line] of example.lines.entries()) {
      const code = collapseSpaces(line);
      const position = code.indexOf(target);
      if (position < 0) continue;
      const left = code[position - 1] ?? '';
      const right = code[position + target.length] ?? '';
      if ((/[\w$]/u.test(left) && /^[\w$]/u.test(target)) ||
        (/[\w$]/u.test(right) && /[\w$]$/u.test(target))) continue;
      matches.push({ example, line: index + 1, endLine: index + 1, exact: true, whole: code === target });
    }
  }
  const whole = matches.filter(match => match.whole);
  const candidates = whole.length ? whole : matches;
  return candidates.length === 1 ? candidates[0] : null;
}

function packetEvidence(visual, frame) {
  if (frame.evidence === undefined) return null;
  const item = frame.evidence;
  if (!item || !['capture', 'model'].includes(item.kind) || typeof item.label !== 'string' || !item.label.trim() ||
    item.href !== undefined && (typeof item.href !== 'string' ||
      !/^\/captures(?:\/[a-z0-9/-]+)?(?:#[a-z0-9-]+)?$/iu.test(item.href) ||
      !captureLibrary.some(capture => item.href === '/captures#' + capture.id ||
        item.href === '/captures/' + capture.id + '/download'))) {
    fail(visual.id, 'invalid packet evidence link or label');
  }
  return item;
}

for (const visual of lessonVisuals) {
  const { lesson, isNetwork, examples, scenarios, captures } = lessonData.get(visual.lessonId);
  const references = isNetwork ? [] : visual.frames.map((frame, index) =>
    assignments.get(visual.id)?.get(index + 1) ?? findSource(frame.line, examples));
  const related = references.find(Boolean)?.example ?? examples[0];
  diagramsByLesson.set(visual.id, {
    kind: isNetwork ? 'packet' : 'execution',
    lesson,
    frames: visual.frames.map((frame, index) => isNetwork
      ? { evidence: packetEvidence(visual, frame) }
      : { source: references[index] ?? { example: related, exact: false } }),
    links: [
      ...scenarios.map(scenario => ({ href: networkStudioUrl(scenario.id), label: scenario.title })),
      ...captures.map(capture => ({ href: '/captures#' + capture.id, label: capture.title })),
    ],
  });
}

for (const { lesson, isNetwork } of lessonData.values()) {
  const visuals = visualsForLesson(lesson.id);
  const hasTrace = visuals.some(visual => isNetwork
    ? visual.frames.some(frame => frame.edges.length > 0)
    : diagramsByLesson.get(visual.id).frames.some(frame => frame.source?.exact));
  if (!hasTrace) fail(lesson.id, isNetwork ? 'missing a connected packet or device flow' : 'missing a source-linked execution step');
}

export const traceForVisual = id => diagramsByLesson.get(id);
