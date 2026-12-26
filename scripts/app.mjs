// ChemLab as an app on the device: putting it there, opening from the copy that is kept there, newer versions,
// being closed in the middle of an experiment, the way back, and screens with a notch. Works on packed copies
// of the site, as they are deployed.
//   node scripts/app.mjs [part of a name ...]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createServer as createSocket } from 'node:net';
import { appendFile, cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pack } from './pack.mjs';
import { sideBySide } from './hands.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const args = process.argv.slice(2);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };

/* ------------------------------------------------------------------ the site, as it is deployed */

const temp = await mkdtemp(join(tmpdir(), 'chemlab-app-'));

/** A packed copy of the site. @param {string} name @param {(dir: string) => Promise<unknown>} [alter] what is different in it */
async function build(name, alter) {
  const dir = join(temp, name);
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'css', 'src', 'experiments']) await cp(join(ROOT, f), join(dir, f), { recursive: true });
  if (alter) await alter(dir);
  return { dir, ...(await pack(dir)) };
}
/** Marks a style sheet and a script, so that a page can tell which version each of the two came from. */
const mark = (/** @type {string} */ v) => async (/** @type {string} */ dir) => {
  await appendFile(join(dir, 'css/app.css'), `\n:root { --made-for: ${v}; }\n`);
  await appendFile(join(dir, 'src/lang.js'), `\n/** @type {any} */ (globalThis).madeFor = '${v}';\n`);
};

/** A web server whose site can be exchanged, and whose connection can go dead: connected, but nothing arrives. */
async function serve(/** @type {string} */ dir) {
  const net = { dir, dead: false, /** @type {string[]} */ asked: [], base: '', close: () => {} };
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname);
    net.asked.push(path);
    if (net.dead) return;
    try {
      const file = normalize(join(net.dir, path.endsWith('/') ? `${path}index.html` : path));
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[/** @type {keyof typeof TYPES} */ (extname(file))] || 'application/octet-stream', 'cache-control': 'max-age=600' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((go) => server.listen(0, () => go(null)));
  net.base = `http://localhost:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}/`;
  net.close = () => {
    server.closeAllConnections();
    server.close();
  };
  return net;
}

// the host of the fonts takes every call and never says a word
const mute = createSocket((s) => s.on('error', () => {}));
await new Promise((go) => mute.listen(0, () => go(null)));
const nobody = `127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (mute.address()).port}`;
const browser = await chromium.launch({ args: ['--no-proxy-server', `--host-resolver-rules=MAP fonts.googleapis.com:443 ${nobody}, MAP fonts.gstatic.com:443 ${nobody}`] });
const first = await build('first', mark('first'));

/* ------------------------------------------------------------------ helpers */

let failed = 0;
/** @type {{name: string, run: (say: (line: string) => void) => Promise<void>}[]} */
const parts = [];
/** @param {string} name @param {(check: (name: string, ok: any, extra?: string) => void) => Promise<void>} run */
const part = (name, run) => parts.push({
  name,
  run: (say) => run((what, ok, extra = '') => {
    if (!ok) failed++;
    say(`${ok ? 'ok  ' : 'FAIL'} ${what}${extra ? '  ' + extra : ''}`);
  }),
});

