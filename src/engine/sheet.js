// @ts-check
// Chromatography by hand: ruling a pencil line along a ruler, and touching a capillary to its cross for just
// long enough. A spot that was left to spread stays large for the rest of the experiment.
import { tr } from '../lang.js';
import { beckon, BENCH, cue, meter } from './actors.js';
import { sfx } from './audio.js';
import { clamp, css, cssA, parseColor } from './color.js';
import { sheetOf } from './kinds.js';
import { Skill } from './skill.js';

/** @typedef {import('./actors.js').Grip} Grip */

/**
 * Which of these a step calls for, if any.
 * @param {import('./runner.js').Runner} runner
 * @param {import('../types').Step} st
 */
export function sheetFor(runner, st) {
  const a = /** @type {any} */ (st.action);
  const id = a.on || a.to;
  const it = id ? runner.scene.item(id) : null;
  if (!it || it.def.kind !== 'paper') return null;
  if (a.lane) return { kind: 'dab', when: 'before', then: 'fire', id, lane: a.lane, dabs: a.dabs || 1 };
  const tool = a.type === 'use' ? (runner.tools.get(a.tool) || { icon: a.tool }).icon : '';
  if (tool === 'pencil') return { kind: 'rule', when: 'before', then: 'fire', id, front: it.s.front > 0.02 };
  return null;
}

/* ------------------------------------------------------------------ a pencil line */

/** @param {CanvasRenderingContext2D} g @param {number} x @param {number} y where the point is */
function drawPencil(g, x, y) {
  g.save();
  g.translate(x, y);
  g.rotate(0.62);
  g.fillStyle = '#3a3f45';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-1.6, -5);
  g.lineTo(1.6, -5);
  g.closePath();
  g.fill();
  g.fillStyle = '#e8c9a0';
  g.beginPath();
  g.moveTo(-1.6, -5);
  g.lineTo(-4, -13);
  g.lineTo(4, -13);
  g.lineTo(1.6, -5);
  g.closePath();
  g.fill();
  const gr = g.createLinearGradient(-4, 0, 4, 0);
  gr.addColorStop(0, '#c98a10');
  gr.addColorStop(0.45, '#ffcf4a');
  gr.addColorStop(1, '#b9790a');
  g.fillStyle = gr;
  g.fillRect(-4, -70, 8, 57);
  g.fillStyle = '#c9ced6';
  g.fillRect(-4, -75, 8, 5);
  g.fillStyle = '#e58a8a';
  g.fillRect(-4, -82, 8, 7);
  g.restore();
}

/**
 * A pencil and a ruler on a sheet: along the baseline, or along the solvent front before it dries away.
 * @param {any} sc
 * @param {string} id
 * @param {boolean} front
 */
function liveRule(sc, id, front) {
  const it = sc.item(id);
  const S = sheetOf(it);
  const k = it.sc;
  const line = front ? S.front : S.base;
  // a sheet that is still in the tank is taken out of it first
  const up = it.parent ? (S.h + 30) * k : 0;
  const y0 = it.wy - it.ay;
  /** Along the line (0–1) and above it, to the bench. */
  const at = (/** @type {number} */ u, /** @type {number} */ h) => ({ x: it.wx + (-S.w / 2 + 3 + (S.w - 6) * u) * k, y: it.wy - (line + h) * k });
  return {
    /** Where the point of the pencil is: along the line, and above it. */
    u: -0.06,
    h: 13,
    held: false,
    cue: '',
    /** @type {Grip[]} */
    grips: [],
    width: (S.w - 6) * k,
    tip() {
      return at(this.u, this.h);
    },
    handle() {
      const p = this.tip();
      return { x: p.x + 27, y: p.y - 38 };
    },
    onPencil(/** @type {number} */ x, /** @type {number} */ y) {
      const p = this.tip();
      const u = clamp(((x - p.x) * 27 + (y - p.y) * -38) / (27 * 27 + 38 * 38), 0, 2);
      return Math.hypot(x - p.x - 27 * u, y - p.y + 38 * u) < Math.max(20, sc.px(30));
    },
    region() {
      const y = y0 - up - line * k;
      return { x0: it.wx - (S.w / 2 + 50) * k, x1: it.wx + (S.w / 2 + 80) * k, top: y - 96, bottom: Math.min(BENCH + 24, y + 44) };
    },
    /** @param {number} dt */
    update(dt) {
      if (up) it.ay += (-up - it.ay) * Math.min(1, dt * 6);
    },
    /** Lower the sheet again: to where the step puts it. */
    end() {
      if (up) it.mv = { x: 0, y: it.ay, t0: sc.time, dur: 0.6 };
    },
    /** @param {CanvasRenderingContext2D} g @param {number} t */
    draw(g, t) {
      const a = at(0, 0);
      const x0 = a.x - 16 * k;
      const wide = (S.w - 6 + 32) * k;
      const y = a.y + 0.9;
      g.fillStyle = 'rgba(255,214,120,0.42)';
      g.fillRect(x0, y, wide, 12 * k);
      g.strokeStyle = 'rgba(90,64,20,0.75)';
      g.lineWidth = 0.7;
      g.strokeRect(x0, y, wide, 12 * k);
      g.beginPath();
      for (let i = 1; i * 4 * k < wide; i++) {
        g.moveTo(x0 + i * 4 * k, y);
        g.lineTo(x0 + i * 4 * k, y + (i % 5 ? 2.6 : 4.6) * k);
      }
      g.stroke();
      const p = this.tip();
      drawPencil(g, p.x, p.y);
      if (this.cue && !this.held) {
        const h = this.handle();
        beckon(g, h.x, h.y, 22, t);
        cue(g, sc, h.x + 30, h.y, this.cue, 1);
      }
    },
  };
}

