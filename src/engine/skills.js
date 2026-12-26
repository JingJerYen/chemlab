// @ts-check
// Hands-on technique. A step that says "add 25 mL" or "add 3 drops" is not finished by one click:
// the student controls the bottle, dropper, spatula, pipette or flame, and how well they do it is
// graded and has consequences. Every experiment gets this from its existing step definitions.
import { tr, sourcesOf } from '../lang.js';
import { loop, sfx } from './audio.js';
import { liveAdd, livePour } from './actors.js';
import { levelPerMm, liveDraw, liveKnob, liveLevel, liveStir, roundGrip } from './handson.js';
import { clamp } from './color.js';
import { parseAmount } from './live.js';
import { Progress, Skill } from './skill.js';
import { handlingFor, makeHandling } from './handling.js';
import { DabSkill, RuleSkill, sheetFor } from './sheet.js';

export { parseAmount };

const NARROW = new Set(['testTube', 'boilingTube', 'burette', 'volumetric', 'cylinder', 'vial', 'cuvette', 'sepFunnel']);
const HEATERS = new Set(['burner', 'spiritBurner', 'hotplate', 'distillation', 'reflux']);
const STIRRERS = new Set(['glass-rod', 'stirrer']);

/**
 * Which hands-on operation, if any, a step calls for.
 * @param {import('./runner.js').Runner} runner
 * @param {import('../types').Step} st
 * @returns {any} what the operation is told: its kind, when it comes in the step, and what to aim for
 */
export function skillFor(runner, st) {
  const a = /** @type {any} */ (st.action);
  const sc = runner.scene;
  const onSheet = sheetFor(runner, st);
  if (onSheet) return onSheet;
  if (a.type === 'add') {
    const r = runner.reagents.get(a.reagent);
    const target = sc.item(a.to);
    if (!r || !target) return null;
    const amt = parseAmount(a.amount);
    if (!amt) return null;
    const how = a.mode || r.form;
    const kind = target.def.kind;
    if (amt.type === 'fill') return how === 'solution' || how === 'liquid' || how === 'pour' ? { kind: 'meniscus', when: 'after', lower: kind === 'burette', amt, short: shortOf(st, a.to, target) } : null;
    if (amt.type === 'drops') return { kind: 'count', when: 'before', then: 'fire', tool: 'drops', amt };
    if (amt.type === 'scoops') return how === 'powder' || how === 'solid' ? { kind: 'count', when: 'before', then: 'fire', tool: 'powder', amt } : null;
    if (amt.type === 'mass') return how === 'powder' || how === 'solid' ? { kind: 'weigh', when: 'before', then: 'fire', amt } : null;
    if (amt.type === 'volume') {
      if (how === 'pipette' || (amt.decimals > 0 && (how === 'solution' || how === 'liquid'))) return { kind: 'meniscus', when: 'before', then: 'animate', lower: true, pipette: true, amt };
      if (how === 'solution' || how === 'liquid' || how === 'pour') return { kind: 'pour', when: 'before', then: 'fire', amt, narrow: NARROW.has(kind) };
    }
    return null;
  }
  if (a.type === 'pour') {
    const from = sc.item(a.from);
    const to = sc.item(a.to);
    if (!from || !to || !from.kind.vessel || from.parent === a.to) return null;
    return { kind: 'transfer', when: 'before', then: 'wait', narrow: NARROW.has(to.def.kind) || to.def.kind === 'filtration' };
  }
  // a rod or stirrer that the title says is for stirring (not for testing a drop on a cold rod)
  if (a.type === 'use' && STIRRERS.has(a.tool)) {
    const it = sc.item(a.on);
    const title = (sourcesOf(st.title)[0] || st.title).toLowerCase();
    if (it && it.kind.vessel && /stir|mix|dissolv/.test(title)) return { kind: 'stir', when: 'before', then: 'wait', gentle: /gentl/.test(title) };
  }
  if (a.type === 'use' && a.tool === 'pestle' && sc.item(a.on)) return { kind: 'grind', when: 'before', then: 'done' };
  const inHand = handlingFor(runner, st);
  if (inHand) return inHand;
  // topping a volumetric flask up to its mark with a dropper
  if (a.type === 'use' && a.skill === 'mark') return { kind: 'meniscus', when: 'after', lower: false, amt: { type: 'fill' }, short: shortOf(st, a.on, sc.item(a.on)) };
  if (a.type === 'tap' || a.type === 'use') {
    // a step that lights a burner or switches a hotplate on is followed by controlling the heat
    for (const e of st.effects || []) {
      if (!('on' in e) || !(Number(e.set.on) > 0)) continue;
      const it = sc.item(e.on);
      // left on at the end of the step: one that is switched off again within it runs by itself
      const last = (st.effects || []).filter((q) => 'on' in q && q.on === e.on && 'on' in q.set).pop();
      const stays = !!last && 'on' in last && Number(last.set.on) > 0.1;
      if (it && stays && HEATERS.has(it.def.kind) && !(it.s.on > 0.05)) {
        const title = (sourcesOf(st.title)[0] || st.title).toLowerCase();
        const band = /strong|roar|red heat|vigorous/.test(title) ? [0.74, 0.94] : /gentl|warm|low/.test(title) ? [0.32, 0.54] : [0.5, 0.72];
        return { kind: 'heat', when: 'after', heater: e.on, final: e.set.on, band, flame: it.def.kind === 'burner' || it.def.kind === 'spiritBurner' };
      }
    }
  }
  return null;
}

/**
 * The bulk of the liquid stops a little below the mark, so that the last of it can be added by hand.
 * @param {import('../types').Step} st @param {string} id @param {any} it
 * @returns {{on: string, level: number, by: number}} the level at the mark, and how much is still missing
 */
function shortOf(st, id, it) {
  const eff = (st.effects || []).filter((e) => 'on' in e && e.on === id && typeof e.set.level === 'number').pop();
  const level = eff && 'on' in eff ? /** @type {number} */ (eff.set.level) : it ? it.s.level : 1;
  return { on: id, level, by: SHORT * levelPerMm(it) };
}

/** @param {import('./runner.js').Runner} runner @param {import('../types').Step} st @param {any} spec */
export function makeSkill(runner, st, spec) {
  switch (spec.kind) {
    case 'pour': return new PourSkill(runner, st, spec);
    case 'transfer': return new TransferSkill(runner, st, spec);
    case 'count': return new CountSkill(runner, st, spec);
    case 'weigh': return new WeighSkill(runner, st, spec);
    case 'meniscus': return new MeniscusSkill(runner, st, spec);
    case 'stir': return new StirSkill(runner, st, spec);
    case 'grind': return new GrindSkill(runner, st, spec);
    case 'rule': return new RuleSkill(runner, st, spec);
    case 'dab': return new DabSkill(runner, st, spec);
    case 'heat': return new HeatSkill(runner, st, spec);
    default: return /** @type {Skill} */ (makeHandling(runner, st, spec));
  }
}

