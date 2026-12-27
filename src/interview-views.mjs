import { getLesson } from './curriculum.mjs';
import { getProtocol } from './field-guides.mjs';
import { escapeHtml as html } from './html.mjs';
import { interviewDurations, interviewHref, interviewKinds, interviewLevels, interviewQuestions,
  interviewRoles, interviewView } from './interview.mjs';

function filterSelect(name, label, options, selected, emptyLabel) {
  return `<div class="ui-field"><label for="interview-filter-${name}">${html(label)}</label>
    <select id="interview-filter-${name}" name="${name}">
      <option value="">${html(emptyLabel)}</option>${Object.entries(options).map(([id, title]) =>
        `<option value="${html(id)}"${id === selected ? ' selected' : ''}>${html(title)}</option>`).join('')}
    </select></div>`;
}

function filterForm(view) {
  return `<form class="ui-toolbar panel catalog-toolbar interview-filters" action="/interview" method="get"
    role="search" aria-label="Filter interview questions">
    <div class="ui-field"><label for="interview-query">Topic or skill</label><input id="interview-query" name="q"
      type="search" maxlength="80" value="${html(view.query)}" placeholder="Try pointers or TCP"></div>
    ${filterSelect('role', 'Role', interviewRoles, view.role, 'All roles')}
    ${filterSelect('level', 'Difficulty', interviewLevels, view.level, 'All difficulties')}
    ${filterSelect('type', 'Question type', interviewKinds, view.kind, 'All question types')}
    ${filterSelect('time', 'Practice time', interviewDurations, view.time, 'Any duration')}
    <button type="submit" class="button button--primary">Find questions</button>
  </form>`;
}

function contextLinks(question) {
  const lessons = question.lessonIds.map(id => `<li><a href="/lessons/${id}">${html(getLesson(id).title)}</a></li>`);
  const protocols = (question.protocolIds ?? []).map(id => `<li><a href="/protocols/${id}">${html(getProtocol(id).title)}</a></li>`);
  const references = question.references.map(reference => `<li><a href="${html(reference.url)}">${html(reference.title)}</a></li>`);
  return `<details class="interview-disclosure"><summary>Prerequisites and sources</summary>
    <ul class="scope-list">${[...lessons, ...protocols, ...references].join('')}</ul></details>`;
}

function choiceQuestion(question) {
  if (!question.choices) return '';
  return `<ul class="scope-list" data-interview-static-choices>${question.choices.map(choice =>
    `<li>${html(choice.label)}</li>`).join('')}</ul>
    <fieldset class="interview-choice-set" data-interview-choices hidden>
      <legend>Choose your prediction</legend>
      ${question.choices.map((choice, index) => `<label class="interview-choice">
        <input type="radio" name="entry-${question.id}" value="${index}" data-correct="${choice.correct}" data-feedback="${html(choice.feedback)}">
        <span>${html(choice.label)}</span>
      </label>`).join('')}
      <button type="button" class="button button--secondary" data-interview-check>Check prediction</button>
      <p data-interview-feedback role="status"></p>
    </fieldset>`;
}

function workedExample(question) {
  const example = question.testedExample;
  if (!example) return '';
  return `<div class="interview-example">
    <h4>Tested solution</h4><p>${html(example.language)} · ${html(example.filename)}</p>
    <div class="copy-code" data-copy-code><pre tabindex="0" aria-label="Solution source code"><code>${html(example.code)}</code></pre></div>
    <h4>Run locally</h4>
    <div class="copy-code" data-copy-code><pre tabindex="0"><code>${html(example.command)}</code></pre></div>
    <p>Expected result</p><pre tabindex="0"><code>${html(example.expected)}</code></pre>
  </div>`;
}

function timer(question) {
  return `<section class="interview-timer" aria-labelledby="interview-timer-title" data-interview-timer="${question.minutes}" hidden>
    <div><h3 id="interview-timer-title">Optional mock interview</h3>
      <p class="muted">Take the full time to plan, explain, and test. Every hint stays available.</p></div>
    <p class="interview-clock" aria-label="Time remaining"><span data-interview-clock>${question.minutes}:00</span><span class="small">remaining</span></p>
    <div class="resource-actions">
      <button type="button" class="button button--primary" data-interview-time-start>Start timer</button>
      <button type="button" class="button button--secondary" data-interview-time-reset>Reset timer</button>
    </div>
    <p role="status" data-interview-time-status></p>
  </section>`;
}

