// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Every mixture is 50 mL: 25 mL KI + 5 mL thiosulfate (+ starch) + peroxodisulfate and water making 20 mL.
const RUNS = [
  { n: 1, flask: 'f1', s2o8: 20, water: 0, seconds: 45, real: 5, conc: 0.04 },
  { n: 2, flask: 'f2', s2o8: 10, water: 10, seconds: 88, real: 7, conc: 0.02 },
  { n: 3, flask: 'f3', s2o8: 5, water: 15, seconds: 181, real: 9, conc: 0.01 },
];
const BASE = 0.29; // flask level with iodide, thiosulfate and starch in it

/** @type {import('../../src/types').MicroDef} */
const MICRO = {
  caption: 'Peroxodisulfate slowly turns `I^-` into `I2`. Thiosulfate turns each `I2` straight back, until none is left.',
  species: {
    i: { label: 'I^-', color: '#c9a6ff', r: 10 },
    t: { label: 'S2O3^2-', color: '#6fb8ff', r: 13 },
    p: { label: 'S2O8^2-', color: '#ffb35a', r: 15 },
    i2: { label: 'I2', color: '#27306e', r: 13 },
    s: { label: 'SO4^2-', color: '#f2d24b', r: 11 },
  },
  init: {},
  rules: [
    { a: 'p', b: 'i', also: 'i', out: ['i2', 's', 's'], p: 0.12 },
    { a: 'i2', b: 't', also: 't', out: ['i', 'i'] },
  ],
};

/** Measure the peroxodisulfate, tip it in, time the colour change. */
function run({ n, flask, s2o8, water, seconds, real, conc }) {
  /** @type {import('../../src/types').Step[]} */
  const steps = [];
  if (water) {
    steps.push({
      title: `Run ${n}: add ${water} mL of deionised water to flask ${n}`,
      detail: `Flask ${n} already holds the same 25.0 mL of potassium iodide, 5.0 mL of sodium thiosulfate and starch as run 1. The water replaces the peroxodisulfate you are leaving out, so the total volume stays at 50 mL.`,
      hints: ['Only the peroxodisulfate concentration may change. What keeps every other concentration the same?'],
      action: { type: 'add', reagent: 'water', to: flask, amount: `${water} mL` },
      effects: [{ on: flask, set: { level: BASE + water * 0.0095 }, over: 0.9 }],
      micro: { ...MICRO, init: { i: 16, t: 2 } },
      observe: 'The mixture stays colourless.',
      wrong: [{ if: 'add:water>cyl', say: 'Put the water in the flask. The cylinder must hold only peroxodisulfate, so that the reaction starts at one clear moment.' }],
    });
  }
  steps.push(
    {
      title: `${water ? '' : `Run ${n}: `}${water ? 'M' : 'm'}easure ${s2o8} mL of potassium peroxodisulfate into the cylinder`,
      detail: 'Keep the oxidising agent apart from the iodide until you are ready to time. Read the bottom of the meniscus at eye level.',
      action: { type: 'add', reagent: 'k2s2o8', to: 'cyl', amount: `${s2o8} mL` },
      effects: [{ on: 'cyl', set: { level: s2o8 * 0.04, color: C.water }, over: 0.9 }],
      observe: `${s2o8} mL of colourless peroxodisulfate solution is ready in the cylinder.`,
    },
    {
      title: `Tip the peroxodisulfate into flask ${n} and swirl once`,
      detail: 'Add it all in one go. The reaction starts the instant the solutions meet, so the stopwatch starts now.',
      action: { type: 'pour', from: 'cyl', to: flask },
      effects: [
        { on: 'cyl', set: { level: 0 }, over: 0.6 },
        { on: flask, set: { level: 0.48, stir: 0.8 }, over: 0.4 },
        { on: flask, set: { stir: 0 }, over: 0.8, delay: 0.5 },
        { sfx: 'pour' },
      ],
      settle: 0.6,
      observe: 'The mixture is colourless. Nothing seems to happen.',
      microAdd: { p: s2o8 * 0.4 },
      wrong: RUNS.filter((r) => r.n !== n).map((r) => ({ if: `drag:cyl>${r.flask}`, say: `This portion is for run ${n}: pour it into flask ${n}.` })),
    },
    {
      title: `Time run ${n}: stop the clock when the blue-black colour appears`,
      detail: 'Watch the flask against the white tile, not the stopwatch. The change is sudden and complete within a second.',
      hints: ['There is no gradual darkening to warn you. Keep your eyes on the solution.'],
      action: {
        type: 'timing',
        prompt: 'Stop the clock the instant the mixture turns blue-black.',
        seconds,
        realSeconds: real,
        recordAs: `Time, run ${n}`,
        during: [{ on: flask, set: { color: C.starchIodine }, delay: real - 0.3 }],
      },
      effects: [{ on: flask, set: { color: C.starchIodine }, over: 0.2 }],
      observe: `The mixture stays colourless for about ${seconds} s, then turns dark blue-black all at once.`,
      equation: n === 1 ? ['S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)', 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)'] : undefined,
      explain: n === 1
        ? 'Iodine is being made all the time, but thiosulfate turns it straight back into iodide. The moment the thiosulfate runs out, free iodine meets the starch and the colour appears.'
        : n === 2
          ? 'Half the peroxodisulfate concentration, and the same amount of iodine takes about twice as long to form.'
          : 'A quarter of the starting concentration takes about four times as long.',
      record: [{ label: `[S2O8^2-], run ${n}`, value: conc, unit: 'mol dm^-3' }],
    },
  );
  return steps;
}