const num = (v, d) => v.toFixed(d);

/** How far below its mark a vessel is left by the bulk of the liquid, for the last of it to be added by hand (mm). */
const SHORT = -15;

/* ------------------------------------------------------------------ pouring */

/**
 * Pouring is worked on the bench itself: a press on what is held tips it (a gentle stream), dragging the
 * finger away tips it further, letting go stands it upright again.
 * @param {any} s a skill with setTilt()
 */
function workOnBench(s) {
  const GENTLE = 0.58;
  const L = s.live;
  L.cue = s.benchCue;
  L.grips = [{
    id: 'pour', name: s.benchCue, hit: (x, y) => L.hit(x, y), at: () => L.spot(),
    press() {
      L.pressed = true;
      L.cue = '';
      s.setTilt(GENTLE);
    },
    drag(dx, dy) {
      s.setTilt(GENTLE + (1 - GENTLE) * clamp(Math.hypot(dx, dy) / 120));
    },
    release() {
      L.pressed = false;
      s.setTilt(0);
    },
    nudge(by) {
      if (L.pressed) s.setTilt(clamp(s.tilt + by * 0.08, 0.3, 1));
    },
  }];
  s.showMeter();
}

/** Raise the level of the receiving vessel in step with what has been delivered. */
class Rising extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const it = runner.scene.item(this.a.to);
    this.vessel = it;
    this.level0 = it && typeof it.s.level === 'number' ? it.s.level : 0;
    const eff = (st.effects || []).find((e) => 'on' in e && e.on === this.a.to && typeof e.set.level === 'number');
    /** Level the step ends at, when the experiment says so. */
    this.level1 = eff && 'on' in eff ? /** @type {number} */ (eff.set.level) : null;
  }

  /** @param {number} frac delivered / target */
  rise(frac) {
    if (!this.vessel || this.level1 == null || this.level1 <= this.level0) return;
    this.vessel.s.level = Math.min(0.97, this.level0 + (this.level1 - this.level0) * frac);
  }
}

/* ------------------------------------------------------------------ pouring from a bottle */

export class PourSkill extends Rising {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const amt = spec.amt;
    this.target = amt.value;
    this.unit = amt.unit;
    this.great = amt.about ? 0.12 : 0.08;
    this.okay = amt.about ? 0.3 : 0.2;
    this.dp = this.target < 10 ? 1 : this.target < 100 ? 1 : 0;
    this.v = 0;
    this.tilt = 0;
    this.fast = 0;
    this.glug = 0;
    /** what it is being added from: the bottle, a measuring cylinder, or a dropper */
    this.how = runner.howOf(this.a);
    this.hold(liveAdd(runner.scene, this.a.to, /** @type {any} */ (runner.reagents.get(this.a.reagent)), this.how));
    workOnBench(this);
    this.benchTip = this.how === 'drops'
      ? tr(`Press and hold the dropper on the bench to squeeze it; drag away to squeeze harder. Let go at ${this.targetText}.`, `按住實驗桌上的滴管就會擠出溶液，往外拖擠得更用力。到 ${this.targetText} 就放開。`)
      : tr(`Press and hold the ${this.how === 'cylinder' ? 'measuring cylinder' : 'bottle'} on the bench to pour; drag away to tilt it further. Let go at ${this.targetText}.`, `按住實驗桌上的${this.how === 'cylinder' ? '量筒' : '瓶子'}就會倒出，往外拖傾斜更多。到 ${this.targetText} 就放開。`);
  }

  get benchCue() {
    return this.how === 'drops' ? tr('Hold to squeeze', '按住擠出') : tr('Hold to pour', '按住倒出');
  }

  showMeter() {
    if (!this.live) return;
    this.live.meter = {
      text: `${num(this.v, this.dp)} / ${this.fmt(this.target)}`,
      frac: this.v / this.target / 1.6, lo: (1 - this.great) / 1.6, hi: (1 + this.great) / 1.6,
      over: this.v > this.target * (1 + this.great),
    };
  }

  /** Tilt of the bottle, 0 (upright) to 1. */
  setTilt(x) {
    if (this.state !== 'running') return;
    if (x > 0 && this.tilt === 0) sfx('clink');
    this.tilt = clamp(x);
  }

  get rate() {
    // nothing runs until the bottle is tilted past the lip; after that the stream thickens quickly
    return Math.pow(clamp((this.tilt - 0.2) / 0.8), 1.7);
  }

  tick(dt) {
    const f = this.rate;
    this.live.tilt += (this.tilt - this.live.tilt) * Math.min(1, dt * 14);
    this.live.flow = f;
    this.showMeter();
    loop('pour', f > 0 ? 0.35 + f * 0.65 : 0, 0.8 + f * 0.7);
    if (f > 0) {
      this.idle = 0;
      this.v = Math.min(this.target * 1.9, this.v + f * (this.target / 0.95) * dt);
      this.live.fill = Math.max(0.15, 1 - this.v / (this.target * 3));
      this.rise(this.v / this.target);
      this.glug += dt * (0.6 + f * 2.4);
      if (this.glug > 1 && f > 0.3) {
        this.glug = 0;
        sfx('glug');
      }
      const limit = this.spec.narrow ? 0.62 : 0.88;
      this.fast = f > limit ? this.fast + dt : Math.max(0, this.fast - dt * 2);
      if (this.fast > 0.3) {
        this.fast = -1.2;
        this.splash();
      }
      return;
    }
    this.idle += dt;
    const d = this.v / this.target - 1;
    // once enough is in, standing the bottle upright is the student saying "that is it"
    if (this.v > 0 && this.idle > 0.75 && d >= -this.great) this.judge();
  }

  splash() {
    const sc = this.r.scene;
    const m = sc.mouthOf(this.a.to);
    sc.burst(m.x, m.y, /** @type {any} */ (this.r.reagents.get(this.a.reagent)).color, { n: 16, speed: 170 });
    sfx('splash');
    this.v *= 0.93;
    this.slip(this.spec.narrow
      ? tr('Too fast for such a narrow mouth: it splashes back out. Pour slowly down the inside of the glass.', '開口這麼窄，倒得太快，液體濺出來了。要沿著內壁慢慢倒。')
      : tr('Poured too fast: it splashes. Tilt the bottle less.', '倒得太快，液體濺出來了。瓶子不要傾斜那麼多。'));
  }

  fmt(v) {
    return `${num(v, this.dp)} ${this.unit}`;
  }

  /** The student says that is enough (or stopped pouring). */
  get measured() {
    return { value: Number(this.v.toFixed(this.target >= 20 ? 0 : 1)), target: this.target };
  }

  judge() {
    if (this.state !== 'running') return;
    const d = this.v / this.target - 1;
    const got = this.fmt(this.v);
    if (d < -this.okay) return void this.r.toast('warn', tr(`Only ${got} so far. Keep pouring: the step needs ${this.targetText}.`, `目前只倒了 ${got}。繼續倒：這個步驟需要 ${this.targetText}。`));
    if (Math.abs(d) <= this.great) return void this.finish({ grade: 'great', actual: got, say: tr(`${got}: a clean, accurate pour.`, `${got}：倒得又穩又準。`) });
    if (d < 0) return void this.finish({ grade: 'ok', actual: got, say: tr(`${got} is a little short of ${this.targetText}. Usable, but less than the method asks for.`, `${got}，比 ${this.targetText} 少了一點。還能用，但比步驟要求的少。`) });
    if (d <= this.okay) return void this.finish({ grade: 'ok', actual: got, say: tr(`${got} is a little more than ${this.targetText}. Stop tilting earlier next time.`, `${got}，比 ${this.targetText} 多了一點。下次早一點把瓶子扶正。`) });
    this.finish({ grade: 'bad', actual: got, say: tr(`${got} went in instead of ${this.targetText}: far too much.`, `倒進了 ${got}，而不是 ${this.targetText}：多太多了。`) });
  }

  reset() {
    super.reset();
    this.v = 0;
    this.tilt = 0;
    this.live.fill = 1;
    this.live.pressed = false;
    this.live.cue = this.benchCue;
    this.showMeter();
    if (this.vessel) this.vessel.s.level = this.level0;
  }

  close() {
    this.rise(1);
    super.close();
  }
}

