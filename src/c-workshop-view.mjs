import { getLesson } from './curriculum.mjs';
import { cWorkshopLabs, getCWorkshopLab } from './c-workshop.mjs';
import { colorCodeLines } from './code-colors.mjs';
import { escapeHtml as html } from './html.mjs';

const route = '/c-workshop';

function workshopUrl(lab, scenario) {
  const query = new URLSearchParams({ lab });
  if (scenario) query.set('scenario', scenario);
  return route + '?' + query.toString();
}

function sourceExcerpt(file, range) {
  const lines = colorCodeLines(file.code, file.name);
  const first = Math.max(1, range.start - 3);
  const last = Math.min(lines.length, range.end + 3);
  return `<pre class="cw-source" tabindex="0" aria-label="Source excerpt for ${html(file.name)}"><code>${lines
    .slice(first - 1, last)
    .map((line, offset) => {
      const number = first + offset;
      const active = number >= range.start && number <= range.end;
      const body = '<span class="cw-line-number" aria-hidden="true">' + number + '</span>' + line;
      return active ? '<mark class="cw-line">' + body + '</mark>' : '<span class="cw-line">' + body + '</span>';
    }).join('')}</code></pre>`;
}

function memorySlots(slots) {
  if (!slots) return '';
  return `<figure class="cw-memory">
    <figcaption>${html(slots.label)}</figcaption>
    <ul class="cw-slots">${slots.values.map((value, index) => `<li${index === slots.active ? ' data-cw-active-slot' : ''}>
      <span>${html(slots.labels[index])}</span><strong>${html(value)}</strong>
      ${index === slots.active ? '<small>Selected element</small>' : ''}
    </li>`).join('')}</ul>
  </figure>`;
}

function predictionMarkup(quiz) {
  return `<div class="cw-prediction">
    <fieldset data-cw-question hidden><legend>${html(quiz.prompt)}</legend>
      <div class="cw-choices">${quiz.choices.map((choice, index) => `<button type="button" class="button button--secondary" data-cw-choice
        data-cw-correct="${index === quiz.correct}" aria-pressed="false">${html(choice.label)}</button>`).join('')}</div>
      <p class="cw-feedback" data-cw-feedback role="status" aria-atomic="true"></p>
      <ol class="cw-feedback-text" hidden>${quiz.choices.map(choice => '<li>' + html(choice.feedback) + '</li>').join('')}</ol>
    </fieldset>
    <details><summary>Prediction and explanation</summary>
      <p>${html(quiz.prompt)}</p>
      <dl>${quiz.choices.map(choice => `<div><dt>${html(choice.label)}</dt><dd>${html(choice.feedback)}</dd></div>`).join('')}</dl>
    </details>
  </div>`;
}

function stepMarkup(step, index, lab, scenario) {
  const file = lab.files.find(file => file.name === step.source.file);
  return `<section class="cw-step panel content-panel" data-cw-step aria-labelledby="cw-step-${index}">
    <header class="cw-step-heading">
      <p class="small muted">Step ${index + 1} of ${scenario.steps.length}</p>
      <h2 id="cw-step-${index}">${html(step.title)}</h2>
      <p>${html(step.summary)}</p>
    </header>
    <div class="cw-stage-grid">
      <section class="cw-panel" aria-label="Active source">
        <h3>Source <span class="cw-filename">${html(file.name)}</span></h3>
        <p class="small muted">Active lines ${step.source.start}–${step.source.end}</p>
        ${sourceExcerpt(file, step.source)}
      </section>
      <section class="cw-panel" aria-label="Observed state">
        <h3>Observed state</h3>
        <dl class="cw-state">${step.state.map(row => `<div><dt>${html(row.name)}</dt><dd>${html(row.value)}</dd></div>`).join('')}</dl>
        ${memorySlots(step.slots)}
        <pre class="cw-output" tabindex="0" aria-label="Evidence for this step"><code>${html(step.evidence)}</code></pre>
      </section>
    </div>
    ${scenario.prediction.step === index ? predictionMarkup(scenario.prediction) : ''}
  </section>`;
}

