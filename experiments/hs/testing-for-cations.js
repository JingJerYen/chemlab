// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const CU_SOLN = 'rgba(70,150,230,0.62)';
const FE3_SOLN = 'rgba(226,170,52,0.74)';
const CU_PALER = 'rgba(140,190,236,0.36)';
const FE2_PALER = 'rgba(192,222,186,0.30)';
const FE3_PALER = 'rgba(232,204,124,0.38)';
const WHITE_PPT = '#f2f2ee';
const FE_OH2_AIR = '#7a6a3e';

const OH = { label: 'OH^-', color: '#5aa9ff', r: 10 };
const NA = { label: 'Na^+', color: '#b9a6e8', r: 9 };

/**
 * Particle view for a 2+ ion meeting hydroxide ions.
 * @returns {import('../../src/types').MicroDef}
 */
function twoPlus(ion, ionColor, ppt, pptColor, caption) {
  return {
    caption,
    species: {
      m: { label: ion, color: ionColor, r: 11 },
      oh: OH,
      na: NA,
      p: { label: ppt, color: pptColor, r: 15 },
    },
    init: { m: 6, oh: 12, na: 12 },
    rules: [{ a: 'm', b: 'oh', also: 'oh', out: ['p'] }],
    sink: ['p'],
  };
}

/**
 * Particle view for a 3+ ion: hydroxide ions are picked up one, then two more.
 * @returns {import('../../src/types').MicroDef}
 */
function threePlus(ion, half, ionColor, ppt, pptColor, caption) {
  return {
    caption,
    species: {
      m: { label: ion, color: ionColor, r: 11 },
      mh: { label: half, color: ionColor, r: 13 },
      oh: OH,
      na: NA,
      p: { label: ppt, color: pptColor, r: 15 },
    },
    init: { m: 5, oh: 15, na: 15 },
    rules: [
      { a: 'm', b: 'oh', out: ['mh'] },
      { a: 'mh', b: 'oh', also: 'oh', out: ['p'] },
    ],
    sink: ['p'],
  };
}

/** A few drops of sodium hydroxide: cloudiness first, then the precipitate settles. */
function drops(tube, pptColor, amount = 0.9, cloud = 0.6) {
  return [
    { on: tube, set: { level: 0.56, turbidity: 0.95, turbidityColor: pptColor }, over: 0.8 },
    { on: tube, set: { turbidity: cloud, ppt: amount, pptColor }, over: 2.2, delay: 1 },
  ];
}

