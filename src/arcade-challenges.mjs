import { readFileSync } from 'node:fs';

const sourceRoot = new URL('../curriculum/arcade/challenges/', import.meta.url);
const extensions = {
  c: 'c', cpp: 'cpp', python: 'py', java: 'java', javascript: 'mjs', typescript: 'ts',
  html: 'html', css: 'css', sqlite: 'sql', bash: 'sh', go: 'go', rust: 'rs',
};
const limits = { input: 12_000, stdout: 6000, stderr: 2000 };
const standards = { c: ['c17', 'c23'], cpp: ['c++17', 'c++20', 'c++23'], java: ['17', '21'], rust: ['2021', '2024'] };
const nonempty = (text, max) => typeof text === 'string' && text.trim().length > 0 && text.length <= max;
const boundedList = (list, min, max, check) => Array.isArray(list) && list.length >= min && list.length <= max && list.every(check);
const isDocument = runtime => runtime === 'html' || runtime === 'css';

function isReference(reference) {
  const url = typeof reference?.url === 'string' && URL.parse(reference.url);
  return nonempty(reference?.title, 150) && url?.protocol === 'https:' && !url.username && !url.password;
}

function documentCheck(check) {
  const fields = ['count', 'text', 'attribute', 'style', 'layout'].filter(key => Object.hasOwn(check, key));
  if (!nonempty(check.name, 120) || !nonempty(check.selector, 180) || fields.length !== 1) return false;
  if (fields[0] === 'count') return Number.isSafeInteger(check.count) && check.count >= 0 && check.count <= 100;
  if (fields[0] === 'text') return nonempty(check.text, 150);
  if (fields[0] === 'attribute') return Array.isArray(check.attribute) && check.attribute.length === 2 &&
    check.attribute.every(value => nonempty(value, 120));
  if (fields[0] === 'style') return Array.isArray(check.style) && check.style.length === 2 &&
    check.style.every(value => nonempty(value, 120));
  return ['same-row', 'stacked'].includes(check.layout);
}

export function readArcadeChallenge(challenge, catalogName, id) {
  if (challenge === undefined) return null;
  function requireValue(valid, message) {
    if (!valid) throw new Error('Arcade ' + id + ': ' + message);
  }
  requireValue(challenge && typeof challenge === 'object', 'invalid code project');
  const { runtime, filename, standard, brief, requirements, walkthrough, minutes, references, cases, markup } = challenge;
  const group = /^challenges-([a-z]+)\.json$/.exec(catalogName)?.[1];
  requireValue(group && Object.hasOwn(extensions, runtime) && /^[a-zA-Z][a-zA-Z0-9_-]*\.[a-z]+$/.test(filename) &&
    filename.endsWith('.' + extensions[runtime]), 'unrecognized project fixture file');
  requireValue(standard === undefined || standards[runtime]?.includes(standard), 'unsupported compiler standard');
  requireValue(nonempty(brief, 1300) && boundedList(requirements, 2, 8, value => nonempty(value, 360)) &&
    boundedList(walkthrough, 2, 9, value => nonempty(value, 470)) && Number.isSafeInteger(minutes) &&
    minutes >= 10 && minutes <= 180 && boundedList(references, 1, 6, isReference), 'missing project instructions');
  const document = isDocument(runtime);
  requireValue(runtime === 'css' ? nonempty(markup, 12_000) : markup === undefined, 'provide a fixed component for CSS only');
  requireValue(boundedList(cases, 2, 8, test => {
    if (!test || !nonempty(test.name, 120)) return false;
    if (document) return Number.isSafeInteger(test.width) && test.width >= 260 && test.width <= 1200 &&
      boundedList(test.checks, 1, 12, check => check && documentCheck(check));
    const outputs = { ...test, stderr: test.stderr ?? '' };
    return Object.entries(limits).every(([property, max]) => typeof outputs[property] === 'string' &&
      outputs[property].length <= max && !outputs[property].includes('\0')) &&
      (test.status === undefined || Number.isSafeInteger(test.status) && test.status >= 0 && test.status <= 125) &&
      (runtime !== 'javascript' || !test.status && !test.stderr);
  }) && new Set(cases.map(test => test.name)).size === cases.length, 'provide distinct runnable acceptance cases');
  const directory = new URL(group + '/' + id + '/', sourceRoot);
  const starter = readFileSync(new URL('starter/' + filename, directory), 'utf8');
  const solution = readFileSync(new URL('solution/' + filename, directory), 'utf8');
  requireValue(nonempty(starter, 24_000) && nonempty(solution, 24_000) && starter.trim() !== solution.trim(),
    'starter and worked solution must be different, nonempty programs');
  return { ...challenge, starter, solution, execution: document || runtime === 'javascript' ? 'browser' : 'local' };
}
