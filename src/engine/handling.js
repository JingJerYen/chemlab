// @ts-check
// Hands-on technique, second part: what is taken into the hands (see held.js). Shaking and venting a
// separating funnel, inverting a volumetric flask, shaking a tube, running a layer off, rinsing with a wash
// bottle, and bringing a splint or a wire loop to where it is wanted.
import { tr, sourcesOf } from '../lang.js';
import { loop, sfx } from './audio.js';
import { clamp, parseColor } from './color.js';
import { liveCollar, liveDrain, liveHeld, liveReach, liveRinse, liveShaken, liveSpot } from './held.js';
import { roundGrip } from './handson.js';
import { PAPERS } from './actors.js';
import { Progress, Skill } from './skill.js';

/** The English title of a step, in small letters: what a step calls for is read from it. @param {import('../types').Step} st */
const titleOf = (st) => (sourcesOf(st.title)[0] || st.title).toLowerCase();

/**
 * Which of these operations, if any, a `tap` or a `use` step calls for.
 * @param {import('./runner.js').Runner} runner
 * @param {import('../types').Step} st
 */
export function handlingFor(runner, st) {
  const a = /** @type {any} */ (st.action);
  if (a.type === 'wait') {
    // minutes that are spent swirling one flask are spent with that flask in the hand
    if (!/^(keep )?(swirl|shak)/.test(titleOf(st))) return null;
    const moved = [...new Set((st.effects || []).map((e) => ('on' in e && Number(e.set.stir) > 0 ? e.on : '')).filter(Boolean))];
    return moved.length === 1 && runner.scene.item(moved[0]) ? { kind: 'shake', how: 'swirl', when: 'before', then: 'done', id: moved[0] } : null;
  }
  if (a.type !== 'tap' && a.type !== 'use') return null;
  const id = a.item || a.on;
  const it = runner.scene.item(id);
  if (!it) return null;
  const kind = it.def.kind;
  const title = titleOf(st);
  const base = { when: 'before', then: 'done', id };
  const tool = a.type === 'use' ? (runner.tools.get(a.tool) || { icon: a.tool }).icon : '';
  if (a.type === 'tap' || tool === 'stopper') {
    if (kind === 'sepFunnel' && /shak|invert/.test(title)) return { ...base, kind: 'shake', how: 'vent', gentle: /gentl/.test(title) };
    if (kind === 'volumetric' && /invert/.test(title)) return { ...base, kind: 'shake', how: 'invert' };
    if ((kind === 'testTube' || kind === 'boilingTube') && /shak/.test(title)) return { ...base, kind: 'shake', how: 'tube' };
    if (kind === 'flask' && /swirl|shak/.test(title)) return { ...base, kind: 'shake', how: 'swirl' };
  }
  if (a.type === 'tap' && kind === 'burner' && it.s.air < 0.5 && (st.effects || []).some((e) => 'on' in e && e.on === id && Number(e.set.air) > 0.5)) return { ...base, kind: 'collar' };
  if (a.type === 'tap' && (kind === 'sepFunnel' || kind === 'column')) {
    const runs = (st.effects || []).some((e) => 'on' in e && e.on === id && Number(e.set.flow) > 0);
    if (runs) return { ...base, kind: 'drain', how: kind === 'column' ? 'column' : 'funnel' };
  }
  if (tool === 'wash-bottle') return { ...base, kind: 'rinse', little: /little/.test(title) };
  // paper is held in a gas, but a solution is brought to it on a glass rod
  if (tool in PAPERS && !/damp|hold/.test(title)) return { ...base, kind: 'spot', how: tool };
  if (tool in PAPERS || tool === 'splint-lit' || tool === 'splint-glow' || tool === 'loop') return { ...base, kind: 'reach', how: tool };
  return null;
}

/** @param {import('./runner.js').Runner} runner @param {import('../types').Step} st @param {any} spec @returns {Skill | null} */
export function makeHandling(runner, st, spec) {
  switch (spec.kind) {
    case 'shake': return new ShakeSkill(runner, st, spec);
    case 'drain': return new DrainSkill(runner, st, spec);
    case 'rinse': return new RinseSkill(runner, st, spec);
    case 'reach': return new ReachSkill(runner, st, spec);
    case 'spot': return new SpotSkill(runner, st, spec);
    case 'collar': return new CollarSkill(runner, st, spec);
    default: return null;
  }
}

/** Sounds and flashes of a step, set off when the hand gets that far. @param {import('./runner.js').Runner} runner */
const cues = (runner) => (/** @type {any} */ e) => {
  runner.applyEffects([{ ...e, delay: 0 }]);
};

/* ------------------------------------------------------------------ shaking */

/** How fast a hand has to go: hundreds of bench units a second. */
const SHAKE = {
  hard: { lo: 0.9, full: 4.6, hi: 18, max: 20 },
  gentle: { lo: 0.5, full: 1.9, hi: 6.5, max: 9 },
};

/** Inversions that mix a volumetric flask. */
const TURNS = 10;

