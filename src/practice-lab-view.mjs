import { getLesson } from './curriculum.mjs';
import { escapeHtml as html } from './html.mjs';
import { mergeLab, mergeSources } from './practice-lab.mjs';

const controls = [
  ['guard', 'When should you compare the two front readings?', [
    ['both', 'While both streams still have a reading'],
    ['either', 'While at least one stream still has a reading'],
  ]],
  ['order', 'Which front reading goes next when the times differ?', [
    ['latest', 'The later timestamp'],
    ['earliest', 'The earlier timestamp'],
  ]],
  ['tie', 'Which stream goes first when the timestamps are equal?', [
    ['a', 'Stream A'],
    ['b', 'Stream B'],
  ]],
  ['tail', 'What happens when one stream runs out?', [
    ['discard', 'Stop without copying the rest'],
    ['append', 'Append the unread tail of the other stream'],
  ]],
];

const evidence = [
  ['Stay within both streams', 'Compare only when both cursors refer to an existing reading.'],
  ['Respect chronological order', 'Emit the earliest available reading on each comparison.'],
  ['Keep tie order predictable', 'Take A before B at the same timestamp, and retain the order inside each stream.'],
  ['Preserve every reading', 'After comparing pairs, copy the unread remainder exactly once.'],
];

function exerciseForm() {
  return `<form class="panel content-panel merge-form" data-merge-form hidden>
    <h2>Build your merge rule</h2>
    ${controls.map(([name, prompt, choices]) => `<div class="ui-field">
      <label for="merge-${name}">${html(prompt)}</label>
      <select id="merge-${name}" name="${name}" required>
        <option value="" selected disabled>Choose a rule</option>
        ${choices.map(([value, label]) => `<option value="${value}">${html(label)}</option>`).join('')}
      </select>
    </div>`).join('')}
    <details><summary>Hint about the next reading</summary>
      <p>Each stream is already ordered. Its cursor points to its earliest unread reading.</p>
    </details>
    <div class="resource-actions">
      <button class="button button--primary" type="submit">Run six cases</button>
      <button class="button button--secondary" type="reset">Reset rules</button>
    </div>
  </form>`;
}

function liveResults() {
  return `<section class="panel content-panel merge-results" data-merge-results hidden>
    <h2 id="merge-result-title" tabindex="-1">Case results</h2>
    <p class="merge-result-summary" data-merge-summary role="status"></p>
    <ul class="merge-case-list" data-merge-results-list></ul>
    <section class="merge-inspector" aria-labelledby="merge-trace">
      <h3 id="merge-trace">Step through a case</h3>
      <div class="ui-field">
        <label for="merge-case-picker">Case to trace</label>
        <select id="merge-case-picker" data-merge-picker>
          ${mergeLab.cases.map(fixture => `<option value="${fixture.id}">${html(fixture.title)}</option>`).join('')}
        </select>
      </div>
      <div class="resource-actions">
        <button type="button" class="button button--secondary" data-merge-prev>Previous step</button>
        <button type="button" class="button button--secondary" data-merge-next>Next step</button>
      </div>
      <p data-merge-trace role="status"></p>
      <dl class="merge-values">
        <div><dt>Stream A and cursor</dt><dd data-merge-cursor-a></dd></div>
        <div><dt>Stream B and cursor</dt><dd data-merge-cursor-b></dd></div>
        <div class="merge-wide"><dt>Output so far</dt><dd><code data-merge-output></code></dd></div>
      </dl>
    </section>
  </section>`;
}

function staticCases() {
  return `<section class="section merge-section" aria-labelledby="merge-fixtures">
    <h2 id="merge-fixtures">Test cases and expected traces</h2>
    <p><code>A0@1</code> means stream A, reading 0, at time 1. The reading ID makes equal timestamps distinguishable.</p>
    <div class="merge-fixtures">${mergeLab.cases.map(fixture => `<details class="panel content-panel merge-fixture">
      <summary>${html(fixture.title)}</summary>
      <p>${html(fixture.purpose)}</p>
      <dl class="merge-values">
        <div><dt>Stream A</dt><dd><code>${html(fixture.left.join(', ') || 'Empty')}</code></dd></div>
        <div><dt>Stream B</dt><dd><code>${html(fixture.right.join(', ') || 'Empty')}</code></dd></div>
        <div class="merge-wide"><dt>Expected output</dt><dd><code>${html(fixture.expected.join(' ') || 'Empty')}</code></dd></div>
      </dl>
    </details>`).join('')}</div>
  </section>`;
}

