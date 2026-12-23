// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Colours in water
const BR2_DILUTE = 'rgba(236,186,72,0.62)';
const I2_DILUTE = 'rgba(176,100,34,0.80)';
const I2_FROM_BR2 = 'rgba(166,90,30,0.84)';
// Colours after shaking with cyclohexane
const CYCLOHEXANE = 'rgba(226,236,232,0.26)';
const BR2_IN_HEXANE = 'rgba(222,112,26,0.82)';
const AQ_AFTER = 'rgba(214,226,224,0.26)';

const HALOGEN = {
  cl: { molecule: 'Cl2', ion: 'Cl^-', mColor: '#b8d65c', iColor: '#7ed957' },
  br: { molecule: 'Br2', ion: 'Br^-', mColor: '#e07a2a', iColor: '#f0b27a' },
  i: { molecule: 'I2', ion: 'I^-', mColor: '#9a5ad0', iColor: '#d0b0ee' },
};

/**
 * Particle view for halogen molecules X2 added to halide ions Y-.
 * @param {'cl'|'br'|'i'} x halogen added
 * @param {'cl'|'br'|'i'} y halide in the tube
 * @param {boolean} reacts
 * @param {string} caption
 * @returns {import('../../src/types').MicroDef}
 */
function view(x, y, reacts, caption) {
  const X = HALOGEN[x];
  const Y = HALOGEN[y];
  return {
    caption,
    species: {
      x2: { label: X.molecule, color: X.mColor, r: 14 },
      y: { label: Y.ion, color: Y.iColor, r: 11 },
      xi: { label: X.ion, color: X.iColor, r: 11 },
      y2: { label: Y.molecule, color: Y.mColor, r: 14 },
      k: { label: 'K^+', color: '#8f9aa8', r: 9 },
    },
    init: { x2: 5, y: 10, k: 10 },
    rules: reacts ? [{ a: 'x2', b: 'y', also: 'y', out: ['xi', 'xi', 'y2'], p: 0.6 }] : [],
  };
}

/**
 * Particle view of a halogen leaving the water for the cyclohexane layer above.
 * @param {'br'|'i'} made halogen now in the tube
 * @param {'cl'|'br'} ion halide ion left in the water
 * @returns {import('../../src/types').MicroDef}
 */
function layerView(made, ion) {
  const M = HALOGEN[made];
  const X = HALOGEN[ion];
  return {
    caption: `\`${M.molecule}\` molecules have no charge, so they move out of the water into the cyclohexane above. The ions stay in the water.`,
    species: {
      y2: { label: M.molecule, color: M.mColor, r: 14 },
      xi: { label: X.ion, color: X.iColor, r: 11 },
      k: { label: 'K^+', color: '#8f9aa8', r: 9 },
    },
    init: { y2: 5, xi: 10, k: 10 },
    rise: ['y2'],
    speed: 0.5,
  };
}

/** Add cyclohexane, shake, and let the layers separate. */
function extract(tube, n, upper, colourName, halogen, made, ion, extra = {}) {
  return {
    title: `Add 1 mL of cyclohexane to tube ${n}, stopper and shake`,
    action: /** @type {const} */ ({ type: 'add', reagent: 'hexane', to: tube, amount: '1 mL' }),
    effects: [
      { on: tube, set: { level2: 0.16, color2: CYCLOHEXANE }, over: 0.6 },
      { on: tube, set: { stopper: 1, stir: 1 }, over: 0.3, delay: 0.7 },
      { on: tube, set: { color2: upper, color: AQ_AFTER }, over: 1.3, delay: 1.1 },
      { on: tube, set: { stir: 0 }, over: 0.6, delay: 2.2 },
    ],
    observe: `Two layers form. The upper cyclohexane layer is **${colourName}** and the water layer below is almost colourless.`,
    explain: `${halogen} is far more soluble in cyclohexane than in water, so shaking pulls it into the upper layer, where its colour is easy to recognise.`,
    micro: layerView(made, ion),
    ...extra,
  };
}

