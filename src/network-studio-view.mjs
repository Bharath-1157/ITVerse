import { escapeHtml as html } from './html.mjs';
import { getLesson } from './curriculum.mjs';
import { getProtocol } from './field-guides.mjs';
import { networkScenarios, networkStudioUrl, resolveStudioStep } from './network-studio.mjs';

const route = '/studio/network';
const width = 800;
const height = 228;
const center = 111;
const deviceWidth = 128;
const worksheetFilename = 'itverse-protocol-worksheet.py';
const worksheetFixtures = new Map([
  ['websocket-upgrade', 'websocket'],
  ['ppp-link-phases', 'ppp'],
  ['rip-route-withdrawal', 'rip'],
]);

function topology(scenario, event) {
  const positions = new Map(scenario.nodes.map((node, index) => [
    node.id, 98 + index * (width - 196) / (scenario.nodes.length - 1),
  ]));
  const names = new Map(scenario.nodes.map(node => [node.id, node.label]));
  const xSource = positions.get(event.source);
  const xDest = positions.get(event.destination);
  const direction = Math.sign(xDest - xSource);
  const start = xSource + direction * (deviceWidth / 2 + 5);
  const end = xDest - direction * (deviceWidth / 2 + 6);
  const marker = 'net-arrow-' + event.id;
  return `<figure class="ns-topology">
    <div class="ns-viewport" data-net-viewport tabindex="0" aria-label="Diagram canvas. Pan with the arrow keys after zooming.">
      <svg viewBox="0 0 ${width} ${height}" aria-hidden="true" data-net-svg class="ns-diagram">
        <defs><marker id="${marker}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8z" class="ns-arrowhead"></path></marker></defs>
        ${scenario.links.map(link => {
          const x1 = positions.get(link.first);
          const x2 = positions.get(link.second);
          const offset = Math.sign(x2 - x1) * (deviceWidth / 2);
          return `<path class="ns-link" d="M${x1 + offset} ${center} H${x2 - offset}"></path>
            <text class="ns-link-label" x="${(x1 + x2) / 2}" y="${center + 48}">${html(link.label)}</text>`;
        }).join('')}
        ${direction ? `<path class="ns-active-link" d="M${start} ${center} H${end}" marker-end="url(#${marker})"></path>
          <circle class="ns-pulse" r="5"><animateMotion path="M${start} ${center} H${end}" dur="1s" begin="indefinite" fill="freeze" data-net-motion></animateMotion></circle>
          <text class="ns-message" x="${(start + end) / 2}" y="44">${html(event.protocol)}</text>` : ''}
        ${scenario.nodes.map(node => {
          const x = positions.get(node.id);
          return `<g class="ns-device${node.id === event.actor ? ' ns-actor' : ''}${node.id === event.destination ? ' ns-destination' : ''}" transform="translate(${x - deviceWidth / 2} ${center - 31})">
            <rect width="${deviceWidth}" height="62" rx="10"></rect>
            <text x="${deviceWidth / 2}" y="27" class="ns-device-label">${html(node.label)}</text>
            <text x="${deviceWidth / 2}" y="46" class="ns-device-role">${html(node.role)}</text>
          </g>`;
        }).join('')}
      </svg>
    </div>
    <figcaption><strong>${direction ? html(names.get(event.source)) + ' → ' + html(names.get(event.destination)) : html(names.get(event.actor)) + ' · local action'}</strong>
      <span>${html(event.message)} · Active layer ${html(event.layer)}</span>
    </figcaption>
  </figure>`;
}

function packet(event) {
  if (!event.packet.length) return '<p>No packet is sent in this step. Inspect device state to see the decision.</p>';
  const commonHeader = event.packet.findIndex(layer => layer.name === 'SCTP common header');
  const scaffold = commonHeader === -1 ? 'Outer to inner protocol layers' : 'Encapsulation followed by SCTP chunks in order';
  return `${event.packet.length > 1 ? `<label class="ns-layer-picker" hidden data-net-layer-picker>
      Show packet layers
      <select data-net-layer-select><option value="all">All layers</option>
        ${event.packet.map((item,index) => `<option value="${index}">${html(item.name)}</option>`).join('')}
      </select>
    </label>` : ''}
    <div class="ns-encapsulation" aria-label="${scaffold}">${event.packet.map((item,index) =>
    `<span data-net-layer="${index}"${commonHeader > -1 && index > commonHeader ? ' class="ns-chunk"' : ''}>${html(item.name)}</span>`).join('')}</div>
    ${event.packet.map((item,index) => `<details class="ns-fields" data-net-layer="${index}">
      <summary>${html(item.name)} fields</summary>
      <p>${html(item.summary)}</p>
      <dl>${item.fields.map(field => `<div><dt>${html(field.name)}${field.bits ? ` <small> · ${field.bits} bits</small>` : ''}</dt>
        <dd><code>${html(field.value)}</code><span>${html(field.why)}</span></dd></div>`).join('')}</dl>
    </details>`).join('')}`;
}

