import { escapeHtml as html } from './html.mjs';
import { getTrack, getLesson } from './curriculum.mjs';
import { lessonVisuals, visualHeight, visualWidth } from './learning-evidence.mjs';
import { traceForVisual } from './lesson-traces.mjs';
import { cCompileArguments, cppCompileArguments } from './compiled-examples.mjs';
import { colorCodeLines } from './code-colors.mjs';
import { studyHref } from './study-modes.mjs';

function wrapWords(text, maximum, rows) {
  const lines = [];
  let remaining = text.trim();
  while (remaining && lines.length < rows) {
    if (remaining.length <= maximum) {
      lines.push(remaining);
      break;
    }
    if (lines.length === rows - 1) {
      lines.push(remaining.slice(0, maximum - 1).trimEnd() + '…');
      break;
    }
    const cut = remaining.lastIndexOf(' ', maximum);
    const split = cut > 0 ? cut : maximum;
    lines.push(remaining.slice(0, split));
    remaining = remaining.slice(split).trimStart();
  }
  return lines;
}

function edgePoint(node, other) {
  const x = node.x + node.w / 2;
  const y = node.y + node.h / 2;
  const dx = other.x + other.w / 2 - x;
  const dy = other.y + other.h / 2 - y;
  const scale = Math.max(Math.abs(dx) / (node.w / 2), Math.abs(dy) / (node.h / 2), 1);
  return { x: x + dx / scale, y: y + dy / scale };
}

function figure(frame, id, inspectable = false) {
  const byId = new Map(frame.nodes.map(node => [node.id, node]));
  const nodeIndex = new Map(frame.nodes.map((node, index) => [node.id, index]));
  const top = inspectable ? Math.max(0, Math.min(...frame.nodes.map(node => node.y)) - 30) : 0;
  const bottom = inspectable ? Math.min(visualHeight, Math.max(...frame.nodes.map(node => node.y + node.h)) + 30) : visualHeight;
  return `<div class="visual-viewport" tabindex="0" aria-label="Diagram canvas"><svg viewBox="0 ${top} ${visualWidth} ${bottom - top}" aria-hidden="true" class="lesson-diagram">
    <defs><marker id="${id}-arrow" viewBox="0 0 10 10" markerWidth="7" markerHeight="7" refX="9" refY="5" orient="auto"><path d="M0 0L10 5 0 10z" class="visual-arrowhead"/></marker></defs>
    ${frame.edges.map(edge => {
      const a = byId.get(edge.from);
      const b = byId.get(edge.to);
      const start = edgePoint(a, b);
      const end = edgePoint(b, a);
      const path = `M${start.x},${start.y} L${end.x},${end.y}`;
      const focused = a.kind === 'active' || b.kind === 'active';
      return `<path class="visual-connector${focused ? ' visual-connector--focused' : ''}" d="${path}" marker-end="url(#${id}-arrow)"${inspectable ? ` data-trace-from="${nodeIndex.get(edge.from)}" data-trace-to="${nodeIndex.get(edge.to)}"` : ''}/>
        ${focused ? `<path class="visual-signal" d="${path}" pathLength="100"/>` : ''}`;
    }).join('')}
    ${frame.nodes.map((node, index) => {
      const title = wrapWords(node.label, Math.max(6, Math.floor((node.w - 24) / 8.5)), node.h >= 76 ? 2 : 1);
      const details = wrapWords(node.detail, Math.max(8, Math.floor((node.w - 24) / 7)),
        Math.max(1, Math.floor((node.h - 30 - (title.length - 1) * 17) / 15)));
      const offset = node.y + (node.h - title.length * 17 - details.length * 15) / 2;
      return `<g class="visual-node visual-node--${node.kind ?? 'default'}"${inspectable ? ` data-trace-node="${index}"` : ''}><rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="10"/>
        ${title.map((line, index) => `<text class="visual-node-label" x="${node.x + 12}" y="${offset + 13 + index * 17}">${html(line)}</text>`).join('')}
        ${details.map((line, index) => `<text x="${node.x + 12}" y="${offset + title.length * 17 + 12 + index * 15}">${html(line)}</text>`).join('')}</g>`;
    }).join('')}
    ${frame.edges.filter(edge => edge.label).map(edge => {
      const a = byId.get(edge.from);
      const b = byId.get(edge.to);
      const start = edgePoint(a, b);
      const end = edgePoint(b, a);
      const midpoint = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
      return `<text class="visual-edge-label" x="${midpoint.x}" y="${midpoint.y - 8}">${html(edge.label)}</text>`;
    }).join('')}
  </svg></div>`;
}

