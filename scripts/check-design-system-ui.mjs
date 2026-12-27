import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { createApp } from '../src/app.mjs';
import { openStore } from '../src/store.mjs';

const pages = ['/', '/learn', '/tracks/c-developer', '/lessons/c-types-conversions',
  '/lessons/c-types-conversions/quiz?difficulty=beginner', '/visuals', '/coverage', '/protocols',
  '/protocols/ethernet', '/captures', '/tools/osi', '/configurations', '/practice', '/mentor',
  '/arcade', '/arcade/js-build-warning-logic', '/login', '/register', '/privacy', '/start',
  '/studio/network', '/c-workshop', '/interview', '/language-workshops', '/practice-lab'];
const viewportWidths = [320, 768, 1440];
const colors = [
  ['--text', '--background', 4.5], ['--muted', '--surface-raised', 4.5], ['--primary', '--accent-ink', 4.5],
  ['--accent', '--field', 4.5], ['--error', '--surface', 4.5], ['--focus', '--field', 3], ['--control-border', '--field', 3],
];

function luminance(hex) {
  if (/^#[\da-f]{3}$/i.test(hex)) hex = '#' + [...hex.slice(1)].map(digit => digit.repeat(2)).join('');
  assert.match(hex, /^#[\da-f]{6}$/i);
  const rgb = [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = rgb.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

const store = openStore(':memory:');
const server = createApp({ store });
let browser;
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const options = process.env.ITVERSE_CHROMIUM_PATH ? { executablePath: process.env.ITVERSE_CHROMIUM_PATH } : {};
  browser = await chromium.launch(options);
  const page = await browser.newPage({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 930 });
    for (const route of pages) {
      const response = await page.goto(origin + route);
      assert.equal(response.status(), 200, route);
      await page.locator('main h1').first().waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, route + ' at ' + width + 'px');
    }
  }

  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto(origin + '/learn');
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  const menu = page.getByRole('button', { name: /navigation/ });
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await navigation.isVisible(), false);
  await menu.press('Enter');
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Learn');
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-site-menu')), true);
  await page.setViewportSize({ width: 1280, height: 850 });
  await navigation.waitFor();
  assert.equal(await menu.isVisible(), false);
  assert.equal(await navigation.getByRole('link', { name: 'Learn' }).getAttribute('aria-current'), 'page');

  for (const scheme of ['dark', 'light']) {
    assert.equal(await page.locator('html').getAttribute('data-theme'), scheme);
    for (const [first, second, minimum] of colors) {
      const values = await page.evaluate(names => names.map(name => getComputedStyle(document.documentElement)
        .getPropertyValue(name).trim()), [first, second]);
      const scores = values.map(luminance);
      const contrast = (Math.max(...scores) + .05) / (Math.min(...scores) + .05);
      assert.ok(contrast >= minimum, scheme + ' ' + first + '/' + second + ': ' + contrast.toFixed(2));
    }
    if (scheme === 'dark') await page.getByRole('button', { name: 'Switch to light mode' }).click();
  }
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.goto(origin);
  const hero = page.locator('img[src="/signal-lab-hero.jpg"]');
  await hero.evaluate(image => image.decode());
  assert.ok(await hero.evaluate(image => image.naturalWidth >= 1000));
  for (const name of ['C Workshop', 'Network Studio', 'Practice Lab', 'Language Workshops', 'Interview Prep']) {
    assert.ok(await page.getByRole('main').getByRole('link', { name: new RegExp(name, 'i') }).first().isVisible(), name);
  }
  await page.goto(origin + '/register');
  const field = page.getByLabel('Email address');
  assert.ok((await field.boundingBox()).height >= 44);
  assert.ok(await field.evaluate(node => Number.parseFloat(getComputedStyle(node).transitionDuration) < .001));
  await page.locator('input[name="name"]').fill('Design Test');
  await field.fill('design-test@example.test');
  await page.locator('input[name="password"]').fill('Design smoke test passphrase');
  await page.locator('form[action="/register"] button[type="submit"]').click();
  await page.waitForURL('**/dashboard');
  for (const route of ['/dashboard', '/profile']) {
    await page.setViewportSize({ width: 320, height: 930 });
    await page.goto(origin + route);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, route);
  }

  const noScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 850 } });
  try {
    const basic = await noScript.newPage();
    await basic.goto(origin);
    const basicNavigation = basic.getByRole('navigation', { name: 'Main navigation' });
    await basicNavigation.getByRole('link', { name: 'Networking' }).click();
    await basic.waitForURL('**/protocols');
    assert.equal(await basic.evaluate(() => document.documentElement.scrollWidth), 320);
  } finally {
    await noScript.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS ' + pages.length * viewportWidths.length + ' public route/viewport checks, learner pages, keyboard menu, no-script navigation, theme persistence, shared contrast and reduced motion.');
} finally {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
  store.close();
}
