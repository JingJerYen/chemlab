// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const WINE = 'rgba(172,34,78,0.74)'; // Mg-EBT complex
const VIOLET = 'rgba(150,44,122,0.74)';
const PURPLE = 'rgba(112,62,166,0.76)';
const BLUE = 'rgba(34,104,214,0.80)'; // free EBT at pH 10

export default defineExperiment({
  id: 'edta-water-hardness',
  title: 'Water hardness by EDTA titration',
  subtitle: 'Titrate calcium and magnesium in tap water with EDTA, from wine red to pure blue.',
  level: 'uni',
  field: 'analytical',
  topics: ['titration', 'coordination'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Ed',
  objective: 'Determine the total hardness of a water sample by titrating 50.0 mL portions, buffered at pH 10, with 0.0100 M EDTA using Eriochrome Black T, and express the result as mg L⁻¹ of calcium carbonate.',
  theory: [
    '**Hardness** is the total concentration of `Ca^2+` and `Mg^2+` in water. EDTA (written `H4Y`) is a hexadentate ligand: its fully deprotonated form `Y^4-` wraps around a metal ion through two nitrogen and four oxygen atoms and forms a very stable **1 : 1 complex** with almost every metal ion, whatever its charge.',
    'The indicator Eriochrome Black T is itself a weaker complexing agent. At pH 10 the free indicator is blue (`HIn^2-`) and its magnesium complex is wine red. While free metal ions remain, the indicator stays bound to magnesium and the flask is red. EDTA takes the free ions first, then strips magnesium from the indicator, and the colour moves through purple to **pure blue** at the endpoint.',
    'The pH must be held near 10. EDTA is a weak acid, so in acid most of it is protonated and binds `Ca^2+` and `Mg^2+` too weakly for a sharp endpoint, and the indicator itself turns red below about pH 7. Much above pH 10 magnesium hydroxide starts to precipitate. The ammonia/ammonium chloride buffer also absorbs the `H^+` released as the complex forms.',
    'By convention the result is reported as if all the hardness were calcium carbonate (M = 100.09 g mol⁻¹). Water above about 200 mg L⁻¹ is usually described as hard, and above 300 mg L⁻¹ as very hard.',
  ],
  equations: [
    'Ca^2+(aq) + H2Y^2-(aq) -> CaY^2-(aq) + 2H^+(aq)',
    'Mg^2+(aq) + H2Y^2-(aq) -> MgY^2-(aq) + 2H^+(aq)',
    'MgIn^-(aq) + H2Y^2-(aq) -> MgY^2-(aq) + HIn^2-(aq) + H^+(aq)',
  ],
  safety: [
    'The pH 10 buffer contains concentrated ammonia: it is corrosive, and its vapour irritates eyes and lungs. Dispense it in a fume cupboard and keep the bottle stoppered.',
    'Eriochrome Black T is an eye irritant and is harmful to aquatic life. Avoid skin contact: it stains.',
    'EDTA solution is of low hazard at this concentration, but wear goggles for all titration work.',
    'Fill the burette below eye level through a funnel, then remove the funnel.',
  ],
  ppe: ['goggles', 'coat', 'fume-hood'],
  reagents: [
    { id: 'edta', name: 'EDTA (disodium salt)', formula: 'Na2H2Y', conc: '0.0100 M', color: C.water, form: 'solution' },
    { id: 'sample', name: 'Hard water sample', color: C.water, form: 'solution' },
    { id: 'buf10', name: 'Ammonia buffer pH 10', formula: 'NH3/NH4Cl', color: C.base, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'buf5', name: 'Ethanoate buffer pH 5', formula: 'CH3COOH/CH3COONa', color: C.acid, form: 'solution' },
    { id: 'ebt', name: 'Eriochrome Black T', color: 'rgba(40,48,110,0.88)', form: 'drops', hazards: ['irritant', 'environment'] },
  ],
  tools: ['ph-paper'],
  scene: [
    { id: 'burette', kind: 'burette', x: 420, label: 'Burette' },
    { id: 'flask', kind: 'flask', x: 420, label: 'Conical flask' },
    { id: 'ref', kind: 'flask', x: 640, scale: 0.8, label: 'Endpoint reference', state: { level: 0.42, color: BLUE } },
  ],
  micro: {
    caption: 'Hard water contains `Ca^2+` and `Mg^2+` ions, shown together as `M^2+`.',
    species: {
      m: { label: 'M^2+', color: '#6f8196', r: 12 },
      y: { label: 'EDTA', color: '#b9851c', r: 14 },
      my: { label: 'M-EDTA', color: '#2f8f68', r: 18 },
      ind: { label: 'In', color: '#2a62c8', r: 11 },
      min: { label: 'MgIn', color: '#b02a55', r: 14 },
    },
    init: {},
    rules: [
      { a: 'm', b: 'ind', out: ['min'] },
      { a: 'm', b: 'y', out: ['my'] },
      { a: 'min', b: 'y', out: ['my', 'ind'], p: 0.25 },
    ],
  },
  steps: [
    {
      title: 'Fill the burette with 0.0100 M EDTA',
      detail: 'Rinse the burette with a little EDTA solution first, fill it through a funnel and clear the air bubble from the tip.',
      hints: ['The solution of accurately known concentration goes in the burette.'],
      action: { type: 'add', reagent: 'edta', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.water }, over: 1.6 }],
      observe: 'The burette reads 0.00 mL.',
      wrong: [{ if: 'add:sample>burette', say: 'The water sample is the unknown: it is pipetted into the flask. The burette takes the standard EDTA.' }],
    },
    {
      title: 'Pipette 50.0 mL of the water sample into the flask',
      detail: 'Hardness is low in concentration, so a large sample is taken to give a titre of sensible size.',
      action: { type: 'add', reagent: 'sample', to: 'flask', amount: '50.0 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.4, color: C.water }, over: 1.4 }],
      observe: 'The flask holds 50.0 mL of clear, colourless water.',
      microAdd: { m: 9 },
    },
    {
      title: 'Add 2 mL of pH 10 ammonia buffer',
      detail: 'Add the buffer just before titrating. If a buffered sample stands, calcium carbonate can slowly precipitate and the result comes out low.',
      hints: ['EDTA must be largely deprotonated to bind calcium and magnesium strongly, but too much alkali precipitates magnesium hydroxide.'],
      action: { type: 'add', reagent: 'buf10', to: 'flask', amount: '2 mL' },
      effects: [
        { on: 'flask', set: { level: 0.42, stir: 0.7, vapor: 0.18 }, over: 0.8 },
        { on: 'flask', set: { stir: 0, vapor: 0 }, over: 1, delay: 1.2 },
      ],
      observe: 'The solution stays clear and smells of ammonia.',
      safety: 'Ammonia vapour is irritating: add the buffer in the fume cupboard.',
      wrong: [{ if: 'add:buf5>flask', say: 'At pH 5 most of the EDTA is protonated and binds calcium and magnesium too weakly, and the indicator would be red whether or not metal ions were present.' }],
    },
    {
      title: 'Check the pH with indicator paper',
      detail: 'Touch a drop of the solution onto the paper with a glass rod. Never dip the paper into the flask.',
      action: { type: 'use', tool: 'ph-paper', on: 'flask' },
      toolColor: '#2f6fb8',
      effects: [{ on: 'flask', set: { stir: 0.4 }, over: 0.3 }, { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 0.5 }],
      observe: 'The paper turns blue: about pH 10.',
    },
    {
      title: 'Explain the choice of pH',
      action: {
        type: 'choose',
        prompt: 'Why is this titration carried out at pH 10 and not in acid or in strong alkali?',
        options: [
          'EDTA only dissolves in alkaline solution',
          'At pH 10 EDTA binds both ions strongly and the indicator change is sharp; lower pH weakens the complexes, higher pH precipitates `Mg(OH)2`',
          'Ammonia is needed to complex the calcium before EDTA can react',
          'The buffer removes carbonate, which would otherwise react with EDTA',
        ],
        answer: 1,
        feedback: [
          'The disodium salt of EDTA is soluble at any pH used here.',
          null,
          'Ammonia does not complex calcium or magnesium to any useful extent. It is there as a buffer.',
          'Carbonate does not react with EDTA.',
        ],
      },
      explain: 'The conditional formation constants at pH 10 are about 10¹⁰ for `CaY^2-` and 10⁸ for `MgY^2-`, large enough for a sharp endpoint. At pH 5 they are several powers of ten smaller.',
    },
    {
      title: 'Add 3 drops of Eriochrome Black T',
      detail: 'Use just enough to colour the solution. Too much indicator makes the endpoint dark and hard to judge.',
      action: { type: 'add', reagent: 'ebt', to: 'flask', amount: '3 drops' },
      effects: [
        { on: 'flask', set: { color: WINE, stir: 0.7 }, over: 0.9 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.9 },
      ],
      observe: 'The solution turns **wine red**.',
      equation: 'Mg^2+(aq) + HIn^2-(aq) -> MgIn^-(aq) + H^+(aq)',
      explain: 'The blue indicator binds magnesium ions to give the red complex `MgIn^-`. The colour shows that free metal ions are present.',
      microAdd: { ind: 2 },
    },
    {
      title: 'Predict the endpoint',
      action: {
        type: 'choose',
        prompt: 'What will you see as EDTA is added and the endpoint is reached?',
        options: [
          'Wine red, then purple, then a pure blue with no trace of red',
          'Wine red fading to colourless',
          'Blue turning to a permanent wine red',
          'A white precipitate of the calcium-EDTA complex',
        ],
        answer: 0,
        feedback: [
          null,
          'The free indicator is strongly coloured at pH 10.',
          'That is the reverse direction: it would apply if metal ions were being added to EDTA.',
          'The EDTA complexes are soluble, which is why hard-water scale dissolves in EDTA.',
        ],
      },
      explain: 'Purple is a mixture of red `MgIn^-` and blue `HIn^2-`. The endpoint is the point where the last tinge of red has gone, so compare with the blue reference flask.',
    },
    {
      title: 'Titrate to the pure blue endpoint',
      detail: 'Run the EDTA in quickly at first, swirling. When the red starts to turn violet, slow down and add **one drop at a time**, waiting a few seconds after each drop: EDTA removes magnesium from the indicator slowly.',
      hints: ['Purple means you are close. Stop when the solution matches the blue reference flask.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: 14.3 },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: WINE },
            { at: 0.9, color: WINE },
            { at: 0.97, color: VIOLET },
            { at: 0.992, color: PURPLE },
            { at: 1.0, color: BLUE },
            { at: 1.5, color: BLUE },
          ],
        },
      },
      observe: 'The red turns violet, then purple, and the last drop gives a clear blue that matches the reference.',
      equation: 'MgIn^-(aq) + H2Y^2-(aq) -> MgY^2-(aq) + HIn^2-(aq) + H^+(aq)',
      explain: 'EDTA binds the metal ions more strongly than the indicator does. Once every free ion is complexed, the next drop takes magnesium from `MgIn^-` and releases the blue free indicator.',
      microAdd: { y: 9 },
    },
    {
      title: 'Calculate the amount of calcium and magnesium',
      action: {
        type: 'input',
        prompt: 'EDTA reacts 1 : 1 with both ions. Using your titre of 0.0100 M EDTA, how many millimoles of `Ca^2+` + `Mg^2+` were in the 50.0 mL sample?',
        answer: (d) => 0.01 * d['Titre'],
        tolerance: 0.02,
        unit: 'mmol',
        solution: 'Amount of EDTA = 0.0100 mol dm⁻³ × titre in mL = 0.0100 × 14.30 = 0.143 mmol. The ratio is 1 : 1, so the sample held 0.143 mmol of calcium plus magnesium.',
      },
    },
    {
      title: 'Express the hardness as calcium carbonate',
      hints: ['Scale the amount in 50.0 mL up to one litre, then multiply by the molar mass of `CaCO3`, 100.09 g mol⁻¹.'],
      action: {
        type: 'input',
        prompt: 'What is the total hardness of the water in mg L⁻¹ of `CaCO3` (M = 100.09 g mol⁻¹)?',
        answer: (d) => (0.01 * d['Titre'] * 100.09 * 1000) / 50,
        tolerance: 0.02,
        unit: 'mg L^-1',
        solution: 'Concentration = 0.143 mmol ÷ 0.0500 L = 2.86 mmol L⁻¹. Hardness = 2.86 mmol L⁻¹ × 100.09 mg mmol⁻¹ = 286 mg L⁻¹ as CaCO₃ (titre × 20.02). This is hard water.',
      },
    },
    {
      title: 'Explain how the indicator works',
      action: {
        type: 'choose',
        prompt: 'A sample containing calcium but no magnesium gives a poor, drawn-out endpoint with this indicator. Why, and what is the remedy?',
        options: [
          'Calcium does not react with EDTA; titrate at pH 12 instead',
          'The calcium-EDTA complex is red; use a different titrant',
          'Calcium precipitates as the hydroxide at pH 10; add less buffer',
          'The calcium-indicator complex is too weak to give a clear red; add a little Mg-EDTA so that magnesium is present',
        ],
        answer: 3,
        feedback: [
          'Calcium forms an even more stable EDTA complex than magnesium does.',
          'The metal-EDTA complexes of calcium and magnesium are colourless.',
          'Calcium hydroxide is fairly soluble. It is magnesium that precipitates in strong alkali.',
          null,
        ],
      },
      explain: 'The indicator needs magnesium. Adding a trace of `MgY^2-` does not change the titre: calcium displaces the magnesium, which colours the indicator, and the same amount of EDTA is used up again at the end.',
    },
  ],
  wrong: [
    { if: 'add:ebt>burette', say: 'The indicator goes in the conical flask with the water sample.' },
    { if: 'add:buf10>burette', say: 'The buffer goes in the flask, to hold the sample at pH 10.' },
    { if: 'add:*>ref', say: 'Leave the reference flask alone. It is there only so you can compare colours at the endpoint.' },
    { if: 'add:edta>flask', say: 'EDTA is the titrant. It goes in the burette and is run in under control.' },
  ],
  summary: [
    'EDTA forms 1 : 1 complexes with `Ca^2+` and `Mg^2+`, so moles of EDTA at the endpoint equal the total moles of both ions.',
    'Buffer at pH 10: lower pH weakens the complexes, higher pH precipitates `Mg(OH)2`.',
    'Eriochrome Black T is wine red while bound to magnesium and pure blue when free. The endpoint is the loss of the last red tinge.',
    'Hardness in mg L⁻¹ as `CaCO3` = moles per litre × 100.09 × 1000.',
  ],
  cover: 7,
});
