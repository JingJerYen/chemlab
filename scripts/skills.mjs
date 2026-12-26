// The hands-on operations, worked the way a student works them: real presses, drags and circles on the
// apparatus in the picture, with a mouse and with fingers on a phone.
//   node scripts/skills.mjs [part of a name ...] [--jobs 3] [--shots]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { hands, sideBySide } from './hands.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const args = process.argv.slice(2);
const shots = args.includes('--shots') && args.splice(args.indexOf('--shots'), 1).length > 0;
const at = args.indexOf('--jobs');
const jobs = at >= 0 ? Number(args.splice(at, 2)[1]) : 3;
const out = resolve('shots/skills');
if (shots) await mkdir(out, { recursive: true });

process.env.PORT = '0';
const { server, ready } = await import('./serve.mjs');
const base = `http://localhost:${await ready}`;
const browser = await chromium.launch();
let failed = 0;

/**
 * Open an experiment and enter the lab.
 * @param {string} id
 * @param {{phone?: boolean}} [o]
 */
async function open(id, o = {}) {
  const ctx = await browser.newContext(o.phone ? { ...devices['iPhone 13 landscape'] } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // the checks below ask the page about the operation in progress
  await page.addInitScript(() => { /** @type {any} */ (window).skill = () => /** @type {any} */ (window).chemlab.screen.runner.session; });
  await page.goto(`${base}/?lang=en#${id}`);
  await page.waitForSelector('.sheet.intro');
  await page.evaluate(() => { for (const b of document.querySelectorAll('.ppe-item')) /** @type {HTMLElement} */ (b).click(); });
  await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet.intro button.primary')).click());
  await page.waitForSelector('.sheet.intro', { state: 'detached' });
  const coach = page.locator('.coach:not([hidden])');
  if (await coach.count()) await coach.locator('button').click();

  const S = () => page.evaluate(() => {
    const r = /** @type {any} */ (window).chemlab.screen.runner;
    const s = r.session && r.session.skill ? r.session : null;
    return {
      index: r.index, score: r.score, done: r.done, busy: r.busy, mistakes: r.mistakes,
      kind: s ? s.kind : '', v: s ? s.v : 0, m: s ? s.m : 0, n: s ? s.n : 0, h: s ? s.h : 0, p: s ? s.p : 0, temp: s ? s.temp : 0,
      target: s ? s.target : 0, slips: s ? s.slips : 0, fails: s ? s.fails : 0, lower: s ? !!s.lower : false, band: s ? s.band : null,
      tech: r.technique.map((t) => t.grade),
    };
  });
  /** Play on automatically until a hands-on operation of this kind is open and waiting. */
  const until = async (kind) => {
    for (let i = 0; i < 80; i++) {
      const got = await page.evaluate(async (kind) => {
        const r = /** @type {any} */ (window).chemlab.screen.runner;
        if (r.done) return 'done';
        const { gestureFor } = await import('/src/engine/runner.js');
        const g = gestureFor(r.step.action);
        r.scene.timeScale = 6;
        try {
          if (!g) return void (await r.autoStep());
          await r.perform(g);
          const s = r.session && r.session.skill ? r.session : null;
          if (s && s.kind === kind) return 'found';
          if (s) await s.auto();
        } finally {
          r.scene.timeScale = 1;
        }
      }, kind);
      if (got === 'found') return true;
      if (got === 'done') return false;
    }
    return false;
  };
  /** Play on automatically up to the first step with this kind of action. */
  const upTo = (type) => page.evaluate(async (type) => {
    const r = /** @type {any} */ (window).chemlab.screen.runner;
    r.scene.timeScale = 6;
    while (!r.done && r.step.action.type !== type) await r.autoStep();
    r.scene.timeScale = 1;
  }, type);
  const settle = async (index) => {
    await page.waitForFunction((i) => /** @type {any} */ (window).chemlab.screen.runner.index >= i || /** @type {any} */ (window).chemlab.screen.runner.done, index, { timeout: 15000 });
    // an app can be closed at any moment: what the hands have done so far has to come back just as it is
    const odd = await page.evaluate(async () => {
      const r = /** @type {any} */ (window).chemlab.screen.runner;
      if (r.done || r.busy) return [];
      const { twin } = await import(/** @type {string} */ ('/scripts/twin.js'));
      r.scene.settle(12);
      return twin(r);
    });
    errors.push(...odd.map((o) => `left at step ${index + 1} and taken up again, ${o}`));
  };
  const toast = () => page.evaluate(() => document.querySelector('.toast')?.textContent || '');
  /** How much larger the apparatus is drawn than in the view of the whole bench. */
  const zoomed = () => page.evaluate(() => { const sc = /** @type {any} */ (window).chemlab.screen.scene; return (sc.home[2] - sc.home[0]) / (sc.view[2] - sc.view[0]); });
  const shot = async (name) => shots && (await page.screenshot({ path: `${out}/${name}.png` }));
  return { page, ctx, errors, S, until, upTo, settle, toast, zoomed, shot, ...(await hands(page, ctx, !!o.phone)) };
}

/** Defined in the page by `open`; declared here so the page functions below read naturally. */
/** @type {() => any} */
const skill = () => null;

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
const DEVICES = [false, true];
const nameOf = (phone) => (phone ? 'phone' : 'desktop');

/* 1. Titration: fill the burette to the mark, pipette, count drops. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: burette, pipette, drops`, async (check) => {
    const t = await open('acid-base-titration', { phone });
    check(`${tag}: the bulk of the liquid runs in, and the last of it is left to the hand`, (await t.until('meniscus')) && (await t.S()).lower && (await t.S()).h < -10);
    check(`${tag}: there is no panel of buttons: the bottle and the tap are the controls`, (await t.grips()).join() === 'tool,tap' && (await t.page.locator('.dock button, .dock input, .dock canvas').count()) === 0, (await t.grips()).join());
    await t.still();
    const z = await t.zoomed();
    check(`${tag}: the view closes in on the burette`, z > 1.5, `${z.toFixed(1)} times larger`);
    await t.hold('tool', () => skill().h > -4);
    for (let i = 0; i < 40 && (await t.S()).h < -0.3; i++) await t.tap('tool');
    await t.shot(`${tag}-meniscus`);
    let s = await t.S();
    check(`${tag}: the meniscus can be brought onto the mark drop by drop`, Math.abs(s.h) <= 0.6, `h = ${s.h.toFixed(2)} mm`);
    await t.pad('ok');
    await t.settle(1);
    s = await t.S();
    check(`${tag}: an accurate fill is graded spot on and costs nothing`, s.index === 1 && s.tech[0] === 'great' && s.score === 100, `score ${s.score}`);

    // the pipette comes off the rack and is filled at a beaker of the acid set down on the bench: nothing is
    // drawn up out of thin air over the flask
    const pick = (id) => (phone ? t.page.locator(`[data-chip="${id}"]`).tap() : t.page.click(`[data-chip="${id}"]`));
    const stage = () => t.page.evaluate(() => {
      const r = /** @type {any} */ (window).chemlab.screen.runner;
      const sc = r.scene;
      const fl = sc.bbox(sc.item('flask'));
      return { kind: r.session && r.session.kind, stage: r.session && r.session.spec.stage, x: sc.stock ? sc.stock.x : null, flask: [fl[0], fl[2]], drawn: !!r.drawn, index: r.index, hand: document.querySelector('.inhand[hidden]') ? '' : document.querySelector('.inhand strong')?.textContent };
    });
    await pick('pipette');
    await pick('hcl');
    let g = await stage();
    check(`${tag}: the pipette is filled at a beaker of the acid beside the flask`, g.kind === 'meniscus' && g.stage === 'draw' && g.x != null && (g.x > g.flask[1] + 20 || g.x < g.flask[0] - 20), JSON.stringify(g));
    check(`${tag}: the valves of the filler are what is pressed`, (await t.S()).h < -20 && (await t.grips()).join() === 'S,E', (await t.grips()).join());
    await t.hold('S', () => skill().h > 3);
    await t.hold('E', () => skill().h < 1.2);
    for (let i = 0; i < 30 && (await t.S()).h > 0.3; i++) await t.tap('E');
    await t.shot(`${tag}-pipette`);
    await t.pad('ok');
    await t.when(() => !!(/** @type {any} */ (window).chemlab.screen.runner.drawn));
    g = await stage();
    check(`${tag}: on the mark, the full pipette is in the hand and the beaker stays on the bench`, g.index === 1 && g.drawn && /·/.test(g.hand || '') && g.x != null, JSON.stringify(g));
    const p = await t.item('flask');
    if (phone) await t.page.touchscreen.tap(p.x, p.y);
    else await t.page.mouse.click(p.x, p.y);
    await t.settle(2);
    s = await t.S();
    g = await stage();
    check(`${tag}: running it into the flask finishes the step and clears the beaker away`, s.index === 2 && !g.drawn && g.x == null && s.tech[1] === 'great', JSON.stringify(g));

    check(`${tag}: adding the indicator puts the dropper over the flask`, (await t.until('count')) && (await t.grips()).join() === 'squeeze');
    for (let i = 0; i < 3; i++) {
      await t.tap('squeeze');
      await t.page.waitForTimeout(130);
    }
    await t.shot(`${tag}-drops`);
    check(`${tag}: three short taps give three drops`, (await t.S()).n === 3);
    await t.settle(3);
    s = await t.S();
    check(`${tag}: the right number of drops finishes the step by itself`, s.index === 3 && s.tech[2] === 'great' && s.score === 100);
    check(`${tag}: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}

/* 2. Consequences: a squirt of indicator, the filler flooded, the wrong chemical. */
part('spoiled attempts', async (check) => {
  const t = await open('acid-base-titration');
  await t.until('meniscus');
  await t.page.evaluate(() => skill().auto());
  await t.until('meniscus');
  await t.hold('S', () => skill().fails > 0);
  let s = await t.S();
  check('drawing liquid into the pipette filler spoils the attempt', s.index === 1 && s.fails === 1 && s.score === 94 && /filler/.test(await t.toast()), await t.toast());
  check('the pipette is emptied to start again', s.h < -20);
  await t.page.evaluate(() => skill().auto());
  await t.until('count');
  await t.hold('squeeze', () => skill().n >= 9);
  await t.when(() => skill().fails > 0);
  s = await t.S();
  check('holding the teat down squirts a stream and the portion is thrown away', s.index === 2 && s.n === 0 && s.score === 88 && /stream/.test(await t.toast()), `score ${s.score}`);
  for (let i = 0; i < 4; i++) {
    await t.tap('squeeze');
    await t.page.waitForTimeout(130);
  }
  await t.settle(3);
  s = await t.S();
  check('one drop too many is accepted but marked down', s.index === 3 && s.score === 86 && s.tech[s.tech.length - 1] === 'ok', `score ${s.score}`);

  // the flask now holds acid and indicator: pour the alkali straight in from the shelf
  const flask = () => t.page.evaluate(() => { const f = /** @type {any} */ (window).chemlab.screen.scene.item('flask').s; return { c: f.color.slice(), t: f.turbidity }; });
  const before = await flask();
  await t.page.evaluate(() => { /** @type {any} */ (window).chemlab.screen.runner.perform({ type: 'add', reagent: 'naoh', to: 'flask' }); });
  await t.page.waitForTimeout(900);
  const mid = await flask();
  s = await t.S();
  check('the wrong chemical really goes in and spoils the flask', s.score === 78 && /contaminated/.test(await t.toast()) && (mid.t > 0.1 || Math.abs(mid.c[0] - before.c[0]) > 3), `score ${s.score}: ${await t.toast()}`);
  await t.when(() => !(/** @type {any} */ (window).chemlab.screen.runner.busy));
  const after = await flask();
  check('the spoiled contents are replaced with a fresh portion', after.t < 0.02 && Math.abs(after.c[0] - before.c[0]) < 1 && (await t.S()).index === 3);
  await t.ctx.close();
});

/* 3. Pouring what is held over the vessel. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: pouring`, async (check) => {
    const t = await open('exothermic-endothermic', { phone });
    check(`${tag}: a measured pour puts the cylinder over the cup`, (await t.until('pour')) && (await t.grips()).join() === 'pour');
    const level0 = await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.item(skill().a.to).s.level);
    await t.hold('pour', () => skill().v >= skill().target * 0.955, { away: 20 });
    await t.shot(`${tag}-pour`);
    let s = await t.S();
    check(`${tag}: letting go stops the pour near the target`, Math.abs(s.v / s.target - 1) <= 0.08, `${s.v.toFixed(1)} of ${s.target} mL`);
    await t.settle(1);
    s = await t.S();
    check(`${tag}: an accurate pour finishes the step by itself`, s.index === 1 && s.tech[0] === 'great' && s.score === 100);
    check(`${tag}: the liquid level rose in the vessel`, (await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.item('cupA').s.level)) > level0 + 0.1);
    check(`${tag}: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}
part('pouring badly', async (check) => {
  const t = await open('exothermic-endothermic');
  await t.until('pour');
  await t.hold('pour', () => skill().slips > 0, { away: 170 });
  let s = await t.S();
  check('tipping right over makes it splash', s.slips === 1 && s.score === 98 && /splash/.test(await t.toast()), await t.toast());
  await t.hold('pour', () => skill().fails > 0 || skill().v > skill().target * 1.5, { away: 40 });
  await t.when(() => skill().fails > 0);
  s = await t.S();
  check('pouring far too much means starting the step again', s.index === 0 && s.fails === 1 && s.v === 0 && /far too much/.test(await t.toast()), `score ${s.score}`);
  // a little short: nothing happens until it is topped up or the student has had enough
  await t.hold('pour', () => skill().v >= skill().target * 0.78);
  await t.page.waitForTimeout(1100);
  s = await t.S();
  check('a short pour waits to be topped up', s.index === 0 && s.v > 0);
  await t.hold('pour', () => skill().v >= skill().target * 1.1);
  await t.settle(1);
  s = await t.S();
  check('a little too much is accepted, with a note in the results', s.index === 1 && s.tech[s.tech.length - 1] === 'ok');
  await t.ctx.close();
});

/* 4. Weighing and spatula measures. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: spatula and balance`, async (check) => {
    const t = await open('exothermic-endothermic', { phone });
    check(`${tag}: a count of measures puts the spatula over the cup`, (await t.until('count')) && !(await t.page.evaluate(() => skill().drops)));
    for (let i = 0; i < 3; i++) {
      await t.tap('squeeze');
      await t.page.waitForTimeout(130);
    }
    const i0 = (await t.S()).index;
    await t.settle(i0 + 1);
    check(`${tag}: three measures complete the step`, (await t.S()).index === i0 + 1);

    check(`${tag}: a mass is weighed out with the spatula itself`, (await t.until('weigh')) && (await t.grips()).join() === 'spatula');
    await t.hold('spatula', () => skill().m > skill().target * 0.86);
    for (let i = 0; i < 60; i++) {
      const s = await t.S();
      if (Math.abs(s.m - s.target) <= s.target * 0.06) break;
      if (s.m < s.target) await t.tap('spatula');
      else await t.pad('less');
    }
    await t.shot(`${tag}-weigh`);
    let s = await t.S();
    check(`${tag}: tapping the spatula brings the mass onto the target`, Math.abs(s.m - s.target) <= s.target * 0.07, `${s.m.toFixed(2)} of ${s.target} g`);
    if (s.kind === 'weigh') await t.pad('ok').catch(() => {});
    await t.settle(s.index + 1);
    const e = await t.S();
    check(`${tag}: recording an accurate mass completes the step`, e.index === s.index + 1 && e.tech[e.tech.length - 1] === 'great');
    check(`${tag}: no errors while weighing`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}

/* 5. The heat, and tipping one vessel into another. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: hotplate and transfer`, async (check) => {
    const t = await open('making-a-soluble-salt', { phone });
    check(`${tag}: switching the hotplate on brings up its dial`, (await t.until('heat')) && (await t.grips()).join() === 'knob-hotplate', (await t.grips()).join());
    const i0 = (await t.S()).index;
    const dial = () => skill().dial;
    await t.turn('knob-hotplate', dial, 1);
    await t.when(() => skill().slips > 0);
    await t.shot(`${tag}-heat`);
    let s = await t.S();
    check(`${tag}: full power overheats and spits`, s.slips === 1 && /too hot/i.test(await t.toast()) && s.index === i0, await t.toast());
    const mid = (s.band[0] + s.band[1]) / 2;
    await t.turn('knob-hotplate', dial, Math.pow(mid / 1.12, 1 / 1.15));
    await t.settle(i0 + 1);
    s = await t.S();
    check(`${tag}: holding the temperature in range completes the step`, s.index === i0 + 1 && s.tech[s.tech.length - 1] === 'ok' && s.score < 100, `score ${s.score}`);

    check(`${tag}: pouring one vessel into another tips the vessel itself`, (await t.until('transfer')) && (await t.grips()).join() === 'pour');
    const i1 = (await t.S()).index;
    await t.hold('pour', () => !skill() || skill().p >= 1);
    await t.settle(i1 + 1);
    s = await t.S();
    check(`${tag}: a steady pour transfers everything`, s.index === i1 + 1 && s.tech[s.tech.length - 1] === 'great');
    check(`${tag}: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}

/* 6. Guided mode, and the results sheet. */
part('guided mode and results', async (check) => {
  let t = await open('acid-base-titration');
  await t.page.click('.icon-btn.hand');
  check('the hand button switches to guided mode', await t.page.evaluate(() => !(/** @type {any} */ (window).chemlab.screen.runner.handsOn)) && (await t.page.getAttribute('.icon-btn.hand', 'aria-pressed')) === 'false');
  await t.page.evaluate(() => { /** @type {any} */ (window).chemlab.screen.runner.perform({ type: 'add', reagent: 'naoh', to: 'burette' }); });
  await t.settle(1);
  const s = await t.S();
  check('in guided mode one action completes the step', s.index === 1 && s.kind === '' && s.tech.length === 0);
  await t.ctx.close();

  t = await open('alkali-metals-and-water');
  await t.until('pour');
  await t.hold('pour', () => skill().slips > 0, { away: 170 });
  await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.autoplay(8));
  await t.page.waitForSelector('.sheet.results', { timeout: 60000 });
  await t.shot('results');
  const text = (await t.page.textContent('.sheet.results')) || '';
  check('the results list how the hands-on operations went', /Your technique/.test(text) && /1 of 2 hands-on operations were spot on/.test(text), text.slice(0, 80));
  check('the alkali metals experiment plays through', (await t.S()).done && t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});

/* 7. Stirring. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: stirring`, async (check) => {
    const t = await open('enthalpy-of-neutralisation', { phone });
    check(`${tag}: a stirring step puts the rod in the hand`, (await t.until('stir')) && (await t.grips()).join() === 'rod');
    const a = await t.S();
    // too gentle to mix anything
    await t.circle('rod', 0.3, () => skill().t > 1.2);
    check(`${tag}: strokes that are too slow mix nothing`, (await t.S()).p < 0.05, `mixed ${Math.round((await t.S()).p * 100)} %`);
    await t.circle('rod', 1.4, () => skill().p > 0.5);
    await t.shot(`${tag}-stir`);
    const mid = await t.page.evaluate(() => ({ stir: /** @type {any} */ (window).chemlab.screen.scene.item('cup').s.stir, x: skill().live.x }));
    check(`${tag}: steady circles stir the liquid and move the rod`, mid.stir > 0.1 && mid.x !== 0, `stir ${mid.stir.toFixed(2)}`);
    await t.circle('rod', 1.4, () => !skill() || skill().p >= 1);
    await t.settle(a.index + 1);
    const s = await t.S();
    check(`${tag}: steady stirring completes the step at full marks`, s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great' && s.score === 100, `grades ${s.tech.join(',')}, score ${s.score}`);
    check(`${tag}: stirring: no console errors`, t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
    await t.ctx.close();
  });
}
part('stirring too hard', async (check) => {
  const t = await open('standard-solution');
  await t.until('stir');
  const a = await t.S();
  await t.circle('rod', 5, () => skill().slips > 0, undefined, 60);
  check('stirring too hard throws liquid out', (await t.S()).slips > 0 && /too hard/.test(await t.toast()), await t.toast());
  await t.circle('rod', 1.4, () => !skill() || skill().p >= 1);
  await t.settle(a.index + 1);
  const got = await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.got.dissolve);
  check('what was thrown out is missing from the solution', got < 1, `kept ${got}`);
  await t.ctx.close();
});

