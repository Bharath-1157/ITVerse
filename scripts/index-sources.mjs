import { writeFileSync } from 'node:fs';
import { getSyllabus, tracks } from '../src/curriculum.mjs';
import { projects, protocols, rfcReadingIndex } from '../src/field-guides.mjs';
import { layouts, osiModel } from '../src/packet-tools.mjs';
import { trackEvidence } from '../src/learning-evidence.mjs';
import { glossaryEntries } from '../src/glossary.mjs';
import { languageScope } from '../src/curriculum-scope.mjs';
import { cWorkshopLabs } from '../src/c-workshop.mjs';
import { guidedChecks } from '../src/guided-learning.mjs';
import { interviewHref, interviewQuestions } from '../src/interview.mjs';
import { networkScenarios, networkStudioUrl } from '../src/network-studio.mjs';
import { cDialectReference, languageReferenceHref } from '../src/language-reference.mjs';
import { languageWorkshops, languageWorkshopHref } from '../src/language-workshops.mjs';
import { mergeLab } from '../src/practice-lab.mjs';

const entries = new Map();
const rfcByNumber = new Map(rfcReadingIndex.map(record => [record.number, record]));
const organizations = [
  ['rfc-editor.org', 'RFC Editor'], ['ietf.org', 'IETF'], ['ieee.org', 'IEEE'],
  ['ieee802.org', 'IEEE 802 Working Groups'], ['itu.int', 'ITU'],
  ['wireshark.org', 'Wireshark project'], ['frrouting.org', 'FRRouting project'],
  ['kernel.org', 'Linux kernel project'], ['cisco.com', 'Cisco'], ['juniper.net', 'Juniper Networks'],
  ['containerlab.dev', 'Containerlab'], ['open-std.org', 'ISO language working groups'],
  ['python.org', 'Python project'], ['oracle.com', 'Oracle'],
  ['dev.java', 'Dev.java'], ['mozilla.org', 'Mozilla and MDN contributors'],
  ['typescriptlang.org', 'Microsoft TypeScript project'], ['go.dev', 'Go project'],
  ['rust-lang.org', 'Rust project'], ['sqlite.org', 'SQLite project'],
  ['postgresql.org', 'PostgreSQL project'], ['gnu.org', 'GNU project'],
  ['geeksforgeeks.org', 'GeeksforGeeks'], ['nodejs.org', 'Node.js project'],
  ['whatwg.org', 'WHATWG'], ['w3.org', 'W3C'],
];
const base = new URL('../', import.meta.url);
const canonicalHost = host => host.replace(/^www\./u, '');

function register(reference, usedIn) {
  const parsed = new URL(reference.url);
  // Keep fragment-level links separate: an exact field section can need separate review.
  const existing = entries.get(parsed.href);
  const rfc = /(?:^|\/)rfc0*(\d+)(?:\.html|\/|$)/i.exec(parsed.pathname);
  const docNumber = reference.identifier ?? (rfc ? rfc[1] : null);
  const rfcEntry = rfc && rfcByNumber.get(Number(rfc[1]));
  const host = canonicalHost(parsed.hostname);
  const matchedOrg = organizations.find(([domain]) => host === domain || host.endsWith('.' + domain))?.[1];
  const accessDate = reference.accessed ?? null;
  const record = existing ?? {
    title: reference.title,
    url: parsed.href,
    organization: null,
    document: rfc ? 'RFC ' + docNumber : docNumber,
    publication: null,
    accessed: null,
    authority: null,
    usedIn: [],
  };
  record.organization ??= reference.organization ?? matchedOrg ?? null;
  record.publication ??= reference.published ?? rfcEntry?.published ?? null;
  if (accessDate && (!record.accessed || record.accessed < accessDate)) record.accessed = accessDate;
  record.authority ??= reference.authority ?? (rfc ? 'Primary RFC publication or standards metadata.' : null);
  if (!record.usedIn.includes(usedIn)) record.usedIn.push(usedIn);
  entries.set(parsed.href, record);
}

for (const track of tracks) {
  for (const lesson of track.lessons) {
    for (const ref of lesson.references) register(ref, '/lessons/' + lesson.id);
  }
  for (const module of getSyllabus(track.id).modules) {
    for (const ref of module.references) register(ref, '/tracks/' + track.id + '#module-' + module.id);
  }
  const inventory = trackEvidence(track.id);
  if (inventory) {
    const location = '/tracks/' + track.id + '/coverage';
    for (const ref of inventory.sources) register(ref, location);
    for (const module of inventory.modules) {
      for (const concept of module.concepts) if (concept.source) register(concept.source, location + '#' + module.moduleId);
    }
  }
}
for (const guide of protocols) {
  for (const ref of guide.references) register(ref, '/protocols/' + guide.id);
}
for (const term of glossaryEntries) {
  for (const ref of term.references) register(ref, term.url);
}
for (const lab of cWorkshopLabs) {
  for (const ref of lab.sources) register({ ...ref, title: ref.label }, '/c-workshop?lab=' + lab.id);
}
for (const check of guidedChecks) register(check.source, '/start#guided-check');
for (const question of interviewQuestions) {
  for (const ref of question.references) register(ref, interviewHref(question.id));
}
for (const scenario of networkScenarios) {
  for (const ref of scenario.references) register(ref, networkStudioUrl(scenario.id));
}
register(cDialectReference, languageReferenceHref('c-developer'));
for (const workshop of languageWorkshops) {
  register({ title: workshop.title + ' official documentation', url: workshop.reference }, languageWorkshopHref(workshop.id));
}
for (const ref of mergeLab.references) register(ref, '/practice-lab');
for (const entry of languageScope) {
  if (entry.source) {
    const query = new URLSearchParams({ q: entry.title });
    register({ title: entry.title + ' official reference', url: entry.source }, '/curriculum-map?' + query);
  }
}
for (const project of projects) {
  for (const ref of project.references) register(ref, '/practice/' + project.id);
}
for (const entry of rfcReadingIndex) {
  register({ title: entry.title, url: 'https://www.rfc-editor.org/info/rfc' + entry.number + '/', published: entry.published },
    '/standards?q=' + entry.number);
}
for (const layout of layouts) register(layout.source, '/tools/packet/' + layout.id);
register(osiModel.source, '/tools/osi');

const sorted = [...entries.values()].sort((left, right) => left.url.localeCompare(right.url));
writeFileSync(new URL('docs/source-reference-index.json', base), JSON.stringify(sorted, null, 2) + '\n');
console.log(sorted.length + ' distinct source locations indexed.');
console.log(sorted.filter(entry => entry.accessed).length + ' locations with an author-recorded access date.');
