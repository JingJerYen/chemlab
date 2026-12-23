// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const R = 8.31; // J K^-1 mol^-1

// Clock times for 10 mL of solution A + 10 mL of solution B, consistent with Ea close to 51 kJ mol^-1.
const RUNS = [
  { n: 1, celsius: 20, seconds: 120, real: 8, speed: 0.8, p: 0.06 },
  { n: 2, celsius: 30, seconds: 59, real: 6.5, speed: 1.1, p: 0.12 },
  { n: 3, celsius: 40, seconds: 31, real: 5, speed: 1.5, p: 0.24 },
  { n: 4, celsius: 50, seconds: 17, real: 4, speed: 2, p: 0.48 },
];

/** Arrhenius plot: x = 1000/T (so the axis reads in 10^-3 K^-1), y = ln(1/t). */
const POINTS = RUNS.map((r) => /** @type {[number, number]} */ ([1000 / (r.celsius + 273), Math.log(1 / r.seconds)]));
const N = POINTS.length;
const SX = POINTS.reduce((a, q) => a + q[0], 0);
const SY = POINTS.reduce((a, q) => a + q[1], 0);
const SXX = POINTS.reduce((a, q) => a + q[0] * q[0], 0);
const SXY = POINTS.reduce((a, q) => a + q[0] * q[1], 0);
const SLOPE = (N * SXY - SX * SY) / (N * SXX - SX * SX);
const INTERCEPT = (SY - SLOPE * SX) / N;
// Two points read from the best-fit line, as a student would take them from the graph.
const X1 = 3.1;
const X2 = 3.4;
const Y1 = Number((SLOPE * X1 + INTERCEPT).toFixed(2));
const Y2 = Number((SLOPE * X2 + INTERCEPT).toFixed(2));
const GRADIENT = (Y2 - Y1) / ((X2 - X1) * 1e-3); // in K
const EA = (-GRADIENT * R) / 1000; // kJ mol^-1

/** @returns {import('../../src/types').MicroDef} */
const micro = (r, mixed) => ({
  caption: `At ${r.celsius} °C: only collisions with at least the activation energy turn \`I^-\` into \`I2\`. Warmer particles move faster and far more collisions succeed.`,
  speed: r.speed,
  species: {
    i: { label: 'I^-', color: '#c9a6ff', r: 10 },
    t: { label: 'S2O3^2-', color: '#6fb8ff', r: 13 },
    p: { label: 'S2O8^2-', color: '#ffb35a', r: 15 },
    i2: { label: 'I2', color: '#27306e', r: 13 },
    s: { label: 'SO4^2-', color: '#f2d24b', r: 11 },
  },
  init: mixed ? { i: 14, t: 2, p: 6 } : { i: 14, t: 2 },
  rules: [
    { a: 'p', b: 'i', also: 'i', out: ['i2', 's', 's'], p: r.p },
    { a: 'i2', b: 't', also: 't', out: ['i', 'i'] },
  ],
});

