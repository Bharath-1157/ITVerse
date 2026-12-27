import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { openStore } from '../src/store.mjs';

const store = openStore(':memory:');
const server = createApp({ store });
let browser;
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch(process.env.ITVERSE_CHROMIUM_PATH ? { executablePath: process.env.ITVERSE_CHROMIUM_PATH } : {});
  const context = await browser.newContext({ reducedMotion: 'reduce', colorScheme: 'dark' });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    await page.goto(origin + '/arcade?area=programming');
    assert.ok(await page.getByRole('heading', { name: 'ITVerse Arcade', exact: true }).isVisible());
    assert.deepEqual(await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [width, width]);
    await page.goto(origin + '/arcade/js-assemble-reading-report');
    assert.deepEqual(await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [width, width]);
  }

  await page.goto(origin + '/arcade?area=programming');
  const catalog = page.getByRole('region', { name: 'Mission catalog' });
  const titles = catalog.locator('.arcade-tile h3');
  const firstPage = await titles.allTextContents();
  assert.ok(firstPage.length > 0);
  await catalog.getByRole('link', { name: 'Next page' }).click();
  assert.equal(new URL(page.url()).searchParams.get('page'), '2');
  assert.notDeepEqual(await titles.allTextContents(), firstPage);
  await catalog.getByRole('link', { name: 'Previous page' }).click();
  assert.deepEqual(await titles.allTextContents(), firstPage);

  await catalog.getByRole('link', { name: 'Boss battles' }).click();
  assert.equal(await catalog.getByRole('link', { name: 'Boss battles' }).getAttribute('aria-current'), 'page');
  assert.ok(await catalog.locator('.arcade-tile[data-format="boss"]').count());
  assert.equal(await catalog.locator('.arcade-tile:not([data-format="boss"])').count(), 0);
  await catalog.getByRole('link', { name: 'Code projects' }).click();
  assert.ok(await catalog.locator('.arcade-tile').count());
  assert.equal(await catalog.locator('.arcade-tile-footer > span:first-child').evaluateAll(labels =>
    labels.every(label => ['Runs in browser', 'Download and run'].includes(label.textContent))), true);

  await catalog.getByRole('link', { name: 'Clear filters' }).click();
  await catalog.getByLabel('Course').selectOption('c-developer');
  await catalog.getByLabel('Search missions').fill('integer division');
  await catalog.getByRole('button', { name: 'Apply filters' }).click();
  assert.equal(new URL(page.url()).searchParams.get('track'), 'c-developer');
  await catalog.getByRole('link', { name: 'Before the divide' }).waitFor();
  assert.ok((await catalog.locator('.arcade-tile-meta > span:first-child').allTextContents()).every(label => label === 'C'));

  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto(origin + '/arcade/js-assemble-reading-report');
  await page.getByRole('button', { name: 'Start mission' }).press('Enter');
  assert.ok(await page.getByRole('heading', { name: 'Your program' }).isVisible());
  assert.equal(await page.getByRole('button', { name: 'Check answer' }).isEnabled(), false);
  for (const index of [3, 2, 0, 1]) await page.locator('[data-order-block="' + index + '"]').press('Space');
  await page.getByRole('button', { name: 'Move step 2 up', exact: true }).press('Enter');
  assert.equal(await page.locator('select[name="slot-0"]').inputValue(), '2');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Move step 1 down');
  await page.getByRole('button', { name: 'Check answer' }).press('Enter');
  await page.getByRole('heading', { name: 'Round solved' }).waitFor();
  await page.getByText('Run your assembled program', { exact: true }).click();
  await page.getByRole('button', { name: 'Run JavaScript', exact: true }).click();
  await page.getByText('Output matches the reference.', { exact: true }).waitFor();
  assert.equal((await page.getByLabel('Browser program output').innerText()).trim(), '7');
  await page.getByRole('button', { name: 'Next round' }).click();
  await page.getByLabel('Your answer').fill('0');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Finish mission' }).click();
  await page.getByRole('heading', { name: 'Mastery demonstrated' }).waitFor();

  await page.goto(origin + '/arcade/net-arp-next-hop');
  await page.getByRole('button', { name: 'Start mission' }).click();
  const arpTarget = page.getByLabel('Target protocol address inside the ARP request', { exact: true });
  await arpTarget.selectOption('1');
  await page.getByRole('button', { name: 'Get a hint' }).click();
  assert.equal(await arpTarget.inputValue(), '1');
  await page.goto(origin + '/lessons/network-packet-journey');
  await page.getByRole('navigation', { name: 'Lesson actions' }).getByRole('link', { name: 'Arcade' }).click();
  assert.equal(new URL(page.url()).hash, '#arcade-practice');
  await page.locator('a[href="/arcade/net-arp-next-hop"]').click();
  await page.getByRole('button', { name: 'Resume practice' }).click();
  assert.equal(await arpTarget.inputValue(), '1');
  await page.getByLabel('Ethernet destination of the ARP request', { exact: true }).selectOption('3');
  await page.getByLabel('IPv4 destination inside the data frame', { exact: true }).selectOption('0');
  await page.getByLabel('Ethernet destination of the data frame', { exact: true }).selectOption('2');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('heading', { name: 'Round solved' }).waitFor();
  const scene = page.locator('[data-arcade-scene]');
  await scene.locator('[data-scene-canvas]').waitFor({ state: 'visible' });
  await scene.getByRole('button', { name: 'Next state' }).press('Enter');
  await scene.getByText(/Broadcast the ARP request/).filter({ visible: true }).first().waitFor();
  assert.equal(await scene.locator('[data-scene-frame]:visible').count(), 1);
  assert.match(await scene.locator('[data-scene-frame]:visible').innerText(), /ff:ff:ff:ff:ff:ff/);

  await page.goto(origin + '/arcade/js-settled-report-boss');
  await page.getByRole('button', { name: 'Start mission' }).click();
  await page.getByLabel('Collect every task’s status with the original list ordering.').selectOption('1');
  await page.getByLabel('Return a single array of values when every task succeeds.').selectOption('0');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Next round' }).click();
  for (const index of [1, 3, 0, 2]) await page.locator('[data-order-block="' + index + '"]').click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByText('Run your assembled program', { exact: true }).click();
  await page.getByRole('button', { name: 'Run JavaScript', exact: true }).click();
  await page.getByText('Output matches the reference.', { exact: true }).waitFor();
  assert.equal((await page.getByLabel('Browser program output').innerText()).trim(), 'parsed | rejected | saved');

  const touch = await browser.newContext({ hasTouch: true, viewport: { width: 320, height: 780 }, colorScheme: 'light' });
  try {
    const warning = await touch.newPage();
    await warning.goto(origin + '/arcade/js-build-warning-logic');
    await warning.getByRole('button', { name: 'Start mission' }).tap();
    assert.equal(await warning.locator('select[name="slot-0"]').isVisible(), false);
    await warning.getByRole('button', { name: 'Add block: const readings = [3, 11, 10, 14];', exact: true }).tap();
    for (const index of [1, 3, 0]) await warning.locator('[data-order-block="' + index + '"]').tap();
    await warning.getByRole('button', { name: 'Move step 3 up', exact: true }).tap();
    await warning.getByRole('button', { name: 'Remove step 4', exact: true }).tap();
    assert.equal(await warning.getByRole('button', { name: 'Check answer' }).isEnabled(), false);
    await warning.getByRole('button', { name: 'Add block: console.log(warnings);', exact: true }).tap();
    await warning.getByRole('button', { name: 'Get a hint' }).tap();
    await warning.getByText('Give warnings a value before the loop.', { exact: false }).waitFor();
    assert.deepEqual(await warning.locator('[data-order-step]:visible [data-order-value]').allTextContents(), [
      'const readings = [3, 11, 10, 14];', 'let warnings = 0;',
      'for (const value of readings) { if (value > 10) warnings += 1; }', 'console.log(warnings);',
    ]);
    assert.deepEqual(await warning.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [320, 320]);
    await warning.getByRole('button', { name: 'Check answer' }).tap();
    await warning.getByRole('heading', { name: 'Round solved' }).waitFor();
    await warning.getByText('Run your assembled program', { exact: true }).tap();
    await warning.getByRole('button', { name: 'Run JavaScript', exact: true }).tap();
    await warning.getByText('Output matches the reference.', { exact: true }).waitFor();
    assert.equal((await warning.getByLabel('Browser program output').innerText()).trim(), '2');
  } finally {
    await touch.close();
  }

  await page.goto(origin + '/arcade/c-bounds-sprint');
  await page.getByLabel('Practice pace').selectOption('timed');
  await page.getByRole('button', { name: 'Start mission' }).click();
  await page.getByText(/\d+s left/).waitFor();
  const sound = page.getByRole('button', { name: 'Sound off' });
  await sound.click();
  assert.equal(await page.getByRole('button', { name: 'Sound on' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Sound on' }).click();
  await page.getByRole('button', { name: 'Get a hint' }).click();
  assert.ok(await page.getByText('Rearrange the condition', { exact: false }).isVisible());

  await page.goto(origin + '/learn?mode=traditional');
  assert.equal(await page.getByText('Learn and play', { exact: true }).count(), 0);
  await page.getByRole('link', { name: 'Combined', exact: true }).click();
  assert.ok(await page.getByRole('link', { name: 'Browse Arcade missions' }).isVisible());
  await page.goto(origin + '/lessons/c-types-conversions');
  await page.getByLabel('Data model', { exact: true }).selectOption('LLP64');
  assert.equal(await page.locator('[data-c-model="LP64"]:visible').count(), 0);
  assert.ok(await page.getByRole('columnheader', { name: 'LLP64', exact: true }).isVisible());
  assert.equal(await page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'long', exact: true }) })
    .locator('[data-c-model="LLP64"]').innerText(), '4');
  assert.deepEqual(pageErrors, []);

  const simple = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const basic = await simple.newPage();
    await basic.goto(origin + '/arcade/js-assemble-reading-report');
    await basic.getByRole('button', { name: 'Start mission' }).click();
    assert.equal(await basic.getByRole('heading', { name: 'Your program' }).isVisible(), false);
    for (const [n, value] of [2, 3, 0, 1].entries()) {
      await basic.getByLabel('Step ' + (n + 1), { exact: true }).selectOption(String(value));
    }
    await basic.getByRole('button', { name: 'Check answer' }).click();
    await basic.getByRole('heading', { name: 'Round solved' }).waitFor();
  } finally {
    await simple.close();
  }
  console.log('PASS Arcade layouts, touch and keyboard ordering, hint drafts, assembled workers, timer, ARP Canvas and resumes, boss runtime, modes, C model table and script-free forms');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
}
