// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const GREY = 'rgba(92,97,104,0.62)'; // alkaline solution carrying fine dark particles from the foil
const SPECKS = '#3b3e43';
const GEL = '#f1f4f6'; // gelatinous aluminium hydroxide
const ALUM = '#e9f3f9'; // colourless crystals, drawn icy white so that they show up
const WASH = 'rgba(214,228,238,0.35)';

const M_AL = 26.98;
const M_ALUM = 474.4; // KAl(SO4)2.12H2O
const theoretical = (d) => (d['Mass of aluminium'] / M_AL) * M_ALUM;

const SP = {
  al: { label: 'Al', color: '#b9c0c8', r: 12 },
  k: { label: 'K^+', color: '#b58cf0', r: 11 },
  oh: { label: 'OH^-', color: '#5ad1c8', r: 10 },
  ate: { label: 'Al(OH)4^-', color: '#7fa6c9', r: 19 },
  h2: { label: 'H2', color: '#f4f6f8', r: 8 },
  h: { label: 'H^+', color: '#ff7a6b', r: 8 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  gel: { label: 'Al(OH)3', color: '#e4e9ee', r: 17 },
  al3: { label: 'Al^3+', color: '#8fb4d8', r: 11 },
};

export default defineExperiment({
  id: 'synthesis-of-alum',
  title: 'Alum from aluminium foil',
  subtitle: 'Dissolve aluminium in alkali and crystallise potassium aluminium sulfate from the solution.',
  level: 'uni',
  field: 'inorganic',
  topics: ['synthesis', 'stoichiometry'],
  minutes: 120,
  difficulty: 2,
  symbol: 'Al',
  objective: 'Convert a weighed piece of aluminium foil into crystals of potassium alum, KAl(SO₄)₂·12H₂O, by way of potassium aluminate and aluminium hydroxide, and calculate the percentage yield.',
  theory: [
    'Aluminium is a reactive metal protected by a thin, tough film of oxide. Hot potassium hydroxide dissolves the film and then the metal itself, giving the soluble aluminate ion `[Al(OH)4]^-` and hydrogen gas. Acids attack the oxide film much more slowly, which is why the synthesis starts in alkali.',
    'Aluminium hydroxide is **amphoteric**. Adding sulfuric acid to the aluminate first neutralises it to insoluble, gelatinous `Al(OH)3`. More acid then dissolves the hydroxide as `Al^3+`. The same solid dissolves in both excess alkali and excess acid.',
    'The solution now holds `K^+`, `Al^3+` and `SO4^2-` ions. On cooling they crystallise together, with twelve water molecules for each aluminium ion, as the **double salt** potassium alum, `KAl(SO4)2.12H2O`. Alum is more than twenty times as soluble in hot water as in ice-cold water, so cooling brings most of it out as colourless octahedral crystals.',
    'Every aluminium atom in the foil can end up in one formula unit of alum, so 1 mol of Al (26.98 g) gives at most 1 mol of alum (474.4 g). The potassium hydroxide and the sulfuric acid are both used in excess.',
  ],
  equations: [
    '2Al(s) + 2KOH(aq) + 6H2O(l) -> 2K[Al(OH)4](aq) + 3H2(g)',
    '2K[Al(OH)4](aq) + H2SO4(aq) -> 2Al(OH)3(s) + K2SO4(aq) + 2H2O(l)',
    '2Al(OH)3(s) + 3H2SO4(aq) -> Al2(SO4)3(aq) + 6H2O(l)',
    'K^+(aq) + Al^3+(aq) + 2SO4^2-(aq) + 12H2O(l) -> KAl(SO4)2.12H2O(s)',
  ],
  safety: [
    'Hydrogen is given off while the foil dissolves and forms explosive mixtures with air. Work in a fume cupboard with no flames or sparks nearby.',
    'Potassium hydroxide (2 M) and sulfuric acid (6 M) are corrosive and cause severe burns and eye damage. Wear goggles and gloves; flood any splash with water at once.',
    'The neutralisation is strongly exothermic: add the acid slowly with stirring, or the mixture may spit.',
    'Ethanol is highly flammable. Use the hotplate, never a Bunsen burner, and keep the wash bottle away from it.',
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'al', name: 'Aluminium foil', formula: 'Al', color: C.aluminium, form: 'solid' },
    { id: 'koh', name: 'Potassium hydroxide', formula: 'KOH', conc: '2 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'h2so4', name: 'Sulfuric acid', formula: 'H2SO4', conc: '6 M', color: C.acid, form: 'solution', hazards: ['corrosive'] },
    { id: 'wash', name: 'Ethanol–water (1:1)', formula: 'C2H5OH', conc: 'ice-cold', color: C.water, form: 'liquid', hazards: ['flammable'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['spatula', 'splint-lit'],
  scene: [
    { id: 'balance', kind: 'balance', x: 110, label: 'Balance', state: { reading: '0.00', unit: 'g' } },
    { id: 'boat', kind: 'watchGlass', on: 'balance' },
    { id: 'hotplate', kind: 'hotplate', x: 290, label: 'Hotplate' },
    { id: 'beaker', kind: 'beaker', on: 'hotplate', scale: 0.9 },
    { id: 'ice', kind: 'iceBath', x: 480, label: 'Ice bath' },
    { id: 'buchner', kind: 'buchner', x: 680, label: 'Büchner funnel' },
  ],
  micro: {
    caption: 'Aluminium metal: a regular lattice of atoms. In air the surface carries a thin film of oxide that protects the metal underneath.',
    species: { al: SP.al, k: SP.k, oh: SP.oh },
    init: {},
    lattice: [{ species: 'al', rows: 2, cols: 7 }],
  },
  steps: [
    {
      title: 'Weigh out about 1 g of aluminium foil',
      detail: 'The watch glass has been tared. Tear the foil into small pieces first: more surface means a faster reaction. Write down the exact mass.',
      action: { type: 'add', reagent: 'al', to: 'boat', amount: 'about 1 g' },
      effects: [
        { on: 'boat', set: { solid: 0.7, solidKind: 'chunks', solidColor: C.aluminium }, over: 0.7 },
        { on: 'balance', set: { reading: '1.02' }, over: 0.01, delay: 0.7 },
      ],
      observe: 'Small pieces of shiny foil. The balance reads 1.02 g.',
      record: [{ label: 'Mass of aluminium', value: 1.02, unit: 'g' }],
    },
    {
      title: 'Tip the foil into the beaker on the hotplate',
      action: { type: 'pour', from: 'boat', to: 'beaker' },
      effects: [
        { on: 'boat', set: { solid: 0 }, over: 0.5 },
        { on: 'beaker', set: { solid: 0.55, solidKind: 'chunks', solidColor: C.aluminium }, over: 0.6 },
        { on: 'balance', set: { reading: '0.00' }, over: 0.01, delay: 0.5 },
      ],
      observe: 'The pieces of foil lie in the bottom of the 250 mL beaker.',
      settle: 0.8,
    },
    {
      title: 'In the fume cupboard, add 25 mL of 2 M potassium hydroxide',
      detail: 'This is 0.050 mol of KOH, a comfortable excess over the 0.038 mol of aluminium.',
      action: { type: 'add', reagent: 'koh', to: 'beaker', amount: '25 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.3, color: C.water }, over: 1 },
        { on: 'beaker', set: { bubbles: 0.3 }, over: 1.2, delay: 1 },
      ],
      observe: 'Nothing happens for a moment. Then small bubbles begin to rise from the surface of the foil.',
      explain: 'The delay is the time the alkali takes to dissolve the oxide film: `Al2O3 + 2OH^- + 3H2O -> 2[Al(OH)4]^-`. Only then can it reach the metal.',
      microAdd: { k: 6, oh: 6 },
      safety: 'Potassium hydroxide is corrosive. Hydrogen is being produced: no flames.',
    },
    {
      title: 'Identify the gas and the precaution it needs',
      action: {
        type: 'choose',
        prompt: 'A colourless gas is bubbling off the aluminium. What is it, and what precaution does it call for?',
        options: [
          'Oxygen from the water: keep the ethanol well away',
          'Carbon dioxide: no special precaution is needed',
          'Hydrogen: fume cupboard, with no flames or sparks nearby',
          'Steam: the alkali is boiling the water',
        ],
        answer: 2,
        feedback: ['Aluminium is being oxidised, so something must be reduced. Water is reduced, and that does not give oxygen.', 'There is no carbon in the reactants.', null, 'The mixture is barely warm. The bubbles form on the metal, where the reaction takes place.'],
      },
      explain: 'Aluminium is oxidised from 0 to +3 and the hydrogen of water is reduced from +1 to 0: `2Al + 2OH^- + 6H2O -> 2[Al(OH)4]^- + 3H2`. One gram of foil gives about 1.4 dm³ of hydrogen.',
    },
    {
      title: 'Switch on the hotplate and warm gently until the fizzing stops',
      detail: 'Click the hotplate. Keep the heat low: the reaction speeds up as it warms and can froth over. It takes about 15 minutes.',
      action: { type: 'tap', item: 'hotplate' },
      effects: [
        { on: 'hotplate', set: { on: 1 }, over: 0.4 },
        { on: 'beaker', set: { bubbles: 1, foam: 0.35, foamColor: '#c9ced3', vapor: 0.2 }, over: 0.8, delay: 0.2 },
        { on: 'beaker', set: { solid: 0, color: GREY, turbidity: 0.55, turbidityColor: SPECKS }, over: 2, delay: 0.6 },
        { on: 'beaker', set: { bubbles: 0, foam: 0, vapor: 0, level: 0.28 }, over: 0.7, delay: 2.7 },
        { on: 'hotplate', set: { on: 0 }, over: 0.3, delay: 3.1 },
      ],
      observe: 'The foil fizzes vigorously and froths, then disappears. A murky dark grey liquid is left, with fine black specks floating in it.',
      equation: '2Al(s) + 2KOH(aq) + 6H2O(l) -> 2K[Al(OH)4](aq) + 3H2(g)',
      explain: 'The aluminium is now in solution as the aluminate ion. The dark specks are impurities that do not dissolve in alkali: iron, silicon and other alloying elements in the foil.',
      micro: {
        caption: 'Each aluminium atom has lost three electrons and is surrounded by four hydroxide ions as `[Al(OH)4]^-`. The electrons went to water molecules, which released hydrogen.',
        species: { ate: SP.ate, k: SP.k, oh: SP.oh, h2: SP.h2 },
        init: { ate: 5, k: 6, oh: 1, h2: 7 },
      },
    },
    {
      title: 'Filter the warm mixture through the Büchner funnel',
      detail: 'Switch on the vacuum, wet the paper, and pour the mixture down a glass rod onto the middle of the paper. Rinse the beaker with a few millilitres of water.',
      action: { type: 'pour', from: 'beaker', to: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 1 }, over: 0.2 },
        { on: 'beaker', set: { level: 0, turbidity: 0, color: C.water }, over: 0.9 },
        { on: 'buchner', set: { pour: 0.8, pourColor: GREY, flow: 1 }, over: 0.7 },
        { on: 'buchner', set: { residue: 0.3, residueColor: SPECKS }, over: 1.2, delay: 0.5 },
        { on: 'buchner', set: { pour: 0, level: 0.34, color: C.water }, over: 1.8, delay: 0.8 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.7 },
        { sfx: 'whoosh' },
      ],
      observe: 'A thin layer of black residue stays on the paper. The filtrate in the flask is clear and colourless.',
      explain: 'The product is in the filtrate, as dissolved potassium aluminate. The residue is discarded.',
    },
    {
      title: 'Pour the filtrate back into the rinsed beaker',
      detail: 'Click the Büchner flask. Release the vacuum before you switch off the pump, then rinse the flask and fit a fresh filter paper ready for the crystals.',
      action: { type: 'tap', item: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 0 }, over: 0.2 },
        { on: 'buchner', set: { level: 0, residue: 0 }, over: 1 },
        { on: 'beaker', set: { level: 0.3, color: C.water }, over: 1, delay: 0.3 },
      ],
      observe: 'The clear, colourless filtrate is back in the beaker. The funnel is clean.',
    },
    {
      title: 'Add 20 mL of 6 M sulfuric acid slowly, with stirring',
      detail: 'Add it a few millilitres at a time. The neutralisation gives out a lot of heat.',
      hints: ['The solution is strongly alkaline and holds the aluminium as `[Al(OH)4]^-`. It must be made acidic to give `Al^3+` and to supply the sulfate.'],
      action: { type: 'add', reagent: 'h2so4', to: 'beaker', amount: '20 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.5, turbidity: 1, turbidityColor: GEL, color: 'rgba(236,240,243,0.75)', stir: 0.7, vapor: 0.25, temp: 70 }, over: 1.4 },
        { on: 'beaker', set: { stir: 0, turbidity: 0.75 }, over: 1, delay: 1.6 },
      ],
      observe: 'A thick, white, gelatinous precipitate forms at once. As the rest of the acid goes in it thins out, but lumps of white solid remain. The beaker becomes hot.',
      equation: '2K[Al(OH)4](aq) + H2SO4(aq) -> 2Al(OH)3(s) + K2SO4(aq) + 2H2O(l)',
      safety: '6 M sulfuric acid is corrosive and the mixture gets hot. Add slowly; goggles and gloves.',
      micro: {
        caption: 'Hydrogen ions from the acid remove one hydroxide from each aluminate ion. The neutral `Al(OH)3` that is left is insoluble and comes out as a gel.',
        species: { ate: SP.ate, h: SP.h, k: SP.k, so4: SP.so4, gel: SP.gel },
        init: { ate: 5, h: 5, k: 5, so4: 3 },
        rules: [{ a: 'ate', b: 'h', out: ['gel'] }],
        sink: ['gel'],
      },
    },
    {
      title: 'Explain the white precipitate',
      action: {
        type: 'choose',
        prompt: 'What is the white gelatinous solid, and why does it dissolve as more acid is added?',
        options: [
          'Aluminium hydroxide: it is amphoteric, so excess acid converts it to soluble `Al^3+`',
          'Potassium sulfate: it dissolves once the mixture is diluted',
          'Aluminium metal re-forming: the acid then dissolves it with fizzing',
          'Alum: it melts in the heat of the reaction',
        ],
        answer: 0,
        feedback: [null, 'Potassium sulfate is soluble in this volume of water and is crystalline, not gelatinous.', 'Nothing here could reduce aluminium back to the metal, and there is no fizzing.', 'Alum is soluble in the hot solution and only crystallises on cooling. A gelatinous solid is typical of a metal hydroxide.'],
      },
      explain: '`Al(OH)3` reacts with alkali to give `[Al(OH)4]^-` and with acid to give `Al^3+`: `Al(OH)3 + 3H^+ -> Al^3+ + 3H2O`. Passing from one to the other, the solution must go through the point where the hydroxide precipitates.',
    },
    {
      title: 'Warm and stir on the hotplate until the solution is clear',
      detail: 'Click the hotplate. A few minutes of gentle heating is enough. Do not boil the solution down, or the crystals will come out too fast and trap impurities.',
      action: { type: 'tap', item: 'hotplate' },
      effects: [
        { on: 'hotplate', set: { on: 1, stir: 1 }, over: 0.3 },
        { on: 'beaker', set: { stir: 0.9, turbidity: 0, color: C.water, vapor: 0.3, temp: 80 }, over: 2.2, delay: 0.3 },
        { on: 'beaker', set: { stir: 0, vapor: 0.1 }, over: 0.5, delay: 2.7 },
        { on: 'hotplate', set: { on: 0, stir: 0 }, over: 0.3, delay: 2.8 },
      ],
      observe: 'The last of the white solid dissolves. The solution is clear and colourless.',
      equation: '2Al(OH)3(s) + 3H2SO4(aq) -> Al2(SO4)3(aq) + 6H2O(l)',
      micro: {
        caption: 'The hot solution holds `K^+`, `Al^3+` and `SO4^2-` ions in the ratio 1 : 1 : 2 that alum needs, plus some extra acid.',
        species: { k: SP.k, al3: SP.al3, so4: SP.so4, h: SP.h },
        init: { k: 5, al3: 5, so4: 10, h: 3 },
      },
    },
    {
      title: 'Stand the beaker in the ice bath',
      action: { type: 'place', item: 'beaker', at: 'ice', how: 'in' },
      effects: [
        { on: 'beaker', set: { label: 'Beaker' }, over: 0.01 },
        { on: 'beaker', set: { vapor: 0 }, over: 0.5 },
      ],
      observe: 'The hot beaker sits in ice and water.',
      settle: 0.5,
    },
    {
      title: 'Leave the solution to cool for 20 minutes',
      detail: 'Do not stir. If no crystals appear, scratch the inside of the beaker with a glass rod to start them off.',
      action: { type: 'wait', label: 'Cool for 20 minutes' },
      effects: [
        { on: 'beaker', set: { temp: 4, frost: 0.4 }, over: 1.5 },
        { on: 'beaker', set: { solid: 0.95, solidKind: 'crystals', solidColor: ALUM }, over: 2.4, delay: 0.5 },
      ],
      observe: 'Colourless, glassy crystals grow from the bottom of the beaker until they fill a good part of the liquid. Many have the shape of an octahedron.',
      equation: 'K^+(aq) + Al^3+(aq) + 2SO4^2-(aq) + 12H2O(l) -> KAl(SO4)2.12H2O(s)',
      explain: 'The solubility of alum falls from over 100 g per 100 g of water near boiling to about 6 g at 0 °C, so most of it crystallises. Each `Al^3+` and `K^+` ion is surrounded by six water molecules in the crystal.',
      micro: {
        caption: 'On cooling the ions pack into the alum lattice: one `K^+` and one `Al^3+` for every two `SO4^2-`, each cation carrying six water molecules (not shown).',
        species: { k: SP.k, al3: SP.al3, so4: SP.so4, h: SP.h },
        init: { k: 1, al3: 1, so4: 3, h: 3 },
        lattice: [{ species: 'so4', rows: 1, cols: 6 }, { species: 'al3', rows: 1, cols: 3 }, { species: 'k', rows: 1, cols: 3 }],
        speed: 0.7,
      },
    },
    {
      title: 'Switch on the vacuum, swirl the cold mixture and pour it into the Büchner funnel',
      detail: 'Use a little of the filtrate to rinse the last crystals out of the beaker. Water would dissolve them.',
      action: { type: 'pour', from: 'beaker', to: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 1 }, over: 0.2 },
        { on: 'beaker', set: { level: 0, solid: 0, frost: 0 }, over: 0.9 },
        { on: 'buchner', set: { pour: 0.9, pourColor: WASH, flow: 1 }, over: 0.7 },
        { on: 'buchner', set: { residue: 0.95, residueColor: ALUM }, over: 1.4, delay: 0.5 },
        { on: 'buchner', set: { pour: 0, level: 0.36, color: C.water }, over: 1.8, delay: 0.8 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.7 },
        { sfx: 'whoosh' },
      ],
      observe: 'The liquid is pulled through and a thick cake of white, sparkling crystals is left on the paper.',
    },
    {
      title: 'Wash the crystals with two 10 mL portions of ice-cold ethanol–water',
      detail: 'Release the vacuum, cover the crystals with the wash liquid, then suck dry. After the second wash, draw air through for 10 minutes.',
      hints: ['The wash must carry away the acidic mother liquor without dissolving much of the product.'],
      action: { type: 'add', reagent: 'wash', to: 'buchner', amount: '2 × 10 mL' },
      effects: [
        { on: 'buchner', set: { pour: 0.5, pourColor: WASH, flow: 1 }, over: 0.6 },
        { on: 'buchner', set: { pour: 0, level: 0.46 }, over: 1.4, delay: 0.7 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.1 },
        { on: 'buchner', set: { on: 0 }, over: 0.3, delay: 2.6 },
      ],
      observe: 'The washings run through. The crystals turn from wet and glassy to a dry, free-running white solid.',
      explain: 'Alum is much less soluble in aqueous ethanol than in water, and ethanol evaporates quickly, so the crystals dry in the air stream.',
      wrong: [
        { if: 'add:water>buchner', say: 'Alum is fairly soluble in water, so a water wash would carry product through the filter. Use the cold ethanol–water mixture.' },
      ],
    },
    {
      title: 'Scrape the dry crystals onto the tared watch glass and weigh them',
      action: { type: 'use', tool: 'spatula', on: 'buchner' },
      effects: [
        { on: 'buchner', set: { residue: 0 }, over: 0.8 },
        { on: 'boat', set: { solid: 1, solidKind: 'crystals', solidColor: ALUM }, over: 0.8, delay: 0.5 },
        { on: 'balance', set: { reading: '12.74' }, over: 0.01, delay: 1.3 },
      ],
      observe: 'Colourless crystals of potassium alum. The balance reads 12.74 g.',
      record: [{ label: 'Mass of alum', value: 12.74, unit: 'g' }],
    },
    {
      title: 'Calculate the theoretical yield',
      action: {
        type: 'input',
        prompt: 'You started with 1.02 g of aluminium (A = 26.98). What mass of `KAl(SO4)2.12H2O` (M = 474.4 g mol⁻¹) could be formed?',
        answer: theoretical,
        tolerance: 0.02,
        unit: 'g',
        solution: 'Moles of Al = 1.02 ÷ 26.98 = 0.0378 mol. Each mole of Al gives one mole of alum, so the theoretical yield = 0.0378 × 474.4 = 17.9 g. One gram of foil can make nearly eighteen grams of crystals because most of the mass of alum is sulfate and water.',
      },
    },
    {
      title: 'Calculate the percentage yield',
      action: {
        type: 'input',
        prompt: 'You obtained 12.74 g of alum. What is the percentage yield?',
        answer: (d) => (d['Mass of alum'] / theoretical(d)) * 100,
        tolerance: 0.02,
        unit: '%',
        solution: 'Percentage yield = 12.74 ÷ 17.9 × 100 = 71 %.',
      },
    },
    {
      title: 'Account for the missing product',
      action: {
        type: 'choose',
        prompt: 'About 29 % of the possible alum was not collected. Where did most of it go?',
        options: [
          'It left as hydrogen gas in the first step',
          'It stayed on the first filter paper as the black residue',
          'It was destroyed by the excess sulfuric acid',
          'It stayed dissolved in the cold filtrate and washings',
        ],
        answer: 3,
        feedback: ['Hydrogen carries away no aluminium.', 'The residue weighed only a few milligrams and was mostly not aluminium.', 'Alum is stable in dilute sulfuric acid. The excess acid in fact stops `Al(OH)3` from forming again.', null],
      },
      explain: 'Even at 0 °C about 6 g of alum dissolves in 100 g of water, so the 40 mL or so of mother liquor keeps back two to three grams. Small amounts are also lost on the glassware and in the wash. Leaving the filtrate to evaporate slowly would give a second crop.',
    },
  ],
  wrong: [
    { if: 'use:splint-lit>*', say: 'No flames here. The beaker is giving off hydrogen, and ethanol is on the bench. The fume cupboard carries the gas away safely.' },
    { if: 'add:h2so4>*', say: 'The acid goes into the clear filtrate in the beaker, after the foil has dissolved and the residue has been filtered off.' },
    { if: 'add:koh>*', say: 'Potassium hydroxide is added once, to the foil in the beaker.' },
    { if: 'drag:beaker>ice', say: 'Cool the solution only when it is acidic, hot and perfectly clear. Otherwise impurities or aluminium hydroxide end up in the crystals.' },
    { if: 'add:water>*', say: 'Extra water keeps more alum in solution and lowers the yield. Use only the amounts in the procedure.' },
  ],
  summary: [
    'Aluminium dissolves in hot potassium hydroxide to give the aluminate ion `[Al(OH)4]^-` and hydrogen: fume cupboard, no flames.',
    'Aluminium hydroxide is amphoteric: acid precipitates it from the aluminate, and more acid dissolves it as `Al^3+`.',
    'Alum, `KAl(SO4)2.12H2O`, is a double salt that crystallises on cooling because its solubility falls steeply with temperature.',
    '1 mol of Al gives 1 mol of alum: 1.02 g of foil could give 17.9 g, and 12.74 g is a yield of 71 %.',
    'Most of the loss is product left dissolved in the mother liquor; wash crystals with a cold solvent in which they are poorly soluble.',
  ],
  cover: 12,
});
