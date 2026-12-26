// @ts-check
// What is taken into the hands: a separating funnel turned upside down, shaken and vented, the tap that runs
// its lower layer off, a flask inverted, a tube shaken, a wash bottle squeezed, a splint or a wire loop brought
// to where it is wanted. As in handson.js, each is a "live" object of the scene: it draws itself, offers its
// `grips` and names the part of the bench it needs in shot. What the hand's movements mean is decided by the
// operation that owns it (handling.js).
import { clamp, cssA, mix, parseColor } from './color.js';
import { glassTube, rr } from './draw-util.js';
import { bung, COLOR_KEYS, levels, makeFx, rAt, STATE0, vesselBack, vesselFront } from './vessels.js';
import { beckon, BENCH, cue, depthOf, drawLoop, drawPaper, drawSplint, ease, meter, mouthOf, PAPERS, stream } from './actors.js';
import { glassRod, pill, rim, sight, stopcock } from './handson.js';
import { portOf, RECEIVER } from './kinds.js';

/** @typedef {import('./actors.js').Grip} Grip */
/** @typedef {{x: number, y: number}} Pt */
/** @typedef {{text: string, frac: number, lo: number, hi: number, over: boolean}} Meter */

/* ------------------------------------------------------------------ liquid in a vessel that is not upright */

/** The inside of a vessel as a polygon, turned by `ang` about the point `mid` above its bottom. @param {any} v @param {Pt} c @returns {number[][]} */
function inside(v, c, ang, mid, k) {
  const p = v.profile;
  const cos = Math.cos(ang) * k;
  const sin = Math.sin(ang) * k;
  const base = v.base ?? 2.5;
  /** @type {number[][]} */
  const out = [];
  const put = (/** @type {number} */ x, /** @type {number} */ h) => {
    const y = mid - Math.max(base, h);
    out.push([c.x + x * cos - y * sin, c.y + x * sin + y * cos]);
  };
  for (let i = p.length - 1; i >= 0; i--) put(-Math.max(0.6, p[i][1] - 1.5), p[i][0]);
  for (let i = 0; i < p.length; i++) put(Math.max(0.6, p[i][1] - 1.5), p[i][0]);
  return out;
}

/** @param {number[][]} q */
function area(q) {
  let a = 0;
  for (let i = 0; i < q.length; i++) {
    const b = q[(i + 1) % q.length];
    a += q[i][0] * b[1] - b[0] * q[i][1];
  }
  return Math.abs(a) / 2;
}

/** The part of a polygon that lies beyond a line: the points deeper than d along (nx, ny). @param {number[][]} q @returns {number[][]} */
function beyond(q, nx, ny, d) {
  /** @type {number[][]} */
  const out = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i];
    const b = q[(i + 1) % q.length];
    const da = a[0] * nx + a[1] * ny - d;
    const db = b[0] * nx + b[1] * ny - d;
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** How deep a surface lies when what is under it fills a given area. @param {number[][]} q */
function depthFor(q, nx, ny, want) {
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of q) {
    const d = p[0] * nx + p[1] * ny;
    lo = Math.min(lo, d);
    hi = Math.max(hi, d);
  }
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2;
    if (area(beyond(q, nx, ny, m)) > want) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** @param {CanvasRenderingContext2D} g @param {number[][]} q */
function trace(g, q) {
  g.beginPath();
  q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
}

/** The line where a surface meets the glass on both sides. @param {CanvasRenderingContext2D} g @param {number[][]} q */
function skin(g, q, nx, ny, d, style) {
  let a = null;
  let b = null;
  for (const p of q) {
    if (Math.abs(p[0] * nx + p[1] * ny - d) > 0.05) continue;
    const u = p[0] * ny - p[1] * nx;
    if (!a || u < a.u) a = { u, p };
    if (!b || u > b.u) b = { u, p };
  }
  if (!a || !b) return;
  g.strokeStyle = style;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(a.p[0], a.p[1]);
  g.lineTo(b.p[0], b.p[1]);
  g.stroke();
}

/**
 * One or two layers of liquid in a vessel held at any angle, shaken up together as far as `m` says.
 * @param {CanvasRenderingContext2D} g
 * @param {any} v the vessel @param {any} s the state of the item (levels and colours)
 * @param {number[][]} q its inside, as it is held
 * @param {number} k its scale
 * @param {number} m 0: settled, 1: one cloudy mixture
 * @param {number} lean how far the surface tilts as it slops about
 * @param {any} cloud colour of the mixture, or null for a clear one
 * @param {number} t @param {number} [streaks] how much of a denser solution is still to be seen winding through it
 */
