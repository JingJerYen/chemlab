// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const AQUA_CU = 'rgba(64,150,232,0.66)'; // [Cu(H2O)6]2+ in a test tube
const AQUA_CU_PALE = 'rgba(120,184,238,0.46)';
const GREEN_MIX = 'rgba(84,170,104,0.8)'; // blue aqua ion and yellow chloro complex together
const VIOLET_MIX = 'rgba(134,88,176,0.8)'; // pink and blue cobalt complexes together
const CO_PALE = 'rgba(232,122,154,0.56)';

/**
 * Particle view for chloride replacing water, as a dynamic equilibrium.
 * @returns {import('../../src/types').MicroDef}
 */
function chloro(metal, aquaColor, chloroColor, o) {
  return {
    caption: o.caption,
    species: {
      aq: { label: `${metal}^2+`, color: aquaColor, r: 12 },
      cl: { label: 'Cl^-', color: '#7ed957', r: 9 },
      mid: { label: `${metal}Cl2`, color: o.midColor, r: 14 },
      cx: { label: `${metal}Cl4^2-`, color: chloroColor, r: 17 },
    },
    init: o.init,
    rules: [
      { a: 'aq', b: 'cl', also: 'cl', out: ['mid'] },
      { a: 'mid', b: 'cl', also: 'cl', out: ['cx'] },
      { a: 'cx', out: ['mid', 'cl', 'cl'], rate: o.back },
      { a: 'mid', out: ['aq', 'cl', 'cl'], rate: o.back },
    ],
    speed: 1.2,
  };
}

/** @type {import('../../src/types').MicroDef} */
const AMMONIA_DROPS = {
  caption: 'Each `Cu^2+` carries six water ligands. A little ammonia acts as a base: it takes `H^+` from two of them, and the uncharged hydroxide complex precipitates.',
  species: {
    cu: { label: 'Cu^2+', color: '#3f8cff', r: 12 },
    n: { label: 'NH3', color: '#b9c7ff', r: 9 },
    p: { label: 'Cu(OH)2', color: '#62b0ea', r: 16 },
    a: { label: 'NH4^+', color: '#ffcf8a', r: 10 },
  },
  init: { cu: 8 },
  rules: [{ a: 'cu', b: 'n', also: 'n', out: ['p', 'a', 'a'] }],
  sink: ['p'],
};

/** @type {import('../../src/types').MicroDef} */
const AMMONIA_EXCESS = {
  caption: 'In excess ammonia, `NH3` molecules replace water ligands two at a time until four are bound: the deep blue `[Cu(NH3)4(H2O)2]^2+`.',
  species: {
    cu: { label: 'Cu^2+', color: '#3f8cff', r: 12 },
    n: { label: 'NH3', color: '#b9c7ff', r: 9 },
    d: { label: 'Cu(NH3)2', color: '#3560d8', r: 15 },
    am: { label: 'Cu(NH3)4', color: '#222cb0', r: 18 },
  },
  init: { cu: 6, n: 30 },
  rules: [
    { a: 'cu', b: 'n', also: 'n', out: ['d'] },
    { a: 'd', b: 'n', also: 'n', out: ['am'] },
  ],
  speed: 1.2,
};

