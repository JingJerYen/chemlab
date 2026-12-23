// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Colours of the crystal violet solutions as the dye is used up.
const CV_STOCK = 'rgba(92,34,182,0.88)';
const CV_MIX = 'rgba(112,56,200,0.76)';
const CV_HALF = 'rgba(150,118,216,0.36)';
const CV_FADED = 'rgba(178,166,226,0.17)';

const LOG_S = 300; // logging time per run, s
const REAL_S = 8; // how long a run takes on screen, s
const RUN1 = { a0: 0.812, k: 0.004, oh: 0.025, color: '#8a5ce6' };
const RUN2 = { a0: 0.781, k: 0.008, oh: 0.05, color: '#f08a3c' };
const absorbance = (run) => (t) => run.a0 * Math.exp(-run.k * t);
const aEnd = (run) => Number(absorbance(run)(LOG_S).toFixed(3));

/** Readings every 30 s, as ln A, with the small scatter of a real instrument. */
const lnPoints = (run) => Array.from({ length: 11 }, (_, i) => /** @type {[number, number]} */ ([i * 30, Number((Math.log(absorbance(run)(i * 30)) + 0.008 * Math.sin(i * 2.3 + run.k * 900)).toFixed(3))]));
const curvePoints = (run) => Array.from({ length: 31 }, (_, i) => /** @type {[number, number]} */ ([i * 10, absorbance(run)(i * 10)]));

/**
 * `during` effects that make the spectrophotometer display follow A(t) through a logged run
 * (piecewise linear: each piece aims past its end point so that it is on the curve when the next one starts).
 * @returns {import('../../src/types').Effect[]}
 */
function display(run, n = 12) {
  const f = absorbance(run);
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const v0 = f((i / n) * LOG_S);
    const v1 = f(((i + 1) / n) * LOG_S);
    out.push({ on: 'spec', set: { reading: i === n - 1 ? aEnd(run) : v0 + (v1 - v0) * (n - i) }, delay: (i / n) * REAL_S, ease: 'linear' });
  }
  return out;
}