/** Mix the two warmed solutions and time the clock at one temperature. */
function run(r) {
  const kelvin = r.celsius + 273;
  /** @type {import('../../src/types').Step[]} */
  const steps = [];
  if (r.n > 1) {
    steps.push({
      title: `Run ${r.n}: raise the water bath to ${r.celsius} °C`,
      detail: 'Use the slider under the bench. Clean tubes with fresh 10 mL portions of solutions A and B are put in the bath for you. Wait until the thermometer in tube A has stopped rising.',
      hints: ['The water-bath temperature is set with the slider below the bench.'],
      action: { type: 'set', control: 'temp', value: r.celsius, tolerance: 0 },
      effects: [
        { on: 'a', set: { level: 0.3, color: C.water, stir: 0 }, over: 0.5 },
        { on: 'b', set: { level: 0.3, color: C.water }, over: 0.5 },
      ],
      settle: 2.7,
      observe: `The thermometer in tube A climbs and settles at ${r.celsius}.0 °C. Both solutions are colourless.`,
      explain: 'Both solutions must be at the bath temperature before they meet. Otherwise the mixture would start cooler than the temperature you record.',
      micro: micro(r, false),
    });
  }
  steps.push(
    {
      title: `${r.n === 1 ? 'Run 1: p' : 'P'}our tube B into tube A`,
      detail: r.n === 1
        ? 'Check that the thermometer in tube A is steady at the bath temperature. Then add all of solution B at once, stir with the thermometer and keep tube A in the bath.'
        : 'Add it all at once and keep tube A in the bath, so the mixture stays at the set temperature while you time it.',
      action: { type: 'pour', from: 'b', to: 'a' },
      effects: [
        { on: 'b', set: { level: 0 }, over: 0.6 },
        { on: 'a', set: { level: 0.6, stir: 0.8 }, over: 0.4 },
        { on: 'a', set: { stir: 0 }, over: 0.8, delay: 0.5 },
        { sfx: 'pour' },
      ],
      settle: 0.6,
      observe: 'The mixture in tube A is colourless.',
      microAdd: { p: 6 },
    },
    {
      title: `Time the reaction at ${r.celsius} °C`,
      detail: 'Stop the clock the instant the blue-black colour appears.',
      hints: r.n === 4 ? ['This run is fast. Be ready as soon as the clock starts.'] : undefined,
      action: {
        type: 'timing',
        prompt: 'Stop the clock the instant the mixture turns blue-black.',
        seconds: r.seconds,
        realSeconds: r.real,
        recordAs: `Time at ${r.celsius} °C`,
        during: [{ on: 'a', set: { color: C.starchIodine }, delay: r.real - 0.3 }],
      },
      effects: [{ on: 'a', set: { color: C.starchIodine }, over: 0.2 }],
      observe: `At ${r.celsius} °C the mixture turns blue-black after about ${r.seconds} s.`,
      equation: r.n === 1 ? ['S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)', 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)'] : undefined,
      explain: r.n === 1
        ? 'The colour appears when the fixed amount of thiosulfate has been used up. The same amount of iodine forms before the colour in every run, so 1/t is proportional to the rate constant k.'
        : undefined,
      record: [{ label: `T, run ${r.n}`, value: kelvin, unit: 'K' }],
    },
  );
  return steps;
}

