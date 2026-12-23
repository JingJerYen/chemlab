// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const VEQ = 23.3; // mL of 0.0200 M KMnO4 needed by the two tablets
const POWDER = '#d3c8b4';
const FE2 = 'rgba(176,214,164,0.42)';
const BINDER = '#e6e2d6';

export default defineExperiment({
  id: 'redox-titration-permanganate',
  title: 'Iron tablets: a manganate(VII) titration',
  subtitle: 'Titrate the iron(II) in two iron tablets with potassium manganate(VII) and find the mass of iron in each.',
  level: 'adv',
  field: 'analytical',
  topics: ['titration', 'redox'],
  minutes: 50,
  difficulty: 3,
  symbol: 'Mn',
  objective: 'Find the mass of iron in an iron tablet by dissolving two tablets in dilute sulfuric acid and titrating the iron(II) ions with 0.0200 M potassium manganate(VII).',
  theory: [
    'Iron tablets contain iron(II) sulfate. In acid solution, manganate(VII) ions oxidise `Fe^2+` to `Fe^3+` and are themselves reduced from purple `MnO4^-` to almost colourless `Mn^2+`.',
    'Each `Fe^2+` loses one electron and each `MnO4^-` gains five, so **one mole of manganate(VII) reacts with five moles of iron(II)**. The reaction needs `H^+` ions, which are supplied by an excess of dilute sulfuric acid.',
    'The titration is **self-indicating**. While `Fe^2+` remains, every drop of purple manganate(VII) is decolourised. The first drop in excess leaves a permanent pale pink colour: that is the endpoint.',
  ],
  equations: [
    'MnO4^-(aq) + 8H^+(aq) + 5e^- -> Mn^2+(aq) + 4H2O(l)',
    'Fe^2+(aq) -> Fe^3+(aq) + e^-',
    'MnO4^-(aq) + 8H^+(aq) + 5Fe^2+(aq) -> Mn^2+(aq) + 5Fe^3+(aq) + 4H2O(l)',
  ],
  safety: [
    'Dilute sulfuric acid (1 M) is an irritant: wear goggles and rinse splashes off skin at once.',
    'Potassium manganate(VII) solution stains skin and clothing brown and is harmful to aquatic life. Fill the burette below eye level and collect the waste for disposal.',
    'Iron tablets are harmful if swallowed in quantity. Never taste anything in the laboratory.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'kmno4', name: 'Potassium manganate(VII)', formula: 'KMnO4', conc: '0.0200 M', color: C.kmno4, form: 'solution', hazards: ['environment'] },
    { id: 'h2so4', name: 'Sulfuric acid, dilute', formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'hcl', name: 'Hydrochloric acid, dilute', formula: 'HCl', conc: '1 M', color: C.acid, form: 'solution' },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [{ id: 'pestle', name: 'Pestle', icon: 'glass-rod' }, 'wash-bottle'],
  scene: [
    { id: 'mortar', kind: 'dish', x: 300, label: 'Mortar', state: { solid: 0.5, solidKind: 'chunks', solidColor: '#b0624a' } },
    { id: 'burette', kind: 'burette', x: 520, label: 'Burette' },
    { id: 'flask', kind: 'flask', x: 520, label: 'Conical flask' },
  ],
  micro: {
    caption: 'Inside a tablet: iron(II) sulfate, a solid lattice of `Fe^2+` and `SO4^2-` ions.',
    medium: 'none',
    species: { fes: { label: 'FeSO4', color: '#a9cf9c', r: 18 } },
    init: {},
    lattice: [{ species: 'fes', rows: 2, cols: 5 }],
  },
  steps: [
    {
      title: 'Crush the two iron tablets to a fine powder',
      detail: 'Grind with the pestle until no lumps are left. A fine powder dissolves quickly and completely.',
      action: { type: 'use', tool: 'pestle', on: 'mortar' },
      effects: [{ on: 'mortar', set: { solidKind: 'powder', solidColor: POWDER, solid: 0.55 }, over: 1.2 }],
      observe: 'The red-brown coated tablets break down to a pale powder.',
    },
    {
      title: 'Tip the powder into the conical flask',
      action: { type: 'pour', from: 'mortar', to: 'flask' },
      effects: [
        { on: 'mortar', set: { solid: 0.06 }, over: 0.6 },
        { on: 'flask', set: { solid: 0.3, solidKind: 'powder', solidColor: POWDER }, over: 0.7 },
      ],
      observe: 'Most of the powder is in the flask. A dusting is left in the mortar.',
    },
    {
      title: 'Rinse the mortar and pestle with the wash bottle',
      detail: 'Every trace of the tablets has to reach the flask, or the result will be low.',
      hints: ['Powder is still clinging to the mortar and pestle. It contains iron that must be titrated.'],
      action: { type: 'use', tool: 'wash-bottle', on: 'mortar' },
      effects: [{ on: 'mortar', set: { level: 0.55, color: 'rgba(206,218,200,0.34)', solid: 0, turbidity: 0.3, turbidityColor: BINDER }, over: 0.8 }],
      observe: 'The last of the powder is washed down into a little water.',
    },
    {
      title: 'Pour the washings into the flask',
      action: { type: 'pour', from: 'mortar', to: 'flask' },
      effects: [
        { on: 'mortar', set: { level: 0, turbidity: 0 }, over: 0.7 },
        { on: 'flask', set: { level: 0.08, color: 'rgba(206,218,200,0.34)' }, over: 0.7 },
      ],
      observe: 'All of the tablet material is now in the flask.',
    },
    {
      title: 'Add about 50 mL of dilute sulfuric acid to the flask',
      detail: 'A measuring cylinder is accurate enough: the acid is in large excess.',
      hints: ['The reduction of `MnO4^-` uses up `H^+` ions, so the flask must be strongly acidic. Not every acid is suitable.'],
      action: { type: 'add', reagent: 'h2so4', to: 'flask', amount: 'about 50 mL' },
      effects: [{ on: 'flask', set: { level: 0.3, color: FE2 }, over: 1.2 }],
      observe: 'The powder lies under a faintly green liquid.',
      wrong: [{ if: 'add:water>flask', say: 'Water alone will not do: the reaction needs a large excess of `H^+` ions. Add the dilute sulfuric acid.' }],
    },
    {
      title: 'Swirl the flask until the tablets have dissolved',
      detail: 'Click the flask to swirl it.',
      action: { type: 'tap', item: 'flask' },
      effects: [
        { on: 'flask', set: { stir: 1 }, over: 0.3 },
        { on: 'flask', set: { solid: 0, turbidity: 0.12, turbidityColor: BINDER }, over: 1.8, delay: 0.3 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 2 },
      ],
      observe: 'A very pale green solution. It stays slightly cloudy, because the tablet binder does not dissolve.',
      explain: 'Pale green is the colour of hydrated `Fe^2+` ions. Acid also slows the oxidation of `Fe^2+` by oxygen in the air.',
      micro: {
        caption: 'In the flask: `Fe^2+` ions. Each one can give up one electron; a `MnO4^-` ion needs five. (`H^+` and `SO4^2-` are not shown.)',
        species: {
          fe2: { label: 'Fe^2+', color: '#9fd08f', r: 11 },
          fe3: { label: 'Fe^3+', color: '#e0a336', r: 11 },
          mno4: { label: 'MnO4^-', color: '#8e24aa', r: 15 },
          mn5: { label: 'Mn(V)', color: '#6f63c9', r: 14 },
          mn3: { label: 'Mn(III)', color: '#b9728f', r: 14 },
          mn2: { label: 'Mn^2+', color: '#f1c7d6', r: 11 },
        },
        init: { fe2: 10 },
        rules: [
          { a: 'mno4', b: 'fe2', also: 'fe2', out: ['mn5', 'fe3', 'fe3'] },
          { a: 'mn5', b: 'fe2', also: 'fe2', out: ['mn3', 'fe3', 'fe3'] },
          { a: 'mn3', b: 'fe2', out: ['mn2', 'fe3'] },
        ],
      },
    },
    {
      title: 'Choose the acid',
      action: {
        type: 'choose',
        prompt: 'Why is the flask acidified with dilute sulfuric acid and not with hydrochloric acid?',
        options: [
          'Hydrochloric acid is too weak to supply enough `H^+`',
          'Sulfuric acid oxidises `Fe^2+` to `Fe^3+`, ready for the titration',
          'Manganate(VII) would oxidise chloride ions as well, so the titre would be too high',
          'Sulfuric acid acts as the indicator',
        ],
        answer: 2,
        feedback: [
          'Hydrochloric acid is a strong acid. The problem is its chloride ion.',
          'That would ruin the analysis: the iron must still be `Fe^2+` when you titrate it. Dilute sulfuric acid is not an oxidising agent.',
          null,
          'No indicator is needed. Think about what else manganate(VII) could oxidise.',
        ],
      },
      explain: 'Dilute sulfuric acid is neither oxidised by `MnO4^-` nor able to oxidise `Fe^2+`. Chloride ions would be oxidised to chlorine, using up extra manganate(VII); nitric acid would oxidise the `Fe^2+` itself.',
    },
    {
      title: 'Fill the burette with potassium manganate(VII) solution',
      detail: 'The solution is too dark to see the bottom of the meniscus, so read the **top** of the meniscus, for both the start and the end readings.',
      hints: ['The solution of known concentration goes in the burette.'],
      action: { type: 'add', reagent: 'kmno4', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.kmno4 }, over: 1.6 }],
      observe: 'The burette is filled to the 0.00 mL mark with deep purple solution.',
    },
    {
      title: 'Predict what you will see',
      action: {
        type: 'choose',
        prompt: 'What happens in the flask as the manganate(VII) is run in?',
        options: [
          'The solution turns purple at once and steadily darkens',
          'Each portion loses its purple colour on swirling; the endpoint is the first pale pink that stays',
          'Nothing is seen until an indicator is added',
          'A purple colour appears, then fades to green at the endpoint',
        ],
        answer: 1,
        feedback: [
          'While `Fe^2+` is present it reduces the purple `MnO4^-` to almost colourless `Mn^2+`.',
          null,
          'Manganate(VII) is intensely coloured: it is its own indicator.',
          'The pale green of `Fe^2+` is there at the start, not at the end.',
        ],
      },
      explain: 'The first drop of `MnO4^-` that finds no `Fe^2+` left stays in solution and colours it pale pink.',
    },
    {
      title: 'Titrate to the first permanent pale pink',
      detail: 'Run the manganate(VII) in with constant swirling. When the pink streaks take longer to clear, add **one drop at a time**. Stop at the first pale pink that lasts for 30 seconds.',
      hints: ['A dark purple flask means a large overshoot. You are looking for the faintest pink that does not fade.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: FE2, turbidity: 0.12 },
            { at: 0.6, color: 'rgba(212,216,150,0.40)', turbidity: 0.12 },
            { at: 0.995, color: 'rgba(232,214,140,0.42)', turbidity: 0.12 },
            { at: 1.0, color: 'rgba(238,168,176,0.48)', turbidity: 0.12 },
            { at: 1.03, color: C.kmno4Pale, turbidity: 0.12 },
            { at: 1.4, color: 'rgba(150,40,150,0.88)', turbidity: 0.12 },
          ],
        },
      },
      observe: 'The purple colour vanishes as it enters the flask and the solution turns faintly yellow. At the endpoint one drop leaves a permanent pale pink.',
      equation: 'MnO4^- + 8H^+ + 5Fe^2+ -> Mn^2+ + 5Fe^3+ + 4H2O',
      explain: 'The yellow tinge is `Fe^3+`. The pink is the first trace of unreacted `MnO4^-`: all the `Fe^2+` has been oxidised.',
      microAdd: { mno4: 2 },
    },
    {
      title: 'Calculate the moles of iron(II) in the flask',
      action: {
        type: 'input',
        prompt: 'Use your titre and 0.0200 M `KMnO4`. How many moles of `Fe^2+` were in the flask?',
        answer: (d) => (5 * 0.02 * d['Titre']) / 1000,
        tolerance: 0.02,
        unit: 'mol',
        solution: 'Moles of MnO₄⁻ = 0.0200 × titre ÷ 1000 (4.66 × 10⁻⁴ mol for 23.30 mL). The ratio Fe²⁺ : MnO₄⁻ is 5 : 1, so moles of Fe²⁺ = 5 × 4.66 × 10⁻⁴ = 2.33 × 10⁻³ mol.',
      },
      record: [{ label: 'Ratio Fe^2+ : MnO4^-', value: '5 : 1' }],
    },
    {
      title: 'Calculate the mass of iron in one tablet',
      action: {
        type: 'input',
        prompt: 'The flask held two tablets. What mass of iron does one tablet contain, in milligrams? (A_r of Fe = 55.8)',
        answer: (d) => ((5 * 0.02 * d['Titre']) / 1000) * 55.8 * 1000 / 2,
        tolerance: 0.02,
        unit: 'mg',
        solution: 'Mass of iron in two tablets = 2.33 × 10⁻³ mol × 55.8 g mol⁻¹ = 0.130 g = 130 mg. One tablet contains 130 ÷ 2 = 65 mg of iron, which matches the 65 mg on the label.',
      },
    },
    {
      title: 'Evaluate the method',
      action: {
        type: 'choose',
        prompt: 'A student dissolves the tablets in acid but leaves the open flask on the bench overnight before titrating. What happens to the result?',
        options: [
          'No change: iron cannot leave the flask',
          'The titre is higher, because the solution has become more concentrated',
          'The endpoint turns green instead of pink',
          'The titre is lower, because air has oxidised some `Fe^2+` to `Fe^3+`',
        ],
        answer: 3,
        feedback: [
          'The iron is still there, but not all of it is still iron(II).',
          'The moles of iron do not depend on how much water has evaporated.',
          'The endpoint colour comes from excess manganate(VII), which is pink.',
          null,
        ],
      },
      explain: 'Manganate(VII) only reacts with `Fe^2+`. Any iron already oxidised by air to `Fe^3+` is missed, so the tablets appear to contain less iron. Titrate soon after dissolving.',
    },
  ],
  wrong: [
    { if: 'add:hcl>flask', say: 'Manganate(VII) oxidises chloride ions to chlorine, so hydrochloric acid would make the titre too high. Use dilute sulfuric acid.' },
    { if: 'add:kmno4>flask', say: 'The manganate(VII) is the standard solution. It goes in the burette and is run in a little at a time.' },
    { if: 'add:h2so4>burette', say: 'The acid goes in the flask with the iron tablets. The burette takes the potassium manganate(VII).' },
    { if: 'add:water>burette', say: 'Water in the burette would dilute the standard solution and make the titre too large.' },
  ],
  summary: [
    'Manganate(VII) titrations are self-indicating: the endpoint is the first permanent pale pink.',
    '`MnO4^-` gains five electrons and `Fe^2+` loses one, so moles of `Fe^2+` = 5 × moles of `MnO4^-`.',
    'Acidify with dilute **sulfuric** acid: hydrochloric acid would be oxidised and nitric acid would oxidise the iron.',
    'Transfer the sample quantitatively, and titrate promptly so that air does not oxidise the `Fe^2+`.',
    'Read the top of the meniscus when the burette solution is too dark to see through.',
  ],
  cover: 9,
});
