// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const E0 = 1.1; // V, standard e.m.f. of the zinc–copper cell
const SLOPE = 0.0592 / 2; // V per tenfold change in [Cu2+] at 298 K

/** The four copper half-cell solutions, most dilute first. */
const SOLUTIONS = [
  { id: 'cu0001', conc: '0.0010', log: -3, e: 1.011, color: 'rgba(176,216,244,0.24)', ions: 1, look: 'practically colourless' },
  { id: 'cu001', conc: '0.010', log: -2, e: 1.041, color: 'rgba(150,202,242,0.32)', ions: 2, look: 'the faintest blue' },
  { id: 'cu01', conc: '0.10', log: -1, e: 1.07, color: C.cuso4Pale, ions: 5, look: 'pale blue' },
  { id: 'cu1', conc: '1.0', log: 0, e: 1.1, color: C.cuso4, ions: 12, look: 'deep blue' },
];
const label = (s) => `E, ${s.conc} M`;

/** @returns {import('../../src/types').MicroDef} */
const view = (s) => ({
  caption: `At the copper surface in ${s.conc} M solution: \`Cu^2+\` ions arrive, take two electrons and join the metal, while copper atoms leave as ions. The fewer ions there are, the less often they arrive, and the less positive the electrode becomes.`,
  species: {
    cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
    so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
    cu: { label: 'Cu', color: '#c0703a', r: 12 },
  },
  init: { cu2: s.ions, so4: s.ions },
  lattice: [{ species: 'cu', rows: 2, cols: 7 }],
});

/** Empty the copper half-cell, refill it with the next solution and read the voltmeter. */
function reading(i) {
  const s = SOLUTIONS[i];
  const last = i === SOLUTIONS.length - 1;
  /** @type {import('../../src/types').Step[]} */
  const steps = [];
  if (i > 0) {
    steps.push({
      title: 'Empty the copper half-cell and rinse it',
      detail: i === 1
        ? 'Click the beaker with the copper electrode. Tip the solution into the heavy-metal waste, then rinse the beaker, the electrode and the end of the salt bridge with a little of the next solution.'
        : 'Rinse the beaker, the electrode and the end of the salt bridge with a little of the next solution.',
      action: { type: 'tap', item: 'cuCell' },
      effects: [
        { on: 'cuCell', set: { level: 0 }, over: 0.8 },
        { on: 'meter', set: { reading: '0.000' }, over: 0.01, delay: 0.3 },
      ],
      observe: 'With the beaker empty the circuit is broken and the voltmeter falls to zero.',
    });
  }
  steps.push(
    {
      title: i === 0 ? `Pour 50 mL of ${s.conc} M copper(II) sulfate into the beaker with the copper electrode` : `Refill it with 50 mL of ${s.conc} M copper(II) sulfate`,
      detail: i === 0
        ? 'Start with the **most dilute** solution and work up. A drop of dilute solution carried over into a concentrated one changes nothing; the other way round it would ruin the reading.'
        : `This solution is ten times more concentrated than the last. Each one was made from the 1.0 M stock by tenfold dilution in a volumetric flask.`,
      hints: i === 0 ? ['Think about carry-over between solutions: which order makes contamination harmless?'] : ['Work up the series in order: the next solution is ten times more concentrated than the last.'],
      action: { type: 'add', reagent: s.id, to: 'cuCell', amount: '50 mL' },
      effects: [
        { on: 'cuCell', set: { level: 0.6, color: s.color }, over: 1.2 },
        ...(i > 0 ? /** @type {import('../../src/types').Effect[]} */ ([{ on: 'meter', set: { reading: s.e.toFixed(3) }, over: 0.01, delay: 1.3 }]) : []),
      ],
      observe: i === 0 ? `The solution is ${s.look}.` : `The solution is ${s.look}. The voltmeter settles at a higher value than before.`,
      micro: view(s),
    },
  );
  if (i === 0) return steps;
  steps.push({
    title: `Record the e.m.f. with ${s.conc} M copper(II) sulfate`,
    detail: 'Wait for the reading to become steady, then click the voltmeter.',
    action: { type: 'measure', item: 'meter' },
    record: [{ label: label(s), value: s.e, unit: 'V' }],
    observe: `E = ${s.e.toFixed(3)} V.`,
    ...(last
      ? {
          explain: 'Each tenfold increase in `[Cu^2+]` raised the e.m.f. by about 0.030 V. The Graph tab shows E plotted against log₁₀`[Cu^2+]`.',
          graph: {
            title: 'E against log₁₀[Cu²⁺]',
            xLabel: 'log₁₀([Cu²⁺] / mol dm⁻³)',
            yLabel: 'E / V',
            xRange: /** @type {[number, number]} */ ([-3.5, 0.5]),
            yRange: /** @type {[number, number]} */ ([1.0, 1.11]),
            series: [{ points: SOLUTIONS.map((q) => /** @type {[number, number]} */ ([q.log, q.e])), mode: /** @type {const} */ ('points'), fit: true }],
          },
        }
      : {}),
  });
  return steps;
}