/** Mix, fill the cuvette, start logging: the same five steps for each hydroxide concentration. */
function run(n, r, beaker, naoh, conc) {
  const other = n === 1 ? 'naoh2' : 'naoh1';
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: `Run ${n}: pipette 10.0 mL of crystal violet solution into beaker ${n === 1 ? 'A' : 'B'}`,
      detail: n === 1
        ? 'The dye is very dilute, 2.0 × 10⁻⁵ mol dm⁻³, yet strongly coloured: its molar absorption coefficient at 590 nm is close to 9 × 10⁴ dm³ mol⁻¹ cm⁻¹.'
        : 'Use the same volume of dye as before. Only the hydroxide concentration changes between the runs.',
      action: { type: 'add', reagent: 'cv', to: beaker, amount: '10.0 mL', mode: 'pipette' },
      effects: [{ on: beaker, set: { level: 0.22, color: CV_STOCK }, over: 1.2 }],
      observe: 'A clear, deep violet solution.',
      ...(n === 1 ? { microAdd: { cv: 8 } } : {}),
    },
    {
      title: `Add 10.0 mL of ${conc} M sodium hydroxide and swirl`,
      detail: n === 1
        ? 'The reaction starts the moment the solutions meet, so work briskly from here. After mixing, `[OH^-]` is 0.025 mol dm⁻³, about 2500 times the dye concentration.'
        : 'After mixing, `[OH^-]` is 0.050 mol dm⁻³, twice the value in run 1. Both hydroxide solutions were made up to the same ionic strength with sodium chloride, so nothing else changes.',
      hints: [n === 1 ? 'Run 1 uses the more dilute of the two hydroxide solutions.' : 'This run needs double the hydroxide concentration of run 1.'],
      action: { type: 'add', reagent: naoh, to: beaker, amount: '10.0 mL', mode: 'pipette' },
      effects: [
        { on: beaker, set: { level: 0.44, color: CV_MIX, stir: 0.8 }, over: 0.8 },
        { on: beaker, set: { stir: 0 }, over: 0.8, delay: 1 },
      ],
      observe: 'The mixture is still violet, a little paler only because it has been diluted twofold.',
      equation: n === 1 ? 'CV^+(aq) + OH^-(aq) -> CVOH(aq)' : undefined,
      explain: n === 1 ? 'Hydroxide attacks the central carbon of the dye cation. The product, a carbinol, has lost the conjugation that joins the three rings, so it is colourless.' : undefined,
      wrong: [{ if: `add:${other}>${beaker}`, say: n === 1 ? 'Run 1 uses the 0.050 M sodium hydroxide. Keep the 0.100 M solution for run 2.' : 'Run 2 needs the 0.100 M sodium hydroxide, so that the hydroxide concentration is doubled.' }],
      ...(n === 1
        ? { microAdd: { oh: 12, na: 6 } }
        : {
            micro: {
              caption: 'Run 2: twice as many `OH^-` ions in the same volume, so each `CV^+` meets one twice as often.',
              species: SPECIES,
              init: { cv: 8, oh: 24, na: 6 },
              rules: [{ a: 'cv', b: 'oh', out: ['cvoh'], p: 0.06 }],
            },
          }),
    },
    {
      title: n === 1 ? 'Fill the cuvette three-quarters full from beaker A' : 'Rinse the cuvette with the new mixture, then fill it from beaker B',
      detail: n === 1
        ? 'Hold the cuvette by its frosted faces, fill it to about three quarters and wipe the clear faces with a tissue. Fingerprints and drops scatter light and read as absorbance.'
        : 'Tip the spent solution into the waste bottle and rinse twice with small portions of the new mixture, so that no old solution dilutes it.',
      action: { type: 'pour', from: beaker, to: 'cuvette' },
      effects: [
        { on: beaker, set: { level: 0.34 }, over: 0.7 },
        { on: 'cuvette', set: { level: 0.82, color: CV_MIX }, over: 0.7 },
      ],
      observe: 'The cuvette holds violet reaction mixture.',
      settle: 0.8,
    },
    {
      title: 'Put the cuvette in the spectrophotometer and close the lid',
      detail: 'The clear faces must sit in the light path. Close the lid: stray room light lowers the reading.',
      action: { type: 'place', item: 'cuvette', at: 'spec', how: 'in' },
      effects: [{ on: 'spec', set: { reading: r.a0 }, over: 0.01 }, { on: 'cuvette', set: { label: '' }, over: 0.01 }, { sfx: 'click' }],
      observe: `The absorbance at 590 nm reads ${r.a0.toFixed(3)}.`,
      explain: n === 1
        ? 'Some dye has already reacted, but that does not matter: for a first-order decay the gradient of ln A against time is the same wherever you start the clock.'
        : 'The first reading is lower than in run 1 because more dye reacted in the time it took to fill the cuvette. The reaction is clearly faster.',
      ...(n === 2 ? { graph: { title: 'Absorbance against time', xLabel: 'time / s', yLabel: 'A at 590 nm', yRange: /** @type {[number, number]} */ ([0, 0.9]), xRange: /** @type {[number, number]} */ ([0, LOG_S]), series: [{ name: 'Run 1', color: RUN1.color, points: curvePoints(RUN1), mode: /** @type {const} */ ('line') }] } } : {}),
    },
    {
      title: `Log the absorbance for ${LOG_S} s`,
      detail: 'Press **Start**. The data logger takes a reading every second; watch the display and the live trace.',
      action: {
        type: 'timing', auto: true,
        prompt: `Logging absorbance at 590 nm for ${LOG_S} s.`,
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: `Logging time, run ${n}`,
        during: [
          ...display(r),
          { on: 'cuvette', set: { color: n === 1 ? CV_HALF : CV_FADED }, ease: 'out' },
          { on: beaker, set: { color: n === 1 ? CV_HALF : CV_FADED }, ease: 'out' },
        ],
        trace: { title: 'Absorbance against time', xLabel: 'time / s', yLabel: 'A at 590 nm', name: `Run ${n}`, color: r.color, fn: absorbance(r), append: n === 2, yRange: [0, 0.9] },
      },
      observe: n === 1
        ? `The absorbance falls quickly at first and then more and more slowly, from ${r.a0.toFixed(3)} to ${aEnd(r).toFixed(3)}. The violet colour fades.`
        : `The absorbance falls about twice as fast as in run 1, from ${r.a0.toFixed(3)} to ${aEnd(r).toFixed(3)}. The solution is almost colourless.`,
      explain: n === 1 ? 'By the Beer–Lambert law the absorbance is proportional to `[CV^+]`, so the trace is a picture of the dye concentration against time.' : undefined,
      record: [
        { label: `A at 0 s, run ${n}`, value: r.a0 },
        { label: `A at ${LOG_S} s, run ${n}`, value: aEnd(r) },
        { label: `[OH^-], run ${n}`, value: r.oh, unit: 'mol dm^-3' },
      ],
    },
  ];
  return steps;
}

