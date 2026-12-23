// @ts-check
import { defineExperiment, C, indicatorColor } from '../../src/define.js';

const ui = (pH) => indicatorColor('universal', pH);

const H = { label: 'H^+', color: '#ff6b5e', r: 9 };
const OH = { label: 'OH^-', color: '#5aa9ff', r: 11 };
const W = { label: 'H2O', color: '#dfefff', r: 8 };

/**
 * Particle view of one household liquid: how many H+ and OH- ions it has.
 * @param {string} caption
 * @param {number} h
 * @param {number} oh
 * @param {Record<string, import('../../src/types').SpeciesDef>} others
 * @param {Record<string, number>} counts
 * @returns {import('../../src/types').MicroDef}
 */
function liquid(caption, h, oh, others = {}, counts = {}) {
  return {
    caption,
    species: { h: H, oh: OH, w: W, ...others },
    init: { h, oh, w: 6, ...counts },
  };
}

/** Add indicator to one tube, match the colour to the chart, record the pH. */
function test(tube, name, pH, colourName, view, extra = {}) {
  return {
    title: `Add 3 drops of universal indicator to the ${name}`,
    action: /** @type {const} */ ({ type: 'add', reagent: 'ui', to: tube, amount: '3 drops' }),
    effects: [
      { on: tube, set: { stir: 0.6 }, over: 0.3 },
      { on: tube, set: { color: ui(pH) }, over: 1.1, delay: 0.2 },
      { on: tube, set: { stir: 0 }, over: 0.6, delay: 1 },
    ],
    observe: `The ${name} turns **${colourName}**. Against the colour chart that is about pH ${pH}.`,
    record: [{ label: `pH of ${name}`, value: pH }],
    micro: view,
    ...extra,
  };
}

