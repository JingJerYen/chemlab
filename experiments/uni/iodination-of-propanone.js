// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const IODINE_STOCK = 'rgba(190,104,22,0.86)';
const I_START = 'rgba(222,158,44,0.72)';
const I_MID = 'rgba(230,188,92,0.42)';
const I_LOW = 'rgba(236,216,156,0.16)';

const LOG_S = 180; // logging time per run, s
const REAL_S = 7; // time a run takes on screen, s
const EPS = 800; // calibration of this colorimeter: A = 800 × [I2] in a 1 cm cuvette
const K = 2.7e-5; // dm^3 mol^-1 s^-1 at 25 °C

/** Absorbance against time: a straight line, because the rate does not depend on [I2]. */
const line = (a0, propanone, acid) => (t) => Math.max(0, a0 - EPS * K * propanone * acid * t);
const RUNS = {
  1: { a0: 0.772, propanone: 0.4, acid: 0.2, color: '#f2c14e', vols: { propanone: '0.60', hcl: '0.60', water: '1.20' } },
  2: { a0: 0.745, propanone: 0.8, acid: 0.2, color: '#f0703a', vols: { propanone: '1.20', hcl: '0.60', water: '0.60' } },
};
const fn = (n) => line(RUNS[n].a0, RUNS[n].propanone, RUNS[n].acid);
const aEnd = (n) => Number(fn(n)(LOG_S).toFixed(3));
const twoPoints = (f) => /** @type {[number, number][]} */ ([[0, f(0)], [LOG_S, f(LOG_S)]]);

const SPECIES = {
  p: { label: 'keto', color: '#8fb8d8', r: 13 },
  h: { label: 'H^+', color: '#ff6b5e', r: 7 },
  e: { label: 'enol', color: '#7ed957', r: 13 },
  i: { label: 'I2', color: '#b5651d', r: 10 },
  pi: { label: 'RI', color: '#c9a6ff', r: 13 },
};
const RULES = [
  { a: 'p', b: 'h', out: ['e', 'h'], p: 0.035 },
  { a: 'e', b: 'i', out: ['pi', 'h'] },
];

