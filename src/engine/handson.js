// @ts-check
// Apparatus worked by hand on the bench itself: a pipette at its beaker, a burette tap, a stirring rod, a
// gas knob. Each is a "live" object of the scene (see Scene.live): it draws itself, offers the parts that
// can be taken hold of (`grips`) and names the part of the bench that has to be in shot (`region`). What
// taking hold of them does is decided by the operation that owns the object (skills.js, runner.js).
import { clamp, css, cssA, mix, parseColor } from './color.js';
import { fmtText } from './chem.js';
import { FONT, GLASS, metal, MONO, rr } from './draw-util.js';
import { levels } from './vessels.js';
import { beckon, BENCH, clip, cue, depthOf, ease, liveAdd, meter, mouthOf, PIPETTE, pipette, stream } from './actors.js';
import { tr } from '../lang.js';

/** @typedef {import('./actors.js').Grip} Grip */
/** @typedef {{x: number, y: number}} Pt */

/* ------------------------------------------------------------------ drawing helpers */

/**
 * A line of text on a pill, at a size that reads on a phone, kept inside the view.
 * @param {CanvasRenderingContext2D} g @param {any} sc @param {number} x @param {number} y @param {string} text
 * @param {number} [align] -1: ends at x, 0: centred on x, 1: starts at x
 * @param {{tone?: 'plain' | 'good' | 'bad', mono?: boolean, size?: number}} [o]
 */
export function pill(g, sc, x, y, text, align = 0, o = {}) {
  const fs = sc.labelSize() * (o.size || 1.15);
  g.save();
  g.font = `600 ${fs}px ${o.mono ? MONO : FONT}`;
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  const w = g.measureText(text).width + fs * 1.1;
  const h = fs * 1.7;
  const lo = sc.view[0] + w / 2 + 3;
  const cx = clamp(x + (align * w) / 2, lo, Math.max(lo, sc.view[2] - w / 2 - 3));
  rr(g, cx - w / 2, y - h / 2, w, h, h / 2);
  g.fillStyle = o.tone === 'good' ? 'rgba(20,104,68,0.95)' : o.tone === 'bad' ? 'rgba(150,40,30,0.95)' : 'rgba(10,18,26,0.88)';
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.26)';
  g.lineWidth = Math.max(0.5, fs * 0.06);
  g.stroke();
  g.fillStyle = '#f2f6f9';
  g.fillText(text, cx, y + fs * 0.05);
  g.restore();
}

/** What a magnifying glass is looking at: a small ring there, and two lines of sight. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {Pt} at */
export function sight(g, x, y, r, at) {
  const d = Math.hypot(at.x - x, at.y - y) || 1;
  const nx = -(at.y - y) / d;
  const ny = (at.x - x) / d;
  g.save();
  g.strokeStyle = 'rgba(255,255,255,0.42)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(at.x + nx * 7, at.y + ny * 7);
  g.lineTo(x + nx * r, y + ny * r);
  g.moveTo(at.x - nx * 7, at.y - ny * 7);
  g.lineTo(x - nx * r, y - ny * r);
  g.stroke();
  g.beginPath();
  g.arc(at.x, at.y, 7.5, 0, 7);
  g.stroke();
  g.restore();
}

/** The rim and handle of a magnifying glass. @param {CanvasRenderingContext2D} g @param {boolean} ok */
export function rim(g, x, y, r, ok) {
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = '#6b4a2f';
  g.lineWidth = r * 0.15;
  g.beginPath();
  g.moveTo(x - r * 0.76, y + r * 0.76);
  g.lineTo(x - r * 1.12, y + r * 1.12);
  g.stroke();
  g.strokeStyle = ok ? '#4fd08a' : '#d5dde4';
  g.lineWidth = r * 0.09;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
  g.restore();
}

/** The curved surface of a liquid between two glass walls, lowest at height y. @param {CanvasRenderingContext2D} g */
function surface(g, x, w, y, c) {
  g.lineTo(x - w, y - c);
  g.bezierCurveTo(x - w * 0.66, y + c / 3, x + w * 0.66, y + c / 3, x + w, y - c);
}

/**
 * A magnifying glass over a narrow tube: the bottom of the meniscus against the mark.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} r
 * @param {{h: number, color: any, at?: Pt, ok?: boolean}} o  h: height above the mark, in mm
 */
