// @ts-check
import { defineExperiment, C } from '../../src/define.js';

/** Colour of the tris(phenanthroline)iron(II) complex at c mg L⁻¹ of iron, seen through a flask. */
const ferroin = (c) => (c <= 0 ? C.water : `rgba(244,${Math.round(140 - 12 * c)},50,${Math.min(0.92, 0.34 + 0.13 * c).toFixed(2)})`);
const FE3 = 'rgba(232,206,120,0.30)'; // very dilute iron(III): the faintest yellow

// Flask id, iron concentration after dilution to the mark (mg L⁻¹), level before any reagent is added.
const FLASKS = [
  { id: 'fb', c: 0, l0: 0 },
  { id: 'f1', c: 1, l0: 0.03 },
  { id: 'f2', c: 2, l0: 0.04 },
  { id: 'f3', c: 4, l0: 0.06 },
  { id: 'fu', c: 2.57, l0: 0.1 },
];

/** One effect per flask. */
const each = (fn, over = 1, delay = 0) => FLASKS.map((f) => ({ on: f.id, set: fn(f), over, delay }));

// The cuvette becomes a child of the spectrophotometer once it has been placed in it.
// These offsets bring it back to its place on the bench between readings.
const OUT_X = -95;
const OUT_Y = 60;
const LIFT = -46;

/** Lift the cuvette out of the cell holder, put it back on the bench and empty it. */
const takeOut = (t) => [
  { on: 'cuv', set: { dy: LIFT }, over: 0.25, delay: t },
  { on: 'cuv', set: { dx: OUT_X }, over: 0.35, delay: t + 0.25 },
  { on: 'cuv', set: { dy: OUT_Y }, over: 0.25, delay: t + 0.6 },
  { on: 'cuv', set: { level: 0 }, over: 0.3, delay: t + 0.85 },
  { on: 'cuv', set: { label: 'Cuvette' }, over: 0.1, delay: t + 0.85 },
];

/** Put the filled cuvette into the cell holder, show the reading, then take it out again. */
const readAndReturn = (reading, t) => [
  { on: 'cuv', set: { label: '' }, over: 0.1, delay: t },
  { on: 'cuv', set: { dy: LIFT }, over: 0.25, delay: t },
  { on: 'cuv', set: { dx: 0 }, over: 0.35, delay: t + 0.25 },
  { on: 'cuv', set: { dy: 0 }, over: 0.25, delay: t + 0.6 },
  { on: 'spec', set: { reading }, over: 0.1, delay: t + 0.95 },
  /** @type {const} */ ({ sfx: 'beep', delay: t + 0.95 }),
  ...takeOut(t + 1.8),
];

const POINTS = /** @type {[number, number][]} */ ([[0, 0], [1, 0.201], [2, 0.396], [4, 0.797]]);

/** Fill the cuvette from a flask and read it. */
function measure(flask, name, c, A, extra = {}) {
  return {
    title: `Fill the cuvette with ${name} and read its absorbance`,
    action: /** @type {const} */ ({ type: 'pour', from: flask, to: 'cuv' }),
    effects: [
      { on: flask, set: { stopper: 0 }, over: 0.1 },
      { on: flask, set: { level: 0.86 }, over: 0.5 },
      { on: 'cuv', set: { level: 0.8, color: ferroin(c) }, over: 0.4 },
      ...readAndReturn(A.toFixed(3), 0.5),
    ],
    settle: 3.6,
    record: [{ label: `A, ${name}`, value: A }],
    observe: `Absorbance at 510 nm: ${A.toFixed(3)}.`,
    ...extra,
  };
}

