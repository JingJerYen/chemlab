// An experiment can be left at any step and taken up again later: everything on the bench, in the notebook and
// in the marks has to be as it was. Plays every experiment with hands that are slightly off, and at the start of
// every step sets up a second bench from what was saved and compares the two.
//   node scripts/resume.mjs [id ...] [--jobs 4]
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const j = args.indexOf('--jobs');
const jobs = j < 0 ? 4 : Number(args.splice(j, 2)[1]);

process.env.PORT = '0';
const { server, ready } = await import('./serve.mjs');
const base = `http://localhost:${await ready}`;
const browser = await chromium.launch();

/** In the page: play one experiment on a bench of its own, as fast as the computer can. */
async function play(id) {
  const load = (/** @type {string} */ path) => import(path);
  const { Runner } = await load('/src/engine/runner.js');
  const { Scene } = await load('/src/engine/scene.js');
  const { twin } = await load('/scripts/twin.js');
  const exp = /** @type {any} */ (window).chemlab.experiments.find((e) => e.id === id);
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;left:-3000px;top:0;width:900px;height:560px';
  document.body.append(cv);
  const sc = new Scene(cv, { interactive: false });
  const r = new Runner(exp, sc, null, { handsOn: true });
  // nobody hits a mark exactly: what the hands deliver is a little off, as far as the marks allow
  r.measure = (s) => {
    const m = s.measured;
    if (!m) return;
    const off = { ...m };
    if (m.hi != null) off.value = m.hi + 1;
    else if (m.pipette) Object.assign(off, { h: 0.9, value: m.target * (1 + 0.0008 * 0.9) });
    else if (m.fill) Object.assign(off, { h: -0.9, value: -0.9 });
    else off.value = Number((m.target * (m.time != null ? 0.95 : 1.02)).toFixed(3));
    if (m.time != null) off.time = 12.3;
    Runner.prototype.measure.call(r, { kind: s.kind, a: s.a, perfect: false, measured: off });
  };
  const ch = new MessageChannel();
  const turn = () => new Promise((go) => { ch.port1.onmessage = go; ch.port2.postMessage(0); });
  const until = async (ok) => {
    for (let i = 0; i < 3000 && !ok(); i++) {
      sc.update(0.2);
      await turn();
    }
    return ok();
  };
  /** @type {string[]} */
  const wrong = [];
  let checked = 0;
  r.start();
  while (!r.done) {
    const i = r.index;
    const st = r.step;
    const a = st.action;
    if (i > 0) {
      let t = sc.time;
      await until(() => sc.time > t + 12);
      wrong.push(...twin(r).map((w) => `step ${i + 1}: ${w}`));
      checked++;
    }
    if (i % 3 === 1) {
      r.mistakes++;
      r.penalise(5);
    }
    if (a.type === 'titrate') {
      const s = r.session;
      s.needSwirl = false;
      const goal = s.mode === 'endpoint' ? s.veq + 0.1 : s.target;
      while (s.state === 'running' && s.v < goal - 1e-6) s.deliver(Math.min(0.5, goal - s.v));
      if (s.state === 'running') s.judge();
    } else if (a.type === 'timing') {
      const s = r.session;
      s.start();
      const t = sc.time;
      await until(() => sc.time >= t + s.real * 1.06 || s.state === 'done');
      s.stop();
    } else if (a.type === 'set') {
      const c = exp.controls.find((x) => x.id === a.control);
      const near = a.value + Math.floor((a.tolerance ?? c.step) / c.step) * c.step;
      r.setControl(a.control, near <= c.max ? near : a.value, true);
    } else r.autoStep().catch((e) => wrong.push(`step ${i + 1}: ${e.stack || e}`));
    if (!(await until(() => r.index > i || r.done))) {
      wrong.push(`step ${i + 1} ("${st.title}") did not finish`);
      break;
    }
  }
  sc.destroy();
  cv.remove();
  return { checked, wrong };
}

const pages = await Promise.all(Array.from({ length: jobs }, async () => {
  const p = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => { console.log(`FAIL page error: ${e.stack || e}`); failed++; });
  await p.goto(`${base}/`);
  await p.waitForFunction(() => /** @type {any} */ (window).chemlab);
  return p;
}));
let failed = 0;
let steps = 0;
const queue = args.length ? args : await pages[0].evaluate(() => /** @type {any} */ (window).chemlab.experiments.map((e) => e.id));
const all = queue.length;
await Promise.all(pages.map(async (p) => {
  while (queue.length) {
    const id = queue.shift();
    const r = await p.evaluate(play, id).catch((e) => ({ checked: 0, wrong: [String(e)] }));
    steps += r.checked;
    if (r.wrong.length || !r.checked) failed++;
    if (r.wrong.length) console.log(`FAIL ${id}\n       ${r.wrong.slice(0, 12).join('\n       ')}${r.wrong.length > 12 ? `\n       … ${r.wrong.length - 12} more` : ''}`);
  }
}));
console.log(`\n${all} experiments left and taken up again at ${steps} steps, ${failed} not as they were`);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
