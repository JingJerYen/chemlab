// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const PALE_GREEN = 'rgba(184,220,172,0.40)';

const SPECIES = {
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
  h2: { label: 'H2', color: '#f2f4f8', r: 9 },
};

/**
 * Particle view for one metal in the acid.
 * @param {string} sym metal symbol
 * @param {string} ion formula of its ion
 * @param {string} color colour of the atoms
 * @param {number} p chance that a collision reacts (0 = no reaction)
 * @param {string} caption
 * @returns {import('../../src/types').MicroDef}
 */
function metalView(sym, ion, color, p, caption) {
  return {
    caption,
    species: {
      ...SPECIES,
      m: { label: sym, color, r: 12 },
      mi: { label: ion, color: '#c9a6ff', r: 10 },
    },
    init: { h: 12, cl: 12 },
    lattice: [{ species: 'm', rows: 2, cols: 7 }],
    rules: p > 0 ? [{ a: 'm', b: 'h', also: 'h', out: ['mi', 'h2'], p }] : [],
    rise: ['h2'],
  };
}

/** Pour the same volume of acid into one tube. */
function acid(tube, name, first) {
  return {
    title: `Pour 5 mL of dilute hydrochloric acid into the ${name} tube`,
    detail: first
      ? 'A fair test needs the **same volume and concentration** of acid in every tube, so that the metal is the only thing that changes.'
      : undefined,
    action: /** @type {const} */ ({ type: 'add', reagent: 'hcl', to: tube, amount: '5 mL' }),
    effects: [{ on: tube, set: { level: 0.5, color: C.acid }, over: 0.7 }],
    observe: first ? 'Colourless acid, a little under halfway up the tube.' : undefined,
    settle: 0.5,
    ...(first ? { microAdd: { h: 10, cl: 10 } } : {}),
  };
}

