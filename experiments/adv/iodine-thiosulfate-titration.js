// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const VEQ = 23.5; // mL of 0.100 M thiosulfate for 25.0 mL of 0.0940 M Cu2+
const CUI = '#e6dcc4'; // copper(I) iodide: off-white
const CUI_BROWN = '#c9a878'; // the same solid stained by iodine
const CREAM = 'rgba(238,230,212,0.55)';

export default defineExperiment({
  id: 'iodine-thiosulfate-titration',
  title: 'Copper(II) by iodine–thiosulfate titration',
  subtitle: 'Liberate iodine with excess iodide, titrate it with thiosulfate and starch, and find the copper(II) concentration.',
  level: 'adv',
  field: 'analytical',
  topics: ['titration', 'redox'],
  minutes: 50,
  difficulty: 3,
  symbol: 'I',
  objective: 'Determine the concentration of copper(II) ions in a solution by adding excess potassium iodide and titrating the iodine set free with 0.100 M sodium thiosulfate, using starch as the indicator.',
  theory: [
    'Copper(II) ions oxidise iodide ions to iodine and are reduced to copper(I), which precipitates as off-white copper(I) iodide: `2Cu^2+ + 4I^- -> 2CuI + I2`. With iodide in excess, the amount of iodine formed is fixed by the amount of copper(II).',
    'The iodine is then titrated with sodium thiosulfate, which reduces it back to colourless iodide: `I2 + 2S2O3^2- -> 2I^- + S4O6^2-`. The brown colour fades to pale yellow as the iodine is used up.',
    'Pale yellow to colourless is hard to judge, so **starch** is added near the end. It forms an intense blue-black complex with iodine, and the endpoint is the sharp disappearance of that colour.',
    'Overall `2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`, so the moles of copper(II) in the flask equal the moles of thiosulfate run in.',
  ],
  equations: [
    '2Cu^2+(aq) + 4I^-(aq) -> 2CuI(s) + I2(aq)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
  ],
  safety: [
    'Copper(II) sulfate solution is harmful if swallowed, irritates eyes and skin and is toxic to aquatic life: wear goggles and collect the waste, do not pour it down the sink.',
    'The iodine formed stains skin and clothing and is harmful. Keep the flask away from your face and rinse splashes off at once.',
    'Use a pipette filler. Never pipette by mouth.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'cuso4', name: 'Copper(II) sulfate solution', formula: 'CuSO4', conc: 'unknown', color: C.cuso4Pale, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'ki', name: 'Potassium iodide', formula: 'KI', conc: '1 M', color: C.water, form: 'solution' },
    { id: 'thio', name: 'Sodium thiosulfate', formula: 'Na2S2O3', conc: '0.100 M', color: C.water, form: 'solution' },
    { id: 'starch', name: 'Starch solution', conc: '1 %', color: 'rgba(240,240,234,0.5)', form: 'drops' },
    { id: 'phph', name: 'Phenolphthalein', color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['flammable', 'health'] },
  ],
  scene: [
    { id: 'cyl', kind: 'cylinder', x: 310, scale: 0.7, label: '10 mL cylinder' },
    { id: 'burette', kind: 'burette', x: 500, label: 'Burette' },
    { id: 'flask', kind: 'flask', x: 500, label: 'Conical flask' },
  ],
  micro: {
    caption: 'Each `Cu^2+` takes an electron from an iodide ion and pairs with another as solid `CuI`. The iodine atoms left over join up as `I2`.',
    species: {
      cu: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
      i: { label: 'I^-', color: '#b9a1e6', r: 12 },
      cui: { label: 'CuI', color: '#e6dcc4', r: 13 },
      ia: { label: 'I', color: '#b3742f', r: 9 },
      i2: { label: 'I2', color: '#8a4a1c', r: 13 },
    },
    init: {},
    rules: [
      { a: 'cu', b: 'i', also: 'i', out: ['cui', 'ia'] },
      { a: 'ia', b: 'ia', out: ['i2'] },
    ],
    sink: ['cui'],
  },
  steps: [
    {
      title: 'Fill the burette with sodium thiosulfate solution',
      detail: 'Rinse the burette with a little thiosulfate first, then fill it and run some through the tap to clear the air from the tip.',
      hints: ['The standard solution goes in the burette. Which solution has a concentration printed on its label?'],
      action: { type: 'add', reagent: 'thio', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.water }, over: 1.6 }],
      observe: 'The burette is filled to 0.00 mL with colourless sodium thiosulfate.',
    },
    {
      title: 'Pipette 25.0 mL of the copper(II) solution into the conical flask',
      detail: 'Rinse the pipette with the copper(II) solution, fill it to the mark and let it drain with the tip touching the glass.',
      action: { type: 'add', reagent: 'cuso4', to: 'flask', amount: '25.0 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.28, color: C.cuso4Pale }, over: 1.4 }],
      observe: 'A pale blue solution: the colour of hydrated `Cu^2+` ions.',
      microAdd: { cu: 6 },
    },
    {
      title: 'Measure 10 mL of potassium iodide solution into the cylinder',
      detail: 'This is about 0.010 mol of iodide, roughly twice what the copper(II) can react with, so the iodide is in excess.',
      action: { type: 'add', reagent: 'ki', to: 'cyl', amount: '10 mL' },
      effects: [{ on: 'cyl', set: { level: 0.82, color: C.water }, over: 0.9 }],
      observe: 'The potassium iodide solution is colourless.',
    },
    {
      title: 'Predict what the iodide will do',
      action: {
        type: 'choose',
        prompt: 'Iodide ions reduce `Cu^2+` to copper(I). What will you see when the potassium iodide is poured into the flask?',
        options: [
          'The blue colour simply gets paler as it is diluted',
          'A deep blue solution, as with ammonia',
          'A blue-black colour',
          'A brown mixture: iodine in solution and an off-white precipitate',
        ],
        answer: 3,
        feedback: [
          'There is a reaction: iodide is oxidised and copper(II) is reduced.',
          'Deep blue is the ammonia complex of copper(II). Iodide is a reducing agent, not a ligand here.',
          'Blue-black needs starch as well as iodine.',
          null,
        ],
      },
      explain: 'Iodide is oxidised to iodine, which is brown in potassium iodide solution, and copper(I) iodide is insoluble.',
    },
    {
      title: 'Pour the potassium iodide into the flask and swirl',
      action: { type: 'pour', from: 'cyl', to: 'flask' },
      effects: [
        { on: 'cyl', set: { level: 0 }, over: 0.6 },
        { on: 'flask', set: { level: 0.36, color: C.iodine, turbidity: 0.7, turbidityColor: CUI_BROWN, stir: 0.8 }, over: 0.7 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.9 },
      ],
      observe: 'The blue colour disappears at once. The mixture turns brown and cloudy: iodine in solution, with a fine precipitate of copper(I) iodide that looks buff while the iodine is there.',
      equation: '2Cu^2+(aq) + 4I^-(aq) -> 2CuI(s) + I2(aq)',
      explain: 'The iodine dissolves in the excess iodide as brown `I3^-`. Two `Cu^2+` ions set free one `I2` molecule.',
      microAdd: { i: 14 },
    },
    {
      title: 'Explain the choice of apparatus',
      action: {
        type: 'choose',
        prompt: 'The copper(II) solution was pipetted, but the potassium iodide was only measured in a cylinder. Why is that good enough?',
        options: [
          'Iodide is in excess, so its exact amount does not change how much iodine forms',
          'Potassium iodide takes no part in the reaction',
          'A cylinder is as accurate as a pipette for 10 mL',
          'Any extra iodide is removed by the starch',
        ],
        answer: 0,
        feedback: [
          null,
          'Iodide is the reducing agent, and it also precipitates the copper(I).',
          'A 10 mL cylinder is good to about 0.2 mL, a pipette to about 0.03 mL.',
          'Starch only detects iodine. It does not remove anything.',
        ],
      },
      explain: 'The copper(II) is the limiting reagent, so only its volume needs to be accurate.',
    },
    {
      title: 'Titrate until the mixture is pale straw',
      detail: 'Run in the thiosulfate with swirling. The brown fades through orange to yellow. Stop when the liquid is the colour of pale straw: do **not** go on to colourless.',
      hints: ['Most of the iodine must be gone before the indicator is added. A pale yellow tells you only a little is left.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: C.iodine, turbidity: 0.7 },
            { at: 0.5, color: 'rgba(188,108,34,0.86)', turbidity: 0.7 },
            { at: 0.78, color: 'rgba(216,156,58,0.72)', turbidity: 0.7 },
            { at: 0.9, color: C.iodinePale, turbidity: 0.7 },
            { at: 1.0, color: CREAM, turbidity: 0.7 },
          ],
        },
        until: { fraction: 0.9, label: 'pale straw' },
      },
      effects: [{ on: 'flask', set: { turbidityColor: '#dccf9e' }, over: 0.6 }],
      observe: 'The brown colour fades to a pale straw yellow. The precipitate is still suspended.',
      equation: 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
      explain: 'Thiosulfate reduces iodine to colourless iodide and is oxidised to tetrathionate.',
      micro: {
        caption: 'Each `I2` molecule is reduced by two thiosulfate ions. The `CuI` precipitate takes no further part.',
        species: {
          i2: { label: 'I2', color: '#8a4a1c', r: 13 },
          s: { label: 'S2O3^2-', color: '#6fb8ff', r: 15 },
          i: { label: 'I^-', color: '#b9a1e6', r: 12 },
          tet: { label: 'S4O6^2-', color: '#57c7a4', r: 17 },
          cui: { label: 'CuI', color: '#e6dcc4', r: 13 },
        },
        init: { i2: 3, i: 2, cui: 6 },
        rules: [{ a: 'i2', b: 's', also: 's', out: ['tet', 'i', 'i'] }],
        sink: ['cui'],
      },
      microAdd: { s: 4 },
    },
    {
      title: 'Add 1 mL of starch solution',
      action: { type: 'add', reagent: 'starch', to: 'flask', amount: '1 mL' },
      effects: [
        { on: 'flask', set: { color: C.starchIodine, turbidityColor: '#23284f', stir: 0.7 }, over: 0.7 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.8 },
      ],
      observe: 'The mixture turns an intense blue-black.',
      explain: 'Iodine molecules slot inside the coiled starch (amylose) chains and form a deeply coloured complex, visible even at very low iodine concentrations.',
      wrong: [{ if: 'add:phph>flask', say: 'Phenolphthalein responds to pH. This is a redox titration: the indicator for iodine is starch.' }],
    },
    {
      title: 'Titrate dropwise until the blue-black colour disappears',
      detail: 'Only about 2 mL more is needed. Add **single drops**, swirling after each, until one drop removes the blue-black colour.',
      hints: ['You stopped at 90 % of the way. The colour change is sudden, so approach it one drop at a time.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: C.starchIodine, turbidity: 0.7 },
            { at: 0.96, color: C.starchIodine, turbidity: 0.7 },
            { at: 0.997, color: 'rgba(52,60,128,0.88)', turbidity: 0.7 },
            { at: 1.0, color: CREAM, turbidity: 0.7 },
            { at: 1.5, color: CREAM, turbidity: 0.7 },
          ],
        },
        continued: true,
      },
      effects: [
        { on: 'flask', set: { turbidityColor: CUI }, over: 0.4 },
        { on: 'flask', set: { turbidity: 0.45, ppt: 0.3, pptColor: CUI }, over: 2.2, delay: 0.3 },
      ],
      observe: 'One drop discharges the blue-black colour. What is left is a milky, off-white suspension of copper(I) iodide.',
      explain: 'All the iodine has been reduced, so there is nothing left for the starch to colour.',
      microAdd: { s: 2 },
    },
    {
      title: 'Explain when the starch is added',
      action: {
        type: 'choose',
        prompt: 'Why is the starch added only when the mixture is pale straw, and not at the start?',
        options: [
          'Starch reacts with thiosulfate and would use some of it up',
          'Starch is destroyed by copper(I) iodide',
          'With a lot of iodine present the starch complex is slow to break up, so the endpoint would be late and blurred',
          'Starch only dissolves when the solution is pale',
        ],
        answer: 2,
        feedback: [
          'Starch does not react with thiosulfate.',
          'The precipitate does not affect the starch.',
          null,
          'The starch solution is already made up. Think about how firmly it holds iodine.',
        ],
      },
      explain: 'At high iodine concentration the blue-black complex releases its iodine only slowly, so thiosulfate would be overrun before the colour went. Added late, starch gives a sharp, single-drop endpoint.',
    },
    {
      title: 'Calculate the moles of thiosulfate used',
      action: {
        type: 'input',
        prompt: 'Use your titre and 0.100 M `Na2S2O3`. How many moles of thiosulfate reacted?',
        answer: (d) => (0.1 * d['Titre']) / 1000,
        tolerance: 0.02,
        unit: 'mol',
        solution: 'Moles of S₂O₃²⁻ = 0.100 × titre ÷ 1000. For a titre of 23.50 mL this is 2.35 × 10⁻³ mol.',
      },
      record: [{ label: 'Ratio Cu^2+ : S2O3^2-', value: '1 : 1' }],
    },
    {
      title: 'Calculate the concentration of copper(II) ions',
      action: {
        type: 'input',
        prompt: '`2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`. What is the concentration of `Cu^2+` in the original 25.0 mL sample?',
        answer: (d) => (0.1 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: 'Two Cu²⁺ give one I₂, which reacts with two S₂O₃²⁻, so moles of Cu²⁺ = moles of S₂O₃²⁻ = 2.35 × 10⁻³ mol. Concentration = 2.35 × 10⁻³ ÷ 0.0250 dm³ = 0.0940 mol dm⁻³.',
      },
    },
  ],
  wrong: [
    { if: 'add:phph>*', say: 'Phenolphthalein is an acid-base indicator. Iodine is detected with starch.' },
    { if: 'add:starch>flask', say: 'Not yet. Starch goes in only when the iodine colour has faded to pale straw.' },
    { if: 'add:ki>flask', say: 'Measure the potassium iodide into the cylinder first, so that it can be added in one go.' },
    { if: 'add:cuso4>burette', say: 'The copper(II) solution is the unknown: it is pipetted into the flask. The burette takes the sodium thiosulfate.' },
    { if: 'add:thio>flask', say: 'The thiosulfate is the titrant. It goes in the burette.' },
  ],
  summary: [
    'Excess iodide converts copper(II) into an equivalent amount of iodine: `2Cu^2+ + 4I^- -> 2CuI + I2`.',
    'Thiosulfate titrates the iodine: `I2 + 2S2O3^2- -> 2I^- + S4O6^2-`.',
    'Add starch only at pale straw. The endpoint is the sudden loss of the blue-black colour, not the off-white precipitate that remains.',
    'Moles of `Cu^2+` = moles of `S2O3^2-`, because `2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`.',
  ],
  cover: 7,
});