/* ------------------------------------------------------------------ tipping one vessel into another */

export class TransferSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    this.p = 0;
    this.tilt = 0;
    this.fast = 0;
    this.glug = 0;
    this.end = 0;
    /** Seconds since the first liquid left the vessel. */
    this.t = 0;
    this.hold(livePour(runner.scene, this.a.from, this.a.to));
    workOnBench(this);
    this.benchTip = tr('Press and hold the vessel on the bench to tip it; drag away to tip it further. Keep a steady stream until it is empty: too far over and it splashes.', '按住實驗桌上的容器就會傾倒，往外拖傾斜更多。保持穩定的水流直到倒完：傾斜過頭會濺出來。');
  }

  get benchCue() {
    return tr('Hold to pour', '按住倒出');
  }

  showMeter() {
    if (this.live) this.live.meter = { text: `${Math.round(this.p * 100)} %`, frac: this.p, lo: 0.985, hi: 1, over: false };
  }

  setTilt(x) {
    if (this.state !== 'running') return;
    this.tilt = clamp(x);
  }

  get rate() {
    return Math.pow(clamp((this.tilt - 0.2) / 0.8), 1.7);
  }

  tick(dt) {
    const f = this.rate;
    this.live.tilt += (this.tilt - this.live.tilt) * Math.min(1, dt * 12);
    this.live.flow = f;
    this.showMeter();
    loop('pour', f > 0 ? 0.35 + f * 0.65 : 0, 0.8 + f * 0.7);
    if (this.p > 0) this.t += dt;
    if (f <= 0) return;
    this.p = Math.min(1, this.p + f * dt / 1.5);
    if (!this.fired && this.p > 0.12) {
      // from here on the experiment's own effects move the liquid across
      this.fired = true;
      this.end = this.r.applyEffects(this.st.effects);
    }
    this.glug += dt * (0.6 + f * 2.4);
    if (this.glug > 1 && f > 0.3) {
      this.glug = 0;
      sfx('glug');
    }
    const limit = this.spec.narrow ? 0.6 : 0.85;
    this.fast = f > limit ? this.fast + dt : Math.max(0, this.fast - dt * 2);
    if (this.fast > 0.3) {
      this.fast = -1.2;
      const sc = this.r.scene;
      const m = sc.mouthOf(this.a.to);
      const src = sc.item(this.a.from);
      sc.burst(m.x, m.y, src ? src.s.color : '#cfe8ff', { n: 16, speed: 170 });
      sfx('splash');
      this.slip(tr('Poured too fast: some splashes out and is lost. Tip the vessel more gently.', '倒得太快，有些液體濺出去損失掉了。容器要傾斜得緩一點。'));
    }
    if (this.p >= 1) {
      this.finish(this.slips
        ? { grade: 'ok', actual: tr('some lost in a splash', '濺出損失了一些'), say: tr('Transferred, but with some lost in the splash: that lowers your yield.', '已倒入，但濺出損失了一些，產率會因此降低。') }
        : { grade: 'great', actual: tr('all transferred', '完全倒入'), say: '' });
    }
  }

  get targetText() {
    return tr('pour it all across', '全部倒入');
  }

  /** The fraction that arrived, and how long the pour took. */
  get measured() {
    return { value: Math.max(0.6, 1 - 0.05 * this.slips), target: 1, time: this.t };
  }

  async auto() {
    if (!this.fired) {
      this.fired = true;
      this.end = this.r.applyEffects(this.st.effects);
    }
    await super.auto();
  }
}

/* ------------------------------------------------------------------ stirring */
/** Hand speed that mixes without throwing liquid out, in widths of a fingertip's sweep (75 CSS px) per second. */
export const STIR = { lo: 2, hi: 10, max: 14 };

