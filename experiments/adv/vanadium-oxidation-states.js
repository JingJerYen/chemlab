// @ts-check
import { defineExperiment, C } from '../../src/define.js';

// Standard electrode potentials / V
const E = { v54: 1.0, v43: 0.34, v32: -0.26, zn: -0.76, sn: -0.14, mn: 1.51, o2: 1.23 };

const YELLOW_GREEN = 'rgba(132,176,62,0.86)'; // VO2+ (yellow) and VO2+ (blue) together
const TEAL = 'rgba(40,130,150,0.86)'; // VO2+ (blue) and V3+ (green) together
const GREY_MIX = 'rgba(98,116,140,0.86)'; // V3+ (green) and V2+ (violet) together

const V = {
  v5: { label: 'VO2^+', color: '#e8cc3a', r: 13 },
  v4: { label: 'VO^2+', color: '#2c6ed6', r: 13 },
  v3: { label: 'V^3+', color: '#289660', r: 12 },
  v2: { label: 'V^2+', color: '#8c5ab4', r: 12 },
};

/** Take a sample of the current colour into one of the reference tubes. */
function sample(tube, state, color, colourName, flaskLevel, extra = {}) {
  return {
    title: `Pour a sample into tube ${tube.slice(1)} to keep the ${colourName} colour`,
    detail: tube === 't1'
      ? 'About 3 cm depth is enough. These tubes become your colour chart of the oxidation states.'
      : 'Decant through the cotton wool so that no zinc gets into the tube. Without zinc the sample stays at this oxidation state.',
    action: /** @type {const} */ ({ type: 'pour', from: 'flask', to: tube }),
    effects: [
      { on: 'flask', set: { level: flaskLevel }, over: 0.7 },
      { on: tube, set: { level: 0.5, color, label: state }, over: 0.7 },
    ],
    observe: `Tube ${tube.slice(1)} holds a ${colourName} sample: vanadium in the ${state} oxidation state.`,
    wrong: ['t1', 't2', 't3', 't4'].filter((t) => t !== tube).map((t) => ({ if: `drag:flask>${t}`, say: `Use tube ${tube.slice(1)} for this sample, so that the tubes stay in order.` })),
    ...extra,
  };
}