export default defineExperiment({
  id: 'indicators-and-ph',
  title: 'Indicators and the pH scale',
  subtitle: 'Find the pH of household liquids with universal indicator, then neutralise vinegar drop by drop.',
  level: 'hs',
  field: 'general',
  topics: ['acids-bases'],
  minutes: 40,
  difficulty: 1,
  symbol: 'pH',
  objective: 'Use universal indicator to measure the pH of five household liquids and place them on the pH scale, then neutralise diluted vinegar with sodium hydroxide solution and follow the indicator colour through to green.',
  theory: [
    'The **pH scale** runs from about 0 to 14. Acids have a pH below 7, neutral solutions are pH 7 and alkalis are above 7. Acids release `H^+` ions in water; alkalis release `OH^-` ions.',
    '**Universal indicator** is a mixture of dyes that gives a different colour at each pH: red and orange for acids, yellow for very weak acids, green for neutral, blue for weak alkalis and purple for strong alkalis.',
    'The scale is **logarithmic**: each step of one pH unit is a tenfold change in the concentration of `H^+` ions. A liquid of pH 2 has ten times more `H^+` in each drop than one of pH 3.',
    'In **neutralisation**, `H^+` ions from the acid and `OH^-` ions from the alkali join to make water, leaving a salt in solution. Because of the tenfold steps, the pH climbs slowly while most of the acid is being used up, then changes very quickly when almost none is left.',
  ],
  equations: [
    'H^+(aq) + OH^-(aq) -> H2O(l)',
    'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
  ],
  safety: [
    'Household ammonia and sodium hydroxide solution are irritants and are harmful to eyes: wear eye protection throughout.',
    'Never mix household cleaners. Bleach with ammonia, or bleach with acid, gives off toxic gases.',
    'Universal indicator solution is flammable (it is made up in ethanol) and stains: keep it away from flames.',
    'Do not taste anything in the laboratory, even food items.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'ui', name: 'Universal indicator', color: 'rgba(60,140,80,0.7)', form: 'drops', hazards: ['flammable'] },
    { id: 'vin', name: 'Diluted white vinegar', formula: 'CH3COOH', conc: '0.10 M', color: C.acid, form: 'solution' },
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.10 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'phph', name: 'Phenolphthalein', color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['health'] },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 190, props: { slots: 5 } },
    { id: 'tLemon', kind: 'testTube', on: 'rack', label: 'Lemon juice', state: { level: 0.5, color: 'rgba(238,228,150,0.42)' } },
    { id: 'tVinegar', kind: 'testTube', on: 'rack', label: 'Vinegar', props: { labelRow: 1 }, state: { level: 0.5, color: C.water } },
    { id: 'tWater', kind: 'testTube', on: 'rack', label: 'Water', props: { labelRow: 2 }, state: { level: 0.5, color: C.water } },
    { id: 'tSoda', kind: 'testTube', on: 'rack', label: 'Baking soda', state: { level: 0.5, color: C.water } },
    { id: 'tAmmonia', kind: 'testTube', on: 'rack', label: 'Ammonia', props: { labelRow: 1 }, state: { level: 0.5, color: C.water } },
    { id: 'burette', kind: 'burette', x: 660, label: 'Burette' },
    { id: 'flask', kind: 'flask', x: 660, label: 'Conical flask' },
    { id: 'meter', kind: 'meter', x: 440, label: 'pH meter', props: { title: 'pH', probe: 'flask' }, state: { reading: '', unit: '' } },
  ],
  micro: {
    caption: 'Lemon juice contains citric acid. Some of its molecules release `H^+` ions into the water.',
    species: { h: H, oh: OH, w: W, a: { label: 'A^-', color: '#e8d27a', r: 12 } },
    init: { h: 9, a: 9, w: 6 },
  },
  steps: [
    test('tLemon', 'lemon juice', 2, 'red', liquid('Lemon juice, pH 2: plenty of `H^+` ions (shown with the citrate ions, `A^-`, they came from).', 9, 0, { a: { label: 'A^-', color: '#e8d27a', r: 12 } }, { a: 9 }), {
      detail: 'A few drops are enough. Swirl, then compare the colour with the chart supplied with the indicator.',
      explain: 'Red means strongly acidic. The acid in lemon juice is citric acid.',
    }),
    test('tVinegar', 'vinegar', 3, 'orange-red', liquid('Vinegar, pH 3: ethanoic acid is a weak acid, so only a few of its molecules have split up to give `H^+`.', 3, 0, { ha: { label: 'CH3COOH', color: '#c9b98a', r: 15 }, a: { label: 'CH3COO^-', color: '#e8d27a', r: 14 } }, { ha: 7, a: 3 }), {
      explain: 'Vinegar is a dilute solution of ethanoic acid. It is acidic, but a little less so than lemon juice.',
    }),
    test('tWater', 'water', 7, 'green', liquid('Pure water, pH 7: a very few water molecules split into `H^+` and `OH^-`, always in equal numbers.', 1, 1, {}, { w: 16 }), {
      explain: 'Green is neutral: the tiny numbers of `H^+` and `OH^-` ions are equal.',
    }),
    test('tSoda', 'baking soda solution', 8, 'blue-green', liquid('Baking soda solution, pH 8: hydrogencarbonate ions take a few `H^+` from water, leaving a small excess of `OH^-`.', 0, 2, { na: { label: 'Na^+', color: '#b9a6e8', r: 9 }, b: { label: 'HCO3^-', color: '#9fd8d0', r: 14 } }, { na: 7, b: 7 }), {
      explain: 'Baking soda is sodium hydrogencarbonate, `NaHCO3`. Its solution is only just alkaline.',
    }),
    {
      title: 'Predict the colour for household ammonia',
      action: {
        type: 'choose',
        prompt: 'Household ammonia is a cleaning liquid that is a much stronger alkali than baking soda. What colour will the indicator turn?',
        options: ['Red', 'Yellow', 'Green', 'Dark blue to purple'],
        answer: 3,
        feedback: [
          'Red is the colour for a strong acid.',
          'Yellow is the colour for a very weak acid, around pH 6.',
          'Green is neutral.',
          null,
        ],
      },
      explain: 'The further above pH 7, the more the colour moves from blue-green through blue towards purple.',
    },
    test('tAmmonia', 'household ammonia', 11, 'dark blue-purple', liquid('Household ammonia, pH 11: ammonia molecules take `H^+` from water, leaving plenty of `OH^-` ions.', 0, 6, { n: { label: 'NH3', color: '#b8f0c8', r: 11 }, nh4: { label: 'NH4^+', color: '#ffb86b', r: 12 } }, { n: 8, nh4: 6 }), {
      explain: 'Ammonia solution is clearly alkaline. Bleach is more alkaline still, but it cannot be tested this way because it destroys the indicator dyes.',
      safety: 'Household ammonia irritates the eyes and nose. Do not sniff it.',
    }),
    {
      title: 'Compare lemon juice with vinegar',
      action: {
        type: 'input',
        prompt: 'Each pH unit is a tenfold change in `H^+` concentration. Using your two pH values, how many times greater is the `H^+` concentration in the lemon juice than in the vinegar?',
        answer: (d) => 10 ** (d['pH of vinegar'] - d['pH of lemon juice']),
        tolerance: 0.01,
        unit: 'times',
        solution: 'The pH values are 2 and 3, a difference of 1 unit. One unit is a factor of 10, so lemon juice has 10 times the H⁺ concentration of the vinegar. (A difference of 2 units would be 10 × 10 = 100 times.)',
      },
      explain: 'A small difference in pH is a big difference in acidity.',
    },
    {
      title: 'Choose a remedy',
      action: {
        type: 'choose',
        prompt: 'A bee sting is acidic. Which of the five liquids would be the most sensible to dab on it to neutralise the acid?',
        options: ['Lemon juice', 'Baking soda solution', 'Vinegar', 'Water'],
        answer: 1,
        feedback: [
          'Lemon juice is an acid itself, so it would add to the problem.',
          null,
          'Vinegar is an acid. It is the traditional remedy for wasp stings, which are alkaline.',
          'Water is neutral: it dilutes the acid but does not neutralise it.',
        ],
      },
      explain: 'An acid is neutralised by an alkali. Baking soda is a weak alkali that is safe on skin; household ammonia would be too harsh.',
    },
    {
      title: 'Measure 20.0 mL of diluted white vinegar into the conical flask',
      detail: 'The vinegar has been diluted with water to about one eighth of its usual strength. A pH probe dips into the flask so that you can follow the pH as a number while you watch the colour.',
      action: { type: 'add', reagent: 'vin', to: 'flask', amount: '20.0 mL', mode: 'pipette' },
      effects: [
        { on: 'flask', set: { level: 0.26, color: C.acid }, over: 1.2 },
        { on: 'meter', set: { reading: '2.88' }, over: 0.4, delay: 0.9 },
      ],
      observe: 'A colourless solution. The pH meter reads 2.88.',
      micro: {
        caption: 'Diluted vinegar: mostly whole ethanoic acid molecules, with a few split into `H^+` and ethanoate ions. Alkali will bring `OH^-` ions.',
        species: {
          ha: { label: 'CH3COOH', color: '#c9b98a', r: 15 },
          a: { label: 'CH3COO^-', color: '#e8d27a', r: 14 },
          h: H,
          oh: OH,
          na: { label: 'Na^+', color: '#b9a6e8', r: 10 },
          w: W,
        },
        init: { ha: 8, h: 1, a: 1 },
        rules: [
          { a: 'ha', b: 'oh', out: ['a', 'w'] },
          { a: 'h', b: 'oh', out: ['w'] },
        ],
      },
    },
    {
      title: 'Add 5 drops of universal indicator to the flask',
      action: { type: 'add', reagent: 'ui', to: 'flask', amount: '5 drops' },
      effects: [
        { on: 'flask', set: { stir: 0.6 }, over: 0.3 },
        { on: 'flask', set: { color: ui(2.88) }, over: 1, delay: 0.2 },
        { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 1 },
      ],
      observe: 'The diluted vinegar turns **orange-red**: about pH 3, as in the test tube.',
      wrong: [{ if: 'add:phph>flask', say: 'Phenolphthalein has only one colour change, near pH 9. To watch the pH pass through every stage you need universal indicator.' }],
    },
    {
      title: 'Fill the burette with sodium hydroxide solution',
      detail: 'Fill it below eye level, through a funnel, and take the funnel out afterwards.',
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: 'The burette is filled to the 0.00 mL mark with colourless sodium hydroxide.',
      wrong: [{ if: 'add:naoh>flask', say: 'Poured straight in, the alkali would shoot past neutral. Put it in the burette so that you can add it a little at a time.' }],
    },
    {
      title: 'Predict the colour at the neutral point',
      action: {
        type: 'choose',
        prompt: 'You will add alkali until the solution in the flask is neutral. What colour will the indicator be at that moment?',
        options: ['Red', 'Purple', 'Green', 'Colourless'],
        answer: 2,
        feedback: [
          'Red means the solution is strongly acidic.',
          'Purple means too much alkali has been added.',
          null,
          'Universal indicator is coloured at every pH.',
        ],
      },
      explain: 'A neutral solution is pH 7, and universal indicator is green at pH 7.',
    },
    {
      title: 'Add the alkali a little at a time until the indicator is green',
      detail: 'Run the alkali in and swirl. The colour creeps from orange-red through orange to yellow as the acid is used up. Once it is yellow, go **one drop at a time**: green arrives within a few drops, and one drop too many turns it blue.',
      hints: ['Watch the pH meter as well as the colour. Slow right down once the pH passes 6.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'ph', analyte: { pKas: [4.76], conc: 0.1, volume: 20 }, titrant: { type: 'strong-base', conc: 0.1 } },
        indicator: { name: 'universal' },
        meter: 'meter',
        until: { fraction: 0.995, label: 'green' },
        tolerance: 0.1,
        graph: { title: 'pH as alkali is added', yLabel: 'pH', yRange: [0, 14] },
        recordAs: 'Volume of alkali to reach green',
      },
      observe: 'Orange-red, orange, yellow, then **green** at pH 7 after about 19.9 mL of alkali.',
      equation: 'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
      explain: 'The `OH^-` ions have removed almost all the acid, and the solution is neutral. The colour moved slowly at first and fast at the end because each pH unit is a tenfold change in `H^+`.',
      microAdd: { oh: 8, na: 8 },
    },
    {
      title: 'Run in more alkali, up to the 21.0 mL mark',
      detail: 'See what happens when you go past the neutral point.',
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'ph', analyte: { pKas: [4.76], conc: 0.1, volume: 20 }, titrant: { type: 'strong-base', conc: 0.1 } },
        indicator: { name: 'universal' },
        meter: 'meter',
        continued: true,
        until: { volume: 21 },
        graph: { title: 'pH as alkali is added', yLabel: 'pH', yRange: [0, 14] },
      },
      observe: 'The green turns blue within a drop or two and then **purple**. The pH meter climbs past 11.',
      explain: 'There is no acid left for the extra `OH^-` ions to react with, so the solution is now alkaline.',
      microAdd: { oh: 3, na: 3 },
    },
    {
      title: 'Name the products of neutralisation',
      action: {
        type: 'choose',
        prompt: 'Ethanoic acid, the acid in vinegar, was neutralised by sodium hydroxide. What did the flask contain at the green point (apart from the indicator)?',
        options: [
          'A solution of a salt, sodium ethanoate, in water',
          'A mixture of acid and alkali that have not reacted',
          'Pure water only',
          'Sodium metal and vinegar',
        ],
        answer: 0,
        feedback: [
          null,
          'They do react: `OH^-` ions take `H^+` from the acid as soon as they meet.',
          'The `Na^+` ions and the ethanoate ions are still there in solution.',
          'Neutralisation does not release the elements.',
        ],
      },
      explain: 'Acid + alkali → salt + water. Here the salt is sodium ethanoate.',
    },
  ],
  wrong: [
    { if: 'add:phph>*', say: 'Phenolphthalein only shows whether a solution is above or below about pH 9. Universal indicator gives a colour for every pH.' },
    { if: 'add:vin>*', say: 'The diluted vinegar is measured into the conical flask, and only once the household liquids have been tested.' },
    { if: 'add:naoh>*', say: 'The sodium hydroxide goes into the burette for the neutralisation.' },
    { if: 'add:ui>burette', say: 'The indicator goes in with the liquid being tested, not in the burette.' },
  ],
  summary: [
    'pH below 7 is acidic, 7 is neutral, above 7 is alkaline. Universal indicator runs red, orange, yellow, green, blue, purple across the scale.',
    'Lemon juice and vinegar are acids; baking soda is a weak alkali; household ammonia is a stronger alkali.',
    'Each pH unit is a tenfold change in `H^+` concentration.',
    'Neutralisation: `H^+ + OH^- -> H2O`. Acid + alkali → salt + water.',
    'Near the neutral point the pH changes very quickly, so the alkali must be added drop by drop.',
  ],
  cover: 12,
});
