import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getProject, projects } from '../src/field-guides.mjs';
import { getLesson } from '../src/curriculum.mjs';
import { executeFixture, fixtureRuntimeAvailable, prepareFixture } from './fixture-runtime.mjs';

const requireAll = process.argv.includes('--require-all');
const directory = mkdtempSync(join(tmpdir(), 'itverse-projects-'));
const programs = [
  ['c-developer', 'cc', ['--version'], [['cc', '-std=c17', '-Wall', '-Wextra', '-Wconversion', '-Werror', '-pedantic', 'measure.c', '-o', 'measure']], ['./measure', '8', '12', '10']],
  ['cpp-developer', 'c++', ['--version'], [['c++', '-std=c++17', '-Wall', '-Wextra', '-Werror', '-pedantic', 'inventory.cpp', '-o', 'inventory']], ['./inventory']],
  ['java-developer', 'javac', ['-version'], [['javac', '-Xlint:all', '-Werror', 'IncidentReport.java']], ['java', 'IncidentReport']],
  ['python-developer', 'python3', ['--version'], [], ['python3', 'service_summary.py']],
  ['javascript-developer', process.execPath, ['--version'], [], [process.execPath, 'stock.mjs']],
  ['typescript-developer', process.execPath, ['--version'], [], [process.execPath, 'readings.ts']],
  ['sql-developer', 'sqlite3', ['--version'], [], ['sqlite3', '-batch', '-separator', '|', ':memory:']],
  ['bash-scripting', 'bash', ['--version'], [], ['bash', 'checklist.sh']],
  ['go-developer', 'go', ['version'], [], ['go', 'run', 'latency.go']],
  ['rust-developer', 'rustc', ['--version'], [['rustc', '--edition=2021', '-D', 'warnings', 'measurements.rs', '-o', 'measurements']], ['./measurements']],
];

function launch([command, ...args], input) {
  return spawnSync(command, args, { cwd: directory, encoding: 'utf8', timeout: 90_000, input });
}

function success(command, input) {
  const result = launch(command, input);
  assert.equal(result.status, 0, command[0] + ' failed: ' + (result.stderr || result.error));
  return result.stdout.trim().replaceAll('\r\n', '\n');
}

function normalize(output) {
  return output.replaceAll('\r\n', '\n').trimEnd();
}