function decision(scenario, event, step, prediction) {
  const question = scenario.prediction;
  if (question.at !== event.id) return '';
  const selected = prediction?.id;
  return `<aside class="ns-prediction panel content-panel" data-net-prediction>
    <h3>Predict the next step</h3>
    <form method="get" action="${route}#network-workspace" data-net-answer>
      <input type="hidden" name="scenario" value="${html(scenario.id)}">
      <input type="hidden" name="step" value="${step}">
      <fieldset><legend>${html(question.prompt)}</legend>
        ${question.options.map(option => `<label><input type="radio" required name="prediction" value="${html(option.id)}"${selected === option.id ? ' checked' : ''}> ${html(option.title)}</label>`).join('')}
      </fieldset>
      <button type="submit" class="button button--primary">Check prediction</button>
    </form>
    <div role="status" aria-live="polite">${question.options.map(option =>
      `<p class="ns-feedback" data-net-feedback="${html(option.id)}"${selected === option.id ? '' : ' hidden'}>
        <strong>${option.id === question.correct ? 'Correct' : 'Try another answer'}</strong> ${html(option.feedback)}</p>`).join('')}</div>
  </aside>`;
}

function frame(scenario, event, index, current, prediction) {
  const step = index + 1;
  const ref = scenario.references.find(source => source.id === event.reference);
  const devices = new Map(scenario.nodes.map(node => [node.id, node.label]));
  const link = scenario.links.find(link =>
    (link.first === event.source && link.second === event.destination) ||
    (link.first === event.destination && link.second === event.source));
  return `<section class="ns-frame" data-net-step="${step}" data-net-duration="${event.durationMs}"
    aria-labelledby="net-step-title-${step}"${step === current ? '' : ' hidden'}>
    <div class="ns-step-heading"><p class="small muted">Step ${step} of ${scenario.events.length} · ${html(event.protocol)}</p>
      <h2 id="net-step-title-${step}" tabindex="-1" data-net-title>${html(event.action)}</h2></div>
    <div class="ns-stage">
      <div class="ns-visual">
        ${topology(scenario,event)}
        <p class="ns-note"><strong>What changed</strong> ${html(event.explanation)}</p>
        <p class="small"><a href="${html(ref.url)}">${html(ref.title)}</a></p>
        ${decision(scenario,event,step,prediction)}
      </div>
      <aside class="ns-inspector" aria-label="Packet and device inspector">
        <details class="panel content-panel" open><summary>Packet inspector</summary>${packet(event)}</details>
        <details class="panel content-panel" open><summary>Device state</summary>
          ${link ? `<p class="small">${html(devices.get(event.source))} · ${html(link.first === event.source ? link.firstPort : link.secondPort)}
            → ${html(devices.get(event.destination))} · ${html(link.first === event.destination ? link.firstPort : link.secondPort)}</p>` :
            `<p class="small">${html(devices.get(event.actor))} · no outgoing interface</p>`}
          <dl class="ns-device-state">${event.state.map(change =>
            `<div><dt>${html(devices.get(change.node))} · ${html(change.name)}</dt><dd>
            <span><strong>Before</strong> ${html(change.before)}</span>
            <span><strong>After</strong> ${html(change.after)}</span></dd></div>`).join('')}</dl>
        </details>
      </aside>
    </div>
  </section>`;
}

function sequence(scenario, step, prediction) {
  const labels = new Map(scenario.nodes.map(node => [node.id, node.label]));
  return `<section class="ns-sequence panel content-panel" aria-labelledby="net-sequence-heading">
    <h2 id="net-sequence-heading">Sequence and event log</h2>
    <ol>${scenario.events.map((event,index) => `<li><a data-net-jump="${index + 1}" href="${html(networkStudioUrl(scenario.id,index + 1,prediction?.id))}#network-workspace"
      ${step === index + 1 ? ' aria-current="step"' : ''}>
      <strong>${index + 1}. ${html(event.action)}</strong>
      <span>${event.source === event.destination ? html(labels.get(event.actor)) : html(labels.get(event.source)) + ' → ' + html(labels.get(event.destination))} · ${html(event.message)}</span>
    </a></li>`).join('')}</ol>
    <details><summary>Read the full sequence</summary><ol>
    ${scenario.events.map(event => `<li><strong>${html(event.action)}</strong> ${html(event.explanation)}</li>`).join('')}</ol></details>
  </section>`;
}

function previousOrNext(scenario, currentStep, prediction, direction) {
  const step = currentStep + direction;
  const attributes = step >= 1 && step <= scenario.events.length ?
    `href="${html(networkStudioUrl(scenario.id, step, prediction?.id))}#network-workspace"` : 'aria-disabled="true"';
  return `<a class="button button--secondary button--small" data-net-nav="${direction}" ${attributes}>
    ${direction < 0 ? 'Previous step' : 'Next step'}</a>`;
}