function contents(g, v, s, q, k, m, lean, cloud, t, streaks = 0) {
  const lv = levels(v, s);
  if (lv.h2 - lv.base < 0.5) return;
  const up = inside(v, { x: 0, y: 0 }, 0, 0, k);
  const a1 = area(beyond(up, 0, 1, -lv.h1 * k));
  const a2 = area(beyond(up, 0, 1, -lv.h2 * k));
  const nx = Math.sin(lean);
  const ny = Math.cos(lean);
  const d2 = depthFor(q, nx, ny, a2);
  const all = beyond(q, nx, ny, d2);
  const two = a2 - a1 > 1;
  const c1 = parseColor(s.color);
  const c2 = parseColor(two ? s.color2 : s.color);
  if (m < 0.98) {
    const d1 = two ? depthFor(q, nx, ny, a1) : d2;
    g.fillStyle = cssA(c1, c1[3] * (1 - m));
    trace(g, two ? beyond(q, nx, ny, d1) : all);
    g.fill();
    if (two) {
      g.fillStyle = cssA(c2, c2[3] * (1 - m));
      trace(g, beyond(all, -nx, -ny, -d1));
      g.fill();
      skin(g, beyond(q, nx, ny, d1), nx, ny, d1, `rgba(255,255,255,${0.5 * (1 - m)})`);
    }
  }
  if (m > 0.02) {
    const c = mix(c1, c2, two ? 0.45 : 0);
    const body = cloud ? mix(c, cloud, 0.5) : c;
    g.fillStyle = cssA(body, (cloud ? Math.max(0.62, c[3]) : c[3]) * m);
    trace(g, all);
    g.fill();
    if (cloud) {
      // droplets of one liquid in the other, carried round
      g.save();
      trace(g, all);
      g.clip();
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const p of all) {
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
      }
      for (let i = 0; i < 54; i++) {
        const u = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const w = (Math.sin(i * 78.233) * 12543.123) % 1;
        const x = x0 + (x1 - x0) * (Math.abs(u) + 0.05 * Math.sin(t * 3 + i));
        const y = y0 + (y1 - y0) * ((Math.abs(w) + t * (0.05 + (i % 5) * 0.02)) % 1);
        g.fillStyle = i % 2 ? cssA(mix(c2, '#ffffff', 0.55), 0.4 * m) : cssA(mix(c1, '#ffffff', 0.35), 0.4 * m);
        g.beginPath();
        g.arc(x, y, 1.2 + (i % 4) * 0.9, 0, 7);
        g.fill();
      }
      g.restore();
    }
  }
  if (streaks > 0.02) {
    g.save();
    trace(g, all);
    g.clip();
    const n = all.length || 1;
    const cx = all.reduce((/** @type {number} */ a, p) => a + p[0], 0) / n;
    const top = Math.min(...all.map((p) => p[1]));
    const low = Math.max(...all.map((p) => p[1]));
    g.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      g.lineWidth = 1 + (i % 3) * 1.6;
      g.strokeStyle = `rgba(255,255,255,${0.3 * streaks * (1 - (i % 3) * 0.28)})`;
      g.beginPath();
      for (let j = 0; j <= 12; j++) {
        const y = low - ((low - top) * j) / 12;
        const x = cx + (i - 3) * 9 + Math.sin(j * 0.9 + i * 1.7 + t * 1.6) * (5 + j * 0.7);
        if (j) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  }
  skin(g, all, nx, ny, d2, 'rgba(255,255,255,0.75)');
}

/* ------------------------------------------------------------------ a stoppered vessel, tipped over and shaken */

/** Bare glass: the liquid is drawn separately, because it does not turn with the glass. */
function empty() {
  /** @type {any} */
  const s = { ...STATE0 };
  for (const key of COLOR_KEYS) s[key] = parseColor(/** @type {any} */ (STATE0)[key]);
  return s;
}

/**
 * A separating funnel or a volumetric flask in the student's hands.
 * @param {any} sc
 * @param {string} id
 */
