import { readFileSync } from 'node:fs';
import { getLesson, getSyllabus } from './curriculum.mjs';
import { getChecklist } from './curriculum-coverage.mjs';
import { languageScope } from './curriculum-scope.mjs';
import { escapeHtml as html } from './html.mjs';

const libraryRows = JSON.parse(readFileSync(new URL('../curriculum/language-reference/areas.json', import.meta.url), 'utf8'));
const byId = new Map(libraryRows.map(row => [row.id, row]));
const present = new Set(languageScope.filter(entry => entry.start).map(entry => entry.id));
const text = value => typeof value === 'string' && Boolean(value.trim());
if (byId.size !== libraryRows.length || byId.size !== present.size || libraryRows.some(row =>
  !present.has(row.id) || !text(row.scope) || !Array.isArray(row.areas) || !row.areas.length ||
  new Set(row.areas.map(area => area.label)).size !== row.areas.length ||
  row.areas.some(area => !text(area.label) || !text(area.objective) || area.lesson &&
    getLesson(area.lesson)?.trackId !== row.id))) throw new Error('Invalid language reference scopes or lesson links.');

const cEditions = [
  ['C90', '-std=c90', 'Use the original ISO baseline when targeting an older C compiler.'],
  ['C95', '-std=iso9899:199409', 'GCC’s mode for C90 with Amendment 1. Check the installed compiler’s option names.'],
  ['C99', '-std=c99', 'Select the C99 language baseline before using C99 features in portable code.'],
  ['C11', '-std=c11', 'Check implementation support for optional facilities, including the C thread library.'],
  ['C17', '-std=c17', 'A defect-correction revision of C11. This is the registered C fixture baseline.'],
  ['C23', '-std=c23', 'The checked arithmetic lesson uses stdckdint.h. Test both compiler mode and header availability.'],
];
export const cDialectReference = Object.freeze({
  title: 'GCC manual · C dialect options', url: 'https://gcc.gnu.org/onlinedocs/gcc/C-Dialect-Options.html',
});
const base = '/language-reference';
export const languageReferenceHref = trackId => base + '?track=' + encodeURIComponent(trackId);

function cVersions() {
  return `<section class="section ui-stack"><h2>C standard editions</h2>
    <p>Choose the language mode explicitly. Library support also depends on the C library you build against.</p>
    <ul class="guide-links">${cEditions.map(([version, command, note]) => `<li class="panel content-panel ui-stack">
      <h3>${version}</h3><p><code>${command}</code></p><p>${note}</p>
    </li>`).join('')}</ul><p><a href="${cDialectReference.url}">${cDialectReference.title}</a></p></section>`;
}

function library(resource) {
  return `<section class="section ui-stack" aria-labelledby="library-areas"><h2 id="library-areas">Standard library and runtime areas</h2>
    <ul class="guide-links">${resource.areas.map(area => `<li class="panel content-panel ui-stack">
      <h3><code>${html(area.label)}</code></h3><p>${html(area.objective)}</p>
      ${area.lesson ? `<a href="/lessons/${area.lesson}">${html(getLesson(area.lesson).title)}</a>` :
        '<p class="small muted">Dedicated lesson planned</p>'}
    </li>`).join('')}</ul></section>`;
}

function modules(entry) {
  const checklist = getChecklist(entry.id);
  const syllabus = getSyllabus(entry.id);
  return `<section class="section ui-stack"><h2>Concept coverage by module</h2>
    <ul class="guide-links">${checklist.modules.map(module => {
      const complete = module.topics.filter(topic => topic.state === 'complete').length;
      const missing = module.topics.filter(topic => topic.state === 'missing').length;
      return `<li class="panel content-panel ui-stack"><h3><a href="/tracks/${entry.id}#module-${module.id}">${html(module.title)}</a></h3>
        <p class="small muted">${html(syllabus.modules.find(item => item.id === module.id).group ?? 'Course modules')}</p>
        <p>${complete} of ${module.topics.length} topics reviewed · ${missing} without a lesson</p>
        <a href="/tracks/${entry.id}/coverage?module=${module.id}#checklist">Inspect the evidence</a></li>`;
    }).join('')}</ul>
    <details class="panel content-panel"><summary>Official references for this course</summary>
      <ul class="scope-list">${checklist.sources.map(source => `<li><a href="${html(source.url)}">${html(source.title)}</a></li>`).join('')}</ul>
    </details></section>`;
}

export function languageReferencePage(params) {
  const entry = languageScope.find(item => item.id === params.get('track')) ?? languageScope.find(item => item.id === 'c-developer');
  const resource = byId.get(entry.id);
  return `<div class="container page-shell guided-shell"><header class="resource-header">
    <h1>Language reference</h1><p class="lede">Find each course’s runtime scope, library areas, and concept evidence.</p>
    <div class="resource-actions"><a href="/curriculum-map">Curriculum map</a><a href="/c-workshop">C Workshop</a></div>
    </header>
    <form class="panel ui-toolbar catalog-toolbar" action="${base}" method="get">
      <div class="ui-field"><label for="reference-track">Language or technology</label><select id="reference-track" name="track">
        ${languageScope.map(item => `<option value="${item.id}"${item.id === entry.id ? ' selected' : ''}>
          ${html(item.title)}${item.start ? '' : ' · Planned'}</option>`).join('')}</select></div>
      <button class="button button--primary" type="submit">Show reference</button>
    </form>
    <section class="panel content-panel ui-stack" aria-labelledby="reference-scope">
      <h2 id="reference-scope">${html(entry.title)} scope</h2>
      <p>${html(resource?.scope ?? 'Version scope and library coverage are planned for this path.')}</p>
      ${entry.start ? `<a href="/tracks/${entry.id}">View syllabus</a>` :
        `<p>${html(entry.next)}</p><a href="/lessons/${entry.prerequisite}">Open the prerequisite lesson</a>`}
    </section>
    ${entry.id === 'c-developer' ? cVersions() : ''}
    ${resource ? library(resource) + modules(entry) : ''}
  </div>`;
}
