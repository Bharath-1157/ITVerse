import { escapeHtml as html } from './html.mjs';

const descriptions = { c: 'a C compiler', cpp: 'a C++ compiler', python: 'Python 3',
  typescript: 'the TypeScript compiler (tsc on your PATH)', sqlite: 'the SQLite CLI', bash: 'Bash 4 or later',
  go: 'Go', rust: 'a Rust compiler' };
const isDocument = project => project.runtime === 'css' || project.runtime === 'html';

export function codingChallengeView(game, scope) {
  const project = game.challenge;
  if (!project) return '';
  const { runtime, execution, filename, starter, solution, cases } = project;
  const browser = execution === 'browser';
  const kit = game.id + '.mjs';
  const tools = runtime === 'java' ? 'JDK ' + (project.standard ?? '21') + ' or later' : descriptions[runtime];
  const config = browser ? JSON.stringify({ runtime, cases, markup: project.markup }) : '';
  return `<section class="code-project panel" id="coding-challenge" aria-labelledby="code-project-title" data-code-project
      data-project-id="${game.id}" data-project-file="${html(filename)}" data-project-config="${html(config)}"
      data-project-scope="${html(scope)}">
    <header class="code-project-header"><div>
      <p class="code-project-kicker">${browser ? 'Browser workspace' : 'Local workspace'} <span>·</span> ${project.minutes} min</p>
      <h2 id="code-project-title">${game.format === 'boss' ? 'Boss battle workspace' : 'Coding challenge'}</h2>
    </div><a href="#mission">Mission rounds ↑</a></header>
    <p class="code-project-brief">${html(project.brief)}</p>
    <div class="code-project-grid">
      <div class="code-project-editor">
        <div class="code-project-tabs"><label for="code-project-source">${html(filename)}</label><button type="button"
          class="button button--secondary button--small" data-project-reset hidden>Reset starter</button></div>
        <textarea id="code-project-source" aria-describedby="code-project-privacy" wrap="off"
          maxlength="32000" spellcheck="false" autocapitalize="off" autocomplete="off" rows="15">\n${html(starter)}</textarea>
        <p class="small muted" id="code-project-privacy">${browser ? 'Code and check results stay in this browser tab.' :
    'Edit here or in your own editor. The checker runs with your local tools.'}</p>
        <div class="code-project-controls">
          ${browser ? '<button class="button button--primary" type="button" data-project-run hidden>Run checks</button>' :
    `<a class="button button--primary" href="/arcade/${game.id}/kit">Download checker</a>`}
          <button class="button button--secondary" type="button" data-project-download hidden>Download code</button>
          <a href="/arcade/${game.id}/starter" class="small">Original starter</a>
        </div>
        <p class="code-project-status" role="status" data-project-status></p>
        ${browser ? `<noscript><p>Enable JavaScript to run the browser checks. You can download the original starter above.</p></noscript>
          <ol class="code-project-results" data-project-results hidden aria-label="Check results"></ol>
          <div class="code-project-preview" data-project-preview hidden aria-label="Rendered preview"></div>` : ''}
      </div>
      <div class="code-project-tests">
        <h3>Acceptance criteria</h3><ul>${project.requirements.map(item => `<li>${html(item)}</li>`).join('')}</ul>
        <h3>Test cases</h3>
        <div class="code-project-case-list">${cases.map(test => `<details><summary>${html(test.name)}</summary>${isDocument(project) ?
    `<ul>${test.checks.map(check => `<li>${html(check.name)}</li>`).join('')}</ul>` :
    `<p>Input</p><pre tabindex="0">${html(test.input || '(empty)')}</pre>
        <p>Expected output · exit ${test.status ?? 0}</p><pre tabindex="0">${html(test.stdout || '(empty)')}</pre>
        ${test.stderr ? `<p>Expected error output</p><pre tabindex="0">${html(test.stderr)}</pre>` : ''}`}</details>`).join('')}</div>
        ${browser ? '<p class="small muted">The workspace checks your code. Mission rounds record your understanding separately.</p>' :
    `<h3>Run on your computer</h3><p>Use Node.js and ${html(tools)}. In the checker’s folder, run:</p>
    <pre tabindex="0"><code>node ${kit} init\nnode ${kit} check</code></pre>
    <p class="small muted">To check a downloaded edit, run <code>node ${kit} check ${html(filename)}</code>. Results stay on your computer.</p>`}
      </div>
    </div>
    <details class="code-project-solution"><summary>Worked solution and references</summary>
      <ol>${project.walkthrough.map(item => `<li>${html(item)}</li>`).join('')}</ol>
      <pre tabindex="0"><code>${html(solution)}</code></pre>
      <ul>${project.references.map(item => `<li><a href="${html(item.url)}">${html(item.title)}</a></li>`).join('')}</ul>
    </details>
    <script src="/arcade-challenge.js" defer></script>
  </section>`;
}