export function networkStudioPage(params) {
  const { scenario, step, prediction } = resolveStudioStep(params);
  const alternate = networkScenarios.find(item => item.id === scenario.compare?.id);
  const worksheetFixture = worksheetFixtures.get(scenario.id);
  return `<div class="container page-shell ns-page">
    <header class="resource-header">
      <a class="text-link resource-crumb" href="/protocols">Protocol field guides</a>
      <h1>Network Visualization Studio</h1>
      <p class="lede">Follow a packet. Inspect the fields and decisions at each step.</p>
      <form class="ns-scenario" action="${route}#network-workspace" method="get">
        <div class="ui-field"><label for="net-scenario">Choose a scenario</label>
          <select name="scenario" id="net-scenario">${networkScenarios.map(item =>
            `<option value="${html(item.id)}"${item.id === scenario.id ? ' selected' : ''}>${html(item.title)}</option>`).join('')}</select>
        </div>
        <button class="button button--primary" type="submit">Load scenario</button>
      </form>
    </header>
    <div class="ns-workspace panel content-panel" id="network-workspace" data-network-studio
      data-scenario="${html(scenario.id)}" data-active-step="${step}" data-prediction="${html(prediction?.id ?? '')}">
      <header class="ns-overview">
        <div><p class="small muted">${html(scenario.group)} · Teaching model</p>
        <h2>${html(scenario.title)}</h2><p>${html(scenario.summary)}</p><p class="ns-goal"><strong>Learning goal</strong> ${html(scenario.goal)}</p></div>
        ${alternate ? `<aside class="ns-compare">
          <p><strong>Change one condition</strong> ${html(scenario.compare.change)}</p>
          <a class="button button--secondary button--small" href="${html(networkStudioUrl(alternate.id))}#network-workspace">Open ${html(alternate.title)}</a>
        </aside>` : ''}
      </header>
      <nav class="ns-player" aria-label="Timeline controls">
        ${previousOrNext(scenario, step, prediction, -1)}
        ${previousOrNext(scenario, step, prediction, 1)}
        <a class="button button--quiet button--small" href="${html(networkStudioUrl(scenario.id))}#network-workspace" data-net-reset>Reset</a>
        <div class="ns-extras" data-net-extras hidden>
          <button class="button button--secondary button--small" type="button" data-net-play>Play</button>
          <label>Speed <select aria-label="Playback speed" data-net-speed><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label>
          <label class="ns-scrubber">Timeline <input type="range" aria-label="Timeline step" value="${step}" min="1" max="${scenario.events.length}" data-net-range></label>
        </div>
        <span class="small muted ns-progress" role="status" data-net-progress>Step ${step} of ${scenario.events.length}</span>
      </nav>
      <div class="ns-tools" data-net-tools hidden aria-label="Topology zoom">
        <button class="button button--secondary button--small" type="button" data-net-zoom="-1">Zoom out</button>
        <button class="button button--secondary button--small" type="button" data-net-fit>Fit topology</button>
        <button class="button button--secondary button--small" type="button" data-net-zoom="1">Zoom in</button>
      </div>
      ${scenario.events.map((event,index) => frame(scenario,event,index,step,prediction)).join('')}
      ${sequence(scenario,step,prediction)}
      <details class="ns-model panel content-panel"><summary>Model limits, interfaces and sources</summary>
        <ul>${scenario.assumptions.map(item => `<li>${html(item)}</li>`).join('')}</ul>
        <h3>Devices and interfaces</h3>
        <dl>${scenario.nodes.map(node => `<div><dt>${html(node.label)}</dt><dd>${node.interfaces.map(html).join(' · ')}</dd></div>`).join('')}</dl>
        <h3>Primary references</h3>
        <ul>${scenario.references.map(source => `<li><a href="${html(source.url)}">${html(source.title)}</a></li>`).join('')}</ul>
      </details>
    </div>
    ${worksheetFixture ? `<section class="section" aria-labelledby="net-worksheet">
      <h2 id="net-worksheet">Inspect the bytes offline</h2>
      <p>Use Python 3 to decode the sample. The worksheet uses built-in modules and does not connect to a network.</p>
      <p>From the folder where you saved the download, run <code>python3 ${worksheetFilename} ${worksheetFixture}</code>.</p>
      <a class="button button--secondary" href="/labs/network-studio/${worksheetFilename}" download>Download the protocol worksheet</a>
    </section>` : ''}
    <aside class="section">
      <h2>Keep learning</h2>
      <ul class="scope-list">${scenario.prerequisites.map(id => `<li><a href="/lessons/${html(id)}">${html(getLesson(id).title)}</a></li>`).join('')}
      ${scenario.protocols.map(id => `<li><a href="/protocols/${html(id)}">${html(getProtocol(id).title)} field guide</a></li>`).join('')}</ul>
    </aside>
    <script defer src="/network-studio.js"></script>
  </div>`;
}