export function liveHeld(sc, id) {
  const it = sc.item(id);
  const v = it.kind.vessel;
  const k = it.sc;
  const funnel = it.def.kind === 'sepFunnel';
  /** How high its bottom is when it is in its place, and the height at which it is held. */
  const foot = funnel ? 217 : 0;
  const mid = funnel ? 80 : 84;
  const home = { x: it.wx, y: it.wy - (foot + mid) * k };
  /** From where it is held to the far end of its stopper. */
  const end = v.hTop + 8 - mid;
  // clear of its stand, or high enough not to touch the bench upside down
  const place = funnel ? { x: it.wx - 46 * k, y: home.y } : { x: it.wx, y: it.wy + 4 - end * k };
  const bare = empty();
  const fx = makeFx();
  const born = sc.time;
  const cloud = () => (it.s.turbidity > 0.02 && it.s.turbidityColor ? it.s.turbidityColor : null);
  it.worked = 'away';
  /** @type {{x: number, y: number, r: number, a: number, vx: number}[]} */
  const puffs = [];
  let leave = 0;
  const live = {
    /** How far it is turned over (radians), and how far the hand wants it. */
    ang: 0,
    turn: 0,
    /** Where the hand has carried it. */
    hand: { x: 0, y: 0 },
    /** How well mixed it looks, and what makes it cloudy. */
    m: 0,
    /** @type {any} */
    cloud: null,
    /** A denser solution still to be mixed in, 0–1. */
    streaks: 0,
    /** How hard it is being shaken, 0–1. */
    shake: 0,
    /** The tap, 0–1, and whether gas is coming out of it. */
    open: 0,
    gas: 0,
    held: false,
    cue: '',
    tapCue: '',
    /** How far the pressure has pushed the stopper out, 0–1, and when it flew off. */
    creep: 0,
    flown: 0,
    /** @type {Meter | null} */
    meter: null,
    /** @type {Meter | null} */
    gauge: null,
    /** @type {Grip[]} */
    grips: [],
    /** Going back to where it stood. */
    done: false,
    centre() {
      const a = this.done ? 1 - ease(clamp((sc.time - leave) / 0.45)) : ease(clamp((sc.time - born) / 0.4));
      return { x: home.x + (place.x - home.x) * a + this.hand.x, y: home.y + (place.y - home.y) * a + this.hand.y };
    },
    /** A point of the vessel (measured from its bottom, y downwards) on the bench. @param {number} x @param {number} y */
    world(x, y) {
      const c = this.centre();
      const cos = Math.cos(this.ang) * k;
      const sin = Math.sin(this.ang) * k;
      return { x: c.x + x * cos - (y + mid) * sin, y: c.y + x * sin + (y + mid) * cos };
    },
    body() {
      return this.world(0, -mid);
    },
    onBody(/** @type {number} */ x, /** @type {number} */ y) {
      const c = this.body();
      return Math.hypot(x - c.x, y - c.y) < 82 * k;
    },
    tap() {
      return this.world(14, 5);
    },
    region() {
      const up = funnel ? 152 : 112;
      const down = funnel ? 116 : end + 8;
      return { x0: place.x - 190, x1: place.x + 150, top: place.y - up * k, bottom: place.y + down * k };
    },
    /** @param {number} dt */
    update(dt) {
      this.ang += ((this.done ? 0 : this.turn) - this.ang) * Math.min(1, dt * (this.done ? 9 : 13));
      if (this.gas > 0.02 && this.open > 0.3) {
        const p = this.world(0, 47);
        if (Math.random() < dt * 60 * (0.3 + this.gas)) puffs.push({ x: p.x, y: p.y, r: 3, a: 0.6, vx: -20 - Math.random() * 40 });
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i];
        q.y -= 95 * dt;
        q.x += q.vx * dt;
        q.r += 26 * dt;
        q.a -= dt * 0.75;
        if (q.a <= 0) puffs.splice(i, 1);
      }
    },
    end() {
      it.worked = '';
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const c = this.centre();
      const glass = (/** @type {() => void} */ fn) => {
        g.save();
        g.translate(c.x, c.y);
        g.rotate(this.ang);
        g.scale(k, k);
        g.translate(0, mid);
        fn();
        g.restore();
      };
      glass(() => vesselBack(g, v, bare));
      const q = inside(v, c, this.ang, mid, k);
      contents(g, v, it.s, q, k, this.m, Math.sin(t * 12) * 0.3 * this.shake, this.cloud || cloud(), t, this.streaks);
      glass(() => {
        if (funnel) glassTube(g, [[0, 0], [0, 45]], 8, null);
        vesselFront(g, v, bare, fx, t, it.seed);
        if (!this.flown) bung(g, v, this.creep * 6 + (this.creep > 0.45 ? Math.sin(t * 46) * 0.7 : 0));
        if (funnel) stopcock(g, 0, 5, 1, this.open, it.s.color, t, false);
      });
      const u = this.flown ? sc.time - this.flown : 1;
      if (u < 0.8) {
        const p = this.world(0, -v.hTop);
        g.save();
        g.translate(p.x + Math.sin(this.ang) * u * 560, p.y - Math.cos(this.ang) * u * 420 + 380 * u * u);
        g.rotate(this.ang + u * 11);
        g.scale(k, k);
        g.translate(0, v.hTop);
        bung(g, v);
        g.restore();
      }
      for (const p of puffs) {
        const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        gr.addColorStop(0, `rgba(226,240,250,${0.7 * p.a})`);
        gr.addColorStop(1, 'rgba(226,240,250,0)');
        g.fillStyle = gr;
        g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      if (this.done) return;
      const left = place.x - 94 * k;
      if (this.meter) meter(g, sc, left, place.y - 8, this.meter, -1);
      if (this.gauge) meter(g, sc, left, place.y - 8 - sc.labelSize() * 4.3, this.gauge, -1);
      if (this.tapCue) {
        const p = this.tap();
        beckon(g, p.x, p.y, 22, t);
        cue(g, sc, p.x + 30, p.y, this.tapCue, 1);
      } else if (this.cue && !this.held) {
        updown(g, c.x + 62 * k, c.y, t);
        cue(g, sc, c.x + 80 * k, c.y, this.cue, 1);
      }
    },
    /** The pressure throws the stopper out. */
    blow() {
      this.flown = sc.time || 0.001;
      this.creep = 0;
    },
    /** Set it down again. */
    putBack() {
      this.done = true;
      this.hand = { x: 0, y: 0 };
      leave = sc.time;
    },
  };
  return live;
}

