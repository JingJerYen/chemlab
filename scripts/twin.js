// Runs in the page (see resume.mjs and skills.mjs). Sets up a second bench from what a run has saved, as an
// app does that was closed and is opened again, and tells what is not as it was left.
import { Runner } from '/src/engine/runner.js';
import { Scene } from '/src/engine/scene.js';

/** Passing effects of the hand or of time: gone a moment later, on either bench. */
const PASSING = /^(blush|stir$|flow$|shake|press)/;

const round = (v) => (typeof v === 'number' ? Number(v.toFixed(6)) : v);
const text = (x) => JSON.stringify(x, (_, v) => round(v)) ?? 'undefined';

/** @param {any} r a runner at the beginning of a step @returns {string[]} what differs */
export function twin(r) {
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;left:-3000px;top:0;width:900px;height:560px';
  document.body.append(cv);
  const sc = new Scene(cv, { interactive: false });
  const t = new Runner(r.exp, sc, null, { mode: r.mode, handsOn: r.handsOn });
  /** @type {string[]} */
  const out = [];
  const same = (what, a, b) => {
    const [x, y] = [text(a), text(b)];
    if (x !== y) out.push(`${what}: ${x.slice(0, 150)} came back as ${y.slice(0, 150)}`);
  };
  try {
    t.start(JSON.parse(JSON.stringify(r.save())));
    sc.settle(3);
    for (const k of ['index', 'score', 'mistakes', 'hintsUsed', 'lastTitre', 'lastStart', 'controls', 'data', 'got', 'values', 'measures', 'runs', 'outcomes', 'technique']) same(k, r[k], t[k]);
    same('notebook', r.log.map((e) => ({ ...e })), t.log.map((e) => ({ ...e })));
    const g = (x) => x && { title: x.title, x: x.xLabel, y: x.yLabel, series: x.series.map((s) => [s.name, s.mode, s.points.length > 1, s.points[s.points.length - 1]]) };
    same('graph', g(r.graph), g(t.graph));
    const s = (x) => x && { kind: x.kind, start: x.startReading, end: x.veq, v: x.v, level: x.level0 && Number(x.level0.toFixed(2)) };
    same('titration or stopwatch', s(r.session), s(t.session));
    r.scene.layout();
    sc.layout();
    for (const a of r.scene.items.values()) {
      const b = sc.item(a.id);
      // what has been cleared away matters no more
      if (a.s.visible < 0.01 && b.s.visible < 0.01) continue;
      same(`${a.id} is on`, a.parent, b.parent);
      if (Math.hypot(a.wx - b.wx, a.wy - b.wy) > 2) out.push(`${a.id} stands at ${Math.round(a.wx)},${Math.round(a.wy)}, came back at ${Math.round(b.wx)},${Math.round(b.wy)}`);
      for (const k of new Set([...Object.keys(a.s), ...Object.keys(b.s)])) {
        if (PASSING.test(k)) continue;
        const [x, y] = [a.s[k], b.s[k]];
        const near = typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) <= 0.02
          : Array.isArray(x) && Array.isArray(y) ? x.every((c, i) => Math.abs(c - y[i]) <= (i === 3 ? 0.03 : 3)) : text(x) === text(y);
        if (!near) out.push(`${a.id}.${k}: ${text(x)} came back as ${text(y)}`);
      }
    }
    same('spots', r.scene.dabs, sc.dabs);
  } finally {
    t.session && t.session.close && t.session.close();
    sc.destroy();
    cv.remove();
  }
  return out;
}