export default defineExperiment({
  id: 'vanadium-oxidation-states',
  title: 'The oxidation states of vanadium',
  subtitle: 'Reduce yellow vanadium(V) with zinc through blue, green and violet, then oxidise it back.',
  level: 'adv',
  field: 'inorganic',
  topics: ['redox'],
  minutes: 45,
  difficulty: 2,
  symbol: 'V',
  objective: 'Reduce acidified ammonium vanadate(V) step by step with zinc, record the colour of each oxidation state from +5 to +2, reoxidise vanadium(II), and explain every change with standard electrode potentials.',
  theory: [
    'Vanadium shows four oxidation states in acidic solution, each with its own colour: **+5** `VO2^+` yellow, **+4** `VO^2+` blue, **+3** `V^3+` green and **+2** `V^2+` violet.',
    'A reducing agent can carry out a reduction only if its own electrode potential is more negative than that of the couple being reduced. The values are: `VO2^+`/`VO^2+` +1.00 V, `VO^2+`/`V^3+` +0.34 V, `V^3+`/`V^2+` −0.26 V and `Zn^2+`/Zn −0.76 V.',
    'Zinc lies below all three vanadium couples, so in acid it takes vanadium all the way down to +2. The first colour seen is green, but this is only a mixture of unreacted yellow `VO2^+` and newly formed blue `VO^2+`.',
    'Vanadium(II) is a powerful reducing agent. Oxygen in the air (+1.23 V) and manganate(VII) ions (+1.51 V) oxidise it back up the series.',
  ],
  equations: [
    'VO2^+(aq) + 2H^+(aq) + e^- <=> VO^2+(aq) + H2O(l)',
    'VO^2+(aq) + 2H^+(aq) + e^- <=> V^3+(aq) + H2O(l)',
    'V^3+(aq) + e^- <=> V^2+(aq)',
    'Zn(s) -> Zn^2+(aq) + 2e^-',
  ],
  safety: [
    'Ammonium vanadate(V) is toxic if swallowed or inhaled and irritates the eyes and airways. Wear gloves, avoid skin contact and wash your hands afterwards.',
    'The solution contains 1 mol dm⁻³ sulfuric acid, an irritant. Wear eye protection.',
    'Zinc and acid give off hydrogen, which is extremely flammable: no flames nearby, and plug the flask loosely with cotton wool, never with a tight bung.',
    'Potassium manganate(VII) solution stains skin and clothing brown. Vanadium and zinc residues are harmful to aquatic life: pour everything into the waste container provided.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'vanadate', name: 'Ammonium vanadate(V)', formula: 'NH4VO3', conc: '0.1 M, acidified', color: C.vo2plus, form: 'solution', hazards: ['toxic', 'environment'] },
    { id: 'zinc', name: 'Zinc granules', formula: 'Zn', color: C.zinc, form: 'powder', hazards: ['environment'] },
    { id: 'copper', name: 'Copper turnings', formula: 'Cu', color: C.copper, form: 'powder' },
    { id: 'kmno4', name: 'Potassium manganate(VII)', formula: 'KMnO4', conc: '0.02 M', color: C.kmno4, form: 'drops' },
  ],
  tools: [{ id: 'wool', name: 'Cotton wool plug', icon: 'stopper' }],
  scene: [
    { id: 'flask', kind: 'flask', x: 330, label: 'Conical flask' },
    { id: 'rack', kind: 'rack', x: 570, scale: 1.2, props: { slots: 4 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: 'Tube 1' },
    { id: 't2', kind: 'testTube', on: 'rack', label: 'Tube 2' },
    { id: 't3', kind: 'testTube', on: 'rack', label: 'Tube 3' },
    { id: 't4', kind: 'testTube', on: 'rack', label: 'Tube 4' },
  ],
  micro: {
    caption: 'Acidified ammonium vanadate(V) contains yellow `VO2^+` ions: vanadium in the +5 oxidation state.',
    species: { v5: V.v5 },
    init: {},
  },
  steps: [
    {
      title: 'Pour 50 mL of acidified ammonium vanadate(V) solution into the flask',
      action: { type: 'add', reagent: 'vanadate', to: 'flask', amount: '50 mL' },
      effects: [{ on: 'flask', set: { level: 0.44, color: C.vo2plus }, over: 1.2 }],
      observe: 'A clear yellow solution.',
      explain: 'In acid the vanadate(V) ion becomes the dioxovanadium(V) ion: `VO3^-(aq) + 2H^+(aq) -> VO2^+(aq) + H2O(l)`.',
      microAdd: { v5: 8 },
    },
    sample('t1', '+5', C.vo2plus, 'yellow', 0.4),
    {
      title: 'Assign the first oxidation state',
      action: {
        type: 'input',
        prompt: 'What is the oxidation state of vanadium in the yellow `VO2^+` ion?',
        answer: 5,
        tolerance: 0.01,
        solution: 'Oxygen is −2 and the ion has a charge of 1+. So V + 2(−2) = +1, which gives V = +5.',
      },
    },
    {
      title: 'Add two spatulas of zinc granules to the flask',
      detail: 'Zinc is the reducing agent. It also reacts with the sulfuric acid, so expect steady fizzing.',
      hints: ['Choose a metal whose electrode potential is more negative than every vanadium couple.'],
      safety: 'Hydrogen is given off: no flames.',
      action: { type: 'add', reagent: 'zinc', to: 'flask', amount: '2 spatulas' },
      effects: [
        { on: 'flask', set: { solid: 0.38, solidKind: 'granules', solidColor: C.zinc, bubbles: 0.5 }, over: 0.6 },
        { on: 'flask', set: { color: YELLOW_GREEN }, over: 2.2, delay: 0.8 },
        { sfx: 'fizz', delay: 0.4 },
      ],
      observe: 'The zinc fizzes steadily and, within a minute, the yellow solution turns **green**.',
      equation: ['2VO2^+ + 4H^+ + Zn -> 2VO^2+ + Zn^2+ + 2H2O', 'Zn(s) + 2H^+(aq) -> Zn^2+(aq) + H2(g)'],
      micro: {
        caption: 'Each zinc atom gives up two electrons and moves two vanadium ions one step down: +5 yellow, +4 blue, +3 green, +2 violet. The later steps are slower.',
        species: { ...V, zn: { label: 'Zn', color: '#9ea7b2', r: 12 }, zn2: { label: 'Zn^2+', color: '#d7e0ea', r: 10 } },
        init: { v5: 8 },
        lattice: [{ species: 'zn', rows: 2, cols: 11 }],
        rules: [
          { a: 'v5', b: 'zn', also: 'v5', out: ['v4', 'v4', 'zn2'] },
          { a: 'v4', b: 'zn', also: 'v4', out: ['v3', 'v3', 'zn2'], p: 0.4 },
          { a: 'v3', b: 'zn', also: 'v3', out: ['v2', 'v2', 'zn2'], p: 0.2 },
        ],
        speed: 1.3,
      },
      wrong: [{ if: 'add:copper>flask', say: 'Copper (E° = +0.34 V) is too weak a reducing agent: it could only take vanadium(V) down to +4. Use zinc (E° = −0.76 V).' }],
    },
    {
      title: 'Interpret the first green colour',
      action: {
        type: 'choose',
        prompt: 'Green appeared almost at once. `V^3+` is green, but two reduction steps cannot be finished already. What is this green?',
        options: [
          'Green `V^3+`: zinc skips the +4 state',
          'Zinc sulfate, which is green in solution',
          'A new oxidation state, vanadium(+4.5)',
          'A mixture of yellow `VO2^+` that is left and blue `VO^2+` that has formed',
        ],
        answer: 3,
        feedback: [
          'The states are reached in order. Keep watching: the green will give way to blue first.',
          'Zinc ions have a full d sub-shell and are colourless.',
          'Oxidation states of single ions are whole numbers. Think about what yellow and blue look like together.',
          null,
        ],
      },
      explain: 'Yellow and blue together look green. The solution only reaches a true blue when all the vanadium(V) has been reduced to vanadium(IV).',
    },
    {
      title: 'Plug the flask loosely with cotton wool',
      detail: 'The plug lets hydrogen out but keeps air from circulating. Oxygen would oxidise the lower oxidation states again.',
      hints: ['Something must keep air out of the flask without sealing it.'],
      action: { type: 'use', tool: 'wool', on: 'flask' },
      effects: [{ on: 'flask', set: { stopper: 1 }, over: 0.3 }],
      observe: 'The flask is plugged. Bubbles of hydrogen still escape through the cotton wool.',
    },
    {
      title: 'Swirl the flask until the colour stops changing',
      action: { type: 'wait', label: 'Swirl for 2 minutes' },
      effects: [
        { on: 'flask', set: { stir: 0.7 }, over: 0.3 },
        { on: 'flask', set: { color: C.vo2 }, over: 2 },
        { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 2 },
      ],
      observe: 'The green turns to a clear **blue**.',
      explain: 'All the vanadium is now in the +4 state as the oxovanadium(IV) ion, `VO^2+`.',
    },
    sample('t2', '+4', C.vo2, 'blue', 0.36),
    {
      title: 'Keep swirling the flask',
      action: { type: 'wait', label: 'Swirl for 5 minutes' },
      effects: [
        { on: 'flask', set: { stir: 0.7 }, over: 0.3 },
        { on: 'flask', set: { color: TEAL }, over: 1 },
        { on: 'flask', set: { color: C.v3 }, over: 1.4, delay: 1 },
        { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 2.2 },
      ],
      observe: 'The blue slowly becomes blue-green and then a clear **green**.',
      equation: '2VO^2+ + 4H^+ + Zn -> 2V^3+ + Zn^2+ + 2H2O',
      explain: 'This time the green is a single species: `V^3+`, vanadium(III).',
    },
    sample('t3', '+3', C.v3, 'green', 0.32),
    {
      title: 'Swirl until there is no further change',
      detail: 'The last step is the slowest. Gentle warming helps, and the cotton wool must stay in place.',
      action: { type: 'wait', label: 'Swirl for 10 minutes' },
      effects: [
        { on: 'flask', set: { stir: 0.7 }, over: 0.3 },
        { on: 'flask', set: { color: GREY_MIX, solid: 0.26 }, over: 1.1 },
        { on: 'flask', set: { color: C.v2 }, over: 1.5, delay: 1.1 },
        { on: 'flask', set: { stir: 0, bubbles: 0.3 }, over: 0.6, delay: 2.4 },
      ],
      observe: 'The green dulls to grey-green and finally turns **violet** (lilac).',
      equation: '2V^3+(aq) + Zn(s) -> 2V^2+(aq) + Zn^2+(aq)',
      explain: 'Vanadium(II), `V^2+`. Zinc can go no further: reducing `V^2+` to the metal would need a far more negative potential (−1.20 V).',
    },
    sample('t4', '+2', C.v2, 'violet', 0.28),
    {
      title: 'Check the last step with electrode potentials',
      detail: 'E°(`V^3+`/`V^2+`) = −0.26 V and E°(`Zn^2+`/Zn) = −0.76 V.',
      hints: ['E°cell = E°(couple being reduced) − E°(couple being oxidised).'],
      action: {
        type: 'input',
        prompt: 'Calculate E°cell for zinc reducing `V^3+` to `V^2+`. A positive answer means the reaction is feasible.',
        answer: E.v32 - E.zn,
        tolerance: 0.03,
        unit: 'V',
        solution: 'E°cell = E°(reduction) − E°(oxidation) = (−0.26) − (−0.76) = +0.50 V. It is positive, so zinc can reduce `V^3+`. The earlier steps are even more favourable: +1.10 V for +4 to +3 and +1.76 V for +5 to +4.',
      },
    },
    {
      title: 'Leave tube 4 standing open to the air',
      detail: 'Tube 4 has no zinc and no plug to protect it.',
      hints: ['Vanadium(II) is a strong reducing agent. What oxidising agent is all around it?'],
      action: { type: 'wait', label: 'Leave for 10 minutes' },
      effects: [
        { on: 't4', set: { color: GREY_MIX }, over: 1.2 },
        { on: 't4', set: { color: C.v3, label: '+3' }, over: 1.4, delay: 1.2 },
      ],
      observe: 'Starting at the surface, the violet colour is replaced by green: tube 4 now matches tube 3.',
      equation: '4V^2+ + O2 + 4H^+ -> 4V^3+ + 2H2O',
      explain: 'Oxygen (E° = +1.23 V) oxidises `V^2+` quickly to `V^3+`. Further oxidation by air to blue `VO^2+` is much slower.',
      micro: {
        caption: 'Dissolved oxygen takes electrons from `V^2+`. One `O2` molecule oxidises four `V^2+` ions to `V^3+`, in two stages.',
        species: { v2: V.v2, v3: V.v3, o2: { label: 'O2', color: '#ff8f8f', r: 10 }, hp: { label: 'H2O2', color: '#ffd0c0', r: 11 } },
        init: { v2: 12, o2: 3 },
        rules: [
          { a: 'o2', b: 'v2', also: 'v2', out: ['v3', 'v3', 'hp'], p: 0.6 },
          { a: 'hp', b: 'v2', also: 'v2', out: ['v3', 'v3'] },
        ],
      },
    },
    {
      title: 'Add potassium manganate(VII) to tube 4, a few drops at a time',
      detail: 'Shake after each drop and watch the purple colour of the drop disappear.',
      action: { type: 'add', reagent: 'kmno4', to: 't4', amount: '5 drops' },
      effects: [
        { on: 't4', set: { level: 0.54, color: TEAL }, over: 1 },
        { on: 't4', set: { color: C.vo2, label: '+4' }, over: 1.2, delay: 1 },
      ],
      observe: 'Each purple drop is decolourised at once. The green solution turns **blue**, like tube 2.',
      equation: '5V^3+ + MnO4^- + H2O -> 5VO^2+ + Mn^2+ + 2H^+',
      micro: {
        caption: 'Purple `MnO4^-` is a strong oxidising agent. Each ion takes five electrons in all, lifting vanadium back to +4 and then +5, and ends as almost colourless `Mn^2+`.',
        species: { v3: V.v3, v4: V.v4, v5: V.v5, mn: { label: 'MnO4^-', color: '#8a1ea0', r: 14 }, mn2: { label: 'Mn^2+', color: '#f0d6de', r: 10 } },
        init: { v3: 8, mn: 2 },
        rules: [
          { a: 'mn', b: 'v3', out: ['v4', 'mn'], p: 0.6 },
          { a: 'mn', b: 'v4', out: ['v5', 'mn'], p: 0.3 },
          { a: 'mn', out: ['mn2'], rate: 0.07 },
        ],
      },
      wrong: [{ if: 'add:kmno4>flask', say: 'The flask still contains zinc, which would simply reduce everything again. Add the manganate(VII) to tube 4.' }],
    },
    {
      title: 'Carry on adding manganate(VII) dropwise until the colour stops changing',
      action: { type: 'add', reagent: 'kmno4', to: 't4', amount: '5 more drops' },
      effects: [
        { on: 't4', set: { level: 0.58, color: YELLOW_GREEN }, over: 1 },
        { on: 't4', set: { color: C.vo2plus, label: '+5' }, over: 1.2, delay: 1 },
      ],
      observe: 'The blue passes through green to **yellow**, the colour you started with. One more drop would leave a pink tinge of unreacted manganate(VII).',
      equation: '5VO^2+ + MnO4^- + H2O -> 5VO2^+ + Mn^2+ + 2H^+',
      explain: 'E°(`MnO4^-`/`Mn^2+`) = +1.51 V is more positive than every vanadium couple, so manganate(VII) oxidises vanadium all the way back to +5. The passing green is the yellow and blue mixture again.',
      microAdd: { mn: 2 },
    },
    {
      title: 'Predict with electrode potentials',
      action: {
        type: 'choose',
        prompt: 'E°(`Sn^2+`/Sn) = −0.14 V. If tin were used in place of zinc, at which colour would the reduction of `VO2^+` stop?',
        options: [
          'Blue `VO^2+`, because tin is a weak reducing agent',
          'Green `V^3+`: −0.14 V is below +0.34 V but not below −0.26 V',
          'Violet `V^2+`, the same as with zinc',
          'It would stay yellow, because tin cannot reduce vanadium(V)',
        ],
        answer: 1,
        feedback: [
          'Compare −0.14 V with +0.34 V for `VO^2+`/`V^3+`: tin is still the more negative, so that step goes.',
          null,
          'For the last step tin would need a potential more negative than −0.26 V. It is not.',
          'Tin (−0.14 V) is far below `VO2^+`/`VO^2+` at +1.00 V, so the first step is easy.',
        ],
      },
      explain: 'Tin can reduce +5 to +4 (E°cell = +1.14 V) and +4 to +3 (+0.48 V), but not +3 to +2 (−0.12 V, not feasible). The reducing agent decides where the staircase stops.',
    },
  ],
  wrong: [
    { if: 'add:kmno4>*', say: 'Manganate(VII) is an oxidising agent. Keep it for the reoxidation of tube 4 at the end.' },
    { if: 'add:zinc>t1', say: 'Zinc goes in the flask. The tubes are for zinc-free samples.' },
    { if: 'add:copper>*', say: 'Copper (E° = +0.34 V) is too weak a reducing agent for this experiment.' },
    { if: 'use:wool>*', say: 'The cotton wool plug is for the flask, once the zinc is in.' },
  ],
  summary: [
    'Vanadium colours in acid: +5 `VO2^+` yellow, +4 `VO^2+` blue, +3 `V^3+` green, +2 `V^2+` violet.',
    'The first green seen with zinc is a mixture of yellow +5 and blue +4, not `V^3+`.',
    'A reducing agent works only on couples with a more positive E° than its own: zinc (−0.76 V) reaches +2, tin (−0.14 V) would stop at +3.',
    'Vanadium(II) is oxidised by air, so the flask is plugged with cotton wool; manganate(VII) takes it back to +5.',
  ],
  cover: 12,
});
