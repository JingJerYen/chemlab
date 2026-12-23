// @ts-check
// Runs one experiment: checks each student action against the current step, plays the declared
// effects, keeps score and the notebook, and owns the hands-on widgets (titration, stopwatch).
import { tr, sourcesOf } from '../lang.js';
import { INDICATORS, phCurve, stopsAt } from './chem.js';
import { clamp } from './color.js';
import { sfx } from './audio.js';

export const TOOL_NAMES = {
  stirrer: 'Stirring rod', 'splint-lit': 'Burning splint', 'splint-glow': 'Glowing splint', lighter: 'Lighter',
  loop: 'Nichrome loop', tongs: 'Tongs', 'litmus-red': 'Red litmus paper', 'litmus-blue': 'Blue litmus paper',
  'ph-paper': 'pH paper', stopper: 'Stopper', spatula: 'Spatula', dropper: 'Dropper', pipette: 'Pipette',
  'filter-paper': 'Filter paper', lid: 'Lid', ice: 'Ice', pencil: 'Pencil', 'uv-lamp': 'UV lamp', magnet: 'Magnet',
  cloth: 'Cloth', sandpaper: 'Sandpaper', 'wash-bottle': 'Wash bottle', stopwatch: 'Stopwatch',
  thermometer: 'Thermometer', hairdryer: 'Hair dryer', capillary: 'Capillary tube', 'glass-rod': 'Glass rod',
  scissors: 'Scissors', funnel: 'Funnel', syringe: 'Syringe',
};

/** Compact key for a performed action, used by WrongRule patterns. */
export function actionKey(p) {
  switch (p.type) {
    case 'add': return `add:${p.reagent}>${p.to}`;
    case 'use': return `use:${p.tool}>${p.on}`;
    case 'tap': return `tap:${p.item}`;
    case 'drag': return `drag:${p.item}>${p.to}`;
    default: return p.type;
  }
}

/** The gesture that satisfies an action, or null for widget steps. */
export function gestureFor(a) {
  switch (a.type) {
    case 'add': return { type: 'add', reagent: a.reagent, to: a.to };
    case 'use': return { type: 'use', tool: a.tool, on: a.on };
    case 'tap':
    case 'measure': return { type: 'tap', item: a.item };
    case 'pour': return { type: 'drag', item: a.from, to: a.to };
    case 'place': return { type: 'drag', item: a.item, to: a.at };
    default: return null;
  }
}