export function meniscusLens(g, x, y, r, o) {
  if (o.at) sight(g, x, y, r, o.at);
  const c = parseColor(o.color);
  const w = r * 0.46;
  const mm = r / 11.5;
  const y1 = y - clamp(o.h, -20, 20) * mm;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = '#0e171e';
  g.fill();
  g.clip();
  g.fillStyle = cssA(c, Math.max(0.55, c[3]));
  g.beginPath();
  g.moveTo(x - w, y + r + 4);
  surface(g, x, w, y1, r * 0.18);
  g.lineTo(x + w, y + r + 4);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = r * 0.035;
  g.beginPath();
  g.moveTo(x - w, y1 - r * 0.18);
  surface(g, x, w, y1, r * 0.18);
  g.stroke();
  g.strokeStyle = 'rgba(214,236,250,0.9)';
  g.lineWidth = r * 0.055;
  g.beginPath();
  g.moveTo(x - w, y - r);
  g.lineTo(x - w, y + r);
  g.moveTo(x + w, y - r);
  g.lineTo(x + w, y + r);
  g.stroke();
  g.strokeStyle = 'rgba(214,236,250,0.32)';
  g.lineWidth = r * 0.02;
  g.beginPath();
  for (let i = -10; i <= 10; i += 2) {
    if (!i) continue;
    g.moveTo(x - w - r * 0.2, y - i * mm);
    g.lineTo(x - w - r * 0.06, y - i * mm);
  }
  g.stroke();
  // the mark runs right round the glass
  g.strokeStyle = '#ffd166';
  g.lineWidth = r * 0.045;
  g.beginPath();
  g.moveTo(x - w - r * 0.3, y);
  g.lineTo(x + w + r * 0.3, y);
  g.stroke();
  g.restore();
  rim(g, x, y, r, !!o.ok);
}

/**
 * A magnifying glass over a burette: the meniscus stays in the middle and the scale moves past it.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x @param {number} y @param {number} r
 * @param {{reading: number, color: any, cap?: number, at?: Pt}} o
 */
export function scaleLens(g, x, y, r, o) {
  if (o.at) sight(g, x, y, r, o.at);
  const c = parseColor(o.color);
  const w = r * 0.4;
  const x0 = x - r * 0.26;
  const per = r * 0.82; // bench units per mL
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = '#0e171e';
  g.fill();
  g.clip();
  g.fillStyle = cssA(c, Math.max(0.4, c[3]));
  g.beginPath();
  g.moveTo(x0 - w, y + r + 4);
  surface(g, x0, w, y, r * 0.14);
  g.lineTo(x0 + w, y + r + 4);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = r * 0.035;
  g.beginPath();
  g.moveTo(x0 - w, y - r * 0.14);
  surface(g, x0, w, y, r * 0.14);
  g.stroke();
  g.strokeStyle = 'rgba(214,236,250,0.9)';
  g.lineWidth = r * 0.05;
  g.beginPath();
  g.moveTo(x0 - w, y - r);
  g.lineTo(x0 - w, y + r);
  g.moveTo(x0 + w, y - r);
  g.lineTo(x0 + w, y + r);
  g.stroke();
  // tenths of a mL, longer at the halves, right across and numbered at the whole ones
  g.fillStyle = '#f2f6f9';
  g.font = `600 ${r * 0.34}px ${MONO}`;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  for (let i = Math.floor((o.reading - 1.4) * 10); i <= Math.ceil((o.reading + 1.4) * 10); i++) {
    if (i < 0 || i > (o.cap || 50) * 10) continue;
    const yy = y + (i / 10 - o.reading) * per;
    const whole = i % 10 === 0;
    g.strokeStyle = whole ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.6)';
    g.lineWidth = r * (whole ? 0.035 : 0.022);
    g.beginPath();
    g.moveTo(x0 + w, yy);
    g.lineTo(x0 + w - (whole ? w * 1.1 : i % 5 === 0 ? w * 0.75 : w * 0.45), yy);
    g.stroke();
    if (whole) g.fillText(String(i / 10), x0 + w + r * 0.12, yy);
  }
  g.restore();
  rim(g, x, y, r, false);
}

/** A round grip, never smaller than a fingertip. @param {any} sc @param {string} id @param {string} name @param {() => Pt} at @param {number} r @param {any} on @returns {Grip} */
export function roundGrip(sc, id, name, at, r, on) {
  return {
    id, name, at,
    hit(x, y) {
      const p = at();
      return Math.hypot(x - p.x, y - p.y) < Math.max(r, sc.px(24));
    },
    ...on,
  };
}

/** How far a knob goes from one end to the other. */
const TURN = Math.PI * 1.5;

/**
 * Turning a knob with a finger: round it, as on a real one, or, from its middle, sideways or up and down.
 * @param {any} sc
 * @param {() => Pt} at @param {() => number} size its radius
 * @param {() => number} get  0–1
 * @param {(f: number) => void} set
 * @param {{done?: () => void, step?: number, press?: () => void}} [o]
 */
export function turner(sc, at, size, get, set, o = {}) {
  let v = 0;
  let v0 = 0;
  let last = 0;
  let round = true;
  const ang = (/** @type {Pt} */ p) => {
    const c = at();
    return Math.atan2(p.x - c.x, c.y - p.y);
  };
  return {
    press(/** @type {Pt} */ p) {
      v = v0 = get();
      const c = at();
      round = !!p && Math.hypot(p.x - c.x, p.y - c.y) > size() * 0.36;
      last = p ? ang(p) : 0;
      o.press && o.press();
    },
    drag(/** @type {number} */ dx, /** @type {number} */ dy, /** @type {Pt} */ p) {
      if (!round) return void set(clamp(v0 + (dx - dy) / 170));
      const c = at();
      if (Math.hypot(p.x - c.x, p.y - c.y) < 4) return;
      const a = ang(p);
      let d = a - last;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      last = a;
      v = clamp(v + d / TURN);
      set(v);
    },
    release() {
      o.done && o.done();
    },
    nudge(/** @type {number} */ by) {
      o.press && o.press();
      set(clamp(get() + by * (o.step || 0.04)));
      o.done && o.done();
    },
    // holding the space bar on a knob does nothing: the arrow keys turn it
    key() {},
  };
}

