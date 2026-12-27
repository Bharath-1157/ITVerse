import { getLesson } from './curriculum.mjs';
import { getProtocol } from './field-guides.mjs';
import { escapeHtml as html } from './html.mjs';
import { filterGlossary, glossaryGroups } from './glossary.mjs';

function termCard(term) {
  const lessonLinks = term.lessonIds.map(id => `<li><a href="/lessons/${id}">${html(getLesson(id).title)}</a></li>`);
  const guideLinks = term.protocolIds.map(id => `<li><a href="/protocols/${id}">${html(getProtocol(id).title)}</a></li>`);
  return `<article class="panel content-panel" id="${term.id}" aria-labelledby="${term.id}-title">
    <h3 id="${term.id}-title">${html(term.title)}</h3>
    ${term.aliases.length ? `<p class="small muted">Also called ${html(term.aliases.join(' · '))}</p>` : ''}
    <p>${html(term.summary)}</p>
    <p>${html(term.example)}</p>
    <div><strong>Related lessons and guides</strong><ul class="scope-list">${[...lessonLinks, ...guideLinks].join('')}</ul></div>
    <details><summary>Sources</summary><ul class="reference-links">${term.references.map(reference =>
      `<li><a href="${html(reference.url)}">${html(reference.title)}</a></li>`).join('')}</ul></details>
  </article>`;
}

export function glossaryPage(filters = new URLSearchParams()) {
  const query = (filters.get('q') ?? '').trim().slice(0, 80);
  const requestedGroup = filters.get('group');
  const group = Object.hasOwn(glossaryGroups, requestedGroup) ? requestedGroup : '';
  const terms = filterGlossary({ query, group });
  const groups = Object.entries(glossaryGroups).map(([id, label]) =>
    ({ id, label, entries: terms.filter(term => term.group === id) })).filter(({ entries }) => entries.length);
  return `<div class="container page-shell">
    <header class="resource-header"><a class="text-link resource-crumb" href="/learn">← Curriculum</a>
      <h1>Glossary</h1><p class="lede">Look up a term, see it in context, and open the lesson that uses it.</p>
    </header>
    <form class="ui-toolbar panel catalog-toolbar" action="/glossary" method="get" role="search" aria-label="Glossary">
      <div class="ui-field"><label for="glossary-query">Find a term</label><input id="glossary-query" name="q" type="search" value="${html(query)}" maxlength="80" placeholder="Try storage duration, MTU, or TCP"></div>
      <div class="ui-field"><label for="glossary-group">Subject</label><select id="glossary-group" name="group"><option value="">All subjects</option>
        ${Object.entries(glossaryGroups).map(([id, label]) =>
          `<option value="${id}"${group === id ? ' selected' : ''}>${html(label)}</option>`).join('')}</select></div>
      <button class="button button--primary" type="submit">Search</button>
    </form>
    <div class="catalog-status"><p>${terms.length} ${terms.length === 1 ? 'term' : 'terms'}</p>
      ${query || group ? '<a href="/glossary">Clear filters</a>' : ''}</div>
    ${groups.length ? groups.map(({ id, label, entries }) => `<section class="catalog-section ui-stack" aria-labelledby="glossary-${id}">
      <h2 id="glossary-${id}">${html(label)}</h2>
      ${entries.map(termCard).join('')}
    </section>`).join('') : '<section class="panel content-panel"><h2>No matching terms</h2><p>Try a different keyword or search all subjects.</p></section>'}
  </div>`;
}
