// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const CU_BLUE = 'rgba(52,138,228,0.72)';
const CU_FADING = 'rgba(112,176,234,0.52)';
const CU_ALMOST_GONE = 'rgba(176,210,236,0.30)';
const CU_NITRATE_FAINT = 'rgba(150,200,238,0.32)';
const CU_NITRATE = 'rgba(70,160,228,0.58)';
const DARK_COPPER = '#6e3a24';
const DARK_SILVER = '#7c8088';

const ION = {
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  zn2: { label: 'Zn^2+', color: '#cfd8e2', r: 10 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
};

export default defineExperiment({
  id: 'displacement-reactions',
  title: 'Displacement reactions of metals',
  subtitle: 'Watch a more reactive metal push a less reactive one out of its salt solution.',
  level: 'hs',
  field: 'inorganic',
  topics: ['metals', 'redox'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Zn',
  objective: 'Find out which of zinc, copper and silver can displace which from solutions of their salts, write ionic equations for the reactions and use them to place the three metals in order of reactivity.',
  theory: [
    'A more reactive metal **displaces** a less reactive metal from a solution of its salt. The more reactive metal goes into solution as ions; the less reactive metal comes out of solution as the solid element.',
    'Displacement is a **redox** reaction. Atoms of the more reactive metal lose electrons (oxidation) and the ions of the less reactive metal gain them (reduction). The other ion in the salt, such as sulfate or nitrate, takes no part: it is a **spectator ion** and is left out of the ionic equation.',
    'If the metal you add is the less reactive of the pair, nothing happens. A set of such tests therefore puts metals in order: the metal that displaces all the others is at the top of the reactivity series.',
  ],
  equations: [
    'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
  ],
  safety: [
    'Silver nitrate solution is an irritant and stains skin and clothes black: wear gloves and wipe up spills at once.',
    'Copper(II) sulfate and zinc sulfate solutions are harmful if swallowed, irritate eyes and are toxic to water life: collect the waste, do not pour it down the sink.',
    'Wear eye protection throughout and wash your hands at the end.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'cuso4', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '0.2 M', color: CU_BLUE, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'agno3', name: 'Silver nitrate', formula: 'AgNO3', conc: '0.1 M', color: C.water, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'znso4', name: 'Zinc sulfate', formula: 'ZnSO4', conc: '0.2 M', color: C.water, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'zn', name: 'Zinc strip', formula: 'Zn', color: C.zinc, form: 'solid' },
    { id: 'cu', name: 'Copper wire coil', formula: 'Cu', color: C.copper, form: 'solid' },
  ],
  scene: [
    { id: 'a', kind: 'beaker', x: 340, scale: 0.85, label: 'Beaker A' },
    { id: 'thermo', kind: 'thermometer', in: 'a' },
    { id: 'b', kind: 'beaker', x: 500, scale: 0.85, label: 'Beaker B' },
    { id: 'c', kind: 'beaker', x: 660, scale: 0.85, label: 'Beaker C' },
  ],
  micro: {
    caption: 'Copper(II) sulfate solution: blue `Cu^2+` ions and `SO4^2-` ions moving freely in water.',
    species: { cu2: ION.cu2, so4: ION.so4 },
    init: {},
  },
  steps: [
    {
      title: 'Pour 40 mL of copper(II) sulfate solution into beaker A',
      action: { type: 'add', reagent: 'cuso4', to: 'a', amount: '40 mL' },
      effects: [{ on: 'a', set: { level: 0.45, color: CU_BLUE, label: 'A: copper(II) sulfate' }, over: 1 }],
      observe: 'A clear blue solution. The thermometer reads 21.0 °C.',
      explain: 'The blue colour is the hydrated copper(II) ion, `Cu^2+(aq)`.',
      microAdd: { cu2: 8, so4: 8 },
      record: [{ label: 'Start temperature in A', value: 21.0, unit: '°C' }],
    },
    {
      title: 'Predict what zinc will do',
      action: {
        type: 'choose',
        prompt: 'Zinc is more reactive than copper. What do you expect when a zinc strip stands in copper(II) sulfate solution?',
        options: [
          'Nothing: a metal cannot react with a salt',
          'Bubbles of hydrogen form on the zinc',
          'Copper coats the zinc and the blue colour fades',
          'The zinc turns blue and the solution turns grey',
        ],
        answer: 2,
        feedback: [
          'A metal can react with a salt solution if it is more reactive than the metal in the salt.',
          'Hydrogen comes from acids. There is no acid here.',
          null,
          'Think about which metal ends up as a solid and which ends up as ions in solution.',
        ],
      },
      explain: 'Zinc atoms give electrons to `Cu^2+` ions. Copper metal forms and colourless `Zn^2+` ions replace the blue `Cu^2+` ions.',
    },
    {
      title: 'Stand a clean zinc strip in beaker A',
      detail: 'Rub the strip with emery paper first: the reaction needs bare metal, not a layer of oxide.',
      action: { type: 'add', reagent: 'zn', to: 'a', amount: '1 strip' },
      effects: [
        { on: 'a', set: { solid: 0.75, solidKind: 'strip', solidColor: C.zinc }, over: 0.6 },
        { on: 'a', set: { coat: 0.35, coatColor: DARK_COPPER }, over: 2.4, delay: 0.7 },
        { on: 'a', set: { color: 'rgba(66,146,230,0.68)' }, over: 2.4, delay: 0.7 },
      ],
      observe: 'Within seconds the grey zinc darkens where it is under the solution: a brown-black deposit is forming.',
      equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
      explain: 'Freshly deposited copper is so finely divided that it looks almost black. It turns pink-brown as it builds up.',
      micro: {
        caption: 'Each `Zn` atom passes two electrons to a `Cu^2+` ion. The zinc dissolves as `Zn^2+`; the copper atom sticks to the strip. `SO4^2-` ions only watch.',
        species: {
          zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
          cu2: ION.cu2,
          zn2: ION.zn2,
          cu0: { label: 'Cu', color: '#c0703a', r: 12 },
          so4: ION.so4,
        },
        init: { cu2: 8, so4: 8 },
        lattice: [{ species: 'zn', rows: 2, cols: 7 }],
        rules: [{ a: 'zn', b: 'cu2', out: ['zn2', 'cu0'], p: 0.7 }],
        sink: ['cu0'],
      },
    },
    {
      title: 'Pour 40 mL of silver nitrate solution into beaker B',
      action: { type: 'add', reagent: 'agno3', to: 'b', amount: '40 mL' },
      effects: [{ on: 'b', set: { level: 0.45, color: C.water, label: 'B: silver nitrate' }, over: 1 }],
      observe: 'A colourless solution.',
      safety: 'Silver nitrate stains skin black after a few hours in the light. Keep your gloves on.',
    },
    {
      title: 'Hang a coil of clean copper wire in beaker B',
      action: { type: 'add', reagent: 'cu', to: 'b', amount: '1 coil' },
      effects: [
        { on: 'b', set: { solid: 0.75, solidKind: 'coil', solidColor: C.copper }, over: 0.6 },
        { on: 'b', set: { coat: 0.3, coatColor: DARK_SILVER }, over: 2.4, delay: 0.7 },
        { on: 'b', set: { color: CU_NITRATE_FAINT }, over: 2.4, delay: 1 },
      ],
      observe: 'The copper goes grey and fuzzy almost at once, and tiny glittering crystals start to grow from the wire.',
      equation: 'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
      explain: 'Copper is more reactive than silver, so copper atoms give electrons to `Ag^+` ions. Each copper atom has two electrons to give, and each `Ag^+` needs only one.',
      micro: {
        caption: 'One `Cu` atom gives one electron to each of two `Ag^+` ions. Two silver atoms are deposited and a blue `Cu^2+` ion goes into solution. `NO3^-` ions are spectators.',
        species: {
          cu: { label: 'Cu', color: '#c0703a', r: 12 },
          ag: { label: 'Ag^+', color: '#aeb8c4', r: 10 },
          cu2: ION.cu2,
          ag0: { label: 'Ag', color: '#e6e9ee', r: 12 },
          no3: { label: 'NO3^-', color: '#8fd0a0', r: 12 },
        },
        init: { ag: 12, no3: 12 },
        lattice: [{ species: 'cu', rows: 2, cols: 7 }],
        rules: [{ a: 'cu', b: 'ag', also: 'ag', out: ['cu2', 'ag0', 'ag0'], p: 0.6 }],
        sink: ['ag0'],
      },
    },
    {
      title: 'Pour 40 mL of zinc sulfate solution into beaker C',
      action: { type: 'add', reagent: 'znso4', to: 'c', amount: '40 mL' },
      effects: [{ on: 'c', set: { level: 0.45, color: C.water, label: 'C: zinc sulfate' }, over: 1 }],
      observe: 'A colourless solution.',
    },
    {
      title: 'Predict what copper will do in zinc sulfate',
      action: {
        type: 'choose',
        prompt: 'Beaker A showed that zinc displaces copper. What will happen when copper is put into zinc sulfate solution?',
        options: [
          'No reaction: copper is less reactive than zinc',
          'Zinc coats the copper and the solution turns blue',
          'The copper dissolves and the solution turns blue',
          'A white precipitate forms',
        ],
        answer: 0,
        feedback: [
          null,
          'That would be the reverse of the reaction in beaker A. A displacement only goes one way.',
          'For copper to dissolve, something must take its electrons. `Zn^2+` ions cannot: zinc holds on to its ion form more strongly than copper does.',
          'No insoluble compound can form from these ions.',
        ],
      },
      explain: 'A less reactive metal cannot displace a more reactive one.',
    },
    {
      title: 'Hang a coil of copper wire in beaker C',
      action: { type: 'add', reagent: 'cu', to: 'c', amount: '1 coil' },
      effects: [{ on: 'c', set: { solid: 0.75, solidKind: 'coil', solidColor: C.copper }, over: 0.6 }],
      observe: 'No change. The copper stays bright and the solution stays colourless.',
      explain: 'Copper atoms cannot give electrons to `Zn^2+` ions, so nothing happens.',
      micro: {
        caption: 'Copper in zinc sulfate: `Zn^2+` ions hit the copper but cannot take electrons from it. No reaction.',
        species: {
          cu: { label: 'Cu', color: '#c0703a', r: 12 },
          zn2: ION.zn2,
          so4: ION.so4,
        },
        init: { zn2: 8, so4: 8 },
        lattice: [{ species: 'cu', rows: 2, cols: 7 }],
      },
    },
    {
      title: 'Leave the three beakers for 15 minutes',
      detail: 'Displacement on a strip is slow because it only happens at the metal surface. Do not stir: you want to see the deposits grow.',
      action: { type: 'wait', label: 'Wait 15 minutes' },
      effects: [
        { on: 'a', set: { color: CU_ALMOST_GONE, coat: 1, coatColor: C.copper, temp: 24.5 }, over: 2.6 },
        { on: 'a', set: { ppt: 0.12, pptColor: C.copper }, over: 1.6, delay: 1.2 },
        { on: 'b', set: { color: CU_NITRATE, coat: 1, coatColor: C.silver }, over: 2.6 },
        { on: 'b', set: { ppt: 0.1, pptColor: C.silver }, over: 1.6, delay: 1.4 },
      ],
      observe: 'A: the blue has almost gone, the zinc is covered in pink-brown copper and some has fallen to the bottom. B: silver-grey crystals cover the wire and the solution has turned blue. C: no change.',
      explain: 'In A, blue `Cu^2+` ions have been replaced by colourless `Zn^2+` ions. In B, colourless `Ag^+` ions have been replaced by blue `Cu^2+` ions.',
    },
    {
      title: 'Read the thermometer in beaker A',
      detail: 'Click the thermometer.',
      action: { type: 'measure', item: 'thermo' },
      record: [{ label: 'Final temperature in A', value: 24.5, unit: '°C' }],
      observe: 'The temperature in A has risen from 21.0 °C to 24.5 °C.',
      explain: 'Displacement reactions are exothermic. With zinc powder instead of a strip the rise is much bigger, because the reaction is faster and loses less heat.',
    },
    {
      title: 'Explain the colour in beaker B',
      action: {
        type: 'choose',
        prompt: 'Beaker B started colourless. Why is the solution blue now?',
        options: [
          'Silver ions are blue when they are concentrated',
          'Nitrate ions have turned blue',
          'The copper wire has dyed the water',
          'Copper atoms have become `Cu^2+` ions in solution',
        ],
        answer: 3,
        feedback: [
          'Silver ions are colourless, and there are fewer of them now than at the start.',
          'Nitrate ions are spectators: they are unchanged and colourless.',
          'Copper metal does not dissolve in water. It has to lose electrons first.',
          null,
        ],
      },
      explain: 'Each copper atom that reacts becomes a `Cu^2+` ion, the same blue ion that is in copper(II) sulfate solution.',
    },
    {
      title: 'Put the three metals in order',
      action: {
        type: 'choose',
        prompt: 'Zinc displaced copper, copper displaced silver, and copper did not displace zinc. What is the order of reactivity, most reactive first?',
        options: ['Silver, copper, zinc', 'Zinc, copper, silver', 'Copper, zinc, silver', 'Zinc, silver, copper'],
        answer: 1,
        feedback: [
          'That is the order backwards: the metal that is displaced is the less reactive one.',
          null,
          'Copper failed to displace zinc, so copper cannot be above zinc.',
          'Copper displaced silver, so copper is above silver.',
        ],
      },
      explain: 'Zn > Cu > Ag. Zinc would also displace silver from silver nitrate.',
    },
    {
      title: 'Count the electrons',
      action: {
        type: 'input',
        prompt: 'In beaker B, `Cu -> Cu^2+ + 2e^-` and `Ag^+ + e^- -> Ag`. How many moles of silver are deposited when 0.010 mol of copper dissolves?',
        answer: 0.02,
        unit: 'mol',
        solution: 'Each copper atom loses 2 electrons and each silver ion gains 1, so 1 mol of Cu deposits 2 mol of Ag. 0.010 × 2 = 0.020 mol of silver (about 2.2 g from only 0.64 g of copper).',
      },
      explain: 'The electrons lost must equal the electrons gained. That is why the ionic equation has `2Ag^+` for every `Cu`.',
    },
  ],
  wrong: [
    { if: 'add:zn>b', say: 'Zinc would displace silver too, but that is not one of today\'s tests. Beaker B is for copper wire.' },
    { if: 'add:zn>c', say: 'Zinc in zinc sulfate tells you nothing. Beaker C tests copper against zinc ions.' },
    { if: 'add:cu>a', say: 'Copper in copper(II) sulfate cannot show a displacement. Beaker A is for the zinc strip.' },
    { if: 'add:agno3>a', say: 'Keep the solutions separate: one salt solution per beaker.' },
    { if: 'add:cuso4>*', say: 'The copper(II) sulfate belongs in beaker A only.' },
  ],
  summary: [
    'A more reactive metal displaces a less reactive metal from a solution of its salt.',
    'Zinc + copper(II) sulfate: the blue fades and pink-brown copper is deposited. Copper + silver nitrate: silver crystals grow and the solution turns blue.',
    'Copper does not react with zinc sulfate, so the order of reactivity is Zn > Cu > Ag.',
    'The reactive metal is oxidised (loses electrons); the ion of the less reactive metal is reduced (gains electrons). Spectator ions are left out of the ionic equation.',
  ],
  cover: 9,
});