/** @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {number} f 0–1 @param {{band?: [number, number], held?: boolean}} [o] */
export function knob(g, x, y, r, f, o = {}) {
  const at = (/** @type {number} */ q) => -Math.PI / 2 - TURN / 2 + q * TURN;
  g.save();
  g.lineCap = 'round';
  // the plate behind it, so that it reads on glass, wall and bench alike
  g.fillStyle = 'rgba(10,18,26,0.82)';
  g.beginPath();
  g.arc(x, y, r * 1.42, 0, 7);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)';
  g.lineWidth = r * 0.13;
  g.beginPath();
  g.arc(x, y, r * 1.22, at(0), at(1));
  g.stroke();
  if (o.band) {
    g.strokeStyle = 'rgba(79,208,138,0.95)';
    g.beginPath();
    g.arc(x, y, r * 1.22, at(o.band[0]), at(o.band[1]));
    g.stroke();
  }
  if (f > 0.005) {
    g.strokeStyle = o.band ? 'rgba(255,255,255,0.85)' : '#ff8a3c';
    g.lineWidth = r * (o.band ? 0.05 : 0.13);
    g.beginPath();
    g.arc(x, y, r * 1.22, at(0), at(f));
    g.stroke();
  }
  // the knob, ridged so that a finger holds it
  g.fillStyle = metal(g, x - r, x + r, o.held ? '#5a6875' : '#46525e');
  g.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2 + at(f);
    const q = r * (i % 4 < 2 ? 1 : 0.94);
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fill();
  g.fillStyle = '#2b3540';
  g.beginPath();
  g.arc(x, y, r * 0.66, 0, 7);
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = r * 0.13;
  g.beginPath();
  g.moveTo(x + Math.cos(at(f)) * r * 0.2, y + Math.sin(at(f)) * r * 0.2);
  g.lineTo(x + Math.cos(at(f)) * r * 0.86, y + Math.sin(at(f)) * r * 0.86);
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ drawing up into a pipette */

/** Thin stem above the mark: bench units per millimetre. */
const STEM = 2;

/**
 * A three-valve rubber bulb on top of a pipette: S lets the bulb draw liquid up, E lets air in so that it runs out.
 * @param {CanvasRenderingContext2D} g
 * @param {Pt} S @param {Pt} E @param {number} x @param {number} top  y of the end of the pipette
 * @param {number} full  0: squeezed flat, 1: round again
 * @param {string} held  the valve being pinched
 */