const wild = (pattern, key) => new RegExp('^' + pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(key);

export class Runner {
  /**
   * @param {import('../types').Experiment} exp
   * @param {import('./scene.js').Scene} scene
   * @param {import('./micro.js').Micro | null} micro
   * @param {{mode?: 'practice' | 'exam'}} [opts]
   */
  constructor(exp, scene, micro, opts = {}) {
    this.exp = exp;
    this.scene = scene;
    this.micro = micro;
    this.mode = opts.mode || 'practice';
    /** @type {Record<string, Function[]>} */
    this.listeners = {};
    this.index = 0;
    this.score = 100;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.hintLevel = 0;
    this.attempts = 0;
    /** @type {import('../types').DataRecord[]} */
    this.data = [];
    /** @type {any[]} */
    this.log = [];
    /** @type {import('../types').GraphDef | null} */
    this.graph = null;
    this.done = false;
    this.busy = false;
    this.lastTitre = 0;
    /** @type {TitrationSession | TimingSession | null} */
    this.session = null;
    this.startedAt = Date.now();
    /** @type {Record<string, number>} */
    this.controls = {};
    for (const c of exp.controls || []) this.controls[c.id] = c.value;
    /** @type {Map<string, import('../types').ReagentDef>} */
    this.reagents = new Map(exp.reagents.map((r) => [r.id, r]));
    /** @type {Map<string, {id: string, name: string, icon: string}>} */
    this.tools = new Map();
    for (const t of exp.tools || []) {
      if (typeof t === 'string') this.tools.set(t, { id: t, name: TOOL_NAMES[t] || t, icon: t });
      else this.tools.set(t.id, { id: t.id, name: t.name, icon: t.icon || t.id });
    }
    this.tappable = new Set(exp.steps.filter((s) => s.action.type === 'tap' || s.action.type === 'measure').map((s) => /** @type {any} */ (s.action).item));
  }

  on(ev, fn) {
    (this.listeners[ev] ||= []).push(fn);
    return this;
  }

  emit(ev, payload) {
    for (const fn of this.listeners[ev] || []) fn(payload);
  }

  get step() {
    return this.exp.steps[this.index];
  }

  get dataMap() {
    /** @type {Record<string, number>} */
    const m = {};
    for (const r of this.data) {
      if (typeof r.value !== 'number') continue;
      m[r.label] = r.value;
      // answer functions look values up by their English label, whatever the page language
      for (const en of sourcesOf(r.label)) m[en] = r.value;
    }
    return m;
  }

  /** Load the scene and open the first step. */
  start(at = 0) {
    this.scene.load(this.exp.scene);
    this.micro && this.micro.load(this.exp.micro);
    for (const c of this.exp.controls || []) c.apply && c.apply(c.value, this.controlApi(0));
    if (at > 0) this.fastForward(at);
    this.begin();
  }

  begin() {
    const st = this.step;
    this.session = null;
    if (st.action.type === 'titrate') this.session = new TitrationSession(this, st.action);
    else if (st.action.type === 'timing') this.session = new TimingSession(this, st.action);
    this.emit('step', { index: this.index, step: st });
  }

  setBusy(b) {
    this.busy = b;
    this.scene.locked = b;
    this.emit('busy', b);
  }

  penalise(n) {
    this.score = Math.max(0, this.score - n);
    this.emit('score', this.score);
  }

  toast(kind, text) {
    this.emit('toast', { kind, text });
  }

  /* ---------------------------------------------------------------- gestures */

  /**
   * A gesture may land on something inside the intended target, or on one of several stacked
   * items (`also`); offer the ancestors and the other items under the pointer too.
   */
  candidates(p) {
    const field = p.type === 'add' ? 'to' : p.type === 'use' ? 'on' : p.type === 'drag' ? 'to' : 'item';
    const { also = [], ...base } = p;
    const seen = new Set();
    const out = [];
    for (const id of [base[field], ...also]) {
      let cur = id;
      for (let i = 0; i < 5 && cur && !seen.has(cur); i++) {
        seen.add(cur);
        out.push({ ...base, [field]: cur });
        cur = this.scene.item(cur)?.parent;
      }
    }
    return out;
  }

  matches(a, p) {
    const g = gestureFor(a);
    if (!g || g.type !== p.type) return false;
    return Object.keys(g).every((k) => g[k] === p[k]);
  }

  /**
   * The student did something on the bench or shelf.
   * @param {any} p {type: 'add'|'use'|'tap'|'drag', ...}
   */
  async perform(p) {
    if (this.done || this.busy) return false;
    const st = this.step;
    const cands = this.candidates(p);
    const hit = cands.find((c) => this.matches(st.action, c));
    if (hit) {
      await this.execute(st);
      return true;
    }
    if (p.type === 'tap' && !cands.some((c) => this.tappable.has(c.item))) return false;
    this.wrong(cands[0], cands);
    return false;
  }

  async execute(st) {
    const a = st.action;
    const sc = this.scene;
    this.setBusy(true);
    sc.pulses.clear();
    let fired = false;
    let end = 0;
    let firedAt = 0;
    const fire = () => {
      if (fired) return;
      fired = true;
      firedAt = sc.time;
      end = this.applyEffects(st.effects);
    };
    switch (a.type) {
      case 'add': {
        const r = this.reagents.get(a.reagent);
        if (r) {
          const how = a.mode || r.form;
          sfx(how === 'drops' ? 'drop' : how === 'powder' || how === 'solid' ? 'click' : how === 'gas' ? 'whoosh' : 'pour');
          await sc.actAdd(r, a.to, a.mode, fire);
        }
        break;
      }
      case 'use': {
        const t = this.tools.get(a.tool) || { id: a.tool, name: a.tool, icon: a.tool };
        if (t.icon === 'lighter') sfx('ignite');
        await sc.actUse(t.icon, a.on, { color: st.toolColor, name: t.name }, fire);
        break;
      }
      case 'pour':
        sfx('pour');
        await sc.actPour(a.from, a.to, fire);
        break;
      case 'place':
        await sc.place(a.item, a.at, a.how);
        break;
      default:
        sfx('click');
    }
    fire();
    const left = (st.settle ?? Math.min(3.5, end)) - (sc.time - firedAt);
    await sc.wait(Math.max(0, left) + 0.12);
    this.completeStep(st);
  }

  /** @param {import('../types').Effect[] | undefined} effects */
  applyEffects(effects) {
    let end = 0;
    let fizz = false;
    for (const e of effects || []) {
      if ('sfx' in e) {
        this.scene.after(e.delay || 0, () => sfx(e.sfx));
        continue;
      }
      end = Math.max(end, this.scene.apply(e));
      if ('on' in e && ((e.set.bubbles || 0) >= 0.4 || (e.set.foam || 0) >= 0.5)) fizz = true;
      if ('on' in e && (e.set.fire || 0) > 0.3) this.scene.after(e.delay || 0, () => sfx('ignite'));
    }
    if (fizz && !this.scene.instant) sfx('fizz');
    return end;
  }

  completeStep(st, extra = {}) {
    const entry = {
      index: this.index,
      title: st.title,
      observe: st.observe || '',
      equations: st.equation ? [].concat(/** @type {any} */ (st.equation)) : [],
      explain: extra.explain ?? st.explain ?? '',
      note: extra.note || '',
    };
    this.log.push(entry);
    for (const r of st.record || []) this.record(r, true);
    if (st.record && st.record.length) this.emit('data', this.data);
    if (st.graph) this.setGraph(st.graph);
    if (this.micro) {
      if (st.micro) this.micro.load(st.micro);
      if (st.microAdd) this.micro.add(st.microAdd);
    }
    this.emit('stepdone', entry);
    this.index++;
    this.hintLevel = 0;
    this.attempts = 0;
    this.session = null;
    this.scene.pulses.clear();
    this.setBusy(false);
    if (this.index >= this.exp.steps.length) this.finish();
    else {
      if (!this.scene.instant) sfx('ding');
      this.begin();
    }
  }

  record(r, quiet = false) {
    const i = this.data.findIndex((d) => d.label === r.label);
    if (i >= 0) this.data[i] = r;
    else this.data.push(r);
    if (!quiet) this.emit('data', this.data);
  }

  setGraph(g) {
    this.graph = g;
    this.emit('graph', g);
  }

  finish() {
    this.done = true;
    const stars = this.score >= 90 ? 3 : this.score >= 70 ? 2 : 1;
    if (!this.scene.instant) sfx('win');
    this.emit('done', { score: this.score, stars, mistakes: this.mistakes, hints: this.hintsUsed, seconds: Math.round((Date.now() - this.startedAt) / 1000) });
  }

  /* ---------------------------------------------------------------- mistakes & hints */

  wrong(p, cands) {
    const st = this.step;
    const keys = cands.map(actionKey);
    const rule = [...(st.wrong || []), ...(this.exp.wrong || [])].find((r) => keys.some((k) => wild(r.if, k)));
    let text;
    if (rule) text = rule.say;
    else {
      const idx = this.exp.steps.findIndex((s) => cands.some((c) => this.matches(s.action, c)));
      if (idx > this.index) text = 'Not yet. That belongs to a later step of the procedure.';
      else if (idx >= 0 && idx < this.index) text = 'You have already done that. Look at what the current step asks for.';
      else text = this.genericWrong(p);
    }
    this.mistakes++;
    this.penalise(5);
    sfx('error');
    this.toast('bad', text);
    this.emit('mistake', p);
  }

  genericWrong(p) {
    const sc = this.scene;
    switch (p.type) {
      case 'add': {
        const r = this.reagents.get(p.reagent);
        return `${r ? r.name : 'That reagent'} does not go into the ${sc.nameOf(p.to)} at this point.`;
      }
      case 'use': {
        const t = this.tools.get(p.tool);
        return `The ${(t ? t.name : 'tool').toLowerCase()} is not needed on the ${sc.nameOf(p.on)} right now.`;
      }
      case 'drag':
        return `Moving the ${sc.nameOf(p.item)} to the ${sc.nameOf(p.to)} is not the next step.`;
      default:
        return `The ${sc.nameOf(p.item)} is not what you need to operate right now.`;
    }
  }

  /** Reveal the next hint for the current step. */
  hint() {
    if (this.done) return null;
    const st = this.step;
    const custom = st.hints || [];
    const lvl = this.hintLevel;
    let text;
    let explicit = false;
    if (lvl < custom.length) {
      text = custom[lvl];
      this.penalise(3);
      this.hintsUsed++;
    } else {
      explicit = true;
      const ex = this.explicitHint(st);
      text = ex.text;
      if (lvl === custom.length) {
        this.penalise(5);
        this.hintsUsed++;
      }
      this.scene.pulses.clear();
      for (const id of ex.items) this.scene.pulses.add(id);
      this.emit('pulse', ex);
    }
    this.hintLevel = Math.min(lvl + 1, custom.length + 1);
    const h = { text, level: lvl + 1, total: custom.length + 1, explicit };
    this.emit('hint', h);
    return h;
  }

  explicitHint(st) {
    const a = st.action;
    const sc = this.scene;
    const b = (s) => `**${s}**`;
    switch (a.type) {
      case 'add': {
        const r = this.reagents.get(a.reagent);
        return { text: `Drag ${b(r ? r.name : a.reagent)} from the shelf onto the ${b(sc.nameOf(a.to))}.`, items: [a.to], shelf: a.reagent };
      }
      case 'use': {
        const t = this.tools.get(a.tool);
        return { text: `Drag the ${b((t ? t.name : a.tool).toLowerCase())} from the shelf onto the ${b(sc.nameOf(a.on))}.`, items: [a.on], shelf: a.tool };
      }
      case 'tap':
      case 'measure':
        return { text: `Click the ${b(sc.nameOf(a.item))} on the bench.`, items: [a.item], shelf: null };
      case 'pour':
        return { text: `Drag the ${b(sc.nameOf(a.from))} onto the ${b(sc.nameOf(a.to))} to pour it in.`, items: [a.from, a.to], shelf: null };
      case 'place':
        return { text: `Drag the ${b(sc.nameOf(a.item))} onto the ${b(sc.nameOf(a.at))}.`, items: [a.item, a.at], shelf: null };
      case 'wait':
        return { text: `Press the ${b(a.label)} button under the bench.`, items: [], shelf: null };
      case 'choose':
        return { text: `The answer is: ${b(a.options[a.answer])}`, items: [], shelf: null };
      case 'input':
        return { text: a.solution, items: [], shelf: null };
      case 'set': {
        const c = (this.exp.controls || []).find((x) => x.id === a.control);
        return { text: `Move the ${b(c ? c.label : a.control)} slider to ${b(a.value + (c && c.unit ? ' ' + c.unit : ''))}.`, items: [], shelf: null };
      }
      case 'titrate': {
        const s = /** @type {TitrationSession} */ (this.session);
        const tgt = s ? s.target : 0;
        return {
          text: s && s.mode === 'volume'
            ? `Run in titrant until the burette has delivered ${b(tgt.toFixed(1) + ' mL')}.`
            : `The colour change comes close to ${b(tgt.toFixed(1) + ' mL')} delivered. Run in quickly to about 2 mL before that, then add drop by drop, swirling, and record as soon as the change stays.`,
          items: [a.burette, a.flask],
          shelf: null,
        };
      }
      case 'timing':
        return { text: `Press ${b('Start')}, watch the bench closely, and press ${b('Stop')} the moment it happens. ${a.prompt}`, items: [], shelf: null };
      default:
        return { text: '', items: [], shelf: null };
    }
  }

  /* ---------------------------------------------------------------- dock actions */

  async doWait() {
    const st = this.step;
    if (this.busy || this.done || st.action.type !== 'wait') return;
    this.setBusy(true);
    let end = 0;
    const t0 = this.scene.time;
    await this.scene.actClock(st.action.label, () => {
      end = this.applyEffects(st.effects);
    });
    const left = (st.settle ?? Math.min(3.5, end)) - (this.scene.time - t0);
    await this.scene.wait(Math.max(0, left) + 0.1);
    this.completeStep(st);
  }

  /** Multiple-choice answer. */
  async answer(i) {
    const st = this.step;
    const a = st.action;
    if (this.busy || this.done || a.type !== 'choose') return false;
    if (i === a.answer) {
      await this.finishQuestion(st);
      return true;
    }
    this.attempts++;
    this.mistakes++;
    this.penalise(5);
    sfx('error');
    this.toast('bad', (a.feedback && a.feedback[i]) || 'Not quite. Think about what you observed and try again.');
    this.emit('attempt', { wrong: i });
    return false;
  }

  /** Numeric answer. */
  async submit(value) {
    const st = this.step;
    const a = st.action;
    if (this.busy || this.done || a.type !== 'input') return false;
    const want = this.expected(a);
    const tol = a.tolerance ?? 0.03;
    const ok = Number.isFinite(value) && Math.abs(value - want) <= Math.max(Math.abs(want) * tol, 1e-9);
    if (ok) {
      await this.finishQuestion(st, { explain: a.solution });
      return true;
    }
    this.attempts++;
    this.mistakes++;
    this.penalise(5);
    sfx('error');
    const dir = Number.isFinite(value) && want !== 0 ? (Math.abs(value / want - 1) < 0.25 ? ' You are close: check your rounding and units.' : Math.abs(Math.log10(Math.abs(value / want || 1))) > 0.7 ? ' Check the powers of ten and unit conversions.' : '') : '';
    this.toast('bad', `That is not the expected value.${dir}`);
    this.emit('attempt', { wrong: value });
    return false;
  }

  expected(a) {
    return typeof a.answer === 'function' ? a.answer(this.dataMap) : a.answer;
  }

  /** Give up on a calculation: show the worked solution and move on. */
  async reveal() {
    const st = this.step;
    const a = st.action;
    if (this.busy || this.done || (a.type !== 'input' && a.type !== 'choose')) return;
    this.penalise(8);
    await this.finishQuestion(st, { explain: a.type === 'input' ? a.solution : st.explain, note: 'Solution revealed.' });
  }

  async finishQuestion(st, extra = {}) {
    this.setBusy(true);
    const end = this.applyEffects(st.effects);
    await this.scene.wait(Math.min(3, st.settle ?? end) + 0.05);
    this.completeStep(st, extra);
  }

  /* ---------------------------------------------------------------- controls */

  controlApi(over = 0.2) {
    return {
      set: (item, state, o) => this.scene.set(item, state, o ?? over),
      get: (id) => this.controls[id],
    };
  }

  /**
   * @param {string} id
   * @param {number} value
   * @param {boolean} [commit] true when the student releases the slider
   */
  async setControl(id, value, commit = false) {
    const def = (this.exp.controls || []).find((c) => c.id === id);
    if (!def) return;
    this.controls[id] = value;
    def.apply && def.apply(value, this.controlApi());
    this.emit('controls', this.controls);
    if (!commit || this.busy || this.done) return;
    const st = this.step;
    const a = st.action;
    if (a.type !== 'set' || a.control !== id) return;
    if (Math.abs(value - a.value) <= (a.tolerance ?? def.step) + 1e-9) {
      this.setBusy(true);
      const end = this.applyEffects(st.effects);
      await this.scene.wait(Math.min(3, st.settle ?? end) + 0.3);
      this.completeStep(st);
    }
  }

  /* ---------------------------------------------------------------- fast-forward & autoplay */

  /** Jump to step n by applying everything before it instantly. */
  fastForward(n) {
    const sc = this.scene;
    sc.instant = true;
    let micro = this.exp.micro || null;
    /** @type {Record<string, number>[]} */
    let adds = [];
    for (let i = 0; i < n && i < this.exp.steps.length; i++) {
      const st = this.exp.steps[i];
      const a = st.action;
      this.index = i;
      if (a.type === 'place') sc.place(a.item, a.at, a.how);
      if (a.type === 'titrate') {
        const s = new TitrationSession(this, a);
        s.v = s.mode === 'endpoint' ? s.veq + 0.03 : s.target;
        s.sync();
        s.writeRecords();
        this.lastTitre = s.v;
      }
      if (a.type === 'timing') {
        for (const e of a.during || []) sc.apply(e);
        this.record({ label: a.recordAs, value: a.seconds, unit: 's' }, true);
        if (a.trace) this.graph = TimingSession.fullGraph(this, a);
      }
      if (a.type === 'set') {
        this.controls[a.control] = a.value;
        const def = (this.exp.controls || []).find((c) => c.id === a.control);
        def && def.apply && def.apply(a.value, this.controlApi(0));
      }
      this.applyEffects(st.effects);
      for (const r of st.record || []) this.record(r, true);
      if (st.graph) this.graph = st.graph;
      if (st.micro) {
        micro = st.micro;
        adds = [];
      }
      if (st.microAdd) adds.push(st.microAdd);
      this.log.push({ index: i, title: st.title, observe: st.observe || '', equations: st.equation ? [].concat(/** @type {any} */ (st.equation)) : [], explain: st.explain || '', note: '' });
    }
    this.index = Math.min(n, this.exp.steps.length - 1);
    sc.instant = false;
    sc.settle(1.6);
    if (this.micro) {
      this.micro.load(micro);
      for (const ad of adds) this.micro.add(ad, true);
    }
    this.emit('data', this.data);
    if (this.graph) this.emit('graph', this.graph);
    this.emit('controls', this.controls);
  }

  /** Perform the current step exactly as a perfect student would. Used by tests and demos. */
  async autoStep() {
    if (this.done) return;
    const st = this.step;
    const a = st.action;
    const g = gestureFor(a);
    if (g) return void (await this.perform(g));
    switch (a.type) {
      case 'wait': return void (await this.doWait());
      case 'choose': return void (await this.answer(a.answer));
      case 'input': return void (await this.submit(this.expected(a)));
      case 'set': return void (await this.setControl(a.control, a.value, true));
      case 'titrate': return void (await /** @type {TitrationSession} */ (this.session).autoFinish());
      case 'timing': return void (await /** @type {TimingSession} */ (this.session).autoRun());
      default:
    }
  }

  async autoplay(speed = 6) {
    this.scene.timeScale = speed;
    let guard = 0;
    while (!this.done && guard++ < 400) {
      const before = this.index;
      await this.autoStep();
      if (this.index === before && !this.done) throw new Error(`Step ${before + 1} ("${this.step.title}") did not complete`);
    }
    this.scene.timeScale = 1;
  }
}

/* ------------------------------------------------------------------ titration */

export class TitrationSession {
  /**
   * @param {Runner} runner
   * @param {import('../types').TitrateAction} a
   */
  constructor(runner, a) {
    this.kind = 'titrate';
    this.r = runner;
    this.a = a;
    const m = a.model;
    /** @type {((v: number) => number) | null} */
    this.y = null;
    if (m.kind === 'ph') {
      const c = phCurve(m);
      this.y = c.y;
      this.veq = c.veq;
    } else {
      this.veq = m.veq;
      this.y = m.y || null;
    }
    this.cap = a.capacity || 50;
    this.startReading = a.start || 0;
    this.v = a.continued ? runner.lastTitre : 0;
    this.v0 = this.v;
    this.tol = a.tolerance ?? 0.15;
    this.mode = a.until && a.until.volume != null ? 'volume' : a.until && a.until.fraction != null ? 'fraction' : 'endpoint';
    this.target = this.mode === 'volume' ? /** @type {number} */ (a.until?.volume) : this.mode === 'fraction' ? /** @type {number} */ (a.until?.fraction) * this.veq : this.veq;
    this.rate = 0;
    /** @type {[number, number][]} */
    this.points = [];
    /** @type {any} */
    this.timer = null;
    this.failed = 0;
    this.state = 'running';
    this.overshoot = 0;
    const flask = runner.scene.item(a.flask);
    this.level0 = flask ? flask.s.level - this.v * 0.0035 : 0.3;
    this.endColor = this.look(this.veq * 1.03 + 0.05).color;
    this.hasTurbidity = 'stops' in a.indicator && a.indicator.stops.some((s) => s.turbidity != null);
    if (this.y && a.graph) for (let v = 0; v <= this.v; v += 0.25) this.points.push([v, this.y(v)]);
    this.sync();
  }

  /** Colour (and cloudiness) of the flask after v mL. */
  look(v) {
    const ind = this.a.indicator;
    if ('name' in ind) {
      const pH = this.y ? this.y(v) : 7;
      return stopsAt((INDICATORS[ind.name] || INDICATORS.universal).map(([at, color]) => ({ at, color })), pH);
    }
    const x = ind.by === 'fraction' ? v / this.veq : ind.by === 'y' && this.y ? this.y(v) : v;
    return stopsAt(ind.stops, x);
  }

  get reading() {
    return this.startReading + this.v;
  }

  sync() {
    const sc = this.r.scene;
    const a = this.a;
    sc.set(a.burette, { level: 1 - this.reading / this.cap });
    const lk = this.look(this.v);
    /** @type {Record<string, any>} */
    const st = { color: lk.color, level: this.level0 + this.v * 0.0035 };
    if (this.hasTurbidity) st.turbidity = lk.turbidity;
    sc.set(a.flask, st);
    if (a.meter && this.y) sc.set(a.meter, { reading: this.y(this.v).toFixed(2) });
    if (this.y && a.graph) {
      this.r.graph = {
        title: a.graph.title,
        xLabel: 'Volume of titrant added / mL',
        yLabel: a.graph.yLabel,
        series: [{ points: this.points, mode: 'line' }],
        xRange: [0, Math.ceil(Math.max(this.veq * 1.4, this.target) / 5) * 5],
        yRange: a.graph.yRange,
      };
      this.r.emit('graph', this.r.graph);
    }
    this.r.emit('titration', this);
  }

  deliver(dv) {
    if (this.state !== 'running' || dv <= 0) return;
    const max = this.mode === 'volume' ? this.target : this.cap - this.startReading;
    const before = this.v;
    this.v = Math.min(max, this.v + dv);
    if (this.v <= before) {
      this.flow(0);
      if (this.mode !== 'volume') this.r.toast('warn', 'The burette is empty. Refill it and repeat the titration.');
      return;
    }
    const flask = this.r.scene.item(this.a.flask);
    if (flask && this.mode === 'endpoint' && this.v < this.veq && this.veq - this.v < 2.5) {
      flask.s.blush = 1;
      flask.s.blushColor = this.endColor;
      flask.s.blushHold = this.veq - this.v < 0.45;
    }
    if (this.y && this.a.graph) {
      const last = this.points[this.points.length - 1];
      if (!last || this.v - last[0] >= 0.045) this.points.push([this.v, this.y(this.v)]);
    }
    this.sync();
    if (this.mode === 'volume' && this.v >= this.target - 1e-9) this.complete('');
  }

  /** Open the tap: mL per second (0 closes it). */
  flow(rate) {
    this.rate = this.state === 'running' ? rate : 0;
    this.r.scene.set(this.a.burette, { flow: this.rate > 1 ? 1 : this.rate > 0 ? 0.35 : 0 });
    if (this.rate > 0 && !this.timer) {
      let last = performance.now();
      this.timer = setInterval(() => {
        const now = performance.now();
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        this.deliver(this.rate * dt);
      }, 33);
    } else if (this.rate <= 0 && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  drop() {
    if (this.state !== 'running') return;
    sfx('drop');
    this.r.scene.set(this.a.burette, { flow: 0.3 });
    this.r.scene.set(this.a.burette, { flow: 0 }, 0, 0.22);
    this.deliver(0.05);
  }

  swirl() {
    const sc = this.r.scene;
    sc.set(this.a.flask, { stir: 1 }, 0.2);
    sc.set(this.a.flask, { stir: 0 }, 0.7, 0.7);
    const f = sc.item(this.a.flask);
    if (f) {
      f.s.blush = 0;
      f.s.blushHold = false;
    }
  }

  /** Student says the endpoint (or target) has been reached. */
  judge() {
    if (this.state !== 'running') return;
    this.flow(0);
    const r = this.r;
    const d = this.v - this.target;
    if (this.mode === 'fraction') {
      const win = Math.max(this.tol, 0.07 * this.veq);
      if (d < -win) return void this.soft(`Not far enough yet. Keep going until the solution is ${this.a.until?.label || 'the right shade'}.`);
      if (this.v >= this.veq - 0.02) return void this.over(this.v - this.veq, 'You ran straight through the endpoint.');
      return void this.complete(d > win ? 'A little further than ideal, but still short of the endpoint.' : '');
    }
    if (d < -0.02) return void this.soft('No permanent colour change yet. Keep adding titrant, swirling as you go.');
    if (d <= this.tol) {
      r.toast('ok', `Endpoint judged within ${Math.max(0.01, d).toFixed(2)} mL. Excellent technique.`);
      return void this.complete('');
    }
    if (d <= this.tol * 3 + 0.25) {
      r.penalise(4);
      r.toast('warn', `Slightly overshot, by about ${d.toFixed(2)} mL. Acceptable, but add single drops near the end next time.`);
      return void this.complete(`Overshot by ${d.toFixed(2)} mL.`);
    }
    this.over(d, '');
  }

  soft(text) {
    this.r.penalise(2);
    this.r.toast('warn', text);
  }

  over(d, lead) {
    this.failed++;
    this.overshoot = d;
    this.state = 'overshot';
    this.r.mistakes++;
    this.r.penalise(8);
    sfx('error');
    this.r.toast('bad', `${lead ? lead + ' ' : ''}Overshot by ${d.toFixed(2)} mL, so this titre is too large. In the lab you would refill and repeat.`);
    this.r.emit('titration', this);
  }

  /** Refill and start again. */
  reset() {
    this.flow(0);
    this.v = this.v0;
    this.points = [];
    this.state = 'running';
    const f = this.r.scene.item(this.a.flask);
    if (f) f.s.blush = 0;
    this.sync();
    this.r.toast('info', 'Burette refilled and a fresh sample prepared. Go slowly near the endpoint.');
  }

  /** Keep the overshot result and move on. */
  accept() {
    if (this.state !== 'overshot') return;
    this.complete(`Overshot by ${this.overshoot.toFixed(2)} mL; result kept.`);
  }

  writeRecords() {
    const a = this.a;
    const r = this.r;
    if (this.mode !== 'volume') {
      if (!a.continued) r.record({ label: tr('Initial burette reading', '滴定管初讀數'), value: Number(this.startReading.toFixed(2)), unit: 'mL' }, true);
      r.record({ label: tr('Final burette reading', '滴定管終讀數'), value: Number(this.reading.toFixed(2)), unit: 'mL' }, true);
    }
    if (this.mode === 'endpoint' || a.recordAs) r.record({ label: a.recordAs || tr('Titre', '滴定體積'), value: Number(this.v.toFixed(2)), unit: 'mL' }, true);
  }

  complete(note) {
    this.flow(0);
    this.state = 'done';
    this.r.lastTitre = this.v;
    this.writeRecords();
    this.r.emit('data', this.r.data);
    const st = this.r.step;
    this.r.setBusy(true);
    const end = this.r.applyEffects(st.effects);
    this.r.scene.after(Math.min(2.5, end) + 0.5, () => this.r.completeStep(st, { note }));
  }

  async autoFinish() {
    const goal = this.mode === 'endpoint' ? this.veq + 0.03 : this.target;
    while (this.state === 'running' && this.v < goal - 1e-6) this.deliver(Math.min(0.5, goal - this.v));
    if (this.state === 'running') this.judge();
    const idx = this.r.index;
    for (let i = 0; i < 200 && this.r.index === idx && !this.r.done; i++) await this.r.scene.wait(0.1);
  }
}

/* ------------------------------------------------------------------ timed runs */

export class TimingSession {
  /**
   * @param {Runner} runner
   * @param {import('../types').TimingAction} a
   */
  constructor(runner, a) {
    this.kind = 'timing';
    this.r = runner;
    this.a = a;
    this.real = a.realSeconds ?? clamp(a.seconds / 8, 4, 9);
    this.tol = a.tolerance ?? 0.15;
    this.state = 'idle';
    this.t0 = 0;
    /** @type {[number, number][]} */
    this.points = [];
    /** @type {any[]} */
    this.base = [];
    this.result = 0;
  }

  static fullGraph(runner, a) {
    const tr = a.trace;
    const pts = [];
    for (let i = 0; i <= 50; i++) pts.push([(a.seconds * i) / 50, tr.fn((a.seconds * i) / 50)]);
    const base = tr.append && runner.graph && runner.graph.title === tr.title ? runner.graph.series : [];
    return { title: tr.title, xLabel: tr.xLabel, yLabel: tr.yLabel, yRange: tr.yRange, series: [...base, { name: tr.name, color: tr.color, points: pts, mode: 'line' }] };
  }

  get frac() {
    return this.state === 'idle' ? 0 : (this.r.scene.time - this.t0) / this.real;
  }

  /** Simulated seconds on the stopwatch. */
  get sim() {
    return this.state === 'done' ? this.result : this.frac * this.a.seconds;
  }

  start() {
    if (this.state !== 'idle') return;
    const sc = this.r.scene;
    const a = this.a;
    this.state = 'running';
    this.t0 = sc.time;
    sfx('beep');
    for (const e of a.during || []) {
      if ('on' in e) sc.apply(e, Math.max(0.2, this.real - (e.delay || 0)));
      else sc.apply(e);
    }
    if (a.trace) this.base = a.trace.append && this.r.graph && this.r.graph.title === a.trace.title ? this.r.graph.series : [];
    this.r.emit('timing', this);
    const poll = () => {
      if (this.state !== 'running') return;
      const f = this.frac;
      this.trace(Math.min(f, 1));
      if (a.auto && f >= 1) return void this.finish(a.seconds, '');
      if (!a.auto && f >= 1 + this.tol + 0.3) {
        this.r.penalise(3);
        this.r.toast('warn', 'You missed the moment, so the recorded time is too long. Watch the bench, not the clock.');
        return void this.finish(a.seconds * (1 + this.tol), 'Stopped late.');
      }
      sc.after(0.07, poll);
    };
    sc.after(0.07, poll);
  }

  trace(f) {
    const tr = this.a.trace;
    if (!tr) return;
    const t = f * this.a.seconds;
    const last = this.points[this.points.length - 1];
    if (!last || t - last[0] >= this.a.seconds / 80) this.points.push([t, tr.fn(t)]);
    this.r.graph = { title: tr.title, xLabel: tr.xLabel, yLabel: tr.yLabel, yRange: tr.yRange, xRange: [0, this.a.seconds], series: [...this.base, { name: tr.name, color: tr.color, points: this.points, mode: 'line' }] };
    this.r.emit('graph', this.r.graph);
  }

  /** Student presses Stop. */
  stop() {
    if (this.state !== 'running' || this.a.auto) return;
    const f = this.frac;
    if (f < 1 - this.tol) {
      this.r.penalise(2);
      this.r.toast('warn', `Too early: it has not happened yet. ${this.a.prompt}`);
      return;
    }
    const late = f > 1 + this.tol;
    if (late) this.r.penalise(2);
    this.finish(this.a.seconds * Math.min(f, 1 + this.tol * 1.6), late ? 'Stopped a little late.' : '');
  }

  finish(seconds, note) {
    if (this.state !== 'running') return;
    this.state = 'done';
    const a = this.a;
    this.result = seconds;
    if (a.trace) {
      this.trace(1);
      this.points.push([a.seconds, a.trace.fn(a.seconds)]);
    }
    const value = seconds >= 20 ? Math.round(seconds) : Number(seconds.toFixed(1));
    this.r.record({ label: a.recordAs, value, unit: 's' });
    sfx('beep');
    this.r.emit('timing', this);
    const st = this.r.step;
    this.r.setBusy(true);
    const end = this.r.applyEffects(st.effects);
    this.r.scene.after(Math.min(2.5, end) + 0.6, () => this.r.completeStep(st, { note }));
  }

  async autoRun() {
    this.start();
    const idx = this.r.index;
    await this.r.scene.wait(this.real * 1.02);
    if (!this.a.auto) this.stop();
    for (let i = 0; i < 300 && this.r.index === idx && !this.r.done; i++) await this.r.scene.wait(0.1);
  }
}