const PHONE = devices['Pixel 7 landscape'];
const android = (/** @type {string} */ x, m = 'Pixel 7') => `Mozilla/5.0 (Linux; Android 14; ${m}) AppleWebKit/537.36 (KHTML, like Gecko) ${x} Mobile Safari/537.36`;
const iphone = (/** @type {string} */ x) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${x}`;

/** A device of its own, with nothing stored yet. @param {any} options @param {boolean} [asApp] opened from the home screen */
async function newDevice(options, asApp = false) {
  const ctx = await browser.newContext({ locale: 'en-US', ...options });
  if (asApp) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  /** @type {string[]} */
  const errors = [];
  ctx.on('page', (p) => p.on('pageerror', (e) => errors.push(String(e.stack || e))));
  return { ctx, errors };
}
/**
 * Wait for something the page has to ask the browser about. (`waitForFunction` does not wait for a promise.)
 * @param {import('playwright').Page} page @param {any} fn @param {any} [arg]
 */
async function until(page, fn, arg, ms = 20000) {
  for (const end = Date.now() + ms; !(await page.evaluate(fn, arg)); await page.waitForTimeout(100)) {
    if (Date.now() > end) throw new Error(`did not come true in ${ms / 1000} s: ${String(fn).slice(0, 120)}`);
  }
}
/** The whole site is on the device, and pages are served from there. @param {import('playwright').Page} page @param {string} version @param {number} files */
const onDevice = (page, version, files) => until(page, async ([v, n]) => {
  const c = navigator.serviceWorker.controller;
  return !!c && c.state === 'activated' && (await caches.keys()).includes(`chemlab-${v}`) && (await (await caches.open(`chemlab-${v}`)).keys()).length === n;
}, [version, files]);
/** Which version the style sheet and the scripts of a page belong to. @param {import('playwright').Page} page */
const madeFor = (page) => page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--made-for').trim(), /** @type {any} */ (globalThis).madeFor].join(' + '));
/** Put on what the experiment asks for and go in. @param {import('playwright').Page} page */
const enter = async (page) => {
  await page.waitForSelector('.sheet.intro');
  await page.evaluate(() => {
    for (const b of document.querySelectorAll('.ppe-item')) /** @type {HTMLElement} */ (b).click();
    /** @type {HTMLElement} */ (document.querySelector('.sheet.intro button.primary')).click();
    /** @type {HTMLElement | null} */ (document.querySelector('.coach:not([hidden]) button'))?.click();
  });
};
/** Play up to a step (from 0), with a mistake on the way; or to the end. @param {import('playwright').Page} page @param {number} [step] */
const playTo = (page, step = 999) => page.evaluate(async (step) => {
  const r = /** @type {any} */ (window).chemlab.screen.runner;
  r.scene.timeScale = 12;
  while (!r.done && r.index < step) {
    if (r.index === 1 && r.score === 100) r.penalise(5);
    await r.autoStep();
  }
  r.scene.timeScale = 1;
}, step);
/** @param {import('playwright').Page} page */
const standing = (page) => page.evaluate(() => {
  const s = /** @type {any} */ (window).chemlab.screen;
  return s.runner ? { index: s.runner.index, score: s.runner.score, notes: s.runner.log.length } : { index: -1, score: 0, notes: 0 };
});
const card = (/** @type {string} */ id) => `a.card[href="#${id}"]`;
/** @param {import('playwright').Page} page @param {string} id */
const openCard = async (page, id) => {
  await page.evaluate((sel) => /** @type {HTMLElement} */ (document.querySelector(sel)).click(), card(id));
  await page.waitForSelector('.sheet.intro');
};

/* ------------------------------------------------------------------ 1. opening, whatever the connection */

part('opening', async (check) => {
  const net = await serve(first.dir);
  const { ctx, errors } = await newDevice(PHONE, true);
  let page = await ctx.newPage();
  let t = Date.now();
  await page.goto(net.base, { waitUntil: 'commit' });
  await page.waitForSelector('.card');
  await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0, null, { timeout: 5000 }).catch(() => {});
  check('a first visit does not wait for the fonts', Date.now() - t < 5000, `${Date.now() - t} ms, although their host never answers`);
  await onDevice(page, first.version, first.files);
  check('after it the whole site is on the device', true, `${first.files} files, ${(first.bytes / 1e6).toFixed(1)} MB`);
  await page.close();

  const open = async (/** @type {string} */ address, /** @type {string} */ sel) => {
    net.asked = [];
    page = await ctx.newPage();
    t = Date.now();
    page.goto(net.base + address, { waitUntil: 'commit' }).catch(() => {});
    const there = await page.waitForSelector(sel, { timeout: 10000 }).then(() => true, () => false);
    return { there, ms: Date.now() - t };
  };
  net.dead = true;
  let o = await open('', '.card');
  check('connected but nothing arrives: the app opens at once', o.there && o.ms < 3000, `${o.ms} ms`);
  await enterAndFinish(page);
  const others = net.asked.filter((p) => p !== '/sw.js');
  check('and an experiment can be done to the end without asking the server for anything', (await page.locator('.sheet.results').count()) === 1 && others.length === 0, others.join(' '));
  await page.close();
  await ctx.setOffline(true);
  o = await open('?lang=zh#acid-base-titration', '.sheet.intro');
  const zh = await page.evaluate(() => document.documentElement.lang + document.querySelector('.sheet.intro h1')?.textContent);
  check('no connection: an address with a language and an experiment opens too', o.there && /^zh.*酸鹼滴定/.test(zh), `${o.ms} ms, ${zh}`);
  check('opening: no errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await ctx.close();
  net.close();

  async function enterAndFinish(/** @type {import('playwright').Page} */ p) {
    await openCard(p, 'acid-base-titration');
    await enter(p);
    await playTo(p);
    await p.waitForSelector('.sheet.results', { timeout: 15000 });
  }
});

/* ------------------------------------------------------------------ 2. a newer version */

part('a newer version', async (check) => {
  const second = await build('second', mark('second'));
  const third = await build('third', mark('third'));
  // what a visitor gets while a deploy is under way: the new list, and a file that is still the old one
  const half = await build('half', mark('third'));
  await cp(join(second.dir, 'src/lang.js'), join(half.dir, 'src/lang.js'));
  const net = await serve(first.dir);
  const { ctx, errors } = await newDevice(PHONE);
  let page = await ctx.newPage();
  await page.goto(net.base);
  await onDevice(page, first.version, first.files);
  await page.reload();
  await page.waitForSelector('.card');
  await page.waitForTimeout(400);
  check('nothing is said while there is nothing new', await page.locator('.update-banner').isHidden());

  net.dir = second.dir;
  net.asked = [];
  await page.reload();
  await page.waitForSelector('.card');
  const was = await madeFor(page);
  await page.waitForSelector('.update-banner:not([hidden])', { timeout: 15000 });
  const fetched = [...new Set(net.asked)].sort().join(' ');
  check('the app opens as it was, and says when a newer version is ready', was === 'first + first', was);
  check('only what has changed is downloaded', fetched === '/css/app.css /src/lang.js /sw.js', fetched);
  await page.click('.update-banner button');
  await page.waitForFunction(() => /** @type {any} */ (globalThis).madeFor === 'second');
  await page.waitForSelector('.card');
  const names = await page.evaluate(async () => (await caches.keys()).filter((k) => k !== 'chemlab-fonts'));
  check('one press goes over to it, and the old one is gone', (await madeFor(page)) === 'second + second' && names.join() === `chemlab-${second.version}` && (await page.locator('.update-banner').isHidden()), names.join());

  net.dir = half.dir;
  // (it can be turned down within milliseconds: the page listens for it from the start, and does not look now and then)
  await page.addInitScript(() => {
    navigator.serviceWorker.getRegistration().then((r) => r && r.addEventListener('updatefound', () => {
      /** @type {any} */ (window).tried = r.installing;
    }));
  });
  await page.reload();
  await page.waitForSelector('.card');
  // (the browser looks for a new version some seconds after a page has opened)
  await until(page, () => /** @type {any} */ (window).tried?.state === 'redundant');
  const quiet = await page.locator('.update-banner').isHidden();
  net.dead = true;
  await page.close();
  page = await ctx.newPage();
  page.goto(net.base).catch(() => {});
  await page.waitForSelector('.card', { timeout: 8000 });
  check('half a deploy is turned down: the version that works stays', quiet && (await madeFor(page)) === 'second + second', await madeFor(page));
  net.dead = false;
  net.dir = third.dir;
  await page.close();
  page = await ctx.newPage();
  await page.goto(net.base);
  await page.waitForSelector('.update-banner:not([hidden])', { timeout: 15000 });
  await page.close();
  page = await ctx.newPage();
  await page.goto(net.base);
  await page.waitForSelector('.card');
  check('once the deploy is complete the next opening has it, pressed or not', (await madeFor(page)) === 'third + third', await madeFor(page));
  check('a newer version: no errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await ctx.close();
  net.close();
});

/* ------------------------------------------------------------------ 3. installing */

part('installing', async (check) => {
  const net = await serve(first.dir);
  const { ctx, errors } = await newDevice(PHONE);
  let page = await ctx.newPage();
  await page.goto(net.base);
  await page.waitForSelector('.card');
  const man = await page.evaluate(async () => {
    const l = /** @type {HTMLLinkElement} */ (document.querySelector('link[rel=manifest]'));
    const m = await (await fetch(l.href)).json();
    const size = (/** @type {any} */ p) => new Promise((go) => {
      const i = new Image();
      i.onload = () => go(`${i.naturalWidth}x${i.naturalHeight}`);
      i.onerror = () => go('missing');
      i.src = new URL(p.src, l.href).href;
    });
    const wrong = [];
    for (const p of [...m.icons, ...m.screenshots]) if ((await size(p)) !== p.sizes) wrong.push(`${p.src} is ${await size(p)}`);
    const shape = (/** @type {string} */ form) => new Set(m.screenshots.filter((/** @type {any} */ s) => s.form_factor === form).map((/** @type {any} */ s) => s.sizes)).size;
    return {
      ok: m.short_name === 'ChemLab' && m.display === 'fullscreen' && m.start_url === './' && m.orientation === 'landscape',
      sizes: m.icons.map((/** @type {any} */ i) => i.sizes).join(), maskable: m.icons.some((/** @type {any} */ i) => i.purpose === 'maskable'),
      wrong, oneShape: shape('narrow') === 1 && shape('wide') === 1, touch: !!document.querySelector('link[rel=apple-touch-icon]'),
      // two apps from one address are told apart by where they start, unless they claim an id
      own: !('id' in m),
    };
  });
  check('the manifest has what a phone needs, and its pictures are there', man.ok && /192x192/.test(man.sizes) && /512x512/.test(man.sizes) && man.maskable && man.touch && !man.wrong.length && man.oneShape && man.own, JSON.stringify(man));

  /** The browser's own offer. @param {import('playwright').Page} p @param {string} outcome */
  const offer = (p, outcome) => p.evaluate((outcome) => {
    const e = /** @type {any} */ (new Event('beforeinstallprompt', { cancelable: true }));
    e.prompt = () => { /** @type {any} */ (window).prompted = (/** @type {any} */ (window).prompted || 0) + 1; };
    e.userChoice = Promise.resolve({ outcome });
    window.dispatchEvent(e);
    return e.defaultPrevented;
  }, outcome);
  const prompted = (/** @type {import('playwright').Page} */ p) => p.evaluate(() => /** @type {any} */ (window).prompted || 0);
  const button = () => page.locator('.install-btn:visible, .install-banner .btn.primary:visible').first();

  check('on a phone the button is in sight from the start', await button().isVisible());
  await button().click();
  const steps = await page.locator('.install-sheet .install-steps li').count();
  const art = await page.locator('.install-sheet .install-steps svg.i-art').count();
  check('without an offer from the browser it shows the way, in pictures', steps === 3 && art === 3 && /Install and create shortcut/.test(await page.locator('.install-sheet').innerText()), `${steps} steps`);
  const held = await offer(page, 'accepted');
  await page.locator('.install-sheet button.primary.big').click();
  check('an offer that arrives meanwhile takes the place of the directions', held && (await prompted(page)) === 1 && /being installed/.test(await page.locator('.install-sheet').innerText()));
  await page.keyboard.press('Escape');
  await page.waitForSelector('.install-sheet', { state: 'detached' });
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  check('once it is installed, the button and the banner are gone', !(await button().isVisible()));
  await page.reload();
  await page.waitForSelector('.card');
  check('and stay away', !(await button().isVisible()));
  await offer(page, 'dismissed');
  check('until the browser offers it again (it has been removed)', await button().isVisible());
  await button().click();
  await page.waitForTimeout(150);
  check('with an offer at hand its own dialog opens at once, and turning that down leads nowhere else', (await prompted(page)) === 1 && (await page.locator('.install-sheet').count()) === 0);
  await ctx.close();

  /** What is offered, browser by browser. @type {[string, any, RegExp, string][]} */
  const kinds = [
    ['Safari on an iPhone', { ...devices['iPhone 13'], userAgent: iphone('Version/18.1 Mobile/15E148 Safari/604.1') }, /Share[\s\S]*Add to Home Screen[\s\S]*Open as Web App/, '.install-steps li'],
    ['Chrome on an iPhone', { ...devices['iPhone 13'], userAgent: iphone('CriOS/150.0.0.0 Mobile/15E148 Safari/604.1') }, /beside the address[\s\S]*Add to Home Screen/, '.install-steps li'],
    ['Samsung Internet', { ...devices['Pixel 7'], userAgent: android('SamsungBrowser/29.0 Chrome/140.0.0.0', 'SM-S921B') }, /bottom right[\s\S]*Home screen/, '.install-steps li'],
    ['LINE', { ...devices['Pixel 7'], userAgent: `${android('Version/4.0 Chrome/150.0.0.0', 'Pixel 7; wv')} Line/15.1.0/IAB` }, /LINE shows this page in a browser of its own/, 'a.btn.primary[href*="openExternalBrowser=1"]'],
    ['Instagram on an iPhone', { ...devices['iPhone 13'], userAgent: iphone('Mobile/15E148 Instagram 350.0.0') }, /Instagram shows[\s\S]*Safari/, '.sheet-actions button'],
    ['a computer', { ...devices['Desktop Chrome'] }, /On a phone or tablet[\s\S]*On this computer/, 'img.qr'],
  ];
  for (const [name, options, says, has] of kinds) {
    const d = await newDevice(options);
    page = await d.ctx.newPage();
    await page.goto(net.base);
    await page.waitForSelector('.card');
    const banner = await page.locator('.install-banner').isVisible();
    await button().click();
    const text = await page.locator('.install-sheet').innerText();
    const fits = await page.evaluate(() => { const b = /** @type {Element} */ (document.querySelector('.install-sheet')).getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; });
    check(`${name}: the right directions, and they fit the screen`, says.test(text) && (await page.locator(`.install-sheet ${has}`).count()) > 0 && fits && banner === (name !== 'a computer'), says.test(text) ? '' : text.slice(0, 200));
    if (banner && name.startsWith('Safari')) {
      await page.keyboard.press('Escape');
      await page.locator('.install-banner .icon-btn').click();
      await page.reload();
      await page.waitForSelector('.card');
      check('waving the banner away is remembered, and the button takes its place', (await page.locator('.install-banner').isHidden()) && (await page.locator('.home-bar .install-btn').isVisible()));
    }
    errors.push(...d.errors);
    await d.ctx.close();
  }
  const app = await newDevice(devices['iPhone 13'], true);
  page = await app.ctx.newPage();
  await page.goto(net.base);
  await page.waitForSelector('.card');
  const top = await page.evaluate(() => /** @type {Element} */ (document.querySelector('.card')).getBoundingClientRect().top / innerHeight);
  check('the app itself opens on the experiments and asks nobody to install it', !(await button().isVisible()) && (await page.locator('.hero').count()) === 0 && top < 0.75, `first experiment ${Math.round(top * 100)}% down`);
  errors.push(...app.errors);
  check('installing: no errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await app.ctx.close();
  net.close();
});

/* ------------------------------------------------------------------ 4. leaving in the middle, and the way back */

part('left and taken up again', async (check) => {
  const net = await serve(first.dir);
  const { ctx, errors } = await newDevice(PHONE, true);
  let page = await ctx.newPage();
  await page.goto(net.base);
  await page.waitForSelector('.card');
  check('nothing to carry on with at first', (await page.locator('.carry-on').count()) === 0);
  await openCard(page, 'acid-base-titration');
  await enter(page);
  await playTo(page, 3);
  const was = await standing(page);
  // the phone needed the memory: the app is gone without a word, and opened again from the home screen
  await page.close();
  page = await ctx.newPage();
  await page.goto(net.base);
  await page.waitForSelector('.card');
  const strip = await page.locator('.catalog > .carry-on').innerText();
  check('an app that was closed in the middle says where that was', /Acid–base titration\s+You stopped at step 4 of 6/.test(strip) && /Step 4 of 6/.test(await page.locator(`${card('acid-base-titration')} .under-way`).innerText()), strip.replace(/\s+/g, ' '));
  await page.click('.carry-btn');
  await page.waitForFunction(() => /** @type {any} */ (window).chemlab.screen.runner?.index > 0);
  let now = await standing(page);
  check('one press, and the bench, the marks and the notes are as they were', JSON.stringify(now) === JSON.stringify(was) && now.score === 95 && (await page.locator('.sheet.intro, .coach:not([hidden])').count()) === 0, JSON.stringify(now));
  await playTo(page, 4);
  await page.goBack();
  await page.waitForSelector('.card');
  check('the back button of the phone leads from the lab to the catalog', /step 5 of 6/.test(await page.locator('.catalog > .carry-on').innerText()));

  await openCard(page, 'acid-base-titration');
  check('the briefing offers to carry on as well', /You stopped at step 5 of 6/.test(await page.locator('.sheet.intro .carry-on').innerText()));
  await enter(page);
  now = await standing(page);
  check('but going in the usual way starts from the beginning', now.index === 0 && now.score === 100);
  await page.click('.icon-btn.back');
  await page.waitForSelector('.card');
  check('looking in without doing anything keeps what there was', /step 5 of 6/.test(await page.locator('.catalog > .carry-on').innerText()));
  await page.click('.carry-btn');
  await page.waitForFunction(() => /** @type {any} */ (window).chemlab.screen.runner?.index > 0);
  await playTo(page);
  await page.waitForSelector('.sheet.results');
  await page.goBack();
  await page.waitForSelector('.card');
  check('a finished experiment has its stars and is not offered again', (await page.locator('.carry-on, .under-way').count()) === 0 && (await page.locator(`${card('acid-base-titration')} .badge`).count()) === 1);

  // the drawers and the first card of directions close the way everything on a phone does
  await openCard(page, 'flame-tests');
  await enter(page);
  await page.click('.top-actions button:has-text("Steps")');
  const open = await page.locator('.lab-screen.show-proc').count();
  await page.keyboard.press('Escape');
  check('going back closes an open drawer first', open === 1 && (await page.locator('.lab-screen.show-proc').count()) === 0 && (await page.locator('.lab-screen').count()) === 1);
  await page.click('.icon-btn.back');
  await page.waitForSelector('.card');

  // the catalog is as it was left
  await page.locator('.fchip', { hasText: /^Organic/ }).click();
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(100);
  const y = await page.evaluate(() => scrollY);
  await page.evaluate(() => /** @type {HTMLElement} */ (document.elementsFromPoint(innerWidth / 2, innerHeight / 2).map((e) => e.closest('a.card')).find(Boolean) || document.querySelectorAll('a.card')[4]).click());
  await page.waitForSelector('.sheet.intro');
  await page.goBack();
  await page.waitForSelector('.card');
  const back = await page.evaluate(() => ({ y: scrollY, on: document.querySelector('.fchip.on')?.textContent }));
  check('the catalog comes back with the same filter and at the same place', Math.abs(back.y - y) < 3 && y > 300 && /^Organic/.test(back.on || ''), JSON.stringify({ y, back }));
  await page.goBack();
  check('and from the catalog, back leaves the app', page.url() === 'about:blank', page.url());
  check('left and taken up again: no errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await ctx.close();
  net.close();
});

/* ------------------------------------------------------------------ 5. a screen with a notch */

part('a screen with a notch', async (check) => {
  const net = await serve(first.dir);
  const LAND = { top: 0, right: 59, bottom: 21, left: 59 };
  const UP = { top: 59, right: 0, bottom: 34, left: 0 };
  /** @type {[string, typeof LAND, string, number, string][]} */
  const views = [
    ['the catalog, upright', UP, '', 0, ''], ['the catalog, sideways', LAND, '', 0, ''], ['the briefing', LAND, '#acid-base-titration', 0, ''],
    ['the bench', LAND, '#acid-base-titration', 1, ''], ['a titration', LAND, '#acid-base-titration', 4, ''], ['the number pad', LAND, '#acid-base-titration', 5, ''],
    ['the list of steps', LAND, '#acid-base-titration', 1, 'proc'], ['the notebook', LAND, '#acid-base-titration', 1, 'side'], ['the request to turn the phone', UP, '#acid-base-titration', 0, ''],
  ];
  const { ctx, errors } = await newDevice({ ...devices['iPhone 13'], serviceWorkers: 'block' }, true);
  for (const [name, inset, hash, step, drawer] of views) {
    const page = await ctx.newPage();
    await page.setViewportSize(inset === LAND ? { width: 852, height: 393 } : { width: 393, height: 852 });
    await /** @type {any} */ (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: inset });
    await page.goto(net.base + hash);
    await page.waitForSelector(hash ? '.sheet.intro' : '.card');
    if (step) {
      await enter(page);
      await playTo(page, step);
      if (drawer) await page.click(`.top-actions button:has-text("${drawer === 'proc' ? 'Steps' : 'Notes'}")`);
      await page.waitForTimeout(700);
    }
    const under = await page.evaluate((inset) => {
      const W = innerWidth;
      const H = innerHeight;
      const out = [];
      for (const e of document.querySelectorAll('button, a, input, h1, h2, h3, p, strong')) {
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden' || e.closest('[hidden]')) continue;
        // only what can be seen: not what lies under something else, or has been scrolled away
        const at = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.x + r.width / 2)), Math.min(H - 1, Math.max(0, r.y + r.height / 2)));
        if (!at || !(e === at || e.contains(at) || at.contains(e))) continue;
        const side = r.left < inset.left - 0.5 ? 'left' : r.right > W - inset.right + 0.5 ? 'right' : r.top < inset.top - 0.5 && scrollY === 0 ? 'top' : e.closest('.pads, .bench-pads, .guide') && r.bottom > H - inset.bottom + 0.5 ? 'bottom' : '';
        if (side) out.push(`${side}: ${e.tagName.toLowerCase()} "${(/** @type {HTMLElement} */ (e).innerText || e.getAttribute('aria-label') || '').slice(0, 24)}"`);
      }
      return out;
    }, inset);
    check(`nothing lies under the notch or the bar at the bottom: ${name}`, under.length === 0, under.slice(0, 6).join(', '));
    await page.close();
  }
  check('a screen with a notch: no errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await ctx.close();
  net.close();
});

// (not `failed += await …`: that adds to the count as it stood before the parts ran)
const broken = await sideBySide(args.length ? parts.filter((p) => args.some((a) => p.name.includes(a))) : parts, 4);
failed += broken;

await browser.close();
mute.close();
await rm(temp, { recursive: true, force: true });
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks of the installed app passed');
process.exit(failed ? 1 : 0);