export class StirSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    this.p = 0;
    /** What the hand is doing right now, and the smoothed speed the liquid feels. */
    this.raw = 0;
    this.speed = 0;
    this.fast = 0;
    this.end = 0;
    /** A keyboard stroke keeps the hand moving for this long. */
    this.kick = 0;
    /** Seconds since the rod first moved. */
    this.t = 0;
    this.vessel = runner.scene.item(this.a.on);
    this.keepStir = (st.effects || []).some((e) => 'on' in e && e.on === this.a.on && 'stir' in e.set);
    this.hold(liveStir(runner.scene, this.a.on, spec.kind === 'grind'));
    const L = this.live;
    L.cue = tr('Hold the rod and go round and round', '按住玻璃棒繞圈');
    this.benchTip = tr('Hold the stirring rod and go round and round. Keep the speed in the green band: too slow does nothing, too fast throws liquid out.', '按住玻璃棒繞圈攪拌。速度保持在綠色範圍內：太慢沒有效果，太快會把液體甩出去。');
    let last = { x: 0, y: 0, t: 0 };
    let from = { x: 0, y: 0 };
    L.grips = [{
      id: 'rod', name: tr('Stir: press the space bar steadily', '攪拌：有節奏地按空白鍵'), at: () => L.spot(), hit: (x, y) => L.onRod(x, y),
      press: () => {
        L.held = true;
        L.cue = '';
        last = { x: 0, y: 0, t: performance.now() };
        from = { x: L.x, y: L.y };
      },
      drag: (dx, dy) => {
        const now = performance.now();
        const dt = Math.max(0.008, (now - last.t) / 1000);
        this.move(from.x + dx / 44, from.y + dy / 44, Math.hypot(dx - last.x, dy - last.y) / 75 / dt);
        last = { x: dx, y: dy, t: now };
      },
      release: () => {
        L.held = false;
      },
      key: () => this.stroke(),
    }];
    this.showMeter();
  }

  showMeter() {
    if (!this.live) return;
    const v = this.speed;
    const how = v < 0.4 ? '' : v < STIR.lo ? tr(' · too slow', '・太慢') : v > STIR.hi ? tr(' · too hard', '・太猛') : tr(' · steady', '・穩定');
    this.live.meter = { text: tr(`Mixed ${Math.round(this.p * 100)} %${how}`, `已混勻 ${Math.round(this.p * 100)} %${how}`), frac: v / STIR.max, lo: STIR.lo / STIR.max, hi: STIR.hi / STIR.max, over: v > STIR.hi };
  }

  /**
   * The hand moved the rod.
   * @param {number} x across the vessel, −1 … 1
   * @param {number} y −1 … 1
   * @param {number} speed see STIR
   */
  move(x, y, speed) {
    if (this.state !== 'running') return;
    this.live.x = Math.max(-1, Math.min(1, x));
    this.live.y = Math.max(-1, Math.min(1, y));
    this.raw = Math.min(30, speed);
  }

  /** One steady stroke, for the keyboard. */
  stroke() {
    if (this.state !== 'running') return;
    this.live.cue = '';
    this.live.x = this.live.x > 0 ? -0.8 : 0.8;
    this.raw = 6;
    this.kick = 0.45;
  }

  /** How fast the hand is going, smoothed. @param {number} dt */
  feel(dt) {
    this.speed += (this.raw - this.speed) * Math.min(1, dt * 7);
    // a hand that stops sends no more movement: its speed dies away by itself
    if (this.kick > 0) this.kick -= dt;
    else this.raw *= Math.pow(0.004, dt);
    return this.speed;
  }

  tick(dt) {
    const v = this.feel(dt);
    if (this.vessel) this.vessel.s.stir = clamp(v / STIR.hi);
    this.showMeter();
    if (v > 0.4 || this.p > 0) this.t += dt;
    if (v >= STIR.lo && v <= STIR.hi) this.p = Math.min(1, this.p + dt / 3);
    if (!this.fired && this.p > 0.1) {
      // from here on the experiment's own effects show what the stirring does
      this.fired = true;
      this.end = this.r.applyEffects(this.st.effects);
    }
    this.fast = v > STIR.hi ? this.fast + dt : Math.max(0, this.fast - dt * 2);
    if (this.fast > 0.45) {
      this.fast = -1;
      const sc = this.r.scene;
      const m = sc.mouthOf(this.a.on);
      sc.burst(m.x, m.y, this.vessel ? this.vessel.s.color : '#cfe8ff', { n: 14, speed: 150 });
      sfx('splash');
      sfx('clink');
      this.slip(tr('Stirred too hard: some of the liquid is thrown out. Slow, even strokes are enough.', '攪拌得太猛，有些液體被甩出來了。緩慢而均勻地攪拌就夠了。'));
    }
    if (this.p >= 1) {
      this.finish(this.slips
        ? { grade: 'ok', actual: tr('stirred too hard: some splashed out', '攪拌太猛，濺出了一些'), say: tr('Mixed, but some of the liquid was splashed out on the way.', '已經混勻，但過程中濺出了一些液體。') }
        : { grade: 'great', actual: tr('evenly stirred', '攪拌均勻'), say: '' });
    }
  }

  get targetText() {
    return tr('stir steadily', '穩定攪拌');
  }

  /** The fraction of the liquid still in the vessel, and how long the stirring took. */
  get measured() {
    return { value: Math.max(0.7, 1 - 0.04 * this.slips), target: 1, time: this.t };
  }

  async auto() {
    if (!this.fired) {
      this.fired = true;
      this.end = this.r.applyEffects(this.st.effects);
    }
    await super.auto();
  }

  close() {
    if (this.vessel && !this.keepStir) this.r.scene.set(this.a.on, { stir: 0 }, 0.7);
    super.close();
  }
}

/** Grinding a solid with a pestle: the same movement, and the lumps break up as it goes on. */
export class GrindSkill extends StirSkill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const id = this.a.on;
    this.prog = new Progress(runner.scene, st.effects, (e) => runner.applyEffects([{ ...e, delay: 0 }]), (item, key) => item === id && key === 'solidKind');
    this.was = this.vessel.s.solidKind;
    /** What the lumps turn into, half-way through. */
    this.fine = this.was;
    for (const e of st.effects || []) if ('on' in e && e.on === id && e.set.solidKind) this.fine = e.set.solidKind;
    this.crunch = 0;
    const L = this.live;
    L.cue = tr('Hold the pestle and grind round and round', '按住杵繞圈研磨');
    L.grips[0].name = tr('Grind: press the space bar steadily', '研磨：有節奏地按空白鍵');
    this.benchTip = tr('Hold the pestle and go round and round until there are no lumps left. Too hard and pieces jump out of the mortar.', '按住杵繞圈研磨，直到沒有顆粒為止。太用力的話，碎片會跳出研缽。');
    this.showMeter();
  }

  showMeter() {
    if (!this.live) return;
    const v = this.speed;
    const how = v < 0.4 ? '' : v < STIR.lo ? tr(' · too slow', '・太慢') : v > STIR.hi ? tr(' · too hard', '・太猛') : '';
    this.live.meter = { text: tr(`Ground ${Math.round(this.p * 100)} %${how}`, `已磨細 ${Math.round(this.p * 100)} %${how}`), frac: this.p, lo: 0.985, hi: 1, over: v > STIR.hi };
  }

  tick(dt) {
    const v = this.feel(dt);
    if (v >= STIR.lo && v <= STIR.hi) this.p = Math.min(1, this.p + dt / 3.4);
    this.prog.at(this.p);
    this.vessel.s.solidKind = this.p < 0.5 ? this.was : this.fine;
    this.showMeter();
    this.crunch -= dt * v;
    if (v > STIR.lo && this.crunch <= 0) {
      this.crunch = 1.1;
      sfx('grains');
    }
    this.fast = v > STIR.hi ? this.fast + dt : Math.max(0, this.fast - dt * 2);
    if (this.fast > 0.45) {
      this.fast = -1;
      const sc = this.r.scene;
      const m = sc.mouthOf(this.a.on);
      sc.burst(m.x, m.y, this.vessel.s.solidColor, { n: 12, speed: 150 });
      sfx('clink');
      this.slip(tr('Too hard: pieces of the tablets jump out of the mortar and are lost.', '太用力了，藥錠的碎片跳出研缽，損失了一些。'));
    }
    if (this.p >= 1) {
      this.finish(this.slips
        ? { grade: 'ok', actual: tr('ground too hard: some was lost', '研磨太用力，損失了一些'), say: tr('Fine enough, but some of the tablets was lost on the way: the result will be a little low.', '磨得夠細了，但過程中損失了一些藥錠：結果會稍微偏低。') }
        : { grade: 'great', actual: tr('ground to a fine powder', '磨成細粉'), say: '' });
    }
  }

  get targetText() {
    return tr('grind to a powder', '磨成粉末');
  }

  get measured() {
    return null;
  }

  async auto() {
    this.fired = true;
    await super.auto();
  }

  reset() {
    super.reset();
    this.prog.rewind();
    this.vessel.s.solidKind = this.was;
  }

  close() {
    this.prog.at(1);
    this.vessel.s.solidKind = this.fine;
    this.fired = true;
    this.end = 0.3;
    super.close();
  }
}

