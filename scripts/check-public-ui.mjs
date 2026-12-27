import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { lessonVisuals } from '../src/learning-evidence.mjs';
import { languageScope } from '../src/curriculum-scope.mjs';
import { openStore } from '../src/store.mjs';

const store = openStore(':memory:');
const server = createApp({ store });
let browser;

try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.ITVERSE_CHROMIUM_PATH });
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 820 } });
  const page = await context.newPage();
  page.setDefaultTimeout(5_000);

  assert.equal((await page.goto(origin + '/visuals')).status(), 200);
  const cards = page.locator('#visual-results .visual-card-grid li');
  assert.ok(await cards.count() > 0 && await cards.count() < lessonVisuals.length);
  const firstLink = await cards.first().getByRole('link').getAttribute('href');
  await page.getByRole('link', { name: 'Next page' }).click();
  assert.notEqual(await cards.first().getByRole('link').getAttribute('href'), firstLink);
  await page.getByRole('link', { name: 'Previous page' }).click();
  assert.equal(await cards.first().getByRole('link').getAttribute('href'), firstLink);
  await page.getByLabel('Search walkthroughs').fill('pointer');
  await page.getByLabel('Course', { exact: true }).selectOption('c-developer');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const filtered = new URL(page.url());
  assert.equal(filtered.searchParams.get('q'), 'pointer');
  assert.equal(filtered.searchParams.get('track'), 'c-developer');
  assert.ok(await cards.count() > 0);
  assert.ok((await cards.locator('small').allTextContents()).every(entry => entry.startsWith('C ·')));
  await page.getByLabel('Search walkthroughs').fill('impossible-keyword-42');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  assert.equal(await page.getByRole('heading', { name: 'No matching walkthroughs' }).isVisible(), true);
  await page.getByRole('link', { name: 'Clear filters' }).click();
  assert.equal(await cards.first().getByRole('link').getAttribute('href'), firstLink);

  await page.goto(origin + '/protocols/ethernet');
  const title = await page.getByRole('heading', { level: 1 }).boundingBox();
  const contents = page.locator('.technical-contents summary');
  assert.ok(title.y < (await contents.boundingBox()).y);
  const wireLink = page.getByRole('navigation', { name: 'Guide contents' }).getByRole('link', { name: 'Wire format' });
  assert.equal(await wireLink.isVisible(), false);
  await contents.press('Enter');
  await wireLink.click();
  assert.equal(new URL(page.url()).hash, '#wire-format');

  await page.goto(origin + '/captures');
  assert.deepEqual(await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [320, 320]);
  const provenance = page.locator('.capture-provenance').first();
  assert.equal(await provenance.locator('code').isVisible(), false);
  await provenance.locator('summary').press('Enter');
  assert.match(await provenance.locator('code').innerText(), /^[a-f0-9]{64}$/);
  const capture = page.getByRole('link', { name: /Download PCAP/ }).first();
  const response = await context.request.head(origin + await capture.getAttribute('href'));
  assert.equal(response.status(), 200);
  assert.match(response.headers()['content-disposition'], /attachment/);

  await page.goto(origin + '/curriculum-map');
  await page.getByRole('heading', { name: 'Shared foundations' }).waitFor();
  await page.getByRole('link', { name: 'Follow data across a network' }).waitFor();
  const planned = languageScope.find(entry => entry.status === 'planned');
  await page.getByLabel('Search the map').fill(planned.title);
  await page.getByLabel('Status', { exact: true }).selectOption('planned');
  await page.getByRole('button', { name: 'Filter map' }).click();
  await page.getByRole('heading', { name: planned.title, exact: true }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'View syllabus' }).count(), 0);
  assert.equal(await page.getByRole('link', { name: /Prerequisite/ }).getAttribute('href'), '/lessons/' + planned.prerequisite);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

  await page.getByRole('link', { name: 'Network protocols' }).click();
  await page.getByRole('link', { name: 'Next page' }).click();
  assert.equal(new URL(page.url()).searchParams.get('kind'), 'protocols');
  assert.equal(new URL(page.url()).searchParams.get('page'), '2');
  await page.getByLabel('Layer', { exact: true }).selectOption('Transport');
  await page.getByLabel('Family', { exact: true }).selectOption('Transport protocols');
  await page.getByLabel('Search the map').fill('SCTP');
  await page.getByRole('button', { name: 'Filter map' }).click();
  await page.getByRole('heading', { name: 'SCTP', exact: true }).waitFor();
  await page.getByRole('link', { name: 'Read the field guide', exact: true }).click();
  await page.getByRole('heading', { name: 'Protocol context' }).waitFor();
  await page.locator('#knowledge-check summary').first().press('Enter');
  assert.equal(await page.locator('#knowledge-check details[open]').count(), 1);
  const lab = page.getByRole('link', { name: 'Download the offline lab script' });
  const script = await context.request.get(origin + await lab.getAttribute('href'));
  assert.equal(script.status(), 200);
  assert.match(script.headers()['content-disposition'], /inspect_sctp\.py/);
  assert.match(await script.text(), /def describe_packet/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

  const sitemap = await context.request.get(origin + '/sitemap.xml');
  assert.match(sitemap.headers()['content-type'], /application\/xml/);
  const urls = await sitemap.text();
  assert.ok(urls.includes('<loc>' + origin + '/glossary</loc>'));
  assert.ok(urls.includes('<loc>' + origin + '/protocols/sctp</loc>'));
  assert.doesNotMatch(urls, /\/(dashboard|register)<\/loc>/u);
  const robots = await context.request.get(origin + '/robots.txt');
  assert.match(await robots.text(), /^User-agent: \*\nDisallow: \/\n$/u);

  await context.close();
  console.log('PASS public searches, registries, keyboard guide checks, worksheet download, sitemap, and capture access without JavaScript');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
}
