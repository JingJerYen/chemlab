// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Bench layout: cuvettes stand in a row; the colorimeter cell holder is at SPEC_X - 50, 60 units up.
const SPEC_X = 640;
const HOLDER_X = SPEC_X - 50;
const HOLDER_Y = 60;

/** Standards made from 0.40 mol dm^-3 copper(II) sulfate, with the absorbance each gives at 635 nm in a 1 cm cuvette. */
const CUVETTES = [
  { id: 'c0', x: 180, label: 'Blank', conc: 0, A: 0, color: C.water, ions: 0 },
  { id: 'c1', x: 236, label: '0.10 M', conc: 0.1, A: 0.28, color: 'rgba(112,178,240,0.30)', ions: 4 },
  { id: 'c2', x: 292, label: '0.20 M', conc: 0.2, A: 0.55, color: 'rgba(82,158,236,0.46)', ions: 8 },
  { id: 'c3', x: 348, label: '0.30 M', conc: 0.3, A: 0.85, color: 'rgba(54,138,230,0.64)', ions: 12 },
  { id: 'c4', x: 404, label: '0.40 M', conc: 0.4, A: 1.12, color: 'rgba(30,114,220,0.84)', ions: 16 },
  { id: 'cx', x: 460, label: 'Unknown', conc: 0.25, A: 0.7, color: 'rgba(68,148,233,0.55)', ions: 10 },
];
const STANDARDS = CUVETTES.slice(0, 5);
const UNKNOWN = CUVETTES[5];

// Least-squares line through the blank and the four standards.
const N = STANDARDS.length;
const SX = STANDARDS.reduce((a, s) => a + s.conc, 0);
const SY = STANDARDS.reduce((a, s) => a + s.A, 0);
const SXX = STANDARDS.reduce((a, s) => a + s.conc * s.conc, 0);
const SXY = STANDARDS.reduce((a, s) => a + s.conc * s.A, 0);
const SLOPE = Number(((N * SXY - SX * SY) / (N * SXX - SX * SX)).toFixed(1)); // 2.8 dm^3 mol^-1

/** Send a measured cuvette back to its place in the row. */
const back = (c) => ({ on: c.id, set: { dx: c.x - HOLDER_X, dy: HOLDER_Y }, over: 0.5 });

/** @returns {import('../../src/types').MicroDef} */
const light = (c) => ({
  caption: c.ions
    ? `Red light (hν) enters from the top. In ${c.label === 'Unknown' ? 'the unknown' : `the ${c.label} standard`} some photons are absorbed by \`Cu^2+\` complexes; the rest reach the detector at the bottom.`
    : 'Red light (hν) enters from the top. In the blank there is nothing to absorb it, so every photon reaches the detector at the bottom.',
  species: {
    cu: { label: 'Cu^2+', color: '#3f8cff', r: 12 },
    ph: { label: 'hν', color: '#ff6a4a', r: 7 },
  },
  init: { cu: c.ions },
  rules: [{ a: 'ph', b: 'cu', out: ['cu'], p: 0.75 }],
  sink: ['ph'],
});

/** Put one cuvette in the colorimeter, then read it. */
function measure(c, prev) {
  const name = c === UNKNOWN ? 'the unknown solution' : `the ${c.label} standard`;
  return [
    {
      title: `Put the cuvette of ${name} in the colorimeter`,
      detail: c === CUVETTES[1]
        ? 'Hold a cuvette only by its ribbed sides, wipe the clear faces with a tissue and line them up with the light beam. The blank goes back in the row.'
        : 'Same cuvette type, same orientation, clear faces wiped.',
      action: /** @type {const} */ ({ type: 'place', item: c.id, at: 'spec', how: 'in' }),
      effects: [
        back(prev),
        { on: 'spec', set: { reading: c.A.toFixed(3) }, over: 0.3, delay: 0.7 },
        { sfx: /** @type {const} */ ('click'), delay: 0.5 },
      ],
      observe: `The display settles at ${c.A.toFixed(3)}.`,
      micro: light(c),
    },
    {
      title: `Record the absorbance of ${name}`,
      detail: 'Click the colorimeter to log the reading.',
      action: /** @type {const} */ ({ type: 'measure', item: 'spec' }),
      record: [{ label: c === UNKNOWN ? 'A, unknown' : `A, ${c.label}`, value: c.A }],
      observe: `${c === UNKNOWN ? 'Unknown' : c.label}: A = ${c.A.toFixed(2)}.`,
      microAdd: { ph: 14 },
    },
  ];
}