export class ShakeSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.id = spec.id;
    this.it = sc.item(this.id);
    this.how = /** @type {'vent' | 'invert' | 'tube' | 'swirl'} */ (spec.how);
    this.band = spec.gentle || this.how === 'swirl' ? SHAKE.gentle : SHAKE.hard;
    this.p = 0;
    /** What the hand is doing right now, and the smoothed speed the liquid feels. */
    this.raw = 0;
    this.speed = 0;
    this.kick = 0;
    this.fast = 0;
    /** Pressure in a stoppered funnel: at 1 the stopper goes. */
    this.gas = 0.22;
    this.over = 0;
    this.vents = 0;
    this.let = 0;
    this.wet = 0;
    /** Inversions so far, and whether it is upside down now. */
    this.n = 0;
    this.down = false;
    this.flip = 0;
    /** @type {any} the verdict, while the vessel goes back to its place */
    this.out = null;
    this.rest = 0;
    const byHand = this.how === 'vent' ? ['stopper', 'turbidity', 'turbidityColor', 'bubbles', 'stir'] : ['stopper', 'stir'];
    this.prog = new Progress(sc, st.effects, this.how === 'vent' ? () => {} : cues(runner), (id, key) => id === this.id && byHand.includes(key));
    /** States the hand stands in for, as the step leaves them. */
    this.left = /** @type {Record<string, any>} */ ({});
    for (const e of st.effects || []) {
      if (!('on' in e) || e.on !== this.id) continue;
      for (const key of byHand) if (key in e.set) this.left[key] = /** @type {any} */ (e.set)[key];
    }
    /** How much the pressure rises over the whole of the shaking. A wash with carbonate gives off gas as well. */
    this.fizz = (st.effects || []).some((e) => 'on' in e && e.on === this.id && Number(e.set.bubbles) > 0.3) ? 3 : 2.1;
    if (this.left.stopper) sfx('plop');

    if (this.how === 'vent' || this.how === 'invert') this.hold(liveHeld(sc, this.id));
    else {
      if (this.left.stopper) sc.set(this.id, { stopper: 1 }, 0.1);
      this.hold(liveShaken(sc, this.id, { lift: this.how === 'tube' ? 58 : 12, side: this.how === 'swirl' }));
    }
    const L = this.live;
    if (this.how === 'vent') {
      const cloud = (st.effects || []).map((e) => ('on' in e && e.on === this.id ? e.set.turbidityColor : null)).filter(Boolean).pop();
      L.cloud = cloud || this.it.s.turbidityColor || '#e9edf0';
      L.turn = 2.62;
      L.m = clamp(this.it.s.turbidity);
    }
    if (this.how === 'invert') L.streaks = 1;
    L.cue = this.benchCue;
    L.grips = [this.shaker()];
    if (this.how === 'vent') {
      let t0 = 0;
      L.grips.unshift(roundGrip(sc, 'vent', tr('Open the tap to let the gas out', '打開活栓放氣'), () => L.tap(), 24, {
        press: () => {
          t0 = performance.now();
          this.venting = true;
          this.let = 0;
          L.tapCue = '';
          if (this.gas > 0.08) sfx('whoosh');
          else sfx('click');
        },
        release: () => {
          // a quick touch still opens it for a moment
          this.shutAt = Math.max(performance.now(), t0 + 320);
        },
      }));
    }
    this.venting = false;
    /** @type {number} */
    this.shutAt = 0;
    this.benchTip = this.how === 'vent'
      ? tr('Hold the funnel and shake it up and down. Gas builds up inside: stop and press the tap to let it out before the pressure gets into the red. Vent once more at the end.', '按住分液漏斗上下搖晃。裡面會累積氣體：在壓力進入紅色之前停下來，按活栓放氣。最後還要再放一次氣。')
      : this.how === 'invert'
        ? tr('Hold the flask and drag down to turn it upside down, then back up. One turn over and back counts as one inversion.', '按住容量瓶往下拖，把它倒轉過來，再往上拖回來。一來一回算倒轉一次。')
        : this.how === 'tube'
          ? tr('Hold the tube and shake it up and down.', '按住試管上下搖動。')
          : this.it.s.stopper > 0.5
            ? tr('Hold the flask and swirl it from side to side, until nothing changes any more. Too hard, and it wets the plug.', '按住錐形瓶左右搖晃，直到不再有變化。搖得太用力，溶液會濺濕瓶口的塞子。')
            : tr('Hold the flask and swirl it from side to side. It is open at the top: too hard and it splashes out.', '按住錐形瓶左右搖晃。瓶口是開的，搖得太用力會濺出來。');
    this.showMeter();
  }

  get benchCue() {
    return this.how === 'invert' ? tr('Drag down and back up', '往下拖再拖回來') : this.how === 'swirl' ? tr('Swirl it from side to side', '左右搖晃') : tr('Shake it up and down', '上下搖晃');
  }

  /** The hand on the vessel. @returns {any} */
  shaker() {
    const L = this.live;
    const sc = this.r.scene;
    let last = { x: 0, y: 0, t: 0 };
    return {
      id: 'shake', name: this.how === 'invert' ? tr('Turn it upside down and back', '倒轉一次') : tr('Shake: press the space bar steadily', '搖晃：有節奏地按空白鍵'),
      at: () => L.body(), hit: (/** @type {number} */ x, /** @type {number} */ y) => L.onBody(x, y),
      press: () => {
        L.held = true;
        L.cue = '';
        last = { x: 0, y: 0, t: performance.now() };
      },
      drag: (/** @type {number} */ dx, /** @type {number} */ dy) => {
        if (this.state !== 'running' || this.out) return;
        const u = sc.px(1);
        const now = performance.now();
        const dt = Math.max(0.008, (now - last.t) / 1000);
        const up = dy - last.y;
        this.raw = Math.min(30, (Math.hypot(dx - last.x, up) * u) / 100 / dt);
        last = { x: dx, y: dy, t: now };
        if (this.how === 'invert') {
          // a thumb's travel downwards turns it right over, the same upwards turns it back: wherever on the
          // screen the thumb has got to, and however large the flask is drawn
          L.turn = clamp(L.turn / Math.PI + up / 70) * Math.PI;
          L.hand = { x: clamp(dx * u * 0.3, -16, 16), y: clamp(dy * u * 0.25, -12, 12) };
        } else if (this.how === 'swirl') L.hand = { x: clamp(dx * u, -26, 26), y: -Math.min(6, Math.abs(dy * u) * 0.2) };
        else L.hand = { x: clamp(dx * u * 0.4, -14, 14), y: clamp(dy * u, -34, 34) };
      },
      release: () => {
        L.held = false;
        L.hand = { x: 0, y: 0 };
        if (this.how === 'invert') L.turn = 0;
      },
      key: () => this.stroke(),
    };
  }

  /** One steady stroke, for the keyboard. */
  stroke() {
    if (this.state !== 'running' || this.out) return;
    const L = this.live;
    L.cue = '';
    if (this.how === 'invert') {
      L.turn = Math.PI;
      this.flip = 0.34;
      return;
    }
    const to = (this.how === 'swirl' ? L.hand.x : L.hand.y) > 0 ? -22 : 22;
    L.hand = this.how === 'swirl' ? { x: to, y: 0 } : { x: 0, y: to };
    this.raw = this.band.full * 0.95;
    this.kick = 0.45;
  }

  showMeter() {
    const L = this.live;
    if (!L) return;
    if (this.how === 'invert') {
      L.meter = { text: tr(`Inverted ${this.n} / ${TURNS}`, `已倒轉 ${this.n} / ${TURNS}`), frac: this.n / TURNS, lo: 0.985, hi: 1, over: false };
      return;
    }
    const v = this.speed;
    const B = this.band;
    const slow = v < 0.35 ? '' : v < B.lo ? tr(' · too slow', '・太慢') : v > B.hi ? tr(' · too hard', '・太猛') : '';
    const done = Math.round(this.p * 100);
    L.meter = { text: this.how === 'swirl' ? tr(`Swirled ${done} %${slow}`, `已搖晃 ${done} %${slow}`) : tr(`Mixed ${done} %${slow}`, `已混合 ${done} %${slow}`), frac: this.p, lo: 0.985, hi: 1, over: v > B.hi };
    if (this.how === 'vent') {
      const full = this.gas > 0.75;
      L.gauge = { text: full ? tr('Pressure: vent it!', '壓力太大，快放氣！') : tr('Pressure', '壓力'), frac: this.gas / 1.05, lo: 0, hi: 0.72, over: full };
    }
  }

  tick(dt) {
    const L = this.live;
    if (this.out) {
      L.m = Math.max(0, L.m - dt * 1.2);
      L.shake = 0;
      this.rest -= dt;
      if (this.rest <= 0) {
        const v = this.out;
        this.out = null;
        this.finish(v);
      }
      return;
    }
    this.speed += (this.raw - this.speed) * Math.min(1, dt * 7);
    // a hand that stops sends no more movement: its speed dies away by itself
    if (this.kick > 0) this.kick -= dt;
    else {
      this.raw *= Math.pow(0.004, dt);
      if (!L.held && this.how !== 'invert') L.hand = { x: 0, y: 0 };
    }
    if (this.how === 'invert') this.turning(dt);
    else this.shaking(dt);
    this.showMeter();
  }

  turning(dt) {
    const L = this.live;
    if (this.flip > 0) {
      this.flip -= dt;
      if (this.flip <= 0) L.turn = 0;
    }
    L.shake = clamp(this.speed / 6);
    if (!this.down && L.ang > 2.55) {
      this.down = true;
      sfx('glug');
    } else if (this.down && L.ang < 0.6) {
      this.down = false;
      this.n++;
      this.idle = 0;
      sfx('glug');
      this.p = this.n / TURNS;
      this.prog.at(this.p);
      if (this.n >= TURNS) this.leave({ grade: 'great', actual: tr(`inverted ${this.n} times`, `倒轉 ${this.n} 次`), say: tr('Inverted ten times: the concentration is now the same all through the flask.', '倒轉了十次：整瓶溶液的濃度現在都一樣了。') });
    }
    L.streaks += (1 - this.p - L.streaks) * Math.min(1, dt * 4);
  }

  shaking(dt) {
    const L = this.live;
    const sc = this.r.scene;
    const B = this.band;
    const v = this.speed;
    const eff = v < B.lo ? 0 : clamp((v - B.lo * 0.5) / (B.full - B.lo * 0.5));
    const was = this.p;
    if (v <= B.hi) this.p = Math.min(1, this.p + (eff * dt) / (this.how === 'vent' ? 4.6 : 3.2));
    if (this.p !== was) this.prog.at(this.p);
    L.shake = clamp(v / 7);
    this.fast = v > B.hi ? this.fast + dt : Math.max(0, this.fast - dt * 2);
    if (this.how !== 'vent') {
      if (this.it.kind.vessel) this.it.s.stir = clamp(v / B.full);
      if (this.how === 'swirl' && this.fast > 0.4) {
        this.fast = -1;
        sfx('splash');
        if (this.it.s.stopper > 0.5) this.slip(tr('Swirled too hard: the solution splashes up and wets the plug.', '搖得太用力，溶液濺上來，把瓶口的塞子弄濕了。'));
        else {
          const m = sc.mouthOf(this.id);
          sc.burst(m.x, m.y, this.it.s.color, { n: 14, speed: 150 });
          this.slip(tr('Swirled too hard: some of it splashes out of the open mouth.', '搖得太用力，有些液體從瓶口濺出來了。'));
        }
      }
      if (this.p >= 1) {
        this.finish(this.slips
          ? { grade: 'ok', actual: tr('swirled too hard: some splashed out', '搖得太用力，濺出了一些'), say: tr('Mixed, but some of it was splashed out on the way.', '已經混合，但過程中濺出了一些。') }
          : { grade: 'great', actual: tr('well shaken', '充分搖勻'), say: '' });
      }
      return;
    }
    // the layers break up while it is shaken and begin to part again when it is not
    L.m += (eff > 0.05 ? Math.min(1, 0.45 + eff) - L.m : -L.m) * Math.min(1, dt * (eff > 0.05 ? 5 : 0.35));
    this.gas += (this.p - was) * this.fizz;
    if (this.venting) {
      const out = Math.min(this.gas, dt * 2.3);
      this.gas -= out;
      this.let += out;
      if (this.shutAt && performance.now() >= this.shutAt) {
        this.venting = false;
        this.shutAt = 0;
        if (this.let > 0.12) this.vents++;
        L.tapCue = '';
      }
      // (a funnel that has been let go is still at once, although the liquid in it is not)
      this.wet = v > B.lo && (L.held || this.kick > 0) ? this.wet + dt : 0;
      if (this.wet > 0.25) {
        this.wet = -1;
        const p = L.world(0, 47);
        sc.burst(p.x, p.y, this.it.s.color, { n: 14, speed: 150 });
        sfx('splash');
        this.slip(tr('The tap is open: liquid sprays out of the stem. Close it before you shake.', '活栓還開著，液體從漏斗頸噴出來了。要先關上活栓再搖。'));
      }
    }
    L.open += ((this.venting ? 1 : 0) - L.open) * Math.min(1, dt * 16);
    L.gas = clamp(this.gas * 1.4);
    L.creep = clamp((this.gas - 0.7) / 0.35);
    if (!this.venting) L.tapCue = this.p >= 1 && this.gas > 0.1 ? tr('Vent once more', '最後再放一次氣') : this.gas > 0.55 ? tr('Press to vent', '按這裡放氣') : '';
    if (this.fast > 0.45) {
      this.fast = -1.2;
      this.slip(tr('Shaken too hard: the liquids beat up into an emulsion that hardly separates. Rock it gently.', '搖得太用力，兩種液體打成了很難分層的乳化液。要輕輕搖。'));
    }
    this.over = this.gas >= 1 ? this.over + dt : 0;
    if (this.over > 0.6) {
      L.blow();
      const p = L.world(0, -158);
      sc.burst(p.x, p.y, this.it.s.color, { n: 30, speed: 260 });
      sfx('pop');
      sfx('splash');
      L.tapCue = '';
      this.gas = 0;
      this.out = {
        grade: 'bad', actual: tr('the stopper blew out', '瓶塞被沖開'),
        say: tr('The stopper blows out and the mixture sprays over the bench: gas had built up in the funnel.', '瓶塞被沖開，混合液噴得到處都是：漏斗裡累積了太多氣體。'),
      };
      this.rest = 0.9;
      return;
    }
    if (this.p >= 1 && this.gas <= 0.1 && !this.venting) {
      this.leave({ grade: 'great', actual: tr(`shaken, vented ${this.vents} times`, `搖勻，放氣 ${this.vents} 次`), say: tr('Well shaken, and the gas let out in good time. Now the layers can separate.', '搖得很充分，也及時放了氣。現在讓它靜置分層。') });
    }
  }

  /** Back to its place, then the verdict. @param {import('./skill.js').Verdict} v */
  leave(v) {
    this.out = v;
    this.rest = 0.5;
    this.live.held = false;
    this.live.cue = '';
    this.live.putBack && this.live.putBack();
  }

  get pads() {
    if (this.how !== 'invert' || this.n < 3 || this.out) return [];
    return [{ id: 'ok', label: tr('That is enough', '這樣就夠了'), run: () => this.enough() }];
  }

  enough() {
    if (this.state !== 'running' || this.out) return;
    const n = this.n;
    if (n < 5) return void this.r.toast('warn', tr(`Only ${n} inversions: the solution at the bottom is still much more concentrated than at the top. Keep going.`, `只倒轉了 ${n} 次：瓶底的溶液還是比上面濃得多。繼續。`));
    this.leave({ grade: 'ok', actual: tr(`inverted ${n} times`, `倒轉 ${n} 次`), say: tr(`${n} inversions are fewer than the method asks for: the first samples taken may not have quite the right concentration.`, `只倒轉 ${n} 次，比步驟要求的少：最先取用的溶液，濃度可能不太準。`) });
  }

  get targetText() {
    return this.how === 'vent' ? tr('shake and vent', '搖晃並放氣') : this.how === 'invert' ? tr('invert ten times', '倒轉十次') : tr('shake well', '充分搖勻');
  }

  reset() {
    super.reset();
    Object.assign(this, { p: 0, raw: 0, speed: 0, kick: 0, fast: 0, gas: 0.22, over: 0, vents: 0, wet: 0, n: 0, down: false, out: null, venting: false, shutAt: 0 });
    this.prog.rewind();
    const L = this.live;
    L.held = false;
    L.hand = { x: 0, y: 0 };
    L.flown = 0;
    L.creep = 0;
    L.tapCue = '';
    L.cue = this.benchCue;
    this.showMeter();
  }

  close() {
    const sc = this.r.scene;
    const s = this.it.s;
    this.prog.at(1);
    // what the hand stood in for goes over into how the step leaves it: a cloudy funnel clears
    if (this.how === 'vent' && this.live) {
      s.turbidity = Math.max(s.turbidity, 0.7 * (this.live.m || 0));
      s.turbidityColor = parseColor(this.live.cloud).slice();
    }
    const { stopper, ...rest } = this.left;
    if (stopper !== undefined) s.stopper = stopper;
    if (this.how !== 'vent') rest.stir = 0;
    sc.set(this.id, rest, this.how === 'vent' ? 1.3 : 0.6);
    this.fired = true;
    this.end = 0.3;
    super.close();
  }
}