function diagramText(frame, label, caption = '') {
  const names = new Map(frame.nodes.map(node => [node.id, node.label]));
  return `<details class="module-scope"><summary>${html(label)}</summary>
    ${caption ? `<p>${html(caption)}</p>` : ''}
    <dl class="visual-node-list">
      ${frame.nodes.map(node => `<div><dt>${html(node.label)}</dt><dd>${html(node.detail)}</dd></div>`).join('')}
    </dl>
    ${frame.edges.length ? `<ul class="scope-list">${frame.edges.map(edge =>
      `<li>${html(names.get(edge.from))} → ${html(names.get(edge.to))}${edge.label ? ' (' + html(edge.label) + ')' : ''}</li>`).join('')}</ul>` : ''}
  </details>`;
}

function traceInspector(frame, id, network) {
  const nodeNames = new Map(frame.nodes.map(node => [node.id, node.label]));
  const relationship = (label, connections, other) => connections.length
    ? `<div><dt>${label}</dt><dd>${connections.map(edge => html(nodeNames.get(edge[other])) +
      (edge.label ? ` <small>(${html(edge.label)})</small>` : '')).join(' · ')}</dd></div>` : '';
  return `<div class="visual-inspector" hidden data-visual-inspector>
    <div class="ui-field visual-inspector-select">
      <label for="${id}-inspect">${network ? 'Inspect a hop or device state' : 'Inspect a value or stage'}</label>
      <select id="${id}-inspect" data-visual-inspect-select>
        ${frame.nodes.map((node, index) => `<option value="${index}">${html(node.label)}</option>`).join('')}
      </select>
    </div>
    <div aria-live="polite">${frame.nodes.map((node, index) => `<dl class="visual-inspector-details" data-visual-inspect-state="${index}" hidden>
      <div><dt>${html(node.label)}</dt><dd>${html(node.detail)}</dd></div>
      ${relationship(network ? 'Incoming path' : 'Receives from', frame.edges.filter(edge => edge.to === node.id), 'from')}
      ${relationship(network ? 'Outgoing path' : 'Passes to', frame.edges.filter(edge => edge.from === node.id), 'to')}
    </dl>`).join('')}</div>
  </div>`;
}

function traceExample(lesson, source) {
  const { example, exact, snippet } = source;
  const start = exact ? Math.max(1, source.line - 1) : 1;
  const end = exact ? Math.min(example.lines.length, source.endLine + 1) : Math.min(6, example.lines.length);
  const excerpt = snippet === undefined ? example.lines.slice(start - 1, end) : snippet.split('\n');
  const href = studyHref('/lessons/' + lesson.id, 'read', 'section-' + (example.index + 1));
  return `<details class="visual-source module-scope"${exact ? ' open' : ''} data-visual-code>
    <summary>${exact ? 'Source for this step' : 'Related lesson code'}${example.filename ? ` · <code>${html(example.filename)}</code>` : ''}</summary>
    <pre class="visual-source-code" aria-label="Code excerpt" tabindex="0"><code>${excerpt.map((line, index) => {
      const number = (snippet === undefined ? start : source.line) + index;
      const highlighted = exact && number >= source.line && number <= source.endLine;
      return `<span class="visual-source-line${highlighted ? ' visual-source-line--active' : ''}"><span aria-hidden="true">${number}</span>${html(line)}</span>`;
    }).join('\n')}</code></pre>
    <a class="text-link" href="${href}">Open full example <span aria-hidden="true">→</span></a>
  </details>`;
}

