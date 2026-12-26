// @ts-check
// What every hands-on operation has in common: it holds something on the bench (see handson.js and held.js),
// is ticked while it lasts, can be started again, and ends with a verdict the runner acts on.
import { tr } from '../lang.js';
import { loop } from './audio.js';
import { mix, parseColor } from './color.js';
import { COLOR_KEYS } from './vessels.js';

/** @typedef {'great' | 'ok' | 'bad'} Grade */
/** @typedef {{grade: Grade, say: string, actual: string, again?: string}} Verdict  again: how to put a spoiled attempt right */

export class Skill {
  /** @param {import('./runner.js').Runner} runner @param {import('../types').Step} st @param {any} spec */
  constructor(runner, st, spec) {
    this.skill = true;
    this.kind = /** @type {string} */ (spec.kind);
    this.r = runner;
    this.st = st;
    this.spec = spec;
    this.a = /** @type {any} */ (st.action);
    this.state = 'running';
    /** Times the operation had to be started again. */
    this.fails = 0;
    /** Something went wrong on the way (a splash, a boil-over): the best grade is then "ok". */
    this.slips = 0;
    this.idle = 0;
    /** @type {any} */
    this.timer = null;
    /** @type {any} */
    this.live = null;
    /** What the notebook says about how it went. */
    this.note = '';
    /** One line on how it is worked, for the strip under the bench and for the hint button. */
    this.benchTip = '';
    this.fired = false;
    this.perfect = false;
  }

  /** Called once the dock is on screen. */
  begin() {
    let last = performance.now();
    this.timer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (this.state !== 'running') return;
      this.tick(dt);
      this.r.emit('skill', this);
    }, 33);
  }

  /** @param {number} _dt */
  tick(_dt) {}

  hold(live) {
    this.live = live;
    this.r.scene.live.push(live);
  }

  letGo() {
    const sc = this.r.scene;
    if (this.live) {
      this.live.end && this.live.end();
      sc.live = sc.live.filter((l) => l !== this.live);
      this.live = null;
    }
  }

  quiet() {
    loop('pour', 0);
    loop('trickle', 0);
    loop('sizzle', 0);
  }

  /** Stop everything this operation started. */
  close() {
    clearInterval(this.timer);
    this.timer = null;
    this.quiet();
    this.letGo();
  }

  /** A slip on the way: costs a little, and is remembered when the result is graded. */
  slip(text, cost = 2) {
    this.slips++;
    this.r.penalise(cost);
    this.r.toast('warn', text);
  }

  /** @param {Verdict} v */
  finish(v) {
    if (this.state !== 'running') return;
    if (v.grade === 'great' && this.slips) {
      v = { grade: 'ok', actual: tr(`${v.actual}, with a spill on the way`, `${v.actual}，但中途濺出`), say: tr('The amount is right, but some was splashed on the way.', '量是對的，但過程中濺出了一些。') };
    }
    this.quiet();
    this.r.skillDone(this, v);
  }

  /** What was really delivered, for the rest of the experiment to work with. @returns {any} */
  get measured() {
    return null;
  }

  /**
   * Decisions that are not a movement of the hand ("that is on the mark"): buttons at the corner of the bench,
   * offered while they make sense.
   * @returns {{id: string, label: string, run: () => void, primary?: boolean}[]}
   */
  get pads() {
    return [];
  }

  /** Start the operation again with fresh material. */
  reset() {
    this.state = 'running';
    this.idle = 0;
    this.slips = 0;
  }

  /** What a perfect student would do. Used by tests and demos. */
  async auto() {
    // played for the student: exactly the amount the method asks for
    this.perfect = true;
    this.finish({ grade: 'great', say: '', actual: this.targetText });
    const idx = this.r.index;
    for (let i = 0; i < 300 && this.r.index === idx && !this.r.done; i++) await this.r.scene.wait(0.1);
  }

  get targetText() {
    return this.a.amount || '';
  }
}