/* ------------------------------------------------------------------ running a layer off */

/**
 * The stopper that comes out before anything else can be done.
 * @param {any} sc @param {any} plug see plugOf() in held.js @param {any} it
 */
function stopperGrip(sc, plug, it) {
  plug.cue = tr('Take the stopper out', '拔掉瓶塞');
  return roundGrip(sc, 'stopper', plug.cue, () => plug.at(), 30, {
    press: () => {
      if (!plug.cue) return;
      plug.pull();
      it.s.stopper = 0;
      sfx('plop');
    },
    off: () => !plug.cue,
  });
}

export class DrainSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.id = spec.id;
    this.it = sc.item(this.id);
    this.how = /** @type {'funnel' | 'column'} */ (spec.how);
    /** How much of what is to run out has run out. */
    this.p = 0;
    this.want = 0;
    this.open = 0;
    this.suck = 0;
    this.told = false;
    const s = this.it.s;
    this.prog = new Progress(sc, st.effects, cues(runner), (id, key) => id === this.id && ['flow', 'stopper', 'level', 'level2'].includes(key));
    const last = (/** @type {string} */ key, /** @type {number} */ d) => {
      let v = d;
      for (const e of st.effects || []) if ('on' in e && e.on === this.id && typeof e.set[key] === 'number') v = /** @type {number} */ (e.set[key]);
      return v;
    };
    this.from = { level: s.level, level2: s.level2 };
    this.to = { level: last('level', 0), level2: last('level2', s.level2) };
    this.stopper = last('stopper', s.stopper);
    // where the solvent stands at the end of a run through a column is where the step says
    this.hold(liveDrain(sc, this.id));
    const L = this.live;
    L.cue = this.benchCue;
    this.tapGrip = roundGrip(sc, 'tap', tr('Open the tap', '打開活栓'), () => L.tap(), 34, {
      press: () => {
        L.held = true;
        L.cue = '';
        this.want = 0.5;
        this.idle = 0;
        sfx('click');
      },
      drag: (/** @type {number} */ dx, /** @type {number} */ dy) => {
        this.want = 0.5 + 0.5 * clamp(Math.hypot(dx, dy) / 90);
      },
      release: () => {
        L.held = false;
        this.want = 0;
      },
      nudge: (/** @type {number} */ by) => {
        if (L.held) this.want = clamp(this.want + by * 0.1, 0.2, 1);
      },
      off: () => !!L.plug.cue,
    });
    L.grips = [this.tapGrip];
    if (this.how === 'funnel' && s.stopper > 0.5 && this.stopper < 0.5) {
      L.grips.unshift(stopperGrip(sc, L.plug, this.it));
    }
    this.benchTip = this.how === 'funnel'
      ? tr('Take the stopper out first: without air above it the liquid cannot run. Then hold the tap to run the lower layer off, dragging away to open it further. Close it as the boundary reaches the tap.', '先拔掉瓶塞：上方沒有空氣進去，液體流不出來。再按住活栓放出下層，往外拖會開得更大。界面到達活栓時就關上。')
      : tr('Hold the tap to let the column run, dragging away to open it further. Close it when the solvent reaches the sand: a column must never run dry.', '按住活栓讓溶劑流下，往外拖會開得更大。溶劑降到砂層時就關上：管柱絕不能流乾。');
    this.sync();
  }

  get benchCue() {
    return tr('Hold: runs. Let go: stops', '按住放液，放開就停');
  }

  /** Put the liquids where they are when p of the lower layer is out. */
  sync() {
    const s = this.it.s;
    const L = this.live;
    const q = clamp(this.p);
    if (this.how === 'funnel') {
      // the funnel narrows towards the tap: the last of the layer goes down fastest
      const f = Math.pow(1 - q, 0.62);
      s.level = this.to.level + (this.from.level - this.to.level) * f;
      s.level2 = this.to.level2 + (this.from.level2 - this.to.level2) * f - Math.max(0, this.p - 1) * 0.3;
      L.h = this.p <= 1 ? s.level * 109 : -Math.min(14, (this.p - 1) * 160);
    } else {
      s.level = Math.max(0, this.from.level + (this.to.level - this.from.level) * this.p);
      L.h = this.p <= 1 ? s.level * 55 * 0.8 : -Math.min(14, (this.p - 1) * 120);
    }
    this.prog.at(q);
    const good = this.p >= 0.965 && this.p <= 1.015;
    L.ok = good;
    L.note = this.p > 1.015
      ? { text: this.how === 'funnel' ? tr('the upper layer is running!', '上層也流下去了！') : tr('running dry!', '快流乾了！'), tone: 'bad' }
      : good ? { text: tr('close the tap', '關上活栓'), tone: 'good' }
        : { text: this.how === 'funnel' ? tr(`${Math.round(q * 100)} % run off`, `已放出 ${Math.round(q * 100)} %`) : tr(`${Math.round(q * 100)} % through`, `已流下 ${Math.round(q * 100)} %`), tone: 'plain' };
  }

  tick(dt) {
    const s = this.it.s;
    this.open += (this.want - this.open) * Math.min(1, dt * 14);
    let f = Math.pow(clamp((this.open - 0.08) / 0.92), 1.2);
    if (s.stopper > 0.5 && f > 0) {
      this.suck = Math.min(1, this.suck + f * dt * 4);
      f *= 1 - this.suck;
      if (this.suck > 0.9 && !this.told) {
        this.told = true;
        this.r.toast('warn', tr('It has stopped running: no air can get in while the stopper is in.', '流不出來了：瓶塞還塞著，空氣進不去。'));
      }
    }
    this.live.open = this.open;
    s.flow = f > 0.02 ? 0.25 + 0.75 * f : 0;
    loop('trickle', f > 0.02 ? 0.4 + f * 0.6 : 0);
    if (f > 0.005) {
      this.idle = 0;
      this.p += (f * (this.p < 1 ? 0.4 + 0.6 * (1 - this.p) : 0.4) * dt) / 1.35;
      this.sync();
      if (this.p > 1.07) return void this.judge();
      return;
    }
    if (this.want === 0) this.idle += dt;
    if (this.p >= 0.965 && this.idle > 0.7) this.judge();
  }

  get pads() {
    return this.p >= 0.85 && this.p < 0.965 && this.want === 0 ? [{ id: 'ok', label: this.how === 'funnel' ? tr('The lower layer is out', '下層已經放完') : tr('That is far enough', '這樣就夠了'), run: () => this.judge() }] : [];
  }

  judge() {
    if (this.state !== 'running') return;
    const p = this.p;
    const col = this.how === 'column';
    if (p > 1.07) {
      return void this.finish(col
        ? { grade: 'bad', actual: tr('ran dry', '流乾了'), again: tr(' Pack the column again and start this step over.', '重新填充管柱，把這個步驟重做一次。'), say: tr('The solvent has gone below the top of the bed: air gets in and the column cracks.', '溶劑流到砂層以下，空氣跑進去，管柱就裂開了。') }
        : { grade: 'bad', actual: tr('some of the upper layer ran out', '上層也流出來了'), again: tr(' Pour it all back into the funnel, let it separate and run it off again.', '把液體全部倒回分液漏斗，等它重新分層，再放一次。'), say: tr('You closed the tap too late: the upper layer has run into the beaker as well.', '活栓關得太晚，上層也流進燒杯了。') });
    }
    if (p > 1.015) return void this.finish({ grade: 'ok', actual: tr('closed a moment too late', '關得稍晚'), say: col ? tr('The solvent just went into the sand. Close the tap a moment sooner.', '溶劑剛好流進砂層。下次早一點關上活栓。') : tr('A little of the upper layer went through as well. Slow the flow down as the boundary comes near the tap.', '有一點點上層跟著流下去了。界面接近活栓時，要把流速調慢。') });
    if (p >= 0.965) return void this.finish({ grade: 'great', actual: tr('closed at the right moment', '關得剛剛好'), say: col ? tr('Closed just as the solvent reached the sand.', '溶劑剛到砂層就關上了。') : tr('A clean separation: closed just as the boundary reached the tap.', '分得很乾淨：界面一到活栓就關上了。') });
    if (p >= 0.85) return void this.finish({ grade: 'ok', actual: tr('some was left behind', '留下了一些'), say: col ? tr('There was still some solvent to run through.', '還有一些溶劑可以流下去。') : tr('Some of the lower layer was left behind in the funnel.', '還有一些下層液體留在分液漏斗裡。') });
  }

  get targetText() {
    return this.how === 'column' ? tr('stop at the sand', '停在砂層頂端') : tr('stop at the boundary', '停在界面');
  }

  reset() {
    super.reset();
    this.p = 0;
    this.want = 0;
    this.open = 0;
    this.live.held = false;
    this.live.cue = this.benchCue;
    this.prog.rewind();
    this.sync();
  }

  close() {
    const s = this.it.s;
    this.prog.at(1);
    s.stopper = this.stopper;
    this.r.scene.set(this.id, { level: this.to.level, level2: this.to.level2, flow: 0 }, 0.3);
    this.fired = true;
    this.end = 0.3;
    super.close();
  }
}