/** An arrow that goes up and down, the way the hand should. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y */
function updown(g, x, y, t, side = false) {
  const d = Math.sin(t * 5) * 9;
  g.save();
  g.translate(x, y);
  if (side) g.rotate(Math.PI / 2);
  g.translate(0, d);
  g.strokeStyle = 'rgba(255,143,196,0.95)';
  g.fillStyle = 'rgba(255,143,196,0.95)';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, -13);
  g.lineTo(0, 13);
  g.stroke();
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(0, s * 21);
    g.lineTo(-6, s * 12);
    g.lineTo(6, s * 12);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/**
 * A tube or a flask that is shaken the way up it stands: the bench goes on drawing it, the hand moves it.
 * @param {any} sc
 * @param {string} id
 * @param {{lift: number, side?: boolean}} o  lift: how far it is raised; side: shaken from side to side
 */
export function liveShaken(sc, id, o) {
  const it = sc.item(id);
  const rest = sc.bbox(it).map((/** @type {number} */ n, /** @type {number} */ i) => n - (i % 2 ? it.ay : it.ax));
  const at = { x: 0, y: 0 };
  return {
    hand: { x: 0, y: 0 },
    held: false,
    cue: '',
    /** @type {Meter | null} */
    meter: null,
    /** @type {Grip[]} */
    grips: [],
    body() {
      const b = sc.bbox(it);
      return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 };
    },
    onBody(/** @type {number} */ x, /** @type {number} */ y) {
      const b = sc.bbox(it, 16);
      return x > b[0] && x < b[2] && y > b[1] && y < b[3];
    },
    region() {
      return { x0: rest[0] - 150, x1: rest[2] + 150, top: rest[1] - o.lift - 44, bottom: Math.min(BENCH + 26, rest[3] + 26) };
    },
    /** @param {number} dt */
    update(dt) {
      at.x += (this.hand.x - at.x) * Math.min(1, dt * 26);
      at.y += (this.hand.y - o.lift - at.y) * Math.min(1, dt * 26);
      it.ax = at.x;
      it.ay = at.y;
    },
    end() {
      it.ax = 0;
      it.ay = 0;
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const b = sc.bbox(it);
      if (this.meter) meter(g, sc, rest[0] - 14, (rest[1] + rest[3]) / 2 - o.lift, this.meter, -1);
      if (this.cue && !this.held) {
        const y = (b[1] + b[3]) / 2;
        updown(g, b[2] + 28, y, t, !!o.side);
        cue(g, sc, b[2] + 56, y, this.cue, 1);
      }
    },
  };
}

/* ------------------------------------------------------------------ running off a layer */

/**
 * A stopper that has to come out of a vessel before anything else: pressed, it is lifted out and put aside.
 * @param {any} sc @param {any} it
 */
function plugOf(sc, it) {
  const v = it.kind.vessel;
  const k = it.sc;
  const foot = it.def.kind === 'sepFunnel' ? 217 : 0;
  return {
    /** What it asks for, while it is still in. */
    cue: '',
    out: 0,
    at: () => ({ x: it.wx, y: it.wy - (foot + v.hTop + 2) * k }),
    pull() {
      this.cue = '';
      this.out = 0.001;
    },
    /** @param {number} dt */
    update(dt) {
      if (this.out > 0) this.out = Math.min(1, this.out + dt / 0.55);
    },
    /** @param {CanvasRenderingContext2D} g @param {number} t */
    draw(g, t) {
      if (this.out > 0 && this.out < 1) {
        const p = this.at();
        g.save();
        g.globalAlpha = 1 - this.out;
        g.translate(p.x + this.out * 34, p.y - ease(this.out) * 46);
        g.rotate(this.out * 0.7);
        g.scale(k, k);
        g.translate(0, v.hTop + 2);
        bung(g, v);
        g.restore();
      }
      if (!this.cue) return;
      const p = this.at();
      beckon(g, p.x, p.y, 25, t);
      cue(g, sc, p.x + 34, p.y, this.cue, 1);
    },
  };
}

/** Where the tap of a piece of apparatus is, from the middle of its foot. @type {Record<string, {tap: number, top: number}>} */
const TAPS = {
  sepFunnel: { tap: -212, top: -392 },
  column: { tap: -166, top: -424 },
};

/**
 * The tap of a separating funnel or a column: held open it runs, and it has to be shut in time.
 * @param {any} sc
 * @param {string} id
 */
