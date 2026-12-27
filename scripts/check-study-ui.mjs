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
  assert.match(await mobile.page.locator('h1').innerText(), /Learn\s+programming\s+and networking/);
  await mobile.page.getByRole('link', { name: /Browse visual walkthroughs/ }).click();
  await mobile.page.getByRole('searchbox').fill(visual.title);
  await mobile.page.getByRole('searchbox').press('Enter');
  const preview = mobile.page.locator(`a[href="/visuals/${visual.id}"]`);
  assert.equal(await preview.getAttribute('href'), '/visuals/' + visual.id);
  await preview.click();
  const diagram = mobile.page.locator('[data-lesson-visual]');
  const status = diagram.getByRole('status');
  assert.match(await status.innerText(), /Step 1 of/);
  await diagram.getByRole('button', { name: 'Next step' }).click();
  assert.match(await status.innerText(), /Step 2 of/);
  assert.equal(await diagram.locator('progress').evaluate(bar => bar.value), 2);
  assert.equal(await diagram.locator('[data-visual-transition]:visible').evaluate(frame => frame.getAnimations({ subtree: true }).length), 0);
  await diagram.locator('[data-visual-step][aria-pressed=true]').press('ArrowRight');
  assert.match(await status.innerText(), /Step 3 of/);
  const visible = diagram.locator('[data-visual-frame]:visible');
  assert.equal(await visible.count(), 1);
  await visible.getByText('Text description of the diagram').click();
  assert.ok(await visible.locator('dt').count() > 0);
  assert.deepEqual(await mobile.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [390, 390]);
  await mobile.page.goto(origin + '/lessons/c-types-conversions');
  const lamps = mobile.page.getByRole('img', { name: /Eight indicator lamps/ });
  await lamps.evaluate(image => image.decode());
  assert.equal(await lamps.evaluate(image => image.naturalWidth), 960);
  await mobile.page.getByRole('link', { name: 'Trace the two expressions' }).click();
  const lab = mobile.page.locator('#conversion-lab');
  const graph = lab.locator('[data-conversion-board]');
  const diagramMotion = () => graph.evaluate(board => board.getAnimations({ subtree: true })
    .filter(animation => animation.animationName?.startsWith('conversion-')).length);
  const divideFirst = lab.getByRole('button', { name: /^Integer divide/ });
  const castFirst = lab.getByRole('button', { name: /^Convert operands/ });
  for (const [numerator, whole, exact] of [['3', '0', '0.375'], ['-7', '0', '-0.875'], ['9', '1', '1.125'], ['8', '1', '1.0']]) {
    await lab.getByLabel('Example operands').selectOption(numerator);
    assert.equal(await lab.locator('[data-conversion-after-result]').innerText(), whole + '.0');
    assert.equal(await lab.locator('[data-conversion-before-result]').innerText(), exact);
    await divideFirst.press('Enter');
    assert.equal(await divideFirst.getAttribute('aria-pressed'), 'true');
    assert.equal(await lab.locator('[data-conversion-integer]').innerText(), numerator + ' / 8 = ' + whole);
    assert.match(await lab.getByRole('status').innerText(), /truncates the quotient toward zero/);
    await castFirst.click();
    assert.equal(await divideFirst.getAttribute('aria-pressed'), 'false');
    assert.equal(await castFirst.getAttribute('aria-pressed'), 'true');
    assert.match(await lab.getByRole('status').innerText(), /usual arithmetic conversions/);
    await lab.getByRole('button', { name: /^Double divide/ }).press('Enter');
    assert.match(await lab.getByRole('status').innerText(), /preserves the fractional part/);
    assert.ok((await lab.locator('[data-conversion-quotient]').innerText()).endsWith(' = ' + exact));
  }
  assert.equal(await diagramMotion(), 0);
  await mobile.page.setViewportSize({ width: 320, height: 800 });
  for (const numerator of ['3', '-7', '9', '8']) {
    await lab.getByLabel('Example operands').selectOption(numerator);
    const left = await lab.locator('[data-conversion-after-result]').boundingBox();
    const right = await lab.locator('[data-conversion-before-result]').boundingBox();
    assert.ok(left.x < right.x && Math.abs(left.y - right.y) <= 1, 'Results must align on narrow screens for ' + numerator + ' / 8');
  }
  assert.equal(await mobile.page.evaluate(() => document.documentElement.scrollWidth), 320);
  await mobile.page.setViewportSize({ width: 390, height: 800 });
  await mobile.page.emulateMedia({ reducedMotion: 'no-preference' });
  await lab.getByRole('button', { name: 'Play trace' }).click();
  assert.equal(await graph.getAttribute('data-stage'), '1');
  assert.ok(await diagramMotion() > 0);
  await lab.getByRole('button', { name: 'Play trace' }).waitFor({ state: 'visible' });
  assert.equal(await graph.getAttribute('data-stage'), '2');
  await mobile.page.goto(origin + '/lessons/c-types-conversions?mode=read');
  await mobile.page.getByRole('link', { name: 'Trace the two expressions' }).click();
  assert.equal(new URL(mobile.page.url()).searchParams.get('mode'), 'visual');
  assert.equal(new URL(mobile.page.url()).hash, '#conversion-lab');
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
  for (const [path, asset] of [['/lessons/c-pointer-address-walk', 'array-elements'], ['/lessons/network-l1-links', 'ethernet-connector'], ['/protocols/ethernet', 'ethernet-connector']]) {
    await mobile.page.goto(origin + path);
    await mobile.page.locator(`img[src="/lesson-images/${asset}.jpg"]`).evaluate(image => image.decode());
    assert.equal(await mobile.page.evaluate(() => document.documentElement.scrollWidth), 390);
  }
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
  await staticView.page.goto(origin + '/lessons/c-types-conversions?mode=visual');
  assert.equal(await staticView.page.locator('[data-conversion-controls]').isVisible(), false);
  assert.equal(await staticView.page.locator('[data-conversion-step]:visible').count(), 4);
  assert.equal(await staticView.page.locator('[data-conversion-after-result]').innerText(), '0.0');
  assert.equal(await staticView.page.locator('[data-conversion-quotient]').innerText(), '3.0 / 8.0 = 0.375');
  assert.deepEqual(errors, []);
  console.log('PASS lesson illustrations, conversion traces, visual progress, mobile and no-script study, code editing, concept links and quizzes');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
  await rm(directory, { recursive: true, force: true });
}
