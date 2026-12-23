// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Standard electrode potentials / V
const E_ZN = -0.76;
const E_CU = 0.34;
const E_AG = 0.8;

const BLACK = '#7d8894';
const RED = '#d2483e';

/** Particle views: the surface of one metal strip (bottom) and the solution next to it. */
const SP = {
  zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
  zn2: { label: 'Zn^2+', color: '#d7e0ea', r: 10 },
  cu: { label: 'Cu', color: '#c0703a', r: 12 },
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 10 },
  ag: { label: 'Ag', color: '#cdd0d6', r: 12 },
  ag1: { label: 'Ag^+', color: '#f1f3f6', r: 10 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  no3: { label: 'NO3^-', color: '#8fd3a8', r: 11 },
};

/** @type {import('../../src/types').MicroDef} */
const ZINC_REST = {
  caption: 'The zinc half-cell: `Zn` atoms in the strip, `Zn^2+` and `SO4^2-` ions in the solution. Nothing can flow until the circuit is complete.',
  species: { zn: SP.zn, zn2: SP.zn2, so4: SP.so4 },
  init: { zn2: 5, so4: 5 },
  lattice: [{ species: 'zn', rows: 2, cols: 11 }],
};

/** @type {import('../../src/types').MicroDef} */
const ZINC_ANODE = {
  caption: 'At the zinc strip (negative electrode): `Zn` atoms leave as `Zn^2+` and their electrons go round the wire. `NO3^-` from the salt bridge balances the new positive charge.',
  species: { zn: SP.zn, zn2: SP.zn2, so4: SP.so4, no3: SP.no3 },
  init: { zn2: 5, so4: 5, no3: 3 },
  lattice: [{ species: 'zn', rows: 2, cols: 11 }],
  rules: [{ a: 'zn', out: ['zn2'], rate: 0.035 }],
};

/** @type {import('../../src/types').MicroDef} */
const COPPER_CATHODE = {
  caption: 'At the copper strip (positive electrode): each `Cu^2+` that arrives takes two electrons from the wire and joins the metal as a `Cu` atom.',
  species: { cu: SP.cu, cu2: SP.cu2, so4: SP.so4 },
  init: { cu2: 10, so4: 8 },
  lattice: [{ species: 'cu', rows: 2, cols: 11 }],
  rules: [{ a: 'cu2', b: 'cu', out: ['cu', 'cu'], p: 0.5 }],
  sink: ['cu'],
};

/** @type {import('../../src/types').MicroDef} */
const SILVER_REST = {
  caption: 'The silver half-cell: `Ag` atoms in the metal, `Ag^+` and `NO3^-` ions in the solution.',
  species: { ag: SP.ag, ag1: SP.ag1, no3: SP.no3 },
  init: { ag1: 9, no3: 9 },
  lattice: [{ species: 'ag', rows: 2, cols: 11 }],
};

/** @type {import('../../src/types').MicroDef} */
const SILVER_CATHODE = {
  caption: 'At the silver electrode (positive): `Ag^+` ions take one electron each and plate out as `Ag` atoms. The electrons come from copper, which is now being oxidised.',
  species: { ag: SP.ag, ag1: SP.ag1, no3: SP.no3 },
  init: { ag1: 9, no3: 9 },
  lattice: [{ species: 'ag', rows: 2, cols: 11 }],
  rules: [{ a: 'ag1', b: 'ag', out: ['ag', 'ag'], p: 0.5 }],
  sink: ['ag'],
};