const gradient = (d) => (d['E, 1.0 M'] - d['E, 0.0010 M']) / 3;

export default defineExperiment({
  id: 'nernst-equation',
  title: 'The Nernst equation',
  subtitle: 'Measure how the e.m.f. of a zinc–copper cell depends on the copper ion concentration.',
  level: 'uni',
  field: 'physical',
  topics: ['electrochemistry'],
  minutes: 75,
  difficulty: 2,
  symbol: 'E',
  objective: 'Measure the e.m.f. of the cell Zn | Zn²⁺ (1.0 M) || Cu²⁺ | Cu for four copper ion concentrations, plot E against log₁₀[Cu²⁺], and use the gradient to find the number of electrons transferred.',
  theory: [
    'In the zinc–copper cell, zinc is oxidised (`Zn -> Zn^2+ + 2e^-`) and copper ions are reduced (`Cu^2+ + 2e^- -> Cu`). With both ions at 1.0 mol dm⁻³ the e.m.f. is the standard value, E° = +0.34 − (−0.76) = 1.10 V.',
    'Away from standard conditions the **Nernst equation** applies: E = E° − (RT ÷ nF) ln Q, with Q = `[Zn^2+]` ÷ `[Cu^2+]` for this cell. Keeping `[Zn^2+]` at 1.0 mol dm⁻³ gives E = E° + (2.303RT ÷ nF) log₁₀`[Cu^2+]`. At 298 K, 2.303RT ÷ F = 0.0592 V, so a plot of E against log₁₀`[Cu^2+]` is a straight line of gradient 0.0592 ÷ n volts.',
    'The voltmeter must have a very high resistance. Then almost no current flows, the concentrations do not change and there is no voltage drop inside the cell, so the reading is the true e.m.f. The salt bridge completes the circuit by letting ions move between the beakers without the solutions mixing.',
    'Strictly, the Nernst equation is written in activities, not concentrations. In real concentrated copper(II) sulfate the ions interact strongly and the measured gradient comes out lower. The solutions in this virtual lab behave ideally.',
  ],
  equations: [
    'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    'Cu^2+(aq) + 2e^- <=> Cu(s)',
    'Zn^2+(aq) + 2e^- <=> Zn(s)',
  ],
  safety: [
    'Copper(II) sulfate at 1.0 M is harmful if swallowed and irritates eyes and skin. Zinc sulfate at 1.0 M can cause serious eye damage. Wear goggles and rinse splashes away at once.',
    'Both metal salts are very toxic to aquatic life: pour all solutions into the heavy-metal waste container, not the sink.',
    'Wipe up spills near the voltmeter and its leads, and wash your hands at the end.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'znso4', name: 'Zinc sulfate', formula: 'ZnSO4', conc: '1.0 M', color: C.water, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'cu0001', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '0.0010 M', color: SOLUTIONS[0].color, form: 'solution' },
    { id: 'cu001', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '0.010 M', color: SOLUTIONS[1].color, form: 'solution' },
    { id: 'cu01', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '0.10 M', color: SOLUTIONS[2].color, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'cu1', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '1.0 M', color: SOLUTIONS[3].color, form: 'solution', hazards: ['harmful', 'irritant', 'environment'] },
  ],
  tools: [{ id: 'bridge', name: 'Salt bridge (KNO3)', icon: 'tongs' }],
  scene: [
    { id: 'znCell', kind: 'beaker', x: 310, label: 'Zinc half-cell' },
    { id: 'znE', kind: 'electrode', in: 'znCell', props: { side: 'left', metal: 'zinc' } },
    { id: 'cuCell', kind: 'beaker', x: 610, label: 'Copper half-cell' },
    { id: 'cuE', kind: 'electrode', in: 'cuCell', props: { side: 'right', metal: 'copper' } },
    { id: 'saltBridge', kind: 'saltBridge', props: { from: 'znCell', to: 'cuCell' }, state: { visible: 0 } },
    { id: 'meter', kind: 'meter', x: 460, label: 'Voltmeter', props: { title: 'High-resistance V' }, state: { reading: '0.000', unit: 'V' } },
    { id: 'wNeg', kind: 'wire', props: { from: 'meter', fromPort: 'neg', to: 'znE', color: '#20262c' } },
    { id: 'wPos', kind: 'wire', props: { from: 'meter', fromPort: 'pos', to: 'cuE', color: '#d2483e' } },
  ],
  micro: {
    caption: 'The surface of the copper electrode. The solution will be added next.',
    species: {
      cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
      so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
      cu: { label: 'Cu', color: '#c0703a', r: 12 },
    },
    init: {},
    lattice: [{ species: 'cu', rows: 2, cols: 7 }],
  },
  steps: [
    {
      title: 'Pour 50 mL of 1.0 M zinc sulfate into the beaker with the zinc electrode',
      detail: 'Both electrodes have been cleaned to bright metal with emery paper: an oxide film gives low, drifting readings. This half-cell stays the same for the whole experiment. It is the fixed reference against which the copper half-cell is compared.',
      action: { type: 'add', reagent: 'znso4', to: 'znCell', amount: '50 mL' },
      effects: [{ on: 'znCell', set: { level: 0.6, color: C.water }, over: 1.2 }],
      observe: 'A colourless solution covers the lower half of the zinc electrode.',
    },
    ...reading(0),
    {
      title: 'Join the two beakers with the salt bridge',
      detail: 'The bridge is a tube of agar gel made with saturated potassium nitrate. Lower one end into each solution.',
      hints: ['The voltmeter reads nothing because the circuit is not complete: electrons can move through the wires, but nothing connects the two solutions.'],
      action: { type: 'use', tool: 'bridge', on: 'cuCell' },
      effects: [
        { on: 'saltBridge', set: { visible: 1 }, over: 0.5, delay: 0.5 },
        { on: 'meter', set: { reading: SOLUTIONS[0].e.toFixed(3) }, over: 0.01, delay: 1.1 },
        { sfx: 'beep', delay: 1.1 },
      ],
      observe: 'As soon as the bridge dips into both solutions the voltmeter jumps from zero to just over one volt.',
      explain: '`K^+` and `NO3^-` ions move through the gel and carry charge between the solutions. They are chosen because they react with nothing in either beaker and move at nearly the same speed.',
    },
    {
      title: 'Predict the polarity of the cell',
      action: {
        type: 'choose',
        prompt: 'The voltmeter reads positive with its red lead on copper. If a current were allowed to flow, which way would electrons move in the wire?',
        options: [
          'From copper to zinc, because copper is the better conductor',
          'From the copper(II) sulfate to the zinc sulfate through the salt bridge',
          'From zinc to copper, because zinc is oxidised more readily',
          'In both directions equally, because the cell is at equilibrium',
        ],
        answer: 2,
        feedback: ['Conductivity does not decide the direction. Compare how easily the two metals lose electrons.', 'Electrons do not travel through the solutions or the salt bridge: ions carry the charge there.', null, 'A cell at equilibrium would have an e.m.f. of zero. This one reads over a volt.'],
      },
      explain: 'Zinc has the more negative electrode potential, so it is the negative electrode: `Zn -> Zn^2+ + 2e^-`. The electrons would flow through the wire to the copper, where `Cu^2+ + 2e^- -> Cu`.',
    },
    {
      title: `Record the e.m.f. with ${SOLUTIONS[0].conc} M copper(II) sulfate`,
      detail: 'Wait for the reading to become steady, then click the voltmeter.',
      action: { type: 'measure', item: 'meter' },
      record: [{ label: label(SOLUTIONS[0]), value: SOLUTIONS[0].e, unit: 'V' }],
      observe: `E = ${SOLUTIONS[0].e.toFixed(3)} V, well below the standard value of 1.10 V.`,
    },
    ...reading(1),
    ...reading(2),
    ...reading(3),
    {
      title: 'Find the gradient of the graph',
      detail: 'Use the first and last points, which lie on the fitted line: they are three units of log₁₀`[Cu^2+]` apart.',
      action: {
        type: 'input',
        prompt: 'What is the gradient of E against log₁₀`[Cu^2+]`, in volts per tenfold change in concentration?',
        answer: gradient,
        tolerance: 0.04,
        unit: 'V',
        solution: 'Gradient = (1.100 − 1.011) ÷ (0 − (−3)) = 0.089 ÷ 3 = 0.0297 V for each tenfold change in `[Cu^2+]`.',
      },
    },
    {
      title: 'Deduce the number of electrons transferred',
      action: {
        type: 'input',
        prompt: 'The Nernst equation predicts a gradient of 0.0592 ÷ n volts at 298 K. What value of n does your gradient give?',
        answer: (d) => (2 * SLOPE) / gradient(d),
        tolerance: 0.05,
        solution: 'n = 0.0592 ÷ 0.0297 = 1.99, so n = 2: two electrons are transferred for each copper ion, as in `Cu^2+ + 2e^- -> Cu`. The intercept at log₁₀`[Cu^2+]` = 0 is E° = 1.10 V.',
      },
    },
    {
      title: 'Explain the trend',
      action: {
        type: 'choose',
        prompt: 'Why does the e.m.f. fall when the copper(II) sulfate is diluted?',
        options: [
          'The equilibrium `Cu^2+ + 2e^- <=> Cu` shifts to the left, so the copper electrode becomes less positive',
          'The dilute solution has a higher resistance, so more voltage is lost inside the cell',
          'There are too few copper ions to carry the current',
          'Dilution makes the zinc electrode less reactive',
        ],
        answer: 0,
        feedback: [null, 'A high-resistance voltmeter draws almost no current, so there is no voltage drop across the internal resistance.', 'Practically no current flows during the measurement. The e.m.f. is an equilibrium property.', 'The zinc half-cell was not changed at all.'],
      },
      explain: 'Lowering `[Cu^2+]` makes the reduction less favourable, so the potential of the copper electrode falls by 0.0296 V for each tenfold dilution while the zinc electrode stays where it was. The difference between them, the e.m.f., falls by the same amount.',
    },
    {
      title: 'Use the cell to measure a concentration',
      detail: 'This is how ion-selective electrodes and pH meters work: a measured voltage is turned into a concentration with the Nernst equation.',
      action: {
        type: 'input',
        prompt: 'A copper(II) sulfate solution of unknown concentration gives E = 1.056 V in the same cell. Use E = 1.100 + 0.0296 log₁₀`[Cu^2+]` to find `[Cu^2+]`.',
        answer: Math.pow(10, (1.056 - E0) / SLOPE),
        tolerance: 0.12,
        unit: 'mol dm^-3',
        solution: 'log₁₀`[Cu^2+]` = (1.056 − 1.100) ÷ 0.0296 = −1.49, so `[Cu^2+]` = 10^(−1.49) = 0.033 mol dm⁻³. Because the scale is logarithmic, an error of 1 mV in E changes the answer by about 8 %.',
      },
    },
  ],
  wrong: [
    { if: 'add:cu*>znCell', say: 'Copper(II) ions must not go into the zinc half-cell: copper would plate straight onto the zinc and the cell would be short-circuited.' },
    { if: 'add:znso4>cuCell', say: 'Zinc sulfate belongs in the beaker with the zinc electrode.' },
    { if: 'add:cu*>cuCell', say: 'Work from the most dilute copper(II) sulfate to the most concentrated, and empty and rinse the beaker before each new solution.' },
    { if: 'use:bridge>*', say: 'The salt bridge goes in once, when both beakers hold their solutions. After that it stays in place.' },
  ],
  summary: [
    'E = E° + (0.0592 ÷ n) log₁₀`[Cu^2+]` at 298 K when `[Zn^2+]` is 1.0 mol dm⁻³: E against log₁₀`[Cu^2+]` is a straight line.',
    'The gradient was 0.030 V for each tenfold change in concentration, which gives n = 2; the intercept is E° = 1.10 V.',
    'Use a high-resistance voltmeter so that no current flows, and a salt bridge to complete the circuit.',
    'Work from dilute to concentrated solutions so that carry-over does not matter.',
    'A measured cell voltage can be turned into a concentration: the basis of potentiometry and the pH meter.',
  ],
  cover: 13,
});
