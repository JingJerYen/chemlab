// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Limiting ionic molar conductivities at 25 °C, S cm² mol⁻¹.
const L_H = 349.8;
const L_OH = 198.6;
const L_NA = 50.1;
const L_CL = 76.3;

const N0 = 1.46; // mmol of HCl in the beaker (25.00 mL of 0.0584 M)
const V0 = 100; // mL in the beaker before titrating
const CT = 0.1; // mol dm⁻³ NaOH
const VEQ = N0 / CT; // 14.60 mL

/** Conductivity of the mixture in mS cm⁻¹ after v mL of NaOH (ideal dilute solution). */
function kappa(v) {
  const vt = V0 + v;
  const nOH = CT * v;
  const h = Math.max(N0 - nOH, 0) / vt;
  const oh = Math.max(nOH - N0, 0) / vt;
  return L_H * h + L_OH * oh + (L_NA * nOH) / vt + (L_CL * N0) / vt;
}

/** Reading corrected for dilution by the titrant. */
const corrected = (v) => /** @type {[number, number]} */ ([v, Number(((kappa(v) * (V0 + v)) / V0).toFixed(2))]);

const NONE = [{ at: 0, color: C.water }, { at: 0.995, color: C.water }, { at: 1.005, color: 'rgba(240,150,200,0.45)' }, { at: 1.04, color: C.phph }, { at: 2, color: C.phph }];

