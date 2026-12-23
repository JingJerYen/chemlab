// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const F = 96500; // C mol^-1
const M_CU = 63.5;
const FRESH_CU = '#d98a5a'; // freshly deposited copper is salmon pink

const BALANCE_X = 150;
const CELL_X = 410;
const CELL_SCALE = 1.2;
const ROD = 30; // distance of each electrode from the centre of the cell

/**
 * Lift an electrode out of the cell, stand it on the balance, show its mass and put it back.
 * Electrodes cannot be dragged, so the trip is animated with the dx/dy offsets.
 * @param {'cathode' | 'anode'} id
 * @param {string} reading
 * @returns {import('../../src/types').Effect[]}
 */
function weigh(id, reading) {
  const dx = BALANCE_X - (CELL_X + (id === 'cathode' ? -ROD : ROD));
  return [
    { on: id, set: { dy: -160 }, over: 0.45 },
    { on: id, set: { dx }, over: 0.6, delay: 0.4 },
    { on: id, set: { dy: -34 }, over: 0.35, delay: 0.95 },
    { on: 'balance', set: { reading }, over: 0.2, delay: 1.3 },
    { sfx: 'beep', delay: 1.4 },
    { on: id, set: { dy: -160 }, over: 0.35, delay: 2.3 },
    { on: 'balance', set: { reading: '0.000' }, over: 0.2, delay: 2.4 },
    { on: id, set: { dx: 0 }, over: 0.6, delay: 2.6 },
    { on: id, set: { dy: 0 }, over: 0.4, delay: 3.15 },
  ];
}

const SPECIES = {
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  e: { label: 'e^-', color: '#ffe98a', r: 7 },
  cu: { label: 'Cu', color: '#c0703a', r: 11 },
  cuA: { label: 'Cu', color: '#c0703a', r: 12 },
};