/* ------------------------------------------------------------------ rinsing */

export class RinseSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.p = 0;
    this.used = 0;
    this.prog = new Progress(sc, st.effects, cues(runner));
    this.hold(liveRinse(sc, spec.id));
    const L = this.live;
    L.cue = this.benchCue;
    let x0 = 0;
    L.grips = [{
      id: 'wash', name: tr('Squeeze the wash bottle; the arrow keys move it', '擠壓洗瓶，方向鍵可以移動'), at: () => L.spot(), hit: (/** @type {number} */ x, /** @type {number} */ y) => L.onBottle(x, y),
      press: () => {
        L.held = true;
        L.cue = '';
        x0 = L.x;
      },
      drag: (/** @type {number} */ dx, /** @type {number} */ dy) => {
        L.x = clamp(x0 + ((L.plate ? dy : dx) * sc.px(1)) / L.span, -1, 1);
      },
      release: () => {
        L.held = false;
      },
      nudge: (/** @type {number} */ by) => {
        L.x = clamp(L.x + by * (2 / Math.max(1, L.wet.length - 1)), -1, 1);
      },
    }];
    this.benchTip = tr('Hold the wash bottle to squirt water, and drag it across so that every part is rinsed. The rings turn green.', '按住洗瓶就會噴水，拖著它移動，讓每個地方都沖到。沖乾淨的圈圈會變成綠色。');
    this.showMeter();
  }

  get benchCue() {
    return tr('Hold to squirt, drag to move', '按住噴水，拖曳移動');
  }

  showMeter() {
    if (this.live) this.live.meter = { text: tr(`Rinsed ${Math.round(this.p * 100)} %`, `已沖洗 ${Math.round(this.p * 100)} %`), frac: this.p, lo: 0.985, hi: 1, over: false };
  }

  tick(dt) {
    const L = this.live;
    L.squeeze += ((L.held ? 1 : 0) - L.squeeze) * Math.min(1, dt * 11);
    const on = L.squeeze > 0.35;
    loop('pour', on ? 0.28 : 0, 1.7);
    if (on) {
      const n = L.wet.length;
      const i = L.cell;
      const each = 2.1 / n;
      L.wet[i] = Math.min(1, L.wet[i] + dt / each);
      // some of it runs over what is next to it
      for (const j of [i - 1, i + 1]) if (j >= 0 && j < n) L.wet[j] = Math.min(1, L.wet[j] + (dt / each) * 0.3);
      this.used += dt;
      this.p = L.wet.reduce((/** @type {number} */ a, /** @type {number} */ b) => a + b, 0) / n;
      this.prog.at(this.p);
      if (this.spec.little && this.used > 4.6 && !this.slips) this.slip(tr('That is a lot of water: some of the solid dissolves and is washed away. A little is enough.', '水用得太多，有些固體會溶解流失。一點點就夠了。'));
    }
    this.showMeter();
    if (this.p >= 0.999) {
      this.finish(this.slips
        ? { grade: 'ok', actual: tr('rinsed with too much water', '用水太多'), say: tr('Rinsed, but with more water than it needed.', '沖洗乾淨了，但用的水太多。') }
        : { grade: 'great', actual: tr('rinsed all over', '全部沖洗到'), say: '' });
    }
  }

  get targetText() {
    return tr('rinse every part', '每個地方都要沖到');
  }

  async auto() {
    this.prog.at(1);
    await super.auto();
  }

  close() {
    this.prog.at(1);
    this.fired = true;
    this.end = 0.3;
    super.close();
  }
}