export class RuleSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.it = sc.item(spec.id);
    this.key = spec.front ? 'marked' : 'ruled';
    this.p = 0;
    /** The point is on the paper, and has been since it met the part already drawn. */
    this.down = false;
    this.hold(liveRule(sc, spec.id, spec.front));
    const L = this.live;
    L.cue = tr('Drag the pencil along the ruler', '按住鉛筆，沿著尺畫');
    let from = { u: 0, h: 0 };
    const move = (/** @type {number} */ u, /** @type {number} */ h) => {
      L.u = clamp(u, -0.12, 1.06);
      // the ruler is in the way below the line
      L.h = Math.max(0, h);
      if (L.h > 4) this.down = false;
      else {
        L.h = 0;
        if (L.u <= this.p + 0.05) this.down = true;
        if (this.down) this.p = Math.max(this.p, clamp(L.u));
      }
    };
    L.grips = [{
      id: 'pencil', name: tr('Draw the line: press the space bar', '畫線：按空白鍵'), at: () => L.handle(), hit: (x, y) => L.onPencil(x, y),
      press: () => {
        L.held = true;
        L.cue = '';
        from = { u: L.u, h: L.h };
      },
      drag: (dx, dy) => {
        const u = sc.px(1);
        move(from.u + (dx * u) / L.width, from.h - (dy * u) / this.it.sc);
      },
      release: () => {
        L.held = false;
      },
      nudge: (by) => move(L.u + by * 0.1, 0),
      key: () => move(Math.max(0, L.u) + 0.2, 0),
    }];
    this.benchTip = tr('Hold the pencil and draw along the ruler from the left end to the right.', '按住鉛筆，從左端沿著尺畫到右端。');
    this.scratch = 0;
  }

  tick() {
    const L = this.live;
    this.it.s[this.key] = this.p;
    if (this.down && L.held && this.p - this.scratch > 0.12) {
      this.scratch = this.p;
      sfx('tick');
    }
    if (!L.held && this.p > 0.02 && this.p < 0.985) L.cue = tr('Carry on from there', '從那裡接著畫');
    if (this.p >= 0.985) this.finish({ grade: 'great', actual: this.targetText, say: '' });
  }

  get targetText() {
    return this.key === 'marked' ? tr('front marked', '標出前緣') : tr('line ruled', '畫好起始線');
  }

  close() {
    this.it.s[this.key] = 1;
    super.close();
  }
}

/* ------------------------------------------------------------------ a spot from a capillary */

/** @param {CanvasRenderingContext2D} g @param {number} x @param {number} y its lower end @param {any} color what is in it */
function drawCapillary(g, x, y, color) {
  g.save();
  g.translate(x, y);
  g.rotate(0.55);
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(226,240,250,0.85)';
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(0, -1);
  g.lineTo(0, -80);
  g.stroke();
  const c = parseColor(color);
  g.strokeStyle = cssA(c, Math.max(0.75, c[3]));
  g.lineWidth = 1.7;
  g.beginPath();
  g.moveTo(0, -0.5);
  g.lineTo(0, -34);
  g.stroke();
  g.restore();
}