function solutionPanel() {
  return `<section class="section merge-section" aria-labelledby="merge-reference">
    <h2 id="merge-reference">Implement the same contract in C or Python</h2>
    <p>Both versions accept two comma-separated streams. Each stream supports up to 12 integers from −50 through 50.
      Supply an empty string for an empty stream.</p>
    <div class="merge-reference">
      <details class="panel content-panel"><summary>C17 reference</summary>
        <p>Save the source as <code>merge.c</code>.</p>
        <div class="copy-code" data-copy-code><pre tabindex="0"><code>${html(mergeSources.c)}</code></pre></div>
        <pre tabindex="0"><code>cc -std=c17 -Wall -Wextra -Werror -pedantic merge.c -o merge
./merge '1,3,3,9' '3,3,5'</code></pre>
      </details>
      <details class="panel content-panel"><summary>Python 3 reference</summary>
        <p>Save the source as <code>merge.py</code>.</p>
        <div class="copy-code" data-copy-code><pre tabindex="0"><code>${html(mergeSources.python)}</code></pre></div>
        <pre tabindex="0"><code>python3 -B merge.py '1,3,3,9' '3,3,5'</code></pre>
      </details>
    </div>
    <p>Expected output</p><pre tabindex="0"><code>A0@1 A1@3 A2@3 B0@3 B1@3 B2@5 A3@9</code></pre>
    <p>Loop invariant: the output contains exactly the consumed prefix of each input, already ordered by time and the tie rule.
      Each cursor only moves forward. Merging takes O(n + m) time and O(1) extra working space when the output is streamed.</p>
    <p>Try interchanging A and B. Predict which equal timestamps change their output order before rerunning the programs.
      Remove the generated <code>merge</code> executable when done.</p>
  </section>`;
}

export function practiceLabPage(filters = new URLSearchParams()) {
  const selected = mergeLab.cases.find(fixture => fixture.id === filters.get('case'))?.id ?? mergeLab.cases[0].id;
  return `<div class="container page-shell merge-lab" data-merge-lab data-merge-id="${mergeLab.id}" data-merge-version="${mergeLab.version}"
      data-merge-cases="${html(JSON.stringify(mergeLab.cases))}" data-merge-initial-case="${selected}">
    <header class="resource-header">
      <a class="text-link resource-crumb" href="/practice">← Projects</a>
      <h1>Practice Lab</h1>
      <p class="lede">Build a merge rule, predict how it behaves, and check the output against six cases.</p>
    </header>
    <section class="panel content-panel merge-brief" aria-labelledby="merge-mission">
      <div><p class="small muted">Algorithms · About ${mergeLab.minutes} min</p>
        <h2 id="merge-mission">${html(mergeLab.title)}</h2><p>${html(mergeLab.goal)}</p></div>
      <dl class="merge-values"><div><dt>A · earlier batch</dt><dd><code>1, 3, 3, 9</code></dd></div>
        <div><dt>B · newer batch</dt><dd><code>3, 3, 5</code></dd></div></dl>
      <p>Both logs are sorted from low to high. Every reading keeps its stream and position.
        For equal timestamps, write A’s reading first. After one log runs out, preserve the unread part of the other log.</p>
      <p class="merge-evidence" data-merge-proof-status tabindex="-1" aria-live="polite" hidden></p>
      <div><button class="button button--quiet" type="button" data-merge-clear hidden>Clear saved evidence</button></div>
    </section>
    <noscript><p class="panel content-panel">Use the test cases and rubric below to check your plan on paper. The interactive runner needs JavaScript.</p></noscript>
    <div class="merge-interaction">${exerciseForm()}${liveResults()}</div>
    ${staticCases()}
    <section class="section panel content-panel merge-rubric" aria-labelledby="merge-rubric">
      <h2 id="merge-rubric">Assessment rubric</h2>
      <p>The runner checks these four outcomes. Passing all six cases records evidence for this exercise on your device.</p>
      <dl class="merge-values">${evidence.map(([title, detail]) => `<div><dt>${html(title)}</dt><dd>${html(detail)}</dd></div>`).join('')}</dl>
      <div><button class="button button--secondary" data-merge-print hidden type="button">Print rubric</button></div>
    </section>
    ${solutionPanel()}
    <section class="section merge-section"><h2>Prerequisites and references</h2>
      <ul class="scope-list">${mergeLab.lessons.map(getLesson).map(lesson =>
        `<li><a href="/lessons/${lesson.id}">${html(lesson.title)}</a></li>`).join('')}
        ${mergeLab.references.map(reference =>
          `<li><a href="${html(reference.url)}">${html(reference.title)}</a></li>`).join('')}</ul>
    </section>
    <script type="module" src="/practice-lab.js"></script><script src="/copy-code.js" defer></script>
  </div>`;
}