function filler(g, S, E, x, top, full, held) {
  const red = '#b53a31';
  const dark = '#7d231c';
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // the side arm to E and its outlet
  g.strokeStyle = red;
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(x, top - 4);
  g.quadraticCurveTo(x + 18, top - 10, E.x, E.y);
  g.lineTo(E.x + 22, E.y + 2);
  g.stroke();
  // the sleeve on the pipette, and the neck up to the bulb
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(x, top + 8);
  g.lineTo(x, S.y - 18);
  g.stroke();
  // the bulb
  const cy = S.y - 44;
  const rx = 27 - (1 - full) * 11;
  const ry = 27 - (1 - full) * 2;
  const gr = g.createRadialGradient(x - rx * 0.35, cy - ry * 0.4, 2, x, cy, 32);
  gr.addColorStop(0, '#e0685c');
  gr.addColorStop(0.55, red);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(x, cy, rx, ry, 0, 0, 7);
  g.fill();
  // the valve on top that empties the bulb of air, and the two that are worked
  const ball = (/** @type {number} */ bx, /** @type {number} */ by, /** @type {number} */ r, /** @type {string} */ name) => {
    const on = held === name;
    g.fillStyle = on ? '#ffd166' : '#8f2a22';
    g.strokeStyle = on ? '#fff' : 'rgba(255,255,255,0.75)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(bx, by, r * (on ? 1.12 : 1), r * (on ? 0.78 : 1), 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = on ? '#3a1210' : '#fff';
    g.font = `700 ${r * 1.15}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(name, bx, by + r * 0.06);
  };
  ball(x, cy - ry - 5, 7, 'A');
  ball(S.x, S.y, 13, 'S');
  ball(E.x, E.y, 13, 'E');
  g.restore();
}

/**
 * A little of the stock, poured out into a clean beaker to pipette from (never straight from the bottle),
 * with the pipette standing in it. It goes on a free stretch of bench, as near the target as there is
 * room for, and stays there until the pipette has been emptied.
 * @param {any} sc
 * @param {string} targetId
 * @param {import('../types').ReagentDef} reagent
 */
export function liveDraw(sc, targetId, reagent) {
  const col = reagent.color;
  const label = clip(fmtText(reagent.formula || reagent.name), 7);
  const born = sc.time;
  const m = mouthOf(sc, targetId);
  const half = 34;
  const boxes = [...sc.items.values()].filter((it) => it.kind.role !== 'link' && it.s.visible >= 0.5).map((it) => sc.bbox(it));
  // the stretches of bench that are taken, left to right, and the gaps between them
  const taken = boxes.filter((b) => b[3] > BENCH - 60).map((b) => [b[0] - 10, b[2] + 10]).sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let edge = sc.home[0] + 12;
  for (const [lo, hi] of [...taken, [sc.home[2] - 12, Infinity]]) {
    if (lo - edge >= 2 * half + 16) gaps.push([edge, lo]);
    edge = Math.max(edge, hi);
  }
  let x = NaN;
  for (const [lo, hi] of gaps) {
    // in the middle of a small gap; in a wide one, a comfortable step from the nearer neighbour
    const c = hi - lo <= 230 ? (lo + hi) / 2 : m.x < lo ? lo + half + 50 : m.x > hi ? hi - half - 50 : clamp(m.x, lo + half + 50, hi - half - 50);
    if (Number.isNaN(x) || Math.abs(c - m.x) < Math.abs(x - m.x)) x = c;
  }
  /** @type {number[] | null} */
  let extent = null;
  if (Number.isNaN(x)) {
    // nowhere in shot: it goes at the end of the row and the camera draws back
    const lo = Math.min(...boxes.map((b) => b[0]));
    x = lo - half - 26;
    extent = [x - half - 10, x + half + 10];
  }
  const st = { x, tipY: BENCH - 12, fill: 0 };
  sc.stock = st;
  const top = st.tipY - PIPETTE.top;
  const mark = st.tipY - PIPETTE.mark;
  const S = { x, y: top - 20 };
  const E = { x: x + 54, y: top - 14 };
  const live = {
    extent,
    /** Height of the meniscus above the mark, in mm, and how full the pipette is up to the mark. */
    h: -26,
    fill: 0,
    flow: 0,
    /** @type {any} */
    color: col,
    /** The valve under the finger. */
    held: '',
    /** What to do next, and the valve that does it. */
    cue: '',
    cueOn: 'S',
    /** @type {{text: string, tone: 'plain' | 'good' | 'bad'} | null} */
    note: null,
    /** @type {Grip[]} */
    grips: [],
    S: () => S,
    E: () => E,
    /** the pipette is in the beaker (false once it is in the hand) */
    dipped: true,
    region() {
      return this.dipped ? { x0: x - 150, x1: x + 126, top: top - 106, bottom: BENCH + 9 } : null;
    },
    update() {
      st.fill = this.fill;
    },
    /** The pipette comes out, full; the beaker stays where it is. */
    lift() {
      this.dipped = false;
      this.grips = [];
    },
    end() {
      if (sc.stock === st) sc.stock = null;
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      g.save();
      g.globalAlpha = clamp((sc.time - born) / 0.3);
      // the beaker
      const w = half - 4;
      const hgt = 72;
      const y0 = BENCH - hgt;
      const c = parseColor(col);
      const level = 0.62 - this.fill * 0.2;
      g.fillStyle = cssA(c, Math.max(0.5, c[3]));
      g.fillRect(x - w + 1.5, BENCH - 2 - (hgt - 6) * level, 2 * w - 3, (hgt - 6) * level);
      if (this.dipped) {
        if (this.flow > 0.01) stream(g, x, st.tipY - 2, x, BENCH - 6, col, 1.8, t);
        pipette(g, x, st.tipY, col, this.fill, Math.max(0, this.h) * STEM, false);
      }
      g.strokeStyle = GLASS;
      g.lineWidth = 1.5;
      g.fillStyle = 'rgba(170,210,235,0.10)';
      g.beginPath();
      g.moveTo(x - w - 3, y0);
      g.lineTo(x - w, y0 + 3);
      g.lineTo(x - w, BENCH - 5);
      g.quadraticCurveTo(x - w, BENCH - 1, x - w + 4, BENCH - 1);
      g.lineTo(x + w - 4, BENCH - 1);
      g.quadraticCurveTo(x + w, BENCH - 1, x + w, BENCH - 5);
      g.lineTo(x + w, y0);
      g.fill();
      g.stroke();
      g.fillStyle = '#f4f2ea';
      rr(g, x + 5, BENCH - 36, 24, 14, 2);
      g.fill();
      g.fillStyle = '#1c2430';
      g.font = `600 7.5px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(clip(label, 5), x + 17, BENCH - 28.6);
      if (this.dipped) {
        filler(g, S, E, x, top, 0.15 + 0.85 * clamp(this.fill), this.held);
        const lx = x - 84;
        meniscusLens(g, lx, mark, 42, { h: this.h, color: col, at: { x, y: mark }, ok: !!this.note && this.note.tone === 'good' });
        if (this.note) pill(g, sc, lx, mark + 42 + sc.labelSize() * 1.25, this.note.text, 0, { tone: this.note.tone });
        if (this.cue && !this.held) {
          const on = this.cueOn === 'E' ? E : S;
          beckon(g, on.x, on.y, 17, t);
          if (this.cueOn === 'E') cue(g, sc, E.x + 24, E.y - 24, this.cue, 1);
          else cue(g, sc, S.x - 24, S.y, this.cue, -1);
        }
      }
      g.restore();
    },
  };
  return live;
}

/* ------------------------------------------------------------------ filling to a mark */

