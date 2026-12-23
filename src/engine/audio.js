// @ts-check
// Tiny synthesised sound effects (no audio files). The context is created on the first user gesture.

/** @type {AudioContext | null} */
let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = !!m;
}

export function isMuted() {
  return muted;
}

/** Call from a click handler. */
export function unlock() {
  if (ctx || muted) return;
  try {
    const AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    if (AC) ctx = new AC();
  } catch {
    ctx = null;
  }
}

function noise(dur) {
  const c = /** @type {AudioContext} */ (ctx);
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

function env(gain, t0, peak, attack, decay) {
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
}

function tone(type, f0, f1, dur, peak, delay = 0) {
  const c = /** @type {AudioContext} */ (ctx);
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  env(g, t0, peak, 0.008, dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function hiss(dur, freq, q, peak, type = 'bandpass', sweep = 0) {
  const c = /** @type {AudioContext} */ (ctx);
  const t0 = c.currentTime;
  const src = noise(dur + 0.1);
  const f = c.createBiquadFilter();
  f.type = /** @type {BiquadFilterType} */ (type);
  f.frequency.setValueAtTime(freq, t0);
  if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq + sweep), t0 + dur);
  f.Q.value = q;
  const g = c.createGain();
  env(g, t0, peak, Math.min(0.08, dur * 0.2), dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.1);
}

/** @param {string} name */
export function sfx(name) {
  if (muted || !ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    switch (name) {
      case 'pour': hiss(0.9, 900, 0.8, 0.09, 'bandpass', 900); break;
      case 'drop': tone('sine', 880, 320, 0.09, 0.12); break;
      case 'fizz': hiss(1.3, 5200, 0.6, 0.05, 'highpass'); break;
      case 'sizzle': hiss(0.9, 3800, 1.2, 0.07, 'bandpass', 1800); break;
      case 'pop': hiss(0.12, 1400, 0.7, 0.3); tone('square', 520, 1500, 0.09, 0.08); tone('sine', 170, 60, 0.16, 0.25); break;
      case 'ignite': hiss(0.45, 260, 0.6, 0.16, 'lowpass', 500); break;
      case 'whoosh': hiss(0.8, 420, 0.5, 0.14, 'bandpass', 1400); break;
      case 'bubble': tone('sine', 300, 760, 0.1, 0.08); tone('sine', 380, 900, 0.09, 0.06, 0.09); break;
      case 'ding': tone('sine', 880, 880, 0.5, 0.1); tone('sine', 1320, 1320, 0.42, 0.06, 0.04); break;
      case 'click': tone('square', 1400, 900, 0.025, 0.05); break;
      case 'beep': tone('square', 660, 660, 0.11, 0.05); break;
      case 'error': tone('sawtooth', 150, 110, 0.2, 0.08); break;
      case 'win': tone('sine', 660, 660, 0.18, 0.1); tone('sine', 880, 880, 0.18, 0.1, 0.14); tone('sine', 1320, 1320, 0.5, 0.1, 0.28); break;
      default:
    }
  } catch {
    /* audio is a nicety */
  }
}