export function liveDrain(sc, id) {
  const it = sc.item(id);
  const T = TAPS[it.def.kind];
  const k = it.sc;
  const funnel = it.def.kind === 'sepFunnel';
  const tapAt = () => ({ x: it.wx, y: it.wy + T.tap * k });
  it.worked = 'tap';
  return {
    open: 0,
    held: false,
    cue: '',
    plug: plugOf(sc, it),
    /** Height of the boundary (or of the solvent) above the place where it has to stop, in bench units. */
    h: 40,
    ok: false,
    /** @type {{text: string, tone: 'plain' | 'good' | 'bad'} | null} */
    note: null,
    /** @type {Grip[]} */
    grips: [],
    tap() {
      const p = tapAt();
      return { x: p.x + 16 * k, y: p.y };
    },
    region() {
      const p = tapAt();
      if (this.plug.cue) return { x0: p.x - 170, x1: p.x + 170, top: it.wy - 412 * k, bottom: p.y + 58 };
      if (!funnel) return { x0: p.x - 170, x1: p.x + 170, top: it.wy - 426 * k, bottom: it.wy - 60 * k };
      return { x0: p.x - 165, x1: p.x + 165, top: p.y - 84 };
    },
    /** @param {number} dt */
    update(dt) {
      this.plug.update(dt);
    },
    end() {
      it.worked = '';
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const p = tapAt();
      const runs = it.s.level > 0.004 || !funnel ? it.s.color : it.s.color2;
      stopcock(g, p.x, p.y, funnel ? 1 : 0.9, this.open, runs, t, false);
      this.plug.draw(g, t);
      if (this.plug.cue) return;
      const L = funnel ? { x: p.x - 100, y: p.y - 8 } : { x: p.x - 92, y: it.wy - 330 * k };
      const look = funnel ? { x: p.x, y: p.y - 8 } : { x: it.wx, y: it.wy - 349 * k };
      boundaryLens(g, L.x, L.y, 42, { h: this.h, at: look, ok: this.ok, under: funnel ? it.s.color : '#d2b98a', over: funnel ? it.s.color2 : it.s.color, bore: funnel, v: it.kind.vessel });
      if (this.note) pill(g, sc, L.x, L.y + 42 + sc.labelSize() * 1.2, this.note.text, 0, { tone: this.note.tone });
      if (this.cue && !this.held) {
        const h = this.tap();
        beckon(g, h.x, h.y, 24, t);
        cue(g, sc, h.x + 32, h.y, this.cue, 1);
      }
    },
  };
}

/**
 * A magnifying glass over the outlet of a separating funnel, with the boundary coming down to the tap, or over
 * the top of a column, with the solvent coming down to the sand.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} r
 * @param {{h: number, at: Pt, ok: boolean, under: any, over: any, bore: boolean, v?: any}} o
 */
function boundaryLens(g, x, y, r, o) {
  sight(g, x, y, r, o.at);
  const k = r / 17;
  // the line it has to stop at lies a little below the middle
  const y0 = y + r * 0.34;
  const half = (/** @type {number} */ h) => (o.bore ? (h < 0 ? 3.4 : rAt(o.v.profile, h) - 0.6) : 9.5) * k;
  const edge = (/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ side) => {
    for (let i = 0; i <= 14; i++) {
      const h = from + ((to - from) * i) / 14;
      g.lineTo(x + side * half(h), y0 - h * k);
    }
  };
  const fill = (/** @type {number} */ lo, /** @type {number} */ hi, /** @type {any} */ color, /** @type {number} */ min) => {
    if (hi <= lo) return;
    const c = parseColor(color);
    g.fillStyle = cssA(c, Math.max(min, c[3]));
    g.beginPath();
    edge(lo, hi, -1);
    edge(hi, lo, 1);
    g.closePath();
    g.fill();
  };
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = '#0e171e';
  g.fill();
  g.clip();
  const h = clamp(o.h, -14, 30);
  if (o.bore) {
    fill(-14, h, o.under, 0.5);
    fill(Math.max(-14, h), 30, o.over, 0.34);
  } else {
    // sand below the line, solvent above it as far as it stands
    fill(-14, 0, o.under, 1);
    fill(0, Math.max(0, h), o.over, 0.5);
  }
  if (h < 29) {
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = r * 0.035;
    g.beginPath();
    g.moveTo(x - half(h), y0 - h * k - r * 0.03);
    g.quadraticCurveTo(x, y0 - h * k + r * 0.05, x + half(h), y0 - h * k - r * 0.03);
    g.stroke();
  }
  g.strokeStyle = 'rgba(214,236,250,0.9)';
  g.lineWidth = r * 0.055;
  for (const side of [-1, 1]) {
    g.beginPath();
    edge(-14, 30, side);
    g.stroke();
  }
  g.strokeStyle = '#ffd166';
  g.lineWidth = r * 0.045;
  g.beginPath();
  g.moveTo(x - half(0) - r * 0.26, y0);
  g.lineTo(x + half(0) + r * 0.26, y0);
  g.stroke();
  g.restore();
  rim(g, x, y, r, o.ok);
}

/* ------------------------------------------------------------------ a wash bottle */

/**
 * A wash bottle over something that is to be rinsed: squeezed, it squirts where it points.
 * @param {any} sc
 * @param {string} id
 */