function questionCard(question, focused) {
  return `<article id="${question.id}" class="panel content-panel interview-card" data-interview-question="${question.id}" aria-labelledby="${question.id}-title">
    <header>
      <p class="interview-meta small muted">${html(interviewRoles[question.role])} · ${html(interviewLevels[question.level])} ·
        ${html(interviewKinds[question.kind])} · ${question.minutes} min</p>
      <h2 id="${question.id}-title">${html(question.title)}</h2>
    </header>
    <p class="interview-prompt">${html(question.prompt)}</p>
    ${question.sampleInput ? `<div class="interview-sample"><div><h3>Sample input</h3><pre><code>${html(question.sampleInput)}</code></pre></div>
      <div><h3>Expected result</h3><pre><code>${html(question.sampleOutput)}</code></pre></div></div>` : ''}
    ${choiceQuestion(question)}
    ${focused ? `<div class="ui-field interview-draft"><label for="draft-${question.id}">Draft your answer or say it aloud</label>
      <textarea rows="3" id="draft-${question.id}" autocomplete="off" aria-describedby="draft-note-${question.id}"></textarea>
      <p class="small muted" id="draft-note-${question.id}">Your draft stays on this page.</p></div>` : ''}
    <div class="interview-reveal">
      ${question.hints.map((hint, index) => `<details class="interview-disclosure"><summary>Hint ${index + 1}</summary><p>${html(hint)}</p></details>`).join('')}
      <details class="interview-disclosure interview-answer"><summary>Reveal the answer and rubric</summary>
        <h3>30-second answer</h3><p>${html(question.shortAnswer)}</p>
        <h3>Go deeper</h3><p>${html(question.reasoning)}</p>
        ${workedExample(question)}
        <h3>Check your reasoning</h3>
        <dl class="interview-rubric">
          <div><dt>Core idea</dt><dd>${html(question.rubric.core)}</dd></div>
          <div><dt>Useful detail</dt><dd>${html(question.rubric.detail)}</dd></div>
          <div><dt>Easy mistake</dt><dd>${html(question.rubric.misconception)}</dd></div>
        </dl>
        <p class="muted">Assess the reasoning in your own words.</p>
        <h3>Follow-up</h3><p>${html(question.followUp)}</p>
        <div class="resource-actions" data-interview-actions hidden>
          <button type="button" class="button button--secondary" data-interview-rate="again">Still practicing</button>
          <button type="button" class="button button--secondary" data-interview-rate="explained">I can explain it</button>
        </div>
        <p data-interview-practice-note role="status"></p>
      </details>
      ${contextLinks(question)}
    </div>
    ${!focused ? `<a class="text-link" href="${html(interviewHref(question.id))}">Open focused practice <span aria-hidden="true">→</span></a>` : ''}
  </article>`;
}

function reviewDeck() {
  return `<section class="panel content-panel interview-deck" aria-labelledby="interview-deck-title" data-interview-deck hidden>
    <h2 id="interview-deck-title">Your review deck</h2>
    <p class="muted">Practice ratings and retry dates are saved in this browser. Your answers stay private.</p>
    <p data-interview-deck-count></p>
    <p role="status" data-interview-notice></p>
    <ul class="interview-review-list" data-interview-deck-list></ul>
    <details class="interview-disclosure" data-interview-clear hidden><summary>Clear this browser’s review deck</summary>
      <p>This removes all of your interview review dates and ratings from this browser.</p>
      <button type="button" class="button button--secondary" data-interview-reset-deck>Clear review deck</button>
    </details>
  </section>
  <template data-interview-index>${interviewQuestions.map(question =>
    `<span data-id="${question.id}" data-title="${html(question.title)}" data-href="${html(interviewHref(question.id))}"></span>`).join('')}</template>`;
}

export function interviewPage(filters = new URLSearchParams()) {
  const view = interviewView(filters);
  const activeFilters = view.query || view.role || view.level || view.kind || view.time || filters.get('question');
  return `<div class="container page-shell interview-page" data-interview-page>
    <header class="resource-header interview-header"><a class="text-link resource-crumb" href="/learn">← Learning paths</a>
      <h1>Interview Prep</h1>
      <p class="lede">Practice explaining a decision, tracing an example, or repairing a small program.</p>
      <details class="interview-disclosure"><summary>A repeatable interview routine</summary>
        <ol class="scope-list"><li>Clarify the question, inputs, and assumptions.</li>
          <li>Explain your plan in one sentence.</li>
          <li>Walk a small example and test an edge case.</li>
          <li>Summarize why it works and discuss a tradeoff.</li></ol>
      </details>
    </header>
    ${view.focused ? `<div class="resource-actions">
      <a class="text-link" href="/interview">← All questions</a>
      ${view.next ? `<a class="text-link" href="${html(interviewHref(view.next.id))}">Next question <span aria-hidden="true">→</span></a>` : ''}
    </div>${timer(view.questions[0])}` : filterForm(view)}
    ${reviewDeck()}
    ${!view.focused ? `<div class="catalog-status">
      <p>${view.questions.length} ${view.questions.length === 1 ? 'question' : 'questions'}</p>
      ${activeFilters ? '<a href="/interview">Clear filters</a>' : ''}
    </div>` : ''}
    ${view.questions.length ? `<section class="interview-questions" aria-label="Interview questions">
      ${view.questions.map(question => questionCard(question, view.focused)).join('')}
    </section>` : '<section class="panel content-panel"><h2>No matching questions</h2><p>Try another topic or clear the filters.</p></section>'}
    ${view.questions.some(question => question.testedExample) ? '<script src="/copy-code.js" defer></script>' : ''}
    <script src="/interview.js" defer></script>
  </div>`;
}