/** Bench units to a millimetre in the neck of a flask. */
const NECK_MM = 0.8;

/**
 * How much one millimetre of liquid at the mark changes the `level` of a vessel, so that what is drawn on the
 * bench is what the magnifying glass shows.
 * @param {any} it
 */
export function levelPerMm(it) {
  if (!it) return 0;
  if (it.def.kind === 'burette') return 0.09 / (it.props.capacity || 50);
  if (!it.kind.vessel) return 0;
  return NECK_MM / levels(it.kind.vessel, { level: 1, level2: 0 }).span;
}

/**
 * Bringing a level up to its mark: the bottle at the funnel of a burette, or a dropper over a flask, with a
 * magnifying glass at the mark. A burette also has its tap in the picture, to let some out again.
 * @param {any} sc
 * @param {string} targetId
 * @param {any} reagent
 * @param {number} level  the `level` at which the meniscus is on the mark
 */
export function liveLevel(sc, targetId, reagent, level) {
  const it = sc.item(targetId);
  const tapped = it.def.kind === 'burette';
  const tool = liveAdd(sc, targetId, reagent, tapped ? 'pour' : 'drops');
  const m = mouthOf(sc, targetId);
  const markY = tapped ? it.wy - 438 * it.sc : it.wy - levels(it.kind.vessel, { level, level2: it.s.level2 }).h1 * it.sc;
  const L = { x: it.wx - 92, y: tapped ? markY + 4 : markY };
  const T = { x: it.wx + 104, y: m.y + 44 };
  it.worked = 'level';
  return {
    tool,
    h: 0,
    /** 0–1, how far the tap is open. */
    open: 0,
    held: '',
    cue: '',
    cueOn: 'tool',
    /** @type {{text: string, tone: 'plain' | 'good' | 'bad'} | null} */
    note: null,
    /** @type {Grip[]} */
    grips: [],
    spot: () => tool.spot(),
    onTool: (/** @type {number} */ x, /** @type {number} */ y) => tool.hit(x, y),
    tap: () => T,
    region() {
      return tapped
        ? { x0: it.wx - 156, x1: it.wx + 160, top: m.y - 122, bottom: m.y + 90 }
        : { x0: it.wx - 158, x1: it.wx + 140, top: m.y - 108, bottom: Math.max(markY + 58, m.y + 60) };
    },
    update(dt) {
      tool.update(dt);
    },
    end() {
      it.worked = '';
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      g.save();
      tool.draw(g, t);
      g.restore();
      meniscusLens(g, L.x, L.y, 40, { h: this.h, color: reagent.color, at: { x: it.wx, y: markY }, ok: !!this.note && this.note.tone === 'good' });
      if (this.note) pill(g, sc, L.x, L.y + 40 + sc.labelSize() * 1.2, this.note.text, 0, { tone: this.note.tone });
      if (tapped) this.window(g, t);
      if (this.cue && !this.held) {
        const at = this.cueOn === 'tap' ? T : tool.spot();
        beckon(g, at.x, at.y, this.cueOn === 'tap' ? 34 : tapped ? 28 : 16, t);
        if (this.cueOn === 'tap') cue(g, sc, T.x, T.y - 46, this.cue);
        else cue(g, sc, at.x + (tapped ? 36 : -24), at.y, this.cue, tapped ? 1 : -1);
      }
    },
    /** The tap is far below the top of the burette: a second picture of it, to press on. */
    window(g, t) {
      const r = 31;
      g.save();
      g.beginPath();
      g.arc(T.x, T.y, r, 0, 7);
      g.fillStyle = '#16222c';
      g.fill();
      g.save();
      g.clip();
      stopcock(g, T.x - 5, T.y - 3, 1.45, this.open, reagent.color, t);
      g.restore();
      g.strokeStyle = this.held === 'tap' ? '#ffd166' : '#d5dde4';
      g.lineWidth = 2.6;
      g.stroke();
      g.restore();
      pill(g, sc, T.x, T.y + r + sc.labelSize() * 0.8, tr('tap', '活栓'), 0, { size: 0.95 });
    },
  };
}

/**
 * A burette's stopcock: closed with the handle across, open with the handle along the tube.
 * @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} k size
 * @param {number} open 0–1 @param {any} color what runs through @param {number} t
 * @param {boolean} [tube] with the glass above and below it
 */