/* ------------------------------------------------------------------ drops and spatula measures */

export class CountSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const amt = spec.amt;
    this.drops = spec.tool === 'drops';
    this.target = amt.value;
    this.lo = amt.lo ?? amt.value;
    this.hi = amt.hi ?? amt.value;
    /** How far off still counts as usable. */
    this.slack = Math.max(1, Math.round(this.target * 0.25));
    this.n = 0;
    this.held = -1;
    this.squirt = 0;
    this.hold(liveAdd(runner.scene, this.a.to, /** @type {any} */ (runner.reagents.get(this.a.reagent)), this.drops ? 'drops' : 'powder'));
    // worked on the bench itself: a press on the dropper (or the spatula) is a squeeze
    const L = this.live;
    L.cue = this.benchCue;
    L.grips = [{ id: 'squeeze', name: this.benchCue, at: () => L.spot(), hit: (x, y) => L.hit(x, y), press: () => this.press(), release: () => this.release() }];
    this.tally();
    this.benchTip = this.drops
      ? tr(`Tap the dropper on the bench: one short tap, one drop (${this.targetText}). Hold it down and the liquid runs in as a stream.`, `點實驗桌上的滴管：點一下滴一滴（${this.targetText}）。按住不放，溶液會變成一道水流衝進去。`)
      : tr(`Tap the spatula on the bench: each tap tips in one level measure (${this.targetText}).`, `點實驗桌上的藥匙：每點一下加入一平匙（${this.targetText}）。`);
  }

  get benchCue() {
    return this.drops ? tr('Tap: one drop', '點一下滴一滴') : tr('Tap: one measure', '點一下加一匙');
  }

  /** The count shown beside the dropper. */
  tally() {
    if (this.live) this.live.count = { n: this.n, of: this.lo === this.hi ? String(this.lo) : `${this.lo}–${this.hi}`, over: this.n > this.hi };
  }

  one() {
    this.n++;
    this.idle = 0;
    if (this.drops) {
      this.live.drop();
      this.live.fill = Math.max(0.2, 1 - this.n * 0.06);
      sfx('drop');
    } else {
      this.live.scatter(10);
      this.live.tilt = 1;
      sfx('grains');
    }
    this.tally();
  }

  /** The teat is squeezed (or the spatula tipped). Holding it down keeps the liquid coming. */
  press() {
    if (this.state !== 'running' || this.held >= 0) return;
    this.held = 0;
    this.squirt = 0;
    this.live.pressed = true;
    this.live.cue = '';
    this.one();
  }

  release() {
    this.held = -1;
    if (this.live) {
      this.live.flow = 0;
      this.live.pressed = false;
    }
  }

  tick(dt) {
    if (!this.drops) this.live.tilt = Math.max(0, this.live.tilt - dt * 3);
    if (this.held >= 0) {
      this.held += dt;
      this.idle = 0;
      if (this.held > 0.45) {
        // squeezed too long: it runs out in a stream
        if (this.drops) this.live.flow = 0.6;
        this.squirt += dt;
        if (this.squirt > 0.11) {
          this.squirt = 0;
          this.one();
        }
      }
      return;
    }
    this.idle += dt;
    if (this.n >= this.lo && this.idle > 1.15) this.judge();
  }

  get measured() {
    return { value: this.n, target: this.lo, hi: this.hi, drops: !!this.drops };
  }

  word(n) {
    return this.drops ? tr(`${n} drop${n === 1 ? '' : 's'}`, `${n} 滴`) : tr(`${n} spatula measure${n === 1 ? '' : 's'}`, `${n} 匙`);
  }

  judge() {
    if (this.state !== 'running') return;
    const n = this.n;
    const got = this.word(n);
    if (n < this.lo - this.slack || n === 0) return void this.r.toast('warn', tr(`Only ${got} so far. The step needs ${this.targetText}.`, `目前只加了 ${got}。這個步驟需要 ${this.targetText}。`));
    if (n >= this.lo && n <= this.hi) return void this.finish({ grade: 'great', actual: got, say: tr(`Exactly ${got}.`, `剛好 ${got}。`) });
    if (n < this.lo) return void this.finish({ grade: 'ok', actual: got, say: tr(`${got} is fewer than the method asks for (${this.targetText}).`, `${got}，比步驟要求的（${this.targetText}）少。`) });
    if (n <= this.hi + this.slack) {
      return void this.finish({
        grade: 'ok', actual: got,
        say: this.drops
          ? tr(`${got} went in, not ${this.targetText}. Squeeze and let go once for each drop.`, `加了 ${got}，不是 ${this.targetText}。每一滴都要輕壓一下就放開。`)
          : tr(`${got} went in, not ${this.targetText}.`, `加了 ${got}，不是 ${this.targetText}。`),
      });
    }
    this.finish({
      grade: 'bad', actual: got,
      say: this.drops
        ? tr(`${got} went in instead of ${this.targetText}: you squeezed the teat for too long and it ran in as a stream.`, `加進了 ${got}，而不是 ${this.targetText}：滴管壓得太久，溶液變成一道水流衝進去了。`)
        : tr(`${got} went in instead of ${this.targetText}: far too much.`, `加進了 ${got}，而不是 ${this.targetText}：多太多了。`),
    });
  }

  reset() {
    super.reset();
    this.n = 0;
    this.held = -1;
    this.live.fill = 1;
    this.live.flow = 0;
    this.live.pressed = false;
    this.live.cue = this.benchCue;
    this.tally();
  }
}

/* ------------------------------------------------------------------ weighing out a solid */

