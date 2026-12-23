// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const PKA = 4.76;
// Universal indicator colours at the pH values met in this experiment.
const UI = {
  buffer: 'rgba(240,158,48,0.80)', // pH 4.76: orange
  bufferAcid: 'rgba(240,150,48,0.80)', // pH 4.58: orange, hardly changed
  bufferBase: 'rgba(238,166,46,0.80)', // pH 4.94: orange, a shade yellower
  neutral: 'rgba(88,182,74,0.80)', // pH 7: green
  acid: 'rgba(212,44,44,0.82)', // pH 1.7: red
  alkali: 'rgba(82,60,166,0.86)', // pH 12.3: violet
};

const SPECIES = {
  ha: { label: 'HA', color: '#f0a35a', r: 13 },
  a: { label: 'A^-', color: '#6fd0a0', r: 12 },
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};
/** HA ionises slightly and recombines; A- removes added H+, HA removes added OH-. */
const RULES = [
  { a: 'ha', out: ['a', 'h'], rate: 0.012 },
  { a: 'a', b: 'h', out: ['ha'] },
  { a: 'ha', b: 'oh', out: ['a', 'w'] },
  { a: 'h', b: 'oh', out: ['w'] },
];

export default defineExperiment({
  id: 'buffer-solutions',
  title: 'Buffer solutions',
  subtitle: 'Make an ethanoate buffer and compare how it and pure water respond to added acid and alkali.',
  level: 'adv',
  field: 'physical',
  topics: ['acids-bases', 'equilibrium'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Bf',
  objective: 'Prepare an ethanoic acid / sodium ethanoate buffer, measure its pH, and compare the change in pH of the buffer and of deionised water when small amounts of strong acid and strong alkali are added.',
  theory: [
    'A **buffer solution** resists changes in pH when small amounts of acid or alkali are added. An acidic buffer contains a weak acid and its conjugate base in similar, fairly large concentrations: here `CH3COOH` and `CH3COO^-` (from sodium ethanoate).',
    'Added `H^+` is removed by the base, `CH3COO^- + H^+ -> CH3COOH`. Added `OH^-` is removed by the acid, `CH3COOH + OH^- -> CH3COO^- + H2O`. Either way the ratio of base to acid changes only slightly.',
    'The pH follows the **Henderson–Hasselbalch equation**, pH = pKa + log([`CH3COO^-`] / [`CH3COOH`]), with pKa = 4.76 for ethanoic acid. Because both species share one solution, the ratio of concentrations equals the ratio of moles.',
  ],
  equations: [
    'CH3COOH(aq) <=> CH3COO^-(aq) + H^+(aq)',
    'CH3COO^-(aq) + H^+(aq) -> CH3COOH(aq)',
    'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
  ],
  safety: [
    'Sodium hydroxide at 1.00 M is corrosive and can cause permanent eye damage: wear goggles and rinse any splash with water for several minutes.',
    'Hydrochloric acid at 1.00 M irritates eyes and skin.',
    'Universal indicator is dissolved in ethanol and is flammable: keep it away from flames.',
    'Rinse the pH probes with deionised water between readings and handle the glass bulbs gently.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hac', name: 'Ethanoic acid', formula: 'CH3COOH', conc: '0.200 M', color: C.acid, form: 'solution' },
    { id: 'naac', name: 'Sodium ethanoate', formula: 'CH3COONa', conc: '0.200 M', color: C.water, form: 'solution' },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'ui', name: 'Universal indicator', color: UI.neutral, form: 'drops', hazards: ['flammable'] },
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '1.00 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '1.00 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
  ],
  scene: [
    { id: 'meterB', kind: 'meter', x: 170, label: 'pH meter 1', props: { title: 'pH', probe: 'buffer' }, state: { reading: '' } },
    { id: 'buffer', kind: 'beaker', x: 335, scale: 0.9, label: 'Buffer' },
    { id: 'control', kind: 'beaker', x: 505, scale: 0.9, label: 'Water' },
    { id: 'meterW', kind: 'meter', x: 670, label: 'pH meter 2', props: { title: 'pH', probe: 'control' }, state: { reading: '' } },
  ],
  micro: {
    caption: 'Ethanoic acid (HA) on its own: nearly all molecules, with very few `A^-` and `H^+` ions.',
    species: SPECIES,
    init: {},
    rules: RULES,
  },
  steps: [
    {
      title: 'Measure 25.0 mL of 0.200 M ethanoic acid into the buffer beaker',
      detail: 'Use a pipette: the pH of the buffer depends on the ratio of the two volumes.',
      action: { type: 'add', reagent: 'hac', to: 'buffer', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { level: 0.26, color: C.acid }, over: 1.2 },
        { on: 'meterB', set: { reading: '2.73' }, over: 0.2, delay: 1.1 },
      ],
      observe: 'Meter 1 reads 2.73: the pH of 0.200 M ethanoic acid.',
      microAdd: { ha: 8 },
    },
    {
      title: 'Predict the effect of the salt',
      action: {
        type: 'choose',
        prompt: 'Sodium ethanoate solution will now be added to the ethanoic acid. What will happen to the pH?',
        options: [
          'It stays at 2.73: a salt is neutral',
          'It falls: more ethanoate means more acid',
          'It rises: extra ethanoate ions push the ionisation of the acid back to the left',
          'It jumps to above 12: sodium compounds are alkalis',
        ],
        answer: 2,
        feedback: [
          'Sodium ethanoate supplies ethanoate ions, which are part of the acid equilibrium.',
          'Ethanoate is the conjugate **base** of ethanoic acid.',
          null,
          'Ethanoate is only a weak base. The pH rises, but not that far.',
        ],
      },
      explain: 'In `CH3COOH <=> CH3COO^- + H^+`, adding the product `CH3COO^-` shifts the position of equilibrium to the left and lowers `[H^+]`.',
    },
    {
      title: 'Add 25.0 mL of 0.200 M sodium ethanoate and swirl',
      action: { type: 'add', reagent: 'naac', to: 'buffer', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { level: 0.52, stir: 0.7 }, over: 1.2 },
        { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 1.2 },
        { on: 'meterB', set: { reading: '4.76' }, over: 0.2, delay: 1.2 },
      ],
      observe: 'The pH rises from 2.73 to 4.76. The beaker now holds 50 mL of buffer.',
      explain: 'The buffer contains 5.00 mmol of `CH3COOH` and 5.00 mmol of `CH3COO^-`: large, equal reserves of a weak acid and its conjugate base.',
      micro: {
        caption: 'The buffer: plenty of HA molecules and plenty of `A^-` ions. Added `H^+` is caught by `A^-`; added `OH^-` is caught by HA. (`Na^+` and `Cl^-` are not shown.)',
        species: SPECIES,
        init: { ha: 8, a: 8 },
        rules: RULES,
      },
    },
    {
      title: 'Record the pH of the buffer',
      detail: 'Click pH meter 1.',
      action: { type: 'measure', item: 'meterB' },
      record: [{ label: 'pH of buffer', value: 4.76 }],
      observe: 'Buffer: pH 4.76, equal to the pKa of ethanoic acid.',
      explain: 'With equal moles of acid and base the log term is log 1 = 0, so pH = pKa.',
    },
    {
      title: 'Pour 50 mL of deionised water into the second beaker',
      detail: 'This is the control: the same volume, but with nothing in it to react with added acid or alkali.',
      action: { type: 'add', reagent: 'water', to: 'control', amount: '50 mL' },
      effects: [
        { on: 'control', set: { level: 0.52, color: C.water }, over: 1.2 },
        { on: 'meterW', set: { reading: '7.00' }, over: 0.2, delay: 1.1 },
      ],
      observe: 'Meter 2 reads 7.00.',
      explain: 'Freshly boiled deionised water is neutral. Water that has stood in air reads a little lower, because it dissolves carbon dioxide.',
      record: [{ label: 'pH of water', value: 7 }],
    },
    {
      title: 'Add 5 drops of universal indicator to the buffer',
      detail: 'The indicator lets you see the pH as a colour, alongside the meter reading.',
      action: { type: 'add', reagent: 'ui', to: 'buffer', amount: '5 drops' },
      effects: [{ on: 'buffer', set: { color: UI.buffer, stir: 0.6 }, over: 0.8 }, { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 0.8 }],
      observe: 'The buffer turns orange.',
    },
    {
      title: 'Add 5 drops of universal indicator to the water',
      action: { type: 'add', reagent: 'ui', to: 'control', amount: '5 drops' },
      effects: [{ on: 'control', set: { color: UI.neutral, stir: 0.6 }, over: 0.8 }, { on: 'control', set: { stir: 0 }, over: 0.8, delay: 0.8 }],
      observe: 'The water turns green: neutral.',
    },
    {
      title: 'Predict the effect of strong acid',
      action: {
        type: 'choose',
        prompt: '1.0 mL of 1.00 M hydrochloric acid (1.00 mmol of `H^+`) will be added to each beaker. What do you expect?',
        options: [
          'The water changes by several pH units; the buffer by less than half a unit',
          'Both fall by the same amount: the same acid is added',
          'Neither changes: 1 mL is too little to matter',
          'The buffer changes more, because it already contains acid',
        ],
        answer: 0,
        feedback: [
          null,
          'The same amount of `H^+` goes in, but only one beaker contains a base that can remove it.',
          '1 mmol of `H^+` in 50 mL of water is a 0.02 M solution of a strong acid.',
          'The ethanoate ions in the buffer mop up added `H^+`.',
        ],
      },
      explain: 'Water has nothing to react with the added `H^+`. The buffer has 5 mmol of ethanoate ions ready to accept it.',
    },
    {
      title: 'Add 1.0 mL of 1.00 M hydrochloric acid to the water',
      action: { type: 'add', reagent: 'hcl', to: 'control', amount: '1.0 mL', mode: 'pipette' },
      effects: [
        { on: 'control', set: { color: UI.acid, level: 0.53, stir: 0.7 }, over: 0.7 },
        { on: 'control', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterW', set: { reading: '1.71' }, over: 0.2, delay: 0.6 },
      ],
      observe: 'The water turns red at once and the meter drops from 7.00 to 1.71.',
      explain: 'All of the added `H^+` stays in solution: `[H^+]` = 1.00 mmol ÷ 51 mL = 0.0196 mol dm⁻³.',
      record: [{ label: 'pH of water + HCl', value: 1.71 }],
      wrong: [{ if: 'add:hcl>buffer', say: 'Add the acid to the water first, so that you see what an unbuffered liquid does.' }],
    },
    {
      title: 'Add 1.0 mL of 1.00 M hydrochloric acid to the buffer',
      action: { type: 'add', reagent: 'hcl', to: 'buffer', amount: '1.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { color: UI.bufferAcid, level: 0.53, stir: 0.7 }, over: 0.7 },
        { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterB', set: { reading: '4.58' }, over: 0.2, delay: 0.6 },
      ],
      observe: 'The buffer stays orange. The meter moves only from 4.76 to 4.58.',
      equation: 'CH3COO^-(aq) + H^+(aq) -> CH3COOH(aq)',
      explain: 'Ethanoate ions remove nearly all the added `H^+`. The buffer now holds 4.00 mmol of `CH3COO^-` and 6.00 mmol of `CH3COOH`.',
      record: [{ label: 'pH of buffer + HCl', value: 4.58 }],
      microAdd: { h: 3 },
    },
    {
      title: 'Add 2.0 mL of 1.00 M sodium hydroxide to the water',
      detail: 'This is 2.00 mmol of `OH^-`: enough to neutralise the acid just added and leave 1.00 mmol in excess.',
      action: { type: 'add', reagent: 'naoh', to: 'control', amount: '2.0 mL', mode: 'pipette' },
      effects: [
        { on: 'control', set: { color: UI.alkali, level: 0.55, stir: 0.7 }, over: 0.7 },
        { on: 'control', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterW', set: { reading: '12.28' }, over: 0.2, delay: 0.6 },
      ],
      observe: 'The water swings from red to violet and the meter jumps from 1.71 to 12.28.',
      explain: 'With nothing to absorb the excess `OH^-`, the pH swings by more than ten units.',
      record: [{ label: 'pH of water + HCl + NaOH', value: 12.28 }],
      wrong: [{ if: 'add:naoh>buffer', say: 'Add the alkali to the water first, then to the buffer.' }],
    },
    {
      title: 'Add 2.0 mL of 1.00 M sodium hydroxide to the buffer',
      action: { type: 'add', reagent: 'naoh', to: 'buffer', amount: '2.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { color: UI.bufferBase, level: 0.55, stir: 0.7 }, over: 0.7 },
        { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterB', set: { reading: '4.94' }, over: 0.2, delay: 0.6 },
      ],
      observe: 'The buffer is still orange. The meter moves only from 4.58 to 4.94.',
      equation: 'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
      explain: 'Ethanoic acid molecules neutralise the added `OH^-`. The buffer now holds 6.00 mmol of `CH3COO^-` and 4.00 mmol of `CH3COOH`.',
      record: [{ label: 'pH of buffer + HCl + NaOH', value: 4.94 }],
      microAdd: { oh: 5 },
    },
    {
      title: 'Calculate the pH of the buffer after the acid was added',
      action: {
        type: 'input',
        prompt: 'After the hydrochloric acid went in, the buffer held 4.00 mmol of `CH3COO^-` and 6.00 mmol of `CH3COOH`. Use pH = pKa + log(base ÷ acid) with pKa = 4.76 to calculate its pH.',
        answer: PKA + Math.log10(4 / 6),
        tolerance: 0.005,
        solution: 'pH = 4.76 + log(4.00 ÷ 6.00) = 4.76 − 0.18 = 4.58, exactly what the meter showed.',
      },
    },
    {
      title: 'Calculate the pH of the water after the acid was added',
      action: {
        type: 'input',
        prompt: 'The water beaker held 1.00 mmol of HCl in a total volume of 51 mL. Calculate its pH.',
        answer: -Math.log10(1 / 51),
        tolerance: 0.012,
        solution: '[H⁺] = 1.00 × 10⁻³ mol ÷ 0.051 dm³ = 0.0196 mol dm⁻³, so pH = −log(0.0196) = 1.71. The same acid moved the buffer by only 0.18.',
      },
    },
    {
      title: 'Explain how the buffer works',
      action: {
        type: 'choose',
        prompt: 'Which statement explains why the pH of the buffer hardly changed when sodium hydroxide was added?',
        options: [
          'The sodium hydroxide did not dissolve in the buffer',
          'Ethanoic acid molecules reacted with the added `OH^-`, so the ratio of `CH3COO^-` to `CH3COOH` changed only a little',
          'Sodium ions from the sodium ethanoate neutralised the `OH^-`',
          'The buffer contained no water for the `OH^-` to react with',
        ],
        answer: 1,
        feedback: [
          'It mixed in completely. Something in the buffer reacted with it.',
          null,
          'Sodium ions are spectators: they do not react with hydroxide ions.',
          'The buffer is an aqueous solution, just like the control.',
        ],
      },
      explain: 'A buffer works because it holds a reservoir of weak acid to remove `OH^-` and a reservoir of its conjugate base to remove `H^+`. It fails once either reservoir is used up: this one could absorb at most 5 mmol of acid or alkali.',
    },
  ],
  wrong: [
    { if: 'add:naac>control', say: 'The sodium ethanoate belongs in the buffer beaker. The second beaker is a control of plain water.' },
    { if: 'add:hac>control', say: 'The ethanoic acid belongs in the buffer beaker. The second beaker is a control of plain water.' },
    { if: 'add:water>buffer', say: 'Diluting the buffer is not part of this experiment. The water goes in the second beaker as a control.' },
  ],
  summary: [
    'A buffer contains a weak acid and its conjugate base, both in good supply: here `CH3COOH` and `CH3COO^-`.',
    'Added `H^+` is removed by `CH3COO^-`; added `OH^-` is removed by `CH3COOH`.',
    'pH = pKa + log([base] ÷ [acid]). Equal amounts give pH = pKa = 4.76.',
    '1 mmol of strong acid moved 50 mL of water from pH 7.00 to 1.71, but the buffer only from 4.76 to 4.58.',
    'A buffer has a limited capacity: it stops working when the acid or the base component runs out.',
  ],
  cover: 10,
});
