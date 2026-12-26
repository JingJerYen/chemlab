// @ts-check
// Per-browser convenience data (best scores, sound, mode). Works without storage too.

const KEY = 'chemlab:v1';

/** @typedef {import('../engine/runner.js').SavedRun} SavedRun */

/**
 * @type {{done: Record<string, {score: number, stars: number}>, muted: boolean, mode: 'practice' | 'exam', coached: boolean, handsOn: boolean, told: string[], installed: boolean,
 *   left: {id: string, run: SavedRun}[]}}   left: experiments that were not finished, the latest first
 */
let state = { done: {}, muted: false, mode: 'practice', coached: false, handsOn: true, told: [], installed: false, left: [] };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
}
load();

/**
 * Change something and keep it. The installed app and a page in the browser share what is stored, and may both
 * be open: what the other one has kept in the meantime is taken over first.
 * @param {() => void} fn
 */
function change(fn) {
  load();
  fn();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
}

export const store = {
  get done() {
    return state.done;
  },
  get muted() {
    return state.muted;
  },
  set muted(v) {
    change(() => { state.muted = v; });
  },
  get mode() {
    return state.mode;
  },
  set mode(v) {
    change(() => { state.mode = v; });
  },
  /** Pour, drop, weigh and heat by hand (true) or with one click (false). */
  get handsOn() {
    return state.handsOn;
  },
  set handsOn(v) {
    change(() => { state.handsOn = v; });
  },
  /** True once the "how the bench works" card has been dismissed. */
  get coached() {
    return state.coached;
  },
  set coached(v) {
    change(() => { state.coached = v; });
  },
  /** The app is known to be on this device. */
  get installed() {
    return state.installed;
  },
  set installed(v) {
    if (state.installed !== v) change(() => { state.installed = v; });
  },
  /** Whether a thing has been explained (or waved away) already. @param {string} what */
  knows: (what) => state.told.includes(what),
  /** True the first time it is asked about a thing: whatever is explained once is explained only once. @param {string} what */
  first(what) {
    if (state.told.includes(what)) return false;
    change(() => { state.told = [...new Set([...state.told, what])]; });
    return true;
  },
  /** Keep the best result for an experiment, which is no longer unfinished. */
  complete(id, score, stars) {
    change(() => {
      const prev = state.done[id];
      if (!prev || score > prev.score) state.done[id] = { score, stars };
      state.left = state.left.filter((x) => x.id !== id);
    });
  },
  /** Keep how far an experiment has come, so that it can be taken up again. @param {string} id @param {SavedRun} run */
  leave(id, run) {
    change(() => { state.left = [{ id, run }, ...state.left.filter((x) => x.id !== id)].slice(0, 12); });
  },
  /** Which experiments were left unfinished, the latest first. */
  get left() {
    return state.left.map((x) => x.id);
  },
  /** Where an experiment was left. @param {import('../types').Experiment} exp @returns {SavedRun | null} */
  leftAt(exp) {
    const x = state.left.find((l) => l.id === exp.id);
    // (one that has been rewritten since cannot be taken up in the middle)
    return x && x.run && x.run.of === exp.steps.length && x.run.step > 0 && x.run.step < x.run.of ? x.run : null;
  },
};