export function liveRinse(sc, id) {
  const m = mouthOf(sc, id);
  const it = sc.item(id);
  const b = sc.bbox(it);
  // a plate or a strip has no mouth to rinse into: the jet goes down it from the side
  const plate = !it.kind.mouth;
  const wide = plate ? 0 : clamp(m.w * 0.78, 24, 120);
  const cells = plate ? 4 : Math.round(clamp(wide / 17, 3, 6));
  const soak = plate ? 0 : Math.min(depthOf(m), it.kind.vessel ? it.kind.h * it.sc * 0.8 : 34);
  const born = sc.time;
  const color = 'rgba(176,218,244,0.75)';
  // a strip that stands in a solution is taken out of it first
  const up = plate && it.parent ? (b[3] - b[1]) * 0.8 : 0;
  b[1] -= up;
  b[3] -= up;
  return {
    /** Where the jet points, −1 … 1, and how hard the bottle is being squeezed. */
    x: 0,
    squeeze: 0,
    held: false,
    cue: '',
    /** How wet each part is, 0–1. @type {number[]} */
    wet: new Array(cells).fill(0),
    /** @type {Meter | null} */
    meter: null,
    /** @type {Grip[]} */
    grips: [],
    /** The part the jet falls on. */
    get cell() {
      return Math.round(((clamp(this.x, -1, 1) + 1) / 2) * (cells - 1));
    },
    span: plate ? (b[3] - b[1]) * 0.36 : Math.max(16, wide / 2),
    plate,
    nozzle() {
      const a = 1 - ease(clamp((sc.time - born) / 0.35));
      if (plate) return { x: b[2] + 22 + a * 40, y: (b[1] + b[3]) / 2 + this.x * this.span - a * 20 };
      return { x: m.x + (this.x * wide) / 2 + a * 40, y: m.y - 30 - a * 30 };
    },
    spot() {
      const p = this.nozzle();
      return { x: p.x + 58, y: p.y - 36 };
    },
    onBottle(/** @type {number} */ x, /** @type {number} */ y) {
      const p = this.nozzle();
      return x > p.x - 26 && x < p.x + 112 && y > p.y - 96 && y < p.y + 30;
    },
    /** @param {number} dt */
    update(dt) {
      if (up) it.ay += (-up - it.ay) * Math.min(1, dt * 7);
    },
    end() {
      if (up) it.ay = 0;
    },
    region() {
      if (plate) return { x0: b[0] - 110, x1: b[2] + 170, top: b[1] - 40, bottom: b[3] + 40 };
      return { x0: m.x - Math.max(120, wide / 2 + 70), x1: m.x + Math.max(190, wide / 2 + 140), top: m.y - 142, bottom: Math.min(BENCH + 24, m.y + soak + 62) };
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const p = this.nozzle();
      const on = this.squeeze > 0.05;
      const to = plate ? { x: b[2] - 4, y: p.y + 7 } : { x: p.x - 3, y: m.y + soak };
      if (on) {
        stream(g, p.x, p.y, to.x, to.y, color, 2.4, t);
        g.fillStyle = 'rgba(214,238,252,0.85)';
        for (let i = 0; i < 6; i++) {
          const u = (t * 3.1 + i / 6) % 1;
          const s = i % 2 ? 1 : -1;
          g.beginPath();
          g.arc(to.x + s * u * (9 + i), to.y - Math.sin(u * Math.PI) * (7 + i), 1.5 * (1 - u) + 0.4, 0, 7);
          g.fill();
        }
      }
      // how far round it has been rinsed: one mark for each part
      const n = this.wet.length;
      this.wet.forEach((w, i) => {
        const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
        const cx = plate ? b[0] - 16 : m.x + (u * wide) / 2;
        const cy = plate ? (b[1] + b[3]) / 2 + u * this.span : m.y - 12;
        g.fillStyle = 'rgba(10,18,26,0.75)';
        g.beginPath();
        g.arc(cx, cy, 5.4, 0, 7);
        g.fill();
        g.fillStyle = w >= 1 ? '#4fd08a' : '#7cc4f2';
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, 4.2, -Math.PI / 2, -Math.PI / 2 + clamp(w) * Math.PI * 2);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.7)';
        g.lineWidth = 0.9;
        g.beginPath();
        g.arc(cx, cy, 5.4, 0, 7);
        g.stroke();
      });
      washBottle(g, p.x, p.y, plate ? 0.02 : -0.55, this.squeeze);
      if (this.cue && !this.held) {
        const s = this.spot();
        beckon(g, s.x, s.y, 26, t);
        cue(g, sc, s.x, s.y + 44, this.cue, 0);
      }
      if (this.meter) meter(g, sc, plate ? b[0] - 30 : m.x - wide / 2 - 20, plate ? (b[1] + b[3]) / 2 : m.y - 44, this.meter, -1);
    },
  };
}

