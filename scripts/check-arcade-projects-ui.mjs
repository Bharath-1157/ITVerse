import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { openStore } from '../src/store.mjs';
import { arcadeGames } from '../src/arcade.mjs';

const store = openStore(':memory:');
const server = createApp({ store });
let browser;
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const options = process.env.ITVERSE_CHROMIUM_PATH ? { executablePath: process.env.ITVERSE_CHROMIUM_PATH } : {};
  browser = await chromium.launch(options);
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const projects = arcadeGames.filter(game => game.challenge?.execution === 'browser');
  let cases = 0;
  for (const { id, challenge } of projects) {
    await page.goto(origin + '/arcade/' + id + '#coding-challenge');
    const source = page.getByLabel(challenge.filename, { exact: true });
    const run = page.getByRole('button', { name: 'Run checks', exact: true });
    const status = page.locator('[data-project-status]');
    await run.click();
    await page.locator('[data-project-results] li[data-passed="false"]').first().waitFor();
    const draft = challenge.runtime === 'javascript' ? challenge.solution.padEnd(32_000, ' ') : challenge.solution;
    await source.fill(draft);
    await page.reload();
    assert.equal(await source.inputValue(), draft, id + ' draft');
    await run.click();
    const expected = challenge.cases.length + ' of ' + challenge.cases.length + ' cases passed.';
    try {
      await page.waitForFunction(text => document.querySelector('[data-project-status]')?.textContent === text, expected,
        { timeout: 9000 });
    } catch (error) {
      throw new Error(id + ': ' + await status.textContent() + ' ' + await page.locator('[data-project-results]').innerText(),
        { cause: error });
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, id + ' narrow layout');
    const visibleFrames = page.locator('[data-project-preview] iframe:visible');
    if (['html', 'css'].includes(challenge.runtime)) {
      assert.equal(await visibleFrames.getAttribute('sandbox'), 'allow-scripts');
    }
    await page.getByRole('button', { name: 'Reset starter', exact: true }).click();
    assert.equal((await source.inputValue()).trim(), challenge.starter.trim(), id + ' reset');
    cases += challenge.cases.length;
    console.log('PASS ' + id + ' · ' + challenge.cases.length + ' browser cases');
  }
  const local = arcadeGames.find(game => game.challenge?.runtime === 'python');
  const kitResponse = await fetch(origin + '/arcade/' + local.id + '/kit');
  assert.match(kitResponse.headers.get('content-disposition'), /attachment;/);
  const kit = await kitResponse.text();
  assert.ok(!kit.includes(JSON.stringify(local.challenge.solution).slice(1, -1)), 'Download includes the reference solution');
  const directory = await mkdtemp(join(tmpdir(), 'itverse-download-'));
  try {
    const file = join(directory, local.id + '.mjs');
    await writeFile(file, kit);
    const execute = action => spawnSync(process.execPath, [file, action], { cwd: directory, encoding: 'utf8' });
    assert.equal(execute('init').status, 0);
    assert.equal(execute('init').status, 1, 'init must preserve edits');
    assert.equal(execute('check').status, 1, 'starter needs a repair');
    await writeFile(join(directory, local.challenge.filename), local.challenge.solution);
    const checked = execute('check');
    assert.equal(checked.status, 0, checked.stderr || checked.stdout);
    assert.match(checked.stdout, /PASS /);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
  await page.goto(origin + '/register');
  await page.locator('input[name="name"]').fill('Project Check');
  await page.locator('input[name="email"]').fill('project-check@example.test');
  await page.locator('input[name="password"]').fill('Project checker learner passphrase');
  await page.locator('form[action="/register"] button[type="submit"]').click();
  await page.waitForURL('**/dashboard');
  const locked = arcadeGames.find(game => game.id === 'js-catalog-release-boss');
  await page.goto(origin + '/arcade/' + locked.id + '#coding-challenge');
  await page.getByRole('heading', { name: 'Mission locked' }).waitFor();
  const lockedSource = page.getByLabel(locked.challenge.filename, { exact: true });
  const draft = locked.challenge.starter + '\n// Continue this later.';
  await lockedSource.fill(draft);
  await page.reload();
  assert.equal(await lockedSource.inputValue(), draft, 'locked practice keeps an account-scoped draft');
  assert.deepEqual(pageErrors, []);
  console.log(projects.length + ' browser projects with ' + cases + ' cases and the downloadable checker verified.');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
}
