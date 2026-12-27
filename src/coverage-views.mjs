import { escapeHtml as html } from './html.mjs';
import { checklist, coverageReport, evidenceAreas, reviewLabels, topicStates } from './curriculum-coverage.mjs';

const filterLabels = { ...topicStates, explanation: 'Explanation pending', diagram: 'Visualization pending',
  practice: 'Practical learning pending', technical: 'Technical validation pending' };
const progressName = { verified: 'Verified for this topic', available: 'Available in linked lesson', missing: 'Evidence missing',
  'needs-review': 'Review needed for current evidence', 'not-applicable': 'Reviewed as unnecessary' };
const scopeUrl = id => id === 'computer-science' ? '/coverage/computer-science' : '/tracks/' + id + '/coverage';

function stats(items) {
  return '<dl class="coverage-metrics checklist-metrics">' + items.map(([label, value]) =>
    '<div><dt>' + html(label) + '</dt><dd>' + html(value) + '</dd></div>').join('') + '</dl>';
}

function reviewProgress({ complete, total }) {
  const percent = total ? Math.round(complete * 1000 / total) / 10 : 0;
  return '<div class="coverage-progress"><span><strong>' + complete + ' of ' + total +
    '</strong> fully reviewed topics · ' + percent + '%</span><progress max="' + (total || 1) +
    '" value="' + complete + '" aria-label="Topics fully reviewed"></progress></div>';
}

export function masterChecklistPage() {
  const { subjects, modules, counts } = coverageReport();
  return `<div class="container page-shell checklist-page">
    <header class="resource-header">
      <h1>Curriculum coverage</h1>
      <p class="lede">See what’s published, where topics are missing, and which examples and explanations have been checked for a specific topic.</p>
      <div class="resource-actions">
        <a class="button button--secondary" href="/coverage/checklist.json" download>Download the master checklist</a>
        <a class="text-link" href="/curriculum-map">View the curriculum map</a>
      </div>
    </header>
    <section class="panel content-panel ui-stack" aria-labelledby="review-summary">
      <h2 id="review-summary">Review progress</h2>
      ${reviewProgress(counts)}
      ${stats([
        ['Subjects', subjects], ['Modules', modules], ['Tracked topics', counts.total],
        ['Fully reviewed', counts.complete], ['Incomplete', counts.total - counts.complete], ['Unmapped topics', counts.missing],
        ['Explanations to check', counts.explanation], ['Visualizations to check', counts.diagram],
        ['Practical learning to check', counts.practice], ['Technical validation pending', counts.technical],
      ])}
      <p class="muted">A topic is fully reviewed when its linked coverage, teaching quality, and practical learning evidence have been verified. Changes to reviewed material return the topic to review.</p>
    </section>
    <section class="section" aria-labelledby="subject-checklists"><h2 id="subject-checklists">Subject checklists</h2>
      <ul class="guide-links">${checklist.map(scope => `<li class="panel guide-tile"><a href="${scopeUrl(scope.id)}">
        <strong>${html(scope.title)} <span aria-hidden="true">→</span></strong>
        <span>${scope.modules.length} modules · ${scope.counts.total} topics</span>
        <small>${scope.counts.complete} fully reviewed · ${scope.counts.missing} unmapped</small></a></li>`).join('')}</ul>
    </section>
  </div>`;
}

function matchesStatus(topic, status) {
  if (Object.hasOwn(topicStates, status)) return topic.state === status;
  if (status === 'explanation') return topic.lesson && topic.checks.explanation.state !== 'verified';
  if (status === 'diagram') return topic.lesson && !['verified', 'not-applicable'].includes(topic.checks.diagram.state);
  if (status === 'practice') return topic.lesson && !topic.quality.practical;
  if (status === 'technical') return topic.lesson &&
    [topic.checks.example.state, topic.checks.reference.state].some(state => state !== 'verified');
  return true;
}

function prerequisites(topic, crossCourse) {
  if (!topic.prerequisitesKnown) return '<p class="muted">Prerequisites still need to be mapped.</p>';
  if (!topic.prerequisites.length) return '<p class="muted">No prerequisites listed.</p>';
  return `<dl><dt>Prerequisites</dt><dd>${topic.prerequisites.map(item => item.lessonId ?
    `<a href="/lessons/${item.lessonId}">${html(item.title)}</a>` :
    crossCourse && item.id ? `<a href="${scopeUrl('computer-science')}?q=${encodeURIComponent(item.title)}#topic-${item.id}">${html(item.title)}</a>` : html(item.title)).join(' · ')}</dd></dl>`;
}

