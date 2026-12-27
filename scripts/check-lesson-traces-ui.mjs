import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { tracks } from '../src/curriculum.mjs';
import { visualsForLesson } from '../src/learning-evidence.mjs';
import { traceForVisual } from '../src/lesson-traces.mjs';
import { openStore } from '../src/store.mjs';

const store = openStore(':memory:');
const server = createApp({ store });
const published = tracks.flatMap(track => track.lessons.map(lesson => ({ track, lesson })));
const options = process.env.ITVERSE_CHROMIUM_PATH ? { executablePath: process.env.ITVERSE_CHROMIUM_PATH } : {};
let browser;

try {
  let origin = process.env.ITVERSE_TRACE_ORIGIN;
  if (!origin) {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
  }
  browser = await chromium.launch(options);
  const queue = published.entries();
  const reports = await Promise.all(Array.from({ length: 5 }, async () => {
    const page = await browser.newPage({ viewport: { width: 320, height: 810 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    const failures = [];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      for (const [index, { track, lesson }] of queue) {
        const path = '/lessons/' + lesson.id + '?mode=visual';
        const kind = track.icon === 'network' ? 'packet' : 'execution';
        try {
          errors.length = 0;
          const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
          assert.equal(response.status(), 200);
          const visuals = visualsForLesson(lesson.id);
          const programStep = kind === 'execution'
            ? visuals.find(visual => traceForVisual(visual.id).frames.some(frame => frame.source?.exact))
            : visuals.find(visual => visual.frames.some(frame => frame.edges.length));
          assert.ok(programStep, 'missing mapped step');
          const trace = page.locator('#' + programStep.id);
          assert.equal(await trace.getAttribute('data-lesson-trace'), kind);
          assert.equal(await trace.locator('[data-visual-step]').count(), programStep.frames.length);
          const target = kind === 'execution'
            ? traceForVisual(programStep.id).frames.findIndex(frame => frame.source?.exact)
            : programStep.frames.findIndex(frame => frame.edges.length);
          if (target === 0) await trace.locator('[data-visual-step]').nth(1).click();
          await trace.locator('[data-visual-step]').nth(target).click();
          const shown = trace.locator('[data-visual-frame]:visible');
          assert.equal(await shown.count(), 1);
          assert.equal(await trace.locator('progress').evaluate(node => node.value), target + 1);
          const inspect = shown.locator('[data-visual-inspect-select]');
          const selectable = await inspect.locator('option').count();
          const chosen = String(selectable - 1);
          await inspect.selectOption(chosen);
          assert.equal(await shown.locator('[data-trace-selected]').getAttribute('data-trace-node'), chosen);
          assert.equal(await shown.locator('[data-visual-inspect-state]:visible').getAttribute('data-visual-inspect-state'), chosen);
          if (kind === 'execution') {
            const mapped = trace.locator('[data-visual-frame]').nth(target);
            const fullExample = await mapped.getByRole('link', { name: 'Open full example' }).getAttribute('href');
            assert.match(fullExample, /^\/lessons\/.+\?mode=read#section-\d+$/u);
            assert.ok(await mapped.locator('.visual-source-line--active').count());
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
          assert.deepEqual(errors, []);
          if (index % 40 === 39) process.stdout.write('Verified through lesson ' + (index + 1) + '\n');
        } catch (error) {
          failures.push(path + ': ' + error.message);
        }
      }
    } finally {
      await page.close();
    }
    return failures;
  }));
  assert.deepEqual(reports.flat(), []);

  const page = await browser.newPage({ viewport: { width: 390, height: 850 }, reducedMotion: 'reduce' });
  await page.goto(origin + '/lessons/network-bgp?mode=visual');
  const trace = page.locator('#network-bgp-trace');
  const fit = trace.getByRole('button', { name: 'Fit diagram' });
  await fit.press('Enter');
  assert.equal(await fit.getAttribute('aria-pressed'), 'true');
  const frame = trace.locator('[data-visual-frame]:visible');
  const lastNode = frame.locator('[data-trace-node]').last();
  await lastNode.click();
  assert.equal(await lastNode.getAttribute('data-trace-selected'), '');
  assert.equal(await frame.locator('select').inputValue(), await lastNode.getAttribute('data-trace-node'));
  assert.ok(await trace.getByRole('navigation', { name: 'Packet scenarios and capture evidence' }).locator('a').count());
  await page.close();

  const noScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 810 } });
  try {
    const basic = await noScript.newPage();
    for (const id of ['c-types-conversions', 'network-bgp']) {
      await basic.goto(origin + '/lessons/' + id + '?mode=visual');
      const diagram = basic.locator('[data-lesson-trace]').first();
      assert.ok(await diagram.locator('[data-visual-frame]:visible').count() > 1);
      assert.ok(await diagram.getByText('Text description of the diagram').first().isVisible());
      assert.equal(await diagram.locator('[data-visual-inspector]:visible').count(), 0);
    }
  } finally {
    await noScript.close();
  }
  console.log('PASS ' + published.length + ' lesson traces, every course, source links, node selection, mobile fit, and no-script transcripts.');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
}
