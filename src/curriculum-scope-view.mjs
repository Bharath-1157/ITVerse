import { getLesson } from './curriculum.mjs';
import { escapeHtml as html } from './html.mjs';
import { scopeStatuses, scopeView, sharedFoundations } from './curriculum-scope.mjs';
import { languageReferenceHref } from './language-reference.mjs';
import { languageWorkshops, languageWorkshopHref } from './language-workshops.mjs';

const route = '/curriculum-map';

function url(view, page = 1) {
  const params = new URLSearchParams();
  if (view.protocol) params.set('kind', 'protocols');
  for (const [name, value] of Object.entries({
    q: view.query, status: view.status, layer: view.layer,
    family: view.family, paradigm: view.paradigm, prerequisite: view.prerequisite,
  })) {
    if (value) params.set(name, value);
  }
  if (page > 1) params.set('page', String(page));
  return route + (params.size ? '?' + params : '');
}

function select(name, label, entries, value) {
  return `<div class="ui-field"><label for="scope-${name}">${label}</label>
    <select id="scope-${name}" name="${name}">
      <option value="">Any ${label.toLowerCase()}</option>
      ${entries.map(([id, title]) => `<option value="${html(id)}"${id === value ? ' selected' : ''}>${html(title)}</option>`).join('')}
    </select></div>`;
}

function filters(view) {
  const pairs = values => values.map(value => [value, value]);
  return `<form class="panel ui-toolbar catalog-toolbar" role="search" aria-label="Filter curriculum map" method="get" action="${route}">
    ${view.protocol ? '<input type="hidden" name="kind" value="protocols">' : ''}
    <div class="ui-field"><label for="scope-query">Search the map</label>
      <input type="search" id="scope-query" name="q" maxlength="80" value="${html(view.query)}"></div>
    ${select('status', 'Status', Object.entries(scopeStatuses), view.status)}
    ${view.protocol ? select('layer', 'Layer', pairs(view.layers), view.layer) +
      select('family', 'Family', pairs(view.families), view.family) :
      select('paradigm', 'Paradigm', pairs(view.paradigms), view.paradigm)}
    ${select('prerequisite', 'Prerequisite', view.prerequisites.map(lesson => [lesson.id, lesson.title]), view.prerequisite)}
    <button class="button button--primary" type="submit">Filter map</button>
  </form>`;
}

function prerequisiteLink(entry) {
  if (!entry.prerequisite) return '';
  const lesson = getLesson(entry.prerequisite);
  return `<a href="/lessons/${lesson.id}">Prerequisite · ${html(lesson.title)}</a>`;
}

function languageEntry(entry) {
  const details = entry.start ? `<a href="/tracks/${entry.id}">View syllabus</a>
      <a href="/lessons/${entry.start}">Start with the first lesson</a>
      <a href="/tracks/${entry.id}/coverage">Topic evidence</a>` : prerequisiteLink(entry);
  const progress = entry.coverage ? `<p class="small muted">${entry.lessons} lessons · ${entry.coverage.complete} of
    ${entry.coverage.total} topics fully reviewed · ${entry.coverage.missing} without a lesson</p>` : '';
  return `<li class="panel content-panel ui-stack">
    <header><p class="small muted">${html(entry.paradigms.join(' · '))} · ${scopeStatuses[entry.status]}</p>
      <h3>${html(entry.title)}</h3></header>
    <p>${html(entry.comparison)}</p>${progress}
    <p><strong>Next curriculum work</strong><br>${html(entry.next)}</p>
    <div class="resource-actions">${details}
      <a href="${html(languageReferenceHref(entry.id))}">Versions and library</a>
      ${languageWorkshops.some(workshop => workshop.id === entry.id) ?
        `<a href="${html(languageWorkshopHref(entry.id))}">Open language workshop</a>` : ''}
      ${entry.source ? `<a href="${html(entry.source)}">Official reference</a>` : ''}</div>
  </li>`;
}

function protocolEntry(entry) {
  const available = entry.guide ? `<a href="/protocols/${entry.guide}">Read the field guide</a>` :
    entry.lesson ? `<a href="/lessons/${entry.lesson}">Read the related lesson</a>` : '';
  return `<li class="panel content-panel ui-stack">
    <header><p class="small muted">${html(entry.layer)} · ${html(entry.family)} · ${scopeStatuses[entry.status]}
      ${entry.historical ? ' · Historical context' : ''}</p><h3>${html(entry.title)}</h3></header>
    <p><strong>Next curriculum work</strong><br>${html(entry.next)}</p>
    <div class="resource-actions">${available}${prerequisiteLink(entry)}</div>
  </li>`;
}

function pagination(view) {
  if (view.pages === 1) return '';
  return `<nav class="resource-actions" aria-label="Map pages">
    ${view.page > 1 ? `<a class="button button--secondary" href="${html(url(view, view.page - 1))}">Previous page</a>` : ''}
    <span class="small muted">Page ${view.page} of ${view.pages}</span>
    ${view.page < view.pages ? `<a class="button button--secondary" href="${html(url(view, view.page + 1))}">Next page</a>` : ''}
  </nav>`;
}

export function curriculumMapPage(params) {
  const view = scopeView(params);
  const reset = url({ protocol: view.protocol });
  return `<div class="container page-shell">
    <header class="resource-header"><a class="text-link resource-crumb" href="/learn">← Curriculum</a>
      <h1>Curriculum map</h1>
      <p class="lede">Find a starting lesson, compare language models, and see which network protocols have material available.</p>
    </header>
    <nav class="catalog-tabs" aria-label="Curriculum registers">
      <a href="${route}"${!view.protocol ? ' aria-current="page"' : ''}>Languages and technologies</a>
      <a href="${route}?kind=protocols"${view.protocol ? ' aria-current="page"' : ''}>Network protocols</a>
    </nav>
    ${!view.protocol && !view.filtered ? `<section class="panel content-panel ui-stack" aria-labelledby="foundation-order">
      <h2 id="foundation-order">Shared foundations</h2>
      <ol class="scope-list">${sharedFoundations.map(step => `<li><a href="/lessons/${step.lessonId}">${html(step.title)}</a></li>`).join('')}</ol>
      <a href="/coverage/computer-science">See the full computer science topic index</a>
    </section>` : ''}
    <section class="section ui-stack" aria-labelledby="scope-register">
      <div class="section-heading"><h2 id="scope-register">${view.protocol ? 'Protocol and technology register' : 'Language and technology register'}</h2>
        <a href="${view.protocol ? '/protocols' : '/coverage'}">${view.protocol ? 'Browse published guides' : 'Inspect reviewed topics'}</a></div>
      <p class="muted">${view.protocol ? 'Layers group protocols by function. A protocol may use services from another layer or span several layers.' :
        'In-progress paths have published lessons. Planned paths link to a starting prerequisite.'}</p>
      ${filters(view)}
      <div class="section-heading"><p class="small muted">${view.total} matching ${view.total === 1 ? 'entry' : 'entries'}</p>
        ${view.filtered ? `<a href="${reset}">Clear filters</a>` : ''}</div>
      ${view.entries.length ? `<ul class="guide-links">${view.entries.map(view.protocol ? protocolEntry : languageEntry).join('')}</ul>` :
        '<p class="panel content-panel">No entries match these filters.</p>'}
      ${pagination(view)}
    </section>
  </div>`;
}