/* 8. The titration: one hand on the tap, the other on the flask. */
const titration = (page) => page.evaluate(() => {
  const r = /** @type {any} */ (window).chemlab.screen.runner;
  const s = r.session;
  return { v: s.v, vm: s.vm, veq: s.veq, unmixed: s.unmixed, state: s.state, score: r.score, same: JSON.stringify(s.look(s.vm).color) === JSON.stringify(s.look(s.v).color) };
});
part('titration: swirling', async (check) => {
  const t = await open('acid-base-titration');
  const { page } = t;
  await t.upTo('titrate');
  const T = () => titration(page);
  await t.still();
  check('the view closes in on the tap and the flask', (await t.zoomed()) > 1.5 && (await t.grips()).join() === 'tap,flask', `${(await t.zoomed()).toFixed(1)} times larger`);
  await t.hold('tap', () => skill().v >= 8, { away: 130 });
  let s = await T();
  check('titrant run in without swirling is not mixed through the flask', s.unmixed && s.vm < s.v * 0.3, `delivered ${s.v.toFixed(1)} mL, mixed ${s.vm.toFixed(1)} mL`);
  await page.keyboard.press('s');
  s = await T();
  check('the S key swirls the flask and mixes it', !s.unmixed && s.vm === s.v);
  // carry on past the endpoint without swirling: the flask goes on showing the colour from before
  await page.waitForTimeout(3400);
  await t.hold('tap', () => skill().v >= skill().veq + 1, { away: 130 });
  s = await T();
  check('past the endpoint an unswirled flask still shows the old colour', s.unmixed && s.vm < s.veq && !s.same, `delivered ${s.v.toFixed(1)} mL of ${s.veq.toFixed(1)}, mixed ${s.vm.toFixed(1)} mL`);
  await t.shot('desktop-unswirled');
  await t.pad('end');
  const said = await t.toast();
  s = await T();
  check('recording an endpoint in an unmixed flask is refused, and the flask is swirled instead', /Swirl before you decide/.test(said) && s.state === 'running' && !s.unmixed && s.score === 100, said.slice(0, 60));
  await t.pad('end');
  s = await T();
  check('once mixed, the overshoot is there to see and is judged', s.state === 'overshot', s.state);
  check('after an overshoot there is nothing to turn, only a decision', (await t.grips()).length === 0 && (await page.locator('.bench-pads [data-pad]').count()) === 2);
  await t.pad('again');
  await t.hold('tap', () => skill().v >= 1);
  const before = await T();
  await t.tap('flask');
  s = await T();
  check('a tap on the flask swirls it', before.unmixed && !s.unmixed);
  const v = s.v;
  await t.tap('tap');
  s = await T();
  check('a short press on the tap lets one drop fall', Math.abs(s.v - v - 0.05) < 1e-6, `${v.toFixed(2)} to ${s.v.toFixed(2)} mL`);
  check('swirling: no console errors', t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
  await t.ctx.close();
});
part('phone: titration with two hands', async (check) => {
  const t = await open('acid-base-titration', { phone: true });
  const { page } = t;
  await t.upTo('titrate');
  // one finger keeps the tap open while another shakes the flask
  const tap = await t.where('tap');
  await t.down(tap, 1);
  await t.move(tap.x + 120, tap.y, 1, 4);
  await t.when(() => skill().v > 1.5);
  await t.shake('flask', 6, 2);
  let s = await titration(page);
  check('phone: shaking the flask with a second finger mixes it while titrant runs', !s.unmixed && s.v > 1.5, `${s.v.toFixed(1)} mL in, ${s.vm.toFixed(1)} mL mixed`);
  const z = await t.zoomed();
  for (let i = 0; i < 20 && (await titration(page)).v < s.veq - 3; i++) {
    await t.shake('flask', 4, 2);
    await page.waitForTimeout(250);
  }
  check('phone: the tap stays open under the first finger, and the picture stays where it is', (await titration(page)).v > s.v + 2 && Math.abs((await t.zoomed()) - z) < 0.05);
  await t.up(1);
  // the last of it: gently, then drop by drop
  await t.hold('tap', () => skill().v > skill().veq - 0.7);
  await t.tap('flask');
  for (let i = 0; i < 60; i++) {
    s = await titration(page);
    if (s.v >= s.veq) break;
    await t.tap('tap');
  }
  await t.tap('flask');
  await t.shot('phone-endpoint');
  await t.pad('end');
  await t.settle(5);
  const e = await t.S();
  check('phone: the endpoint is found drop by drop and recorded at full marks', e.index === 5 && e.score === 100, `score ${e.score}, ${s.v.toFixed(2)} of ${s.veq.toFixed(2)} mL`);
  check('phone: titration: no console errors', t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
  await t.ctx.close();
});

/* 9. Knobs and handles that set a value. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: knob and piston`, async (check) => {
    let t = await open('activation-energy', { phone });
    await t.upTo('set');
    const at = () => { const r = /** @type {any} */ (window).chemlab.screen.runner; const c = r.exp.controls[0]; return (r.controls[c.id] - c.min) / (c.max - c.min); };
    const goal = () => { const r = /** @type {any} */ (window).chemlab.screen.runner; const c = r.exp.controls[0]; const a = r.step.action; return { want: (a.value - c.min) / (c.max - c.min), index: r.index }; };
    let g = await t.page.evaluate(goal);
    check(`${tag}: the bath is set with its own knob, not with a slider`, (await t.grips()).join() === 'knob-bath' && (await t.page.locator('.dock input[type=range]').count()) === 0, (await t.grips()).join());
    await t.turn('knob-bath', at, g.want);
    await t.settle(g.index + 1);
    check(`${tag}: turning it to the temperature completes the step`, (await t.S()).index === g.index + 1 && (await t.S()).score === 100);
    check(`${tag}: knob: no console errors`, t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
    await t.ctx.close();

    t = await open('boyles-law', { phone });
    await t.upTo('set');
    g = await t.page.evaluate(goal);
    check(`${tag}: the piston is moved by its handle`, (await t.grips()).join() === 'slide-piston', (await t.grips()).join());
    await t.turn('slide-piston', at, g.want, { slide: true });
    await t.settle(g.index + 1);
    check(`${tag}: pushing it to the volume completes the step`, (await t.S()).index === g.index + 1 && (await t.S()).score === 100);
    check(`${tag}: piston: no console errors`, t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
    await t.ctx.close();
  });
}

