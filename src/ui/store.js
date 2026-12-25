// @ts-check
// Per-browser convenience data (best scores, sound, mode). Works without storage too.

const KEY = 'chemlab:v1';

/** @type {{done: Record<string, {score: number, stars: number}>, muted: boolean, mode: 'practice' | 'exam', coached: boolean, handsOn: boolean, told: string[]}} */
let state = { done: {}, muted: false, mode: 'practice', coached: false, handsOn: true, told: [] };

try {
  const raw = localStorage.getItem(KEY);
  if (raw) state = { ...state, ...JSON.parse(raw) };
} catch {
  /* storage unavailable */
}

function save() {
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
    state.muted = v;
    save();
  },
  get mode() {
    return state.mode;
  },
  set mode(v) {
    state.mode = v;
    save();
  },
  /** Pour, drop, weigh and heat by hand (true) or with one click (false). */
  get handsOn() {
    return state.handsOn;
  },
  set handsOn(v) {
    state.handsOn = v;
    save();
  },
  /** True once the "how the bench works" card has been dismissed. */
  get coached() {
    return state.coached;
  },
  set coached(v) {
    state.coached = v;
    save();
  },
  /** True the first time it is asked about a thing: whatever is explained once is explained only once. @param {string} what */
  first(what) {
    if (state.told.includes(what)) return false;
    state.told.push(what);
    save();
    return true;
  },
  /** Keep the best result for an experiment. */
  complete(id, score, stars) {
    const prev = state.done[id];
    if (!prev || score > prev.score) state.done[id] = { score, stars };
    save();
  },
};
