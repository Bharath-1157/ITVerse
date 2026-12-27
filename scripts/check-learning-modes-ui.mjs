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
  const project = origin + '/practice/cpp-developer-unique-host-labels';
  const lesson = origin + '/lessons/c-types-conversions';
  browser = await chromium.launch({ executablePath: process.env.ITVERSE_CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 390, height: 850 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(project);
  const projectModes = page.getByRole('navigation', { name: 'Learning mode' });
  assert.equal(await projectModes.getByRole('link', { name: 'Read', exact: true }).getAttribute('aria-current'), 'page');
  await projectModes.getByRole('link', { name: 'Visual', exact: true }).click();
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'visual');
  assert.equal(await page.getByRole('heading', { name: 'Run and check', exact: true }).count(), 0);
  const walkthrough = page.locator('[data-lesson-visual]');
  assert.equal(await walkthrough.locator('[data-visual-frame]').count(), 5);
  await walkthrough.getByRole('button', { name: 'Play steps' }).click();
  await walkthrough.locator('[data-visual-status]').filter({ hasText: /Step 2 of 5/ }).waitFor();
  await walkthrough.getByRole('button', { name: 'Pause steps' }).click();
  await walkthrough.getByRole('button', { name: 'Reset steps' }).click();
  assert.match(await walkthrough.locator('[data-visual-status]').innerText(), /Step 1 of 5/);
  await walkthrough.getByRole('button', { name: 'Next step' }).press('Enter');
  assert.match(await walkthrough.locator('[data-visual-status]').innerText(), /Step 2 of 5/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

  await projectModes.getByRole('link', { name: 'Practice', exact: true }).click();
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'practice');
  assert.equal(await page.getByRole('heading', { name: 'Watch the sorted list take shape' }).count(), 0);
  await page.getByRole('heading', { name: 'Run and check', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Edit a copy', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  assert.equal((await download).suggestedFilename(), 'host_labels.cpp');

  await page.goto(lesson);
  const lessonModes = page.getByRole('navigation', { name: 'Learning mode' });
  await lessonModes.getByRole('link', { name: 'Read', exact: true }).click();
  await page.getByRole('heading', { name: 'Quick recap', exact: true }).waitFor();
  assert.equal(await page.locator('[data-lesson-visual]').count(), 0);
  assert.equal(await page.locator('#practice').count(), 0);
  await lessonModes.getByRole('link', { name: 'Visual', exact: true }).click();
  await page.getByRole('heading', { name: 'Compare common C data models' }).waitFor();
  assert.equal(await page.locator('#section-1').count(), 0);
  await lessonModes.getByRole('link', { name: 'Practice', exact: true }).click();
  await page.locator('#practice').waitFor();
  await page.locator('#assessment').waitFor();
  assert.equal(await page.locator('[data-lesson-visual]').count(), 0);
  await lessonModes.getByRole('link', { name: 'All sections', exact: true }).click();
  await page.locator('#section-1').waitFor();
  await page.locator('#practice').waitFor();
  await page.locator('[data-lesson-visual]').first().waitFor();

  await page.goto(origin + '/coverage');
  await page.getByRole('heading', { name: 'Review progress' }).waitFor();
  await page.getByRole('link', { name: /^Computer science/ }).click();
  await page.getByRole('heading', { name: 'Computer science coverage' }).waitFor();
  await page.goto(origin + '/tracks/python-developer/coverage');
  await page.getByLabel('Find a topic').fill('List mutation and aliasing');
  await page.getByLabel('Review status').selectOption('complete');
  await page.getByRole('button', { name: 'Filter topics' }).click();
  await page.locator('.checklist-topic summary').filter({ hasText: 'List mutation and aliasing' }).click();
  assert.equal(await page.getByText('Verified for this topic', { exact: true }).count(), 6);
  const criteria = page.getByRole('term').filter({ hasText: /^(Coverage|Teaching quality|Practical learning)$/ });
  assert.equal(await criteria.count(), 3);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

  const response = await fetch(origin + '/coverage/checklist.json');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-disposition'), /attachment/);
  const report = await response.json();
  assert.equal(report.subjects, 14);
  assert.ok(report.counts.complete >= 3);
  assert.equal(report.counts.total, report.counts.complete + report.counts.drafted + report.counts.reviewing + report.counts.missing);
  for (const scope of report.checklist) {
    for (const topic of scope.modules.flatMap(module => module.topics).filter(entry => entry.state === 'complete')) {
      assert.ok(Object.values(topic.checks).every(check => ['verified', 'not-applicable'].includes(check.state) && check.proof.note));
      assert.deepEqual(topic.quality, { coverage: true, teaching: true, practical: true });
    }
  }

  await page.goto(origin + '/register');
  await page.locator('input[name="name"]').fill('Study Mode Check');
  await page.locator('input[name="email"]').fill('study-mode@example.test');
  await page.locator('input[name="password"]').fill('A study mode test passphrase');
  await page.locator('form[action="/register"] button[type="submit"]').click();
  await page.waitForURL('**/dashboard');
  await page.goto(lesson + '?mode=visual');
  await page.getByRole('button', { name: 'Bookmark lesson' }).click();
  await page.getByRole('button', { name: 'Remove bookmark' }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('mode'), 'visual');
  assert.deepEqual(errors, []);

  const noScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const simple = await noScript.newPage();
    await simple.goto(project);
    await simple.getByRole('navigation', { name: 'Learning mode' }).getByRole('link', { name: 'Visual', exact: true }).click();
    assert.equal(await simple.locator('[data-visual-frame]:visible').count(), 5);
    await simple.getByText('Text description of the diagram', { exact: true }).first().click();
    assert.ok(await simple.locator('.visual-node-list:visible').count());
    await simple.getByRole('navigation', { name: 'Learning mode' }).getByRole('link', { name: 'Practice', exact: true }).click();
    await simple.getByRole('heading', { name: 'Run and check', exact: true }).waitFor();
  } finally {
    await noScript.close();
  }
  console.log('PASS lesson and C++ project modes, playback controls, source download, authenticated bookmarks, and checklist evidence and filters at mobile widths with or without JavaScript.');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
}