const SPECIES = {
  cv: { label: 'CV^+', color: '#7a3fe0', r: 13 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 9 },
  cvoh: { label: 'CVOH', color: '#d8d4e6', r: 13 },
  na: { label: 'Na^+', color: '#c9a6ff', r: 8 },
};

const kObs = (d, n) => Math.log(d[`A at 0 s, run ${n}`] / d[`A at ${LOG_S} s, run ${n}`]) / d[`Logging time, run ${n}`];

export default defineExperiment({
  id: 'kinetics-crystal-violet',
  title: 'Kinetics of crystal violet fading',
  subtitle: 'Follow a dye reacting with hydroxide in a spectrophotometer and find the rate law.',
  level: 'uni',
  field: 'physical',
  topics: ['kinetics', 'spectroscopy'],
  minutes: 90,
  difficulty: 3,
  symbol: 'Cv',
  objective: 'Follow the reaction of crystal violet with sodium hydroxide by its absorbance at 590 nm, show that it is first order in the dye, and use a second run at double the hydroxide concentration to find the order in hydroxide and the rate constant.',
  theory: [
    'The crystal violet cation, `CV^+`, is intensely violet because its three aromatic rings are conjugated through the central carbon atom. Hydroxide ions add to that carbon and give a colourless carbinol, `CVOH`. Only `CV^+` absorbs at 590 nm, so by the **Beer–Lambert law**, A = εcl, the absorbance is proportional to `[CV^+]`.',
    'The rate law has the form rate = k`[CV^+]`ᵐ`[OH^-]`ⁿ. Hydroxide is present in a several-thousand-fold excess, so its concentration is effectively constant during a run. The rate law collapses to rate = k′`[CV^+]`ᵐ with k′ = k`[OH^-]`ⁿ: the **isolation method**, and k′ is a pseudo rate constant.',
    'If m = 1 the dye decays exponentially and ln A = ln A₀ − k′t: a plot of ln A against t is a straight line of gradient −k′. Repeating the run at a different `[OH^-]` and comparing the two values of k′ gives n, and then k itself.',
  ],
  equations: ['CV^+(aq) + OH^-(aq) -> CVOH(aq)'],
  safety: [
    'Crystal violet is harmful, a suspected carcinogen and very toxic to aquatic life. It also stains skin and clothing: wear gloves and collect all waste in the labelled bottle, not the sink.',
    'Sodium hydroxide solution, even at 0.1 M, irritates skin and is dangerous to eyes: wear goggles.',
    'Wipe up any spill in the sample compartment at once. Liquid inside the instrument damages the optics.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'cv', name: 'Crystal violet', formula: 'C25H30N3Cl', conc: '20 µM', color: CV_STOCK, form: 'solution', hazards: ['harmful', 'health', 'environment'] },
    { id: 'naoh1', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.050 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'naoh2', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'spec', kind: 'spec', x: 250, label: 'Spectrophotometer', props: { wavelength: 590 }, state: { reading: '0.036' } },
    { id: 'rack', kind: 'rack', x: 470, scale: 0.9, label: 'Cuvette rack', props: { slots: 3 } },
    // The cuvettes carry their caption in state so that it can be hidden while they sit inside the instrument.
    { id: 'blank', kind: 'cuvette', in: 'spec', scale: 1.4, props: { slot: 0 }, state: { level: 0.82, color: C.water } },
    { id: 'cuvette', kind: 'cuvette', on: 'rack', scale: 1.4, props: { slot: 2 }, state: { label: 'Cuvette' } },
    { id: 'mixA', kind: 'beaker', x: 640, scale: 0.72, label: 'Beaker A' },
    { id: 'mixB', kind: 'beaker', x: 770, scale: 0.72, label: 'Beaker B' },
  ],
  micro: {
    caption: 'A `CV^+` cation becomes colourless `CVOH` when it collides successfully with `OH^-`. Hydroxide is in huge excess, so its concentration hardly changes.',
    species: SPECIES,
    init: {},
    rules: [{ a: 'cv', b: 'oh', out: ['cvoh'], p: 0.06 }],
  },
  steps: [
    {
      title: 'Zero the spectrophotometer on the water blank',
      detail: 'The instrument is set to 590 nm, where crystal violet absorbs most strongly, and a cuvette of deionised water is in the sample holder. Click the spectrophotometer to set zero.',
      hints: ['Absorbance is measured relative to a blank that contains everything except the dye.'],
      action: { type: 'tap', item: 'spec' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.01, delay: 0.3 }, { sfx: 'beep', delay: 0.3 }],
      observe: 'The display changes from 0.036 to 0.000.',
      explain: 'The cuvette walls and the solvent reflect and scatter a little light. Zeroing on the blank removes that, so later readings are due to the dye alone. Violet solutions absorb yellow-orange light, which is why 590 nm is used.',
    },
    {
      title: 'Take the blank out and stand it in the cuvette rack',
      action: { type: 'place', item: 'blank', at: 'rack', how: 'on' },
      effects: [{ on: 'blank', set: { label: 'Blank' }, over: 0.01 }],
      observe: 'The sample holder is empty and ready for the reaction mixture.',
      settle: 0.3,
    },
    ...run(1, RUN1, 'mixA', 'naoh1', '0.050'),
    {
      title: 'Choose the plot that tests for first-order kinetics',
      detail: 'Look at the trace in the **Graph** tab: a curve that falls steeply at first and then levels off.',
      action: {
        type: 'choose',
        prompt: 'If the reaction is first order in crystal violet, which plot of the logged data will be a straight line?',
        options: ['A against t', '1/A against t', 'ln A against t', 'A² against t'],
        answer: 2,
        feedback: ['A straight line of A against t would mean zero order: a constant rate. Your trace is clearly curved.', 'A straight line of 1/A against t is the test for second order in the dye.', null, 'No simple rate law gives a straight line for A² against t.'],
      },
      explain: 'For a first-order decay `[CV^+]` = `[CV^+]`₀e^(−k′t), so ln A = ln A₀ − k′t. The Graph tab now shows ln A against t for run 1: the points lie on a straight line, so the reaction is first order in crystal violet.',
      graph: {
        title: 'ln A against time',
        xLabel: 'time / s',
        yLabel: 'ln A',
        xRange: [0, LOG_S],
        yRange: [-3, 0],
        series: [{ name: 'Run 1', color: RUN1.color, points: lnPoints(RUN1), mode: 'points', fit: true }],
      },
    },
    {
      title: 'Calculate the pseudo-first-order rate constant for run 1',
      detail: 'The gradient of the ln A line is −k′. Use the first and last readings in your data table.',
      action: {
        type: 'input',
        prompt: `In run 1 the absorbance fell from ${RUN1.a0.toFixed(3)} to ${aEnd(RUN1).toFixed(3)} in ${LOG_S} s. What is k′?`,
        answer: (d) => kObs(d, 1),
        tolerance: 0.04,
        unit: 's^-1',
        solution: `k′ = ln(A₀ ÷ A) ÷ t = ln(${RUN1.a0.toFixed(3)} ÷ ${aEnd(RUN1).toFixed(3)}) ÷ ${LOG_S} = ${Math.log(RUN1.a0 / aEnd(RUN1)).toFixed(3)} ÷ ${LOG_S} = 4.0 × 10⁻³ s⁻¹. The half-life is ln 2 ÷ k′, about 170 s.`,
      },
    },
    {
      title: 'Take the cuvette out of the spectrophotometer',
      detail: 'Stand it in the rack. The spent solution goes into the dye waste bottle.',
      action: { type: 'place', item: 'cuvette', at: 'rack', how: 'on' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.01 }, { on: 'cuvette', set: { label: 'Cuvette' }, over: 0.01 }],
      observe: 'The mixture left in beaker A has faded to the same pale lilac as the cuvette.',
      settle: 0.3,
    },
    ...run(2, RUN2, 'mixB', 'naoh2', '0.100'),
    {
      title: 'Calculate the pseudo-first-order rate constant for run 2',
      action: {
        type: 'input',
        prompt: `In run 2 the absorbance fell from ${RUN2.a0.toFixed(3)} to ${aEnd(RUN2).toFixed(3)} in ${LOG_S} s. What is k′ for this run?`,
        answer: (d) => kObs(d, 2),
        tolerance: 0.04,
        unit: 's^-1',
        solution: `k′ = ln(${RUN2.a0.toFixed(3)} ÷ ${aEnd(RUN2).toFixed(3)}) ÷ ${LOG_S} = ${Math.log(RUN2.a0 / aEnd(RUN2)).toFixed(3)} ÷ ${LOG_S} = 8.0 × 10⁻³ s⁻¹, twice the value in run 1.`,
      },
      graph: {
        title: 'ln A against time',
        xLabel: 'time / s',
        yLabel: 'ln A',
        xRange: [0, LOG_S],
        yRange: [-3, 0],
        series: [
          { name: 'Run 1, 0.025 M OH⁻', color: RUN1.color, points: lnPoints(RUN1), mode: 'points', fit: true },
          { name: 'Run 2, 0.050 M OH⁻', color: RUN2.color, points: lnPoints(RUN2), mode: 'points', fit: true },
        ],
      },
    },
    {
      title: 'Deduce the order with respect to hydroxide',
      detail: 'The Graph tab shows ln A against t for both runs. Compare the gradients.',
      action: {
        type: 'choose',
        prompt: 'Doubling `[OH^-]` from 0.025 to 0.050 mol dm⁻³ doubled k′. What is the rate law?',
        options: [
          'rate = k`[CV^+]`: zero order in hydroxide',
          'rate = k`[CV^+]``[OH^-]`: first order in each',
          'rate = k`[CV^+]``[OH^-]`²: second order in hydroxide',
          'rate = k`[OH^-]`: zero order in the dye',
        ],
        answer: 1,
        feedback: ['If hydroxide did not appear in the rate law, k′ would have been the same in both runs.', null, 'Second order in hydroxide would have made k′ four times larger, not twice.', 'Both ln A plots are straight lines, so the reaction is first order in the dye.'],
      },
      explain: 'k′ = k`[OH^-]`ⁿ. Doubling the concentration multiplied k′ by 2 = 2ⁿ, so n = 1. The reaction is second order overall, which fits a single bimolecular step in which `OH^-` attacks `CV^+`.',
    },
    {
      title: 'Calculate the second-order rate constant',
      action: {
        type: 'input',
        prompt: 'Use k′ = k`[OH^-]` with your result for run 1, where `[OH^-]` = 0.025 mol dm⁻³. What is k?',
        answer: (d) => kObs(d, 1) / d['[OH^-], run 1'],
        tolerance: 0.04,
        unit: 'dm^3 mol^-1 s^-1',
        solution: 'k = k′ ÷ `[OH^-]` = 4.0 × 10⁻³ ÷ 0.025 = 0.16 dm³ mol⁻¹ s⁻¹. Run 2 gives the same value, 8.0 × 10⁻³ ÷ 0.050 = 0.16, which confirms the rate law.',
      },
    },
  ],
  wrong: [
    { if: 'add:*>cuvette', say: 'Mix the two solutions in the beaker first, then fill the cuvette from the beaker.' },
    { if: 'add:*>blank', say: 'The blank must stay as pure water. It is the reference for zero absorbance.' },
    { if: 'add:water>*', say: 'Extra water would change both concentrations. Each run is exactly 10.0 mL of dye plus 10.0 mL of hydroxide.' },
    { if: 'tap:spec', say: 'The instrument is already zeroed on the blank. Zeroing it again on a sample would wipe out the reading you want.' },
    { if: 'drag:blank>spec', say: 'The blank has done its job. The sample holder is for the reaction mixture now.' },
  ],
  summary: [
    'With hydroxide in large excess its concentration stays constant, and the rate law reduces to rate = k′`[CV^+]`: pseudo-first-order conditions.',
    'A straight line for ln A against t shows first order in the dye; the gradient is −k′.',
    'Doubling `[OH^-]` doubled k′, so the reaction is also first order in hydroxide: rate = k`[CV^+]``[OH^-]` with k about 0.16 dm³ mol⁻¹ s⁻¹.',
    'Absorbance can stand in for concentration because A = εcl. Always zero on a blank and keep the cuvette faces clean.',
  ],
  cover: 6,
});
