// End-to-end interaction test driven by real mouse gestures (the autoplay test in
// playthrough.mjs calls the runner directly; this one goes through the UI the way a student does).
//   node scripts/interact.mjs [part of a name ...] [--shots]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { hands, sideBySide } from './hands.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const shots = args.includes('--shots') && args.splice(args.indexOf('--shots'), 1).length > 0;
const out = resolve('shots/interact');
if (shots) await mkdir(out, { recursive: true });

process.env.PORT = '0';
const { server, ready } = await import('./serve.mjs');
const base = `http://localhost:${await ready}`;
const browser = await chromium.launch();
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

/** @param {import('playwright').Page} page */
async function helpers(page) {
  const hand = await hands(page, page.context());
  const state = () => page.evaluate(() => {
    const r = /** @type {any} */ (window).chemlab.screen.runner;
    return { index: r.index, score: r.score, done: r.done };
  });
  /** Centre of a bench item in page coordinates, once the camera has come to rest. */
  const pos = hand.item;
  /** How much larger things are drawn than in the view of the whole bench. */
  const zoomed = () => page.evaluate(() => { const sc = /** @type {any} */ (window).chemlab.screen.scene; return (sc.home[2] - sc.home[0]) / (sc.view[2] - sc.view[0]); });
  const settle = async (index, ms = 12000) => {
    await page.waitForFunction((i) => /** @type {any} */ (window).chemlab.screen.runner.index >= i || /** @type {any} */ (window).chemlab.screen.runner.done, index, { timeout: ms });
  };
  const dragChip = async (chip, item) => {
    const c = await page.locator(`[data-chip="${chip}"]`).boundingBox();
    const p = await pos(item);
    await page.mouse.move(c.x + 24, c.y + 18);
    await page.mouse.down();
    await page.mouse.move(c.x + 60, c.y - 40, { steps: 4 });
    await page.mouse.move(p.x, p.y, { steps: 10 });
    await page.waitForTimeout(80);
    await page.mouse.up();
  };
  const dragItem = async (item, to) => {
    const a = await pos(item);
    const b = await pos(to);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(a.x + 10, a.y - 30, { steps: 4 });
    await page.mouse.move(b.x, b.y, { steps: 12 });
    await page.waitForTimeout(80);
    await page.mouse.up();
  };
  const clickItem = async (item) => {
    const p = await pos(item);
    await page.mouse.click(p.x, p.y);
  };
  /** Puts on the protective equipment this experiment asks for, then enters the lab. */
  const enter = async () => {
    await page.waitForSelector('.sheet.intro');
    const names = await page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.exp.ppe || ['goggles', 'coat']);
    const labels = { goggles: 'goggles', coat: 'coat', gloves: 'gloves', 'tie-hair': 'hair', 'fume-hood': 'fume' };
    for (const n of names) await page.locator('.ppe-item', { hasText: new RegExp(labels[n] || n, 'i') }).first().click();
    await page.click('text=Enter the lab');
    await page.waitForSelector('.sheet.intro', { state: 'detached' });
    // first visit: the "how the bench works" card
    const coach = page.locator('.coach:not([hidden])');
    const shown = (await coach.count()) === 1;
    if (shown) await coach.locator('button').click();
    return shown;
  };
  return { ...hand, state, pos, zoomed, settle, dragChip, dragItem, clickItem, enter };
}

async function open(id, viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  // these checks are about the step flow; the hands-on operations have their own test (scripts/skills.mjs)
  await page.addInitScript(() => localStorage.getItem('chemlab:v1') || localStorage.setItem('chemlab:v1', JSON.stringify({ handsOn: false })));
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${base}/#${id}`);
  return { page, errors, ...(await helpers(page)) };
}

