// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const HYDRATE = '#2f7fe0'; // blue crystals of CuSO4.5H2O
const COMPLEX = '#2b2c9c'; // dark blue-violet crystals of the product
const COMPLEX_DRY = '#3536b0';
const MOTHER = 'rgba(52,70,190,0.62)'; // mother liquor after crystallisation
const FILTRATE = 'rgba(70,96,204,0.5)';

const M_HYDRATE = 249.7; // CuSO4.5H2O
const M_PRODUCT = 245.8; // [Cu(NH3)4]SO4.H2O
const theoretical = (d) => (d['Mass of hydrated copper(II) sulfate'] / M_HYDRATE) * M_PRODUCT;

const ION = {
  cu: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
};
const AMMINE = { label: 'CuL4^2+', color: '#3a34c8', r: 20 };

export default defineExperiment({
  id: 'synthesis-tetraamminecopper',
  title: 'Tetraamminecopper(II) sulfate',
  subtitle: 'Turn pale blue copper(II) sulfate into deep blue crystals of an ammine complex.',
  level: 'uni',
  field: 'inorganic',
  topics: ['synthesis', 'coordination'],
  minutes: 90,
  difficulty: 2,
  symbol: 'Cu',
  objective: 'Prepare tetraamminecopper(II) sulfate monohydrate from copper(II) sulfate pentahydrate and concentrated ammonia, isolate it by crystallisation from aqueous ethanol and vacuum filtration, and calculate the percentage yield.',
  theory: [
    'In water the copper(II) ion is the pale blue aqua complex `[Cu(H2O)6]^2+`. Ammonia is a stronger ligand than water and replaces four of the water molecules: `[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O`. The overall stability constant is about 10¹³, so with excess ammonia the exchange is complete. The stronger ligand field moves the absorption towards shorter wavelengths and makes it far more intense, which is why the colour changes to deep royal blue.',
    'Ammonia is also a weak base. The first few drops raise the pH and precipitate pale blue copper(II) hydroxide (strictly a basic sulfate). More ammonia dissolves the precipitate again as the ammine complex forms.',
    'The salt `[Cu(NH3)4]SO4.H2O` is very soluble in water but much less soluble in ethanol. Adding ethanol lowers the polarity of the solvent and the complex crystallises. The solution cannot be concentrated by boiling, because heat drives off ammonia and the complex falls apart.',
    'One mole of `CuSO4.5H2O` gives one mole of product, so the theoretical yield follows from the mass of copper(II) sulfate taken.',
  ],
  equations: [
    'Cu^2+(aq) + 2NH3(aq) + 2H2O(l) -> Cu(OH)2(s) + 2NH4^+(aq)',
    'Cu(OH)2(s) + 4NH3(aq) -> [Cu(NH3)4]^2+(aq) + 2OH^-(aq)',
    'CuSO4.5H2O + 4NH3 -> [Cu(NH3)4]SO4.H2O + 4H2O',
  ],
  safety: [
    'Concentrated ammonia is corrosive and its vapour attacks eyes and lungs. Open the bottle and carry out every step that involves it in a fume cupboard, wearing gloves and goggles.',
    'Ethanol is highly flammable: no flames or hot plates anywhere near.',
    'Copper(II) compounds are harmful if swallowed and very toxic to aquatic life. The filtrate goes into the heavy-metal waste, not the sink.',
    'The product slowly loses ammonia in air. Keep it in a stoppered sample tube.',
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'cuso4', name: 'Copper(II) sulfate pentahydrate', formula: 'CuSO4.5H2O', color: HYDRATE, form: 'powder', hazards: ['harmful', 'irritant', 'environment'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'nh3', name: 'Concentrated ammonia', formula: 'NH3', conc: '15 M', color: C.base, form: 'solution', hazards: ['corrosive', 'irritant', 'environment'] },
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '2 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'etoh', name: 'Ethanol', formula: 'C2H5OH', conc: '95 %, ice-cold', color: C.water, form: 'liquid', hazards: ['flammable', 'irritant'] },
  ],
  tools: ['spatula'],
  scene: [
    { id: 'balance', kind: 'balance', x: 140, label: 'Balance', state: { reading: '0.00', unit: 'g' } },
    { id: 'boat', kind: 'watchGlass', on: 'balance' },
    { id: 'beaker', kind: 'beaker', x: 292, scale: 0.9, label: '100 mL beaker' },
    { id: 'ice', kind: 'iceBath', x: 472, label: 'Ice bath' },
    { id: 'buchner', kind: 'buchner', x: 672, label: 'Büchner funnel' },
  ],
  micro: {
    caption: 'Copper(II) sulfate in water: hydrated `Cu^2+` and `SO4^2-` ions move about independently.',
    species: { ...ION },
    init: {},
  },
  steps: [
    {
      title: 'Weigh out about 5 g of copper(II) sulfate pentahydrate',
      detail: 'The watch glass has been tared. Add crystals until the balance reads close to 5 g, and write down the exact mass.',
      action: { type: 'add', reagent: 'cuso4', to: 'boat', amount: 'about 5 g' },
      effects: [
        { on: 'boat', set: { solid: 0.8, solidKind: 'crystals', solidColor: HYDRATE }, over: 0.8 },
        { on: 'balance', set: { reading: '4.99' }, over: 0.01, delay: 0.8 },
      ],
      observe: 'Bright blue crystals. The balance reads 4.99 g.',
      record: [{ label: 'Mass of hydrated copper(II) sulfate', value: 4.99, unit: 'g' }],
    },
    {
      title: 'Tip the crystals into the beaker',
      action: { type: 'pour', from: 'boat', to: 'beaker' },
      effects: [
        { on: 'boat', set: { solid: 0 }, over: 0.5 },
        { on: 'beaker', set: { solid: 0.5, solidKind: 'crystals', solidColor: HYDRATE }, over: 0.6 },
        { on: 'balance', set: { reading: '0.00' }, over: 0.01, delay: 0.5 },
      ],
      observe: 'The blue crystals lie in the bottom of the beaker.',
      settle: 0.8,
    },
    {
      title: 'Add 20 mL of deionised water and swirl until the crystals dissolve',
      detail: 'Use no more water than this. The product is very soluble in water, and every extra millilitre keeps some of it in solution at the end.',
      action: { type: 'add', reagent: 'water', to: 'beaker', amount: '20 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.24, color: C.cuso4Pale, stir: 0.8 }, over: 1 },
        { on: 'beaker', set: { solid: 0, color: C.cuso4 }, over: 2.2, delay: 0.8 },
        { on: 'beaker', set: { stir: 0 }, over: 0.6, delay: 2.8 },
      ],
      observe: 'The crystals dissolve to give a clear blue solution.',
      explain: 'The blue colour belongs to the aqua complex `[Cu(H2O)6]^2+`.',
      microAdd: { cu: 6, so4: 6 },
    },
    {
      title: 'In the fume cupboard, add 2 mL of concentrated ammonia with swirling',
      detail: 'Add it a little at a time and watch what happens where the ammonia meets the solution.',
      action: { type: 'add', reagent: 'nh3', to: 'beaker', amount: '2 mL', mode: 'drops' },
      effects: [
        { on: 'beaker', set: { level: 0.27, turbidity: 0.95, turbidityColor: C.cuOH2, color: 'rgba(110,176,236,0.7)', vapor: 0.25, stir: 0.6 }, over: 1 },
        { on: 'beaker', set: { stir: 0 }, over: 0.8, delay: 1.2 },
      ],
      observe: 'A pale blue, gelatinous precipitate forms and the mixture turns milky. There is a sharp smell of ammonia.',
      equation: 'Cu^2+(aq) + 2NH3(aq) + 2H2O(l) -> Cu(OH)2(s) + 2NH4^+(aq)',
      safety: 'Concentrated ammonia: fume cupboard, gloves, goggles. Never sniff the bottle.',
      micro: {
        caption: 'Ammonia is a weak base: `NH3 + H2O <=> NH4^+ + OH^-`. With only a little of it, the hydroxide ions precipitate copper(II) hydroxide.',
        species: {
          ...ION,
          oh: { label: 'OH^-', color: '#5ad1c8', r: 9 },
          nh4: { label: 'NH4^+', color: '#c9a6ff', r: 10 },
          s: { label: 'Cu(OH)2', color: '#62b0ea', r: 15 },
        },
        init: { cu: 6, so4: 6, oh: 6, nh4: 6 },
        rules: [{ a: 'cu', b: 'oh', also: 'oh', out: ['s'] }],
        sink: ['s'],
      },
    },
    {
      title: 'Predict the effect of more ammonia',
      action: {
        type: 'choose',
        prompt: 'The pale blue solid is copper(II) hydroxide. What will happen when ammonia is added in excess?',
        options: [
          'More precipitate forms, because the solution becomes more alkaline',
          'The precipitate dissolves to give a deep blue solution of an ammine complex',
          'The precipitate turns black as copper(II) oxide forms',
          'Nothing more: the reaction is already complete',
        ],
        answer: 1,
        feedback: ['That is what excess sodium hydroxide would do. Ammonia can also act as a ligand.', null, 'Copper(II) hydroxide only dehydrates to black copper(II) oxide when it is heated.', 'Far too little ammonia has been added so far to form the complex, and it has acted only as a base.'],
      },
      explain: 'Ammonia molecules bond to `Cu^2+` through the lone pair on nitrogen. Forming the complex removes free `Cu^2+` from solution, so the hydroxide dissolves again.',
    },
    {
      title: 'Add a further 8 mL of concentrated ammonia and swirl',
      detail: 'This is a large excess: 10 mL of 15 M ammonia contains 0.15 mol, and the copper needs only 0.08 mol.',
      action: { type: 'add', reagent: 'nh3', to: 'beaker', amount: '8 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.36, stir: 0.9 }, over: 0.8 },
        { on: 'beaker', set: { turbidity: 0, color: C.cuAmmine }, over: 2, delay: 0.5 },
        { on: 'beaker', set: { stir: 0, vapor: 0.12 }, over: 0.8, delay: 2.4 },
      ],
      observe: 'The precipitate dissolves and the solution turns an intense, clear royal blue.',
      equation: 'Cu(OH)2(s) + 4NH3(aq) -> [Cu(NH3)4]^2+(aq) + 2OH^-(aq)',
      explain: 'Four ammonia ligands have replaced four water molecules around each copper ion. The colour is so strong that it is used as a test for `Cu^2+`.',
      micro: {
        caption: 'With excess ammonia, four `NH3` molecules bond to each `Cu^2+` to give `[Cu(NH3)4]^2+`, drawn here as `CuL4^2+` (L = `NH3`). Each green particle stands for two `NH3`. Sulfate is a spectator.',
        species: { ...ION, n2: { label: '2NH3', color: '#5ad1c8', r: 14 }, cx: AMMINE },
        init: { cu: 6, so4: 6, n2: 16 },
        rules: [{ a: 'cu', b: 'n2', also: 'n2', out: ['cx'] }],
      },
    },
    {
      title: 'Add 20 mL of ethanol slowly, with stirring',
      detail: 'Run the ethanol down the side of the beaker over about a minute. Slow addition gives larger crystals that are easier to filter.',
      hints: ['The complex is an ionic salt. What happens to the solubility of a salt when the solvent is made less polar?'],
      action: { type: 'add', reagent: 'etoh', to: 'beaker', amount: '20 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.6, turbidity: 0.8, turbidityColor: COMPLEX, vapor: 0 }, over: 1.2 },
        { on: 'beaker', set: { solid: 0.5, solidKind: 'crystals', solidColor: COMPLEX }, over: 2, delay: 1 },
        { on: 'beaker', set: { turbidity: 0.25, color: 'rgba(40,54,184,0.82)' }, over: 2, delay: 1.4 },
      ],
      observe: 'Fine, dark blue crystals appear throughout the liquid and begin to settle.',
      equation: 'CuSO4.5H2O + 4NH3 -> [Cu(NH3)4]SO4.H2O + 4H2O',
      explain: 'Ethanol is less polar than water and solvates the ions less well, so the salt becomes much less soluble and crystallises.',
      micro: {
        caption: 'In aqueous ethanol the ions are held less strongly by the solvent. Complex cations (`CuL4^2+`, L = `NH3`) and sulfate anions pack together into a crystal.',
        species: { so4: ION.so4, cx: AMMINE },
        init: { cx: 2, so4: 2 },
        lattice: [{ species: 'cx', rows: 1, cols: 5 }, { species: 'so4', rows: 1, cols: 5 }],
        speed: 0.7,
      },
    },
    {
      title: 'Stand the beaker in the ice bath',
      action: { type: 'place', item: 'beaker', at: 'ice', how: 'in' },
      observe: 'The beaker sits in ice and water up to the level of the liquid inside.',
      settle: 0.4,
    },
    {
      title: 'Leave the mixture to cool for 15 minutes',
      detail: 'Stir occasionally. Solubility falls with temperature, so cooling brings more of the product out of solution.',
      action: { type: 'wait', label: 'Cool for 15 minutes' },
      effects: [
        { on: 'beaker', set: { solid: 0.85, turbidity: 0, color: MOTHER, temp: 3, frost: 0.4 }, over: 2.6 },
      ],
      observe: 'A thick layer of dark blue crystals has settled. The liquid above is a paler blue than before.',
    },
    {
      title: 'Switch on the vacuum at the Büchner funnel',
      detail: 'Click the funnel. Wet the filter paper with a little ethanol first so that the suction seals it flat over all the holes.',
      action: { type: 'tap', item: 'buchner' },
      effects: [{ on: 'buchner', set: { on: 1 }, over: 0.3 }, { sfx: 'whoosh' }],
      observe: 'The pump hisses and the filter paper is pulled down flat.',
    },
    {
      title: 'Swirl the cold mixture and pour it into the Büchner funnel',
      detail: 'Swirl to lift the crystals, then pour in one go. Use the filtrate, not water, to rinse the last crystals out of the beaker.',
      action: { type: 'pour', from: 'beaker', to: 'buchner' },
      effects: [
        { on: 'beaker', set: { level: 0, solid: 0, frost: 0 }, over: 0.9 },
        { on: 'buchner', set: { pour: 0.9, pourColor: MOTHER, flow: 1 }, over: 0.7 },
        { on: 'buchner', set: { residue: 0.85, residueColor: COMPLEX }, over: 1.4, delay: 0.5 },
        { on: 'buchner', set: { pour: 0, level: 0.42, color: FILTRATE }, over: 1.8, delay: 0.8 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.7 },
      ],
      observe: 'The blue liquid is sucked through into the flask. A cake of dark blue crystals stays on the paper.',
    },
    {
      title: 'Wash the crystals with two 5 mL portions of ice-cold ethanol',
      detail: 'Release the vacuum, cover the crystals with ethanol, then suck dry again. Repeat once.',
      hints: ['The wash liquid must remove the mother liquor without dissolving the product.'],
      action: { type: 'add', reagent: 'etoh', to: 'buchner', amount: '2 × 5 mL' },
      effects: [
        { on: 'buchner', set: { pour: 0.5, pourColor: 'rgba(160,176,236,0.4)', flow: 1 }, over: 0.6 },
        { on: 'buchner', set: { pour: 0, level: 0.5 }, over: 1.4, delay: 0.7 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.1 },
      ],
      observe: 'The washings run through almost colourless. The crystals are not dissolved.',
      explain: 'Cold ethanol carries away the ammonia solution clinging to the crystals. Water would dissolve a large part of the product.',
      wrong: [
        { if: 'add:water>buchner', say: 'The product is very soluble in water: a water wash would take much of it through the filter. Use cold ethanol.' },
      ],
    },
    {
      title: 'Draw air through the crystals for 10 minutes to dry them',
      detail: 'Do not dry this product in an oven: heat drives off ammonia and the crystals decompose.',
      action: { type: 'wait', label: 'Draw air through for 10 minutes' },
      effects: [
        { on: 'buchner', set: { residueColor: COMPLEX_DRY }, over: 1.6 },
        { on: 'buchner', set: { on: 0 }, over: 0.3, delay: 1.8 },
      ],
      observe: 'The crystals become a loose, free-running dark blue powder that no longer smells strongly of ammonia.',
    },
    {
      title: 'Scrape the dry crystals onto the tared watch glass on the balance',
      action: { type: 'use', tool: 'spatula', on: 'buchner' },
      effects: [
        { on: 'buchner', set: { residue: 0 }, over: 0.8 },
        { on: 'boat', set: { solid: 0.75, solidKind: 'crystals', solidColor: COMPLEX_DRY }, over: 0.8, delay: 0.5 },
        { on: 'balance', set: { reading: '3.98' }, over: 0.01, delay: 1.3 },
      ],
      observe: 'Dark blue-violet crystals of tetraamminecopper(II) sulfate monohydrate.',
    },
    {
      title: 'Record the mass of the product',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of product', value: 3.98, unit: 'g' }],
      observe: 'Mass of product: 3.98 g.',
    },
    {
      title: 'Calculate the theoretical yield',
      action: {
        type: 'input',
        prompt: 'You started with 4.99 g of `CuSO4.5H2O` (M = 249.7 g mol⁻¹). What mass of `[Cu(NH3)4]SO4.H2O` (M = 245.8 g mol⁻¹) could be formed?',
        answer: theoretical,
        tolerance: 0.02,
        unit: 'g',
        solution: 'Moles of `CuSO4.5H2O` = 4.99 ÷ 249.7 = 0.01998 mol. The ratio is 1 : 1 and ammonia is in excess, so moles of product = 0.01998. Theoretical yield = 0.01998 × 245.8 = 4.91 g.',
      },
    },
    {
      title: 'Calculate the percentage yield',
      action: {
        type: 'input',
        prompt: 'You obtained 3.98 g of product. What is the percentage yield?',
        answer: (d) => (d['Mass of product'] / theoretical(d)) * 100,
        tolerance: 0.02,
        unit: '%',
        solution: 'Percentage yield = 3.98 ÷ 4.91 × 100 = 81 %.',
      },
    },
    {
      title: 'Account for the method and the yield',
      action: {
        type: 'choose',
        prompt: 'Why was the product brought out of solution with ethanol and cooling, rather than by boiling off the water?',
        options: [
          'Boiling would oxidise copper(II) to copper(III)',
          'Ethanol reacts with the excess ammonia and removes it',
          'Boiling would only work if sulfuric acid were added first',
          'Heating drives off ammonia, so the complex would decompose',
        ],
        answer: 3,
        feedback: ['Copper(III) is not formed under these conditions.', 'Ethanol does not react with ammonia. It simply makes the solvent less polar.', 'Acid would protonate the ammonia and destroy the complex at once.', null],
      },
      explain: 'The complex exists in equilibrium with free ammonia, a volatile gas. Heating removes it and leaves basic copper salts. The 19 % that was lost is mostly product still dissolved in the filtrate, plus what stayed on the glassware and the filter paper.',
    },
  ],
  wrong: [
    { if: 'add:naoh>*', say: 'Sodium hydroxide would precipitate copper(II) hydroxide, and excess would not dissolve it. The ligand you need is ammonia.' },
    { if: 'add:etoh>beaker', say: 'Ethanol goes into the beaker only once the deep blue complex has formed. Its job is to make the complex crystallise.' },
    { if: 'add:water>*', say: 'Extra water only keeps more of the product in solution. Use exactly the amounts in the procedure.' },
    { if: 'add:nh3>*', say: 'Ammonia is added only to the copper(II) sulfate solution in the beaker, in two portions.' },
    { if: 'drag:beaker>buchner', say: 'Not yet. Let the crystals form and cool the mixture in ice first, and have the vacuum running before you pour.' },
  ],
  summary: [
    'Ammonia first acts as a base and precipitates pale blue `Cu(OH)2`, then as a ligand: excess dissolves the precipitate as deep blue `[Cu(NH3)4]^2+`.',
    'The complex salt is crystallised by adding ethanol and cooling, because it is much less soluble in a less polar solvent and would lose ammonia if heated.',
    'Collect by vacuum filtration, wash with a cold solvent that does not dissolve the product, and dry in air.',
    'Percentage yield = actual mass ÷ theoretical mass × 100. Here 3.98 g out of a possible 4.91 g is 81 %.',
  ],
  cover: 7,
});