/* 10. The stopwatch and the clock at the corner of the bench. */
part('stopwatch and clock', async (check) => {
  const t = await open('activation-energy', { phone: true });
  await t.upTo('timing');
  const i0 = (await t.S()).index;
  const watch = t.page.locator('.bench-pads .watch');
  check('a timed step puts a stopwatch on the bench', (await watch.count()) === 1 && /Start/.test((await watch.textContent()) || ''));
  await watch.tap();
  await t.page.waitForTimeout(500);
  const run = (await t.page.textContent('#stopwatch')) || '';
  check('it runs when it is pressed', run !== '00:00.0' && /Stop/.test((await watch.textContent()) || ''), run);
  await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.session.autoRun?.());
  await t.settle(i0 + 1);
  check('and the step goes on once the time is taken', (await t.S()).index === i0 + 1);
  await t.ctx.close();

  const w = await open('electrolysis-copper-sulfate', { phone: true });
  await w.upTo('wait');
  const i1 = (await w.S()).index;
  await w.pad('wait');
  await w.settle(i1 + 1);
  check('a wait is started with the clock at the corner of the bench', (await w.S()).index === i1 + 1 && w.errors.length === 0, w.errors.join(' | '));
  await w.ctx.close();
});

/* 11. A separating funnel in the hand: shaken and vented, then the lower layer run off. */
/** The operation just worked is over: its step is done. */
const over = () => !skill();
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: separating funnel`, async (check) => {
    const t = await open('sn1-tert-butyl-chloride', { phone });
    check(`${tag}: a stoppered funnel is taken into the hand, tap within reach`, (await t.until('shake')) && (await t.grips()).join() === 'vent,shake', (await t.grips()).join());
    const a = await t.S();
    await t.still();
    check(`${tag}: the view closes in on the funnel`, (await t.zoomed()) > 1.2, `${(await t.zoomed()).toFixed(1)} times larger`);
    if (phone) {
      // both hands: the tap held open while the funnel is shaken
      await t.down(await t.where('vent'), 2);
      await t.rattle('shake', () => skill().slips > 0);
      await t.up(2);
      check(`${tag}: shaking with the tap open sprays out of the stem`, /tap is open/i.test(await t.toast()), await t.toast());
      await t.when(() => !skill().venting);
    }
    let vents = 0;
    for (let i = 0; i < 12 && (await t.S()).index === a.index && !(await t.page.evaluate(() => !!skill()?.out)); i++) {
      if ((await t.S()).p < 1) await t.rattle('shake', () => !skill() || skill().gas > 0.62 || skill().p >= 1);
      if (i === 1) await t.shot(`${tag}-funnel-shaken`);
      if (await t.page.evaluate(() => !!skill() && !skill().out && skill().gas > 0.08)) {
        await t.hold('vent', () => !skill() || skill().gas < 0.03);
        vents++;
      }
    }
    await t.settle(a.index + 1);
    let s = await t.S();
    check(`${tag}: shaken and vented in good time, the funnel goes back to its ring`, s.index === a.index + 1 && vents >= 2 && s.fails === 0 && s.tech[s.tech.length - 1] === (phone ? 'ok' : 'great'), `vented ${vents} times, grades ${s.tech.join(',')}`);

    check(`${tag}: the stopper is in the way of running a layer off`, (await t.until('drain')) && (await t.grips()).join() === 'stopper', (await t.grips()).join());
    const b = await t.S();
    await t.tap('stopper');
    await t.when(() => /** @type {any} */ (window).chemlab.screen.scene.grips.some((/** @type {any} */ g) => g.id === 'tap'));
    await t.hold('tap', () => skill().p > 0.55, { away: 70 });
    await t.shot(`${tag}-funnel-drain`);
    s = await t.S();
    const left = await t.page.evaluate(() => skill().it.s.level);
    await t.page.waitForTimeout(250);
    check(`${tag}: letting go of the tap stops the flow part of the way down`, s.index === b.index && Math.abs((await t.S()).p - s.p) < 0.05 && left > 0.02, `${Math.round(s.p * 100)} % run off`);
    await t.hold('tap', () => skill().p >= 0.972);
    await t.settle(b.index + 1);
    s = await t.S();
    check(`${tag}: closed at the boundary, the layers are cleanly parted`, s.index === b.index + 1 && s.tech[s.tech.length - 1] === 'great', `grades ${s.tech.join(',')}, score ${s.score}`);
    check(`${tag}: separating funnel: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}