export default defineExperiment({
  id: 'electrolysis-copper-sulfate',
  title: 'Electrolysis of copper(II) sulfate with copper electrodes',
  subtitle: 'Weigh the electrodes before and after, and test Faraday’s laws with Q = It.',
  level: 'adv',
  field: 'physical',
  topics: ['electrochemistry'],
  minutes: 60,
  difficulty: 3,
  symbol: 'Cu',
  objective: 'Electrolyse copper(II) sulfate solution between copper electrodes with a known current for a known time, measure the change in mass of each electrode and compare it with the mass predicted from the charge passed.',
  theory: [
    'With **copper electrodes** the anode itself takes part. At the anode copper atoms are oxidised and go into solution as `Cu^2+`; at the cathode `Cu^2+` ions are reduced and plate out as copper metal. Copper is transferred from one electrode to the other.',
    'For every `Cu^2+` ion discharged at the cathode, one is released at the anode. The concentration of `Cu^2+(aq)` therefore does not change, and the solution stays the same blue.',
    'The charge passed is `Q = It` (coulombs = amps × seconds). One mole of electrons carries 96 500 C, the **Faraday constant** F. Each copper ion needs two electrons, so moles of copper = Q ÷ (2F), and the mass follows from M = 63.5 g mol⁻¹.',
  ],
  equations: [
    'Cu(s) -> Cu^2+(aq) + 2e^-',
    'Cu^2+(aq) + 2e^- -> Cu(s)',
  ],
  safety: [
    'Copper(II) sulfate solution is harmful if swallowed, irritates eyes and skin and is toxic to aquatic life: wear eye protection and collect the solution for reuse, never pour it down the sink.',
    'Use a low-voltage d.c. supply. Keep the electrodes from touching: a short circuit overheats the leads.',
    'Switch off before disconnecting or handling the electrodes.',
    'Handle the electrodes by their top edges only, so that grease from your fingers does not stop the copper sticking.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'cuso4', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '0.50 M', color: C.cuso4, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['wash-bottle', 'hairdryer', 'cloth'],
  scene: [
    { id: 'balance', kind: 'balance', x: BALANCE_X, label: 'Balance (3 d.p.)', state: { reading: '0.000', unit: 'g' } },
    { id: 'cell', kind: 'beaker', x: CELL_X, scale: CELL_SCALE, label: 'Electrolysis cell' },
    { id: 'cathode', kind: 'electrode', in: 'cell', label: 'Cathode', props: { side: 'left', metal: 'copper', sign: '-' } },
    { id: 'anode', kind: 'electrode', in: 'cell', label: 'Anode', props: { side: 'right', metal: 'copper', sign: '+' } },
    { id: 'psu', kind: 'powerSupply', x: 670, label: 'Power supply', state: { on: 0, reading: '0.50', unit: 'A' } },
    { id: 'wNeg', kind: 'wire', props: { from: 'psu', fromPort: 'neg', to: 'cathode', color: '#20262c' }, state: { visible: 0 } },
    { id: 'wPos', kind: 'wire', props: { from: 'psu', fromPort: 'pos', to: 'anode', color: '#d2483e', reverse: true }, state: { visible: 0 } },
  ],
  micro: {
    caption: 'The particle view shows the solution in the cell.',
    species: SPECIES,
    init: {},
  },
  steps: [
    {
      title: 'Weigh the clean, dry cathode',
      detail: 'Click the left electrode. Both copper strips have been cleaned with emery paper, rinsed and dried, so that fresh copper will stick to them.',
      action: { type: 'tap', item: 'cathode' },
      effects: weigh('cathode', '8.871'),
      settle: 3.6,
      record: [{ label: 'Cathode before', value: 8.871, unit: 'g' }],
      observe: 'Cathode before electrolysis: 8.871 g.',
    },
    {
      title: 'Weigh the clean, dry anode',
      detail: 'Click the right electrode.',
      action: { type: 'tap', item: 'anode' },
      effects: weigh('anode', '9.352'),
      settle: 3.6,
      record: [{ label: 'Anode before', value: 9.352, unit: 'g' }],
      observe: 'Anode before electrolysis: 9.352 g.',
    },
    {
      title: 'Fill the cell with copper(II) sulfate solution',
      detail: 'Pour in enough solution to cover about two thirds of each electrode, and check that the strips are parallel and do not touch.',
      action: { type: 'add', reagent: 'cuso4', to: 'cell', amount: 'about 150 mL' },
      effects: [{ on: 'cell', set: { level: 0.62, color: C.cuso4 }, over: 1.4 }],
      observe: 'A clear blue solution surrounds both copper strips.',
      explain: 'The blue colour is the hydrated `Cu^2+` ion.',
      microAdd: { cu2: 8, so4: 8 },
      wrong: [{ if: 'add:water>cell', say: 'Water has almost no ions to carry the current, and no copper ions to deposit. Use the copper(II) sulfate solution.' }],
    },
    {
      title: 'Predict what happens at the anode',
      action: {
        type: 'choose',
        prompt: 'The anode is made of copper, not graphite. What do you expect to happen there?',
        options: [
          'Bubbles of oxygen form on it',
          'Copper is deposited on it',
          'Sulfate ions are discharged as sulfur dioxide',
          'Copper atoms lose electrons and dissolve as `Cu^2+` ions',
        ],
        answer: 3,
        feedback: [
          'That is what happens with an inert anode. Copper metal is oxidised more easily than water.',
          'Deposition is reduction. It happens at the cathode, where electrons are supplied.',
          'Sulfate ions are very hard to oxidise and stay in solution.',
          null,
        ],
      },
      explain: 'Oxidation happens at the anode. The easiest oxidation available is that of the copper electrode itself: `Cu -> Cu^2+ + 2e^-`.',
    },
    {
      title: 'Connect the leads and switch on at 0.50 A',
      detail: 'Click the power supply. The cathode is joined to the negative terminal. Note the time: the current must stay at 0.50 A for the whole run.',
      action: { type: 'tap', item: 'psu' },
      effects: [
        { on: 'wNeg', set: { visible: 1, on: 1 }, over: 0.3 },
        { on: 'wPos', set: { visible: 1, on: 1 }, over: 0.3 },
        { on: 'psu', set: { on: 1 }, over: 0.2, delay: 0.3 },
        { on: 'cathode', set: { deposit: 0.12, depositColor: FRESH_CU }, over: 2, delay: 0.5 },
      ],
      observe: 'The supply reads 0.50 A. There are no bubbles at either electrode, and a thin pink film starts to form on the cathode.',
      equation: 'Cu^2+(aq) + 2e^- -> Cu(s)',
      explain: 'No gas is evolved: at both electrodes the only reaction involves copper.',
      record: [{ label: 'Current', value: 0.5, unit: 'A' }],
      micro: {
        caption: 'At the cathode (bottom): each `Cu^2+` ion takes two electrons from the electrode and sticks to it as a copper atom.',
        species: SPECIES,
        init: { cu2: 9, so4: 8 },
        lattice: [{ species: 'e', rows: 1, cols: 20 }],
        rules: [{ a: 'cu2', b: 'e', also: 'e', out: ['cu'] }],
        sink: ['cu'],
      },
    },
    {
      title: 'Run the electrolysis for exactly 30 minutes',
      detail: 'Check the current every few minutes and adjust the supply if it drifts.',
      action: { type: 'wait', label: 'Run for 30 minutes' },
      effects: [
        { on: 'cathode', set: { deposit: 0.85, depositColor: FRESH_CU }, over: 3 },
        { on: 'anode', set: { erode: 0.55 }, over: 3 },
      ],
      observe: 'The cathode is covered with a fresh salmon-pink layer of copper. The anode looks thinner and pitted. The solution is exactly as blue as before.',
      equation: 'Cu(s) -> Cu^2+(aq) + 2e^-',
      record: [{ label: 'Time', value: 1800, unit: 's' }],
      micro: {
        caption: 'At the anode (bottom): copper atoms leave their electrons in the metal and go into solution as `Cu^2+` ions.',
        species: SPECIES,
        init: { cu2: 5, so4: 8 },
        lattice: [{ species: 'cuA', rows: 2, cols: 9 }],
        rules: [{ a: 'cuA', out: ['cu2'], rate: 0.035 }],
      },
    },
    {
      title: 'Explain the colour of the solution',
      action: {
        type: 'choose',
        prompt: 'Copper ions have been removed from the solution at the cathode for 30 minutes. Why is the solution still just as blue?',
        options: [
          'The blue colour comes from the sulfate ions, which are not discharged',
          'The anode releases `Cu^2+` ions at the same rate as the cathode removes them',
          'Only a negligible number of copper ions were discharged',
          'Water is electrolysed too, which keeps the solution concentrated',
        ],
        answer: 1,
        feedback: [
          'Sulfate ions are colourless: sodium sulfate solution has no colour.',
          null,
          'About 0.3 g of copper was deposited, far too much to ignore.',
          'No gas was seen at either electrode, so water is not being electrolysed.',
        ],
      },
      explain: 'The same charge passes through both electrodes, so every `Cu^2+` deposited is replaced by one from the anode. With graphite electrodes the blue colour would fade.',
    },
    {
      title: 'Switch off and disconnect the leads',
      action: { type: 'tap', item: 'psu' },
      effects: [
        { on: 'psu', set: { on: 0 }, over: 0.2 },
        { on: 'wNeg', set: { on: 0, visible: 0 }, over: 0.4 },
        { on: 'wPos', set: { on: 0, visible: 0 }, over: 0.4 },
      ],
      observe: 'The supply is off and the leads are removed after exactly 1800 s.',
      settle: 0.7,
    },
    {
      title: 'Rinse the cathode with deionised water',
      detail: 'Let the water run gently down the strip. Never wipe it: the fresh copper is only loosely attached. The anode is rinsed in the same way.',
      hints: ['Copper(II) sulfate solution left on the strip would dry to crystals and add to its mass.'],
      action: { type: 'use', tool: 'wash-bottle', on: 'cathode' },
      effects: [{ on: 'cathode', set: { deposit: 0.8 }, over: 0.8 }],
      observe: 'Blue solution runs off the strip. The pink deposit stays in place.',
      wrong: [{ if: 'use:cloth>cathode', say: 'Wiping would rub off the fresh copper and ruin the result. Rinse it and dry it in warm air.' }],
    },
    {
      title: 'Dry the cathode in warm air',
      detail: 'A wet electrode would weigh too much. Hold it in a stream of warm air until no droplets remain. The anode is dried in the same way.',
      action: { type: 'use', tool: 'hairdryer', on: 'cathode' },
      observe: 'The cathode is dry, with a matt salmon-pink coating on the part that was in the solution.',
      wrong: [{ if: 'use:cloth>cathode', say: 'Wiping would rub off the fresh copper and ruin the result. Dry it in warm air.' }],
    },
    {
      title: 'Reweigh the cathode',
      action: { type: 'tap', item: 'cathode' },
      effects: weigh('cathode', '9.160'),
      settle: 3.6,
      record: [{ label: 'Cathode after', value: 9.16, unit: 'g' }],
      observe: 'Cathode after electrolysis: 9.160 g.',
    },
    {
      title: 'Reweigh the anode',
      action: { type: 'tap', item: 'anode' },
      effects: weigh('anode', '9.049'),
      settle: 3.6,
      record: [{ label: 'Anode after', value: 9.049, unit: 'g' }],
      observe: 'Anode after electrolysis: 9.049 g. It has lost 0.303 g.',
    },
    {
      title: 'Calculate the gain in mass of the cathode',
      action: {
        type: 'input',
        prompt: 'What mass of copper was deposited on the cathode?',
        answer: (d) => d['Cathode after'] - d['Cathode before'],
        tolerance: 0.01,
        unit: 'g',
        solution: 'Gain in mass = 9.160 − 8.871 = 0.289 g.',
      },
    },
    {
      title: 'Calculate the charge passed',
      hints: ['Convert the time to seconds before you multiply.'],
      action: {
        type: 'input',
        prompt: 'A current of 0.50 A flowed for 30 minutes. What charge passed through the cell, in coulombs?',
        answer: (d) => d['Current'] * d['Time'],
        tolerance: 0.01,
        unit: 'C',
        solution: 'Q = It = 0.50 A × 1800 s = 900 C.',
      },
    },
    {
      title: 'Calculate the mass of copper expected',
      hints: ['Charge ÷ Faraday constant gives moles of electrons.', 'Each `Cu^2+` ion needs two electrons, so halve the moles of electrons to get moles of copper.'],
      action: {
        type: 'input',
        prompt: 'Use Q = 900 C, F = 96 500 C mol⁻¹ and M(Cu) = 63.5 g mol⁻¹. What mass of copper should 900 C deposit, in grams?',
        answer: (d) => ((d['Current'] * d['Time']) / F / 2) * M_CU,
        tolerance: 0.02,
        unit: 'g',
        solution: 'Moles of electrons = 900 ÷ 96 500 = 0.00933 mol. `Cu^2+ + 2e^- -> Cu`, so moles of Cu = 0.00933 ÷ 2 = 0.00466 mol. Mass = 0.00466 × 63.5 = 0.296 g.',
      },
    },
    {
      title: 'Compare experiment with theory',
      action: {
        type: 'choose',
        prompt: 'Theory predicts 0.296 g. The cathode gained 0.289 g and the anode lost 0.303 g. What is the most likely explanation?',
        options: [
          'The Faraday constant is different for copper',
          'Some of the charge was carried by sulfate ions instead of electrons',
          'Some loose copper fell off the cathode, and specks of solid broke away from the anode',
          'Each copper ion needed only one electron',
        ],
        answer: 2,
        feedback: [
          'The Faraday constant is the charge on a mole of electrons. It is the same for every substance.',
          'Ions carry the current through the solution, but the charge passed is the same at both electrodes whatever carries it.',
          null,
          'One electron per ion would give twice the mass, 0.59 g. The result is close to the value for two electrons.',
        ],
      },
      explain: 'Both results are within about 2.5 % of the prediction. Copper that does not adhere is lost on rinsing, so the cathode gains slightly too little; fragments and impurities drop from the anode as it dissolves, so it loses slightly too much. A lower current gives a firmer deposit.',
    },
  ],
  wrong: [
    { if: 'use:cloth>*', say: 'Do not wipe the electrodes: loose copper would be rubbed off.' },
    { if: 'use:hairdryer>anode', say: 'The anode is dried in the same way. Follow the cathode through in this practical.' },
    { if: 'use:wash-bottle>anode', say: 'The anode is rinsed in the same way. Follow the cathode through in this practical.' },
    { if: 'add:*>balance', say: 'Nothing is poured onto the balance. Click an electrode to weigh it.' },
  ],
  summary: [
    'With copper electrodes the anode dissolves (`Cu -> Cu^2+ + 2e^-`) and the cathode is plated (`Cu^2+ + 2e^- -> Cu`).',
    'The loss at the anode equals the gain at the cathode, so the `Cu^2+` concentration and the blue colour do not change.',
    'Charge Q = It. Moles of electrons = Q ÷ F, with F = 96 500 C mol⁻¹.',
    'Moles of copper = moles of electrons ÷ 2: 900 C deposits 0.296 g of copper.',
    'Rinse and dry the electrodes without wiping, and use a small current, to keep the deposit on the cathode.',
  ],
  cover: 5,
});