function runLocally(lab) {
  return `<section class="panel content-panel section cw-resources" aria-labelledby="cw-run">
    <h2 id="cw-run">Run the example on your machine</h2>
    <p>${html(lab.environment)}</p>
    <p>${html(lab.local.setup)}</p>
    ${lab.files.map(file => `<details><summary>${html(file.name)}</summary>
      <div class="copy-code" data-copy-code><pre class="cw-output" tabindex="0" aria-label="Complete source for ${html(file.name)}"><code>${html(file.code)}</code></pre></div>
    </details>`).join('')}
    <h3>Commands</h3>
    <div class="copy-code" data-copy-code><pre class="cw-output" tabindex="0" aria-label="Local commands"><code>${html(lab.local.commands)}</code></pre></div>
    <p>${html(lab.local.cleanup)}</p>
  </section>`;
}

export function cWorkshopPage(filters = new URLSearchParams()) {
  const lab = getCWorkshopLab(filters.get('lab')) ?? cWorkshopLabs[0];
  const scenario = lab.scenarios.find(scenario => scenario.id === filters.get('scenario')) ?? lab.scenarios[0];

  return `<div class="container page-shell cw-workshop">
    <header class="resource-header">
      <a class="text-link resource-crumb" href="/tracks/c-developer">← C syllabus</a>
      <h1>C Workshop</h1>
      <p class="lede">Step through source, watch what changes, and test the same case on your machine.</p>
    </header>
    <nav class="catalog-tabs" aria-label="C Workshop labs">
      ${cWorkshopLabs.map(item => `<a href="${html(workshopUrl(item.id))}"${item.id === lab.id ? ' aria-current="page"' : ''}>${html(item.title)}</a>`).join('')}
    </nav>
    <section class="panel content-panel cw-brief" aria-labelledby="cw-lab-title">
      <h2 id="cw-lab-title">${html(lab.title)}</h2>
      <p>${html(lab.summary)}</p>
      <p class="cw-goal"><strong>Learning goal</strong> ${html(lab.goal)}</p>
      <p class="small muted">About ${lab.minutes} minutes</p>
    </section>
    <section class="cw-scenarios" aria-labelledby="cw-case">
      <h2 id="cw-case">Choose a case</h2>
      <nav class="resource-actions" aria-label="Experiment cases">${lab.scenarios.map(item =>
        `<a class="button button--${item.id === scenario.id ? 'primary' : 'secondary'}" href="${html(workshopUrl(lab.id, item.id))}"
          ${item.id === scenario.id ? 'aria-current="page"' : ''}>${html(item.label)}</a>`).join('')}</nav>
      <p>${html(scenario.summary)}</p>
    </section>
    <div class="cw-trace" data-cw-player>
      <div class="panel content-panel cw-controls" data-cw-controls hidden>
        <div class="cw-control-row">
          <button type="button" class="button button--secondary" data-cw-back>Previous step</button>
          <button type="button" class="button button--primary" aria-pressed="false" data-cw-play>Play trace</button>
          <button type="button" class="button button--secondary" data-cw-forward>Next step</button>
          <button type="button" class="button button--secondary" data-cw-reset>Reset</button>
        </div>
        <div class="cw-scrubber">
          <label for="cw-jump">Jump to step</label>
          <select id="cw-jump" data-cw-jump>${scenario.steps.map((step, index) =>
            `<option value="${index}">${index + 1}. ${html(step.title)}</option>`).join('')}</select>
          <label for="cw-speed">Playback speed</label>
          <select id="cw-speed" data-cw-speed><option value="2200">Slow</option><option value="1500" selected>Normal</option><option value="850">Fast</option></select>
        </div>
        <p role="status" aria-atomic="true" class="cw-status small" data-cw-status></p>
        <p class="small muted">Playback pauses at the prediction.</p>
      </div>
      ${scenario.steps.map((step, index) => stepMarkup(step, index, lab, scenario)).join('')}
    </div>
    ${runLocally(lab)}
    <section class="section panel content-panel cw-resources" aria-labelledby="cw-recap">
      <h2 id="cw-recap">Recap and interview check</h2>
      <ul class="scope-list">${lab.recap.map(line => '<li>' + html(line) + '</li>').join('')}</ul>
      <details><summary>${html(lab.interview.prompt)}</summary><p>${html(lab.interview.answer)}</p></details>
      <h3>Related lessons</h3>
      <ul class="scope-list">${lab.lessonIds.map(getLesson).map(lesson =>
        `<li><a href="/lessons/${lesson.id}">${html(lesson.title)}</a></li>`).join('')}</ul>
      <h3>Technical references</h3>
      <ul class="scope-list">${lab.sources.map(source =>
        `<li><a href="${html(source.url)}">${html(source.label)}</a></li>`).join('')}</ul>
    </section>
    <script src="/copy-code.js" defer></script><script src="/c-workshop.js" defer></script>
  </div>`;
}