export default defineExperiment({
  id: 'halogen-displacement',
  title: 'Displacement reactions of the halogens',
  subtitle: 'Use chlorine, bromine and iodine solutions to find the order of reactivity in group 7.',
  level: 'hs',
  field: 'inorganic',
  topics: ['redox'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Cl',
  objective: 'Add chlorine water, bromine water and iodine solution to solutions of potassium chloride, bromide and iodide, use the colour changes (and cyclohexane) to decide which halogens are displaced, and deduce the order of reactivity of the halogens.',
  theory: [
    'The halogens are the elements of group 7. They exist as molecules, `Cl2`, `Br2` and `I2`, and react by **gaining electrons** to form halide ions, `Cl^-`, `Br^-` and `I^-`.',
    'A more reactive halogen takes electrons from the halide ions of a less reactive halogen and **displaces** it from solution, for example `Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)`. The halogen molecule is reduced and the halide ion is oxidised, so this is a redox reaction.',
    'In water, dilute bromine is yellow-orange and iodine is brown, which can be hard to tell apart. Shaking with **cyclohexane**, which floats on water, pulls the halogen into the upper layer: bromine is orange there and iodine is violet.',
    'Reactivity decreases down the group. A larger atom holds an extra electron further from its nucleus and behind more shielding, so it gains one less readily.',
  ],
  equations: [
    'Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)',
    'Cl2(aq) + 2I^-(aq) -> 2Cl^-(aq) + I2(aq)',
    'Br2(aq) + 2I^-(aq) -> 2Br^-(aq) + I2(aq)',
  ],
  safety: [
    'Chlorine water and bromine water give off toxic, irritating fumes: work in a well-ventilated lab, keep the bottles stoppered and do not breathe over the tubes.',
    'Cyclohexane is highly flammable: no flames in the room. Keep the tubes stoppered once it is added.',
    'Iodine and bromine stain skin and clothes. Rinse splashes off with plenty of water.',
    'Pour the cyclohexane layers into the organic waste bottle, not down the sink: it is toxic to water life.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'cl2', name: 'Chlorine water', formula: 'Cl2(aq)', color: C.chlorineWater, form: 'drops', hazards: ['harmful', 'environment'] },
    { id: 'br2', name: 'Bromine water', formula: 'Br2(aq)', color: C.bromineWater, form: 'drops', hazards: ['harmful', 'irritant'] },
    { id: 'i2', name: 'Iodine solution', formula: 'I2(aq)', color: C.iodine, form: 'drops' },
    { id: 'hexane', name: 'Cyclohexane', formula: 'C6H12', color: CYCLOHEXANE, form: 'liquid', hazards: ['flammable', 'harmful', 'environment'] },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 500, props: { slots: 6 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: 'tube 1', state: { label: '1 KBr', level: 0.4, color: C.water } },
    { id: 't2', kind: 'testTube', on: 'rack', label: 'tube 2', state: { label: '2 KI', level: 0.4, color: C.water } },
    { id: 't3', kind: 'testTube', on: 'rack', label: 'tube 3', state: { label: '3 KCl', level: 0.4, color: C.water } },
    { id: 't4', kind: 'testTube', on: 'rack', label: 'tube 4', state: { label: '4 KI', level: 0.4, color: C.water } },
    { id: 't5', kind: 'testTube', on: 'rack', label: 'tube 5', state: { label: '5 KCl', level: 0.4, color: C.water } },
    { id: 't6', kind: 'testTube', on: 'rack', label: 'tube 6', state: { label: '6 KBr', level: 0.4, color: C.water } },
  ],
  micro: {
    caption: 'Tube 1: potassium bromide solution. `Br^-` ions and `K^+` ions move freely in the water.',
    species: {
      x2: { label: 'Cl2', color: HALOGEN.cl.mColor, r: 14 },
      y: { label: 'Br^-', color: HALOGEN.br.iColor, r: 11 },
      xi: { label: 'Cl^-', color: HALOGEN.cl.iColor, r: 11 },
      y2: { label: 'Br2', color: HALOGEN.br.mColor, r: 14 },
      k: { label: 'K^+', color: '#8f9aa8', r: 9 },
    },
    init: { y: 10, k: 10 },
    rules: [{ a: 'x2', b: 'y', also: 'y', out: ['xi', 'xi', 'y2'], p: 0.6 }],
  },
  steps: [
    {
      title: 'Add 10 drops of chlorine water to tube 1 (potassium bromide)',
      detail: 'Chlorine water is almost colourless, with a faint green tinge. Hold the tube against a white background to judge colours.',
      action: { type: 'add', reagent: 'cl2', to: 't1', amount: '10 drops' },
      effects: [
        { on: 't1', set: { level: 0.54 }, over: 0.6 },
        { on: 't1', set: { color: BR2_DILUTE }, over: 1.6, delay: 0.4 },
      ],
      observe: 'The colourless solution turns **yellow-orange**.',
      equation: 'Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)',
      explain: 'The colour is bromine. Chlorine has taken electrons from bromide ions and displaced bromine from the solution.',
      microAdd: { x2: 5 },
    },
    {
      title: 'Predict the result for tube 2',
      action: {
        type: 'choose',
        prompt: 'Chlorine displaced bromine from potassium bromide. What do you expect when chlorine water is added to potassium iodide?',
        options: [
          'No change: iodide ions do not react',
          'A white precipitate of potassium chloride',
          'The solution turns brown as iodine is displaced',
          'Bubbles of chlorine gas come off',
        ],
        answer: 2,
        feedback: [
          'Iodine is below bromine in the group. If chlorine can displace bromine, what about iodine?',
          'Potassium chloride is very soluble, so it cannot precipitate.',
          null,
          'The chlorine is used up in the reaction rather than released.',
        ],
      },
      explain: 'Chlorine is more reactive than iodine, so it should displace it. Iodine is brown in water.',
    },
    {
      title: 'Add 10 drops of chlorine water to tube 2 (potassium iodide)',
      action: { type: 'add', reagent: 'cl2', to: 't2', amount: '10 drops' },
      effects: [
        { on: 't2', set: { level: 0.54 }, over: 0.6 },
        { on: 't2', set: { color: I2_DILUTE }, over: 1.6, delay: 0.4 },
      ],
      observe: 'The colourless solution turns **brown**.',
      equation: 'Cl2(aq) + 2I^-(aq) -> 2Cl^-(aq) + I2(aq)',
      explain: 'Chlorine has displaced iodine. Iodine dissolves in the remaining potassium iodide solution to give a brown colour.',
      micro: view('cl', 'i', true, 'Each `Cl2` molecule takes one electron from each of two `I^-` ions. Two `Cl^-` ions and one `I2` molecule are formed. `K^+` ions are spectators.'),
    },
    {
      title: 'Add 10 drops of bromine water to tube 3 (potassium chloride)',
      action: { type: 'add', reagent: 'br2', to: 't3', amount: '10 drops' },
      effects: [
        { on: 't3', set: { level: 0.54 }, over: 0.6 },
        { on: 't3', set: { color: BR2_DILUTE }, over: 0.9, delay: 0.2 },
      ],
      observe: 'The mixture is yellow-orange: just the colour of the bromine water, diluted. There is **no reaction**.',
      explain: 'Bromine cannot take electrons from chloride ions, because chlorine is the more reactive halogen.',
      micro: view('br', 'cl', false, '`Br2` molecules collide with `Cl^-` ions but cannot pull electrons away from them. No reaction.'),
    },
    {
      title: 'Add 10 drops of bromine water to tube 4 (potassium iodide)',
      action: { type: 'add', reagent: 'br2', to: 't4', amount: '10 drops' },
      effects: [
        { on: 't4', set: { level: 0.54, color: BR2_DILUTE }, over: 0.6 },
        { on: 't4', set: { color: I2_FROM_BR2 }, over: 1.5, delay: 0.6 },
      ],
      observe: 'The yellow-orange of the bromine water darkens to **brown**.',
      equation: 'Br2(aq) + 2I^-(aq) -> 2Br^-(aq) + I2(aq)',
      explain: 'Bromine has displaced iodine. The brown is darker than diluted bromine water, but the two can be confused: cyclohexane will settle it.',
      micro: view('br', 'i', true, 'Each `Br2` molecule takes one electron from each of two `I^-` ions, giving two `Br^-` ions and an `I2` molecule.'),
    },
    {
      title: 'Add 10 drops of iodine solution to tube 5 (potassium chloride)',
      action: { type: 'add', reagent: 'i2', to: 't5', amount: '10 drops' },
      effects: [{ on: 't5', set: { level: 0.54, color: I2_DILUTE }, over: 0.8 }],
      observe: 'The mixture is brown: just the colour of the iodine solution, diluted. **No reaction**.',
      explain: 'Iodine is less reactive than chlorine and cannot displace it.',
      micro: view('i', 'cl', false, '`I2` molecules cannot take electrons from `Cl^-` ions. No reaction.'),
    },
    {
      title: 'Add 10 drops of iodine solution to tube 6 (potassium bromide)',
      action: { type: 'add', reagent: 'i2', to: 't6', amount: '10 drops' },
      effects: [{ on: 't6', set: { level: 0.54, color: I2_DILUTE }, over: 0.8 }],
      observe: 'Brown again, the colour of the diluted iodine solution. **No reaction**.',
      explain: 'Iodine is less reactive than bromine and cannot displace it.',
      micro: view('i', 'br', false, '`I2` molecules cannot take electrons from `Br^-` ions. No reaction.'),
    },
    {
      title: 'Decide which tubes showed a reaction',
      action: {
        type: 'choose',
        prompt: 'In which tubes did the colour show that a new halogen had been formed, rather than just the added solution being diluted?',
        options: ['Tubes 1, 2 and 4', 'Tubes 3, 5 and 6', 'All six tubes', 'Tubes 1 and 2 only'],
        answer: 0,
        feedback: [
          null,
          'Those are the three tubes where the colour was only that of the halogen you added.',
          'In tubes 3, 5 and 6 the colour was simply the diluted bromine water or iodine solution.',
          'Look again at tube 4: orange bromine water went in, but the mixture ended up brown.',
        ],
      },
      explain: 'Chlorine displaced bromine (tube 1) and iodine (tube 2); bromine displaced iodine (tube 4). Iodine displaced nothing.',
      record: [
        { label: '1: Cl2 + KBr', value: 'yellow-orange, bromine formed' },
        { label: '2: Cl2 + KI', value: 'brown, iodine formed' },
        { label: '3: Br2 + KCl', value: 'no reaction' },
        { label: '4: Br2 + KI', value: 'brown, iodine formed' },
        { label: '5: I2 + KCl', value: 'no reaction' },
        { label: '6: I2 + KBr', value: 'no reaction' },
      ],
    },
    extract('t1', 1, BR2_IN_HEXANE, 'orange', 'Bromine', 'br', 'cl', {
      detail: 'Cyclohexane does not mix with water and is less dense, so it forms the upper layer. Hold the bung in while you shake, then let the layers settle.',
      safety: 'Cyclohexane is highly flammable. Check that there are no flames nearby.',
    }),
    extract('t2', 2, C.iodineOrganic, 'violet', 'Iodine', 'i', 'cl'),
    extract('t4', 4, C.iodineOrganic, 'violet', 'Iodine', 'i', 'br', {
      hints: ['One more tube turned brown after a different halogen was added. Which halogen is really in it now?'],
      explain: 'The upper layer is violet, not orange: the bromine has gone and iodine has taken its place. This confirms that bromine displaces iodine.',
    }),
    {
      title: 'Deduce the order of reactivity',
      action: {
        type: 'choose',
        prompt: 'Chlorine displaced bromine and iodine. Bromine displaced only iodine. Iodine displaced neither. What is the order of reactivity, most reactive first?',
        options: [
          'Iodine, bromine, chlorine',
          'Bromine, chlorine, iodine',
          'Chlorine, iodine, bromine',
          'Chlorine, bromine, iodine',
        ],
        answer: 3,
        feedback: [
          'That is the order backwards: iodine displaced nothing, so it is the least reactive.',
          'Bromine could not displace chlorine, so it cannot be above it.',
          'Bromine displaced iodine, so bromine is the more reactive of those two.',
          null,
        ],
      },
      explain: 'Reactivity falls down group 7: Cl > Br > I. A smaller atom attracts an extra electron more strongly.',
    },
    {
      title: 'Write the ionic equation for tube 1',
      action: {
        type: 'choose',
        prompt: 'Which ionic equation shows chlorine displacing bromine?',
        options: [
          '`Cl2 + Br^- -> Cl^- + Br2`',
          '`Cl2 + 2Br^- -> 2Cl^- + Br2`',
          '`2Cl^- + Br2 -> Cl2 + 2Br^-`',
          '`Cl2 + 2KBr -> 2KCl + 2Br`',
        ],
        answer: 1,
        feedback: [
          'Count the atoms and the charges: there are two Cl on the left but one on the right.',
          null,
          'That is the reverse reaction, which does not happen: bromine cannot displace chlorine.',
          'Bromine exists as `Br2` molecules, and potassium ions are spectators that are left out of an ionic equation.',
        ],
      },
      explain: 'Each `Cl2` molecule gains two electrons (reduction) and two `Br^-` ions lose one electron each (oxidation). `K^+` takes no part.',
    },
  ],
  wrong: [
    { if: 'add:cl2>t3', say: 'Tube 3 holds potassium chloride. Chlorine cannot displace itself: chlorine water is for tubes 1 and 2.' },
    { if: 'add:cl2>t5', say: 'Tube 5 holds potassium chloride. Chlorine cannot displace itself: chlorine water is for tubes 1 and 2.' },
    { if: 'add:br2>t1', say: 'Tube 1 holds potassium bromide. Bromine cannot displace itself: bromine water is for tubes 3 and 4.' },
    { if: 'add:br2>t6', say: 'Tube 6 holds potassium bromide. Bromine cannot displace itself: bromine water is for tubes 3 and 4.' },
    { if: 'add:i2>t2', say: 'Tube 2 holds potassium iodide. Iodine cannot displace itself: iodine solution is for tubes 5 and 6.' },
    { if: 'add:i2>t4', say: 'Tube 4 holds potassium iodide. Iodine cannot displace itself: iodine solution is for tubes 5 and 6.' },
    { if: 'add:hexane>t3', say: 'No new halogen was formed in tube 3. Use the cyclohexane on the tubes where a displacement took place.' },
    { if: 'add:hexane>t5', say: 'No new halogen was formed in tube 5. Use the cyclohexane on the tubes where a displacement took place.' },
    { if: 'add:hexane>t6', say: 'No new halogen was formed in tube 6. Use the cyclohexane on the tubes where a displacement took place.' },
  ],
  summary: [
    'A more reactive halogen displaces a less reactive halogen from a solution of its halide.',
    'Chlorine displaces bromine and iodine; bromine displaces iodine; iodine displaces neither. Reactivity: Cl > Br > I.',
    'In cyclohexane bromine is orange and iodine is violet, which identifies the halogen present.',
    'The halogen molecule gains electrons (is reduced); the halide ion loses electrons (is oxidised).',
    'Reactivity decreases down group 7 because larger atoms attract an extra electron less strongly.',
  ],
  cover: 10,
});