/* 1. Titration: shelf drag, wrong move, click-to-arm, hint, question, burette, calculation. */
part('titration', async (check) => {
  const t = await open('acid-base-titration');
  const { page } = t;
  await page.waitForSelector('.sheet.intro');
  await page.click('text=Enter the lab');
  check('PPE gate blocks entry without goggles', await page.locator('.sheet.intro').count() === 1 && /goggles|coat|protect|wear/i.test((await page.textContent('.ppe-msg')) || ''));
  check('first visit shows the bench guide', await t.enter());

  await t.dragChip('hcl', 'burette');
  await page.waitForTimeout(400);
  let s = await t.state();
  check('wrong chemical is refused and costs marks', s.index === 0 && s.score === 95, `score ${s.score}`);

  await t.dragChip('naoh', 'burette');
  await t.settle(1);
  check('dragging a bottle from the shelf fills the burette', (await t.state()).index === 1);

  // a measured volume does not come out of the stock bottle: the pipette on the rack takes it
  const hand = () => page.evaluate(() => (document.querySelector('.inhand')?.hasAttribute('hidden') ? '' : document.querySelector('.inhand strong')?.textContent));
  const said = () => page.evaluate(() => document.querySelector('.toast')?.textContent || '');
  const guide = () => page.evaluate(() => [...document.querySelectorAll('.guide span')].map((x) => `${x.className || 'todo'} ${x.textContent}`).join(' / '));
  check('the bench says what to take, from where, into what', /on 1Take the pipette \/ todo 2Click the Hydrochloric acid bottle \/ todo 3Click the conical flask/i.test(await guide()), await guide());
  await page.click('[data-chip="hcl"]');
  await t.clickItem('flask');
  await page.waitForTimeout(250);
  s = await t.state();
  check('tipping the stock bottle into the flask is refused, at no cost', s.index === 1 && s.score === 95 && /pipette/i.test(await said()), await said());
  await page.keyboard.press('Escape');
  await page.click('[data-chip="pipette"]');
  check('the pipette is on the rack and comes to hand', (await hand()) === 'Pipette');
  await page.click('[data-chip="hcl"]');
  check('clicking the bottle fills it', (await hand()) === 'Pipette · Hydrochloric acid' && /on 3Click/.test(await guide()), `${await hand()} | ${await guide()}`);
  await t.still();
  check('with the full pipette in the hand, the view closes in on where it goes', (await t.zoomed()) > 1.4, `${(await t.zoomed()).toFixed(1)} times larger`);
  await page.click('[data-chip="naoh"]');
  check('a full pipette is not dipped into another bottle', /contaminate/.test(await said()) && (await hand()) === 'Pipette · Hydrochloric acid', await said());
  await t.clickItem('flask');
  await t.settle(2);
  check('take the tool, fill it at the bottle, deliver it to the vessel', (await t.state()).index === 2);

  // by dragging: the dropper onto the bottle, then onto the flask
  {
    const a = await page.locator('[data-chip="dropper"]').boundingBox();
    const b = await page.locator('[data-chip="phph"]').boundingBox();
    await page.mouse.move(a.x + 24, a.y + 18);
    await page.mouse.down();
    await page.mouse.move(a.x + 60, a.y - 40, { steps: 4 });
    await page.mouse.move(b.x + b.width / 2, b.y + 30, { steps: 10 });
    await page.mouse.up();
    check('dragging the dropper onto a bottle fills it', (await hand()) === 'Dropper · Phenolphthalein', String(await hand()));
  }
  await t.dragChip('dropper', 'flask');
  await t.settle(3);
  const cost = Number(((await page.textContent('.btn.hint em')) || '').replace(/[^0-9]/g, ''));
  await page.click('.btn.hint');
  await page.waitForTimeout(150);
  s = await t.state();
  let want = 95 - cost;
  check('hint appears and costs what the button says', cost > 0 && s.score === want && (await page.locator('.hint-text').count()) === 1, `score ${s.score}`);

  const right = await page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.step.action.answer);
  await page.click(`.btn.option >> nth=${right === 0 ? 1 : 0}`);
  await page.waitForTimeout(200);
  await page.click(`.btn.option >> nth=${right}`);
  await t.settle(4);
  s = await t.state();
  want -= 5;
  check('multiple choice: wrong then right', s.index === 4 && s.score === want, `score ${s.score}`);

  const sess = () => page.evaluate(() => { const x = /** @type {any} */ (window).chemlab.screen.runner.session; return { v: x.v, veq: x.veq }; });
  await t.hold('tap', () => { const x = /** @type {any} */ (window).chemlab.screen.runner.session; return x.v > x.veq - 4; }, { away: 130 });
  for (let i = 0; i < 200; i++) {
    const { v, veq } = await sess();
    if (v >= veq) break;
    if (veq - v > 0.6) await t.hold('tap', () => { const x = /** @type {any} */ (window).chemlab.screen.runner.session; return x.v > x.veq - 0.5; });
    else await t.tap('tap');
  }
  if (shots) await page.screenshot({ path: `${out}/titration-endpoint.png` });
  const { v, veq } = await sess();
  await t.pad('end');
  await t.settle(5);
  s = await t.state();
  check('burette: hold to run, finish dropwise, endpoint accepted', s.index === 5 && s.score === want, `delivered ${v.toFixed(2)} mL, equivalence ${veq.toFixed(2)} mL`);

  const answer = await page.evaluate(() => { const r = /** @type {any} */ (window).chemlab.screen.runner; return r.expected(r.step.action); });
  await page.fill('#answer-input', String(answer.toFixed(4)));
  await page.click('text=Check');
  await page.waitForSelector('.sheet.results', { timeout: 12000 });
  s = await t.state();
  check('calculation accepted and results shown', s.done && s.score === want, `final score ${s.score}`);
  if (shots) await page.screenshot({ path: `${out}/titration-results.png` });
  check('no console errors (titration)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 2. Moving apparatus on the bench: drag an item, click an instrument, use a tool. */
part('hydrate', async (check) => {
  const t = await open('water-of-crystallisation');
  const { page } = t;
  await t.enter();
  await t.dragItem('crucible', 'tripod');
  await page.waitForTimeout(400);
  let s = await t.state();
  check('dragging apparatus to the wrong place is refused', s.index === 0 && s.score < 100, `score ${s.score}`);
  const before = s.score;
  await t.dragItem('crucible', 'balance');
  await t.settle(1);
  check('dragging the crucible onto the balance', (await t.state()).index === 1);
  await t.clickItem('balance');
  await t.settle(2);
  check('clicking the balance records a mass', (await t.state()).index === 2);
  await page.click('[data-chip="spatula"]');
  await page.click('[data-chip="hydrate"]');
  await t.clickItem('crucible');
  await t.settle(3);
  await t.clickItem('balance');
  await t.settle(4);
  await t.dragItem('crucible', 'tripod');
  await t.settle(5);
  await page.click('[data-chip="lighter"]');
  await t.clickItem('burner');
  await t.settle(6);
  s = await t.state();
  check('place on the tripod and light the burner with a tool', s.index === 6 && s.score === before, `score ${s.score}`);
  if (shots) { await page.waitForTimeout(1200); await page.screenshot({ path: `${out}/hydrate-heating.png` }); }
  check('no console errors (hydrate)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 3. Touch-sized layout: the same gestures on a phone-sized viewport. */
part('small window', async (check) => {
  const t = await open('acid-base-titration', { width: 844, height: 390 });
  const { page } = t;
  await t.enter();
  await page.click('[data-chip="naoh"]');
  await page.locator('canvas.bench').scrollIntoViewIfNeeded();
  await t.clickItem('burette');
  await t.settle(1);
  check('phone layout: tap a chemical, tap the burette', (await t.state()).index === 1);
  check('phone layout: the current step is shown above the bench', await page.locator('.now').isVisible());
  check('no console errors (phone)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 3a. The camera: it closes in on where the work is, and shows the whole bench when asked. */
part('camera', async (check) => {
  const t = await open('exothermic-endothermic');
  const { page } = t;
  await t.enter();
  check('the lab opens on the whole bench', Math.abs((await t.zoomed()) - 1) < 0.02);
  await page.click('[data-chip="cylinder"]');
  await page.click('[data-chip="hcl"]');
  await t.still();
  const close = await t.zoomed();
  check('with the right chemical in the hand, the view closes in on where it goes', close > 1.4, `${close.toFixed(1)} times larger`);
  await page.keyboard.press('Escape');
  await t.still();
  check('putting it back shows the whole bench again', Math.abs((await t.zoomed()) - 1) < 0.02);
  // an empty spot high up above the apparatus
  const c = await page.locator('canvas.bench').boundingBox();
  const spot = { x: c.x + c.width * 0.9, y: c.y + c.height * 0.2 };
  await page.mouse.move(spot.x, spot.y);
  await page.mouse.wheel(0, -500);
  await t.still();
  const wheel = await t.zoomed();
  check('the wheel zooms in', wheel > 1.5, `${wheel.toFixed(1)} times larger`);
  const view = () => page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.view.slice());
  const v0 = await view();
  await page.mouse.down();
  await page.mouse.move(spot.x - 90, spot.y + 40, { steps: 5 });
  await page.mouse.up();
  await t.still();
  const v1 = await view();
  check('dragging the empty bench moves the view', v1[0] > v0[0] + 10 || v1[1] < v0[1] - 10, `${Math.round(v1[0] - v0[0])}, ${Math.round(v1[1] - v0[1])}`);
  await page.mouse.dblclick(spot.x, spot.y);
  await t.still();
  check('a double click on the empty bench shows everything again', Math.abs((await t.zoomed()) - 1) < 0.02, `${(await t.zoomed()).toFixed(2)}`);
  check('no console errors (camera)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 3b. The particles: put away until somebody asks for them. */
part('particles', async (check) => {
  const t = await open('acid-base-titration');
  const { page } = t;
  await t.enter();
  const running = () => page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.micro.running);
  check('no particles beside the bench, and none are moving', (await page.locator('.micro-cv').count()) === 0 && !(await running()));
  await page.evaluate(async () => { const r = /** @type {any} */ (window).chemlab.screen.runner; r.scene.timeScale = 6; await r.autoStep(); await r.autoStep(); r.scene.timeScale = 1; });
  await page.click('.tabs button:has-text("Particles")');
  await page.waitForTimeout(200);
  const names = await page.evaluate(() => [...document.querySelectorAll('.legend .sp')].map((x) => x.textContent));
  check('the Particles tab shows what is in the flask by now', (await page.locator('.micro-cv').isVisible()) && (await running()) && names.length > 0, names.join(', '));
  await page.click('.tabs button:has-text("Data")');
  check('and they stop when the tab is left', !(await running()));
  check('no console errors (particles)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 3c. The shelf and the rack: things to pick up, not a list. */
part('shelves', async (check) => {
  const t = await open('gas-tests');
  const { page } = t;
  await t.enter();
  const shape = () => page.evaluate(() => {
    const row = /** @type {HTMLElement} */ (document.querySelector('.bench-row'));
    const cv = /** @type {HTMLElement} */ (document.querySelector('canvas.bench')).getBoundingClientRect();
    return { strips: row.classList.contains('strips'), chems: document.querySelectorAll('.rail-chem .chip-art svg').length, tools: document.querySelectorAll('.rail-tool .chip-art svg').length, bench: [Math.round(cv.width), Math.round(cv.height)], page: document.documentElement.scrollHeight - innerHeight };
  });
  let s = await shape();
  check('every reagent and tool is drawn as an object beside the bench', s.chems === 4 && s.tools === 9, `${s.chems} reagents, ${s.tools} tools`);
  check('the bench keeps a usable size between them', s.bench[0] >= 560 && s.bench[1] >= 380 && s.page <= 0, `bench ${s.bench.join(' x ')}`);
  const c = await page.locator('[data-chip="lighter"]').boundingBox();
  await page.mouse.click(c.x + c.width / 2, c.y + 24);
  await page.mouse.move(c.x - 200, c.y - 120, { steps: 4 });
  let hand = await page.evaluate(() => ({ shown: !document.querySelector('.inhand')?.hasAttribute('hidden'), name: document.querySelector('.inhand strong')?.textContent, ghost: document.querySelector('.chip.ghost')?.getBoundingClientRect().x }));
  check('a clicked tool is in the hand and travels with the pointer', hand.shown && hand.name === 'Lighter' && Math.abs((hand.ghost || 0) - (c.x - 200 - 24)) < 6, JSON.stringify(hand));
  await page.keyboard.press('Escape');
  hand = await page.evaluate(() => ({ shown: !document.querySelector('.inhand')?.hasAttribute('hidden'), name: '', ghost: document.querySelectorAll('.chip.ghost').length }));
  check('Escape puts it back', !hand.shown && hand.ghost === 0);
  // a wide window puts them at the sides, a tall one along the top and bottom
  await page.setViewportSize({ width: 1900, height: 700 });
  await page.waitForTimeout(300);
  const wide = await shape();
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.waitForTimeout(300);
  const tall = await shape();
  check('the shelf and rack move to where they leave the bench largest', !wide.strips && tall.strips, `wide: ${wide.strips ? 'along' : 'beside'}, tall: ${tall.strips ? 'along' : 'beside'}`);
  check('no console errors (shelf)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 3d. With the keyboard alone: everything on the bench is a button that shows while it has the focus. */
part('keyboard', async (check) => {
  const t = await open('activation-energy');
  const { page } = t;
  await t.enter();
  await page.evaluate(async () => { const r = /** @type {any} */ (window).chemlab.screen.runner; r.scene.timeScale = 6; while (r.step.action.type !== 'set') await r.autoStep(); r.scene.timeScale = 1; });
  const R = () => page.evaluate(() => { const r = /** @type {any} */ (window).chemlab.screen.runner; const c = r.exp.controls[0]; return { v: r.controls[c.id], step: c.step, want: r.step.action.value, index: r.index }; });
  const a = await R();
  await page.locator('.bench-list .grip').first().focus();
  await page.keyboard.press('ArrowUp');
  const b = await R();
  check('the arrow keys turn a knob one step at a time', b.v === a.v + a.step, `${a.v} to ${b.v}`);
  for (let i = 0; i < 80 && (await R()).index === a.index; i++) await page.keyboard.press('ArrowUp');
  await t.settle(a.index + 1);
  check('and setting it that way completes the step', (await t.state()).index === a.index + 1);
  check('no console errors (keyboard)', t.errors.length === 0, t.errors.join(' | '));
  await page.close();
});

/* 4. Catalog: filter, search, open an experiment, go back. */
part('catalog', async (check) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${base}/`);
  await page.waitForSelector('.card');
  const all = await page.locator('.card').count();
  await page.fill('input[type="search"]', 'titration');
  await page.waitForTimeout(250);
  const found = await page.locator('.card').count();
  check('catalog search narrows the list', found > 0 && found < all, `${found} of ${all}`);
  await page.locator('.card').first().click();
  await page.waitForSelector('.sheet.intro');
  check('opening a card shows the pre-lab briefing', true);
  await page.goBack();
  await page.waitForSelector('.card');
  check('back returns to the catalog', true);
  check('no console errors (catalog)', errors.length === 0, errors.join(' | '));
  await page.close();
});

/* 5. Installing: a manifest with icons, an install button, and a copy that opens with no connection. */
part('installing', async (check) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${base}/`);
  await page.waitForFunction(() => /** @type {any} */ (window).chemlab && /** @type {any} */ (window).chemlab.experiments.length > 0);
  const man = await page.evaluate(async () => {
    const l = /** @type {HTMLLinkElement} */ (document.querySelector('link[rel=manifest]'));
    const m = await (await fetch(l.href)).json();
    const icons = await Promise.all(m.icons.map(async (i) => (await fetch(new URL(i.src, l.href))).ok));
    return { name: m.short_name, display: m.display, start: m.start_url, sizes: m.icons.map((i) => i.sizes).join(), maskable: m.icons.some((i) => i.purpose === 'maskable'), icons: icons.every(Boolean), touch: !!document.querySelector('link[rel=apple-touch-icon]') };
  });
  check('the page has an app manifest with icons a launcher can use', man.name === 'ChemLab' && man.display === 'fullscreen' && man.start === './' && /192x192/.test(man.sizes) && /512x512/.test(man.sizes) && man.maskable && man.icons && man.touch, JSON.stringify(man));
  check('no install button until the browser offers to install', await page.locator('.install-btn').isHidden());
  const asked = await page.evaluate(async () => {
    const e = /** @type {any} */ (new Event('beforeinstallprompt', { cancelable: true }));
    let prompted = 0;
    e.prompt = () => { prompted++; };
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
    const b = /** @type {HTMLButtonElement} */ (document.querySelector('.install-btn'));
    const shown = !b.hidden;
    b.click();
    await new Promise((f) => setTimeout(f, 50));
    return { shown, held: e.defaultPrevented, prompted, after: b.hidden };
  });
  check('the install button appears with the offer and opens the browser dialog', asked.shown && asked.held && asked.prompted === 1 && asked.after, JSON.stringify(asked));
  const kept = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 150; i++) {
      const n = (await (await caches.open('chemlab-1')).keys()).length;
      if (n > 100) return n;
      await new Promise((f) => setTimeout(f, 100));
    }
    return (await (await caches.open('chemlab-1')).keys()).length;
  });
  check('every file the app loaded is kept for offline use', kept > 100, `${kept} files`);
  await ctx.setOffline(true);
  await page.goto(`${base}/?lang=zh#acid-base-titration`);
  await page.waitForSelector('.sheet.intro', { timeout: 15000 }).catch(() => {});
  const off = await page.evaluate(() => ({ n: /** @type {any} */ (window).chemlab ? /** @type {any} */ (window).chemlab.experiments.length : 0, intro: !!document.querySelector('.sheet.intro'), lang: document.documentElement.lang }));
  check('with no connection the app still opens, in the language asked for, on an experiment', off.n > 70 && off.intro && /zh/.test(off.lang), JSON.stringify(off));
  check('no console errors (installing)', errors.length === 0, errors.join(' | '));
  await ctx.close();
});

// (not `failed += await …`: that adds to the count as it stood before the parts ran)
const broken = await sideBySide(args.length ? parts.filter((p) => args.some((a) => p.name.includes(a))) : parts);
failed += broken;

await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll interaction checks passed');
process.exit(failed ? 1 : 0);