export default defineExperiment({
  id: 'activation-energy',
  title: 'Activation energy from a clock reaction',
  subtitle: 'Time the iodine clock at four temperatures and find Ea from an Arrhenius plot.',
  level: 'adv',
  field: 'physical',
  topics: ['kinetics'],
  minutes: 60,
  difficulty: 3,
  symbol: 'Ea',
  objective: 'Measure how the rate of the peroxodisulfate and iodide clock reaction changes between 20 °C and 50 °C, plot ln(1/t) against 1/T and calculate the activation energy from the gradient.',
  theory: [
    'Particles react only if they collide with at least the **activation energy**, Ea. Raising the temperature moves the Maxwell-Boltzmann distribution to higher energies, so a much larger fraction of collisions can succeed.',
    'The **Arrhenius equation** puts this in numbers: k = A e^(−Ea/RT), or in logarithmic form ln k = ln A − Ea/(RT). A graph of ln k against 1/T is a straight line with gradient −Ea/R.',
    'In a clock reaction the concentrations are the same in every run and the same amount of iodine forms before the colour appears. The time t is then inversely proportional to k, so ln(1/t) can be plotted in place of ln k. The gradient is unchanged.',
    'T must be in **kelvin**, and both solutions must reach the bath temperature before they are mixed.',
  ],
  equations: [
    'S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
  ],
  safety: [
    'Potassium peroxodisulfate is an oxidiser, is harmful if swallowed and is an irritant that can cause sensitisation: avoid skin contact.',
    'Water at 50 °C can scald. Lift tubes out of the bath by the rim and mop up spills round the bath at once.',
    'Wear eye protection. Stir gently with the thermometer and never use it to crush solids.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'mix', name: 'Solution A: iodide mixture', formula: 'KI + Na2S2O3', conc: 'with starch', color: C.water, form: 'solution' },
    { id: 'k2s2o8', name: 'Solution B: oxidant', formula: 'K2S2O8', conc: '0.10 M', color: C.water, form: 'solution', hazards: ['oxidizer', 'harmful'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'bath', kind: 'waterBath', x: 450, label: 'Water bath', state: { temp: 20 } },
    { id: 'a', kind: 'boilingTube', in: 'bath', label: 'Tube A', props: { slot: 0, of: 3 } },
    { id: 'b', kind: 'boilingTube', in: 'bath', label: 'Tube B', props: { slot: 2, of: 3 } },
    { id: 'thermo', kind: 'thermometer', in: 'a' },
  ],
  controls: [
    {
      id: 'temp', label: 'Water bath', min: 20, max: 60, step: 5, value: 20, unit: '°C',
      apply: (v, api) => {
        api.set('bath', { temp: v, vapor: v > 40 ? (v - 40) / 40 : 0 }, 0.5);
        api.set('a', { temp: v }, 2.4);
        api.set('b', { temp: v }, 2.4);
      },
    },
  ],
  micro: { ...micro(RUNS[0], false), init: {} },
  steps: [
    {
      title: 'Measure 10 mL of solution A into tube A',
      detail: 'Solution A holds potassium iodide (0.20 M), a small fixed amount of sodium thiosulfate (0.0050 M) and starch. Tube A stands in the water bath with a thermometer in it.',
      action: { type: 'add', reagent: 'mix', to: 'a', amount: '10 mL' },
      effects: [{ on: 'a', set: { level: 0.3, color: C.water }, over: 1 }],
      observe: 'Colourless solution A in tube A. The thermometer reads 20.0 °C.',
      microAdd: { i: 14, t: 2 },
      wrong: [{ if: 'add:mix>b', say: 'Put solution A in tube A, the one with the thermometer. Tube B is for the peroxodisulfate.' }],
    },
    {
      title: 'Measure 10 mL of solution B into tube B',
      detail: 'Solution B is 0.10 M potassium peroxodisulfate, the oxidising agent. It warms up in its own tube, so the reaction cannot start until you choose to mix them.',
      hints: ['The two solutions must stay apart until both are at the bath temperature.'],
      action: { type: 'add', reagent: 'k2s2o8', to: 'b', amount: '10 mL' },
      effects: [{ on: 'b', set: { level: 0.3, color: C.water }, over: 1 }],
      observe: 'Colourless peroxodisulfate solution in tube B, standing in the same bath.',
      wrong: [{ if: 'add:k2s2o8>a', say: 'Not yet. If the solutions meet now the clock starts before you are ready. The peroxodisulfate goes in tube B.' }],
    },
    ...run(RUNS[0]),
    {
      title: 'Predict the effect of a 10 °C rise',
      action: {
        type: 'choose',
        prompt: 'Run 1 took about 120 s at 20 °C (293 K). The bath will now be raised to 30 °C (303 K). What time do you expect?',
        options: [
          'About 116 s, because the kelvin temperature has risen by only 3 %',
          'About 60 s: roughly twice as fast',
          'About 12 s: ten times as fast',
          'About 120 s again, because the concentrations are unchanged',
        ],
        answer: 1,
        feedback: [
          'The particles do collide slightly more often, but that is a tiny effect. Think about the fraction of collisions with enough energy.',
          null,
          'The rise is large, but not that large for a 10 °C change near room temperature.',
          'Concentration is not the only thing that sets the rate. The rate constant itself depends on temperature.',
        ],
      },
      explain: 'For many reactions with Ea near 50 kJ mol⁻¹, a 10 °C rise near room temperature roughly doubles the rate. You are about to measure it.',
    },
    ...run(RUNS[1]),
    ...run(RUNS[2]),
    ...run(RUNS[3]),
    {
      title: 'Process the 50 °C result',
      detail: 'Each run gives one point: x = 1/T (T in kelvin) and y = ln(1/t).',
      action: {
        type: 'input',
        prompt: 'Calculate ln(1/t) for your run at 50 °C. Include the minus sign.',
        answer: (d) => Math.log(1 / d['Time at 50 °C']),
        tolerance: 0.02,
        solution: `For t = 17 s, 1/t = 0.0588 s⁻¹ and ln(0.0588) = −2.83. The x value is 1/323 K = 3.10 × 10⁻³ K⁻¹. The other runs give ln(1/t) = −4.79 (293 K), −4.08 (303 K) and −3.43 (313 K).`,
      },
      graph: {
        title: 'Arrhenius plot',
        xLabel: '1/T / 10⁻³ K⁻¹',
        yLabel: 'ln(1/t)',
        xRange: [3.05, 3.45],
        yRange: [-5.2, -2.4],
        series: [{ points: POINTS, mode: 'points', fit: true }],
      },
    },
    {
      title: 'Find the gradient of the best-fit line',
      detail: 'Open the **Graph** tab. Take two points on the line that are far apart, not two of your data points. Remember that the x axis is in units of 10⁻³ K⁻¹.',
      hints: ['Gradient = change in y ÷ change in x. Here the change in x is 0.30 × 10⁻³ K⁻¹.'],
      action: {
        type: 'input',
        prompt: `The best-fit line passes through (${X1.toFixed(2)} × 10⁻³ K⁻¹, ${Y1.toFixed(2)}) and (${X2.toFixed(2)} × 10⁻³ K⁻¹, ${Y2.toFixed(2)}). What is its gradient, in K? Include the sign.`,
        answer: GRADIENT,
        tolerance: 0.02,
        unit: 'K',
        solution: `Gradient = (${Y2.toFixed(2)} − (${Y1.toFixed(2)})) ÷ ((${X2.toFixed(2)} − ${X1.toFixed(2)}) × 10⁻³ K⁻¹) = ${(Y2 - Y1).toFixed(2)} ÷ 0.00030 = ${Math.round(GRADIENT)} K. The line slopes down: a larger 1/T means a lower temperature and a slower reaction.`,
      },
      record: [{ label: 'Gradient', value: Math.round(GRADIENT), unit: 'K' }],
    },
    {
      title: 'Calculate the activation energy',
      action: {
        type: 'input',
        prompt: 'Gradient = −Ea/R, with R = 8.31 J K⁻¹ mol⁻¹. Calculate Ea in kJ mol⁻¹.',
        answer: (d) => (-d['Gradient'] * R) / 1000,
        tolerance: 0.02,
        unit: 'kJ mol^-1',
        solution: `Ea = −gradient × R = ${Math.round(-GRADIENT)} K × 8.31 J K⁻¹ mol⁻¹ = ${Math.round(-GRADIENT * R)} J mol⁻¹ = ${EA.toFixed(1)} kJ mol⁻¹. The accepted value for this reaction is close to 52 kJ mol⁻¹.`,
      },
    },
    {
      title: 'Explain the size of the temperature effect',
      action: {
        type: 'choose',
        prompt: 'From 20 °C to 30 °C the average kinetic energy of the particles rises by about 3 %, yet the rate doubles. Why?',
        options: [
          'The particles collide about twice as often',
          'The activation energy is lower at the higher temperature',
          'The reaction becomes more exothermic when it is warmed',
          'The fraction of collisions with energy of at least Ea roughly doubles',
        ],
        answer: 3,
        feedback: [
          'Collision frequency rises only by a per cent or two for a 10 K change.',
          'Ea is a property of the reaction pathway. Only a catalyst changes it.',
          'The enthalpy change does not control the rate.',
          null,
        ],
      },
      explain: 'Only the high-energy tail of the Maxwell-Boltzmann distribution lies beyond Ea, and that tail grows very steeply with temperature. This is the e^(−Ea/RT) factor in the Arrhenius equation.',
    },
  ],
  wrong: [
    { if: 'drag:a>b', say: 'Pour tube B into tube A. Tube A holds the thermometer, so you can check the temperature of the mixture.' },
    { if: 'add:water>a', say: 'Do not dilute it. Every run must use the same concentrations, so that only the temperature changes.' },
    { if: 'add:water>b', say: 'Do not dilute it. Every run must use the same concentrations, so that only the temperature changes.' },
    { if: 'tap:bath', say: 'The bath temperature is set with the slider under the bench.' },
  ],
  summary: [
    'Warm both solutions to the bath temperature before mixing, and keep the mixture in the bath while you time it.',
    'With the same concentrations in every run, 1/t is proportional to the rate constant k.',
    'A plot of ln(1/t) against 1/T (in K⁻¹) is a straight line with gradient −Ea/R, so Ea = −gradient × R.',
    'Here Ea is about 51 kJ mol⁻¹: a 10 °C rise near room temperature roughly doubles the rate.',
    'The rate rises because many more collisions have at least the activation energy, not because collisions are much more frequent.',
  ],
  cover: 11,
});