/* ------------------------------------------------------------------ bringing something to its place */

/**
 * The grip of a small tool that follows the hand: dragged, or moved to where it is wanted with the arrow keys.
 * @param {any} sc @param {any} L the live object @param {string} name @param {() => {x: number, y: number}} goal
 */
function toolGrip(sc, L, name, goal) {
  let from = { x: 0, y: 0 };
  const step = (/** @type {number} */ f) => {
    const to = goal();
    L.tip = { x: L.tip.x + (to.x - L.tip.x) * f, y: L.tip.y + (to.y - L.tip.y) * f };
    L.cue = '';
  };
  return {
    id: 'tool', name, at: () => L.handle(), hit: (/** @type {number} */ x, /** @type {number} */ y) => L.onTool(x, y),
    press: () => {
      L.held = true;
      L.cue = '';
      from = { ...L.tip };
    },
    drag: (/** @type {number} */ dx, /** @type {number} */ dy) => {
      const u = sc.px(1);
      L.tip = { x: from.x + dx * u, y: from.y + dy * u };
    },
    release: () => {
      L.held = false;
    },
    nudge: (/** @type {number} */ by) => step(by * 0.3),
    key: () => step(1),
    off: () => !!(L.plug && L.plug.cue),
  };
}

export class ReachSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.how = /** @type {string} */ (spec.how);
    this.it = sc.item(spec.id);
    this.dips = this.how === 'loop' && this.it.def.kind !== 'burner';
    this.flame = this.how === 'loop' && !this.dips;
    this.paper = this.how in PAPERS;
    /** Seconds it has been in its place, and how long it has to be. */
    this.there = 0;
    this.need = this.flame ? 1.9 : this.paper ? 1.4 : this.dips ? 0.35 : 0.8;
    this.firedAt = 0;
    this.away = 0;
    /** The colour of a flame test lasts as long as the loop is in the flame. */
    const colour = (st.effects || []).map((e) => ('on' in e && e.on === spec.id ? e.set.flameColor : null)).find(Boolean);
    this.tint = this.flame && colour ? parseColor(/** @type {any} */ (colour)) : null;
    this.hold(liveReach(sc, spec.id, this.how));
    const L = this.live;
    L.cue = this.benchCue;
    if (this.paper) {
      L.to = st.toolColor || null;
      // chlorine turns blue litmus red before it bleaches it
      if (this.how === 'litmus-blue' && L.to && Math.min(...parseColor(L.to).slice(0, 3)) > 190) L.via = '#dd5a6c';
    }
    if (this.flame) L.load = runner.onLoop;
    L.grips = [toolGrip(sc, L, this.benchCue, () => L.goal)];
    if (this.it.kind.vessel && this.it.s.stopper > 0.5) L.grips.unshift(stopperGrip(sc, L.plug, this.it));
    this.benchTip = this.flame
      ? tr('Drag the wire loop into the edge of the blue flame, onto the ring, and keep it there until you have seen the colour.', '把鎳鉻絲拖到藍色火焰的外緣（圓圈處），停在那裡，直到看清楚顏色。')
      : this.dips
        ? tr('Drag the wire loop down onto the ring.', '把鎳鉻絲往下拖到圓圈處。')
        : this.paper
          ? tr('Drag the damp paper to the ring and keep it there.', '把潤濕的試紙拖到圓圈處，停在那裡。')
          : tr('Drag the splint to the ring and hold it there.', '把木條拖到圓圈處，停在那裡。');
  }

  get benchCue() {
    return this.flame ? tr('Drag it into the flame', '拖到火焰外緣') : tr('Drag it to the ring', '拖到圓圈裡');
  }

  /** It has arrived: what the step does happens now. */
  arrive() {
    if (this.fired) return;
    this.fired = true;
    this.firedAt = this.r.scene.time;
    if (this.tint) {
      this.end = 0.6;
      return;
    }
    const st = this.st;
    this.end = this.r.applyEffects(st.effects);
    const fire = (st.effects || []).some((e) => 'on' in e && Number(e.set.fire) > 0);
    if (this.how === 'splint-glow' && fire) {
      this.live.lit = true;
      sfx('ignite');
    }
    if (this.dips) {
      this.r.onLoop = this.it.s.solid > 0.02 ? this.it.s.solidColor.slice() : null;
      this.live.load = this.r.onLoop;
      sfx(this.r.onLoop ? 'grains' : 'drop');
    }
  }

  tick(dt) {
    const L = this.live;
    const near = L.near() && !L.plug.cue;
    if (near && !L.there && this.flame) sfx('sizzle');
    L.there = near;
    this.away = near ? 0 : this.away + dt;
    if (near) {
      this.there += dt;
      if (this.there > (this.dips ? 0.05 : 0.12)) this.arrive();
    }
    if (this.fired) L.k = Math.min(1, L.k + dt / (L.via ? 1.1 : 0.6));
    if (this.tint) this.glow(near ? dt / 0.25 : -dt / 0.4);
    if (this.fired && !this.slips && this.away > 0.6 && (this.flame || this.paper)) {
      this.slips = 1;
      this.r.toast('warn', this.flame ? tr('Too short to be sure of the colour. Put the loop back into the edge of the flame.', '太快拿開，還看不清楚顏色。把鎳鉻絲放回火焰外緣。') : tr('Too short to be sure. Hold the paper there a little longer.', '太快拿開，還不能確定。再把試紙放回去一下。'));
    }
    if (this.there >= this.need) {
      this.slips = 0;
      this.finish({ grade: 'great', actual: this.targetText, say: '' });
    }
  }

  /** The colour of the flame comes up, or dies away. @param {number} by */
  glow(by) {
    const [r, g, b, a] = /** @type {number[]} */ (this.tint);
    this.lum = clamp((this.lum || 0) + by);
    this.it.s.flameColor = [r, g, b, a * this.lum];
  }

  get targetText() {
    return this.flame ? tr('hold it in the edge of the flame', '停在火焰外緣') : this.dips ? tr('touch it', '沾一下') : tr('hold it at the mouth', '停在開口處');
  }

  async auto() {
    this.arrive();
    if (this.tint) this.glow(1);
    await super.auto();
  }

  close() {
    if (this.tint) this.r.scene.set(this.spec.id, { flameColor: 'rgba(0,0,0,0)' }, 0.8);
    if (this.flame) this.r.onLoop = null;
    super.close();
  }
}

