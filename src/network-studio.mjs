import { readFileSync } from 'node:fs';
import { getLesson } from './curriculum.mjs';
import { getProtocol } from './field-guides.mjs';

const raw = JSON.parse(readFileSync(new URL('../curriculum/network-studio/events.json', import.meta.url), 'utf8'));
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const layers = new Set(['Application', 'Transport', 'Internet', 'Link']);
const text = value => typeof value === 'string' && value.trim().length > 0;
const list = (value, min = 1, max = 24) => Array.isArray(value) && value.length >= min && value.length <= max;

function ensure(condition, context, message) {
  if (!condition) throw new Error('Network studio ' + context + ': ' + message);
}

function indexed(records, context) {
  const entries = new Map();
  for (const record of records) {
    ensure(typeof record.id === 'string' && slug.test(record.id) && !entries.has(record.id), context, 'expected unique slugs');
    entries.set(record.id, record);
  }
  return entries;
}

function sourceLink(value) {
  const url = typeof value === 'string' ? URL.parse(value) : null;
  return url?.protocol === 'https:' && !url.username && !url.password;
}

function fieldsValid(layer) {
  return text(layer.name) && text(layer.summary) && list(layer.fields, 1, 14) &&
    layer.fields.every(field => text(field.name) && text(field.value) && text(field.why) &&
      (field.bits === undefined || Number.isInteger(field.bits) && field.bits > 0 && field.bits <= 4096));
}

function validateScenario(scenario) {
  const { id } = scenario;
  ensure([scenario.title, scenario.summary, scenario.group, scenario.goal].every(text), id, 'missing overview');
  ensure(list(scenario.assumptions) && scenario.assumptions.every(text), id, 'missing model limits');
  ensure(list(scenario.prerequisites) && scenario.prerequisites.every(id => getLesson(id)), id, 'invalid prerequisite lesson');
  ensure(list(scenario.protocols) && scenario.protocols.every(id => getProtocol(id)), id, 'invalid protocol guide');
  ensure(list(scenario.nodes, 2, 4) && list(scenario.links, 1, 6) && list(scenario.references) && list(scenario.events, 2, 16),
    id, 'invalid node, link, reference, or event count');
  const nodes = indexed(scenario.nodes, id);
  ensure(scenario.nodes.every(node => text(node.label) && text(node.role) &&
    list(node.interfaces, 1, 4) && node.interfaces.every(text)), id, 'invalid device or interface');
  const connections = new Set();
  for (const link of scenario.links) {
    const key = [link.first, link.second].sort().join('/');
    ensure(link.first !== link.second && nodes.has(link.first) && nodes.has(link.second) && !connections.has(key) &&
      [link.firstPort, link.secondPort, link.label].every(text), id, 'invalid or repeated link');
    connections.add(key);
  }
  const references = indexed(scenario.references, id);
  ensure(scenario.references.every(reference => text(reference.title) && sourceLink(reference.url)), id, 'invalid standard reference');
  const events = indexed(scenario.events, id);
  for (const event of scenario.events) {
    const location = id + '/' + event.id;
    ensure(nodes.has(event.actor) && nodes.has(event.source) && nodes.has(event.destination) &&
      (event.source === event.destination || connections.has([event.source, event.destination].sort().join('/'))),
    location, 'unknown actor or packet crosses an undeclared link');
    ensure([event.action, event.protocol, event.message, event.explanation].every(text) &&
      layers.has(event.layer) && references.has(event.reference) &&
      Number.isInteger(event.durationMs) && event.durationMs >= 250 && event.durationMs <= 5000,
    location, 'missing activity, duration, or source');
    ensure(list(event.packet, 0, 5) && event.packet.every(fieldsValid), location, 'invalid packet fields');
    ensure(list(event.state, 1, 5) && event.state.every(change =>
      nodes.has(change.node) && [change.name, change.before, change.after].every(text)), location, 'invalid device state');
  }
  const question = scenario.prediction;
  ensure(question && events.has(question.at) && text(question.prompt) && list(question.options, 2, 4),
    id, 'missing prediction');
  const options = indexed(question.options, id + '/prediction');
  ensure(question.options.every(option => text(option.title) && text(option.feedback)) && options.has(question.correct),
    id, 'invalid prediction choice or answer');
}

export function validateNetworkStudio(bank) {
  ensure(bank.version === 1 && list(bank.scenarios, 1, 32), 'bank', 'unsupported schema or empty scenario list');
  const byId = indexed(bank.scenarios, 'bank');
  for (const scenario of bank.scenarios) {
    validateScenario(scenario);
    const variant = scenario.compare;
    ensure(variant === undefined || variant.id !== scenario.id && byId.has(variant.id) && text(variant.change),
      scenario.id, 'unknown comparison scenario');
  }
  return bank.scenarios;
}

export const networkScenarios = Object.freeze(validateNetworkStudio(raw));

export function resolveStudioStep(params) {
  const scenario = networkScenarios.find(item => item.id === params.get('scenario')) ?? networkScenarios[0];
  const parsed = Number(params.get('step') ?? 1);
  const step = Number.isSafeInteger(parsed) ? Math.min(scenario.events.length, Math.max(1, parsed)) : 1;
  const prediction = scenario.prediction.options.find(option => option.id === params.get('prediction'));
  return { scenario, step, prediction };
}

export function networkStudioUrl(scenarioId, step = 1, prediction) {
  const params = new URLSearchParams({ scenario: scenarioId, step: String(step) });
  if (prediction) params.set('prediction', prediction);
  return '/studio/network?' + params;
}