/** A wash bottle with the tip of its nozzle at (x, y). @param {CanvasRenderingContext2D} g @param {number} ang @param {number} squeeze 0–1 */
function washBottle(g, x, y, ang, squeeze) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(236,244,250,0.95)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(6, -13, 28, -11);
  g.stroke();
  g.fillStyle = '#d2483e';
  rr(g, 26, -20, 11, 20, 3);
  g.fill();
  // the body gives way under the fingers
  const d = squeeze * 5;
  const body = () => {
    g.beginPath();
    g.moveTo(37, -18);
    g.quadraticCurveTo(48, -30, 56, -29);
    g.quadraticCurveTo(76, -29 + d * 2, 96, -29);
    g.quadraticCurveTo(103, -28, 103, -20);
    g.lineTo(103, 0);
    g.quadraticCurveTo(103, 8, 96, 9);
    g.quadraticCurveTo(76, 9 - d * 2, 56, 9);
    g.quadraticCurveTo(48, 10, 37, -2);
    g.closePath();
  };
  body();
  g.fillStyle = 'rgba(196,222,240,0.5)';
  g.fill();
  g.save();
  g.clip();
  g.rotate(-ang);
  g.fillStyle = 'rgba(120,184,226,0.55)';
  g.fillRect(-40, -36, 240, 140);
  g.restore();
  body();
  g.strokeStyle = 'rgba(236,244,250,0.9)';
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ a splint, a loop, a strip of paper */

/** The place something is wanted: a dashed ring. @param {CanvasRenderingContext2D} g @param {Pt} p @param {number} t */
function target(g, p, t) {
  const u = (t * 1.1) % 1;
  g.save();
  g.lineWidth = 1.8;
  g.strokeStyle = 'rgba(255,143,196,0.95)';
  g.setLineDash([5, 4]);
  g.lineDashOffset = -t * 12;
  g.beginPath();
  g.arc(p.x, p.y, 13, 0, 7);
  g.stroke();
  g.setLineDash([]);
  g.strokeStyle = `rgba(255,143,196,${0.8 - u * 0.8})`;
  g.beginPath();
  g.arc(p.x, p.y, 13 + u * 10, 0, 7);
  g.stroke();
  g.restore();
}

/** Is a tip close enough to where it is wanted? No finer than a fingertip can manage. @param {any} sc @param {Pt} a @param {Pt} b */
const close = (sc, a, b) => Math.hypot(a.x - b.x, a.y - b.y) < Math.max(12, sc.px(13));

/** On something long and thin that runs from a to b, or near enough. @param {any} sc @param {number} x @param {number} y @param {Pt} a @param {Pt} b */
function along(sc, x, y, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1.3);
  return Math.hypot(x - a.x - dx * u, y - a.y - dy * u) < Math.max(18, sc.px(26));
}

/** The height of what is in a vessel: the surface of the liquid, or the top of a little heap. @param {any} it @param {any} m */
function surfaceOf(it, m) {
  const v = it.kind.vessel;
  if (!v) return m.y + depthOf(m);
  const lv = levels(v, it.s);
  return it.wy - Math.max(lv.h2, lv.base + 3) * it.sc;
}

/**
 * A small tool the student brings to where it is wanted and keeps there.
 * @param {any} sc
 * @param {string} id
 * @param {string} tool  'loop', 'splint-lit', 'splint-glow', 'litmus-red', 'litmus-blue'
 */
export function liveReach(sc, id, tool) {
  const it = sc.item(id);
  const m = mouthOf(sc, id);
  const paper = tool in PAPERS;
  const loop = tool === 'loop';
  const flame = loop && it.def.kind === 'burner';
  /** A loop goes down into a dish or a beaker on a slant. */
  const tilt = loop && !flame ? -0.85 : 0;
  const goal = flame ? { x: m.x + 5, y: m.y - 14 } : loop ? { x: m.x, y: surfaceOf(it, m) + 1 } : { x: m.x + (paper ? 0 : 3), y: m.y - 6 };
  /** From the tip to where the fingers are. */
  const hold = loop ? { x: 82, y: -12 } : paper ? { x: 54, y: -62 } : { x: 66, y: -34 };
  const grip = { x: hold.x * Math.cos(tilt) - hold.y * Math.sin(tilt), y: hold.x * Math.sin(tilt) + hold.y * Math.cos(tilt) };
  const start = { x: goal.x + 78, y: goal.y - 52 };
  return {
    tip: { ...start },
    goal,
    held: false,
    plug: plugOf(sc, it),
    /** It is where it is wanted. */
    there: false,
    cue: '',
    /** A glowing splint that has burst into flame. */
    lit: tool === 'splint-lit',
    /** The colour a test paper turns to, one it passes through on the way, and how far it has. */
    to: null,
    /** @type {any} */
    via: null,
    k: 0,
    /** What clings to the loop. @type {any} */
    load: null,
    /** @type {Grip[]} */
    grips: [],
    near() {
      return close(sc, this.tip, goal);
    },
    handle() {
      return { x: this.tip.x + grip.x, y: this.tip.y + grip.y };
    },
    onTool(/** @type {number} */ x, /** @type {number} */ y) {
      return along(sc, x, y, this.tip, this.handle());
    },
    region() {
      const h = Math.min(start.y + grip.y, goal.y - 90);
      return { x0: goal.x - 150, x1: goal.x + 230, top: h - 34, bottom: Math.min(BENCH + 24, goal.y + 92) };
    },
    /** @param {number} dt */
    update(dt) {
      this.plug.update(dt);
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const { x, y } = this.tip;
      if (!this.there && !this.plug.cue) target(g, goal, t);
      if (loop) drawLoop(g, x, y, flame && this.there, tilt, this.load);
      else if (paper) {
        const dry = PAPERS[tool];
        const now = !this.to ? dry : this.via ? (this.k < 0.5 ? mix(dry, this.via, this.k * 2) : mix(this.via, this.to, this.k * 2 - 1)) : mix(dry, this.to, this.k);
        drawPaper(g, x, y, dry, now);
      } else drawSplint(g, x, y, this.lit, t);
      this.plug.draw(g, t);
      if (this.cue && !this.held && !this.plug.cue) {
        const h = this.handle();
        beckon(g, h.x, h.y, 22, t);
        cue(g, sc, h.x + 30, h.y, this.cue, 1);
      }
    },
  };
}