/* ------------------------------------------------------------------ a drop of solution on test paper */

export class SpotSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.firedAt = 0;
    this.on = 0;
    this.hold(liveSpot(sc, spec.id, spec.how));
    const L = this.live;
    L.to = st.toolColor || null;
    L.cue = tr('Dip the rod in the solution', '把玻棒伸進溶液沾一下');
    L.grips = [toolGrip(sc, L, tr('Glass rod: first into the solution, then onto the paper', '玻棒：先沾溶液，再點在試紙上'), () => (L.wet ? L.strip : L.dip))];
    this.benchTip = tr('Dip the glass rod in the solution, then touch the drop onto the test paper. The paper never goes into the solution.', '把玻棒伸進溶液沾一下，再把那滴溶液點在試紙上。試紙不能直接伸進溶液裡。');
  }

  touch() {
    if (this.fired) return;
    this.fired = true;
    this.firedAt = this.r.scene.time;
    this.end = this.r.applyEffects(this.st.effects);
  }

  tick(dt) {
    const L = this.live;
    if (!L.wet && L.near(L.dip)) {
      L.wet = true;
      L.cue = tr('Now touch the paper', '再點到試紙上');
      sfx('drop');
    }
    if (L.wet && !this.fired) {
      this.on = L.near({ x: L.strip.x + 4, y: L.strip.y - 8 }) ? this.on + dt : 0;
      if (this.on > 0.08) {
        this.touch();
        L.k = 0.02;
        L.cue = '';
        sfx('tick');
      }
    }
    if (this.fired) {
      L.k = Math.min(1, L.k + dt / 0.9);
      if (L.k >= 1) this.finish({ grade: 'great', actual: this.targetText, say: '' });
    }
  }

  get targetText() {
    return tr('a drop on the paper', '點一滴在試紙上');
  }

  async auto() {
    this.touch();
    await super.auto();
  }
}