export default defineExperiment({
  id: 'conductometric-titration',
  title: 'Conductometric titration',
  subtitle: 'Find the endpoint of an acid-base titration from the break in a conductivity graph.',
  level: 'uni',
  field: 'analytical',
  topics: ['titration', 'acids-bases', 'electrochemistry'],
  minutes: 60,
  difficulty: 2,
  symbol: 'mS',
  objective: 'Titrate 25.00 mL of hydrochloric acid with 0.100 M sodium hydroxide while measuring the conductivity, plot conductivity against volume, and find the endpoint and the acid concentration from the intersection of two straight lines.',
  theory: [
    'A solution conducts because its ions move in an electric field. Each ion contributes in proportion to its concentration and its **molar ionic conductivity**. `H^+` (350 S cm² mol⁻¹) and `OH^-` (199) are far more mobile than ordinary ions such as `Na^+` (50) or `Cl^-` (76), because protons hop along the hydrogen-bond network of water.',
    'Before the endpoint each `OH^-` added removes one fast `H^+` and leaves a slow `Na^+` in its place, so the conductivity **falls** steeply. After the endpoint nothing is left to react: `Na^+` and fast `OH^-` simply accumulate and the conductivity **rises**. The graph is a V whose point is the equivalence point.',
    'Both branches are straight lines once the readings are corrected for dilution, so the endpoint is found by extrapolating points taken well away from it. No indicator is needed and no reading has to be taken at the endpoint itself, which makes the method useful for coloured, turbid or very dilute solutions.',
    'With a weak acid such as ethanoic acid the starting conductivity is low, because few ions are present. The first drops of alkali suppress the ionisation and the reading dips slightly, then it rises gently as the salt forms, and rises more steeply after the endpoint when free `OH^-` appears.',
  ],
  equations: ['HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)', 'H^+(aq) + OH^-(aq) -> H2O(l)'],
  safety: [
    'Sodium hydroxide solution is an irritant and is dangerous to eyes: wear goggles throughout.',
    'Dilute hydrochloric acid is an irritant. Rinse splashes off skin with plenty of water.',
    'Keep the leads and the meter dry, and rinse the conductivity cell with deionised water before and after use. Do not touch the platinised plates.',
    'Fill the burette below eye level through a funnel, then remove the funnel.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: 'unknown', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'phph', name: 'Phenolphthalein', color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['health', 'flammable'] },
  ],
  tools: ['wash-bottle'],
  scene: [
    { id: 'meter', kind: 'meter', x: 235, label: 'Conductivity meter', props: { title: 'Conductivity', probe: 'cell', probeColor: '#3b4652' }, state: { reading: '0.00', unit: 'mS/cm' } },
    { id: 'burette', kind: 'burette', x: 440, label: 'Burette' },
    { id: 'cell', kind: 'beaker', x: 440, label: 'Titration beaker' },
  ],
  micro: {
    caption: 'Hydrochloric acid is fully ionised. The small `H^+` ions carry most of the current.',
    species: {
      h: { label: 'H^+', color: '#e2543f', r: 9 },
      cl: { label: 'Cl^-', color: '#3f9a3a', r: 12 },
      na: { label: 'Na^+', color: '#8f6fd0', r: 10 },
      oh: { label: 'OH^-', color: '#3f8fe8', r: 11 },
      w: { label: 'H2O', color: '#55697a', r: 10 },
    },
    init: {},
    rules: [{ a: 'h', b: 'oh', out: ['w'] }],
  },
  steps: [
    {
      title: 'Fill the burette with 0.100 M sodium hydroxide',
      detail: 'Rinse the burette with a little of the alkali, fill it through a funnel and clear the air bubble from the tip.',
      hints: ['The standard solution is the titrant.'],
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: 'The burette reads 0.00 mL.',
      wrong: [{ if: 'add:hcl>burette', say: 'The acid is the unknown: pipette it into the beaker. The burette takes the standard sodium hydroxide.' }],
    },
    {
      title: 'Pipette 25.00 mL of the hydrochloric acid into the beaker',
      detail: 'Use a volumetric pipette. The amount of acid delivered here fixes the endpoint volume.',
      action: { type: 'add', reagent: 'hcl', to: 'cell', amount: '25.00 mL', mode: 'pipette' },
      effects: [
        { on: 'cell', set: { level: 0.14, color: C.acid }, over: 1.3 },
        { on: 'meter', set: { reading: '24.9' }, delay: 1.3, over: 0.2 },
      ],
      observe: 'The acid only just wets the bottom of the conductivity cell. The reading jumps to about 25 mS cm⁻¹.',
      microAdd: { h: 8, cl: 8 },
    },
    {
      title: 'Add 75 mL of deionised water',
      detail: 'The plates of the cell must be fully covered. A large starting volume also keeps the volume change during the titration small, so the two branches of the graph stay nearly straight.',
      hints: ['Diluting changes every concentration, but not the moles of acid that the alkali has to neutralise.'],
      action: { type: 'add', reagent: 'water', to: 'cell', amount: '75 mL' },
      effects: [
        { on: 'cell', set: { level: 0.5, stir: 0.6 }, over: 1.3 },
        { on: 'cell', set: { stir: 0 }, over: 0.8, delay: 1.4 },
        { on: 'meter', set: { reading: '6.22' }, delay: 1.4, over: 0.2 },
      ],
      observe: 'The cell is covered. Diluting fourfold cuts the conductivity fourfold, to 6.22 mS cm⁻¹.',
      explain: 'Conductivity is proportional to the concentration of ions, so it falls on dilution. The equivalence volume is unchanged.',
    },
    {
      title: 'Add 2 drops of phenolphthalein',
      detail: 'The conductivity method needs no indicator. It is added here only so that you can compare the two endpoints.',
      action: { type: 'add', reagent: 'phph', to: 'cell', amount: '2 drops' },
      effects: [{ on: 'cell', set: { stir: 0.6 }, over: 0.3 }, { on: 'cell', set: { stir: 0 }, over: 0.8, delay: 0.6 }],
      observe: 'The solution stays colourless.',
    },
    {
      title: 'Record the conductivity before any alkali is added',
      detail: 'Click the meter. Stir, then stop the stirrer and wait for a steady value: conductivity rises by about 2 % per °C, so let the solution reach room temperature.',
      action: { type: 'measure', item: 'meter' },
      effects: [{ sfx: 'beep' }],
      record: [{ label: 'κ at 0.00 mL', value: 6.22, unit: 'mS cm^-1' }],
      observe: 'Starting conductivity: 6.22 mS cm⁻¹.',
    },
    {
      title: 'Predict the trend',
      action: {
        type: 'choose',
        prompt: 'What will happen to the conductivity as sodium hydroxide is run into the acid, up to the endpoint?',
        options: [
          'It rises, because ions are being added',
          'It stays constant, because the number of ions does not change',
          'It falls to zero, because neutralisation removes all the ions',
          'It falls, because fast `H^+` ions are replaced by slower `Na^+` ions',
        ],
        answer: 3,
        feedback: [
          'Each `OH^-` added is consumed at once, and it takes an `H^+` with it. Compare what is lost with what is gained.',
          'The number of ions is indeed constant up to the endpoint, but they do not all carry current equally well.',
          'Sodium and chloride ions remain, so the solution still conducts at the endpoint.',
          null,
        ],
      },
      explain: 'One `H^+` (λ = 350) is swapped for one `Na^+` (λ = 50) with every `OH^-` added. The total number of ions is unchanged but the solution conducts less well.',
    },
    {
      title: 'Run in the first 10 mL of alkali',
      detail: 'Add the alkali in 1 to 2 mL portions, stirring after each one. Watch the meter and the **Graph** tab. There is no need to add drop by drop.',
      action: {
        type: 'titrate', burette: 'burette', flask: 'cell',
        model: { kind: 'custom', veq: VEQ, y: kappa },
        indicator: { by: 'fraction', stops: NONE },
        until: { volume: 10 },
        meter: 'meter',
        graph: { title: 'Conductivity during the titration', yLabel: 'κ / mS cm⁻¹', yRange: [0, 7] },
      },
      observe: 'The conductivity falls steadily, from 6.22 to 2.93 mS cm⁻¹ after 10.00 mL.',
      equation: 'H^+(aq) + OH^-(aq) -> H2O(l)',
      record: [{ label: 'κ at 10.00 mL', value: 2.93, unit: 'mS cm^-1' }],
      microAdd: { oh: 5, na: 5 },
    },
    {
      title: 'Explain the falling branch',
      action: {
        type: 'choose',
        prompt: 'The points so far lie on a falling straight line. What would the line reach if it carried on to the endpoint?',
        options: [
          'Zero, the conductivity of pure water',
          'The conductivity of a sodium chloride solution, which is low but not zero',
          'The same value as at the start',
          'The conductivity of 0.100 M sodium hydroxide',
        ],
        answer: 1,
        feedback: [
          'Only `H^+` and `OH^-` are removed. The spectator ions stay in solution.',
          null,
          'The solution is losing its best charge carrier all the way to the endpoint.',
          'There is no free hydroxide in the beaker until the acid has gone.',
        ],
      },
      explain: 'At the endpoint the beaker holds only `Na^+` and `Cl^-`: about 1.6 mS cm⁻¹ here. That is the minimum of the curve.',
    },
    {
      title: 'Carry on to 25 mL',
      detail: 'Keep adding 1 to 2 mL portions well past the endpoint. Readings on both sides are needed; readings close to the endpoint are not.',
      hints: ['Watch for the moment the readings stop falling and turn upwards, and for the indicator.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'cell',
        model: { kind: 'custom', veq: VEQ, y: kappa },
        indicator: { by: 'fraction', stops: NONE },
        continued: true,
        until: { volume: 25 },
        meter: 'meter',
        graph: { title: 'Conductivity during the titration', yLabel: 'κ / mS cm⁻¹', yRange: [0, 7] },
      },
      observe: 'The conductivity passes through a minimum near 14.6 mL, just as the indicator turns pink, and then rises along a second straight line.',
      explain: 'Past the endpoint the added `Na^+` and `OH^-` have nothing to react with. Hydroxide is a fast ion, so the reading climbs, though less steeply than it fell.',
      microAdd: { oh: 6, na: 6 },
      record: [
        { label: 'κ at 20.00 mL', value: 2.66, unit: 'mS cm^-1' },
        { label: 'κ at 25.00 mL', value: 3.55, unit: 'mS cm^-1' },
        { label: 'Line before endpoint', value: 'κ = 6.22 − 0.300 V' },
        { label: 'Line after endpoint', value: 'κ = −1.79 + 0.249 V' },
      ],
      graph: {
        title: 'Conductivity corrected for dilution',
        xLabel: 'Volume of NaOH added / mL',
        yLabel: 'κ × (100 + V) ÷ 100 / mS cm⁻¹',
        xRange: [0, 25],
        yRange: [0, 7],
        series: [
          { name: 'before', points: [0, 2, 4, 6, 8, 10, 12].map(corrected), mode: 'points', fit: true },
          { name: 'after', points: [17, 19, 21, 23, 25].map(corrected), mode: 'points', fit: true },
        ],
      },
    },
    {
      title: 'Find the endpoint from the two lines',
      detail: 'The **Graph** tab now shows the readings multiplied by (100 + V) ÷ 100 to correct for dilution, with a best-fit line through each branch. The equations of the lines are in the data table.',
      hints: ['At the intersection both lines give the same κ. Set the two expressions equal and solve for V.'],
      action: {
        type: 'input',
        prompt: 'The fitted lines are κ = 6.22 − 0.300 V and κ = −1.79 + 0.249 V. At what volume do they intersect?',
        answer: 14.6,
        tolerance: 0.015,
        unit: 'mL',
        solution: '6.22 − 0.300 V = −1.79 + 0.249 V, so 8.01 = 0.549 V and V = 14.6 mL. This is the equivalence volume.',
      },
      record: [{ label: 'Endpoint volume', value: 14.6, unit: 'mL' }],
    },
    {
      title: 'Calculate the concentration of the acid',
      action: {
        type: 'input',
        prompt: 'Use the endpoint volume, 0.100 M NaOH and the 25.00 mL sample of acid. What is the concentration of the hydrochloric acid?',
        answer: (d) => (CT * d['Endpoint volume']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: 'Moles of NaOH = 0.100 × 14.6 ÷ 1000 = 1.46 × 10⁻³ mol. The ratio is 1 : 1, so the acid contained the same amount. Concentration = 1.46 × 10⁻³ ÷ 0.02500 = 0.0584 mol dm⁻³. The 75 mL of water does not enter the calculation.',
      },
    },
    {
      title: 'Explain the dilution correction',
      action: {
        type: 'choose',
        prompt: 'Why were the readings multiplied by (100 + V) ÷ 100 before the lines were fitted?',
        options: [
          'To convert conductance into conductivity',
          'To allow for the temperature rise caused by neutralisation',
          'Because the titrant also dilutes the solution, which bends both branches; the correction makes them straight',
          'To make the two branches equally steep',
        ],
        answer: 2,
        feedback: [
          'The cell constant does that, and the meter applies it already.',
          'The heat released here warms 100 mL by less than 0.2 °C.',
          null,
          'The slopes differ for a chemical reason: `H^+` is a better conductor than `OH^-`.',
        ],
      },
      explain: 'Adding V mL of titrant spreads the ions through 100 + V mL. Without the correction, two-point lines through the raw readings would cross near 14.1 mL, about 4 % low. Using a titrant ten times more concentrated than the sample keeps the correction small.',
    },
    {
      title: 'Compare with a weak acid',
      action: {
        type: 'choose',
        prompt: 'How would the graph differ if the beaker held ethanoic acid of the same concentration instead of hydrochloric acid?',
        options: [
          'It starts low, dips slightly, rises gently as the salt forms, then rises more steeply after the endpoint',
          'It would be the same V shape, because the same amount of alkali is needed',
          'It falls all the way to the endpoint and then stays level',
          'It starts high and falls throughout, because ethanoate ions do not conduct',
        ],
        answer: 0,
        feedback: [
          null,
          'The endpoint volume is the same, but a weak acid supplies very few `H^+` ions to begin with.',
          'After the endpoint free `OH^-` accumulates, so the reading must rise.',
          'Ethanoate is an ordinary ion with λ about 41 S cm² mol⁻¹. It conducts.',
        ],
      },
      explain: 'Ethanoic acid is barely ionised, so neutralising it creates ions (`Na^+` and `CH3COO^-`) instead of swapping a fast one for a slow one. The break is the change from a gentle rise to a steep one, and the curve is rounded near the endpoint because the salt is hydrolysed.',
    },
  ],
  wrong: [
    { if: 'add:naoh>cell', say: 'Sodium hydroxide is the titrant. It goes in the burette and is run in under control.' },
    { if: 'add:water>burette', say: 'Water in the burette would dilute the standard solution.' },
    { if: 'add:phph>burette', say: 'The indicator goes in the beaker with the acid.' },
    { if: 'use:wash-bottle>cell', say: 'Extra water now would change the starting volume that the dilution correction relies on.' },
  ],
  summary: [
    'Conductivity depends on the concentration and the mobility of every ion present. `H^+` and `OH^-` are by far the most mobile.',
    'Strong acid with strong base gives a V: the reading falls while `H^+` is replaced by `Na^+`, then rises with excess `OH^-`.',
    'The endpoint is the intersection of two straight lines fitted to points well away from it, after correcting for dilution.',
    'No indicator is needed, so the method suits coloured, turbid or very dilute samples.',
    'A weak acid gives a low start and a gentle rise before the endpoint instead of a steep fall.',
  ],
  cover: 8,
});