export default defineExperiment({
  id: 'colorimetry-beer-lambert',
  title: 'Colorimetry and the Beer-Lambert law',
  subtitle: 'Build a calibration line from copper(II) sulfate standards and read off the concentration of an unknown.',
  level: 'adv',
  field: 'analytical',
  topics: ['spectroscopy'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Ab',
  objective: 'Measure the absorbance of four standard copper(II) sulfate solutions at 635 nm, plot a calibration graph and use it to find the concentration of an unknown solution.',
  theory: [
    'A coloured solution absorbs some wavelengths of visible light. A colorimeter shines light of one colour through a cuvette and compares the intensity that emerges, I, with the intensity that went in, I₀. **Absorbance** is A = log₁₀(I₀/I).',
    'The **Beer-Lambert law** says A = εcl: absorbance is proportional to the concentration c and to the path length l. The constant ε, the molar absorption coefficient, depends on the substance and the wavelength.',
    'Because ε is rarely known exactly for a given instrument, a **calibration graph** is used: measure A for several solutions of known concentration, draw the best straight line, then read off the concentration that matches the absorbance of the unknown.',
    'The wavelength is chosen where the solution absorbs strongly. Copper(II) sulfate looks blue because it absorbs red and orange light, so a red filter or a setting near 635 nm is used.',
  ],
  safety: [
    'Copper(II) sulfate solution is harmful if swallowed, irritates the eyes and skin and is very toxic to aquatic life. Wear eye protection and collect the solutions for disposal.',
    'Cuvettes are fragile and easily scratched. Hold them by the ribbed sides and never use a brush on them.',
    'Keep liquids away from the colorimeter: wipe the outside of every cuvette before it goes in.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'stock', name: 'Stock solution', formula: 'CuSO4', conc: '0.40 M', color: C.cuso4, form: 'solution', hazards: ['harmful', 'environment'] },
  ],
  scene: [
    ...CUVETTES.map((c, i) => /** @type {import('../../src/types').ItemDef} */ ({
      id: c.id, kind: 'cuvette', x: c.x, scale: 1.3, label: c.label, props: { labelRow: i % 2 },
      state: c.id === 'c0' ? {} : { level: 0.8, color: c.color },
    })),
    { id: 'spec', kind: 'spec', x: SPEC_X, label: 'Colorimeter', props: { title: 'Colorimeter', wavelength: 635 }, state: { reading: '-.---', unit: 'A' } },
  ],
  micro: light(CUVETTES[0]),
  steps: [
    {
      title: 'Choose the wavelength',
      action: {
        type: 'choose',
        prompt: 'Copper(II) sulfate solution is blue. Which filter or wavelength setting gives the most sensitive measurements?',
        options: [
          'Blue, about 450 nm, to match the colour of the solution',
          'Red, about 635 nm, the light that the blue solution absorbs most',
          'Green, about 520 nm, the middle of the spectrum',
          'Any setting: absorbance does not depend on wavelength',
        ],
        answer: 1,
        feedback: [
          'Blue light is what the solution lets through. Hardly any is absorbed, so every reading would be close to zero.',
          null,
          'Green is absorbed only slightly by this solution. Choose the colour it absorbs most strongly.',
          'Absorbance depends very strongly on wavelength. That is why solutions are coloured.',
        ],
      },
      explain: 'A solution has the complementary colour to the light it absorbs. Working near the absorption maximum gives the largest change in absorbance for a given change in concentration.',
    },
    {
      title: 'Fill the blank cuvette three-quarters full with deionised water',
      detail: 'The blank contains everything except the coloured substance: the same solvent in the same kind of cuvette.',
      hints: ['The reference must have zero concentration of the absorbing species.'],
      action: { type: 'add', reagent: 'water', to: 'c0', amount: '3 mL' },
      effects: [{ on: 'c0', set: { level: 0.8, color: C.water }, over: 0.7 }],
      observe: 'The blank cuvette holds colourless water.',
      wrong: [{ if: 'add:stock>c0', say: 'The blank must not contain any copper(II) sulfate. Fill it with the solvent alone: deionised water.' }],
    },
    {
      title: 'Put the blank in the colorimeter',
      action: { type: 'place', item: 'c0', at: 'spec', how: 'in' },
      effects: [{ on: 'spec', set: { reading: '0.046' }, over: 0.3, delay: 0.7 }, { sfx: 'click', delay: 0.5 }],
      observe: 'With plain water in the beam the display shows 0.046, not zero.',
      explain: 'The cuvette walls and the water reflect and scatter a little light, so less than 100 % reaches the detector.',
      microAdd: { ph: 14 },
    },
    {
      title: 'Zero the colorimeter on the blank',
      detail: 'Click the colorimeter to press its zero (reference) button.',
      action: { type: 'tap', item: 'spec' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.2 }, { sfx: 'beep' }],
      observe: 'The display now reads 0.000 with the blank in place.',
    },
    {
      title: 'Explain the blank',
      action: {
        type: 'choose',
        prompt: 'Why is the colorimeter set to zero with a cuvette of water in it, and not with an empty cell holder?',
        options: [
          'Water absorbs red light strongly, and that must be measured first',
          'To warm up the lamp before the real measurements',
          'So that light lost to the cuvette and the solvent is cancelled out, leaving only absorbance due to the copper(II) ions',
          'Because an empty cell holder would damage the detector',
        ],
        answer: 2,
        feedback: [
          'Water absorbs almost no visible light. The small reading came mostly from reflection at the cuvette walls.',
          'Warming up is done before any cuvette goes in, and it is not what zeroing does.',
          null,
          'The detector is not harmed by an unobstructed beam.',
        ],
      },
      explain: 'After zeroing, I₀ is the light that passes through cuvette plus solvent. Any further drop in intensity is caused by the solute alone, so A = 0 corresponds to c = 0.',
    },
    ...CUVETTES.slice(1, 5).flatMap((c, i) => {
      const pair = measure(c, CUVETTES[i]);
      if (c === CUVETTES[4]) {
        Object.assign(pair[1], {
          graph: {
            title: 'Calibration graph at 635 nm',
            xLabel: '[CuSO₄] / mol dm⁻³',
            yLabel: 'absorbance',
            xRange: [0, 0.5],
            yRange: [0, 1.4],
            series: [{ name: 'Standards', points: STANDARDS.map((s) => /** @type {[number, number]} */ ([s.conc, s.A])), mode: 'points', fit: true }],
          },
          explain: 'Open the **Graph** tab: the blank and the four standards lie on a straight line through the origin, as the Beer-Lambert law predicts.',
        });
      }
      return pair;
    }),
    ...measure(UNKNOWN, CUVETTES[4]),
    {
      title: 'Find the gradient of the calibration line',
      detail: 'The gradient equals εl. With a 1 cm cuvette it is numerically equal to ε.',
      hints: ['The line passes through the origin, so gradient = A ÷ c for any point on it.'],
      action: {
        type: 'input',
        prompt: `The best-fit line passes through the origin and the point (0.40 mol dm⁻³, ${(SLOPE * 0.4).toFixed(2)}). What is its gradient?`,
        answer: SLOPE,
        tolerance: 0.03,
        unit: 'dm^3 mol^-1',
        solution: `Gradient = ${(SLOPE * 0.4).toFixed(2)} ÷ 0.40 mol dm⁻³ = ${SLOPE.toFixed(1)} dm³ mol⁻¹. The path length is 1 cm, so ε = ${SLOPE.toFixed(1)} dm³ mol⁻¹ cm⁻¹ at 635 nm.`,
      },
      record: [{ label: 'Gradient', value: SLOPE, unit: 'dm^3 mol^-1' }],
    },
    {
      title: 'Find the concentration of the unknown',
      hints: ['On the calibration line, A = gradient × c.'],
      action: {
        type: 'input',
        prompt: 'Use the absorbance of the unknown and the gradient of the calibration line to find its concentration.',
        answer: (d) => d['A, unknown'] / d['Gradient'],
        tolerance: 0.04,
        unit: 'mol dm^-3',
        solution: `c = A ÷ gradient = ${UNKNOWN.A.toFixed(2)} ÷ ${SLOPE.toFixed(1)} dm³ mol⁻¹ = ${(UNKNOWN.A / SLOPE).toFixed(2)} mol dm⁻³. On the graph, go across from A = ${UNKNOWN.A.toFixed(2)} to the line and read down.`,
      },
      graph: {
        title: 'Calibration graph at 635 nm',
        xLabel: '[CuSO₄] / mol dm⁻³',
        yLabel: 'absorbance',
        xRange: [0, 0.5],
        yRange: [0, 1.4],
        series: [
          { name: 'Standards', points: STANDARDS.map((s) => /** @type {[number, number]} */ ([s.conc, s.A])), mode: 'points', fit: true },
          { name: 'Unknown', points: [[0, UNKNOWN.A], [UNKNOWN.A / SLOPE, UNKNOWN.A], [UNKNOWN.A / SLOPE, 0]], mode: 'line' },
        ],
      },
    },
    {
      title: 'Evaluate the method',
      action: {
        type: 'choose',
        prompt: 'A second unknown gives A = 2.30, well above your highest standard (1.12). What should you do?',
        options: [
          'Extend the line and read the concentration from it',
          'Switch to a blue filter so that the reading is smaller',
          'Use a second cuvette behind the first',
          'Dilute it by a known factor so that A falls within the calibration range, then multiply back',
        ],
        answer: 3,
        feedback: [
          'The line is only known to be straight between the standards. At high absorbance so little light reaches the detector that readings bend away from it.',
          'A different wavelength would need a whole new calibration, and blue light is hardly absorbed at all.',
          'A longer path would make the absorbance even higher.',
          null,
        ],
      },
      explain: 'A calibration is valid only over the range of the standards. At A = 2.3 less than 1 % of the light gets through, so stray light and detector noise dominate. Diluting tenfold would bring the reading to about 0.23.',
    },
  ],
  wrong: [
    { if: 'add:stock>*', say: 'The standards are already made up. The stock solution is not needed in the cuvettes.' },
    { if: 'add:water>*', say: 'Adding water would dilute that solution and change its concentration.' },
    { if: 'drag:cx>spec', say: 'Measure all the standards first, so that the calibration is complete before the unknown goes in.' },
    { if: 'tap:spec', say: 'Do not press zero again: the colorimeter is zeroed once, with the blank.' },
  ],
  summary: [
    'Absorbance A = log₁₀(I₀/I), and A = εcl: at a fixed wavelength and path length, A is proportional to concentration.',
    'Choose the wavelength the solution absorbs most: the complementary colour (red light for a blue solution).',
    'Zero the instrument with a blank, so that only the solute contributes to the readings.',
    'A calibration line from standards turns an absorbance into a concentration: here 0.25 mol dm⁻³.',
    'Stay inside the range of the standards. Dilute anything that reads higher.',
  ],
  cover: 11,
});