/**
 * The effects of a step, played by the hand instead of the clock: `at(0.4)` puts the bench where the effects
 * would have it 40 % of the way through. Sounds, flashes and jolts on the way go off once, when they are passed.
 */
export class Progress {
  /**
   * @param {any} sc the scene
   * @param {import('../types').Effect[] | undefined} effects
   * @param {(cue: any) => void} play  for what is not a state of the apparatus (a sound, a flash)
   * @param {(id: string, key: string) => boolean} [skip] states the hand controls directly
   */
  constructor(sc, effects, play, skip = () => false) {
    this.play = play;
    /** @type {{at: number, e: any, done: boolean}[]} */
    this.cues = [];
    /** @type {Map<string, {it: any, key: string, from: any, runs: {t0: number, t1: number, to: any, from: any}[]}>} */
    this.tracks = new Map();
    this.start = Infinity;
    this.length = 0;
    for (const e of effects || []) {
      const t0 = e.delay || 0;
      if (!('on' in e)) {
        this.cues.push({ at: t0, e, done: false });
        continue;
      }
      const it = sc.item(e.on);
      if (!it) continue;
      const t1 = t0 + Math.max(0.001, e.over ?? 1);
      for (const [key, raw] of Object.entries(sc.resolve(e.set))) {
        if (raw === undefined || skip(e.on, key)) continue;
        const id = `${e.on}.${key}`;
        const now = it.s[key];
        const tr0 = this.tracks.get(id) || { it, key, from: Array.isArray(now) ? now.slice() : now, runs: [] };
        this.tracks.set(id, tr0);
        tr0.runs.push({ t0, t1, to: COLOR_KEYS.has(key) ? parseColor(/** @type {any} */ (raw)).slice() : raw, from: null });
        this.start = Math.min(this.start, t0);
        this.length = Math.max(this.length, t1);
      }
    }
    // nothing but sounds and flashes: they run on their own delays
    if (!this.tracks.size) this.length = Math.max(0.001, ...this.cues.map((c) => c.at));
    if (!Number.isFinite(this.start)) this.start = 0;
    for (const tr0 of this.tracks.values()) {
      tr0.runs.sort((a, b) => a.t0 - b.t0);
      tr0.runs.forEach((r, i) => (r.from = this.value(tr0, r.t0, i)));
    }
  }

  /** @param {any} track @param {number} t @param {number} [upTo] how many of its runs have been worked out */
  value(track, t, upTo = track.runs.length) {
    let v = track.from;
    for (let i = 0; i < upTo; i++) {
      const r = track.runs[i];
      if (t < r.t0) break;
      const u = Math.min(1, (t - r.t0) / (r.t1 - r.t0));
      if (typeof r.to === 'number' && typeof r.from === 'number') v = r.from + (r.to - r.from) * u;
      else if (Array.isArray(r.to) && Array.isArray(r.from)) v = mix(r.from, r.to, u);
      else v = r.to;
    }
    return v;
  }

  /** @param {number} p 0–1 */
  at(p) {
    const q = Math.max(0, Math.min(1, p));
    const t = this.start + q * (this.length - this.start);
    for (const track of this.tracks.values()) track.it.s[track.key] = this.value(track, t);
    for (const c of this.cues) {
      if (c.done || (t < c.at && q < 1)) continue;
      c.done = true;
      this.play(c.e);
    }
  }

  /** What a state will be at the end, or `other` when the step does not change it. @param {string} id @param {string} key @param {any} [other] */
  last(id, key, other) {
    const track = this.tracks.get(`${id}.${key}`);
    return track ? track.runs[track.runs.length - 1].to : other;
  }

  /** Back to how it was before the step. */
  rewind() {
    for (const track of this.tracks.values()) track.it.s[track.key] = Array.isArray(track.from) ? track.from.slice() : track.from;
    for (const c of this.cues) c.done = false;
  }
}
