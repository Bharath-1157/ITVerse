import { escapeHtml as html } from './html.mjs';
import { glossaryEntries } from './glossary.mjs';
import { lessonHelpSteps } from './study-views.mjs';
import {
  conceptFollowers, conceptSelection, extensions, getConcept, guidedChecks, guidedSelection, paths, regions,
} from './guided-learning.mjs';

const modeLabels = { guided: 'Guided Path', reference: 'Explore / Reference', practice: 'Practice' };
const script = '<script src="/guided-learning.js" defer></script>';
const lessonHref = lesson => '/lessons/' + lesson.id;
const option = (id, label, selected) => `<option value="${id}"${selected ? ' selected' : ''}>${html(label)}</option>`;

function startHref(view, updates = {}) {
  const query = new URLSearchParams();
  const values = { goal: view.path?.id, mode: view.mode, pace: view.pace, experience: view.experience, ...updates };
  for (const [name, value] of Object.entries(values)) if (value) query.set(name, value);
  return '/start?' + query;
}

function modes(view) {
  return `<nav class="catalog-tabs" aria-label="Learning experience">
    ${Object.entries(modeLabels).map(([id, label]) =>
      `<a href="${html(startHref(view, { mode: id }))}"${id === view.mode ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
  </nav>`;
}

function diagnostic(view) {
  return `<form action="/start" method="get" class="panel content-panel ui-stack guided-form" aria-label="Plan a study session">
    <input type="hidden" name="mode" value="${view.mode}">
    <div class="guided-fields">
      <label>What would you like to do?
        <select name="goal" required><option value="">Choose a goal</option>
          ${paths.map(path => option(path.id, path.title, view.path?.id === path.id)).join('')}</select>
      </label>
      <label>How familiar are you with the basics?
        <select name="experience">${option('new', 'Start from the beginning', view.experience === 'new')}
          ${option('some', 'I already know some basics', view.experience === 'some')}</select>
      </label>
      <label>How long is this session?
        <select name="pace">${[15, 30, 45].map(minutes => option(minutes, minutes + ' minutes', minutes === view.pace)).join('')}</select>
      </label>
    </div>
    <div class="resource-actions"><button type="submit" class="button button--primary">Show my path</button>
      <a href="/concept-map">Skip to the concept map</a></div>
  </form>`;
}

function readAndPractice(view) {
  const path = view.path;
  const duration = path.concepts.reduce((sum, concept) => sum + concept.lesson.minutes, 0);
  const extension = extensions[path.extension];
  const lessons = view.mode === 'practice'
    ? path.concepts.filter(concept => concept.id === view.exercise?.concept)
    : path.concepts;
  const primary = view.experience === 'some' || view.mode === 'practice' ? '#guided-check' :
    lessonHref(lessons[0].lesson) + (view.mode === 'reference' ? '?mode=read' : '');
  return `<section aria-labelledby="path-heading" class="section ui-stack">
      <header class="panel content-panel ui-stack guided-path-head">
        <h2 id="path-heading">${html(path.title)}</h2><p>${html(path.summary)}</p>
        <p class="small muted">${path.concepts.length} missions · About ${duration} minutes of lessons and practice</p>
        <p class="small muted">${view.experience === 'some' ? 'Start with a check to see which prerequisite is worth revisiting.' :
          'Start with the first concept. Its outcome explains what you’ll use later.'}
          ${duration > view.pace ? 'Continue in another session when you reach your ' + view.pace + '-minute limit.' : 'This path fits your selected session.'}</p>
        <div class="resource-actions">
          <a class="button button--primary" data-guided-resume="${path.id}" href="${primary}">
            ${primary.startsWith('#') ? 'Try the check' : 'Start first mission'}</a>
          <a href="${extension.href}">${extension.title}</a>
        </div>
      </header>
      <ol class="guided-missions">${lessons.map(({ id, title, outcome, prerequisites, lesson }) => {
        const fits = lesson.timing && lesson.minutes > view.pace ?
          `<p class="small muted">Split this mission into ${lesson.timing.study} minutes of study and ${lesson.timing.practice} minutes of practice.</p>` : '';
        return `<li class="panel content-panel ui-stack" data-guided-concept="${id}">
          <h3>${html(title)}</h3><p>${html(outcome)}</p>
          <p class="small muted">${lesson.minutes} min · ${html(lesson.level ?? 'Foundation')}</p>${fits}
          ${prerequisites.length ? `<p class="small">Prerequisites ${prerequisites.map(key =>
            `<a href="${lessonHref(getConcept(key).lesson)}">${html(getConcept(key).title)}</a>`).join(' · ')}</p>` : ''}
          <p class="small muted" data-concept-progress></p>
          <div class="resource-actions"><a data-guided-lesson="${path.id}" href="${lessonHref(lesson)}${view.mode === 'practice' ? '?mode=practice' : '?mode=read'}">
            ${view.mode === 'practice' ? 'Open lesson practice' : 'Open mission'} →</a></div>
        </li>`;
      }).join('')}</ol>
    </section>`;
}

function knowledgeCheck(view) {
  const exercise = view.exercise;
  const done = view.selected !== null;
  const success = view.selected === exercise.answer;
  const next = view.path.concepts.find(concept => concept.prerequisites.includes(exercise.concept)) ??
    view.path.concepts.findLast(concept => concept.id !== exercise.concept);
  return `<section id="guided-check" aria-labelledby="check-heading" class="section panel content-panel ui-stack">
    <h2 id="check-heading">${html(exercise.title)}</h2>
    <p>${html(exercise.prompt)}</p><pre class="guided-snippet"><code>${html(exercise.code)}</code></pre>
    ${done ? `<div class="notice ${success ? '' : 'notice--error'}" role="status"
      ${success ? `data-pass-check="${exercise.id}" data-pass-concept="${exercise.concept}"` : ''}>
      <strong>${success ? 'Correct' : 'Revisit this step'}</strong>
      <p>${html(exercise.choices[view.selected][1])}</p></div>` : ''}
    ${success ? `<p>${html(exercise.recap)}</p><p class="small muted">A first correct answer earns 10 XP on this browser.</p>
      <div class="resource-actions"><a href="${lessonHref(next.lesson)}">Next mission · ${html(next.title)}</a>
      <a href="${html(startHref(view))}#guided-check">Practice again</a></div>` : `
      <form action="/start#guided-check" method="get" class="ui-stack">
        <input type="hidden" name="goal" value="${view.path.id}"><input type="hidden" name="experience" value="${view.experience}">
        <input type="hidden" name="mode" value="${view.mode}"><input type="hidden" name="pace" value="${view.pace}">
        <fieldset class="guided-choices"><legend>Choose a prediction</legend>
        ${exercise.choices.map(([choice], index) => `<label><input required type="radio" name="answer" value="${index}"
          ${view.selected === index ? ' checked' : ''}> <span>${html(choice)}</span></label>`).join('')}
        </fieldset><div><button type="submit" class="button button--primary">Check prediction</button></div>
      </form>
      <details class="guided-hint"><summary>Get a hint</summary><p>${html(exercise.hint)}</p></details>`}
    <div class="resource-actions"><a href="${lessonHref(getConcept(exercise.concept).lesson)}">Review the concept</a>
      <a href="${html(exercise.source.url)}">${html(exercise.source.title)}</a></div>
  </section>`;
}

function localProgress() {
  return `<section id="local-progress" class="section panel content-panel ui-stack" aria-labelledby="local-progress-title"
      data-guided-profile data-check-ids="${guidedChecks.map(check => check.id).join(' ')}">
    <h2 id="local-progress-title">Progress on this browser</h2>
    <p class="small muted">Practice results, bookmarks, and notes stay on this device. Export them to keep a copy.</p>
    <noscript><p>Enable JavaScript to keep progress on this device. All paths and checks work without it.</p></noscript>
    <dl class="guided-stats" hidden data-local-stats>
      <div><dt>XP</dt><dd data-local-xp>0</dd></div>
      <div><dt>Checks passed</dt><dd data-local-check-count>0</dd></div>
      <div><dt>Milestones</dt><dd data-local-badge>First successful check is ahead</dd></div>
    </dl>
    <div data-local-saved hidden></div>
    <details hidden data-local-controls><summary>Export, import, or reset</summary>
      <div class="guided-profile-actions"><button class="button button--secondary" data-local-export>Export progress</button>
        <label>Restore from a progress file <input type="file" accept="application/json,.json" data-local-import-file></label>
        <button class="button button--secondary" data-local-import>Replace local progress</button>
        <button class="button button--secondary" data-local-reset>Reset local progress</button>
      </div>
    </details>
    <p class="small muted" data-local-message role="status"></p>
  </section>`;
}

export function guidedStartPage(params) {
  const view = guidedSelection(params);
  const dailyPaths = paths.filter(path => path.id !== 'systems');
  const daily = dailyPaths[Math.floor(Date.now() / 86_400_000) % dailyPaths.length];
  return `<div class="container page-shell guided-shell">
    <header class="resource-header"><h1>Guided Start</h1>
      <p class="lede">Choose a goal. Follow a short sequence of missions, then predict an outcome and check your reasoning.</p></header>
    ${modes(view)}${diagnostic(view)}
    ${view.path ? readAndPractice(view) + knowledgeCheck(view) : `
      <section class="section ui-stack"><h2>Choose a first experiment</h2><div class="guided-links">
        ${Object.values(extensions).map(link => `<a class="panel content-panel" href="${link.href}">${link.title} →</a>`).join('')}
      </div></section>
      <section class="section panel content-panel ui-stack"><h2>Today’s optional check</h2>
        <p>${html(daily.title)} · Make one prediction and check your reasoning.</p>
        <div><a class="button button--secondary" href="${html(startHref(view, { goal: daily.id, mode: 'practice' }))}#guided-check">Try today’s check</a></div>
      </section>`}
    ${localProgress()}${script}
  </div>`;
}

function focusPath(view, id) {
  const query = new URLSearchParams();
  if (view.region) query.set('region', view.region);
  if (view.query) query.set('q', view.query);
  query.set('concept', id);
  return '/concept-map?' + query + '#concept-focus';
}

function diagram(view) {
  const focus = view.focus;
  const before = focus.prerequisites.map(getConcept);
  const after = conceptFollowers(focus.id);
  const place = (nodes, x) => nodes.map((node, index) => ({ node, x, y: 112 + (index - (nodes.length - 1) / 2) * 53 }));
  const left = place(before, 14);
  const right = place(after, 504);
  const edge = ({ x, y }) => x < 100 ?
    `<path d="M ${x + 182} ${y} C 216 ${y} 228 112 245 112"/>` :
    `<path d="M 427 112 C 461 112 475 ${y} ${x} ${y}"/>`;
  const node = ({ node, x, y }) => `<a href="${html(focusPath({ region: '', query: '' }, node.id))}" aria-label="${html(node.title)}">
    <rect x="${x}" y="${y - 21}" width="182" height="42" rx="9"/>
    <text x="${x + 91}" y="${y + 5}">${html(node.label)}</text></a>`;
  const lists = (title, values) => `<div><h3>${title}</h3>${values.length ? `<ul class="scope-list">${values.map(item =>
    `<li><a href="${html(focusPath({ region: '', query: '' }, item.id))}">${html(item.title)}</a></li>`).join('')}</ul>` :
    '<p class="muted">None in this map.</p>'}</div>`;
  return `<section id="concept-focus" class="panel content-panel ui-stack concept-focus" aria-labelledby="concept-heading">
    <header><h2 id="concept-heading">${html(focus.title)}</h2><p>${html(focus.outcome)}</p></header>
    <figure class="concept-diagram">
      <svg viewBox="0 0 700 224" aria-labelledby="map-graph-title map-graph-description">
        <title id="map-graph-title">Prerequisite graph for ${html(focus.title)}</title>
        <desc id="map-graph-description">Arrows run from prerequisites on the left through the active concept to later concepts on the right. The links repeat in a list below.</desc>
        <defs><marker id="map-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z"/></marker></defs>
        <g class="concept-edges">${[...left, ...right].map(edge).join('')}</g>
        <g class="concept-nodes">${[...left, ...right].map(node).join('')}</g>
        <g class="concept-current"><rect x="245" y="91" width="182" height="42" rx="9"/>
          <text x="336" y="117">${html(focus.label)}</text></g>
      </svg>
      <figcaption class="small muted">Prerequisites lead into this concept. Following concepts use it.</figcaption>
    </figure>
    <div class="guided-links">${lists('Prerequisites', before)}${lists('Builds on this', after)}</div>
    <div class="resource-actions"><a class="button button--primary" href="${lessonHref(focus.lesson)}">Open the lesson</a>
      <a href="/coverage">Review curriculum evidence</a></div>
  </section>`;
}

export function conceptMapPage(params) {
  const view = conceptSelection(params);
  return `<div class="container page-shell guided-shell">
    <header class="resource-header"><h1>Concept map</h1>
      <p class="lede">Trace how a programming or networking concept connects to the ideas before and after it.</p>
      <div class="resource-actions"><a href="/start">Get a guided path</a><a href="/curriculum-map">Browse all tracks</a></div>
    </header>
    <form action="/concept-map" method="get" role="search" class="panel ui-toolbar catalog-toolbar">
      <div class="ui-field"><label for="concept-query">Find a concept</label>
      <input id="concept-query" name="q" type="search" value="${html(view.query)}" maxlength="80" placeholder="Why did my pointer change?"></div>
      <div class="ui-field"><label for="concept-region">Region</label><select id="concept-region" name="region">
        <option value="">All regions</option>${regions.map(region => option(region.id, region.title, view.region === region.id)).join('')}
      </select></div><button type="submit" class="button button--primary">Find concepts</button>
    </form>
    ${view.focus ? diagram(view) : '<p class="panel content-panel">No matching concepts. <a href="/concept-map">Show all concepts</a></p>'}
    <div class="section guided-regions">${regions.map(region => {
      const items = view.matches.filter(concept => concept.region === region.id);
      return items.length ? `<section class="panel content-panel ui-stack">
        <h2>${html(region.title)}</h2><p class="muted">${html(region.summary)}</p>
        <ul class="scope-list">${items.map(concept => `<li data-guided-concept="${concept.id}">
          <a href="${html(focusPath(view, concept.id))}" ${concept.id === view.focus.id ? 'aria-current="true"' : ''}>
            ${html(concept.title)}</a> <span class="small muted">${concept.lesson.minutes} min</span>
          <span class="small muted" data-concept-progress></span>
        </li>`).join('')}</ul></section>` : '';
    }).join('')}</div>${script}
  </div>`;
}

export function lessonHelp(lesson, guest, visuals, mode) {
  const term = glossaryEntries.find(entry => entry.lessonIds.includes(lesson.id));
  return `<details class="guided-help panel content-panel">
    <summary>I’m stuck</summary>
    ${lessonHelpSteps(lesson, visuals, mode)}
    <div class="ui-stack">
      ${term ? `<details><summary>Glossary · ${html(term.title)}</summary>
        <p>${html(term.summary)}</p><a href="${html(term.url)}">Open full definition</a></details>` : '<a href="/glossary">Find a term in the glossary</a>'}
    </div>
    ${guest ? `<div class="guided-local-shelf ui-stack" hidden data-local-lesson="${lesson.id}" data-local-title="${html(lesson.title)}">
      <div class="resource-actions"><button class="button button--secondary" type="button" data-local-bookmark>Bookmark on this browser</button>
        <button class="button button--secondary" type="button" data-local-confusing>Flag for review</button></div>
      <label>Private note on this browser <textarea maxlength="2000" rows="3" data-local-note></textarea></label>
      <div><button class="button button--secondary" type="button" data-local-save-note>Save note</button></div>
      <p class="small muted" data-local-message role="status"></p><a href="/start#local-progress">Open browser progress</a>
    </div>` : ''}
  </details>${guest ? script : ''}`;
}