export class WeighSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const amt = spec.amt;
    this.target = amt.value;
    this.exact = !amt.about && amt.decimals >= 2;
    this.great = this.exact ? Math.max(0.01, this.target * 0.012) : this.target * 0.07;
    this.okay = this.exact ? Math.max(0.03, this.target * 0.05) : this.target * 0.2;
    this.dp = Math.max(2, amt.decimals);
    this.m = 0;
    this.tip = 0;
    this.sound = 0;
    /** Since when the spatula has been under the finger (ms), or 0. */
    this.since = 0;
    this.hold(liveAdd(runner.scene, this.a.to, /** @type {any} */ (runner.reagents.get(this.a.reagent)), 'powder'));
    // what stands on a balance is weighed on it: the display counts up from zero while the solid goes in
    const sc = runner.scene;
    let it = sc.item(this.a.to);
    while (it && it.def.kind !== 'balance') it = it.parent && sc.item(it.parent);
    this.balance = it || null;
    this.places = it ? (String(it.s.reading).split('.')[1] || '').length || this.dp : this.dp;
    const L = this.live;
    L.cue = this.benchCue;
    L.grips = [{
      id: 'spatula', name: tr('Tap: a few grains. Hold: tip it in', '點一下加一點，按住持續倒'), at: () => L.spot(), hit: (x, y) => L.hit(x, y),
      press: () => {
        L.pressed = true;
        L.cue = '';
        this.since = performance.now();
      },
      release: () => {
        L.pressed = false;
        if (this.since && this.tip <= 0) this.tap();
        this.since = 0;
        this.tipping(false);
      },
    }];
    this.benchTip = tr(`Tap the spatula for a few grains; hold it to tip the solid in steadily. Stop at ${this.targetText}, and take a little out if it is too much.`, `點一下藥匙加一點點，按住就持續倒入。到 ${this.targetText} 停手；加太多就取出一些。`);
    this.showMeter();
  }

  get benchCue() {
    return tr('Hold to tip in, tap for a little', '按住倒入，點一下加一點');
  }

  showMeter() {
    if (!this.live) return;
    this.live.meter = {
      text: `${num(this.m, this.dp)} / ${this.fmt(this.target)}`,
      frac: this.m / this.target / 1.5, lo: (this.target - this.great) / this.target / 1.5, hi: (this.target + this.great) / this.target / 1.5,
      over: this.m > this.target + this.great,
    };
    if (this.balance) this.balance.s.reading = this.m.toFixed(this.places);
  }

  get pads() {
    const d = this.m - this.target;
    const out = [];
    if (d > this.great) out.push({ id: 'less', label: tr('Take a little out', '取出一些'), run: () => this.remove() });
    if (Math.abs(d) <= this.okay) out.push({ id: 'ok', label: tr('Record this mass', '記錄這個質量'), run: () => this.judge(), primary: true });
    return out;
  }

  /** One tap of the spatula: a few grains. */
  tap() {
    if (this.state !== 'running') return;
    this.m += this.target * (0.012 + Math.random() * 0.03);
    this.idle = 0;
    this.live.scatter(4);
    this.live.tilt = 0.6;
    sfx('tick');
  }

  /** Tip the spatula (true) or hold it level (false). */
  tipping(on) {
    if (this.state !== 'running') return;
    this.tip = on ? Math.max(this.tip, 0.01) : 0;
  }

  /** Take a little back out. */
  remove() {
    if (this.state !== 'running' || this.m <= 0) return;
    this.m = Math.max(0, this.m - this.target * (0.03 + Math.random() * 0.05));
    this.idle = 0;
    sfx('tick');
  }

  tick(dt) {
    // a finger that stays on the spatula tips it; a short tap only shakes a few grains off
    if (this.since && this.tip <= 0 && performance.now() - this.since > 230) this.tipping(true);
    this.showMeter();
    if (this.tip > 0) {
      // the longer the spatula stays tipped the faster the powder slides off
      this.tip = Math.min(1, this.tip + dt * 0.9);
      this.m += this.target * (0.12 + this.tip * 0.75) * dt;
      this.idle = 0;
      this.live.tilt = 1;
      this.sound += dt;
      if (this.sound > 0.13) {
        this.sound = 0;
        this.live.scatter(5);
        sfx('grains');
      }
      return;
    }
    this.live.tilt = Math.max(0, this.live.tilt - dt * 3);
    this.idle += dt;
    if (this.m > 0 && !this.since && this.idle > 1.3 && Math.abs(this.m - this.target) <= this.great) this.judge();
  }

  fmt(v) {
    return `${num(v, this.dp)} g`;
  }

  get measured() {
    return { value: Number(this.m.toFixed(Math.max(2, this.spec.amt.decimals || 0))), target: this.target };
  }

  judge() {
    if (this.state !== 'running') return;
    const d = this.m - this.target;
    const got = this.fmt(this.m);
    if (Math.abs(d) <= this.great) {
      sfx('beep');
      return void this.finish({ grade: 'great', actual: got, say: tr(`${got} on the balance: accurately weighed.`, `天平讀數 ${got}：秤得很準。`) });
    }
    if (Math.abs(d) <= this.okay) {
      return void this.finish({ grade: 'ok', actual: got, say: d > 0
        ? tr(`${got} is slightly more than ${this.targetText}. In the lab, record the mass you actually used.`, `${got}，比 ${this.targetText} 稍多。在實驗室裡，要記錄實際使用的質量。`)
        : tr(`${got} is slightly less than ${this.targetText}. In the lab, record the mass you actually used.`, `${got}，比 ${this.targetText} 稍少。在實驗室裡，要記錄實際使用的質量。`) });
    }
    this.r.toast('warn', d > 0
      ? tr(`${got} is too much. Take a little out and try again.`, `${got} 太多了。取出一些再試。`)
      : tr(`${got} is not enough yet. Add more.`, `${got} 還不夠。再加一些。`));
  }

  reset() {
    super.reset();
    this.m = 0;
    this.since = 0;
    this.live.cue = this.benchCue;
    this.showMeter();
  }
}

/* ------------------------------------------------------------------ bringing a meniscus to the mark */

/** A press shorter than this (ms) is a tap: one drop. */
const TAP = 230;