export default defineExperiment({
  id: 'spectrophotometric-iron',
  title: 'Spectrophotometric determination of iron',
  subtitle: 'Turn iron into an orange-red phenanthroline complex and measure it against a calibration line.',
  level: 'uni',
  field: 'analytical',
  topics: ['spectroscopy'],
  minutes: 120,
  difficulty: 3,
  symbol: 'Fe',
  objective: 'Determine the iron concentration of a water sample by converting the iron into tris(1,10-phenanthroline)iron(II), measuring the absorbance at 510 nm, and reading the concentration from a calibration line prepared with iron standards.',
  theory: [
    'Iron(II) reacts with three molecules of 1,10-phenanthroline (phen), a bidentate nitrogen ligand, to give the intensely **orange-red** complex `[Fe(phen)3]^2+`. It absorbs strongly at 510 nm (molar absorptivity about 1.1 × 10⁴ L mol⁻¹ cm⁻¹), is stable for days, and its colour does not depend on pH between about 2 and 9.',
    'Only iron(II) gives the colour, and samples exposed to air contain iron(III). All the iron is therefore first **reduced** with hydroxylamine hydrochloride. An ethanoate buffer then brings the pH to about 4 to 5, where the complex forms quickly and completely and iron does not hydrolyse.',
    'The **Beer-Lambert law**, A = εcl, says that absorbance is proportional to concentration for a fixed path length l. A series of standards treated in exactly the same way as the sample gives a straight calibration line, and the unknown is read from it. The unknown must lie inside the range of the standards.',
    'A **reagent blank** contains everything except iron. Setting the instrument to zero absorbance with the blank in the beam cancels the absorbance of the reagents, the solvent and the cuvette, and any trace of iron in the reagents.',
  ],
  equations: [
    '4Fe^3+(aq) + 2NH2OH(aq) -> 4Fe^2+(aq) + N2O(g) + 4H^+(aq) + H2O(l)',
    'Fe^2+(aq) + 3phen(aq) -> [Fe(phen)3]^2+(aq)',
  ],
  safety: [
    'Hydroxylamine hydrochloride is harmful, a skin sensitiser and a suspected carcinogen. Wear gloves and avoid skin contact.',
    '1,10-Phenanthroline is toxic if swallowed and very toxic to aquatic life. Collect all coloured solutions in the labelled waste container.',
    'The iron standard is made up in dilute acid and is an irritant. Wear goggles.',
    'Use a pipette filler for every transfer. Keep liquids away from the cell compartment of the spectrophotometer and wipe up drips at once.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'sample', name: 'Water sample', formula: 'Fe^3+', conc: 'unknown', color: FE3, form: 'solution' },
    { id: 'hydrox', name: 'Hydroxylamine hydrochloride', formula: 'NH2OH.HCl', conc: '10 %', color: C.water, form: 'solution', hazards: ['harmful', 'health', 'environment'] },
    { id: 'phen', name: '1,10-Phenanthroline', formula: 'C12H8N2', conc: '0.1 %', color: C.water, form: 'solution', hazards: ['toxic', 'environment'] },
    { id: 'buffer', name: 'Sodium ethanoate', formula: 'CH3COONa', conc: '10 %', color: C.water, form: 'solution' },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'fb', kind: 'volumetric', x: 110, scale: 0.62, label: 'Blank' },
    { id: 'f1', kind: 'volumetric', x: 186, scale: 0.62, label: '1.00 mg/L', props: { labelRow: 1 }, state: { level: 0.03, color: C.water } },
    { id: 'f2', kind: 'volumetric', x: 262, scale: 0.62, label: '2.00 mg/L', state: { level: 0.04, color: C.water } },
    { id: 'f3', kind: 'volumetric', x: 338, scale: 0.62, label: '4.00 mg/L', props: { labelRow: 1 }, state: { level: 0.06, color: C.water } },
    { id: 'fu', kind: 'volumetric', x: 414, scale: 0.62, label: 'Unknown' },
    { id: 'spec', kind: 'spec', x: 650, label: 'Spectrophotometer', props: { wavelength: 510 }, state: { reading: '-.---', unit: 'A' } },
    { id: 'cuv', kind: 'cuvette', x: 505, state: { label: 'Cuvette' } },
  ],
  micro: {
    caption: 'Iron in an aerated water sample is mostly `Fe^3+`, which does not give the coloured complex.',
    species: {
      fe3: { label: 'Fe^3+', color: '#a9781c', r: 12 },
      red: { label: 'NH2OH', color: '#4f6f9a', r: 16 },
      fe2: { label: 'Fe^2+', color: '#4f8f62', r: 12 },
      phen: { label: 'phen', color: '#66788a', r: 13 },
      c2: { label: 'Fe(phen)2', color: '#b8743a', r: 22 },
      cplx: { label: 'Fe(phen)3', color: '#d2501e', r: 24 },
    },
    init: {},
    rules: [
      { a: 'fe3', b: 'red', out: ['fe2'] },
      { a: 'fe2', b: 'phen', also: 'phen', out: ['c2'] },
      { a: 'c2', b: 'phen', out: ['cplx'] },
    ],
  },
  steps: [
    {
      title: 'Pipette 10.00 mL of the water sample into the flask marked Unknown',
      detail: 'Three 100 mL volumetric flasks already hold 1.00, 2.00 and 4.00 mL of a 100 mg L⁻¹ iron standard, which will give 1.00, 2.00 and 4.00 mg L⁻¹ after dilution. The flask marked Blank gets the reagents only.',
      action: { type: 'add', reagent: 'sample', to: 'fu', amount: '10.00 mL', mode: 'pipette' },
      effects: [{ on: 'fu', set: { level: 0.1, color: FE3 }, over: 1.2 }],
      observe: 'The sample looks almost colourless: iron at this level cannot be seen or measured directly.',
      microAdd: { fe3: 4 },
    },
    {
      title: 'Add 2 mL of hydroxylamine hydrochloride to every flask',
      detail: 'Treat all five flasks alike. Drag the reagent to the Unknown flask; the bench shows the same addition to the others.',
      hints: ['The complexing agent only gives its colour with one oxidation state of iron.'],
      action: { type: 'add', reagent: 'hydrox', to: 'fu', amount: '2 mL each' },
      effects: [
        ...each((f) => ({ level: f.l0 + 0.02, stir: 0.5 }), 0.8),
        { on: 'fu', set: { color: C.water }, over: 1.2 },
        ...each(() => ({ stir: 0 }), 0.6, 1),
      ],
      observe: 'The last trace of yellow in the unknown disappears. Every flask is colourless.',
      equation: '4Fe^3+(aq) + 2NH2OH(aq) -> 4Fe^2+(aq) + N2O(g) + 4H^+(aq) + H2O(l)',
      microAdd: { red: 5 },
      wrong: [{ if: 'add:phen>fu', say: 'Reduce the iron first. Phenanthroline added to iron(III) gives only a weak, slowly changing colour.' }],
    },
    {
      title: 'Explain the reduction step',
      action: {
        type: 'choose',
        prompt: 'Why is hydroxylamine added before the phenanthroline?',
        options: [
          'To remove dissolved oxygen, which absorbs at 510 nm',
          'To buffer the solution',
          'To reduce `Fe^3+` to `Fe^2+`, because only iron(II) forms the orange-red complex',
          'To oxidise `Fe^2+` to `Fe^3+`, which reacts faster',
        ],
        answer: 2,
        feedback: [
          'Oxygen does not absorb visible light. It matters only because it oxidises iron(II).',
          'The buffer is sodium ethanoate, added later.',
          null,
          'Hydroxylamine is a reducing agent, and it is iron(II) that is wanted.',
        ],
      },
      explain: 'The method measures **total** iron: whatever its original oxidation state, all of it ends up as `Fe^2+`. An excess of hydroxylamine also stops air from re-oxidising it.',
    },
    {
      title: 'Add 10 mL of 1,10-phenanthroline solution to every flask',
      detail: 'The ligand must be in large excess, so that every iron ion picks up three molecules.',
      action: { type: 'add', reagent: 'phen', to: 'fu', amount: '10 mL each' },
      effects: [
        ...each((f) => ({ level: f.l0 + 0.1, color: f.c ? `rgba(244,150,60,${(0.3 + 0.08 * f.c).toFixed(2)})` : C.water }), 1.4),
      ],
      observe: 'An orange colour starts to develop in every flask except the blank.',
      equation: 'Fe^2+(aq) + 3phen(aq) -> [Fe(phen)3]^2+(aq)',
      explain: 'The solutions are still quite acidic, so the ligand is partly protonated and the complex forms slowly.',
      microAdd: { phen: 14 },
    },
    {
      title: 'Add 8 mL of sodium ethanoate solution to every flask',
      hints: ['The ligand is a base. In strong acid it is protonated and cannot bind the metal.'],
      action: { type: 'add', reagent: 'buffer', to: 'fu', amount: '8 mL each' },
      effects: [
        ...each((f) => ({ level: f.l0 + 0.17, color: f.c ? `rgba(240,${Math.round(112 - 8 * f.c)},44,${Math.min(0.94, 0.6 + 0.09 * f.c).toFixed(2)})` : C.water }), 1.2),
      ],
      observe: 'The colour deepens at once to a strong orange-red. The blank stays colourless.',
      explain: 'Ethanoate takes up the excess acid and holds the pH near 4.5, where phenanthroline is free to coordinate.',
    },
    {
      title: 'Make every flask up to the mark with deionised water and mix',
      detail: 'Bring the bottom of the meniscus onto the line with a dropper, at eye level. Stopper each flask and invert it ten times.',
      action: { type: 'add', reagent: 'water', to: 'fu', amount: 'to 100.0 mL' },
      effects: [
        ...each((f) => ({ level: 0.92, color: ferroin(f.c * 0.75) }), 1.4),
        ...each(() => ({ stopper: 1 }), 0.2, 1.5),
      ],
      observe: 'Diluted to 100.0 mL, the flasks show a graded series of orange shades. The unknown lies between the 2.00 and 4.00 mg L⁻¹ standards.',
      explain: 'The sample has been diluted from 10.00 mL to 100.0 mL: a dilution factor of 10 that must be undone in the calculation.',
    },
    {
      title: 'Leave the solutions for 10 minutes',
      detail: 'Absorbance readings are only comparable if the colour has developed fully in every flask.',
      action: { type: 'wait', label: 'Wait 10 minutes' },
      effects: [...each((f) => ({ color: ferroin(f.c) }), 1.8)],
      observe: 'The colours deepen slightly and then stop changing.',
    },
    {
      title: 'Fill the cuvette with the reagent blank',
      detail: 'Hold the cuvette by its frosted sides. Rinse it twice with the solution, fill it about three quarters full, check for air bubbles and wipe the clear faces with lens tissue.',
      hints: ['The first solution into the beam is the one that contains everything except the analyte.'],
      action: { type: 'pour', from: 'fb', to: 'cuv' },
      effects: [
        { on: 'fb', set: { stopper: 0 }, over: 0.1 },
        { on: 'fb', set: { level: 0.86 }, over: 0.5 },
        { on: 'cuv', set: { level: 0.8, color: C.water }, over: 0.5 },
      ],
      observe: 'The cuvette holds colourless blank solution.',
    },
    {
      title: 'Place the cuvette in the spectrophotometer',
      detail: 'The clear faces must be in the light path. Always put the cuvette in the same way round, then close the lid.',
      action: { type: 'place', item: 'cuv', at: 'spec', how: 'in' },
      effects: [{ on: 'cuv', set: { label: '' }, over: 0.1 }, { on: 'spec', set: { reading: '0.012' }, over: 0.1, delay: 0.3 }],
      observe: 'With the blank in the beam the display shows a small absorbance, 0.012.',
    },
    {
      title: 'Set zero absorbance on the blank',
      detail: 'Click the spectrophotometer to press **ZERO**. Then take the cuvette out and empty it.',
      action: { type: 'tap', item: 'spec' },
      effects: [
        /** @type {const} */ ({ sfx: 'beep' }),
        { on: 'spec', set: { reading: '0.000' }, over: 0.1, delay: 0.2 },
        ...takeOut(1.2),
      ],
      settle: 2.5,
      observe: 'The display reads 0.000.',
      explain: 'Everything the blank absorbs (reagents, water, glass) is now subtracted from every later reading.',
      record: [{ label: 'A, blank', value: 0 }],
    },
    measure('f1', 'the 1.00 mg/L standard', 1, 0.201, {
      detail: 'Drag the flask onto the cuvette. Rinse, fill and wipe the cuvette as before; the bench then shows it going into the instrument. Work from the most dilute solution to the most concentrated.',
    }),
    measure('f2', 'the 2.00 mg/L standard', 2, 0.396),
    measure('f3', 'the 4.00 mg/L standard', 4, 0.797, {
      graph: {
        title: 'Calibration line at 510 nm',
        xLabel: 'Iron concentration / mg L⁻¹',
        yLabel: 'Absorbance',
        xRange: [0, 5],
        yRange: [0, 1],
        series: [{ name: 'standards', points: POINTS, mode: 'points', fit: true }],
      },
      explain: 'The four points (blank included) lie on a straight line through the origin: the Beer-Lambert law holds over this range.',
    }),
    measure('fu', 'the unknown', 2.57, 0.512, {
      graph: {
        title: 'Calibration line at 510 nm',
        xLabel: 'Iron concentration / mg L⁻¹',
        yLabel: 'Absorbance',
        xRange: [0, 5],
        yRange: [0, 1],
        series: [
          { name: 'standards', points: POINTS, mode: 'points', fit: true },
          { name: 'unknown', points: [[0, 0.512], [5, 0.512]], mode: 'line' },
        ],
      },
      explain: 'The reading lies between those of the 2.00 and 4.00 mg L⁻¹ standards, inside the calibrated range.',
    }),
    {
      title: 'Read the concentration from the calibration line',
      detail: 'Open the **Graph** tab. The least-squares line through the standards is A = 0.199 × c, with c in mg L⁻¹.',
      action: {
        type: 'input',
        prompt: 'The calibration line is A = 0.199 × c. What is the iron concentration in the solution you measured for the unknown?',
        answer: (d) => d['A, the unknown'] / 0.199,
        tolerance: 0.02,
        unit: 'mg L^-1',
        solution: 'c = A ÷ slope = 0.512 ÷ 0.199 = 2.57 mg L⁻¹. This is the concentration in the 100 mL flask, not in the original sample.',
      },
      record: [{ label: 'Slope of calibration line', value: 0.199, unit: 'L mg^-1' }],
    },
    {
      title: 'Correct for the dilution',
      hints: ['10.00 mL of sample was made up to 100.0 mL.'],
      action: {
        type: 'input',
        prompt: 'What is the iron concentration in the original water sample?',
        answer: (d) => (d['A, the unknown'] / 0.199) * 10,
        tolerance: 0.02,
        unit: 'mg L^-1',
        solution: 'Dilution factor = 100.0 ÷ 10.00 = 10. Original concentration = 2.57 × 10 = 25.7 mg L⁻¹.',
      },
    },
    {
      title: 'Calculate the molar absorptivity',
      action: {
        type: 'input',
        prompt: 'The slope is 0.199 L mg⁻¹ in a 1.00 cm cuvette, and M(Fe) = 55.85 g mol⁻¹. What is the molar absorptivity ε of the complex, in L mol⁻¹ cm⁻¹?',
        answer: 0.199 * 55850,
        tolerance: 0.02,
        unit: 'L mol^-1 cm^-1',
        solution: 'A = εcl, so ε = slope ÷ l, with the slope converted to molar units: 0.199 L mg⁻¹ × 55 850 mg mol⁻¹ ÷ 1.00 cm = 1.11 × 10⁴ L mol⁻¹ cm⁻¹, in agreement with the accepted value.',
      },
    },
    {
      title: 'Deal with a reading outside the range',
      action: {
        type: 'choose',
        prompt: 'A second sample, treated in the same way, gives A = 1.92. What should you do?',
        options: [
          'Take a smaller volume of sample (or dilute it), develop the colour again and measure a solution that falls within the standards',
          'Extend the calibration line with a ruler and read off the concentration',
          'Report c = 1.92 ÷ 0.199 = 9.6 mg L⁻¹',
          'Zero the instrument on this sample and measure the standards against it',
        ],
        answer: 0,
        feedback: [
          null,
          'The line has only been tested up to 4 mg L⁻¹. Beyond that there is no evidence that it stays straight.',
          'That is the same extrapolation done by arithmetic. At A near 2 only 1 % of the light reaches the detector, and stray light makes readings low.',
          'The blank must contain no analyte, or every reading would be wrong.',
        ],
      },
      explain: 'Calibration lines are used for interpolation only. Readings between about 0.1 and 1.0 are the most precise, so the sample is diluted until it falls within the standards.',
    },
  ],
  wrong: [
    { if: 'drag:*>spec', say: 'Only the filled, wiped cuvette goes into the cell holder. Never pour liquid over the instrument.' },
    { if: 'add:*>cuv', say: 'Fill the cuvette from the volumetric flask whose solution you want to measure.' },
    { if: 'add:*>spec', say: 'Nothing is poured into the instrument itself.' },
    { if: 'drag:fu>cuv', say: 'Measure the standards first, from the most dilute to the most concentrated, and the unknown last.' },
    { if: 'tap:spec', say: 'The zero has been set on the blank. Pressing ZERO again with a coloured solution in the beam would spoil the calibration.' },
  ],
  summary: [
    'Reduce all iron to `Fe^2+` with hydroxylamine, then complex it with excess phenanthroline in an ethanoate buffer.',
    'Zero the spectrophotometer on a reagent blank and measure at the absorption maximum, 510 nm.',
    'Standards treated like the sample give a straight line, A = εcl. Read the unknown from the line by interpolation.',
    'Multiply by the dilution factor to get back to the original sample.',
    'Dilute any sample whose absorbance falls outside the range of the standards.',
  ],
  cover: 12,
});