export default defineExperiment({
  id: 'reactivity-series',
  title: 'Metals and acid: a reactivity series',
  subtitle: 'Compare how fast magnesium, zinc, iron and copper react with dilute hydrochloric acid.',
  level: 'hs',
  field: 'inorganic',
  topics: ['metals', 'redox'],
  minutes: 35,
  difficulty: 1,
  symbol: 'Mg',
  objective: 'Place magnesium, zinc, iron and copper in order of reactivity by comparing how vigorously each reacts with dilute hydrochloric acid, and identify the gas given off.',
  theory: [
    'Many metals react with dilute acids to give a **salt** and **hydrogen**: metal + acid → salt + hydrogen. With hydrochloric acid the salt is a chloride.',
    'The reaction is a **redox** reaction. Each metal atom loses electrons (it is oxidised) and becomes a positive ion, for example `Mg -> Mg^2+ + 2e^-`. Hydrogen ions from the acid gain those electrons (they are reduced) and pair up as hydrogen gas: `2H^+ + 2e^- -> H2`.',
    'The more easily a metal loses electrons, the faster it reacts. Listing metals from the most to the least vigorous gives a **reactivity series**. Metals below hydrogen in the series, such as copper, cannot give electrons to `H^+` ions and do not react with dilute acids at all.',
  ],
  equations: [
    'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
    'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
    'Fe(s) + 2HCl(aq) -> FeCl2(aq) + H2(g)',
  ],
  safety: [
    'Dilute hydrochloric acid is an irritant: wear eye protection and rinse splashes off skin straight away.',
    'Hydrogen is extremely flammable. Only test a test-tube quantity and keep the splint away from the rack until you are ready.',
    'Magnesium ribbon is flammable and the magnesium tube gets hot: hold tubes near the top and point them away from faces.',
    'Tie back long hair before lighting a splint.',
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '2 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'mg', name: 'Magnesium ribbon', formula: 'Mg', color: C.magnesium, form: 'solid', hazards: ['flammable'] },
    { id: 'zn', name: 'Zinc granules', formula: 'Zn', color: C.zinc, form: 'solid' },
    { id: 'fe', name: 'Iron filings', formula: 'Fe', color: C.iron, form: 'powder' },
    { id: 'cu', name: 'Copper turnings', formula: 'Cu', color: C.copper, form: 'solid' },
  ],
  tools: ['splint-lit', 'splint-glow'],
  scene: [
    { id: 'rack', kind: 'rack', x: 500, props: { slots: 4 } },
    { id: 'tMg', kind: 'testTube', on: 'rack', label: 'magnesium tube', state: { label: 'Magnesium' } },
    { id: 'tZn', kind: 'testTube', on: 'rack', label: 'zinc tube', state: { label: 'Zinc' } },
    { id: 'tFe', kind: 'testTube', on: 'rack', label: 'iron tube', state: { label: 'Iron' } },
    { id: 'tCu', kind: 'testTube', on: 'rack', label: 'copper tube', state: { label: 'Copper' } },
  ],
  micro: {
    caption: 'Dilute hydrochloric acid is fully ionised: `H^+` ions and `Cl^-` ions move freely in the water.',
    species: SPECIES,
    init: {},
  },
  steps: [
    acid('tMg', 'magnesium', true),
    acid('tZn', 'zinc', false),
    acid('tFe', 'iron', false),
    acid('tCu', 'copper', false),
    {
      title: 'Predict the most vigorous reaction',
      action: {
        type: 'choose',
        prompt: 'You are about to add a small piece of each metal to its tube. Which metal do you expect to react fastest?',
        options: ['Copper', 'Iron', 'Magnesium', 'Zinc'],
        answer: 2,
        feedback: [
          'Copper is used for water pipes and coins because it is so unreactive.',
          'Iron does react with acids, but only slowly.',
          null,
          'Zinc reacts steadily, but one of the others is faster.',
        ],
      },
      explain: 'Magnesium loses its two outer electrons most easily of the four, so it should react fastest.',
    },
    {
      title: 'Drop a few copper turnings into the copper tube',
      detail: 'Use a similar amount of each metal. Watch the surface of the metal closely for bubbles.',
      action: { type: 'add', reagent: 'cu', to: 'tCu', amount: 'a few turnings' },
      effects: [{ on: 'tCu', set: { solid: 0.4, solidKind: 'chunks', solidColor: C.copper }, over: 0.6 }],
      observe: 'Nothing happens. The copper stays shiny pink-brown and no bubbles form.',
      explain: 'Copper is below hydrogen in the reactivity series: it cannot give electrons to `H^+` ions.',
      micro: metalView('Cu', 'Cu^2+', C.copper, 0, 'Copper: `H^+` ions collide with the copper atoms and simply bounce off. No electrons are transferred.'),
    },
    {
      title: 'Add a spatula of iron filings to the iron tube',
      action: { type: 'add', reagent: 'fe', to: 'tFe', amount: '1 spatula' },
      effects: [
        { on: 'tFe', set: { solid: 0.35, solidKind: 'powder', solidColor: C.iron }, over: 0.6 },
        { on: 'tFe', set: { bubbles: 0.14 }, over: 1.5, delay: 0.8 },
      ],
      observe: 'A slow stream of tiny bubbles rises from the iron.',
      equation: 'Fe(s) + 2HCl(aq) -> FeCl2(aq) + H2(g)',
      explain: 'Iron reacts, but slowly. The salt formed is iron(II) chloride.',
      micro: metalView('Fe', 'Fe^2+', C.iron, 0.12, 'Iron: only a few collisions are successful, so hydrogen forms slowly.'),
    },
    {
      title: 'Add two zinc granules to the zinc tube',
      action: { type: 'add', reagent: 'zn', to: 'tZn', amount: '2 granules' },
      effects: [
        { on: 'tZn', set: { solid: 0.4, solidKind: 'granules', solidColor: C.zinc }, over: 0.6 },
        { on: 'tZn', set: { bubbles: 0.45 }, over: 1.2, delay: 0.6 },
      ],
      observe: 'A steady stream of bubbles comes off the zinc.',
      equation: 'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
      explain: 'Zinc is more reactive than iron: it gives up electrons to `H^+` ions more readily.',
      micro: metalView('Zn', 'Zn^2+', C.zinc, 0.4, 'Zinc: a zinc atom gives two electrons to two `H^+` ions. It becomes `Zn^2+` and the hydrogen atoms pair up as `H2`.'),
    },
    {
      title: 'Add a 2 cm strip of magnesium ribbon to the magnesium tube',
      detail: 'Clean ribbon is silvery. A dull grey coating of oxide can be rubbed off with emery paper first.',
      action: { type: 'add', reagent: 'mg', to: 'tMg', amount: '2 cm' },
      effects: [
        { on: 'tMg', set: { solid: 0.45, solidKind: 'ribbon', solidColor: C.magnesium }, over: 0.5 },
        { on: 'tMg', set: { bubbles: 1, foam: 0.25, foamColor: '#f4f8fb' }, over: 0.8, delay: 0.4 },
      ],
      observe: 'Vigorous fizzing straight away. The ribbon is pushed around by the bubbles and the tube gets warm.',
      equation: 'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
      explain: 'Magnesium is the most reactive of the four. The reaction is exothermic, which is why the tube warms up.',
      micro: metalView('Mg', 'Mg^2+', C.magnesium, 1, 'Magnesium: almost every collision works. `Mg` atoms become `Mg^2+` ions and `H2` molecules bubble away. `Cl^-` ions are spectators.'),
    },
    {
      title: 'Hold a burning splint at the mouth of the magnesium tube',
      detail: 'The gas is less dense than air, so it collects at the top of the tube. Bring the flame to the mouth; do not push the splint into the liquid.',
      hints: ['Which splint tests for the gas made when a metal reacts with an acid?', 'A flammable gas needs a flame to show itself.'],
      action: { type: 'use', tool: 'splint-lit', on: 'tMg' },
      effects: [
        { on: 'tMg', set: { fire: 0.3, fireColor: '#ffd9a0' }, over: 0.12 },
        { flash: '#fff3d6' },
        { sfx: 'pop' },
        { shake: 0.4 },
        { on: 'tMg', set: { fire: 0 }, over: 0.5, delay: 0.25 },
      ],
      observe: 'The gas burns with a **squeaky pop**.',
      equation: '2H2(g) + O2(g) -> 2H2O(g)',
      explain: 'The pop is a small explosion of hydrogen mixed with air. This is the standard test for hydrogen.',
    },
    {
      title: 'Name the gas',
      action: {
        type: 'choose',
        prompt: 'A burning splint gave a squeaky pop. Which gas is given off when these metals react with the acid?',
        options: ['Oxygen', 'Hydrogen', 'Carbon dioxide', 'Chlorine'],
        answer: 1,
        feedback: [
          'Oxygen relights a glowing splint. It does not pop.',
          null,
          'Carbon dioxide puts a burning splint out.',
          'Chlorine is a green gas that bleaches damp litmus paper. The chloride ions stay in solution here.',
        ],
      },
      explain: 'Metal + acid → salt + hydrogen. The chloride ions stay dissolved as the salt.',
    },
    {
      title: 'Leave the rack for three minutes and compare the tubes',
      detail: 'Compare the **rate of bubbling** and how much of each metal is left.',
      action: { type: 'wait', label: 'Wait 3 minutes' },
      effects: [
        { on: 'tMg', set: { solid: 0, bubbles: 0, foam: 0 }, over: 1.8 },
        { on: 'tZn', set: { solid: 0.3, bubbles: 0.4 }, over: 2 },
        { on: 'tFe', set: { color: PALE_GREEN, solid: 0.32 }, over: 2.5 },
      ],
      observe: 'Magnesium: all gone, fizzing has stopped. Zinc: still bubbling steadily. Iron: slow bubbles, and the solution is turning very pale green. Copper: no change.',
      explain: 'The pale green colour is iron(II) ions, `Fe^2+(aq)`. Magnesium chloride and zinc chloride solutions are colourless.',
      record: [
        { label: 'Magnesium', value: 'vigorous fizzing, metal used up' },
        { label: 'Zinc', value: 'steady bubbling' },
        { label: 'Iron', value: 'slow bubbling, pale green solution' },
        { label: 'Copper', value: 'no reaction' },
      ],
    },
    {
      title: 'Put the metals in order',
      action: {
        type: 'choose',
        prompt: 'Use your observations. Which list runs from the most reactive metal to the least reactive?',
        options: [
          'Zinc, magnesium, iron, copper',
          'Copper, iron, zinc, magnesium',
          'Magnesium, iron, zinc, copper',
          'Magnesium, zinc, iron, copper',
        ],
        answer: 3,
        feedback: [
          'Compare the first two again: which tube fizzed more violently and finished first?',
          'That is the right order backwards: this list starts with the metal that did nothing.',
          'Zinc bubbled steadily but iron only slowly, so zinc is the more reactive of those two.',
          null,
        ],
      },
      explain: 'Faster bubbling means the metal loses electrons more easily: Mg > Zn > Fe > (H) > Cu.',
    },
    {
      title: 'Write the equation',
      action: {
        type: 'choose',
        prompt: 'Word equation: magnesium + hydrochloric acid → magnesium chloride + hydrogen. Which symbol equation is correct and balanced?',
        options: [
          '`Mg + HCl -> MgCl + H`',
          '`Mg + 2HCl -> MgCl2 + 2H2`',
          '`Mg + 2HCl -> MgCl2 + H2`',
          '`2Mg + 2HCl -> 2MgCl + H2`',
        ],
        answer: 2,
        feedback: [
          'Magnesium forms `Mg^2+`, so the chloride is `MgCl2`, and hydrogen gas is made of `H2` molecules.',
          'Count the hydrogen atoms: 2 on the left, 4 on the right.',
          null,
          'Magnesium is in group 2: its ion is `Mg^2+`, so the formula is `MgCl2`.',
        ],
      },
      explain: 'One `Mg` atom needs two `H^+` ions to take its two electrons, so the ratio is 1 Mg : 2 HCl : 1 `H2`. Zinc and iron follow the same pattern.',
    },
  ],
  wrong: [
    { if: 'use:splint-glow>*', say: 'A glowing splint tests for oxygen. Which gas do you expect from a metal and an acid?' },
    { if: 'use:splint-lit>tCu', say: 'No gas is coming off the copper. Test the tube that fizzes fastest.' },
    { if: 'use:splint-lit>tFe', say: 'The iron tube makes gas too slowly to collect enough for a test. Test the tube that fizzes fastest.' },
    { if: 'use:splint-lit>tZn', say: 'This would work in time, but the magnesium tube fills with gas much sooner. Test that one.' },
    { if: 'add:hcl>*', say: 'Work along the rack in order and give each tube one 5 mL portion of acid. A tube with more acid than the others would make the test unfair.' },
    { if: 'add:mg>*', say: 'Each metal goes into the tube labelled with its name, when the procedure asks for it.' },
    { if: 'add:zn>*', say: 'Each metal goes into the tube labelled with its name, when the procedure asks for it.' },
    { if: 'add:fe>*', say: 'Each metal goes into the tube labelled with its name, when the procedure asks for it.' },
    { if: 'add:cu>*', say: 'Each metal goes into the tube labelled with its name, when the procedure asks for it.' },
  ],
  summary: [
    'Metal + acid → salt + hydrogen. A burning splint and a **squeaky pop** identify hydrogen.',
    'The rate of bubbling gives the order of reactivity: magnesium > zinc > iron > copper.',
    'Copper is below hydrogen in the reactivity series and does not react with dilute acids.',
    'The metal atoms are oxidised (lose electrons); `H^+` ions are reduced to `H2`.',
    'Keep the acid volume, acid concentration and amount of metal the same so the comparison is fair.',
  ],
  cover: 8,
});