export function stopcock(g, x, y, k, open, color, t, tube = true) {
  const c = parseColor(color);
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.lineCap = 'round';
  if (tube) {
    g.fillStyle = cssA(c, Math.max(0.4, c[3]));
    g.fillRect(-2.6, -40, 5.2, 34);
    if (open > 0.02) g.fillRect(-1.6, -6, 3.2, 28);
    g.strokeStyle = GLASS;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-3.6, -40);
    g.lineTo(-3.6, 8);
    g.lineTo(-1.8, 20);
    g.moveTo(3.6, -40);
    g.lineTo(3.6, 8);
    g.lineTo(1.8, 20);
    g.stroke();
    if (open > 0.02) {
      g.fillStyle = cssA(c, Math.max(0.75, c[3]));
      const q = (t * 2.2) % 1;
      if (open > 0.6) g.fillRect(-1, 20, 2, 30);
      else {
        g.beginPath();
        g.ellipse(0, 21 + q * q * 26, 2, 3, 0, 0, 7);
        g.fill();
      }
    }
  }
  // the barrel, and the handle that turns in it
  g.fillStyle = metal(g, -9, 9, '#c9d2da');
  rr(g, -9, -5.5, 18, 11, 3);
  g.fill();
  g.rotate((open * Math.PI) / 2);
  g.fillStyle = css(mix('#d2483e', '#3fbf7f', clamp(open * 1.6)));
  rr(g, -8, -4, 38, 8, 4);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = 1;
  g.stroke();
  g.beginPath();
  g.arc(27, 0, 7, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ titrating */

/**
 * The tap of a burette and the flask under it, both worked by hand: one finger on the tap, the other on the flask.
 * @param {any} sc
 * @param {any} s the TitrationSession
 */
export function liveTitrate(sc, s) {
  const bur = sc.item(s.a.burette);
  const flask = sc.item(s.a.flask);
  const probe = s.a.meter ? sc.item(s.a.meter) : null;
  const tap = () => ({ x: bur.wx, y: bur.wy - 173 * bur.sc });
  let seen = s.reading;
  bur.worked = 'tap';
  return {
    open: 0,
    /** Seconds of swirling still to be seen, and how far the hand has carried the flask. */
    shake: 0,
    carry: 0,
    held: false,
    cue: '',
    swirlCue: '',
    /** @type {Grip[]} */
    grips: [],
    tap: () => {
      const p = tap();
      return { x: p.x + 16, y: p.y };
    },
    flask: () => {
      const b = sc.bbox(flask);
      return { x: (b[0] + b[2]) / 2, y: b[3] - (b[3] - b[1]) * 0.36 };
    },
    onFlask(/** @type {number} */ x, /** @type {number} */ y) {
      const b = sc.bbox(flask, 14);
      return x > b[0] && x < b[2] && y > b[1] && y < b[3];
    },
    region() {
      const p = tap();
      const b = sc.bbox(flask);
      return { x0: Math.min(b[0] - 30, p.x - 164), x1: Math.max(b[2] + 30, p.x + 164), top: p.y - 60 };
    },
    update(dt, t) {
      this.open += (clamp(s.rate / 2.6 + (s.rate > 0 ? 0.12 : 0)) - this.open) * Math.min(1, dt * 14);
      seen += (s.reading - seen) * Math.min(1, dt * 12);
      this.shake = Math.max(0, this.shake - dt);
      const a = Math.min(1, this.shake / 0.5) * 5.5;
      const go = this.carry + Math.sin(t * 13) * a;
      flask.ax += (go - flask.ax) * Math.min(1, dt * 24);
      flask.ay = -Math.abs(Math.cos(t * 13)) * a * 0.25;
    },
    end() {
      flask.ax = 0;
      flask.ay = 0;
      bur.worked = '';
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const p = tap();
      const fs = sc.labelSize();
      stopcock(g, p.x, p.y, 1, this.open, bur.s.color, t, false);
      const L = { x: p.x - 104, y: p.y + 4 };
      scaleLens(g, L.x, L.y, 44, { reading: seen, color: bur.s.color, cap: s.cap });
      pill(g, sc, L.x, L.y + 44 + fs * 1.15, `${s.reading.toFixed(2)} mL`, 0, { mono: true, size: 1.25 });
      if (probe && s.y) {
        const unit = probe.s.unit ? ' ' + probe.s.unit : '';
        pill(g, sc, L.x, L.y + 44 + fs * 3.5, `${clip(fmtText(sc.nameOf(s.a.meter)), 10)} ${s.y(s.v).toFixed(2)}${unit}`, 0, { size: 1.1 });
      }
      if (this.cue && !this.held && s.state === 'running') {
        const h = this.tap();
        beckon(g, h.x, h.y, 24, t);
        cue(g, sc, h.x + 32, h.y, this.cue, 1);
      }
      if (s.unmixed && s.state === 'running') {
        // titrant is lying where it landed: the flask asks to be swirled
        const f = this.flask();
        const b = sc.bbox(flask);
        beckon(g, f.x, f.y, 26, t);
        cue(g, sc, b[2] + 8, f.y, this.swirlCue, 1);
      }
    },
  };
}

/* ------------------------------------------------------------------ stirring */

/** A glass rod from its tip to its other end. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} x1 @param {number} y1 */
export function glassRod(g, x, y, x1, y1) {
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(226,240,250,0.9)';
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x, y);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x1 - 1, y1 + 2);
  g.lineTo(x - 1, y - 2);
  g.stroke();
}

/** A porcelain pestle standing on its head at (x, y). @param {CanvasRenderingContext2D} g @param {number} lean */
function drawPestle(g, x, y, lean) {
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  const gr = g.createLinearGradient(-9, 0, 9, 0);
  gr.addColorStop(0, '#aeb7bd');
  gr.addColorStop(0.4, '#f7f9fa');
  gr.addColorStop(1, '#a3adb4');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(-9, -7);
  g.quadraticCurveTo(-9, 2, 0, 2);
  g.quadraticCurveTo(9, 2, 9, -7);
  g.quadraticCurveTo(8, -16, 4.4, -24);
  g.lineTo(5.6, -84);
  g.quadraticCurveTo(0, -92, -5.6, -84);
  g.lineTo(-4.4, -24);
  g.quadraticCurveTo(-8, -16, -9, -7);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(40,52,62,0.35)';
  g.lineWidth = 0.8;
  g.stroke();
  g.restore();
}