/** Make up one reaction mixture in a cuvette, put it in the colorimeter and log it. */
function run(n) {
  const r = RUNS[n];
  const c = `c${n}`;
  const lv = (ml) => Number(((ml / 3) * 0.82).toFixed(3));
  const v1 = Number(r.vols.propanone);
  const v2 = v1 + Number(r.vols.hcl);
  const v3 = v2 + Number(r.vols.water);
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: `Run ${n}: pipette ${r.vols.propanone} mL of propanone solution into cuvette ${n}`,
      detail: n === 1
        ? 'Each mixture has a total volume of 3.00 mL, made up with an adjustable micropipette. Use a fresh tip for each solution.'
        : 'This run has twice the volume of propanone solution, so `[CH3COCH3]` in the mixture is doubled to 0.800 mol dm⁻³.',
      action: { type: 'add', reagent: 'propanone', to: c, amount: `${r.vols.propanone} mL`, mode: 'pipette' },
      effects: [{ on: c, set: { level: lv(v1), color: C.water }, over: 0.9 }],
      observe: 'A colourless solution with the sharp, sweet smell of propanone.',
      ...(n === 1
        ? { microAdd: { p: 10 } }
        : {
            micro: {
              caption: 'Run 2: twice as many propanone (keto) molecules, so enol forms twice as often. Iodine still just waits for it.',
              species: SPECIES,
              init: { p: 20 },
              rules: RULES,
            },
          }),
    },
    {
      title: `Add ${r.vols.hcl} mL of 1.00 M hydrochloric acid`,
      detail: n === 1 ? 'The acid is a catalyst: it is not used up, but the reaction is far too slow to follow without it.' : 'The same volume of acid as in run 1: only one concentration may change at a time.',
      action: { type: 'add', reagent: 'hcl', to: c, amount: `${r.vols.hcl} mL`, mode: 'pipette' },
      effects: [{ on: c, set: { level: lv(v2) }, over: 0.9 }],
      observe: 'Still colourless. Nothing visible happens.',
      microAdd: { h: 6 },
    },
    {
      title: `Add ${r.vols.water} mL of deionised water`,
      detail: n === 1
        ? 'Water makes the total volume up to 3.00 mL once the iodine has been added.'
        : 'Less water this time, because the extra propanone solution has taken its place.',
      hints: ['The total volume must be 3.00 mL in every run, so that a volume of stock solution always gives the same concentration in the mixture.'],
      action: { type: 'add', reagent: 'water', to: c, amount: `${r.vols.water} mL`, mode: 'pipette' },
      effects: [{ on: c, set: { level: lv(v3) }, over: 0.9 }],
      observe: 'The cuvette is now about four fifths full of colourless solution.',
    },
    {
      title: 'Add 0.60 mL of iodine solution, cap the cuvette and invert it twice',
      detail: 'Iodine goes in **last**: the reaction starts the moment it meets the acidified propanone. In the mixture `[I2]` is 1.00 × 10⁻³ mol dm⁻³, hundreds of times less than the propanone and the acid.',
      hints: ['Which reagent can you see? The one you are going to follow should start the reaction.'],
      action: { type: 'add', reagent: 'iodine', to: c, amount: '0.60 mL', mode: 'pipette' },
      effects: [
        { on: c, set: { level: 0.82, color: I_START, stir: 1, lid: 1 }, over: 0.6 },
        { on: c, set: { stir: 0 }, over: 0.6, delay: 0.9 },
      ],
      observe: 'The mixture turns clear yellow-brown.',
      equation: n === 1 ? 'CH3COCH3(aq) + I2(aq) -> CH3COCH2I(aq) + H^+(aq) + I^-(aq)' : undefined,
      explain: n === 1 ? 'The iodine is dissolved in potassium iodide solution as `I3^-`, the only coloured species present. As it is used up the colour fades.' : undefined,
      microAdd: { i: 5 },
      settle: 1,
    },
    {
      title: 'Put the cuvette in the colorimeter',
      detail: n === 1
        ? 'The colorimeter has a blue filter (470 nm), the colour that the yellow-brown solution absorbs, and has been zeroed on a cuvette of water. Wipe the clear faces first.'
        : 'Work at the same pace as in run 1 so that about the same time passes before logging starts.',
      action: { type: 'place', item: c, at: 'spec', how: 'in' },
      effects: [{ on: 'spec', set: { reading: r.a0 }, over: 0.01 }, { on: c, set: { label: '' }, over: 0.01 }, { sfx: 'click' }],
      observe: `The absorbance reads ${r.a0.toFixed(3)}.`,
      explain: n === 2 ? 'Both mixtures started at A = 0.800. This one has already lost more iodine in the few seconds before the first reading.' : undefined,
    },
    {
      title: `Log the absorbance for ${LOG_S} s`,
      detail: 'Press **Start** and watch the shape of the trace as it is drawn.',
      action: {
        type: 'timing', auto: true,
        prompt: `Logging absorbance at 470 nm for ${LOG_S} s.`,
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: `Logging time, run ${n}`,
        during: [
          { on: 'spec', set: { reading: aEnd(n) }, ease: 'linear' },
          { on: c, set: { color: n === 1 ? I_MID : I_LOW }, ease: 'linear' },
        ],
        trace: { title: 'Absorbance against time', xLabel: 'time / s', yLabel: 'A at 470 nm', name: `Run ${n}`, color: r.color, fn: fn(n), append: n === 2, yRange: [0, 0.8] },
      },
      observe: n === 1
        ? `The absorbance falls steadily from ${r.a0.toFixed(3)} to ${aEnd(n).toFixed(3)}. The trace is a straight line.`
        : `The absorbance falls from ${r.a0.toFixed(3)} to ${aEnd(n).toFixed(3)}: again a straight line, but twice as steep. The solution is almost colourless.`,
      record: [
        { label: `A at 0 s, run ${n}`, value: r.a0 },
        { label: `A at ${LOG_S} s, run ${n}`, value: aEnd(n) },
        ...(n === 2
          ? [
              { label: 'Rate, run 2 (2 × propanone)', value: 4.32, unit: '× 10^-6 mol dm^-3 s^-1' },
              { label: 'Rate, run 3 (2 × acid)', value: 4.3, unit: '× 10^-6 mol dm^-3 s^-1' },
              { label: 'Rate, run 4 (2 × iodine)', value: 2.17, unit: '× 10^-6 mol dm^-3 s^-1' },
            ]
          : []),
      ],
      ...(n === 2
        ? {
            explain: 'Gradient = (0.123 − 0.745) ÷ 180 = −3.46 × 10⁻³ s⁻¹, so the rate is 4.32 × 10⁻⁶ mol dm⁻³ s⁻¹. Two more runs were made for you in the same way and are in the data table: run 3 with double the acid, run 4 with double the iodine.',
            graph: {
              title: 'Absorbance against time, four runs',
              xLabel: 'time / s',
              yLabel: 'A at 470 nm',
              xRange: /** @type {[number, number]} */ ([0, LOG_S]),
              yRange: /** @type {[number, number]} */ ([0, 1.6]),
              series: [
                { name: 'Run 1', color: RUNS[1].color, points: twoPoints(fn(1)), mode: /** @type {const} */ ('line') },
                { name: 'Run 2', color: RUNS[2].color, points: twoPoints(fn(2)), mode: /** @type {const} */ ('line') },
                { name: 'Run 3', color: '#58d68d', points: twoPoints(line(0.748, 0.4, 0.398)), mode: /** @type {const} */ ('line') },
                { name: 'Run 4', color: '#5aa9ff', points: twoPoints(line(1.572, 0.4, 0.201)), mode: /** @type {const} */ ('line') },
              ],
            },
          }
        : {}),
    },
  ];
  return steps;
}