function traceEvidence(evidence) {
  if (!evidence) return '';
  return `<p class="visual-evidence"><strong>${evidence.kind === 'capture' ? 'Capture evidence' : 'Teaching model'}</strong>
    ${evidence.href ? `<a href="${html(evidence.href)}">${html(evidence.label)}</a>` : html(evidence.label)}</p>`;
}

export function lessonHelpSteps(lesson, visuals, mode) {
  const path = '/lessons/' + lesson.id;
  const prerequisites = (lesson.prerequisites ?? []).map(getLesson);
  const workedExample = lesson.body.findIndex(section => section.code);
  const visual = visuals[0];
  const firstFrame = visual?.frames[0];
  const readable = !mode || mode === 'read';
  const visualPath = mode === 'read' || mode === 'practice' ? 'visual' : null;
  const codePath = mode === 'visual' ? 'read' : null;
  const practicePath = mode === 'visual' || mode === 'read' ? 'practice' : null;
  const href = (view, anchor) => view ? studyHref(path, view, anchor) : '#' + anchor;

  return `<div class="ui-stack lesson-help-steps">
    <p><strong>Focus on this goal</strong> ${html(lesson.objectives?.[0] ?? lesson.summary)}</p>
    <ol class="lesson-help-sequence">
      ${prerequisites.length ? `<li><strong>Review the prerequisites</strong>
        <ul class="lesson-help-prerequisites">${prerequisites.map(entry =>
          `<li><a href="/lessons/${entry.id}">${html(entry.title)}</a></li>`).join('')}</ul></li>` :
        `<li><a href="${href(readable ? null : 'read', 'section-1')}">Reread ${html(lesson.body[0].title)}</a></li>`}
      ${firstFrame ? `<li>
        <a href="${href(visualPath, visual.id)}">See the walkthrough · ${html(visual.title)}</a>
        ${diagramText(firstFrame, 'Read the first diagram as text', firstFrame.caption)}
      </li>` : ''}
      ${workedExample >= 0 ? `<li><a href="${href(codePath, 'section-' + (workedExample + 1))}">
        Trace the example · ${html(lesson.body[workedExample].title)}</a></li>` : ''}
      <li><a href="${href(practicePath, 'practice')}">Try the practice exercise</a></li>
    </ol>
  </div>`;
}