export default defineExperiment({
  id: 'testing-for-cations',
  title: 'Testing for metal ions with sodium hydroxide',
  subtitle: 'Identify five metal ions from the colour of their hydroxide precipitates, then name an unknown.',
  level: 'hs',
  field: 'analytical',
  topics: ['qualitative-analysis', 'precipitation'],
  minutes: 35,
  difficulty: 2,
  symbol: 'OH',
  objective: 'Add sodium hydroxide solution, first dropwise and then in excess, to solutions containing `Cu^2+`, `Fe^2+`, `Fe^3+`, `Al^3+` and `Ca^2+` ions, record the precipitates, and use the results to identify the metal ion in an unknown solution.',
  theory: [
    'Most metal hydroxides are insoluble in water. When sodium hydroxide solution is added to a solution of a metal salt, the metal ions and hydroxide ions join to form a solid **precipitate**, for example `Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)`.',
    'Transition-metal hydroxides are coloured, so the colour of the precipitate identifies the ion: blue for copper(II), green for iron(II), rust-brown for iron(III).',
    'Aluminium and calcium both give white precipitates. They are told apart by adding **excess** sodium hydroxide: aluminium hydroxide is amphoteric and dissolves again to give a colourless solution, but calcium hydroxide does not.',
  ],
  equations: [
    'Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)',
    'Fe^2+(aq) + 2OH^-(aq) -> Fe(OH)2(s)',
    'Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)',
    'Al^3+(aq) + 3OH^-(aq) -> Al(OH)3(s)',
    'Al(OH)3(s) + OH^-(aq) -> [Al(OH)4]^-(aq)',
    'Ca^2+(aq) + 2OH^-(aq) -> Ca(OH)2(s)',
  ],
  safety: [
    'Sodium hydroxide solution is an irritant and is especially dangerous to eyes: wear eye protection all the time, even when you are only watching.',
    'Copper and iron salt solutions are harmful if swallowed and irritate skin. Rinse splashes off with water.',
    'Add the alkali a drop at a time and do not fill a test tube more than three-quarters full.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.4 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'nh3', name: 'Ammonia solution', formula: 'NH3', conc: '0.4 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 500, props: { slots: 6 } },
    { id: 'tCu', kind: 'testTube', on: 'rack', label: 'copper(II) tube', state: { label: 'Cu²⁺', level: 0.5, color: CU_SOLN } },
    { id: 'tFe2', kind: 'testTube', on: 'rack', label: 'iron(II) tube', state: { label: 'Fe²⁺', level: 0.5, color: C.fe2 } },
    { id: 'tFe3', kind: 'testTube', on: 'rack', label: 'iron(III) tube', state: { label: 'Fe³⁺', level: 0.5, color: FE3_SOLN } },
    { id: 'tAl', kind: 'testTube', on: 'rack', label: 'aluminium tube', state: { label: 'Al³⁺', level: 0.5, color: C.water } },
    { id: 'tCa', kind: 'testTube', on: 'rack', label: 'calcium tube', state: { label: 'Ca²⁺', level: 0.5, color: C.water } },
    { id: 'tX', kind: 'testTube', on: 'rack', label: 'tube of unknown X', state: { label: 'X', level: 0.5, color: C.water } },
  ],
  micro: {
    caption: 'Copper(II) sulfate solution: `Cu^2+` ions with `SO4^2-` spectator ions.',
    species: {
      m: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
      so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
      oh: OH,
      na: NA,
      p: { label: 'Cu(OH)2', color: C.cuOH2, r: 15 },
    },
    init: { m: 6, so4: 6 },
    rules: [{ a: 'm', b: 'oh', also: 'oh', out: ['p'] }],
    sink: ['p'],
  },
  steps: [
    {
      title: 'Add a few drops of sodium hydroxide to the copper(II) tube',
      detail: 'Add the alkali **dropwise** and watch where the drops land. Too much at once can hide a precipitate that dissolves in excess.',
      action: { type: 'add', reagent: 'naoh', to: 'tCu', amount: 'a few drops' },
      effects: [...drops('tCu', C.cuOH2), { on: 'tCu', set: { color: CU_PALER }, over: 2, delay: 0.6 }],
      observe: 'A **pale blue** jelly-like precipitate forms where the drops land and slowly sinks. The solution around it becomes paler.',
      equation: 'Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)',
      explain: 'Copper(II) hydroxide is insoluble, so `Cu^2+` ions leave the solution as the solid forms. Each `Cu^2+` ion needs two `OH^-` ions; `Na^+` and `SO4^2-` stay in solution as spectators.',
      microAdd: { oh: 12, na: 12 },
    },
    {
      title: 'Add a few drops of sodium hydroxide to the iron(II) tube',
      action: { type: 'add', reagent: 'naoh', to: 'tFe2', amount: 'a few drops' },
      effects: [...drops('tFe2', C.feOH2), { on: 'tFe2', set: { color: FE2_PALER }, over: 2, delay: 0.6 }],
      observe: 'A **green** precipitate forms.',
      equation: 'Fe^2+(aq) + 2OH^-(aq) -> Fe(OH)2(s)',
      explain: 'Iron(II) hydroxide is often described as dirty green.',
      micro: twoPlus('Fe^2+', '#8fcf8a', 'Fe(OH)2', C.feOH2, 'Each `Fe^2+` ion joins two `OH^-` ions to make solid iron(II) hydroxide.'),
    },
    {
      title: 'Predict the result for iron(III)',
      action: {
        type: 'choose',
        prompt: 'The third tube contains `Fe^3+` ions. Think of the colour of rust, which is a hydrated iron(III) compound. What precipitate do you expect?',
        options: ['Green, the same as iron(II)', 'White', 'Rust-brown', 'Pale blue'],
        answer: 2,
        feedback: [
          'The two iron ions give different colours. That is how this test tells them apart.',
          'White precipitates come from ions with no colour of their own, such as aluminium and calcium.',
          null,
          'Pale blue was the copper(II) result.',
        ],
      },
      explain: 'Iron(III) hydroxide is rust-brown (also called red-brown or foxy brown).',
    },
    {
      title: 'Add a few drops of sodium hydroxide to the iron(III) tube',
      action: { type: 'add', reagent: 'naoh', to: 'tFe3', amount: 'a few drops' },
      effects: [...drops('tFe3', C.feOH3), { on: 'tFe3', set: { color: FE3_PALER }, over: 2, delay: 0.6 }],
      observe: 'A **rust-brown** precipitate forms.',
      equation: 'Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)',
      explain: 'An `Fe^3+` ion carries three positive charges, so it needs three `OH^-` ions.',
      micro: threePlus('Fe^3+', 'FeOH^2+', '#e0a030', 'Fe(OH)3', C.feOH3, 'An `Fe^3+` ion collects three `OH^-` ions, one after another, and ends up as solid iron(III) hydroxide.'),
    },
    {
      title: 'Add a few drops of sodium hydroxide to the aluminium tube',
      action: { type: 'add', reagent: 'naoh', to: 'tAl', amount: 'a few drops' },
      effects: drops('tAl', WHITE_PPT, 0.8, 0.55),
      observe: 'A **white** precipitate forms.',
      equation: 'Al^3+(aq) + 3OH^-(aq) -> Al(OH)3(s)',
      micro: threePlus('Al^3+', 'AlOH^2+', '#cfd8e2', 'Al(OH)3', WHITE_PPT, 'An `Al^3+` ion collects three `OH^-` ions to make solid aluminium hydroxide.'),
    },
    {
      title: 'Add a few drops of sodium hydroxide to the calcium tube',
      action: { type: 'add', reagent: 'naoh', to: 'tCa', amount: 'a few drops' },
      effects: drops('tCa', WHITE_PPT, 0.6, 0.45),
      observe: 'A **white** precipitate forms. It looks just like the one in the aluminium tube.',
      equation: 'Ca^2+(aq) + 2OH^-(aq) -> Ca(OH)2(s)',
      explain: 'Calcium hydroxide is only slightly soluble, so it precipitates from a fairly concentrated solution.',
      micro: twoPlus('Ca^2+', '#e8dcae', 'Ca(OH)2', WHITE_PPT, 'Each `Ca^2+` ion joins two `OH^-` ions to make solid calcium hydroxide.'),
    },
    {
      title: 'Decide how to tell aluminium from calcium',
      action: {
        type: 'choose',
        prompt: 'Aluminium and calcium ions both gave a white precipitate. What should you do next to tell them apart?',
        options: [
          'Warm both tubes in a water bath',
          'Add sodium hydroxide until it is in excess',
          'Add water to both tubes',
          'Shake both tubes and compare the shades of white',
        ],
        answer: 1,
        feedback: [
          'Warming does not separate these two.',
          null,
          'Neither hydroxide dissolves in a little more water.',
          'Both are plain white. You need a chemical difference.',
        ],
      },
      explain: 'One of the two hydroxides reacts with more alkali and the other does not.',
    },
    {
      title: 'Add excess sodium hydroxide to the aluminium tube',
      detail: 'Keep adding the alkali, shaking gently, until the tube is about three-quarters full.',
      action: { type: 'add', reagent: 'naoh', to: 'tAl', amount: 'excess', mode: 'pour' },
      effects: [
        { on: 'tAl', set: { level: 0.86, stir: 0.7, turbidity: 0.5 }, over: 0.9 },
        { on: 'tAl', set: { ppt: 0, turbidity: 0, stir: 0 }, over: 2, delay: 0.9 },
      ],
      observe: 'The white precipitate **dissolves**, leaving a colourless solution.',
      equation: 'Al(OH)3(s) + OH^-(aq) -> [Al(OH)4]^-(aq)',
      explain: 'Aluminium hydroxide is **amphoteric**: it reacts with acids and with alkalis. With extra `OH^-` it forms the soluble aluminate ion.',
      micro: {
        caption: 'Extra `OH^-` ions attack the solid: each `Al(OH)3` unit takes one more `OH^-` and floats away as a soluble `[Al(OH)4]^-` ion.',
        species: {
          p: { label: 'Al(OH)3', color: WHITE_PPT, r: 15 },
          oh: OH,
          na: NA,
          c: { label: '[Al(OH)4]^-', color: '#9fd8d0', r: 16 },
        },
        init: { oh: 10, na: 12 },
        lattice: [{ species: 'p', rows: 1, cols: 5 }],
        rules: [{ a: 'p', b: 'oh', out: ['c'] }],
      },
    },
    {
      title: 'Add excess sodium hydroxide to the calcium tube',
      action: { type: 'add', reagent: 'naoh', to: 'tCa', amount: 'excess', mode: 'pour' },
      effects: [
        { on: 'tCa', set: { level: 0.86, stir: 0.7, turbidity: 0.6, turbidityColor: WHITE_PPT }, over: 0.9 },
        { on: 'tCa', set: { ppt: 0.7, turbidity: 0.4, stir: 0 }, over: 2, delay: 0.9 },
      ],
      observe: 'The white precipitate **remains**, however much alkali is added.',
      explain: 'Calcium hydroxide is a base only. It does not react with more alkali, so it stays as a solid.',
      micro: {
        caption: 'Extra `OH^-` ions simply bounce off the calcium hydroxide. It does not dissolve.',
        species: {
          p: { label: 'Ca(OH)2', color: WHITE_PPT, r: 15 },
          oh: OH,
          na: NA,
        },
        init: { oh: 10, na: 12 },
        lattice: [{ species: 'p', rows: 1, cols: 5 }],
      },
    },
    {
      title: 'Leave the rack for five minutes and look at the iron(II) tube again',
      action: { type: 'wait', label: 'Wait 5 minutes' },
      effects: [
        { on: 'tFe2', set: { pptColor: FE_OH2_AIR, turbidityColor: FE_OH2_AIR, turbidity: 0.45, ppt: 1 }, over: 2.6 },
        { on: 'tCu', set: { turbidity: 0.4, ppt: 1 }, over: 2 },
        { on: 'tFe3', set: { turbidity: 0.4, ppt: 1 }, over: 2 },
      ],
      observe: 'The green iron(II) precipitate is turning **brown**, starting at the surface. The blue and rust-brown precipitates have not changed.',
      equation: '4Fe(OH)2(s) + O2(g) + 2H2O(l) -> 4Fe(OH)3(s)',
      explain: 'Oxygen from the air oxidises iron(II) hydroxide to iron(III) hydroxide. Record the colour of a precipitate when it first forms.',
    },
    {
      title: 'Add a few drops of sodium hydroxide to unknown X',
      action: { type: 'add', reagent: 'naoh', to: 'tX', amount: 'a few drops' },
      effects: drops('tX', WHITE_PPT, 0.6, 0.45),
      observe: 'A white precipitate forms.',
      explain: 'White rules out copper(II), iron(II) and iron(III). X could contain aluminium or calcium ions.',
      micro: twoPlus('X', '#d0d6de', 'X hydroxide', WHITE_PPT, 'The unknown metal ions join `OH^-` ions to give a white solid. Which metal is it?'),
    },
    {
      title: 'Add excess sodium hydroxide to unknown X',
      hints: ['Two of the ions you tested gave a white precipitate. Which further test separated them?'],
      action: { type: 'add', reagent: 'naoh', to: 'tX', amount: 'excess', mode: 'pour' },
      effects: [
        { on: 'tX', set: { level: 0.86, stir: 0.7, turbidity: 0.6, turbidityColor: WHITE_PPT }, over: 0.9 },
        { on: 'tX', set: { ppt: 0.7, turbidity: 0.4, stir: 0 }, over: 2, delay: 0.9 },
      ],
      observe: 'The white precipitate does not dissolve.',
    },
    {
      title: 'Identify the metal ion in X',
      action: {
        type: 'choose',
        prompt: 'X gave a white precipitate that did not dissolve in excess sodium hydroxide. Which of the ions you tested does X contain?',
        options: ['Aluminium, `Al^3+`', 'Iron(II), `Fe^2+`', 'Copper(II), `Cu^2+`', 'Calcium, `Ca^2+`'],
        answer: 3,
        feedback: [
          'Aluminium hydroxide dissolved when more alkali was added. This precipitate stayed.',
          'Iron(II) gives a green precipitate.',
          'Copper(II) gives a pale blue precipitate.',
          null,
        ],
      },
      explain: 'X behaves exactly like the calcium tube. Magnesium ions give the same result, so a flame test (brick red for calcium) is used to confirm.',
      record: [
        { label: 'Cu^2+', value: 'pale blue ppt' },
        { label: 'Fe^2+', value: 'green ppt, browns in air' },
        { label: 'Fe^3+', value: 'rust-brown ppt' },
        { label: 'Al^3+', value: 'white ppt, dissolves in excess' },
        { label: 'Ca^2+', value: 'white ppt, insoluble in excess' },
        { label: 'X', value: 'white ppt, insoluble in excess' },
      ],
    },
    {
      title: 'Write the ionic equation',
      action: {
        type: 'choose',
        prompt: 'Which ionic equation correctly shows the rust-brown precipitate forming?',
        options: [
          '`Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)`',
          '`Fe^3+(aq) + OH^-(aq) -> FeOH(s)`',
          '`Fe^2+(aq) + 2OH^-(aq) -> Fe(OH)2(s)`',
          '`Fe^3+(aq) + 3NaOH(aq) -> Fe(OH)3(s) + 3Na(s)`',
        ],
        answer: 0,
        feedback: [
          null,
          'The charges do not balance: 3+ on the iron needs three 1− hydroxide ions.',
          'That equation is balanced, but it is for iron(II), which gives the green precipitate.',
          'Sodium ions are spectators and stay as `Na^+(aq)`. Sodium metal is never formed.',
        ],
      },
      explain: 'In an ionic equation the charges balance as well as the atoms: one 3+ ion with three 1− ions gives a neutral solid.',
    },
  ],
  wrong: [
    { if: 'add:nh3>*', say: 'Ammonia solution is the other reagent used to test for metal ions, but its results are different (aluminium hydroxide does not dissolve in excess ammonia). Use sodium hydroxide here.' },
    { if: 'add:water>*', say: 'Water only dilutes the sample. The test reagent is sodium hydroxide solution.' },
    { if: 'add:naoh>*', say: 'Work along the rack in order, one tube at a time, so you can keep track of your results.' },
  ],
  summary: [
    'Sodium hydroxide precipitates insoluble metal hydroxides: `Cu^2+` pale blue, `Fe^2+` green, `Fe^3+` rust-brown.',
    '`Al^3+` and `Ca^2+` both give white precipitates. Only aluminium hydroxide dissolves in excess sodium hydroxide.',
    'Add the alkali dropwise first, then in excess, and note the colour as soon as the precipitate forms: iron(II) hydroxide browns in air.',
    'In the ionic equation the number of `OH^-` ions equals the charge on the metal ion.',
  ],
  cover: 9,
});