export default defineExperiment({
  id: 'electrochemical-cells',
  title: 'Electrochemical cells',
  subtitle: 'Build a Daniell cell, measure its e.m.f., then swap in a silver half-cell and predict the new reading.',
  level: 'adv',
  field: 'physical',
  topics: ['electrochemistry', 'redox'],
  minutes: 50,
  difficulty: 2,
  symbol: 'Ec',
  objective: 'Set up zinc, copper and silver half-cells, measure the e.m.f. of two cells with a high-resistance voltmeter and compare the readings with values predicted from standard electrode potentials.',
  theory: [
    'A metal dipping into a solution of its own ions is a **half-cell**. An equilibrium such as `Zn^2+(aq) + 2e^- <=> Zn(s)` is set up on the metal surface, and how far it lies to each side gives the metal its **electrode potential**, E°.',
    'Joining two half-cells with a wire and a **salt bridge** makes a cell. The half-cell with the more negative E° releases electrons (oxidation, the negative electrode). They flow through the wire to the half-cell with the more positive E°, where reduction takes place.',
    'The cell e.m.f. under standard conditions (1.0 mol dm⁻³ solutions, 298 K) is **E°cell = E°(positive electrode) − E°(negative electrode)**. A high-resistance voltmeter draws almost no current, so it reads the full e.m.f.',
    'The salt bridge completes the circuit. Its ions move into the two solutions to keep each one electrically neutral. Potassium nitrate is used because its ions do not react with any of the solutions here.',
  ],
  equations: [
    'Zn^2+(aq) + 2e^- <=> Zn(s)',
    'Cu^2+(aq) + 2e^- <=> Cu(s)',
    'Ag^+(aq) + e^- <=> Ag(s)',
    'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
  ],
  safety: [
    'Silver nitrate solution is corrosive and stains skin and clothes black: wear gloves and eye protection, and wipe up drips at once.',
    'Copper(II) sulfate and zinc sulfate solutions are harmful and irritant, and both are toxic to aquatic life. Collect all three solutions for disposal: nothing goes down the sink.',
    'Handle the salt bridge strips with tongs or forceps, and use a fresh strip for each cell.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'znstrip', name: 'Zinc strip (cleaned)', formula: 'Zn', color: C.zinc, form: 'solid' },
    { id: 'custrip', name: 'Copper strip (cleaned)', formula: 'Cu', color: C.copper, form: 'solid' },
    { id: 'agstrip', name: 'Silver strip (cleaned)', formula: 'Ag', color: C.silver, form: 'solid' },
  ],
  tools: [
    { id: 'lead-black', name: 'Black lead (COM)', icon: 'tongs' },
    { id: 'lead-red', name: 'Red lead (V)', icon: 'tongs' },
  ],
  scene: [
    { id: 'meter', kind: 'meter', x: 150, label: 'Voltmeter', props: { title: 'Volts DC' }, state: { reading: '0.00', unit: 'V' } },
    { id: 'znb', kind: 'beaker', x: 315, label: 'Zinc sulfate', state: { level: 0.62, color: C.water } },
    { id: 'cub', kind: 'beaker', x: 465, label: 'Copper(II) sulfate', props: { labelRow: 1 }, state: { level: 0.62, color: C.cuso4 } },
    { id: 'agb', kind: 'beaker', x: 615, label: 'Silver nitrate', state: { level: 0.62, color: C.water } },
    { id: 'dish', kind: 'petri', x: 745, scale: 0.8, label: 'Salt bridges', props: { labelRow: 1 }, state: { level: 0.5, color: C.water, solid: 0.35, solidKind: 'strip', solidColor: '#f1efe6' } },
    { id: 'zn', kind: 'electrode', in: 'znb', label: 'Zinc', props: { side: 'left', metal: 'zinc', labelRow: 2 }, state: { visible: 0 } },
    { id: 'cu', kind: 'electrode', in: 'cub', label: 'Copper', props: { side: 'left', metal: 'copper', labelRow: 2 }, state: { visible: 0, dx: 25 } },
    { id: 'ag', kind: 'electrode', in: 'agb', label: 'Silver', props: { side: 'right', metal: 'silver', labelRow: 2 }, state: { visible: 0 } },
    { id: 'sb1', kind: 'saltBridge', props: { from: 'znb', to: 'cub' }, state: { visible: 0 } },
    { id: 'sb2', kind: 'saltBridge', props: { from: 'cub', to: 'agb' }, state: { visible: 0 } },
    // Electrons run from `from` to `to` when a wire is on.
    { id: 'wZnCom', kind: 'wire', props: { from: 'zn', to: 'meter', toPort: 'neg', color: BLACK }, state: { visible: 0 } },
    { id: 'wVCu', kind: 'wire', props: { from: 'meter', fromPort: 'pos', to: 'cu', color: RED }, state: { visible: 0 } },
    { id: 'wCuCom', kind: 'wire', props: { from: 'cu', to: 'meter', toPort: 'neg', color: BLACK }, state: { visible: 0 } },
    { id: 'wVAg', kind: 'wire', props: { from: 'meter', fromPort: 'pos', to: 'ag', color: RED }, state: { visible: 0 } },
  ],
  micro: ZINC_REST,
  steps: [
    {
      title: 'Stand the zinc strip in the zinc sulfate solution',
      detail: 'Each metal goes into a 1.0 mol dm⁻³ solution of **its own ions**. The strips have been rubbed with emery paper to remove the oxide layer, then rinsed.',
      hints: ['A half-cell is a metal in contact with a solution of its own ions.'],
      action: { type: 'add', reagent: 'znstrip', to: 'znb', amount: '1 strip' },
      effects: [{ on: 'zn', set: { visible: 1 }, over: 0.6 }, { sfx: 'click', delay: 0.4 }],
      observe: 'A grey zinc strip stands in colourless zinc sulfate solution. This is the zinc half-cell.',
      equation: 'Zn^2+(aq) + 2e^- <=> Zn(s)',
      wrong: [
        { if: 'add:znstrip>cub', say: 'Zinc placed straight into copper(II) sulfate reacts on the spot: copper plates onto the zinc and no electrons go through a wire. Keep each metal in a solution of its own ions.' },
        { if: 'add:znstrip>agb', say: 'Zinc would displace silver directly from silver nitrate. Each metal goes in a solution of its own ions.' },
      ],
    },
    {
      title: 'Stand the copper strip in the copper(II) sulfate solution',
      action: { type: 'add', reagent: 'custrip', to: 'cub', amount: '1 strip' },
      effects: [{ on: 'cu', set: { visible: 1 }, over: 0.6 }, { sfx: 'click', delay: 0.4 }],
      observe: 'A pink-brown copper strip stands in blue copper(II) sulfate solution: the copper half-cell.',
      equation: 'Cu^2+(aq) + 2e^- <=> Cu(s)',
      wrong: [
        { if: 'add:custrip>znb', say: 'Copper belongs in the copper(II) sulfate solution, with its own ions.' },
        { if: 'add:custrip>agb', say: 'Copper would react directly with silver nitrate. Put it in the copper(II) sulfate.' },
      ],
    },
    {
      title: 'Clip the black lead (COM) onto the zinc electrode',
      detail: 'A digital voltmeter shows a positive reading when its V terminal is joined to the positive electrode and COM to the negative one.',
      hints: ['Zinc is the more reactive metal: it gives up electrons more readily, so it becomes the negative electrode.'],
      action: { type: 'use', tool: 'lead-black', on: 'zn' },
      effects: [{ on: 'wZnCom', set: { visible: 1 }, over: 0.4 }, { sfx: 'click' }],
      observe: 'The black lead joins the zinc strip to the COM terminal.',
      wrong: [{ if: 'use:lead-black>cu', say: 'That would make the reading negative. COM goes to the electrode you expect to be negative: the more reactive metal, zinc.' }],
    },
    {
      title: 'Clip the red lead (V) onto the copper electrode',
      action: { type: 'use', tool: 'lead-red', on: 'cu' },
      effects: [{ on: 'wVCu', set: { visible: 1 }, over: 0.4 }, { sfx: 'click' }],
      observe: 'Both leads are connected, but the voltmeter still reads 0.00 V.',
      wrong: [{ if: 'use:lead-red>zn', say: 'The black lead is already on zinc. The red lead goes to the other electrode.' }],
    },
    {
      title: 'Explain the zero reading',
      action: {
        type: 'choose',
        prompt: 'Both electrodes are wired to the voltmeter, yet it reads 0.00 V. What is missing?',
        options: [
          'The solutions are too dilute to conduct',
          'The voltmeter leads are the wrong way round',
          'A path for ions between the two solutions, to complete the circuit',
          'A power supply to drive the current',
        ],
        answer: 2,
        feedback: [
          'Both solutions are 1.0 mol dm⁻³ and conduct very well.',
          'Reversed leads would give a negative reading, not zero.',
          null,
          'A cell is the source of the e.m.f. It needs no power supply.',
        ],
      },
      explain: 'Electrons can travel through the wire, but the circuit is only complete when ions can move between the two beakers. Without that, charge would build up in each solution and stop the reactions at once. The same thing happens if a salt bridge is lifted out of a working cell: the reading drops to zero.',
    },
    {
      title: 'Predict the e.m.f. of the zinc and copper cell',
      detail: 'E°(`Zn^2+`/Zn) = −0.76 V and E°(`Cu^2+`/Cu) = +0.34 V.',
      hints: ['Subtract the more negative E° from the more positive one.'],
      action: {
        type: 'input',
        prompt: 'Use E°cell = E°(positive electrode) − E°(negative electrode). What is E°cell for the zinc and copper cell?',
        answer: E_CU - E_ZN,
        tolerance: 0.01,
        unit: 'V',
        solution: 'E°cell = (+0.34) − (−0.76) = +1.10 V. Copper has the more positive E°, so it is the positive electrode.',
      },
    },
    {
      title: 'Join the two beakers with a salt bridge',
      detail: 'Click the dish. A strip of filter paper soaked in saturated potassium nitrate solution is lifted out with forceps and laid so that one end dips into each solution.',
      hints: ['The strips soaking in the dish provide the path for ions.'],
      action: { type: 'tap', item: 'dish' },
      effects: [
        { on: 'sb1', set: { visible: 1 }, over: 0.5 },
        { on: 'dish', set: { solid: 0.2 }, over: 0.4 },
        { on: 'meter', set: { reading: '1.09' }, over: 0.2, delay: 0.6 },
        { on: 'wZnCom', set: { on: 1 }, over: 0.3, delay: 0.6 },
        { on: 'wVCu', set: { on: 1 }, over: 0.3, delay: 0.6 },
        { sfx: 'beep', delay: 0.6 },
      ],
      settle: 2,
      observe: 'As soon as the salt bridge touches both solutions the voltmeter jumps to 1.09 V and holds steady.',
      explain: 'The yellow dots show the direction in which electrons are pushed through the external circuit: from zinc, through the meter, to copper. The voltmeter has a very high resistance, so only a tiny current actually flows.',
      micro: ZINC_ANODE,
    },
    {
      title: 'Record the cell e.m.f.',
      detail: 'Click the voltmeter to record its reading.',
      action: { type: 'measure', item: 'meter' },
      record: [{ label: 'E cell, Zn/Cu', value: 1.09, unit: 'V' }],
      observe: 'Zinc and copper cell: 1.09 V, with copper positive. This is very close to the predicted 1.10 V.',
      equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
      explain: 'Small differences from E°cell are normal: the temperature is not exactly 298 K and the solutions are not perfectly ideal.',
    },
    {
      title: 'Identify the electrodes',
      action: {
        type: 'choose',
        prompt: 'Which description of the working zinc and copper cell is correct?',
        options: [
          'Copper is the anode; electrons flow through the wire from copper to zinc',
          'Zinc is the cathode, where `Zn^2+` ions are reduced; electrons flow from zinc to copper',
          'Electrons flow through the salt bridge from zinc to copper',
          'Zinc is the anode, where oxidation happens; electrons flow through the wire from zinc to copper',
        ],
        answer: 3,
        feedback: [
          'Copper has the more positive E°, so reduction happens there. It receives electrons.',
          'The direction is right, but zinc atoms lose electrons: that is oxidation, which happens at the anode.',
          'Only ions move through the salt bridge. Electrons travel in the metal wire.',
          null,
        ],
      },
      explain: 'Oxidation at the anode: `Zn(s) -> Zn^2+(aq) + 2e^-`. Reduction at the cathode: `Cu^2+(aq) + 2e^- -> Cu(s)`. In a cell the anode is the negative electrode.',
      micro: COPPER_CATHODE,
    },
    {
      title: 'Stand the silver strip in the silver nitrate solution',
      detail: 'Now replace the zinc half-cell with a silver one. Copper will be paired with a less reactive metal this time.',
      action: { type: 'add', reagent: 'agstrip', to: 'agb', amount: '1 strip' },
      effects: [{ on: 'ag', set: { visible: 1 }, over: 0.6 }, { sfx: 'click', delay: 0.4 }],
      observe: 'A bright silver strip stands in colourless silver nitrate solution: the silver half-cell.',
      equation: 'Ag^+(aq) + e^- <=> Ag(s)',
      micro: SILVER_REST,
      wrong: [{ if: 'add:agstrip>cub', say: 'Silver goes in the silver nitrate solution, with its own ions.' }],
    },
    {
      title: 'Predict the e.m.f. of the copper and silver cell',
      detail: 'E°(`Cu^2+`/Cu) = +0.34 V and E°(`Ag^+`/Ag) = +0.80 V.',
      hints: ['Both values are positive. The cell e.m.f. is still the difference between them.'],
      action: {
        type: 'input',
        prompt: 'What is E°cell for a cell made from the copper and silver half-cells?',
        answer: E_AG - E_CU,
        tolerance: 0.025,
        unit: 'V',
        solution: 'E°cell = (+0.80) − (+0.34) = +0.46 V. The value is not doubled for the two `Ag^+` ions in the equation: E° does not depend on how many electrons are transferred.',
      },
    },
    {
      title: 'Predict the polarity',
      action: {
        type: 'choose',
        prompt: 'In the copper and silver cell, which electrode will be negative?',
        options: [
          'Copper, because its E° is less positive than that of silver, so copper is oxidised',
          'Silver, because it is the less reactive metal',
          'Copper again, because copper is always the positive electrode',
          'Neither: both E° values are positive, so no current flows',
        ],
        answer: 0,
        feedback: [
          null,
          'The less reactive metal holds on to its electrons: its ions are reduced, which makes it the positive electrode.',
          'Copper was positive when paired with zinc. Polarity depends on the other half-cell.',
          'Only the difference between the two E° values matters, not their signs.',
        ],
      },
      explain: 'The half-cell with the more positive E° is reduced. Next to silver (+0.80 V), copper (+0.34 V) is the one that gives up electrons, so it changes from positive electrode to negative electrode.',
    },
    {
      title: 'Bridge the copper and silver beakers with a fresh strip',
      detail: 'Click the dish again. The old strip is thrown away: it carries zinc and copper ions. Potassium nitrate is essential here, because a chloride bridge would precipitate silver chloride.',
      action: { type: 'tap', item: 'dish' },
      effects: [
        { on: 'sb1', set: { visible: 0 }, over: 0.4 },
        { on: 'meter', set: { reading: '0.00' }, over: 0.2 },
        { on: 'wZnCom', set: { on: 0 }, over: 0.2 },
        { on: 'wVCu', set: { on: 0 }, over: 0.2 },
        { on: 'sb2', set: { visible: 1 }, over: 0.5, delay: 0.5 },
        { on: 'dish', set: { solid: 0.1 }, over: 0.4 },
      ],
      observe: 'With the first bridge lifted out the reading falls to 0.00 V. A fresh bridge now links the copper and silver half-cells.',
    },
    {
      title: 'Move the red lead (V) to the silver electrode',
      hints: ['The V terminal goes to the electrode you predicted to be positive.'],
      action: { type: 'use', tool: 'lead-red', on: 'ag' },
      effects: [
        { on: 'wVCu', set: { visible: 0 }, over: 0.3 },
        { on: 'wVAg', set: { visible: 1 }, over: 0.4, delay: 0.2 },
        { sfx: 'click', delay: 0.3 },
      ],
      observe: 'The red lead is now on silver. The copper electrode is free for the black lead.',
      wrong: [{ if: 'use:lead-black>cu', say: 'Move the red lead off the copper electrode first.' }],
    },
    {
      title: 'Move the black lead (COM) from zinc to the copper electrode',
      action: { type: 'use', tool: 'lead-black', on: 'cu' },
      effects: [
        { on: 'wZnCom', set: { visible: 0 }, over: 0.3 },
        { on: 'wCuCom', set: { visible: 1 }, over: 0.4, delay: 0.2 },
        { on: 'meter', set: { reading: '0.45' }, over: 0.2, delay: 0.7 },
        { on: 'wCuCom', set: { on: 1 }, over: 0.3, delay: 0.7 },
        { on: 'wVAg', set: { on: 1 }, over: 0.3, delay: 0.7 },
        { sfx: 'beep', delay: 0.7 },
      ],
      settle: 2,
      observe: 'The voltmeter reads +0.45 V with COM on copper: copper is now the negative electrode.',
      equation: 'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
      explain: 'Electrons are now pushed from copper to silver. The same copper half-cell that was reduced next to zinc is oxidised next to silver.',
      micro: SILVER_CATHODE,
      wrong: [{ if: 'use:lead-black>ag', say: 'The red lead is on silver. COM goes to the other electrode of this cell: copper.' }],
    },
    {
      title: 'Record the e.m.f. of the copper and silver cell',
      action: { type: 'measure', item: 'meter' },
      record: [{ label: 'E cell, Cu/Ag', value: 0.45, unit: 'V' }],
      observe: 'Copper and silver cell: 0.45 V, with silver positive. The prediction was 0.46 V.',
    },
    {
      title: 'Combine your results',
      detail: 'Electrode potentials are measured on one scale, so cell e.m.f. values add up along it.',
      hints: ['Zinc to copper, then copper to silver: the two steps together span zinc to silver.'],
      action: {
        type: 'input',
        prompt: 'Use your two measured values to predict the reading of a cell made from the zinc and silver half-cells.',
        answer: (d) => d['E cell, Zn/Cu'] + d['E cell, Cu/Ag'],
        tolerance: 0.015,
        unit: 'V',
        solution: 'E(Zn/Ag) = E(Zn/Cu) + E(Cu/Ag) = 1.09 + 0.45 = 1.54 V. From the data book: (+0.80) − (−0.76) = 1.56 V. Zinc would be the negative electrode.',
      },
    },
  ],
  wrong: [
    { if: 'tap:dish', say: 'The salt bridge goes in when both half-cells and the voltmeter leads are ready.' },
    { if: 'tap:meter', say: 'There is no new reading to record yet.' },
    { if: 'add:agstrip>znb', say: 'Silver goes in the silver nitrate solution, with its own ions.' },
  ],
  summary: [
    'A half-cell is a metal in a solution of its own ions. Two half-cells, a wire and a salt bridge make a cell.',
    'E°cell = E°(positive electrode) − E°(negative electrode): 1.10 V for zinc and copper, 0.46 V for copper and silver.',
    'The half-cell with the more negative E° is oxidised. Electrons flow from it through the wire; ions move through the salt bridge.',
    'Copper is the positive electrode next to zinc but the negative electrode next to silver: polarity depends on the pair.',
    'Use a high-resistance voltmeter so that almost no current is drawn, and a fresh potassium nitrate bridge for each cell.',
  ],
  cover: 8,
});