export default defineExperiment({
  id: 'transition-metal-complexes',
  title: 'Ligand exchange in copper and cobalt complexes',
  subtitle: 'Swap water ligands for ammonia and chloride, watch the colours change, then reverse them.',
  level: 'adv',
  field: 'inorganic',
  topics: ['coordination', 'equilibrium'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Cx',
  objective: 'Carry out ligand exchange reactions of the aqua complexes of copper(II) and cobalt(II) with ammonia and with chloride ions, and explain the colour changes in terms of the complexes formed, their coordination numbers and shapes.',
  theory: [
    'In water a transition metal ion is a **complex**: a central ion bonded to **ligands** by coordinate bonds. Copper(II) sulfate solution is blue because of the octahedral `[Cu(H2O)6]^2+` ion; cobalt(II) solutions are pink because of `[Co(H2O)6]^2+`.',
    'Other ligands can replace water: **ligand exchange**. Ammonia is about the same size as water and uncharged, so the coordination number stays at 6. Chloride ions are larger, so only four fit round the metal ion: the coordination number falls to 4 and the complex is tetrahedral.',
    'A change of ligand, coordination number or shape changes the splitting of the d orbitals, and with it the colour of light absorbed. Each exchange is an equilibrium, so it can be pushed either way by changing concentrations.',
    'Ammonia is also a base. A small amount removes `H^+` from water ligands and precipitates the neutral hydroxide `[Cu(H2O)4(OH)2]` before any exchange is seen.',
  ],
  equations: [
    '[Cu(H2O)6]^2+ + 2NH3 -> [Cu(H2O)4(OH)2](s) + 2NH4^+',
    '[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O',
    '[Cu(H2O)6]^2+ + 4Cl^- <=> [CuCl4]^2- + 6H2O',
    '[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O',
  ],
  safety: [
    'Concentrated hydrochloric acid is corrosive and gives off choking fumes: use it only in a fume cupboard, with gloves and goggles.',
    'Cobalt(II) chloride is toxic, a skin and respiratory sensitiser and a suspected carcinogen. Wear gloves, use the smallest volume and do not pour it down the sink.',
    'Ammonia solution is an irritant with a pungent vapour. Keep the bottle stoppered and do not sniff it directly.',
    'Copper(II) salts are harmful and very toxic to aquatic life. Collect all residues for disposal.',
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'cuso4', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '0.2 M', color: AQUA_CU, form: 'solution', hazards: ['harmful', 'environment'] },
    { id: 'cocl2', name: 'Cobalt(II) chloride', formula: 'CoCl2', conc: '0.2 M', color: C.co, form: 'solution', hazards: ['toxic', 'health', 'environment'] },
    { id: 'nh3', name: 'Ammonia solution', formula: 'NH3', conc: '2 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'hclc', name: 'Conc. hydrochloric acid', formula: 'HCl', conc: '11 M', color: C.acid, form: 'solution', hazards: ['corrosive'] },
    { id: 'h2so4', name: 'Dilute sulfuric acid', formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.4 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 380, scale: 1.25, props: { slots: 3 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: 'Tube 1' },
    { id: 't2', kind: 'testTube', on: 'rack', label: 'Tube 2' },
    { id: 't3', kind: 'testTube', on: 'rack', label: 'Tube 3' },
    { id: 'beaker', kind: 'beaker', x: 590, label: 'Beaker of water', state: { level: 0.45, color: C.water } },
  ],
  micro: { ...AMMONIA_DROPS, init: {} },
  steps: [
    {
      title: 'Pour 3 mL of copper(II) sulfate solution into tube 1',
      detail: 'A depth of about 3 cm is plenty. Small volumes leave room for the reagents you will add.',
      action: { type: 'add', reagent: 'cuso4', to: 't1', amount: '3 mL' },
      effects: [{ on: 't1', set: { level: 0.3, color: AQUA_CU }, over: 0.8 }],
      observe: 'A clear blue solution.',
      microAdd: { cu: 8 },
    },
    {
      title: 'Pour 3 mL of copper(II) sulfate solution into tube 2',
      action: { type: 'add', reagent: 'cuso4', to: 't2', amount: '3 mL' },
      effects: [{ on: 't2', set: { level: 0.3, color: AQUA_CU }, over: 0.8 }],
      observe: 'The same blue solution, ready for a different ligand.',
    },
    {
      title: 'Identify the starting complex',
      action: {
        type: 'choose',
        prompt: 'Which species gives copper(II) sulfate solution its blue colour?',
        options: [
          'Bare `Cu^2+` ions with nothing attached',
          'The sulfate ion, `SO4^2-`',
          'The octahedral complex `[Cu(H2O)6]^2+`',
          'The tetrahedral complex `[Cu(H2O)4]^2+`',
        ],
        answer: 2,
        feedback: [
          'In solution the ion is never bare: water molecules bond to it. Anhydrous copper(II) sulfate, with no water ligands, is white.',
          'Sulfate is colourless: sodium sulfate solution has no colour.',
          null,
          'Six water molecules fit round `Cu^2+`, not four.',
        ],
      },
      explain: 'Six water molecules each donate a lone pair to `Cu^2+`: coordination number 6, octahedral. The water ligands split the d orbitals, and the ion absorbs red and orange light.',
    },
    {
      title: 'Add ammonia solution to tube 1, a few drops at a time',
      detail: 'Add it dropwise and shake gently after each drop, so that you see every stage.',
      hints: ['The first change needs only a little ammonia. Do not flood the tube yet.'],
      action: { type: 'add', reagent: 'nh3', to: 't1', amount: '5 drops' },
      effects: [
        { on: 't1', set: { level: 0.34, turbidity: 0.9, turbidityColor: C.cuOH2 }, over: 0.8 },
        { on: 't1', set: { turbidity: 0.3, ppt: 0.8, pptColor: C.cuOH2, color: AQUA_CU_PALE }, over: 2.2, delay: 1 },
      ],
      observe: 'A pale blue, jelly-like precipitate forms and slowly settles. The solution above it is paler.',
      equation: '[Cu(H2O)6]^2+ + 2NH3 -> [Cu(H2O)4(OH)2](s) + 2NH4^+',
      microAdd: { n: 12 },
      wrong: [{ if: 'add:naoh>t1', say: 'Sodium hydroxide gives the same pale blue precipitate, but it would not dissolve in excess. Use ammonia, which can also act as a ligand.' }],
    },
    {
      title: 'Interpret the precipitate',
      action: {
        type: 'choose',
        prompt: 'What has the ammonia done in forming the pale blue precipitate?',
        options: [
          'Replaced all six water ligands',
          'Acted as a base, removing `H^+` from two water ligands',
          'Reduced `Cu^2+` to copper metal',
          'Replaced four water ligands',
        ],
        answer: 1,
        feedback: [
          'Six ammonia ligands only bind in very concentrated or liquid ammonia, and that complex would be soluble.',
          null,
          'Copper metal is pink-brown, and ammonia is not acting as a reducing agent here.',
          'That is what happens next, with excess ammonia, and the product is soluble.',
        ],
      },
      explain: 'Losing two `H^+` ions leaves a complex with no overall charge, `[Cu(H2O)4(OH)2]`. Uncharged complexes are insoluble, so it precipitates. This is an acid-base reaction, not ligand exchange.',
    },
    {
      title: 'Add excess ammonia solution to tube 1',
      detail: 'Keep adding, with shaking, until there is no further change.',
      action: { type: 'add', reagent: 'nh3', to: 't1', amount: 'about 3 mL', mode: 'pour' },
      effects: [
        { on: 't1', set: { level: 0.58, color: C.cuAmmine, stir: 0.7 }, over: 1.2 },
        { on: 't1', set: { ppt: 0, turbidity: 0 }, over: 1.6, delay: 0.4 },
        { on: 't1', set: { stir: 0 }, over: 0.6, delay: 2 },
      ],
      observe: 'The precipitate dissolves to give a clear, intense **deep royal blue** solution.',
      equation: '[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O',
      explain: 'Now ammonia acts as a ligand. Four `NH3` molecules take the place of water ligands (the equation shows the overall change from the aqua ion). The complex is charged again, so the precipitate dissolves.',
      micro: AMMONIA_EXCESS,
    },
    {
      title: 'State the coordination number',
      detail: 'Count the coordinate bonds to the copper ion in `[Cu(NH3)4(H2O)2]^2+`.',
      action: {
        type: 'input',
        prompt: 'What is the coordination number of copper in `[Cu(NH3)4(H2O)2]^2+`?',
        answer: 6,
        tolerance: 0.01,
        solution: 'Four ammonia ligands and two water ligands each form one coordinate bond: 4 + 2 = 6. The shape is still (distorted) octahedral, because `NH3` and `H2O` are similar in size and both uncharged, so the overall charge stays 2+.',
      },
    },
    {
      title: 'Add concentrated hydrochloric acid to tube 2',
      detail: 'Work in the fume cupboard. Add about 3 mL slowly down the side of the tube. The acid is simply a very concentrated source of chloride ions.',
      hints: ['A different ligand this time: chloride. A high concentration is needed to push the equilibrium over.'],
      safety: 'Concentrated hydrochloric acid: fume cupboard, gloves, goggles.',
      action: { type: 'add', reagent: 'hclc', to: 't2', amount: 'about 3 mL' },
      effects: [
        { on: 't2', set: { level: 0.44, color: GREEN_MIX, vapor: 0.25, vaporColor: C.whiteSmoke }, over: 1 },
        { on: 't2', set: { level: 0.58, color: C.cuCl4 }, over: 1.4, delay: 1 },
        { on: 't2', set: { vapor: 0 }, over: 0.6, delay: 1.6 },
      ],
      observe: 'The blue solution turns green and then **yellow-green**. The acid fumes slightly in moist air.',
      equation: '[Cu(H2O)6]^2+ + 4Cl^- <=> [CuCl4]^2- + 6H2O',
      explain: 'Green is the mixture of blue `[Cu(H2O)6]^2+` and yellow `[CuCl4]^2-` part of the way across. More chloride pushes the equilibrium further to the right.',
      micro: chloro('Cu', '#3f8cff', '#a8c83e', {
        caption: 'With chloride in large excess, `Cl^-` ions replace the water ligands. Complexes still break up now and then, but they soon re-form: a dynamic equilibrium that lies to the right.',
        midColor: '#4fae78', init: { aq: 6, cl: 30 }, back: 0.03,
      }),
      wrong: [{ if: 'add:hclc>t1', say: 'Tube 1 is for the reactions with ammonia. The concentrated acid goes into tube 2.' }],
    },
    {
      title: 'Describe the chloro complex',
      action: {
        type: 'choose',
        prompt: 'What are the coordination number and shape of `[CuCl4]^2-`, and why?',
        options: [
          '6, octahedral: the coordination number of copper never changes',
          '4, square planar: chloride ions repel each other into one plane',
          '2, linear: only two chloride ions can reach the copper ion',
          '4, tetrahedral: chloride ions are larger than water molecules, so only four fit',
        ],
        answer: 3,
        feedback: [
          'The formula shows four ligands. Coordination number depends on the size of the ligand.',
          'Four is right, but four bulky ligands get furthest apart in a tetrahedron.',
          'The formula shows four chloride ligands.',
          null,
        ],
      },
      explain: 'Larger ligand, fewer of them: the coordination number changes from 6 to 4 and the shape from octahedral to tetrahedral. The overall charge changes too: (2+) + 4(1−) = 2−.',
    },
    {
      title: 'Pour 3 mL of cobalt(II) chloride solution into tube 3',
      action: { type: 'add', reagent: 'cocl2', to: 't3', amount: '3 mL' },
      effects: [{ on: 't3', set: { level: 0.3, color: C.co }, over: 0.8 }],
      observe: 'A clear pink solution: the octahedral `[Co(H2O)6]^2+` ion.',
      wrong: [{ if: 'add:cuso4>t3', say: 'Tube 3 is for cobalt. Use the pink cobalt(II) chloride solution.' }],
    },
    {
      title: 'Add concentrated hydrochloric acid to tube 3',
      detail: 'In the fume cupboard again, about 3 mL, slowly.',
      safety: 'Concentrated hydrochloric acid: fume cupboard, gloves, goggles.',
      action: { type: 'add', reagent: 'hclc', to: 't3', amount: 'about 3 mL' },
      effects: [
        { on: 't3', set: { level: 0.44, color: VIOLET_MIX, vapor: 0.25, vaporColor: C.whiteSmoke }, over: 1 },
        { on: 't3', set: { level: 0.58, color: C.coCl4 }, over: 1.4, delay: 1 },
        { on: 't3', set: { vapor: 0 }, over: 0.6, delay: 1.6 },
      ],
      observe: 'The pink solution turns violet, then a strong **blue**.',
      equation: '[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O',
      explain: 'The same change as with copper: octahedral, 6-coordinate `[Co(H2O)6]^2+` becomes tetrahedral, 4-coordinate `[CoCl4]^2-`.',
      micro: chloro('Co', '#e25c84', '#1e52cc', {
        caption: 'Chloride replaces water round `Co^2+`. The pink aqua ion and the blue chloro complex are in dynamic equilibrium.',
        midColor: '#8658b0', init: { aq: 6, cl: 30 }, back: 0.03,
      }),
    },
    {
      title: 'Pour tube 2 into the beaker of water',
      detail: 'A large volume of water lowers the chloride concentration a great deal.',
      hints: ['Ligand exchange is an equilibrium. What happens if the chloride is diluted?'],
      action: { type: 'pour', from: 't2', to: 'beaker' },
      effects: [
        { on: 't2', set: { level: 0 }, over: 0.7 },
        { on: 'beaker', set: { level: 0.56, color: C.cuCl4 }, over: 0.5 },
        { on: 'beaker', set: { color: AQUA_CU_PALE, stir: 0.6 }, over: 1.2, delay: 0.5 },
        { on: 'beaker', set: { stir: 0 }, over: 0.6, delay: 1.8 },
      ],
      observe: 'The yellow-green colour vanishes as it mixes with the water, leaving a pale blue solution.',
      equation: '[CuCl4]^2- + 6H2O <=> [Cu(H2O)6]^2+ + 4Cl^-',
      micro: chloro('Cu', '#3f8cff', '#a8c83e', {
        caption: 'After dilution there are few `Cl^-` ions about. When a chloro complex breaks up it rarely re-forms, so water ligands take over again.',
        midColor: '#4fae78', init: { cx: 5, mid: 1, cl: 2 }, back: 0.3,
      }),
      wrong: [{ if: 'add:water>t2', say: 'A few millilitres of water in the tube is not enough. Pour the tube into the beaker of water for a large dilution.' }],
    },
    {
      title: 'Fill tube 3 with deionised water',
      detail: 'Add water until the tube is nearly full, then mix.',
      action: { type: 'add', reagent: 'water', to: 't3', amount: 'to fill' },
      effects: [
        { on: 't3', set: { level: 0.76, color: VIOLET_MIX }, over: 0.9 },
        { on: 't3', set: { level: 0.94, color: CO_PALE }, over: 1.3, delay: 0.9 },
      ],
      observe: 'The blue changes through violet back to pink.',
      equation: '[CoCl4]^2- + 6H2O <=> [Co(H2O)6]^2+ + 4Cl^-',
    },
    {
      title: 'Add dilute sulfuric acid to tube 1 until the colour changes',
      detail: 'Add the acid dropwise with shaking. Acid removes free ammonia from the equilibrium by turning it into `NH4^+`, which has no lone pair and cannot act as a ligand.',
      hints: ['To reverse this exchange you must lower the concentration of free `NH3`. What reacts with a base?'],
      action: { type: 'add', reagent: 'h2so4', to: 't1', amount: 'about 3 mL', mode: 'pour' },
      effects: [
        { on: 't1', set: { level: 0.74, color: AQUA_CU, turbidity: 0.5, turbidityColor: C.cuOH2 }, over: 1.1 },
        { on: 't1', set: { level: 0.9, color: AQUA_CU_PALE, turbidity: 0 }, over: 1.3, delay: 1.1 },
      ],
      observe: 'The deep blue fades. A pale blue cloudiness appears for a moment, then clears to leave the original pale blue solution.',
      equation: ['NH3(aq) + H^+(aq) -> NH4^+(aq)', '[Cu(NH3)4(H2O)2]^2+ + 4H2O <=> [Cu(H2O)6]^2+ + 4NH3'],
      wrong: [{ if: 'add:hclc>t1', say: 'Concentrated hydrochloric acid would bring chloride ligands into play as well. Use the dilute sulfuric acid.' }],
    },
    {
      title: 'Explain the reversals',
      action: {
        type: 'choose',
        prompt: 'Adding water turned `[CuCl4]^2-` and `[CoCl4]^2-` back into the aqua ions. What is the best explanation?',
        options: [
          'Lowering the `Cl^-` concentration shifts the ligand exchange equilibrium towards the aqua complex',
          'Water is a stronger acid than hydrochloric acid',
          'The chloro complexes are insoluble in water',
          'Dilution cools the solution and the reaction is exothermic',
        ],
        answer: 0,
        feedback: [
          null,
          'Acid strength is not involved: the chloride ions are doing the chemistry, not the `H^+`.',
          'No precipitate formed. The complexes changed, they did not come out of solution.',
          'Temperature does shift these equilibria, but dilution alone explains what you saw.',
        ],
      },
      explain: 'Each exchange is reversible. By Le Chatelier’s principle, removing chloride (by dilution) or ammonia (by adding acid) moves the equilibrium back towards `[M(H2O)6]^2+`. The colour tells you which complex is present.',
    },
  ],
  wrong: [
    { if: 'add:nh3>t2', say: 'Ammonia is for tube 1. Tube 2 is for the reaction with chloride ions.' },
    { if: 'add:nh3>t3', say: 'Ammonia is for tube 1 only in this experiment.' },
    { if: 'add:naoh>*', say: 'Sodium hydroxide is not needed. It can only act as a base here, not as a ligand that dissolves the precipitate.' },
    { if: 'add:*>beaker', say: 'Leave the beaker of water as it is until you need it for dilution.' },
  ],
  summary: [
    '`[Cu(H2O)6]^2+` is blue and octahedral. A little ammonia precipitates pale blue `[Cu(H2O)4(OH)2]`; excess gives deep blue `[Cu(NH3)4(H2O)2]^2+`.',
    'Concentrated chloride gives yellow-green `[CuCl4]^2-` and blue `[CoCl4]^2-`: coordination number 4, tetrahedral, because `Cl^-` is larger than water.',
    'Ammonia and water are similar in size and uncharged, so that exchange keeps coordination number 6.',
    'Ligand exchange reactions are equilibria: diluting the chloride or neutralising the ammonia reverses them.',
  ],
  cover: 11,
});