export default defineExperiment({
  id: 'iodine-clock',
  title: 'Iodine clock: order of reaction',
  subtitle: 'Time the sudden blue-black of peroxodisulfate and iodide at three concentrations and find the order.',
  level: 'adv',
  field: 'physical',
  topics: ['kinetics', 'redox'],
  minutes: 50,
  difficulty: 2,
  symbol: 'Ic',
  objective: 'Use the iodine clock method to measure the initial rate of the reaction between peroxodisulfate and iodide ions at three peroxodisulfate concentrations, and deduce the order of reaction with respect to peroxodisulfate.',
  theory: [
    'Peroxodisulfate ions oxidise iodide ions to iodine quite slowly: `S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)`. On its own the mixture would turn brown gradually, with no sharp moment to time.',
    'A **clock reaction** adds a small, fixed amount of sodium thiosulfate and some starch. Thiosulfate reduces iodine back to iodide almost instantly, so no iodine survives while any thiosulfate is left. When it runs out, the next trace of iodine forms the **blue-black starch complex**.',
    'The same amount of iodine has therefore been made in every run when the colour appears, and only a few per cent of the reactants have been used. The time t measures the **initial rate**: rate is proportional to 1/t.',
    'Changing one concentration while everything else is held constant (total volume, iodide, thiosulfate, temperature) shows the **order** with respect to that reactant. If rate doubles when the concentration doubles, the order is 1.',
  ],
  equations: [
    'S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
  ],
  safety: [
    'Potassium peroxodisulfate is an oxidiser, is harmful if swallowed and can irritate the skin, eyes and airways. It may cause sensitisation: avoid skin contact and wipe up spills.',
    'Wear eye protection throughout and wash your hands at the end.',
    'Iodine stains skin and clothing. Rinse the flasks promptly when you finish.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'ki', name: 'Potassium iodide', formula: 'KI', conc: '0.20 M', color: C.water, form: 'solution' },
    { id: 'thio', name: 'Sodium thiosulfate', formula: 'Na2S2O3', conc: '0.010 M', color: C.water, form: 'solution' },
    { id: 'starch', name: 'Starch solution', conc: '1 %', color: 'rgba(236,238,236,0.45)', form: 'drops' },
    { id: 'k2s2o8', name: 'Potassium peroxodisulfate', formula: 'K2S2O8', conc: '0.10 M', color: C.water, form: 'solution', hazards: ['oxidizer', 'harmful'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'f1', kind: 'flask', x: 290, scale: 0.86, label: 'Flask 1' },
    { id: 'f2', kind: 'flask', x: 430, scale: 0.86, label: 'Flask 2', state: { level: BASE, color: C.water } },
    { id: 'f3', kind: 'flask', x: 570, scale: 0.86, label: 'Flask 3', state: { level: BASE, color: C.water } },
    { id: 'cyl', kind: 'cylinder', x: 700, scale: 0.8, label: '25 mL cylinder' },
  ],
  micro: MICRO,
  steps: [
    {
      title: 'Run 1: pipette 25.0 mL of potassium iodide solution into flask 1',
      detail: 'The iodide is in large excess in every run, so its concentration hardly changes while you time.',
      action: { type: 'add', reagent: 'ki', to: 'f1', amount: '25.0 mL', mode: 'pipette' },
      effects: [{ on: 'f1', set: { level: 0.24, color: C.water }, over: 1.2 }],
      observe: 'Colourless potassium iodide solution in flask 1.',
      microAdd: { i: 16 },
    },
    {
      title: 'Pipette 5.0 mL of sodium thiosulfate solution into flask 1',
      detail: 'This small volume sets how much iodine must form before the colour appears, so it has to be measured accurately and be the same in every run.',
      hints: ['One reagent acts as the "timer": it mops up the first iodine that forms.'],
      action: { type: 'add', reagent: 'thio', to: 'f1', amount: '5.0 mL', mode: 'pipette' },
      effects: [{ on: 'f1', set: { level: 0.285 }, over: 1 }],
      observe: 'Still colourless.',
      microAdd: { t: 2 },
    },
    {
      title: 'Add 10 drops of starch solution to flask 1',
      detail: 'Starch is the indicator. It gives an intense blue-black colour with even a trace of free iodine.',
      action: { type: 'add', reagent: 'starch', to: 'f1', amount: '10 drops' },
      effects: [
        { on: 'f1', set: { level: BASE, stir: 0.6 }, over: 0.4 },
        { on: 'f1', set: { stir: 0 }, over: 0.8, delay: 0.6 },
      ],
      observe: 'The mixture is colourless. Flasks 2 and 3 already contain exactly the same mixture.',
    },
    {
      title: 'Predict what you will see',
      action: {
        type: 'choose',
        prompt: 'Peroxodisulfate makes iodine slowly, and the thiosulfate removes iodine very quickly. What should happen when the peroxodisulfate goes in?',
        options: [
          'The mixture turns blue-black at once',
          'It darkens gradually from pale blue to blue-black',
          'It stays colourless for a while, then turns blue-black suddenly',
          'It turns brown, then slowly fades to colourless',
        ],
        answer: 2,
        feedback: [
          'Any iodine that forms is removed by thiosulfate straight away, so there is nothing for the starch to detect at first.',
          'While thiosulfate is present there is no free iodine at all, so there is no pale stage.',
          null,
          'Iodine is not present at the start, and the starch would make it blue-black, not brown.',
        ],
      },
      explain: 'No free iodine can build up until every thiosulfate ion has reacted. Then the colour appears within a second: a built-in stopwatch signal.',
    },
    ...run(RUNS[0]),
    ...run(RUNS[1]),
    ...run(RUNS[2]),
    {
      title: 'Work out the relative rate for run 1',
      detail: 'The same amount of iodine formed in each run before the colour appeared.',
      action: {
        type: 'input',
        prompt: 'Rate is proportional to 1 ÷ t. What is 1/t for run 1, in s⁻¹?',
        answer: (d) => 1 / d['Time, run 1'],
        tolerance: 0.05,
        unit: 's^-1',
        solution: '1/t = 1 ÷ 45 s = 0.022 s⁻¹ for a time of 45 s. Runs 2 and 3 give about 0.011 and 0.0055 s⁻¹.',
      },
      graph: {
        title: 'Rate against peroxodisulfate concentration',
        xLabel: '[S₂O₈²⁻] / mol dm⁻³',
        yLabel: '1/t / s⁻¹',
        xRange: [0, 0.05],
        yRange: [0, 0.03],
        series: [{ points: RUNS.map((r) => /** @type {[number, number]} */ ([r.conc, 1 / r.seconds])), mode: 'points', fit: true }],
      },
    },
    {
      title: 'Deduce the order of reaction',
      detail: 'Open the **Graph** tab: 1/t is plotted against the peroxodisulfate concentration in the mixture.',
      action: {
        type: 'choose',
        prompt: 'The points lie on a straight line through the origin, and halving the concentration doubled the time. What is the order with respect to `S2O8^2-`?',
        options: ['Zero order', 'First order', 'Second order', 'It cannot be found from these runs'],
        answer: 1,
        feedback: [
          'Zero order would mean the same time in every run and a horizontal line.',
          null,
          'For second order, halving the concentration would make the time four times longer and the graph would curve upwards.',
          'Only the peroxodisulfate concentration changed, so these runs isolate its effect.',
        ],
      },
      explain: 'Rate is directly proportional to `[S2O8^2-]`: first order. Repeating the method with the iodide varied shows first order in `I^-` too, so rate = k`[S2O8^2-][I^-]`.',
    },
    {
      title: 'Explain the design of the clock',
      action: {
        type: 'choose',
        prompt: 'Why must exactly the same volume of thiosulfate be used in every run?',
        options: [
          'So that the same amount of iodine has formed when the colour appears, making 1/t a fair measure of rate',
          'Because thiosulfate is a catalyst and its concentration changes the rate constant',
          'To keep the solution neutral',
          'So that the blue-black colour is equally dark each time',
        ],
        answer: 0,
        feedback: [
          null,
          'Thiosulfate is a reactant that is used up, not a catalyst. It reacts with iodine, not with peroxodisulfate.',
          'The pH is not what is being controlled here.',
          'The depth of colour depends on the starch and the iodine formed afterwards, and it is not what is measured.',
        ],
      },
      explain: 'Each run is timed over the same small change in concentration (the iodine equivalent to 5.0 mL of thiosulfate), so rate = fixed amount ÷ t. More thiosulfate would simply make every time longer.',
    },
  ],
  wrong: [
    { if: 'add:k2s2o8>f1', say: 'Measure the peroxodisulfate into the cylinder first. Then it can all go in at one moment, as you start the clock.' },
    { if: 'add:k2s2o8>f2', say: 'Measure the peroxodisulfate into the cylinder first. Then it can all go in at one moment, as you start the clock.' },
    { if: 'add:k2s2o8>f3', say: 'Measure the peroxodisulfate into the cylinder first. Then it can all go in at one moment, as you start the clock.' },
    { if: 'add:ki>cyl', say: 'The iodide goes in the flask with the thiosulfate and starch. The cylinder is for the peroxodisulfate.' },
    { if: 'add:starch>cyl', say: 'Starch belongs in the flask with the iodide and thiosulfate.' },
    { if: 'add:thio>cyl', say: 'Thiosulfate must be in the flask before the reaction starts, or iodine will show at once.' },
  ],
  summary: [
    'In a clock reaction a fixed, small amount of thiosulfate delays the colour: the time t is how long a fixed amount of iodine takes to form.',
    'Initial rate is proportional to 1/t, provided the thiosulfate, total volume and temperature are the same in every run.',
    'Diluting with water to a constant total volume changes one concentration and nothing else.',
    '1/t against `[S2O8^2-]` is a straight line through the origin: the reaction is **first order** in peroxodisulfate.',
  ],
  cover: 11,
});
