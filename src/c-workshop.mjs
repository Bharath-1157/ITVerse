import { readFileSync, readdirSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';

const workshopDirectory = new URL('../curriculum/c-workshop/', import.meta.url);
const slugs = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const filenames = /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/u;
const ids = new Set();

const text = value => typeof value === 'string' && Boolean(value.trim());

function requireValue(valid, path, detail) {
  if (!valid) throw new Error('C Workshop ' + path + ': ' + detail);
}

function validateTextFields(row, fields, path) {
  requireValue(row && fields.every(field => text(row[field])), path, 'expected named text fields');
}

function validateStep(step, fileLines, path) {
  validateTextFields(step, ['title', 'summary', 'evidence'], path);
  const { file, start, end } = step.source ?? {};
  requireValue(fileLines.has(file) && Number.isInteger(start) && Number.isInteger(end) &&
    start >= 1 && end >= start && end <= fileLines.get(file), path, 'source range must be inside a provided file');
  requireValue(Array.isArray(step.state) && step.state.length > 0, path, 'add state rows');
  for (const row of step.state) validateTextFields(row, ['name', 'value'], path + ' state');
  if (step.slots) {
    const { label, labels, values, active } = step.slots;
    requireValue(text(label) && Array.isArray(labels) && labels.length > 0 && labels.every(text) &&
      Array.isArray(values) && labels.length === values.length && values.every(text) &&
      (active === undefined || Number.isSafeInteger(active) && active >= 0 && active < labels.length),
    path, 'invalid visual slots or active element');
  }
}

function validateLab(lab, name) {
  validateTextFields(lab, ['id', 'title', 'summary', 'goal', 'environment'], name);
  requireValue(lab.version === 1 && slugs.test(lab.id) && !ids.has(lab.id) && Number.isSafeInteger(lab.minutes) &&
    lab.minutes > 0, name, 'expected version 1, a unique ID and positive minutes');
  ids.add(lab.id);
  validateTextFields(lab.local, ['setup', 'commands', 'cleanup'], name + ' local run');
  validateTextFields(lab.interview, ['prompt', 'answer'], name + ' interview');
  requireValue(Array.isArray(lab.lessonIds) && lab.lessonIds.length > 0 && lab.lessonIds.every(getLesson) &&
    Array.isArray(lab.recap) && lab.recap.length > 0 && lab.recap.every(text), name, 'add lesson links and recap');
  requireValue(Array.isArray(lab.sources) && lab.sources.length > 0, name, 'add source evidence');
  for (const source of lab.sources) {
    validateTextFields(source, ['label', 'url'], name + ' reference');
    const url = URL.parse(source.url);
    requireValue(url?.protocol === 'https:' && !url.username && !url.password, name, 'invalid reference URL');
  }

  requireValue(Array.isArray(lab.files) && lab.files.length > 0, name, 'provide source files');
  const fileLines = new Map();
  for (const file of lab.files) {
    validateTextFields(file, ['name', 'code'], name + ' source');
    requireValue(filenames.test(file.name) && !fileLines.has(file.name), name, 'invalid or repeated source filename');
    fileLines.set(file.name, file.code.split('\n').length);
  }
  requireValue(Array.isArray(lab.sharedSteps), name, 'share any common events in sharedSteps');
  requireValue(Array.isArray(lab.scenarios) && lab.scenarios.length >= 2, name, 'provide two testable paths');
  const scenarios = new Set();
  return {
    ...lab,
    scenarios: lab.scenarios.map(scenario => {
      validateTextFields(scenario, ['id', 'label', 'summary'], name + ' scenario');
      const path = name + '/' + scenario.id;
      requireValue(slugs.test(scenario.id) && !scenarios.has(scenario.id) &&
        Array.isArray(scenario.steps) && scenario.steps.length > 0, path, 'add a unique scenario with events');
      scenarios.add(scenario.id);
      const steps = [...lab.sharedSteps, ...scenario.steps];
      steps.forEach((step, index) => validateStep(step, fileLines, path + ' step ' + (index + 1)));
      const quiz = scenario.prediction;
      validateTextFields(quiz, ['prompt'], path + ' prediction');
      requireValue(Number.isSafeInteger(quiz.step) && quiz.step >= 0 && quiz.step < steps.length - 1 &&
        Array.isArray(quiz.choices) && quiz.choices.length >= 2 && Number.isSafeInteger(quiz.correct) &&
        quiz.correct >= 0 && quiz.correct < quiz.choices.length,
      path, 'prediction must precede a result and identify a correct choice');
      for (const choice of quiz.choices) validateTextFields(choice, ['label', 'feedback'], path + ' prediction choice');
      return { ...scenario, steps };
    }),
  };
}

export const cWorkshopLabs = Object.freeze(
  readdirSync(workshopDirectory).filter(file => file.endsWith('.json')).sort()
    .map(file => Object.freeze(validateLab(
      JSON.parse(readFileSync(new URL(file, workshopDirectory), 'utf8')), file,
    ))),
);

export const getCWorkshopLab = id => cWorkshopLabs.find(lab => lab.id === id);