export class MeniscusSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    this.pipette = !!spec.pipette;
    /** Liquid can be let back out (pipette, burette tap); a volumetric flask cannot be un-filled. */
    this.lower = !!spec.lower;
    /** Height of the bottom of the meniscus above the mark, in mm. */
    this.h = this.pipette ? -26 : SHORT;
    this.h0 = this.h;
    this.dir = 0;
    this.speed = 0;
    const sc = runner.scene;
    const water = { name: '', color: '#cfe8ff', form: 'liquid' };
    const r = /** @type {any} */ (runner.reagents.get(this.a.reagent) || runner.reagents.get('water') || water);
    this.color = r.color;
    if (this.pipette) {
      this.hold(liveDraw(sc, this.a.to, r));
      const L = this.live;
      L.grips = [
        this.valve('S', tr('S: draw up', 'S：吸取'), () => L.S(), 1),
        this.valve('E', tr('E: let out', 'E：放液'), () => L.E(), -1),
      ];
      this.benchTip = tr('Hold S to draw the liquid up past the yellow mark, then let it down with E until the bottom of the meniscus sits on the line. A tap on E lets out one drop. Do not draw it into the filler.', '按住 S 把溶液吸到黃色刻度線以上，再按 E 慢慢放，讓彎月面的最低點落在線上。點一下 E 只放一滴。不要把溶液吸進吸球。');
      if (L.extent) sc.resize();
    } else {
      const id = this.a.to || this.a.on;
      this.vessel = sc.item(id);
      /** `level` with the meniscus on the mark, and what a millimetre changes it by. */
      this.level1 = spec.short ? spec.short.level : this.vessel ? this.vessel.s.level : 1;
      this.perMm = levelPerMm(this.vessel);
      this.hold(liveLevel(sc, id, r, this.level1));
      const L = this.live;
      L.grips = [this.valve('tool', this.lower ? tr('Pour in from the bottle', '從瓶子倒入') : tr('Add from the dropper', '用滴管加入'), () => L.spot(), 1)];
      if (this.lower) L.grips.push(this.valve('tap', tr('Open the tap', '打開活栓'), () => L.tap(), -1));
      this.benchTip = this.lower
        ? tr('Hold the bottle to pour in, tap it for one drop. Too high? Press the tap to let some out. Bring the bottom of the meniscus exactly onto the yellow mark.', '按住瓶子倒入，點一下加一滴。太高了就按活栓放掉一些。讓彎月面的最低點正好落在黃色刻度線上。')
        : tr('Tap the dropper for one drop, hold it for a stream. Bring the bottom of the meniscus exactly onto the yellow mark, finishing drop by drop. Past the mark, the solution is ruined.', '點一下滴管加一滴，按住會連續流出。讓彎月面的最低點正好落在黃色刻度線上，最後要一滴一滴地加。一旦超過，這瓶溶液就報廢了。');
      this.sync();
    }
    this.advise();
  }

  /**
   * A valve, a bottle or a dropper under the finger: held it keeps going, a short tap is one drop.
   * @param {string} id @param {string} name @param {() => {x: number, y: number}} at @param {number} dir
   */
  valve(id, name, at, dir) {
    const sc = this.r.scene;
    const L = this.live;
    let t0 = 0;
    const on = {
      press: () => {
        if (this.state !== 'running') return;
        t0 = performance.now();
        L.held = id;
        this.idle = 0;
        this.move(dir);
      },
      release: () => {
        const short = performance.now() - t0 < TAP;
        L.held = '';
        this.move(0);
        if (short) this.nudge(dir);
      },
    };
    if (id === 'tool') return { id, name, at, hit: (/** @type {number} */ x, /** @type {number} */ y) => L.onTool(x, y), ...on };
    return roundGrip(sc, id, name, at, id === 'tap' ? 34 : 22, on);
  }

  /** What to do next, said where it is done. */
  advise() {
    const L = this.live;
    if (!L) return;
    const h = this.h;
    const mm = Math.abs(h).toFixed(1);
    const good = Math.abs(h) <= 0.6;
    L.note = h < -11
      ? { text: tr('below the mark', '還沒到標線'), tone: 'plain' }
      : good ? { text: tr('on the mark', '對準標線'), tone: 'good' }
        : h < 0 ? { text: tr(`${mm} mm below`, `低 ${mm} mm`), tone: 'plain' } : { text: tr(`${mm} mm above`, `高 ${mm} mm`), tone: h > 8 ? 'bad' : 'plain' };
    if (good && !this.dir) {
      L.cue = '';
      return;
    }
    if (this.pipette) {
      const down = h > 0;
      L.cueOn = down ? 'E' : 'S';
      L.cue = down ? (h > 3 ? tr('Hold E: let it down', '按住 E 放下來') : tr('Tap E: one drop', '點 E 放一滴')) : h < -3 ? tr('Hold S: draw up', '按住 S 吸上來') : tr('Tap S: a little more', '點 S 再吸一點');
    } else {
      const down = h > 0 && this.lower;
      L.cueOn = down ? 'tap' : 'tool';
      L.cue = h > 0 && !this.lower ? '' : down ? tr('Press: let some out', '按這裡放掉一些') : h < -4 ? (this.lower ? tr('Hold to pour', '按住倒入') : tr('Hold to run in', '按住流入')) : tr('Tap: one drop', '點一下加一滴');
    }
  }

  /** The level drawn in the vessel is the one in the magnifying glass. */
  sync() {
    if (this.vessel) this.vessel.s.level = clamp(this.level1 + this.h * this.perMm, 0, 1.15);
  }

  get pads() {
    // judged by itself once it is right; close is for the student to decide
    const d = Math.abs(this.h);
    return d <= 1.8 && !this.dir ? [{ id: 'ok', label: tr('It is on the mark', '對準刻度了'), run: () => this.judge(), primary: true }] : [];
  }

  /** +1 fills, −1 lets liquid out, 0 stops. */
  move(dir) {
    if (this.state !== 'running') return;
    if (dir < 0 && !this.lower) return;
    this.dir = dir;
    this.speed = 0;
    this.idleAt = performance.now();
  }

  /** A single drop in (or touched off). */
  nudge(dir) {
    if (this.state !== 'running' || (dir < 0 && !this.lower)) return;
    this.h += dir * 0.35;
    this.idle = 0;
    if (this.live && this.live.tool && dir > 0) this.live.tool.drop && this.live.tool.drop();
    sfx('drop');
  }

  tick(dt) {
    if (this.dir) {
      // the level speeds up the longer the control is held: the last few millimetres need short touches
      this.speed = Math.min(1, this.speed + dt * 1.6);
      const top = this.dir > 0 ? (this.pipette ? 17 : 9) : 5;
      this.h += this.dir * (1.2 + top * this.speed) * dt;
      loop('trickle', 0.5 + this.speed * 0.5);
    } else loop('trickle', 0);
    this.h = Math.max(this.h0, this.h);
    const L = this.live;
    if (this.pipette) {
      L.h = this.h;
      L.fill = clamp((this.h - this.h0) / -this.h0);
      L.flow = this.dir < 0 ? 1 : 0;
    } else {
      L.h = this.h;
      const in_ = this.dir > 0 && performance.now() - this.idleAt > TAP;
      L.tool.pressed = this.dir > 0;
      L.tool.tilt += ((this.dir > 0 ? 0.62 : 0) - L.tool.tilt) * Math.min(1, dt * 12);
      L.tool.flow = in_ ? 0.25 + this.speed * 0.4 : 0;
      L.open += ((this.dir < 0 ? 0.35 + this.speed * 0.65 : 0) - L.open) * Math.min(1, dt * 14);
      this.sync();
    }
    this.advise();
    if (this.pipette && this.h > 13) {
      this.dir = 0;
      L.held = '';
      this.finish({ grade: 'bad', actual: tr('into the filler', '吸進安全吸球'), say: tr('You drew the liquid right up into the pipette filler. The filler is now contaminated and has to be cleaned.', '你把溶液一路吸進安全吸球裡了。吸球受到污染，必須清洗。') });
      return;
    }
    if (!this.lower && this.h > 9) {
      this.dir = 0;
      this.judge();
      return;
    }
    // left alone on the mark, it is on the mark
    this.idle = this.dir ? 0 : this.idle + dt;
    if (!this.dir && this.idle > 1.3 && Math.abs(this.h) <= 0.6) this.judge();
  }

  /** A pipette reports the volume it delivered; a mark that is filled to reports the height above it, in mm. */
  get measured() {
    const amt = this.spec.amt;
    if (this.pipette && amt && amt.value) return { value: amt.value * (1 + 0.0008 * this.h), target: amt.value, pipette: true, h: this.h };
    return { value: this.h, target: 0, fill: true, h: this.h };
  }

  judge() {
    if (this.state !== 'running') return;
    this.dir = 0;
    loop('trickle', 0);
    const h = this.h;
    const mm = `${num(Math.abs(h), 1)} mm`;
    if (h < -1.8) return void this.r.toast('warn', tr(`The meniscus is still ${mm} below the mark.`, `彎月面還在刻度線下方 ${mm}。`));
    if (Math.abs(h) <= 0.6) return void this.finish({ grade: 'great', actual: tr('on the mark', '對準刻度線'), say: tr('The bottom of the meniscus sits exactly on the mark.', '彎月面的最低點正好落在刻度線上。') });
    if (Math.abs(h) <= 1.8) {
      return void this.finish({ grade: 'ok', actual: h > 0 ? tr(`${mm} above the mark`, `高於刻度線 ${mm}`) : tr(`${mm} below the mark`, `低於刻度線 ${mm}`), say: h > 0
        ? tr(`The meniscus is ${mm} above the mark, so the volume is slightly too large.`, `彎月面高於刻度線 ${mm}，體積會稍微偏大。`)
        : tr(`The meniscus is ${mm} below the mark, so the volume is slightly too small.`, `彎月面低於刻度線 ${mm}，體積會稍微偏小。`) });
    }
    if (this.lower) return void this.r.toast('warn', tr(`The meniscus is ${mm} above the mark. Let a little out.`, `彎月面高於刻度線 ${mm}。放掉一點。`));
    this.finish({ grade: 'bad', actual: tr(`${mm} above the mark`, `高於刻度線 ${mm}`), say: tr(`You went ${mm} past the mark. Liquid cannot be taken back out without changing the concentration, so the solution has to be made again.`, `超過刻度線 ${mm}。把液體倒掉會改變濃度，所以這瓶溶液必須重新配製。`) });
  }

  reset() {
    super.reset();
    this.h = this.h0;
    this.dir = 0;
    if (this.pipette) this.live.fill = 0;
    else this.sync();
    this.live.held = '';
    this.advise();
  }

  close() {
    if (this.pipette && this.live) this.live.fill = 1;
    if (!this.pipette && this.perfect) this.h = 0;
    this.sync();
    super.close();
  }
}