async function checkBrowserExamples(examples) {
  if (!examples.length) return;
  let browser;
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
  } catch (error) {
    if (requireAll) throw error;
    console.log('SKIP ' + examples.length + ' browser examples (Playwright or Chromium unavailable)');
    return;
  }
  try {
    for (const example of examples) {
      const context = await browser.newContext({
        viewport: example.verification.viewport,
        reducedMotion: example.verification.reducedMotion,
        colorScheme: example.verification.colorScheme,
        forcedColors: example.verification.forcedColors,
        serviceWorkers: 'block',
      });
      try {
        const fixtureUrl = 'https://itverse-fixture.test/';
        // A synthetic document origin supports storage and history without network access.
        await context.route('**/*', route => {
          const request = route.request();
          if (example.verification.origin && request.isNavigationRequest() && request.url() === fixtureUrl) {
            return route.fulfill({ contentType: 'text/html; charset=utf-8', body: example.code });
          }
          return route.abort();
        });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.setDefaultTimeout(5_000);
        if (example.verification.origin) await page.goto(fixtureUrl);
        else await page.setContent(example.code);
        for (const check of example.verification.checks) {
          const label = example.id + ' / ' + check.name;
          const action = check.action;
          if (action?.kind === 'click') await page.locator(action.selector).click();
          if (action?.kind === 'fill') await page.locator(action.selector).fill(action.value);
          if (action?.kind === 'press') await page.locator(action.selector).press(action.value);
          if (action?.kind === 'reload' && example.verification.origin) await page.reload();
          const element = page.locator(check.selector);
          if (check.count !== undefined) assert.equal(await element.count(), check.count, label);
          if (check.text !== undefined) assert.equal((await element.innerText()).trim(), check.text, label);
          if (check.style) {
            const actual = await element.evaluate((node, properties) => {
              const computed = getComputedStyle(node);
              return Object.fromEntries(properties.map(name => [name, computed.getPropertyValue(name)]));
            }, Object.keys(check.style));
            assert.deepEqual(actual, check.style, label);
          }
        }
        assert.deepEqual(errors, [], example.id + ' unhandled browser errors');
        console.log('PASS ' + example.id + ' (Chromium, ' + example.verification.checks.length + ' assertions)');
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}

try {
  for (const [id, executable, probe, build, run] of programs) {
    const installed = launch([executable, ...probe]).status === 0;
    if (!installed && !requireAll) {
      console.log('SKIP ' + id + ' (' + executable + ' unavailable)');
      continue;
    }
    assert.ok(installed, 'Missing required runtime: ' + executable);
    const project = getProject(id);
    writeFileSync(join(directory, project.filename), project.code);
    for (const command of build) success(command);
    const input = id === 'sql-developer' ? project.code : id === 'bash-scripting'
      ? '# release\nConfirm DNS lookup\nVerify log path \\var\\log' : undefined;
    assert.equal(success(run, input), project.expected, id + ' expected output');
    if (id === 'c-developer') {
      for (const invalid of ['12oops', '0', '1000001', '9999999999999999999999999']) {
        const result = launch(['./measure', invalid]);
        assert.equal(result.status, 1);
        assert.equal(result.stdout, '');
        assert.match(result.stderr, /invalid measurement/);
      }
    }
    if (id === 'bash-scripting') {
      const result = launch(['bash', 'checklist.sh'], 'good\ncontains\ta tab\n');
      assert.equal(result.status, 1);
      assert.match(result.stderr, /line 2 contains a tab/);
    }
    console.log('PASS ' + id);
  }

  if (launch(['tsc', '--version']).status === 0) {
    success(['tsc', '--strict', '--noEmit', '--target', 'ES2022', 'readings.ts']);
    console.log('PASS TypeScript strict type checking');
  } else if (requireAll) {
    assert.fail('Missing required TypeScript compiler');
  } else {
    console.log('SKIP TypeScript static checking (tsc unavailable)');
  }

  for (const project of projects.filter(item => item.verification && item.verification.runtime !== 'browser')) {
    const { runtime, cases } = project.verification;
    if (!fixtureRuntimeAvailable(runtime)) {
      assert.ok(!requireAll, 'Missing runtime for ' + project.id);
      console.log('SKIP ' + project.id + ' (' + runtime + ' unavailable)');
      continue;
    }
    const fixtureDirectory = mkdtempSync(join(directory, 'project-'));
    writeFileSync(join(fixtureDirectory, project.filename), project.code);
    const program = prepareFixture({ ...project.verification, filename: project.filename }, fixtureDirectory);
    for (const fixture of cases) {
      const label = project.id + ' / ' + fixture.name;
      const result = executeFixture([...program, ...(fixture.args ?? [])], fixtureDirectory, fixture.stdin);
      assert.equal(result.status, fixture.status, label + ' exit status: ' + result.stderr);
      assert.equal(normalize(result.stdout), normalize(fixture.stdout), label + ' stdout');
      assert.equal(normalize(result.stderr), normalize(fixture.stderr), label + ' stderr');
    }
    console.log('PASS ' + project.id + ' (' + cases.length + ' fixtures)');
  }

  const browserLessons = JSON.parse(readFileSync(new URL('../curriculum/verification/browser-lessons.json', import.meta.url), 'utf8'))
    .map(fixture => {
      const { lessonId, title, ...verification } = fixture;
      const section = getLesson(lessonId)?.body.find(entry => entry.title === title);
      assert.ok(section?.code, lessonId + ' / ' + title + ' is missing its HTML source');
      assert.ok(verification.checks.length > 0, lessonId + ' needs browser assertions');
      return { id: lessonId, code: section.code, verification };
    });
  await checkBrowserExamples([
    ...projects.filter(project => project.verification?.runtime === 'browser'),
    ...browserLessons,
  ]);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
