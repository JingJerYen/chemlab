// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const PKA = 4.76;
const C_ACID = 0.092; // mol dm^-3, the "unknown" ethanoic acid
const HALF = 11.5; // mL: half of the 23.0 mL equivalence volume

const SPECIES = {
  ha: { label: 'HA', color: '#f0a35a', r: 13 },
  a: { label: 'A^-', color: '#6fd0a0', r: 12 },
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};
/** HA ionises slightly and recombines; hydroxide ions take the proton from HA or from free H+. */
const RULES = [
  { a: 'ha', out: ['a', 'h'], rate: 0.02 },
  { a: 'a', b: 'h', out: ['ha'] },
  { a: 'ha', b: 'oh', out: ['a', 'w'] },
  { a: 'h', b: 'oh', out: ['w'] },
];

/** @type {import('../../src/types').TitrationModel} */
const MODEL = { kind: 'ph', analyte: { pKas: [PKA], conc: C_ACID, volume: 25 }, titrant: { type: 'strong-base', conc: 0.1 } };

export default defineExperiment({
  id: 'weak-acid-ka',
  title: 'Ka of a weak acid from its titration curve',
  subtitle: 'Follow the titration of ethanoic acid with a pH meter and read pKa at half-neutralisation.',
  level: 'adv',
  field: 'physical',
  topics: ['acids-bases', 'titration', 'equilibrium'],
  minutes: 55,
  difficulty: 3,
  symbol: 'Ka',
  objective: 'Record the pH curve for the titration of 25.0 mL of ethanoic acid with 0.100 M sodium hydroxide, find the equivalence volume, and determine Ka of ethanoic acid from the pH at half-neutralisation.',
  theory: [
    'Ethanoic acid is a **weak acid**: only a small fraction of its molecules ionise, `CH3COOH <=> CH3COO^- + H^+`, with `Ka = [CH3COO^-][H^+] / [CH3COOH]`.',
    'As alkali is added, ethanoic acid is converted into ethanoate ions. The mixture of the two is a **buffer**, so the pH rises only slowly until nearly all the acid has gone, then jumps steeply at the equivalence point.',
    'When exactly half the acid has been neutralised, `[CH3COOH] = [CH3COO^-]`. The two cancel in the Ka expression, leaving `Ka = [H^+]`, so **pH = pKa at half-neutralisation**.',
    'At the equivalence point the solution contains only sodium ethanoate. The ethanoate ion is a weak base, so the solution is alkaline (pH above 7) and the indicator must change colour in that region.',
  ],
  equations: [
    'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
    'CH3COOH(aq) <=> CH3COO^-(aq) + H^+(aq)',
  ],
  safety: [
    'Sodium hydroxide, even at 0.100 M, is harmful to eyes: wear goggles and fill the burette below eye level.',
    'The glass bulb of a pH probe is fragile. Do not let the burette tip or the glass rod knock against it when you stir.',
    'Rinse splashes of acid or alkali off skin with water.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'hac', name: 'Ethanoic acid', formula: 'CH3COOH', conc: 'about 0.1 M', color: C.acid, form: 'solution' },
    { id: 'phph', name: 'Phenolphthalein', color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['flammable', 'health'] },
    { id: 'mo', name: 'Methyl orange', color: 'rgba(240,138,36,0.78)', form: 'drops' },
  ],
  scene: [
    { id: 'burette', kind: 'burette', x: 440, label: 'Burette' },
    { id: 'beaker', kind: 'beaker', x: 440, scale: 0.85, label: '100 mL beaker' },
    { id: 'meter', kind: 'meter', x: 660, label: 'pH meter', props: { title: 'pH', probe: 'beaker' }, state: { reading: '' } },
  ],
  micro: {
    caption: 'Ethanoic acid (HA) is mostly un-ionised molecules. A few split into `A^-` and `H^+`, and these recombine: a dynamic equilibrium.',
    species: SPECIES,
    init: {},
    rules: RULES,
  },
  steps: [
    {
      title: 'Fill the burette with 0.100 M sodium hydroxide',
      detail: 'Rinse the burette with a little of the alkali first, then fill it and clear the air from the tip.',
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: 'The burette is filled to 0.00 mL with colourless sodium hydroxide.',
    },
    {
      title: 'Predict the starting pH',
      action: {
        type: 'choose',
        prompt: 'The ethanoic acid is about 0.1 M. Hydrochloric acid of that concentration has pH 1. What will the pH meter show for the ethanoic acid?',
        options: [
          'About 1: the concentration is the same',
          'About 3: only a small fraction of the molecules are ionised',
          'Exactly 7 until alkali is added',
          'About 13',
        ],
        answer: 1,
        feedback: [
          'pH depends on `[H^+]`, not on the total acid concentration. A weak acid releases far fewer `H^+` ions.',
          null,
          'It is still an acid, so the pH is below 7.',
          'That would be a strong alkali.',
        ],
      },
      explain: 'For a weak acid `[H^+] = √(Ka × c)`. With Ka near 10⁻⁵ and c near 0.1, `[H^+]` is about 10⁻³ mol dm⁻³, pH about 3.',
    },
    {
      title: 'Pipette 25.0 mL of the ethanoic acid into the beaker',
      detail: 'The pH probe has been calibrated in pH 4 and pH 7 buffers and rinsed with deionised water. A small beaker is used instead of a conical flask so that the probe can dip in beside the burette tip.',
      action: { type: 'add', reagent: 'hac', to: 'beaker', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'beaker', set: { level: 0.3, color: C.acid }, over: 1.4 },
        { on: 'meter', set: { reading: '2.90' }, over: 0.2, delay: 1.2 },
      ],
      observe: 'The bulb of the probe is covered and the meter gives a steady reading.',
      microAdd: { ha: 11, a: 1, h: 1 },
    },
    {
      title: 'Record the pH of the acid before any alkali is added',
      detail: 'Click the pH meter to read it.',
      action: { type: 'measure', item: 'meter' },
      record: [{ label: 'Initial pH', value: 2.9 }],
      observe: 'Initial pH: 2.90.',
    },
    {
      title: 'Add 3 drops of phenolphthalein',
      detail: 'The indicator lets you see where its colour change falls on the curve the meter is drawing.',
      action: { type: 'add', reagent: 'phph', to: 'beaker', amount: '3 drops' },
      effects: [{ on: 'beaker', set: { stir: 0.6 }, over: 0.3 }, { on: 'beaker', set: { stir: 0 }, over: 0.8, delay: 0.6 }],
      observe: 'The solution stays colourless.',
      wrong: [{ if: 'add:mo>beaker', say: 'Methyl orange changes between pH 3.1 and 4.4, long before the equivalence point of a weak acid. Choose the indicator that changes above pH 8.' }],
    },
    {
      title: 'Titrate to the endpoint, watching the pH curve',
      detail: 'Open the **Graph** tab. Add the alkali in portions, mixing after each, and watch how slowly the pH climbs at first. Go dropwise once the curve begins to steepen, and stop at the first permanent pale pink.',
      hints: ['The pH creeps up through the buffer region, then leaps several units for a single drop. That leap is the equivalence point.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'beaker',
        model: MODEL,
        indicator: { name: 'phenolphthalein' },
        meter: 'meter',
        graph: { title: 'Ethanoic acid with NaOH', yLabel: 'pH', yRange: [0, 14] },
      },
      observe: 'The pH rises gently from 2.9 to about 6 over the first 22 mL, then jumps from about 7 to 10 within two drops. The indicator turns pale pink in the middle of the jump.',
      equation: 'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
      explain: 'While both `CH3COOH` and `CH3COO^-` are present the mixture is a buffer and resists the change in pH. Once the acid has gone, the next drop of alkali sends the pH up steeply.',
      micro: {
        caption: 'Each `OH^-` from the burette takes a proton from an HA molecule and leaves an `A^-` ion. At the equivalence point only `A^-` (and `Na^+`, not shown) is left.',
        species: SPECIES,
        init: { ha: 11, a: 1, h: 1 },
        rules: RULES,
      },
      microAdd: { oh: 12 },
    },
    {
      title: 'Interpret the equivalence point',
      action: {
        type: 'choose',
        prompt: 'The steep part of the curve is centred near pH 8.7, not pH 7. Why?',
        options: [
          'Too much sodium hydroxide was added',
          'The pH meter was not calibrated',
          'Phenolphthalein raises the pH',
          'The ethanoate ion formed is a weak base and reacts with water to give `OH^-`',
        ],
        answer: 3,
        feedback: [
          'At the equivalence point the amounts are exactly equal. The solution is alkaline all the same.',
          'The meter is correct. Think about what the beaker contains at equivalence.',
          'Three drops of indicator have no measurable effect on the pH.',
          null,
        ],
      },
      equation: 'CH3COO^-(aq) + H2O(l) <=> CH3COOH(aq) + OH^-(aq)',
      explain: 'At equivalence the beaker holds sodium ethanoate solution. The salt of a weak acid and a strong base is alkaline.',
    },
    {
      title: 'Judge the indicators',
      action: {
        type: 'choose',
        prompt: 'Methyl orange changes colour between pH 3.1 and 4.4. What would happen if it were used for this titration?',
        options: [
          'It would change gradually after only a few mL, long before the equivalence point',
          'It would change at the same volume as phenolphthalein',
          'It would never change colour',
          'It would change just after the equivalence point',
        ],
        answer: 0,
        feedback: [
          null,
          'Look at the curve: the pH passes 3.1 to 4.4 in the gently sloping buffer region.',
          'The pH does pass through its range, early in the titration.',
          'Its range lies well below the steep part of this curve.',
        ],
      },
      explain: 'An indicator must change within the steep part of the curve, here from about pH 7 to 10. Phenolphthalein (8.2 to 10) does; methyl orange does not.',
    },
    {
      title: 'Empty and rinse the beaker',
      detail: 'Click the beaker. Rinse it and the probe with deionised water and dry the beaker, ready for a second sample.',
      action: { type: 'tap', item: 'beaker' },
      effects: [
        { on: 'beaker', set: { level: 0, color: C.water }, over: 0.7 },
        { on: 'meter', set: { reading: '' }, over: 0.1 },
      ],
      observe: 'The beaker is empty, clean and dry.',
    },
    {
      title: 'Refill the burette with sodium hydroxide',
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.2 }],
      observe: 'The burette reads 0.00 mL again.',
    },
    {
      title: 'Pipette a fresh 25.0 mL of ethanoic acid into the beaker',
      action: { type: 'add', reagent: 'hac', to: 'beaker', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'beaker', set: { level: 0.3, color: C.acid }, over: 1.4 },
        { on: 'meter', set: { reading: '2.90' }, over: 0.2, delay: 1.2 },
      ],
      observe: 'The meter reads 2.90 again.',
      micro: {
        caption: 'A fresh sample. When half the HA molecules have been turned into `A^-`, the two are present in equal numbers.',
        species: SPECIES,
        init: { ha: 12 },
        rules: RULES,
      },
    },
    {
      title: 'Run in exactly half the equivalence volume: 11.50 mL',
      detail: 'The equivalence volume, read from the steepest part of your curve, is 23.00 mL. Half of it converts exactly half of the acid into ethanoate ions.',
      hints: ['At half-neutralisation `[CH3COOH] = [CH3COO^-]`. What does the Ka expression reduce to?'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'beaker',
        model: MODEL,
        indicator: { name: 'phenolphthalein' },
        meter: 'meter',
        until: { volume: HALF },
      },
      effects: [{ on: 'beaker', set: { stir: 0.7 }, over: 0.3 }, { on: 'beaker', set: { stir: 0 }, over: 0.8, delay: 0.5 }],
      observe: 'The burette has delivered 11.50 mL and the solution is still colourless. The pH has settled in the flat part of the curve.',
      microAdd: { oh: 6 },
    },
    {
      title: 'Record the pH at half-neutralisation',
      action: { type: 'measure', item: 'meter' },
      record: [{ label: 'pH at half-equivalence', value: PKA }],
      observe: 'pH at half-neutralisation: 4.76.',
      explain: 'Here `[CH3COOH] = [CH3COO^-]`, so `Ka = [H^+]` and the pH equals pKa.',
    },
    {
      title: 'Calculate Ka',
      action: {
        type: 'input',
        prompt: 'pH = pKa at half-neutralisation. Use your reading to calculate Ka for ethanoic acid. (Type powers of ten as 1.2e-5.)',
        answer: (d) => 10 ** -d['pH at half-equivalence'],
        tolerance: 0.04,
        unit: 'mol dm^-3',
        solution: 'pKa = 4.76, so Ka = 10 to the power −4.76 = 1.74 × 10⁻⁵ mol dm⁻³.',
      },
    },
    {
      title: 'Calculate the concentration of the ethanoic acid',
      action: {
        type: 'input',
        prompt: 'Use your titre from the first titration, 0.100 M NaOH and the 25.0 mL sample. What is the concentration of the ethanoic acid?',
        answer: (d) => (0.1 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: 'Moles of NaOH = 0.100 × 23.00 ÷ 1000 = 2.30 × 10⁻³ mol = moles of CH₃COOH (1 : 1). Concentration = 2.30 × 10⁻³ ÷ 0.0250 = 0.0920 mol dm⁻³.',
      },
    },
    {
      title: 'Check your Ka against the starting pH',
      action: {
        type: 'input',
        prompt: 'For a weak acid `[H^+] = √(Ka × c)`. Use your Ka and concentration to calculate the pH of the acid before any alkali was added.',
        answer: (d) => 0.5 * (d['pH at half-equivalence'] - Math.log10((0.1 * d['Titre']) / 25)),
        tolerance: 0.012,
        solution: '[H⁺] = √(1.74 × 10⁻⁵ × 0.0920) = 1.26 × 10⁻³ mol dm⁻³, so pH = 2.90. This matches the reading you recorded at the start, which supports the value of Ka.',
      },
    },
  ],
  wrong: [
    { if: 'add:mo>*', say: 'Methyl orange changes colour between pH 3.1 and 4.4, which this titration passes long before the equivalence point. Use phenolphthalein.' },
    { if: 'add:hac>burette', say: 'The ethanoic acid is pipetted into the beaker. The burette takes the standard sodium hydroxide.' },
    { if: 'add:naoh>beaker', say: 'The sodium hydroxide is run in from the burette so that its volume can be measured.' },
  ],
  summary: [
    'A weak acid starts at a higher pH than a strong acid of the same concentration, and its curve has a flat **buffer region**.',
    'At half-neutralisation `[HA] = [A^-]`, so pH = pKa. Ka is then 10 to the power −pKa.',
    'The equivalence point of a weak acid with a strong base lies above pH 7, because the anion is a weak base.',
    'Choose an indicator that changes within the steep part of the curve: phenolphthalein, not methyl orange.',
  ],
  cover: 5,
});