export function walkthrough(visual, { pageTitle = false } = {}) {
  const frameHeading = pageTitle ? 'h2' : 'h3';
  const trace = traceForVisual(visual.id);
  const network = trace?.kind === 'packet';
  return `<section class="visual-workbench panel" id="${visual.id}" data-lesson-visual${trace ? ` data-lesson-trace="${trace.kind}"` : ''} aria-labelledby="${visual.id}-heading">
    ${pageTitle ? '' : `<header class="visual-head">
      ${trace ? `<p class="visual-trace-type">${network ? 'Packet and device flow' : 'Code execution'}</p>` : ''}
      <h2 id="${visual.id}-heading">${html(visual.title)}</h2>
      <p>${html(visual.summary)}</p>
    </header>`}
    <div class="visual-controls" hidden data-visual-controls>
      <div class="visual-step-tabs" role="group" aria-label="Choose a walkthrough step">
        ${visual.frames.map((frame, index) => `<button class="button button--secondary button--small" type="button" data-visual-step aria-pressed="false" aria-controls="${visual.id}-frame-${index + 1}">${html(frame.title)}</button>`).join('')}
      </div>
      <div class="visual-pager">
        <div class="visual-step-progress">
          <p class="small muted" data-visual-status role="status"></p>
          <progress data-visual-progress aria-label="Walkthrough progress" value="1" max="${visual.frames.length}"></progress>
        </div>
        <div class="button-row"><button type="button" class="button button--secondary button--small" data-visual-previous>Previous step</button>
          <button type="button" class="button button--secondary button--small" data-visual-next>Next step</button>
          <button type="button" class="button button--quiet button--small" data-visual-play>Play steps</button>
          ${trace ? '<button type="button" class="button button--quiet button--small" aria-pressed="false" data-visual-fit>Fit diagram</button>' : ''}
          <button type="button" class="button button--quiet button--small" data-visual-reset>Reset steps</button></div>
      </div>
    </div>
    ${visual.frames.map((frame, index) => {
      const id = visual.id + '-frame-' + (index + 1);
      const context = trace?.frames[index];
      return `<div class="visual-frame" id="${id}" data-visual-frame>
        ${figure(frame, id, Boolean(trace))}
        <div class="visual-caption"><${frameHeading}>${html(frame.title)}</${frameHeading}><p>${html(frame.caption)}</p>
        ${frame.line && !context?.source?.exact ? `<p class="small muted">Trace expression <code>${html(frame.line)}</code></p>` : ''}
        ${traceEvidence(context?.evidence)}
        ${trace ? traceInspector(frame, id, network) : ''}
        ${context?.source ? traceExample(trace.lesson, context.source) : ''}
        ${diagramText(frame, 'Text description of the diagram')}</div>
      </div>`;
    }).join('')}
    ${trace?.links.length ? `<nav class="visual-trace-links resource-actions" aria-label="Packet scenarios and capture evidence">${trace.links.map(link =>
      `<a href="${html(link.href)}">${html(link.label)}</a>`).join('')}</nav>` : ''}
    <details class="visual-notes module-scope"><summary>How to read this model</summary>
      <ul class="scope-list">${visual.notes.map(note => `<li>${html(note)}</li>`).join('')}</ul>
    </details>
  </section>`;
}

const programmingFiletypes = {
  'c-developer': 'c', 'cpp-developer': 'cpp', 'java-developer': 'java',
  'python-developer': 'py', 'javascript-developer': 'mjs', 'typescript-developer': 'ts',
  'html-developer': 'html', 'css-developer': 'html', 'sql-developer': 'sql',
  'bash-scripting': 'sh', 'go-developer': 'go', 'rust-developer': 'rs',
};