const rate1 = (d) => (d['A at 0 s, run 1'] - d[`A at ${LOG_S} s, run 1`]) / d['Logging time, run 1'] / EPS;

export default defineExperiment({
  id: 'iodination-of-propanone',
  title: 'Iodination of propanone',
  subtitle: 'Use a colorimeter to find a rate equation in which the reactant you watch does not appear.',
  level: 'uni',
  field: 'physical',
  topics: ['kinetics'],
  minutes: 90,
  difficulty: 3,
  symbol: 'I2',
  objective: 'Follow the acid-catalysed reaction of iodine with propanone by colorimetry, find the order with respect to iodine, propanone and acid, and relate the rate equation to the mechanism.',
  theory: [
    'Propanone reacts with iodine in acid solution to give iodopropanone: `CH3COCH3 + I2 -> CH3COCH2I + H^+ + I^-`. Iodine (present as brown `I3^-` in potassium iodide solution) is the only coloured species, so its concentration can be followed with a colorimeter: by the Beer–Lambert law the absorbance is proportional to `[I2]`.',
    'The rate equation has the form rate = k`[CH3COCH3]`ᵃ`[H^+]`ᵇ`[I2]`ᶜ. Propanone and acid are present in several-hundred-fold excess over iodine, so their concentrations stay constant during a run. The shape of the absorbance–time trace therefore shows the order in iodine directly: a straight line means the rate does not change as iodine is used up, which is **zero order**.',
    'The orders in propanone and acid come from comparing runs in which one concentration is changed and everything else, including the total volume, is kept the same.',
    'A reactant that is missing from the rate equation takes part only **after** the rate-determining step. Here the slow step is the acid-catalysed conversion of propanone into its enol; the enol then reacts with iodine as fast as it is formed.',
  ],
  equations: [
    'CH3COCH3(aq) + I2(aq) -> CH3COCH2I(aq) + H^+(aq) + I^-(aq)',
    'CH3COCH3 + H^+ -> CH3C(OH)=CH2 + H^+',
  ],
  safety: [
    'Propanone is highly flammable and its vapour irritates the eyes: no flames, and keep the stock bottle closed.',
    'The product, iodopropanone, is a lachrymator. Keep the cuvettes capped and empty them into the waste container in the fume cupboard as soon as a run is over.',
    'Iodine solution stains skin and clothing, and 1 M hydrochloric acid is an irritant: wear gloves and goggles.',
    'Wipe up any spill in the colorimeter at once.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'propanone', name: 'Propanone', formula: 'CH3COCH3', conc: '2.00 M', color: C.water, form: 'solution', hazards: ['flammable', 'irritant'] },
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '1.00 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'iodine', name: 'Iodine in KI solution', formula: 'I2', conc: '0.00500 M', color: IODINE_STOCK, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'spec', kind: 'spec', x: 300, label: 'Colorimeter', props: { wavelength: 470, title: 'Colorimeter' }, state: { reading: '0.000' } },
    { id: 'rack', kind: 'rack', x: 540, scale: 0.9, label: 'Cuvette rack', props: { slots: 3 } },
    // The cuvettes carry their caption in state so that it can be hidden while they sit inside the instrument.
    { id: 'c1', kind: 'cuvette', on: 'rack', scale: 1.4, props: { slot: 0 }, state: { label: 'Cuvette 1' } },
    { id: 'c2', kind: 'cuvette', on: 'rack', scale: 1.4, props: { slot: 2 }, state: { label: 'Cuvette 2' } },
  ],
  micro: {
    caption: 'Slow step: `H^+` turns a propanone molecule (keto form) into its enol. Any enol is snapped up by iodine at once to give iodopropanone, RI.',
    species: SPECIES,
    init: {},
    rules: RULES,
  },
  steps: [
    ...run(1),
    {
      title: 'Deduce the order with respect to iodine',
      detail: 'Look at the trace in the **Graph** tab. During the run `[I2]` fell by about 40 %, while `[CH3COCH3]` and `[H^+]` hardly changed.',
      action: {
        type: 'choose',
        prompt: 'Absorbance, and so `[I2]`, falls along a straight line. What is the order of reaction with respect to iodine?',
        options: ['Zero order: the rate stays the same as iodine is used up', 'First order: the rate is proportional to `[I2]`', 'Second order: the rate is proportional to `[I2]`²', 'It cannot be found from a single run'],
        answer: 0,
        feedback: [null, 'A first-order reactant decays exponentially: the trace would curve, getting less steep as the iodine ran out.', 'A second-order decay curves even more sharply than a first-order one.', 'The other reactants are in large excess, so this one run isolates the effect of iodine.'],
      },
      explain: 'The gradient of the trace is the rate (times a constant). A constant gradient while `[I2]` falls means the rate does not depend on `[I2]`: zero order.',
    },
    {
      title: 'Calculate the rate of reaction in run 1',
      detail: 'For this colorimeter and a 1 cm cuvette, A = 800 × `[I2]` with the concentration in mol dm⁻³. The rate is the gradient of the trace divided by 800.',
      action: {
        type: 'input',
        prompt: `In run 1 the absorbance fell from ${RUNS[1].a0.toFixed(3)} to ${aEnd(1).toFixed(3)} in ${LOG_S} s. What is the rate, −d\`[I2]\`/dt, in units of 10⁻⁶ mol dm⁻³ s⁻¹?`,
        answer: (d) => rate1(d) * 1e6,
        tolerance: 0.03,
        unit: '× 10^-6 mol dm^-3 s^-1',
        solution: `Gradient = (${aEnd(1).toFixed(3)} − ${RUNS[1].a0.toFixed(3)}) ÷ ${LOG_S} = −1.73 × 10⁻³ s⁻¹. Rate = 1.73 × 10⁻³ ÷ 800 = 2.16 × 10⁻⁶ mol dm⁻³ s⁻¹, so the answer is 2.16.`,
      },
      record: [{ label: 'Rate, run 1', value: 2.16, unit: '× 10^-6 mol dm^-3 s^-1' }],
    },
    {
      title: 'Take cuvette 1 out of the colorimeter',
      detail: 'Stand it in the rack with its cap on. It will be emptied in the fume cupboard.',
      action: { type: 'place', item: 'c1', at: 'rack', how: 'on' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.01 }, { on: 'c1', set: { label: 'Cuvette 1' }, over: 0.01 }],
      observe: 'The mixture is a much paler yellow than at the start.',
      settle: 0.3,
    },
    ...run(2),
    {
      title: 'Find the rate equation from the four runs',
      detail: 'The **Data** tab lists the four rates and the Graph tab shows the four traces. Compare each of runs 2 to 4 with run 1.',
      hints: ['Doubling a concentration multiplies the rate by 2 raised to the power of the order.'],
      action: {
        type: 'choose',
        prompt: 'Doubling `[CH3COCH3]` doubled the rate, doubling `[H^+]` doubled the rate, and doubling `[I2]` left it unchanged. Which rate equation fits?',
        options: [
          'rate = k`[CH3COCH3]``[H^+]``[I2]`',
          'rate = k`[CH3COCH3]``[I2]`',
          'rate = k`[CH3COCH3]`²`[H^+]`',
          'rate = k`[CH3COCH3]``[H^+]`',
        ],
        answer: 3,
        feedback: ['Iodine is zero order: run 4 had twice the iodine and the same rate, and every trace is a straight line.', 'This leaves out the acid, which doubled the rate in run 3, and includes iodine, which had no effect.', 'Second order in propanone would have made run 2 four times as fast as run 1, not twice.', null],
      },
      explain: 'First order in propanone, first order in `H^+` and zero order in iodine. The acid appears in the rate equation although it is not in the overall equation: it is a catalyst.',
    },
    {
      title: 'Calculate the rate constant',
      action: {
        type: 'input',
        prompt: 'In run 1, `[CH3COCH3]` = 0.400 and `[H^+]` = 0.200 mol dm⁻³. Use your rate for run 1 to find k, in units of 10⁻⁵ dm³ mol⁻¹ s⁻¹.',
        answer: (d) => (rate1(d) / (0.4 * 0.2)) * 1e5,
        tolerance: 0.03,
        unit: '× 10^-5 dm^3 mol^-1 s^-1',
        solution: 'k = rate ÷ (`[CH3COCH3]``[H^+]`) = 2.16 × 10⁻⁶ ÷ (0.400 × 0.200) = 2.70 × 10⁻⁵ dm³ mol⁻¹ s⁻¹, so the answer is 2.70. Run 2 gives the same value: 4.32 × 10⁻⁶ ÷ (0.800 × 0.200).',
      },
    },
    {
      title: 'Relate the rate equation to the mechanism',
      action: {
        type: 'choose',
        prompt: 'Iodine is a reactant but does not appear in the rate equation. What does this tell you about the mechanism?',
        options: [
          'Iodine is a catalyst and is re-formed at the end',
          'Iodine reacts in a fast step after the rate-determining step',
          'Iodine reacts in the rate-determining step',
          'The reaction happens in a single step',
        ],
        answer: 1,
        feedback: ['Iodine is used up: the colour fades and it appears in the overall equation.', null, 'Anything that takes part in the rate-determining step, or in an equilibrium before it, appears in the rate equation.', 'In a single step all the reactants would collide together and all would appear in the rate equation.'],
      },
      explain: 'The slow step is the acid-catalysed change of propanone into its enol, `CH3C(OH)=CH2`, which involves only propanone and `H^+`. The enol reacts with iodine almost as soon as it forms, so the iodine concentration makes no difference to the rate. Bromine reacts at the same rate as iodine for the same reason.',
    },
  ],
  wrong: [
    { if: 'add:iodine>*', say: 'Iodine goes in last. The reaction starts when it is added, and you want everything else in the cuvette by then.' },
    { if: 'add:*>c2', say: 'Cuvette 2 is for the second run, and the solutions go in the order propanone, acid, water, iodine.' },
    { if: 'add:*>c1', say: 'Check the order and the volumes: propanone, acid, water, then iodine, 3.00 mL in total.' },
    { if: 'drag:c2>spec', say: 'Make up the whole mixture in the cuvette before it goes into the colorimeter, and take the other cuvette out first.' },
    { if: 'drag:c1>spec', say: 'The cuvette goes into the colorimeter only when all four solutions are in it.' },
  ],
  summary: [
    'A straight-line fall of `[I2]` with time means the reaction is zero order in iodine.',
    'Comparing runs gives first order in propanone and in `H^+`: rate = k`[CH3COCH3]``[H^+]`, with k about 2.7 × 10⁻⁵ dm³ mol⁻¹ s⁻¹.',
    'Keep the total volume constant with water and change one concentration at a time.',
    'A reactant absent from the rate equation reacts after the rate-determining step. Here the slow step is acid-catalysed enol formation.',
  ],
  cover: 5,
});
