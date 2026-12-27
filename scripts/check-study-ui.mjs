import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { getLesson } from '../src/curriculum.mjs';
import { visualsForLesson } from '../src/learning-evidence.mjs';
import { openStore } from '../src/store.mjs';

const directory = await mkdtemp(join(tmpdir(), 'itverse-study-ui-'));
const store = openStore(join(directory, 'test.sqlite'));
const server = createApp({ store });
let browser;

try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  browser = await chromium.launch({ executablePath: process.env.ITVERSE_CHROMIUM_PATH });
  const errors = [];
  const origin = 'http://127.0.0.1:' + server.address().port;
  const lesson = getLesson('c-pointer-address-walk');
  const visual = visualsForLesson(lesson.id)[0];
  async function openPage(options = {}) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    page.setDefaultTimeout(5_000);
    page.on('pageerror', error => errors.push(error.message));
    return { context, page };
  }

  const mobile = await openPage({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' });
  await mobile.page.goto(origin);
  assert.match(await mobile.page.locator('h1').innerText(), /See how systems work/);
  const preview = mobile.page.getByRole('link', { name: 'Step through the diagram' });
  assert.equal(await preview.getAttribute('href'), '/visuals/' + visual.id);
  await preview.click();
  const diagram = mobile.page.locator('[data-lesson-visual]');
  const status = diagram.getByRole('status');
  assert.match(await status.innerText(), /Step 1 of/);
  await diagram.getByRole('button', { name: 'Next step' }).click();
  assert.match(await status.innerText(), /Step 2 of/);
  await diagram.locator('[data-visual-step][aria-pressed=true]').press('ArrowRight');
  assert.match(await status.innerText(), /Step 3 of/);
  const visible = diagram.locator('[data-visual-frame]:visible');
  assert.equal(await visible.count(), 1);
  await visible.getByText('Text description of the diagram').click();
  assert.ok(await visible.locator('dt').count() > 0);
  assert.deepEqual(await mobile.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [390, 390]);
  await mobile.page.goto(origin + '/lessons/c-types-conversions');
  const worked = mobile.page.locator('.chapter-solution').first();
  const showSolution = worked.getByText('Worked solution', { exact: true });
  await showSolution.focus();
  await showSolution.press('Enter');
  assert.equal(await worked.getAttribute('open'), '');
  assert.match(await worked.innerText(), /Integer|integer|double/);
  const cExample = mobile.page.locator('[data-code-workspace]').first();
  await cExample.getByText('Compile and run locally', { exact: true }).click();
  assert.match(await cExample.innerText(), /cc -std=c17.*division\.c/);
  assert.deepEqual(await mobile.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [390, 390]);
  await mobile.context.close();

  const { context, page } = await openPage({ acceptDownloads: true });
  await context.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async () => { throw new Error('Clipboard unavailable in this fixture'); } },
  }));
  await page.goto(origin + '/lessons/' + lesson.id);
  const workspace = page.locator('[data-code-workspace]').first();
  const editor = workspace.getByRole('textbox');
  await workspace.getByRole('button', { name: 'Edit a copy' }).click();
  const source = await editor.inputValue();
  assert.ok(source.length > 40);
  await editor.fill('/* locally edited study example */\n');
  const downloaded = page.waitForEvent('download');
  await workspace.getByRole('button', { name: 'Download' }).click();
  assert.equal(await readFile(await (await downloaded).path(), 'utf8'), '/* locally edited study example */\n');
  await workspace.getByRole('button', { name: 'View reference' }).click();
  await workspace.getByRole('button', { name: 'Copy', exact: true }).click();
  const fallback = workspace.getByLabel('Code selected for manual copying');
  await fallback.waitFor({ state: 'visible' });
  assert.equal(await fallback.inputValue(), source);
  await workspace.getByRole('button', { name: 'Edit a copy' }).click();
  assert.equal(await editor.inputValue(), '/* locally edited study example */\n');
  await workspace.getByRole('button', { name: 'Restore reference' }).click();
  assert.equal(await editor.inputValue(), source);
  await page.goto(origin + '/tracks/c-developer/coverage');
  await page.locator('.checklist-module-summary').first().getByRole('link').click();
  const firstTopic = page.locator('.checklist-module .checklist-topic').first();
  await firstTopic.locator('summary').click();
  assert.ok(await firstTopic.locator('a[href^="/lessons/"]:visible').count() > 0);
  await page.goto(origin + '/mentor?lesson=' + lesson.id);
  assert.ok(await page.getByRole('link', { name: lesson.title, exact: true }).isVisible());

  await page.goto(origin + '/lessons/js-values-functions');
  const scriptRunner = page.locator('[data-playground-mode="javascript"]').first();
  const runScript = scriptRunner.getByRole('button', { name: 'Run JavaScript' });
  await runScript.click();
  await scriptRunner.getByText('Output matches the reference.', { exact: true }).waitFor();
  await scriptRunner.getByRole('button', { name: 'Edit a copy' }).click();
  const scriptEditor = scriptRunner.getByRole('textbox').first();
  await scriptEditor.fill('console.log("Edited exercise", 21);');
  await runScript.click();
  await scriptRunner.getByText('Run complete. Output differs from the reference.', { exact: true }).waitFor();
  assert.match(await scriptRunner.getByLabel('Browser program output').innerText(), /Edited exercise 21/);
  await scriptEditor.fill('throw new Error("exercise error");');
  await runScript.click();
  await scriptRunner.getByText('Error: exercise error', { exact: true }).waitFor();

  let outboundRequests = 0;
  server.on('request', req => { if (req.url === '/healthz?playground-network-check') ++outboundRequests; });
  await scriptEditor.fill(`await fetch(${JSON.stringify(origin + '/healthz?playground-network-check')})\n` +
    '.then(() => console.log("Unexpected network access"), () => console.log("Network unavailable"));');
  await runScript.click();
  await scriptRunner.getByText('Run complete. Output differs from the reference.', { exact: true }).waitFor();
  assert.match(await scriptRunner.getByLabel('Browser program output').innerText(), /Network unavailable/);
  assert.equal(outboundRequests, 0);

  const htmlTrack = getLesson('html-document-structure');
  await page.goto(origin + '/lessons/' + htmlTrack.id);
  const htmlPreview = page.locator('[data-playground-mode="html"]').first();
  await htmlPreview.getByRole('button', { name: 'Preview layout' }).click();
  await htmlPreview.getByText(/Static preview ready/).waitFor();
  assert.ok((await page.frameLocator('[title="Rendered markup preview"]').locator('main').first().innerText()).trim());

  await page.goto(origin + '/lessons/go-mutexes-joins-and-race-checking');
  const goWorkspace = page.locator('[data-code-workspace]').first();
  await goWorkspace.getByText('Compile and run locally', { exact: true }).click();
  assert.match(await goWorkspace.innerText(), /go build -o joined_totals joined_totals\.go/);

  await page.goto(origin + '/lessons/rust-owned-collections-and-closure-capture');
  const rustWorkspace = page.locator('[data-code-workspace]').first();
  await rustWorkspace.getByText('Compile and run locally', { exact: true }).click();
  assert.match(await rustWorkspace.innerText(), /rustc --edition=2021 -D warnings/);

  await page.goto(origin + '/lessons/sql-grouping-null-and-having');
  const sqlWorkspace = page.locator('[data-code-workspace]').first();
  await sqlWorkspace.getByText('Run locally', { exact: true }).click();
  assert.match(await sqlWorkspace.innerText(), /sqlite3|psql/);

  await page.goto(origin + '/register');
  await page.getByLabel('Display name').fill('ITVerse fixture');
  await page.getByLabel('Email address').fill('fixture@example.test');
  await page.getByLabel('Password', { exact: true }).fill('study fixture test password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL('**/dashboard');
  await page.goto(origin + '/lessons/' + lesson.id + '/quiz?difficulty=advanced');
  const quizStatus = page.locator('[data-quiz-count]');
  assert.match(await quizStatus.innerText(), /0 of/);
  await page.locator('[data-study-question]').first().locator('input').first().check();
  assert.match(await quizStatus.innerText(), /1 of/);
  await context.close();

  const staticView = await openPage({ javaScriptEnabled: false });
  await staticView.page.goto(origin + '/visuals/' + visual.id);
  assert.equal(await staticView.page.locator('[data-visual-frame]:visible').count(), visual.frames.length);
  assert.equal(await staticView.page.locator('[data-visual-controls]').isVisible(), false);
  assert.deepEqual(errors, []);
  console.log('PASS visual navigation, mobile layout, no-script diagrams, code editing/download/restore, concept links and quiz progress');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
  await rm(directory, { recursive: true, force: true });
}