/** A stirring rod (or a pestle) held in a vessel: it goes where the hand takes it. @param {any} sc @param {string} targetId @param {boolean} [pestle] */
export function liveStir(sc, targetId, pestle = false) {
  const m = mouthOf(sc, targetId);
  const depth = pestle ? 20 : depthOf(m);
  const born = sc.time;
  const it = sc.item(targetId);
  return {
    /** Across the vessel, −1 … 1. */
    x: 0,
    /** Up and down in the liquid, −1 … 1. */
    y: 0,
    held: false,
    cue: '',
    /** @type {{text: string, frac: number, lo: number, hi: number, over: boolean} | null} */
    meter: null,
    /** @type {Grip[]} */
    grips: [],
    /** The upper half of the rod, where a hand would hold it. */
    spot() {
      return pestle ? { x: m.x + this.x * m.w * 0.3 + 22, y: m.y + depth - 62 } : { x: m.x + this.x * m.w * 0.3 + 15, y: m.y + depth - 100 };
    },
    onRod(/** @type {number} */ x, /** @type {number} */ y) {
      const b = sc.bbox(it, 16);
      if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true;
      const s = this.spot();
      return Math.abs(x - s.x) < Math.max(34, sc.px(28)) && y > s.y - 70 && y < b[3];
    },
    region() {
      const b = sc.bbox(it);
      return { x0: Math.min(b[0], m.x - 40) - 130, x1: Math.max(b[2], m.x + 40) + 130, top: pestle ? m.y - 104 : Math.min(m.y - 96, m.y + depth - 176) };
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const a = ease(clamp((sc.time - born) / 0.3));
      const cx = m.x + this.x * m.w * 0.3;
      const tipY = m.y - 30 + a * (depth + 20) + this.y * 4;
      g.save();
      g.globalAlpha = a;
      if (pestle) drawPestle(g, cx, tipY, 0.36 - this.x * 0.2);
      else glassRod(g, cx, tipY, cx + 24 - this.x * 10, tipY - 150);
      g.restore();
      if (this.cue && !this.held) {
        // round and round: an arrow that goes the way the hand should
        const s = this.spot();
        const w = 30;
        const u = (t * 2.4) % (Math.PI * 2);
        g.save();
        g.strokeStyle = 'rgba(255,143,196,0.95)';
        g.fillStyle = 'rgba(255,143,196,0.95)';
        g.lineWidth = 2.6;
        g.lineCap = 'round';
        g.beginPath();
        g.ellipse(s.x, s.y, w, w * 0.42, 0, u, u + 4.6);
        g.stroke();
        const e = u + 4.6;
        g.translate(s.x + Math.cos(e) * w, s.y + Math.sin(e) * w * 0.42);
        g.rotate(Math.atan2(Math.cos(e) * 0.42, -Math.sin(e)));
        g.beginPath();
        g.moveTo(7, 0);
        g.lineTo(-4, -5);
        g.lineTo(-4, 5);
        g.closePath();
        g.fill();
        g.restore();
        cue(g, sc, s.x + 40, s.y, this.cue, 1);
      }
      const b = sc.bbox(it);
      if (this.meter) meter(g, sc, Math.min(b[0], m.x - 40) - 10, m.y + 6, this.meter, -1);
    },
  };
}

/* ------------------------------------------------------------------ knobs and pistons */

/**
 * A big knob on the front of the bench, under what it controls: a gas tap, the dial of a hotplate or a bath.
 * @param {any} sc
 * @param {string} id  the piece of apparatus it belongs to
 * @param {{name: string, get: () => number, set: (f: number) => void, done?: () => void, step?: number, off?: () => boolean, press?: () => void}} o
 */