part('a separating funnel handled badly', async (check) => {
  const t = await open('sn1-tert-butyl-chloride');
  await t.until('shake');
  const a = await t.S();
  await t.rattle('shake', () => !!skill().out);
  await t.shot('desktop-funnel-blown');
  await t.when(() => skill().fails > 0);
  let s = await t.S();
  check('a funnel that is never vented blows its stopper out', s.index === a.index && s.score === a.score - 6 && /stopper blows out/.test(await t.toast()), await t.toast());
  check('and is filled again to start over', s.p === 0 && (await t.grips()).join() === 'vent,shake');
  await t.page.evaluate(() => skill().auto());
  await t.until('drain');
  const b = await t.S();
  await t.tap('stopper');
  await t.when(() => /** @type {any} */ (window).chemlab.screen.scene.grips.some((/** @type {any} */ g) => g.id === 'tap'));
  await t.hold('tap', () => skill().fails > 0, { away: 110 });
  s = await t.S();
  check('a tap left open lets the upper layer through: it is poured back and run off again', s.index === b.index && s.p < 0.05 && s.score === b.score - 6 && /Pour it all back/.test(await t.toast()), await t.toast());
  await t.hold('tap', () => skill().p > 0.88, { away: 30 });
  await t.page.waitForTimeout(300);
  await t.pad('ok');
  await t.settle(b.index + 1);
  s = await t.S();
  check('stopping early leaves some of the layer behind: accepted, marked down', s.index === b.index + 1 && s.tech[s.tech.length - 1] === 'ok');
  // the second shaking has to be gentle
  await t.until('shake');
  await t.rattle('shake', () => skill().slips > 0, { hz: 4.5, far: 80 });
  check('a wash that has to be shaken gently is beaten into an emulsion', /emulsion/.test(await t.toast()), await t.toast());
  check('separating funnel, badly: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});
part('a chromatography column', async (check) => {
  const t = await open('column-chromatography-pigments');
  check('the tap of the column is what is held', (await t.until('drain')) && (await t.grips()).join() === 'tap');
  const a = await t.S();
  await t.hold('tap', () => skill().fails > 0, { away: 110 });
  check('a column that runs dry is packed again', (await t.S()).p < 0.05 && /cracks/.test(await t.toast()), await t.toast());
  await t.hold('tap', () => skill().p > 0.7, { away: 60 });
  await t.hold('tap', () => skill().p >= 0.972);
  await t.settle(a.index + 1);
  const s = await t.S();
  check('stopped at the sand', s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great', `grades ${s.tech.join(',')}`);
  check('column: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});

/* 12. Mixing in the hand: a volumetric flask turned over, a tube shaken, a flask swirled, tablets ground. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: inverting a volumetric flask`, async (check) => {
    const t = await open('standard-solution', { phone });
    check(`${tag}: the stoppered flask is taken into the hand`, (await t.until('shake')) && (await t.grips()).join() === 'shake');
    const a = await t.S();
    await t.rattle('shake', () => skill().n >= 3, { hz: 1.1, far: 60 });
    await t.shot(`${tag}-flask-inverted`);
    if (!phone) {
      await t.pad('ok');
      check('three inversions are not enough', (await t.S()).index === a.index && /Only \d/.test(await t.toast()), await t.toast());
    }
    await t.rattle('shake', () => !skill() || !!skill().out, { hz: 1.1, far: 60 });
    await t.settle(a.index + 1);
    const s = await t.S();
    check(`${tag}: ten inversions mix it`, s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great');
    check(`${tag}: inverting: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}
part('grinding, swirling and shaking a tube', async (check) => {
  let t = await open('redox-titration-permanganate');
  check('tablets are ground with the pestle', (await t.until('grind')) && (await t.grips()).join() === 'rod');
  let a = await t.S();
  await t.circle('rod', 1.2, () => skill().p > 0.5);
  await t.shot('desktop-grind');
  await t.circle('rod', 1.2, () => !skill() || skill().p >= 1);
  await t.settle(a.index + 1);
  check('ground to a powder', (await t.S()).index === a.index + 1);

  check('a flask is swirled by its neck', (await t.until('shake')) && (await t.grips()).join() === 'shake');
  a = await t.S();
  await t.rattle('shake', () => skill().slips > 0, { side: true, hz: 4.5, far: 80 });
  check('swirled too hard, it splashes out of the open mouth', /splashes out/.test(await t.toast()), await t.toast());
  await t.rattle('shake', () => !skill() || skill().p >= 1, { side: true, hz: 1.6, far: 26 });
  await t.settle(a.index + 1);
  let s = await t.S();
  check('and then takes a note in the results', s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'ok');
  check('grinding and swirling: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();

  t = await open('saponification-soap');
  check('a tube is shaken in the hand', (await t.until('shake')) && (await t.grips()).join() === 'shake');
  a = await t.S();
  await t.rattle('shake', () => !skill() || skill().p >= 1);
  await t.settle(a.index + 1);
  s = await t.S();
  check('until the soap lathers', s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great');
  check('shaking a tube: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});

part('a reaction that goes as far as it is swirled', async (check) => {
  const t = await open('vanadium-oxidation-states', { phone: true });
  await t.upTo('wait');
  const colour = () => t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.item('flask').s.color.slice(0, 3));
  const start = await colour();
  let a = await t.S();
  const f = await t.item('flask');
  await t.page.touchscreen.tap(f.x, f.y);
  await t.when(() => !!skill());
  check('touching the flask takes it into the hand: no clock to press', (await t.S()).kind === 'shake' && (await t.grips()).join() === 'shake');
  await t.rattle('shake', () => skill().p > 0.5, { side: true, hz: 1.6, far: 26 });
  // (the liquid goes on turning for a moment)
  await t.page.waitForTimeout(1100);
  const half = await colour();
  await t.page.waitForTimeout(500);
  check('the colour stops changing when the hand stops', (await colour()).every((x, i) => Math.abs(x - half[i]) < 3) && (await t.S()).index === a.index, half.map(Math.round).join());
  await t.shot('phone-vanadium');
  await t.rattle('shake', () => !skill() || skill().p >= 1, { side: true, hz: 1.6, far: 26 });
  await t.settle(a.index + 1);
  const end = await colour();
  let s = await t.S();
  check('green goes to blue as far as it has been swirled', s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great' && end[2] > start[2] + 20 && half[2] > start[2] && half[2] < end[2], `${start.map(Math.round)} → ${half.map(Math.round)} → ${end.map(Math.round)}`);
  await t.upTo('wait');
  a = await t.S();
  await t.pad('wait');
  await t.when(() => !!skill());
  await t.rattle('shake', () => skill().slips > 0, { side: true, hz: 4.5, far: 80 });
  check('too hard, and the plug gets wet', /wets the plug/.test(await t.toast()), await t.toast());
  s = await t.S();
  check('swirled: no errors', s.index === a.index && t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});

/* 13. The wash bottle. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: rinsing`, async (check) => {
    const t = await open('separating-sand-and-salt', { phone });
    check(`${tag}: the wash bottle is held over the funnel`, (await t.until('rinse')) && (await t.grips()).join() === 'wash');
    const a = await t.S();
    if (!phone) {
      await t.hold('wash', () => skill().slips > 0);
      check('squirting on and on at one place wastes the solid', /a lot of water/.test(await t.toast()), await t.toast());
    }
    // to and fro over the whole width
    const c = await t.where('wash');
    await t.down(c);
    const wide = await t.page.evaluate(() => skill().live.span / /** @type {any} */ (window).chemlab.screen.scene.px(1));
    for (let i = 0; i < 400 && (await t.page.evaluate(() => !!skill() && skill().p < 0.999)); i++) {
      await t.move(c.x + Math.sin(i / 9) * wide, c.y);
      if (i === 24) await t.shot(`${tag}-rinse`);
      await t.page.waitForTimeout(12);
    }
    await t.up();
    await t.settle(a.index + 1);
    const s = await t.S();
    check(`${tag}: moved about, it rinses every part`, s.index === a.index + 1 && s.tech[s.tech.length - 1] === (phone ? 'great' : 'ok'), `grades ${s.tech.join(',')}`);
    check(`${tag}: rinsing: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}

/* 14. Flames, splints and test paper: brought to the place by hand. */
const toRing = () => ({ from: skill().live.tip, to: skill().live.goal });
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: flame tests`, async (check) => {
    const t = await open('flame-tests', { phone });
    check(`${tag}: the collar of the burner is turned by hand`, (await t.until('collar')) && (await t.grips()).join() === 'collar');
    let a = await t.S();
    const c = await t.where('collar');
    await t.down(c);
    await t.move(c.x + 30, c.y, 1, 6);
    const half = await t.page.evaluate(() => skill().it?.s.air ?? /** @type {any} */ (window).chemlab.screen.scene.item(skill().spec.id).s.air);
    check(`${tag}: half open, the flame is between yellow and blue`, half > 0.1 && half < 0.95, `air ${half.toFixed(2)}`);
    await t.move(c.x + 220, c.y, 1, 8);
    await t.up();
    await t.settle(a.index + 1);
    check(`${tag}: open, it is blue`, await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.item('burner').s.air === 1));

    check(`${tag}: the loop is dipped by hand`, (await t.until('reach')) && (await t.grips()).join() === 'tool');
    a = await t.S();
    await t.carry('tool', toRing);
    await t.when(() => !skill() || skill().fired);
    await t.up();
    await t.settle(a.index + 1);

    // on to the lithium salt in the flame
    await t.page.evaluate(async () => {
      const r = /** @type {any} */ (window).chemlab.screen.runner;
      r.scene.timeScale = 6;
      while (r.index < 5) await r.autoStep();
      r.scene.timeScale = 1;
    });
    await t.until('reach');
    a = await t.S();
    const flame = () => t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.item('burner').s.flameColor[3]);
    await t.carry('tool', toRing);
    await t.when(() => !!skill() && (skill().lum || 0) > 0.9);
    const lit = await flame();
    await t.shot(`${tag}-flame`);
    // out again too soon
    const h = await t.page.evaluate(() => { const L = skill().live; return { from: L.tip, to: { x: L.tip.x + 90, y: L.tip.y - 40 } }; });
    await t.page.evaluate((h) => { /** @type {any} */ (window).__away = h; }, h);
    await t.carry('tool', () => /** @type {any} */ (window).__away);
    await t.when(() => skill().slips > 0);
    check(`${tag}: the flame is coloured only while the loop is in it`, lit > 0.6 && (await flame()) < 0.1 && /Too short/.test(await t.toast()), `${lit.toFixed(2)}, then ${(await flame()).toFixed(2)}`);
    await t.carry('tool', toRing);
    await t.when(() => !skill());
    await t.up();
    await t.settle(a.index + 1);
    let s = await t.S();
    check(`${tag}: held there long enough, the colour counts`, s.index === a.index + 1 && s.score === 100, `score ${s.score}`);
    await t.page.waitForTimeout(1100);
    check(`${tag}: and the flame is blue again`, (await flame()) < 0.06);
    check(`${tag}: flame tests: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}
part('splints and test paper', async (check) => {
  let t = await open('electrolysis-of-water');
  check('a tube of gas has its bung taken out first', (await t.until('reach')) && (await t.grips()).join() === 'stopper', (await t.grips()).join());
  let a = await t.S();
  await t.tap('stopper');
  await t.when(() => /** @type {any} */ (window).chemlab.screen.scene.grips.some((/** @type {any} */ g) => g.id === 'tool'));
  await t.carry('tool', toRing);
  await t.when(() => !skill() || skill().fired);
  await t.shot('desktop-splint');
  await t.when(() => !skill());
  await t.up();
  await t.settle(a.index + 1);
  check('the burning splint at the mouth does the test', (await t.S()).index === a.index + 1);
  check('splints: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();

  t = await open('mohr-chloride-titration');
  check('a solution is brought to the paper on a glass rod', (await t.until('spot')) && (await t.grips()).join() === 'tool');
  a = await t.S();
  await t.carry('tool', () => ({ from: skill().live.tip, to: skill().live.strip }));
  await t.page.waitForTimeout(300);
  check('a dry rod leaves nothing on the paper', !(await t.page.evaluate(() => skill().fired)));
  await t.carry('tool', () => ({ from: skill().live.tip, to: skill().live.dip }));
  await t.when(() => skill().live.wet);
  await t.carry('tool', () => ({ from: skill().live.tip, to: { x: skill().live.strip.x + 4, y: skill().live.strip.y - 8 } }));
  await t.when(() => !skill() || skill().fired);
  await t.shot('desktop-spot');
  await t.up();
  await t.settle(a.index + 1);
  check('a wet one does the test', (await t.S()).index === a.index + 1);
  check('test paper: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});

/* 15. A chromatogram: pencil line, spots from a capillary, the front marked. */
for (const phone of DEVICES) {
  const tag = nameOf(phone);
  part(`${tag}: ruling and spotting`, async (check) => {
    const t = await open('paper-chromatography', { phone });
    const sheet = (id) => t.page.evaluate((id) => { const s = /** @type {any} */ (window).chemlab.screen.scene.item(id).s; return { ruled: s.ruled, marked: s.marked }; }, id);
    check(`${tag}: the sheet starts blank, with the pencil at the ruler`, (await t.until('rule')) && (await t.grips()).join() === 'pencil' && (await sheet('p0')).ruled === 0);
    let a = await t.S();
    const line = async () => {
      const c = await t.where('pencil');
      const w = await t.page.evaluate(() => skill().live.width / /** @type {any} */ (window).chemlab.screen.scene.px(1));
      await t.down(c);
      await t.move(c.x, c.y + 70, 1, 3);
      await t.move(c.x + w * 0.5, c.y + 70, 1, 8);
      await t.page.waitForTimeout(60);
      const half = await t.page.evaluate(() => skill().p);
      await t.shot(`${tag}-ruling`);
      await t.move(c.x + w * 1.2, c.y + 70, 1, 8);
      await t.when(() => !skill());
      await t.up();
      return half;
    };
    const half = await line();
    await t.settle(a.index + 1);
    check(`${tag}: the line follows the pencil along the ruler`, half > 0.25 && half < 0.75 && (await sheet('p1')).ruled === 1, `half way: ${half.toFixed(2)}`);

    // the capillary comes off the rack and is filled at the bottle of dye
    await t.page.evaluate(async () => {
      const r = /** @type {any} */ (window).chemlab.screen.runner;
      while (r.step.action.type !== 'add') await r.autoStep();
    });
    a = await t.S();
    const pick = (id) => (phone ? t.page.locator(`[data-chip="${id}"]`).tap() : t.page.click(`[data-chip="${id}"]`));
    await pick('capillary');
    await pick('red');
    const p = await t.item('p1');
    if (phone) await t.page.touchscreen.tap(p.x, p.y);
    else await t.page.mouse.click(p.x, p.y);
    await t.when(() => !!skill());
    check(`${tag}: a capillary taken from the rack and dipped in the dye spots the paper`, (await t.S()).kind === 'dab' && (await t.grips()).join() === 'capillary', JSON.stringify(await t.S()));
    const touchDown = async (ms) => {
      await t.carry('capillary', toRing);
      await t.when(() => !skill() || skill().on);
      await t.page.waitForTimeout(ms);
      await t.up();
    };
    await touchDown(120);
    await t.shot(`${tag}-spotting`);
    await t.settle(a.index + 1);
    let s = await t.S();
    check(`${tag}: touched for an instant, the spot is small`, s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great', await t.toast());

    await t.until('dab');
    a = await t.S();
    if (!phone) {
      // onto the cross of the sample before
      await t.page.evaluate(() => { const L = skill().live; const it = skill().it || /** @type {any} */ (window).chemlab.screen.scene.item(skill().spec.id); const first = it.props.spots[0]; const k = it.sc; /** @type {any} */ (window).__first = { x: L.goal.x + (first.x - it.props.spots[1].x) * ((it.props.width || 66) / 2 - 9) * k, y: L.goal.y }; });
      await t.carry('capillary', () => ({ from: skill().live.tip, to: /** @type {any} */ (window).__first }));
      await t.when(() => skill().slips > 0);
      check('the wrong cross would mix two samples', /mix there/.test(await t.toast()), await t.toast());
    }
    await touchDown(2200);
    await t.settle(a.index + 1);
    s = await t.S();
    const big = await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.dabs);
    check(`${tag}: left touching, the spot spreads and stays large`, s.tech[s.tech.length - 1] === 'ok' && big.B > 1.25 && big.R < 1.1 && /too large/.test(await t.toast()), JSON.stringify(big));

    check(`${tag}: the solvent front is marked with the pencil too`, await t.until('rule'));
    a = await t.S();
    await line();
    await t.settle(a.index + 1);
    check(`${tag}: ruling and spotting: no errors`, t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
    await t.ctx.close();
  });
}
part('two dabs, drying in between', async (check) => {
  const t = await open('tlc-analgesics');
  await t.page.evaluate(async () => {
    const r = /** @type {any} */ (window).chemlab.screen.runner;
    r.scene.timeScale = 6;
    while (!r.step.action.lane) await r.autoStep();
    r.scene.timeScale = 1;
  });
  await t.page.click('[data-chip="cap-a"]');
  check('a capillary that is filled already is not sent to a bottle first', !/bottle/.test(await t.toast()), await t.toast());
  const plate = await t.item('plate');
  await t.page.mouse.click(plate.x, plate.y);
  await t.when(() => !!skill());
  check('a capillary on a TLC plate', (await t.S()).kind === 'dab' && (await t.grips()).join() === 'capillary');
  const a = await t.S();
  await t.tap('capillary');
  await t.carry('capillary', toRing);
  await t.when(() => skill().on);
  await t.page.waitForTimeout(100);
  await t.up();
  await t.page.waitForTimeout(200);
  let s = await t.S();
  check('one touch is not the end of it', s.index === a.index && s.n === 1, `${s.n} of 2`);
  await t.when(() => skill().live.wet < 0.3);
  await t.carry('capillary', toRing);
  await t.when(() => !skill() || skill().on);
  await t.page.waitForTimeout(100);
  await t.up();
  await t.settle(a.index + 1);
  s = await t.S();
  check('two short touches make a neat spot', s.index === a.index + 1 && s.tech[s.tech.length - 1] === 'great', await t.toast());
  check('a still is heated with its own knob', await (async () => {
    const u = await open('simple-distillation');
    const ok = (await u.until('heat')) && (await u.grips()).join() === 'knob-still';
    const g = (await u.grips()).join();
    await u.page.evaluate(() => skill().auto());
    await u.ctx.close();
    return ok || g;
  })() === true);
  check('dabs: no errors', t.errors.length === 0, t.errors.slice(0, 2).join(' | '));
  await t.ctx.close();
});

/* 16. What was measured carries through. */
const finishOff = async (t) => {
  await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.autoplay(10));
  await t.page.waitForSelector('.sheet.results', { timeout: 120000 });
  return t.page.evaluate(() => {
    const r = /** @type {any} */ (window).chemlab.screen.runner;
    const d = {};
    for (const x of r.data) d[x.label] = x.value;
    return { d, got: r.got, values: r.values, outcomes: r.outcomes, report: /** @type {HTMLElement | null} */ (document.querySelector('.outcome'))?.innerText || '', braces: document.body.innerText.includes('{{') };
  });
};
part('a pipette above its mark', async (check) => {
  // a pipette left a little above its mark carries more acid, so the endpoint really comes later
  const t = await open('acid-base-titration');
  await t.until('meniscus');
  await t.page.evaluate(() => skill().auto());
  await t.until('meniscus');
  await t.hold('S', () => skill().h > 3);
  await t.hold('E', () => skill().h < 1.65);
  while ((await t.S()).h > 1.75) await t.tap('E');
  const { h } = await t.S();
  await t.pad('ok');
  await t.settle(2);
  const s = await t.S();
  check('a pipette left above the mark is accepted with a warning', s.tech[1] === 'ok' && h > 0.6 && h <= 1.8, `h = ${h.toFixed(2)} mm`);
  const r = await finishOff(t);
  const o = r.outcomes[0];
  const p = o && o.parts.find((x) => /pipette/.test(x.label));
  check('the endpoint moves with the volume that was really pipetted', !!o && o.yours > o.ref && !!p && Math.abs(p.d - o.ref * 0.0008 * h) < 0.006, o ? `titre ${o.yours} mL against ${o.ref} mL, pipette +${p ? p.d.toFixed(3) : '?'} mL` : 'no outcome');
  check('the results say what the technique did to the titre', /too large/.test(r.report) && /pipette/.test(r.report));
  check('titration: no console errors', t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
  await t.shot('desktop-outcome-titration');
  await t.ctx.close();
});
part('a standard solution past the mark', async (check) => {
  // the balance shows the mass that was really weighed, and everything after it follows
  const t = await open('standard-solution');
  await t.until('weigh');
  await t.hold('spatula', () => skill().m > skill().target * 0.86);
  await t.pad('ok');
  await t.settle(1);
  const solid = await t.page.evaluate(() => /** @type {any} */ (window).chemlab.screen.runner.got.solid);
  check('weighing a little short is accepted and remembered', solid > 2.2 && solid < 2.65, `${solid} g`);
  // topping up to the mark by hand: one drop too many
  const found = await t.until('meniscus');
  check('making up to the mark is done by hand, and cannot be undone', found && !(await t.S()).lower && (await t.grips()).join() === 'tool');
  await t.hold('tool', () => skill().h > -3);
  for (let i = 0; i < 60 && (await t.S()).h < 0.8; i++) await t.tap('tool');
  const a = await t.S();
  await t.pad('ok');
  await t.settle(a.index + 1);
  const r = await finishOff(t);
  const full = r.d['Mass of bottle + Na2CO3'];
  check('the balance reading follows the mass weighed', Math.abs(full - (12.782 + solid)) < 0.0006, `${full} g for ${solid} g of solid`);
  const conc = (full - 12.826) / 106 / 0.25;
  check('the concentration is worked out from the student\'s own mass', Math.abs(r.d['Concentration of Na2CO3'] - conc) < 0.00006, `${r.d['Concentration of Na2CO3']} mol/dm3`);
  const o = r.outcomes[0];
  check('past the mark: the flask really holds a weaker solution than its label', a.h > 0.6 && !!o && o.ref < o.yours && /above the mark/.test(r.report), `h = ${a.h.toFixed(2)} mm, ${o ? o.yours.toFixed(5) + ' against ' + o.ref.toFixed(5) : ''}`);
  check('no unfilled {{values}} on the page', !r.braces);
  check('standard solution: no console errors', t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
  await t.shot('desktop-outcome-standard');
  await t.ctx.close();
});
for (const phone of DEVICES) {
  // calorimetry: alkali splashed out of the cup never reacts, so the temperature rise is smaller
  const tag = nameOf(phone);
  part(`${tag}: a splash in the calorimeter`, async (check) => {
    const t = await open('enthalpy-of-neutralisation', { phone });
    await t.until('transfer');
    await t.hold('pour', () => skill().slips > 0, { away: 170 });
    const a = await t.S();
    await t.hold('pour', () => !skill() || skill().p >= 1);
    await t.settle(a.index + 1);
    const r = await finishOff(t);
    const o = r.outcomes[0];
    check(`${tag}: a splashed pour gives a lower highest temperature`, r.got.mix < 1 && r.d['Maximum temperature'] < 27.9, `mix ${r.got.mix}, highest ${r.d['Maximum temperature']} °C`);
    check(`${tag}: the enthalpy comes out too small, and the results say why`, !!o && Math.abs(o.yours) < 56 && /too small/.test(r.report) && /splashed/.test(r.report), o ? `${o.yours.toFixed(1)} kJ/mol` : '');
    check(`${tag}: no unfilled {{values}} on the page`, !r.braces);
    check(`${tag}: calorimetry: no console errors`, t.errors.length === 0, t.errors.join(' | ').slice(0, 300));
    await t.shot(`${tag}-outcome-neutralisation`);
    await t.ctx.close();
  });
}

const chosen = args.length ? parts.filter((p) => args.some((a) => p.name.includes(a))) : parts;
// (not `failed += await …`: that adds to the count as it stood before the parts ran)
const broken = await sideBySide(chosen, jobs);
failed += broken;
await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll hands-on checks passed');
process.exit(failed ? 1 : 0);