/* ------------------------------------------------------------------ the collar of a burner */

export class CollarSkill extends Skill {
  constructor(runner, st, spec) {
    super(runner, st, spec);
    const sc = runner.scene;
    this.p = 0;
    this.full = 0;
    this.prog = new Progress(sc, st.effects, cues(runner));
    this.hold(liveCollar(sc, spec.id));
    const L = this.live;
    L.cue = tr('Turn the collar', '左右拖，轉動調節環');
    let from = 0;
    /** The way it opens: whichever way it is first turned. */
    let way = 0;
    L.grips = [roundGrip(sc, 'collar', tr('Turn the collar with the arrow keys', '用方向鍵轉動調節環'), () => L.at(), 30, {
      press: () => {
        L.held = true;
        L.cue = '';
        from = this.p;
      },
      drag: (/** @type {number} */ dx) => {
        if (!way && Math.abs(dx) > 3) way = Math.sign(dx);
        this.turn(from + (way * dx * sc.px(1)) / 40);
      },
      release: () => {
        L.held = false;
      },
      nudge: (/** @type {number} */ by) => this.turn(this.p + Math.abs(by) * 0.2),
      key: () => this.turn(this.p + 0.34),
    })];
    this.benchTip = tr('Drag the collar sideways to open the air hole, and watch the flame.', '左右拖動調節環把空氣孔打開，注意火焰的變化。');
    this.turn(0);
  }

  /** @param {number} p */
  turn(p) {
    this.p = clamp(p);
    this.prog.at(this.p);
    this.live.note = this.p > 0.92 ? { text: tr('blue flame', '藍色火焰'), tone: 'good' } : this.p > 0.3 ? { text: tr('still partly yellow', '還帶著黃色'), tone: 'plain' } : { text: tr('yellow flame', '黃色火焰'), tone: 'plain' };
  }

  tick(dt) {
    const L = this.live;
    if (this.p > 0.02 && this.p < 0.92 && !L.held) L.cue = tr('Open it all the way', '再轉開一點');
    this.full = this.p >= 0.92 ? this.full + dt : 0;
    if (this.full > (L.held ? 0.6 : 0.2)) this.finish({ grade: 'great', actual: this.targetText, say: '' });
  }

  get targetText() {
    return tr('air hole open', '空氣孔全開');
  }

  close() {
    this.prog.at(1);
    this.fired = true;
    this.end = 0.3;
    super.close();
  }
}
