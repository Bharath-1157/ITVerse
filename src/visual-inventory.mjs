import { escapeHtml as html } from './html.mjs';
import { protocolScope } from './curriculum-scope.mjs';
import { getProtocol } from './field-guides.mjs';
import { networkScenarios, networkStudioUrl } from './network-studio.mjs';
import { layouts } from './packet-tools.mjs';

const base = '/visual-inventory';
const studioLinks = records => records.map(scenario => `<a href="${html(networkStudioUrl(scenario.id))}">${html(scenario.title)}</a>`).join(' · ');

export function protocolStudioLinks(protocolId) {
  const scenarios = networkScenarios.filter(scenario => scenario.protocols.includes(protocolId));
  return scenarios.length ? `<nav class="resource-actions" aria-label="Interactive protocol traces">${studioLinks(scenarios)}</nav>` : '';
}

const inventory = protocolScope.map(record => {
  const guide = getProtocol(record.guide);
  return {
    record, guide,
    scenarios: networkScenarios.filter(scenario => scenario.protocols.includes(record.guide)),
    decoders: layouts.filter(layout => (layout.protocol ?? layout.id) === record.guide),
  };
});

export function visualInventoryPage(params) {
  const query = (params.get('q') ?? '').trim().slice(0, 80);
  const target = query.toLowerCase();
  const filter = ['interactive', 'pending'].includes(params.get('flow')) ? params.get('flow') : '';
  const matching = inventory.filter(({ record, scenarios }) =>
    (!target || [record.title, record.id, record.layer, record.family].join(' ').toLowerCase().includes(target)) &&
    (!filter || (filter === 'interactive') === Boolean(scenarios.length)));
  const limit = 20;
  const pages = Math.max(1, Math.ceil(matching.length / limit));
  const requested = Number(params.get('page'));
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const rows = matching.slice((page - 1) * limit, page * limit);
  function href(index) {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (filter) next.set('flow', filter);
    if (index !== 1) next.set('page', String(index));
    return base + (next.size ? '?' + next : '');
  }

  return `<div class="container page-shell guided-shell">
    <header class="resource-header"><h1>Protocol visualization inventory</h1>
      <p class="lede">Find the topology, event trace, or packet fields you can inspect for each protocol.</p>
      <div class="resource-actions"><a href="/studio/network">Open Network Studio</a>
        <a href="/curriculum-map?kind=protocols">Browse the protocol register</a></div></header>
    <form class="panel ui-toolbar catalog-toolbar" role="search" action="${base}" method="get">
      <div class="ui-field"><label for="visual-register-search">Protocol or family</label>
        <input id="visual-register-search" type="search" name="q" value="${html(query)}" maxlength="80"></div>
      <div class="ui-field"><label for="visual-register-flow">Event flow</label><select id="visual-register-flow" name="flow">
        <option value="">All entries</option><option value="interactive"${filter === 'interactive' ? ' selected' : ''}>Interactive scenario available</option>
        <option value="pending"${filter === 'pending' ? ' selected' : ''}>Interactive scenario pending</option></select></div>
      <button class="button button--primary" type="submit">Filter inventory</button>
    </form>
    <p class="small muted">${matching.length} matching entries · ${inventory.length} in the register</p>
    <ul class="section guide-links">${rows.map(({ record, guide, scenarios, decoders }) => `<li class="panel content-panel ui-stack">
      <div><p class="small muted">${html(record.layer)} · ${html(record.family)}</p>
        <h2>${guide ? `<a href="/protocols/${guide.id}">${html(record.title)}</a>` : html(record.title)}</h2></div>
      <dl class="ui-stack">
        <div><dt>Topology and event sequence</dt><dd>${scenarios.length ? studioLinks(scenarios) : 'Scenario pending'}</dd></div>
        <div><dt>Packet or frame fields</dt><dd>${decoders.length ? decoders.map(layout =>
          `<a href="/tools/packet/${layout.id}">${html(layout.title)}</a>`).join(' · ') :
          guide ? `<a href="/protocols/${guide.id}#wire-format">Field tables</a>` : 'Guide pending'}</dd></div>
        <div><dt>Device or protocol state</dt><dd>${scenarios.length ? 'Per-step state changes in the scenario' : 'Interactive state view pending'}</dd></div>
      </dl></li>`).join('')}</ul>
    ${!rows.length ? '<p class="panel content-panel">No matching entries. <a href="/visual-inventory">Clear filters</a></p>' : ''}
    ${pages > 1 ? `<nav class="resource-actions" aria-label="Visualization inventory pages">
      ${page > 1 ? `<a href="${html(href(page - 1))}">Previous page</a>` : ''}
      <span class="small muted">Page ${page} of ${pages}</span>
      ${page < pages ? `<a href="${html(href(page + 1))}">Next page</a>` : ''}</nav>` : ''}
  </div>`;
}
