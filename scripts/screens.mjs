// Takes the pictures a browser shows in its install dialog (the manifest's "screenshots").
// Run with `node scripts/screens.mjs` after a change to how the lab looks.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { hands } from './hands.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
process.env.PORT = '0';
const { server, ready } = await import('./serve.mjs');
const base = `http://localhost:${await ready}`;
const out = new URL('../icons/screens/', import.meta.url).pathname;
await mkdir(out, { recursive: true });
const browser = await chromium.launch();

const PHONE = { viewport: { width: 780, height: 360 }, screen: { width: 780, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const WIDE = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

/** Open an experiment and play it up to a step. */
async function lab(device, id, step) {
  const ctx = await browser.newContext({ ...device, colorScheme: 'light', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.goto(`${base}/?lang=zh#${id}`);
  await page.waitForSelector('.sheet.intro');
  await page.evaluate(async (step) => {
    for (const b of document.querySelectorAll('.ppe-item')) /** @type {HTMLElement} */ (b).click();
    /** @type {HTMLElement} */ (document.querySelector('.sheet.intro button.primary')).click();
    /** @type {HTMLElement | null} */ (document.querySelector('.coach:not([hidden]) button'))?.click();
    const r = /** @type {any} */ (window).chemlab.screen.runner;
    r.scene.timeScale = 8;
    while (r.index < step) await r.autoStep();
    r.scene.timeScale = 1;
  }, step);
  await page.waitForTimeout(1500);
  return { ctx, page, hand: await hands(page, ctx, device === PHONE) };
}
const save = async (page, name) => {
  await page.screenshot({ path: `${out}${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg`);
};

/** The burette is running and the flask has just turned pink. */
async function endpoint(device, name) {
  const { ctx, page, hand } = await lab(device, 'acid-base-titration', 4);
  await hand.hold('tap', () => /** @type {any} */ (window).chemlab.screen.runner.session.v > 23, { away: 130 });
  await page.evaluate(() => {
    const s = /** @type {any} */ (window).chemlab.screen.runner.session;
    while (s.v < s.veq + 0.04) s.deliver(0.05);
    s.swirl();
  });
  await page.waitForTimeout(3200);
  await hand.down(await hand.where('tap'));
  await page.waitForTimeout(120);
  await save(page, name);
  await ctx.close();
}

await Promise.all([
  endpoint(PHONE, 'phone-titration'),
  endpoint(WIDE, 'wide-titration'),
  (async () => {
    // green: copper in the flame
    const { ctx, page, hand } = await lab(PHONE, 'flame-tests', 0);
    await page.evaluate(async () => {
      const r = /** @type {any} */ (window).chemlab.screen.runner;
      r.handsOn = false;
      const green = (/** @type {any} */ st) => st.action.on === 'burner' && /Cu\^2\+/.test(JSON.stringify(st.explain));
      r.scene.timeScale = 8;
      while (!r.done && !green(r.step)) await r.autoStep();
      r.scene.timeScale = 1;
    });
    await page.evaluate(() => {
      // a touch on the bench puts away what the last step had to say
      document.querySelector('.obs')?.classList.remove('show');
      void (/** @type {any} */ (window).chemlab.screen.runner.autoStep());
    });
    await hand.when(() => { const c = /** @type {any} */ (window).chemlab.screen.scene.item('burner').s.flameColor; return c[1] > c[0] && c[3] > 0.6; });
    await page.waitForTimeout(700);
    await save(page, 'phone-flame');
    await ctx.close();
  })(),
  (async () => {
    const { ctx, page } = await lab(PHONE, 'testing-for-cations', 9);
    await page.waitForTimeout(7000);
    await save(page, 'phone-tubes');
    await ctx.close();
  })(),
  (async () => {
    const ctx = await browser.newContext({ ...WIDE, colorScheme: 'light', serviceWorkers: 'block' });
    const page = await ctx.newPage();
    await page.goto(`${base}/?lang=zh`);
    await page.waitForSelector('.card');
    await page.evaluate(() => document.getElementById('catalog')?.scrollIntoView());
    await page.waitForTimeout(1200);
    await save(page, 'wide-catalog');
    await ctx.close();
  })(),
]);
await browser.close();
server.close();