function localRunInstructions(example) {
  const file = example.filename;
  const name = file.slice(0, file.lastIndexOf('.'));
  let compile;
  let run;
  let setup = '';
  let verify;
  switch (example.runtime) {
    case 'c':
      compile = ['cc', ...cCompileArguments(example, name)];
      run = ['./' + name];
      break;
    case 'cpp':
      compile = ['c++', ...cppCompileArguments(example, name)];
      run = ['./' + name];
      break;
    case 'java':
      compile = ['javac', '--release', example.standard ?? '17', '-Xlint:all', '-Werror', file];
      run = ['java', name];
      break;
    case 'python':
      run = ['python3', '-B', file];
      break;
    case 'javascript':
      run = ['node', file];
      break;
    case 'typescript':
      compile = example.emit
        ? ['tsc', '--strict', '--target', 'ES2022', '--module', 'commonjs', '--outDir', 'compiled', file]
        : ['tsc', '--strict', '--noEmit', '--target', 'ES2022', file];
      run = ['node', example.emit ? 'compiled/' + name + '.js' : file];
      break;
    case 'bash':
      run = ['bash', file];
      break;
    case 'go':
      compile = ['go', 'build', '-o', name, file];
      run = ['./' + name];
      break;
    case 'rust': {
      const compiler = ['rustc', '--edition=' + (example.standard ?? '2021'), '-D', 'warnings', file];
      compile = [...compiler, '-o', name];
      run = ['./' + name];
      if (example.testCount) verify = [...compiler, '--test', '-o', name + '-tests'].join(' ') + '\n./' + name + '-tests';
      break;
    }
    case 'sqlite':
      run = ['sqlite3', '-batch', '-bail', '-init', file, "':memory:'", '.quit'];
      break;
    case 'postgres':
      setup = 'Set ITVERSE_TEST_POSTGRES_URL to a disposable PostgreSQL database for this exercise.';
      run = ['psql', '"$ITVERSE_TEST_POSTGRES_URL"', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-f', file];
      break;
    default:
      return '';
  }
  const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
  const input = example.stdin === undefined ? '' : 'printf %s ' + quote(example.stdin) + ' | ';
  const command = input + [...run, ...(example.args ?? []).map(quote)].join(' ');
  const commands = [compile?.join(' '), command, verify].filter(Boolean).join('\n');
  return `<details class="workspace-output"><summary>${compile ? 'Compile and run locally' : 'Run locally'}</summary>
    ${setup ? `<p>${html(setup)}</p>` : ''}
    ${example.companions ? `<p>Save ${example.companions.map(file => `<code>${html(file)}</code>`).join(', ')} next to this file.</p>` : ''}
    <pre tabindex="0"><code>${html(commands)}</code></pre></details>`;
}

export function codeWorkspace(section, track, id) {
  const filename = section.example?.filename ?? section.filename ?? 'example.' + (programmingFiletypes[track.id] ?? 'txt');
  const lines = colorCodeLines(section.code.trimEnd(), filename);
  const runner = section.example?.browser ? 'javascript' :
    (filename.endsWith('.html') && /^\s*(?:<!doctype\s+html\b|<html\b)/i.test(section.code) ? 'html' : null);
  return `<section class="code-workspace" data-code-workspace data-filename="${html(filename)}"${runner ? ` data-playground-mode="${runner}"` : ''} aria-label="${html(section.title)} code example">
    <div class="workspace-toolbar">
      <span class="workspace-name"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>${html(filename)}</span>
      <div class="workspace-actions" hidden data-workspace-actions>
        ${runner ? `<button class="button button--primary button--small" type="button" data-playground-run aria-controls="${id}-result">${runner === 'html' ? 'Preview layout' : 'Run JavaScript'}</button>` : ''}
        <button class="button button--secondary button--small" type="button" data-editor-open aria-controls="${id}-editor" aria-expanded="false">Edit a copy</button>
        <button class="button button--quiet button--small" type="button" data-editor-copy>Copy</button>
        <button class="button button--quiet button--small" type="button" data-editor-download>Download</button>
      </div>
    </div>
    <pre class="workspace-source" data-workspace-source tabindex="0"><code>${lines.map((line, index) =>
      `<span class="workspace-line"><span aria-hidden="true" class="workspace-number">${index + 1}</span><span>${line || ' '}</span></span>`).join('\n')}</code></pre>
    <div class="workspace-editor" data-editor-panel id="${id}-editor" hidden>
      <div class="editor-input"><pre data-editor-gutter aria-hidden="true"></pre><textarea aria-label="Edit a copy of ${html(filename)}" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${Math.max(5, Math.min(16, lines.length))}">
${html(section.code)}</textarea></div>
      <div class="editor-caption"><span class="small muted">${runner === 'javascript' ? 'Edits and output stay in your browser.' :
        runner === 'html' ? 'Preview shows markup and styles. Run scripted pages locally.' : 'Edits stay on this page. Download a copy to run it locally.'}</span><button class="button button--secondary button--small" type="button" data-editor-reset>Restore reference</button></div>
    </div>
    <p class="small workspace-status" data-editor-status role="status"></p>
    <textarea class="workspace-copy-fallback" data-copy-fallback aria-label="Code selected for manual copying" rows="4" readonly hidden></textarea>
    ${runner ? `<div class="workspace-playground" id="${id}-result" data-playground-result hidden>
      <p class="small" data-playground-status role="status"></p>
      <pre tabindex="0" aria-label="Browser program output" data-playground-output hidden></pre>
      <div data-playground-frame></div>
    </div>` : ''}
    ${section.example ? localRunInstructions(section.example) : ''}
    ${section.example ? `<details class="workspace-output"><summary>Expected program output</summary><pre tabindex="0"><code data-example-expected>${html(section.example.expected)}</code></pre></details>` : ''}
  </section>`;
}

export function cTypeModels() {
  const models = ['ILP32', 'LP64', 'LLP64'];
  const sizes = [
    ['char', [1, 1, 1], 'Character data and byte-sized storage'],
    ['short', [2, 2, 2], 'Small signed integers'],
    ['int', [4, 4, 4], 'General signed integers'],
    ['long', [4, 8, 4], 'Large signed values where the ABI permits'],
    ['long long', [8, 8, 8], 'Signed integers with the C minimum long long range'],
    ['void *', [4, 8, 8], 'A generic object pointer'],
    ['float', [4, 4, 4], 'Common single-precision arithmetic'],
    ['double', [8, 8, 8], 'Common double-precision arithmetic'],
  ];
  return `<section class="lesson-section" data-c-type-models id="type-models"><h2>Compare common C data models</h2>
    <p>The table describes common ABI choices with eight-bit bytes. Compile the native probe below to check your compiler, including its ranges and alignment.</p>
    <div data-type-model-control hidden><label for="c-type-model">Data model</label>
      <select id="c-type-model"><option value="">Compare all models</option>${models.map(model =>
      `<option>${model}</option>`).join('')}</select></div>
    <div class="wire-overflow" role="region" aria-label="C data model example table" tabindex="0">
    <table><caption>Typical object sizes in bytes</caption><thead><tr><th scope="col">Type</th>
      ${models.map(model => `<th scope="col" data-c-model="${model}">${model}</th>`).join('')}
      <th scope="col">Common use</th></tr></thead>
    <tbody>${sizes.map(([name, widths, use]) => `<tr><th scope="row"><code>${html(name)}</code></th>
      ${widths.map((width, index) => `<td data-c-model="${models[index]}">${width}</td>`).join('')}<td>${html(use)}</td></tr>`).join('')}</tbody>
    </table></div><script src="/c-type-models.js" defer></script></section>`;
}

const visualCatalog = lessonVisuals.map(visual => {
  const lesson = getLesson(visual.lessonId);
  const track = getTrack(lesson.trackId);
  return { visual, track, searchText: [visual.title, visual.summary, lesson.title].join(' ').toLowerCase() };
});
const visualCourses = new Map(visualCatalog.map(({ track }) => [track.id, track]));

export function visualIndex(filters = new URLSearchParams()) {
  const query = (filters.get('q') ?? '').trim().slice(0, 80);
  const terms = query.toLowerCase().split(/\s+/u).filter(Boolean);
  const track = visualCourses.get(filters.get('track'));
  const matches = visualCatalog.filter(entry => (!track || entry.track.id === track.id) && terms.every(term => entry.searchText.includes(term)));
  const perPage = 18;
  const pages = Math.max(1, Math.ceil(matches.length / perPage));
  const requested = Number(filters.get('page'));
  const page = Number.isSafeInteger(requested) ? Math.min(pages, Math.max(1, requested)) : 1;
  const offset = (page - 1) * perPage;
  const shown = matches.slice(offset, offset + perPage);
  const pageLink = number => {
    const state = new URLSearchParams();
    if (query) state.set('q', query);
    if (track) state.set('track', track.id);
    if (number > 1) state.set('page', String(number));
    return '/visuals' + (state.size ? '?' + html(state.toString()) : '') + '#visual-results';
  };
  return `<div class="container page-shell catalog-visuals">
    <header class="resource-header"><h1>Visual walkthroughs</h1><p class="lede">Step through memory, execution, and packet flow. Each stage explains what changed and links back to its lesson.</p>
      <nav class="resource-actions" aria-label="Network visuals"><a class="button button--secondary" href="/tools/osi">OSI and packet decoders</a><a class="text-link" href="/captures">Real packet captures →</a></nav>
    </header>
    <form class="ui-toolbar panel catalog-toolbar" action="/visuals" method="get" role="search">
      <div class="ui-field"><label for="visual-query">Search walkthroughs</label><input id="visual-query" name="q" type="search" value="${html(query)}" placeholder="Try pointers or Ethernet" maxlength="80"></div>
      <div class="ui-field"><label for="visual-course">Course</label><select id="visual-course" name="track"><option value="">All courses</option>
        ${[...visualCourses.values()].map(item => `<option value="${item.id}"${track === item ? ' selected' : ''}>${html(item.shortTitle)}</option>`).join('')}</select></div>
      <button class="button button--primary" type="submit">Search</button>
    </form>
    <section id="visual-results" aria-labelledby="visual-results-heading">
      <div class="section-heading"><h2 id="visual-results-heading">Walkthroughs</h2>${track || query ? '<a href="/visuals">Clear filters</a>' : ''}</div>
      ${matches.length ? `<p class="small muted">Showing ${offset + 1}–${offset + shown.length} of ${matches.length} walkthroughs</p>
        <ul class="visual-card-grid">${shown.map(({ visual, track: course }) => `<li class="panel"><a href="/visuals/${visual.id}">
          <small>${html(course.shortTitle)} · ${visual.frames.length} steps</small><strong>${html(visual.title)}</strong><span>${html(visual.summary)}</span>
        </a></li>`).join('')}</ul>` : '<div class="panel content-panel ui-stack"><h3>No matching walkthroughs</h3><p>Try a different keyword or search across all courses.</p></div>'}
      ${pages > 1 ? `<nav class="catalog-pagination" aria-label="Walkthrough pages"><p>Page ${page} of ${pages}</p><div>
        ${page > 1 ? `<a class="button button--secondary" href="${pageLink(page - 1)}">Previous page</a>` : ''}
        ${page < pages ? `<a class="button button--secondary" href="${pageLink(page + 1)}">Next page</a>` : ''}
      </div></nav>` : ''}
    </section>
  </div>`;
}

function coverageProgress(evidence) {
  const percent = evidence.identified ? Math.floor(evidence.written * 100 / evidence.identified) : 0;
  return `<div class="coverage-progress">
    <span><strong>${percent}%</strong> of tracked concepts have linked lessons</span>
    <progress value="${evidence.written}" max="${evidence.identified || 1}" aria-label="Concepts with published lessons"></progress>
    <span class="small muted">${evidence.written} of ${evidence.identified} concepts</span>
  </div>`;
}

export function coveragePage(evidence, checklistHtml) {
  return `<div class="container page-shell coverage-detail">
    <header class="resource-header"><a class="text-link resource-crumb" href="/tracks/${evidence.trackId}">← ${html(evidence.track.title)} syllabus</a>
      <h1>${html(evidence.track.shortTitle)} curriculum coverage</h1>
      <p class="lede">Browse the concept checklist and open the lessons that teach each topic.</p></header>
    <section class="coverage-overview panel content-panel ui-stack" aria-label="Course evidence">
      ${coverageProgress(evidence)}
      <dl class="coverage-metrics">${[
        ['Concepts with dated source evidence', evidence.researched], ['Published lessons', evidence.lessons],
        ['Visual walkthroughs and decoders', evidence.visuals], ['Executable example fixtures', evidence.examples],
        ['Lessons with exercises', evidence.exercises], ['Scored questions', evidence.questions],
        ['Cited locations with access dates', evidence.references],
      ].map(([label, number]) => `<div><dt>${html(label)}</dt><dd>${number}</dd></div>`).join('')}</dl>
      ${evidence.captures.length ? `<p><a href="/captures">Inspect ${evidence.captures.length} real lab captures and their validation runs →</a></p>` : ''}
    </section>
    ${checklistHtml}
  </div>`;
}