/** The diameter in millimetres that is drawn at the usual size of a spot. */
const MM = 2.2;

/**
 * A filled capillary over the crosses of a sheet: the spot grows for as long as they touch.
 * @param {any} sc
 * @param {string} id
 * @param {string} lane the label of the cross it is meant for
 * @param {any} color
 */
function liveDab(sc, id, lane, color) {
  const it = sc.item(id);
  const S = sheetOf(it);
  const k = it.sc;
  const c = parseColor(color);
  /** A dye keeps its colour as it dries; a colourless solution only shows while it is wet. */
  const dye = c[3] > 0.6;
  const crosses = (it.props.spots || []).map((/** @type {any} */ sp) => ({ label: sp.label, x: it.wx + sp.x * (S.w / 2 - 9) * k, y: it.wy - S.base * k }));
  const goal = crosses.find((/** @type {any} */ q) => q.label === lane) || crosses[0];
  const near = () => Math.max(4.5 * k, sc.px(10));
  return {
    tip: { x: goal.x + 26, y: goal.y - 30 },
    goal,
    held: false,
    cue: '',
    /** Diameter of the spot, and how wet it is. */
    mm: 0,
    wet: 0,
    /** @type {any} */
    meter: null,
    /** @type {Grip[]} */
    grips: [],
    /** The cross under the tip. */
    under() {
      return crosses.find((/** @type {any} */ q) => Math.hypot(q.x - this.tip.x, q.y - this.tip.y) < near()) || null;
    },
    handle() {
      return { x: this.tip.x + 27, y: this.tip.y - 44 };
    },
    onTube(/** @type {number} */ x, /** @type {number} */ y) {
      const u = clamp(((x - this.tip.x) * 27 + (y - this.tip.y) * -44) / (27 * 27 + 44 * 44), 0, 1.7);
      return Math.hypot(x - this.tip.x - 27 * u, y - this.tip.y + 44 * u) < Math.max(18, sc.px(30));
    },
    region() {
      return { x0: it.wx - (S.w / 2 + 62) * k, x1: it.wx + (S.w / 2 + 84) * k, top: goal.y - 104, bottom: Math.min(BENCH + 24, it.wy + 26) };
    },
    /** @param {CanvasRenderingContext2D} g @param {number} t */
    draw(g, t) {
      if (this.mm > 0.2 && (dye || this.wet > 0.02)) {
        const r = (4.2 * k * this.mm) / MM;
        g.fillStyle = dye ? css(c, 0.88) : `rgba(96,116,130,${0.5 * this.wet})`;
        g.beginPath();
        g.ellipse(goal.x, goal.y, r, r * 0.86, 0, 0, 7);
        g.fill();
        if (this.wet > 0.02) {
          g.strokeStyle = `rgba(255,255,255,${0.7 * this.wet})`;
          g.lineWidth = 0.9;
          g.stroke();
        }
      }
      const u = (t * 1.1) % 1;
      if (!this.held || !this.under()) {
        g.strokeStyle = `rgba(214,51,132,${0.9 - u * 0.8})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(goal.x, goal.y, (6 + u * 7) * k, 0, 7);
        g.stroke();
      }
      drawCapillary(g, this.tip.x, this.tip.y, dye ? c : 'rgba(150,196,226,0.8)');
      if (this.meter) meter(g, sc, it.wx - (S.w / 2 + 12) * k, goal.y - 26, this.meter, -1);
      if (this.cue && !this.held) {
        const h = this.handle();
        beckon(g, h.x, h.y, 22, t);
        cue(g, sc, h.x + 30, h.y, this.cue, 1);
      }
    },
  };
}

export class DabSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.lane = spec.lane;
    this.dabs = spec.dabs;
    /** Touches so far, seconds of the present one, and the size the spot had before it. */
    this.n = 0;
    this.t = 0;
    this.on = false;
    this.wrong = 0;
    this.out = 0;
    const r = this.a.type === 'add' ? runner.reagents.get(this.a.reagent) : null;
    this.hold(liveDab(sc, spec.id, this.lane, r ? r.color : 'rgba(170,205,228,0.4)'));
    const L = this.live;
    L.cue = tr(`Touch cross ${this.lane} for a moment`, `在 ${this.lane} 的十字上輕點一下`);
    let from = { x: 0, y: 0 };
    L.grips = [{
      id: 'capillary', name: tr('Touch the cross: press the space bar', '點樣：按空白鍵'), at: () => L.handle(), hit: (x, y) => L.onTube(x, y),
      press: () => {
        L.held = true;
        L.cue = '';
        from = { ...L.tip };
      },
      drag: (dx, dy) => {
        const u = sc.px(1);
        L.tip = { x: from.x + dx * u, y: from.y + dy * u };
      },
      release: () => {
        L.held = false;
        this.lift();
      },
      key: () => {
        // touched and lifted again at once
        L.held = true;
        L.cue = '';
        L.tip = { x: L.goal.x, y: L.goal.y };
        this.keyed = 0.35;
      },
    }];
    this.keyed = 0;
    this.benchTip = tr('Bring the end of the capillary to the cross, and let go at once: the spot spreads for as long as they touch. No more than about 2 mm.', '把毛細管的尖端移到十字上，碰到就放開：只要還碰著，斑點就會一直擴大。直徑不要超過約 2 mm。');
    this.showMeter();
  }

  /** The hand lets go: the tip comes off the paper. */
  lift() {
    const L = this.live;
    if (L && L.under()) L.tip = { x: L.goal.x + 12, y: L.goal.y - 16 };
  }

  showMeter() {
    const L = this.live;
    if (!L) return;
    const many = this.dabs > 1 ? ` (${this.n}/${this.dabs})` : '';
    L.meter = { text: `${L.mm.toFixed(1)} mm${many}`, frac: L.mm / 5, lo: 0.2, hi: GOOD_MM / 5, over: L.mm > GOOD_MM };
  }

  tick(dt) {
    const L = this.live;
    if (this.keyed > 0) {
      this.keyed -= dt;
      if (this.keyed <= 0) {
        L.held = false;
        this.lift();
      }
    }
    const under = L.held ? L.under() : null;
    const on = !!under && under.label === this.lane;
    if (on) {
      if (!this.on) {
        // on a spot that has dried it soaks in again from the middle; on a wet one it runs further out
        if (L.wet < 0.35) this.t = 0;
        sfx('drop');
      }
      this.t += dt;
      L.mm = Math.max(L.mm, Math.min(5, 1 + 1.6 * Math.sqrt(this.t)));
      L.wet = 1;
    } else {
      if (this.on) {
        this.n++;
        if (this.n < this.dabs) L.cue = tr('Let it dry, then touch again', '等它乾，再點一次');
      }
      L.wet = Math.max(0, L.wet - dt / 0.9);
    }
    this.on = on;
    this.wrong = under && !on ? this.wrong + dt : 0;
    if (this.wrong > 0.3) {
      this.wrong = -9;
      this.slip(tr(`That is cross ${under.label}: the two samples would mix there. This one goes on ${this.lane}.`, `那是 ${under.label} 的十字，兩種樣品會混在一起。這個要點在 ${this.lane}。`));
    }
    this.showMeter();
    if (this.n >= this.dabs && !on) this.out += dt;
    if (this.out > 0.35) this.judge();
  }

  judge() {
    const mm = this.live.mm;
    const text = `${mm.toFixed(1)} mm`;
    if (mm > GOOD_MM) return void this.finish({ grade: 'ok', actual: text, say: tr(`A spot ${text} across is too large: it will spread into a long smear. Touch the paper for an instant only.`, `斑點直徑 ${text}，太大了：展開後會拖成長長一條。碰到紙面就要馬上移開。`) });
    this.finish({ grade: 'great', actual: text, say: tr(`A neat spot, ${text} across.`, `斑點小而集中，直徑 ${text}。`) });
  }

  get targetText() {
    return tr('a spot of about 2 mm', '約 2 mm 的斑點');
  }

  close() {
    const sc = this.r.scene;
    // it stays as large as it was made, and runs that way
    if (this.live && this.live.mm > 0) sc.dabs[this.lane] = clamp(this.live.mm / MM, 0.75, 1.9);
    super.close();
  }
}

/** The largest spot that still runs cleanly. */
const GOOD_MM = 2.8;