function topicMarkup(topic, crossCourse) {
  return `<details class="checklist-topic"${topic.id ? ' id="topic-' + html(topic.id) + '"' : ''}>
    <summary><strong>${html(topic.title)}</strong>
      <span class="ui-badge${topic.state === 'complete' ? ' ui-badge--success' : ''}">${html(topicStates[topic.state])}</span></summary>
    <div class="ui-stack checklist-topic-body">
      <p class="small"><strong>Difficulty</strong> · ${html(topic.level ? topic.level[0].toUpperCase() + topic.level.slice(1) : 'Needs placement')}</p>
      ${topic.lesson ? `<p><a href="/lessons/${topic.lesson.id}">${html(topic.lesson.title)} →</a></p>` : ''}
      ${topic.subtopics.length ? `<div><strong>Subtopics</strong><ul class="scope-list">${topic.subtopics.map(title => '<li>' + html(title) + '</li>').join('')}</ul></div>` : ''}
      ${prerequisites(topic, crossCourse)}
      <dl class="checklist-checks" aria-label="Topic review criteria">${Object.entries(evidenceAreas).map(([area, label]) =>
        `<div><dt>${label}</dt><dd class="${topic.quality[area] ? 'success-text' : 'muted'}">${topic.quality[area] ? 'Verified' : 'Pending'}</dd></div>`).join('')}</dl>
      <dl class="checklist-checks">${Object.entries(topic.checks).map(([kind, check]) => `<div>
        <dt>${reviewLabels[kind]}</dt><dd><span class="${check.state === 'verified' ? 'success-text' : 'muted'}">${progressName[check.state]}</span>
        ${check.proof ? '<p>' + html(check.proof.note) + '</p>' : ''}</dd></div>`).join('')}</dl>
      ${topic.visuals.length ? `<p class="small">Linked walkthroughs · ${topic.visuals.map(visual => `<a href="/visuals/${visual.id}">${html(visual.title)}</a>`).join(' · ')}</p>` : ''}
      ${topic.source ? `<p class="small"><a href="${html(topic.source.url)}">${html(topic.source.title)}</a></p>` : ''}
      ${topic.notes ? `<p class="muted">${html(topic.notes)}</p>` : ''}
      ${topic.reviewed ? `<p class="small muted">${topic.state === 'complete' ? 'Reviewed' : 'Review recorded'} <time datetime="${topic.reviewed}">${topic.reviewed}</time></p>` : ''}
    </div>
  </details>`;
}

export function subjectChecklist(scope, filters = new URLSearchParams()) {
  const query = (filters.get('q') ?? '').trim().slice(0, 80);
  const requested = filters.get('status');
  const status = Object.hasOwn(filterLabels, requested) ? requested : '';
  const moduleId = scope.modules.find(module => module.id === filters.get('module'))?.id ?? '';
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = Boolean(query || status || moduleId);
  const shown = scope.modules.filter(module => !moduleId || module.id === moduleId).map(module => ({
    ...module, shown: module.topics.filter(topic => {
      const searchable = [module.title, topic.title, topic.lesson?.title, ...topic.subtopics].join(' ').toLowerCase();
      return terms.every(term => searchable.includes(term)) && matchesStatus(topic, status);
    }),
  })).filter(module => module.shown.length);
  const count = shown.reduce((total, module) => total + module.shown.length, 0);
  const crossCourse = scope.id === 'computer-science';
  const location = scopeUrl(scope.id);
  return `<section class="section checklist-page" aria-labelledby="topic-review" id="checklist">
    <div class="section-heading"><h2 id="topic-review">Topic checklist</h2><a href="/coverage">All subject checklists →</a></div>
    ${reviewProgress(scope.counts)}
    <form class="ui-toolbar panel catalog-toolbar" action="${location}#checklist" method="get" aria-label="Filter checklist">
      ${moduleId ? '<input type="hidden" name="module" value="' + moduleId + '">' : ''}
      <div class="ui-field"><label for="topic-query">Find a topic</label><input id="topic-query" name="q" type="search" maxlength="80" value="${html(query)}"></div>
      <div class="ui-field"><label for="topic-status">Review status</label><select id="topic-status" name="status">
        <option value="">All statuses</option>${Object.entries(filterLabels).map(([value, label]) =>
    `<option value="${value}"${value === status ? ' selected' : ''}>${html(label)}</option>`).join('')}</select></div>
      <button class="button button--primary" type="submit">Filter topics</button>
    </form>
    <div class="section-heading"><p class="small muted">${count} of ${scope.counts.total} topics shown</p>
      ${filtered ? `<a href="${location}#checklist">Clear filters</a>` : ''}</div>
    <div class="checklist-module-list">${shown.map(module => {
    const count = module.shown.length + ' topics · ' + module.shown.filter(topic => topic.state === 'complete').length + ' reviewed';
    return filtered ? `<details class="panel content-panel checklist-module" id="${module.id}" open>
      <summary><strong>${html(module.title)}</strong><span class="small muted">${count}</span></summary>
      ${module.shown.map(topic => topicMarkup(topic, crossCourse)).join('')}
    </details>` : `<article class="panel content-panel checklist-module checklist-module-summary" id="${module.id}">
      <a class="text-link" href="${location}?module=${module.id}#checklist">${html(module.title)} →</a>
      <span class="small muted">${count}</span></article>`;
  }).join('') || '<p class="panel content-panel">No topics match these filters.</p>'}</div>
    ${scope.sources.length ? `<details class="module-scope"><summary>Sources used to define the checklist</summary>
      <ul class="scope-list">${scope.sources.map(source => `<li><a href="${html(source.url)}">${html(source.title)}</a></li>`).join('')}</ul></details>` : ''}
  </section>`;
}

export function computerSciencePage(scope, filters) {
  return `<div class="container page-shell">
    <header class="resource-header"><a class="text-link resource-crumb" href="/coverage">← Curriculum coverage</a>
      <h1>Computer science coverage</h1>
      <p class="lede">Follow foundational topics across courses. Linked lessons provide related teaching evidence while the subject review tracks each concept separately.</p>
    </header>${subjectChecklist(scope, filters)}</div>`;
}
