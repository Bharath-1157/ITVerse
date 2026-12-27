import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { openStore } from '../src/store.mjs';

const db = openStore(':memory:');
const server = createApp({ store: db });
let browser;
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.ITVERSE_CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const active = page.locator('[data-net-step]:visible');
  assert.equal((await page.goto(origin + '/studio/network')).status(), 200);
  await page.getByRole('heading', { name: 'Network Visualization Studio' }).waitFor();
  await page.getByRole('link', { name: 'Next step', exact: true }).press('Enter');
  assert.equal(await active.getAttribute('data-net-step'), '2');
  assert.equal(await active.locator('.ns-diagram.is-playing').count(), 0);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  assert.match(await page.locator('[data-net-progress]').textContent(), /paused for a prediction/u);
  await page.getByLabel('The queried DNS name', { exact: true }).check();
  await page.getByRole('button', { name: 'Check prediction' }).press('Enter');
  await page.locator('[data-net-feedback=dns-name]:visible').waitFor();
  await page.getByLabel('Destination IPv4 address and forwarding table', { exact: true }).check();
  await page.getByRole('button', { name: 'Check prediction' }).press('Enter');
  await page.getByText('Correct', { exact: true }).waitFor();
  await page.getByRole('link', { name: 'Next step', exact: true }).press('Enter');
  assert.equal(await active.getAttribute('data-net-step'), '3');
  await active.getByLabel('Show packet layers').selectOption('1');
  assert.equal(await active.getByText('Ethernet fields', { exact: true }).isVisible(), false);
  assert.equal(await active.getByText('IPv4 fields', { exact: true }).isVisible(), true);
  await active.getByText('63', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  const zoomed = await active.locator('svg').getAttribute('viewBox');
  await active.getByLabel(/Diagram canvas/).press('ArrowRight');
  assert.notEqual(await active.locator('svg').getAttribute('viewBox'), zoomed);
  await page.getByRole('button', { name: 'Fit topology' }).click();
  assert.equal(await active.locator('svg').getAttribute('viewBox'), '0 0 800 228');
  await page.getByLabel('Timeline step').focus();
  await page.getByLabel('Timeline step').press('End');
  assert.equal(await active.getAttribute('data-net-step'), '8');
  await page.getByRole('link', { name: 'Reset', exact: true }).click();
  assert.equal(await active.getAttribute('data-net-step'), '1');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await page.close();

  const desktop = await browser.newPage({ viewport: { width: 1240, height: 1000 } });
  await desktop.goto(origin + '/studio/network?scenario=sctp-association&step=1');
  await desktop.getByLabel('Playback speed').selectOption('2');
  await desktop.getByRole('button', { name: 'Play', exact: true }).click();
  await desktop.getByText(/Step 2 of 9 · Playback paused for a prediction/u).waitFor();
  await desktop.getByLabel('Timeline step').focus();
  await desktop.getByLabel('Timeline step').press('End');
  await desktop.getByRole('heading', { name: 'Finish orderly shutdown' }).waitFor();
  await desktop.getByRole('button', { name: 'Replay', exact: true }).waitFor();
  await desktop.close();

  const withoutScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  const staticPage = await withoutScript.newPage();
  await staticPage.goto(origin + '/studio/network?scenario=missing-route&step=2');
  await staticPage.getByLabel('An ICMP network-unreachable message', { exact: true }).check();
  await staticPage.getByRole('button', { name: 'Check prediction' }).click();
  await staticPage.getByText('Correct', { exact: true }).waitFor();
  await staticPage.getByRole('link', { name: 'Next step', exact: true }).click();
  await staticPage.getByRole('heading', { name: 'Stop forwarding the query' }).waitFor();
  await staticPage.getByRole('link', { name: 'Next step', exact: true }).click();
  await staticPage.getByRole('heading', { name: 'Report network unreachable' }).waitFor();
  await staticPage.getByText('ICMP fields', { exact: true }).press('Enter');
  await staticPage.getByText('Network Unreachable.', { exact: true }).waitFor();
  await staticPage.getByText('Read the full sequence', { exact: true }).press('Enter');
  await staticPage.getByText(/The network error is evidence about Router A/u).last().waitFor();
  assert.equal(await staticPage.evaluate(() => document.documentElement.scrollWidth), 320);

  await staticPage.goto(origin + '/studio/network?scenario=ndp-resolution&step=2');
  const staticStep = staticPage.locator('[data-net-step]:visible');
  await staticStep.getByText('IPv6 fields', { exact: true }).press('Enter');
  await staticStep.getByText('ff02::1:ff00:2a', { exact: true }).waitFor();
  await staticStep.getByText('ICMPv6 · Neighbor Solicitation fields', { exact: true }).press('Enter');
  await staticStep.getByText('2001:db8:1::2a', { exact: true }).waitFor();

  await staticPage.goto(origin + '/studio/network?scenario=tls13-handshake&step=3');
  await staticStep.getByText('TLSCiphertext fields', { exact: true }).press('Enter');
  await staticStep.getByText('23 (application_data)', { exact: true }).waitFor();
  await staticStep.getByText('TLSInnerPlaintext · endpoint view fields', { exact: true }).press('Enter');
  await staticStep.getByText('22 (handshake)', { exact: true }).waitFor();

  await staticPage.goto(origin + '/studio/network?scenario=websocket-upgrade');
  await staticPage.getByText('python3 itverse-protocol-worksheet.py websocket', { exact: true }).waitFor();
  const [worksheet] = await Promise.all([
    staticPage.waitForEvent('download'),
    staticPage.getByRole('link', { name: 'Download the protocol worksheet' }).click(),
  ]);
  assert.equal(worksheet.suggestedFilename(), 'itverse-protocol-worksheet.py');
  assert.deepEqual(await readFile(await worksheet.path()),
    await readFile(new URL('../networking-labs/studio-protocols/inspect_fixture.py', import.meta.url)));
  assert.equal(await staticPage.evaluate(() => document.documentElement.scrollWidth), 320);

  assert.deepEqual(errors, []);
  console.log('PASS studio keyboard, viewport widths, timeline/reduced motion, predictions, zoom/pan, static inspectors, and offline worksheet download.');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  db.close();
}