/* ------------------------------------------------------------------ controlling the heat */

export class HeatSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    this.band = /** @type {[number, number]} */ (spec.band);
    this.dial = 0.15;
    this.temp = 0.12;
    this.p = 0;
    this.over = 0;
    this.heater = runner.scene.item(spec.heater);
    this.flame = !!spec.flame;
    if (this.heater) this.heater.s.on = 0.3;
    this.hold(liveKnob(runner.scene, spec.heater, {
      name: this.flame ? tr('Gas tap: turn with the arrow keys', '瓦斯開關：用方向鍵轉動') : tr('Power dial: turn with the arrow keys', '功率旋鈕：用方向鍵轉動'),
      get: () => this.dial,
      set: (x) => this.setDial(x),
      step: 0.04,
    }));
    const L = this.live;
    L.show = runner.itemsOf(st);
    L.cue = this.flame ? tr('Turn the gas tap', '轉動瓦斯開關') : tr('Turn the dial', '轉動旋鈕');
    this.benchTip = tr('Turn the knob until the temperature is in the green band, and keep it there. It lags behind the knob, so make small changes and wait.', '轉動旋鈕，把溫度帶進綠色範圍並保持住。溫度的變化比旋鈕慢，所以每次只轉一點，然後等一下。');
    this.showMeter();
  }

  showMeter() {
    if (!this.live) return;
    const [lo, hi] = this.band;
    const t = this.temp;
    const how = t < lo ? tr('too cool', '溫度太低') : t > hi ? tr('too hot', '溫度太高') : tr('in range', '溫度適當');
    this.live.text = `${this.flame ? tr('Gas', '瓦斯') : tr('Power', '功率')} ${Math.round(this.dial * 100)} %`;
    this.live.meter = { text: `${how} · ${Math.round(this.p * 100)} %`, frac: t / 1.15, lo: lo / 1.15, hi: hi / 1.15, over: t > hi };
  }

  /** Gas tap or power dial, 0–1. */
  setDial(x) {
    if (this.state !== 'running') return;
    this.dial = clamp(x);
  }

  tick(dt) {
    this.temp += (Math.pow(this.dial, 1.15) * 1.12 - this.temp) * dt * 0.75;
    if (this.heater) this.heater.s.on = 0.22 + this.dial * 0.85;
    const [lo, hi] = this.band;
    this.showMeter();
    if (this.temp >= lo && this.temp <= hi) this.p = Math.min(1, this.p + dt / 3.2);
    this.over = this.temp > hi + 0.07 ? this.over + dt : 0;
    loop('sizzle', this.temp > hi ? clamp((this.temp - hi) * 6) : 0);
    if (this.over > 1.1) {
      this.over = 0;
      this.p = 0;
      this.temp -= 0.2;
      const sc = this.r.scene;
      const m = sc.mouthOf(this.spec.heater);
      sc.burst(m.x, m.y - 60, '#fff3d6', { n: 18, speed: 210, up: 2.6 });
      sc.shakeAmt = Math.max(sc.shakeAmt, 0.5);
      sfx('splash');
      sfx('hiss');
      this.slip(this.flame
        ? tr('Too hot: the contents spit. Turn the gas down and bring the heat up gradually.', '溫度太高，內容物噴濺出來了。把瓦斯關小，慢慢把溫度升上去。')
        : tr('Too hot: it bumps and spits. Turn the hotplate down and heat gradually.', '溫度太高，發生突沸噴濺。把加熱板調低，慢慢加熱。'), 3);
    }
    if (this.p >= 1) {
      this.finish(this.slips
        ? { grade: 'ok', actual: tr('overheated on the way', '中途過熱'), say: tr('Heated, but it overheated on the way. Small changes to the dial and patience give a steady temperature.', '加熱完成，但中途過熱了。每次只調一點並耐心等待，溫度才會穩定。') }
        : { grade: 'great', actual: tr('held steady', '溫度穩定'), say: tr('Steady heat, held in the right range.', '火力穩定，溫度一直保持在適當的範圍。') });
    }
  }

  get targetText() {
    return tr('steady heat', '穩定加熱');
  }

  close() {
    if (this.heater) this.r.scene.set(this.spec.heater, { on: this.spec.final }, 0.4);
    super.close();
  }
}