export function liveKnob(sc, id, o) {
  const it = sc.item(id);
  /** A fingertip and a half across on any screen. */
  const size = () => clamp(sc.px(33), 24, 46);
  const at = () => {
    const b = sc.bbox(it);
    // below the first row of captions
    return { x: (b[0] + b[2]) / 2, y: BENCH + 12 + sc.labelSize() * 1.75 + size() * 1.42 };
  };
  const live = {
    held: false,
    cue: '',
    /** What the knob is set to, beside it. */
    text: '',
    /** @type {[number, number] | null} where it should stand */
    band: null,
    /** @type {{text: string, frac: number, lo: number, hi: number, over: boolean} | null} */
    meter: null,
    /** Items above it that have to be in shot. @type {string[] | null} null: not worked at the moment */
    show: null,
    at,
    /** @type {Grip[]} */
    grips: [],
    region() {
      if (!this.show) return null;
      let [x0, top, x1] = sc.bbox(it);
      for (const k of this.show) {
        const o2 = sc.item(k);
        if (!o2 || o2.s.visible < 0.5) continue;
        const b = sc.bbox(o2);
        x0 = Math.min(x0, b[0]);
        x1 = Math.max(x1, b[2]);
        top = Math.min(top, b[1]);
      }
      const c = at();
      return { x0: Math.min(x0 - 30, c.x - 170), x1: Math.max(x1 + 30, c.x + 170), top: top - 34, bottom: c.y + size() * 1.42 + 7 };
    },
    /** Where captions would be in the way. */
    covers() {
      return this.show ? { ...at(), r: size() * 1.42 } : null;
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      if (!this.show) return;
      const R = size();
      const c = at();
      const b = sc.bbox(it);
      // the pipe or wire up to the apparatus
      g.strokeStyle = 'rgba(190,206,218,0.55)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(c.x, c.y - R * 1.4);
      g.lineTo(c.x, b[3] - 2);
      g.stroke();
      knob(g, c.x, c.y, R, o.get(), { held: this.held, ...(this.band ? { band: this.band } : {}) });
      if (this.text) pill(g, sc, c.x + R * 1.42 + 8, c.y, this.text, 1, { mono: true, size: 1.2 });
      if (this.cue && !this.held) {
        beckon(g, c.x, c.y, R * 1.42, t);
        cue(g, sc, c.x - R * 1.42 - 10, c.y, this.cue, -1);
      }
      if (this.meter) meter(g, sc, b[0] - 12, Math.min(b[1] - 20, BENCH - 96), this.meter, -1);
    },
  };
  const turn = turner(sc, at, size, o.get, o.set, {
    step: o.step,
    done: () => {
      live.held = false;
      o.done && o.done();
    },
    press: () => {
      live.held = true;
      live.cue = '';
      o.press && o.press();
    },
  });
  live.grips = [{ ...roundGrip(sc, `knob-${id}`, o.name, at, 36, turn), off: () => !live.show || !!(o.off && o.off()) }];
  return live;
}

/**
 * A handle that is pushed and pulled along its way (a piston).
 * @param {any} sc
 * @param {string} id
 * @param {{name: string, get: () => number, set: (f: number) => void, done?: () => void, step?: number, off?: () => boolean, press?: () => void, travel: number}} o
 *   travel: bench units from one end to the other (up is more)
 */
export function liveSlide(sc, id, o) {
  const it = sc.item(id);
  const at = () => {
    const p = it.kind.handle ? it.kind.handle(it) : { x: 0, y: -it.kind.h };
    return { x: it.wx + p.x * it.sc, y: it.wy + p.y * it.sc };
  };
  let f0 = 0;
  let y0 = 0;
  const live = {
    held: false,
    cue: '',
    text: '',
    /** @type {[number, number] | null} */
    band: null,
    /** @type {any} */
    meter: null,
    /** @type {string[] | null} */
    show: null,
    at,
    /** @type {Grip[]} */
    grips: [],
    region() {
      if (!this.show) return null;
      let [x0, top, x1] = sc.bbox(it);
      for (const k of this.show) {
        const o2 = sc.item(k);
        if (!o2) continue;
        const b = sc.bbox(o2);
        x0 = Math.min(x0, b[0]);
        x1 = Math.max(x1, b[2]);
        top = Math.min(top, b[1]);
      }
      // room for the handle at the top of its travel, and for what is written above it
      const highest = at().y - (1 - o.get()) * o.travel * it.sc;
      return { x0: x0 - 90, x1: x1 + 40, top: Math.min(top, highest - 56) };
    },
    /** @param {CanvasRenderingContext2D} g */
    draw(g, t) {
      const c = at();
      const y = (/** @type {number} */ f) => c.y - (f - o.get()) * o.travel * it.sc;
      if (this.show && this.band) {
        // where the handle has to come to
        const yy = (y(this.band[0]) + y(this.band[1])) / 2;
        g.save();
        g.strokeStyle = 'rgba(79,208,138,0.95)';
        g.lineWidth = 2;
        g.setLineDash([6, 5]);
        g.beginPath();
        g.moveTo(c.x - 74, yy);
        g.lineTo(c.x + 74, yy);
        g.stroke();
        g.restore();
      }
      if (this.text && this.show) pill(g, sc, c.x - 50, c.y, this.text, -1, { mono: true, size: 1.2 });
      if (this.cue && !this.held) {
        beckon(g, c.x, c.y, 24, t);
        cue(g, sc, c.x, c.y - 38, this.cue);
      }
    },
  };
  live.grips = [{
    id: `slide-${id}`, name: o.name, at,
    hit(x, y) {
      const p = at();
      return Math.abs(x - p.x) < Math.max(56, sc.px(30)) && Math.abs(y - p.y - 14) < Math.max(40, sc.px(30));
    },
    press(p) {
      f0 = o.get();
      y0 = p ? p.y : 0;
      live.held = true;
      live.cue = '';
      o.press && o.press();
    },
    drag(_dx, _dy, p) {
      o.set(clamp(f0 - (p.y - y0) / (o.travel * it.sc)));
    },
    release() {
      live.held = false;
      o.done && o.done();
    },
    nudge(by) {
      live.cue = '';
      o.set(clamp(o.get() + by * (o.step || 0.05)));
      o.done && o.done();
    },
    key() {},
    off: () => !live.show || !!(o.off && o.off()),
  }];
  return live;
}