/**
 * A glass rod that carries a drop of a solution to a strip of test paper held next to the vessel.
 * @param {any} sc
 * @param {string} id
 * @param {string} tool  'ph-paper', 'litmus-red', 'litmus-blue'
 */
export function liveSpot(sc, id, tool) {
  const it = sc.item(id);
  const still = it.def.kind === 'distillation';
  const port = still ? portOf(sc, id, 'receiver') : null;
  const m = port ? { x: port.x, y: port.y, w: RECEIVER.v.rTop * 2 * RECEIVER.k * it.sc } : mouthOf(sc, id);
  const surface = still ? it.wy - levels(RECEIVER.v, { ...STATE0, level: it.s.receiverLevel }).h2 * RECEIVER.k * it.sc : surfaceOf(it, m);
  const dip = { x: m.x, y: surface + 5 };
  const strip = { x: m.x - Math.max(50, m.w / 2 + 42), y: m.y - 8 };
  const long = Math.max(150, dip.y - m.y + 96);
  const born = sc.time;
  return {
    tip: { x: m.x + 24, y: m.y - 38 },
    dip,
    strip,
    held: false,
    /** The rod has been in the solution. */
    wet: false,
    cue: '',
    /** @type {any} the colour the paper turns to, and how far it has */
    to: null,
    k: 0,
    /** @type {Grip[]} */
    grips: [],
    near(/** @type {Pt} */ p) {
      return close(sc, this.tip, p);
    },
    top() {
      return { x: this.tip.x + long * 0.17, y: this.tip.y - long };
    },
    handle() {
      return { x: this.tip.x + long * 0.17 * 0.45, y: this.tip.y - long * 0.45 };
    },
    onTool(/** @type {number} */ x, /** @type {number} */ y) {
      return along(sc, x, y, this.tip, this.top());
    },
    region() {
      return { x0: strip.x - 120, x1: m.x + 190, top: m.y - 38 - long * 0.45 - 40, bottom: Math.min(BENCH + 26, Math.max(dip.y + 30, m.y + 56)) };
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const a = ease(clamp((sc.time - born) / 0.3));
      g.save();
      g.globalAlpha = a;
      g.translate(strip.x, strip.y);
      g.scale(-1, 1);
      drawPaper(g, 0, 0, PAPERS[tool], this.to ? mix(PAPERS[tool], this.to, this.k) : PAPERS[tool]);
      g.restore();
      if (this.k === 0) target(g, this.wet ? { x: strip.x + 4, y: strip.y - 8 } : dip, t);
      const p = this.top();
      glassRod(g, this.tip.x, this.tip.y, p.x, p.y);
      if (this.wet && this.k === 0) {
        // the drop it carries
        g.fillStyle = 'rgba(206,232,248,0.92)';
        g.beginPath();
        g.ellipse(this.tip.x, this.tip.y + 2.4, 2.7, 3.8, 0, 0, 7);
        g.fill();
      }
      if (this.cue && !this.held) {
        const h = this.handle();
        beckon(g, h.x, h.y, 22, t);
        cue(g, sc, h.x + 30, h.y, this.cue, 1);
      }
    },
  };
}

/* ------------------------------------------------------------------ the air hole of a burner */

/**
 * The collar at the foot of a Bunsen burner, turned to let air in.
 * @param {any} sc
 * @param {string} id
 */
export function liveCollar(sc, id) {
  const it = sc.item(id);
  const k = it.sc;
  return {
    held: false,
    cue: '',
    /** @type {{text: string, tone: 'plain' | 'good' | 'bad'} | null} */
    note: null,
    /** @type {Grip[]} */
    grips: [],
    at: () => ({ x: it.wx, y: it.wy - 32 * k }),
    region() {
      return { x0: it.wx - 150, x1: it.wx + 190, top: it.wy - 208 * k, bottom: BENCH + 24 };
    },
    /** @param {CanvasRenderingContext2D} g @param {number} t */
    draw(g, t) {
      const p = this.at();
      if (this.note) pill(g, sc, p.x - 44, it.wy - 128 * k, this.note.text, -1, { tone: this.note.tone });
      if (this.cue && !this.held) {
        beckon(g, p.x, p.y, 22, t);
        updown(g, p.x + 48, p.y, t, true);
        cue(g, sc, p.x + 78, p.y, this.cue, 1);
      }
    },
  };
}
