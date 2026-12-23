// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const H = { label: 'H^+', color: '#ff6b5e', r: 8 };
const CL = { label: 'Cl^-', color: '#7ed957', r: 12 };
const W = { label: 'H2O', color: '#dfefff', r: 8 };
const LITMUS_BLUE = '#3f6fd6';
const MNO2_SUSPENSION = '#3a2c24';

/**
 * Particle view of hydrogen peroxide, without and with the catalyst.
 * @param {boolean} catalyst
 * @returns {import('../../src/types').MicroDef}
 */
function peroxideView(catalyst) {
  return {
    caption: catalyst
      ? 'On the surface of a `MnO2` particle two `H2O2` molecules break down at once. The `MnO2` comes out unchanged and is used again and again.'
      : 'Hydrogen peroxide molecules break down by themselves only very rarely: `2H2O2 -> 2H2O + O2`.',
    species: {
      hp: { label: 'H2O2', color: '#8fd0ff', r: 12 },
      w: W,
      o2: { label: 'O2', color: '#ff8f8f', r: 11 },
      cat: { label: 'MnO2', color: '#5a4a40', r: 15 },
    },
    init: catalyst ? { hp: 18, cat: 4 } : { hp: 18 },
    rules: catalyst
      ? [{ a: 'hp', b: 'cat', also: 'hp', out: ['cat', 'w', 'w', 'o2'] }]
      : [{ a: 'hp', b: 'hp', out: ['w', 'w', 'o2'], p: 0.01 }],
    rise: ['o2'],
  };
}

/**
 * Particle view of ammonium ions meeting hydroxide ions, cold or warm.
 * @param {boolean} warm
 * @returns {import('../../src/types').MicroDef}
 */
function ammoniaView(warm) {
  return {
    caption: warm
      ? 'Warming speeds the particles up and drives the ammonia out of solution: `NH3` molecules escape as gas.'
      : 'An `OH^-` ion takes an `H^+` from an `NH4^+` ion, leaving an ammonia molecule and water. In the cold most of the ammonia stays dissolved.',
    species: {
      nh4: { label: 'NH4^+', color: '#ffb86b', r: 12 },
      oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
      nh3: { label: 'NH3', color: '#b8f0c8', r: 11 },
      w: W,
      na: { label: 'Na^+', color: '#b9a6e8', r: 9 },
      cl: CL,
    },
    init: warm ? { nh4: 5, oh: 5, nh3: 3, w: 3, na: 8, cl: 8 } : { nh4: 8, oh: 8, na: 8, cl: 8 },
    rules: [{ a: 'nh4', b: 'oh', out: ['nh3', 'w'], p: warm ? 1 : 0.25 }],
    rise: warm ? ['nh3'] : [],
    speed: warm ? 1.8 : 1,
  };
}

export default defineExperiment({
  id: 'gas-tests',
  title: 'Making and testing four gases',
  subtitle: 'Prepare hydrogen, oxygen, carbon dioxide and ammonia, and identify each with its standard test.',
  level: 'hs',
  field: 'general',
  topics: ['gases', 'qualitative-analysis'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Gs',
  objective: 'Make small amounts of hydrogen, oxygen, carbon dioxide and ammonia and carry out the standard laboratory test that identifies each gas.',
  theory: [
    'Many gases are colourless and have no smell, so each is identified by a **chemical test** that only that gas gives.',
    '**Hydrogen** burns with a squeaky pop when a burning splint is held at the mouth of the tube. **Oxygen** relights a glowing splint, because things burn much faster in pure oxygen than in air.',
    '**Carbon dioxide** turns limewater (calcium hydroxide solution) milky, because insoluble calcium carbonate forms. **Ammonia** is the only common alkaline gas: it turns damp red litmus paper blue.',
    'Each gas is made here by a reaction you will meet again: metal + acid, the catalysed decomposition of hydrogen peroxide, carbonate + acid, and ammonium salt + alkali.',
  ],
  equations: [
    'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
    '2H2O2(aq) -> 2H2O(l) + O2(g)',
    'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)',
    'NH4Cl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l) + NH3(g)',
  ],
  safety: [
    'Hydrogen is extremely flammable: test only a flask-mouth quantity and keep the splint away until you are ready.',
    'Hydrogen peroxide and sodium hydroxide solutions are irritants and are harmful to eyes. Manganese(IV) oxide is harmful: do not raise dust.',
    'Ammonia gas is toxic and irritates the eyes and lungs. Make only a little, warm gently and never smell it directly at the mouth of the tube.',
    'Tie back long hair before using splints or the burner. Point the tube away from people while warming it.',
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '2 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'h2o2', name: 'Hydrogen peroxide', formula: 'H2O2', conc: '6 %', color: C.water, form: 'solution', hazards: ['irritant'] },
    { id: 'mno2', name: 'Manganese(IV) oxide', formula: 'MnO2', color: C.mno2, form: 'powder', hazards: ['harmful'] },
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '0.4 M', color: C.base, form: 'solution', hazards: ['irritant'] },
  ],
  tools: [
    'splint-lit',
    'splint-glow',
    { id: 'bung', name: 'Bung and delivery tube', icon: 'stopper' },
    { id: 'litmus-red', name: 'Damp red litmus', icon: 'litmus-red' },
    { id: 'litmus-blue', name: 'Damp blue litmus', icon: 'litmus-blue' },
    'lighter',
  ],
  scene: [
    { id: 'fA', kind: 'flask', x: 130, scale: 0.72, label: 'Flask A', state: { label: 'A: zinc', solid: 0.4, solidKind: 'granules', solidColor: C.zinc } },
    { id: 'fB', kind: 'flask', x: 260, scale: 0.72, label: 'Flask B' },
    { id: 'fC', kind: 'flask', x: 390, scale: 0.72, label: 'Flask C', state: { label: 'C: marble', solid: 0.45, solidKind: 'chunks', solidColor: C.marble } },
    { id: 'lime', kind: 'beaker', x: 510, scale: 0.55, label: 'Limewater', state: { level: 0.6, color: C.water } },
    { id: 'dt', kind: 'tube', props: { from: 'fC', to: 'lime' }, state: { visible: 0 } },
    { id: 'stand', kind: 'stand', x: 720, scale: 0.8, props: { clampY: 340 } },
    { id: 'burner', kind: 'burner', x: 662, label: 'Burner' },
    { id: 'tD', kind: 'boilingTube', on: 'stand', state: { solid: 0.4, solidKind: 'powder', solidColor: C.white } },
  ],
  micro: {
    caption: 'Flask A holds zinc metal. Acid will bring `H^+` ions.',
    species: {
      zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
      h: H,
      cl: CL,
      zn2: { label: 'Zn^2+', color: '#cfd8e2', r: 10 },
      h2: { label: 'H2', color: '#f2f4f8', r: 9 },
    },
    init: {},
    lattice: [{ species: 'zn', rows: 2, cols: 7 }],
    rules: [{ a: 'zn', b: 'h', also: 'h', out: ['zn2', 'h2'], p: 0.5 }],
    rise: ['h2'],
  },
  steps: [
    {
      title: 'Hydrogen: pour 20 mL of dilute hydrochloric acid onto the zinc in flask A',
      action: { type: 'add', reagent: 'hcl', to: 'fA', amount: '20 mL' },
      effects: [
        { on: 'fA', set: { level: 0.3, color: C.acid }, over: 0.8 },
        { on: 'fA', set: { bubbles: 0.55 }, over: 1, delay: 0.5 },
      ],
      observe: 'Steady fizzing: bubbles of a colourless gas stream off the zinc.',
      equation: 'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
      explain: 'Metal + acid → salt + hydrogen. The gas is less dense than air, so it collects in the neck and escapes upwards.',
      microAdd: { h: 12, cl: 12 },
    },
    {
      title: 'Choose the test for the gas in flask A',
      action: {
        type: 'choose',
        prompt: 'Zinc is reacting with an acid. Which gas do you expect, and which test will show it?',
        options: [
          'Oxygen: a glowing splint relights',
          'Hydrogen: a burning splint gives a squeaky pop',
          'Carbon dioxide: limewater turns milky',
          'Ammonia: damp red litmus turns blue',
        ],
        answer: 1,
        feedback: [
          'Oxygen is not a product of a metal reacting with an acid.',
          null,
          'Carbon dioxide comes from carbonates. There is no carbon in zinc or hydrochloric acid.',
          'Ammonia contains nitrogen, and there is none in this flask.',
        ],
      },
      explain: 'Metal + acid gives hydrogen, and hydrogen is tested with a flame.',
    },
    {
      title: 'Hold a burning splint at the mouth of flask A',
      detail: 'Bring the flame to the mouth of the flask. Do not drop the splint in.',
      action: { type: 'use', tool: 'splint-lit', on: 'fA' },
      effects: [
        { on: 'fA', set: { fire: 0.3, fireColor: '#ffd9a0' }, over: 0.12 },
        { flash: '#fff3d6' },
        { sfx: 'pop' },
        { shake: 0.4 },
        { on: 'fA', set: { fire: 0 }, over: 0.5, delay: 0.25 },
      ],
      observe: 'The gas burns with a **squeaky pop**: hydrogen.',
      equation: '2H2(g) + O2(g) -> 2H2O(g)',
      explain: 'A mixture of hydrogen and air explodes when lit. In a small open vessel this is just a pop.',
      wrong: [{ if: 'use:splint-glow>fA', say: 'A glowing splint relights only in oxygen. Hydrogen needs a flame to set it off.' }],
    },
    {
      title: 'Oxygen: pour 20 mL of hydrogen peroxide solution into flask B',
      action: { type: 'add', reagent: 'h2o2', to: 'fB', amount: '20 mL' },
      effects: [
        { on: 'fB', set: { level: 0.3, color: C.water, label: 'B: H2O2' }, over: 0.8 },
        { on: 'fB', set: { bubbles: 0.04 }, over: 1, delay: 0.8 },
        { on: 'fA', set: { bubbles: 0.3 }, over: 1.5 },
      ],
      observe: 'A colourless solution. Only an occasional tiny bubble forms.',
      explain: 'Hydrogen peroxide decomposes to water and oxygen, but on its own it does so very slowly.',
      micro: peroxideView(false),
    },
    {
      title: 'Add half a spatula of manganese(IV) oxide to flask B',
      hints: ['The decomposition needs speeding up. Which substance on the shelf is a catalyst?'],
      action: { type: 'add', reagent: 'mno2', to: 'fB', amount: '½ spatula' },
      effects: [
        { on: 'fB', set: { solid: 0.12, solidKind: 'powder', solidColor: C.mno2, turbidity: 0.45, turbidityColor: MNO2_SUSPENSION }, over: 0.6 },
        { on: 'fB', set: { bubbles: 1, foam: 0.5, foamColor: '#d9d6d2', vapor: 0.2 }, over: 0.8, delay: 0.4 },
      ],
      observe: 'Rapid fizzing and frothing as soon as the black powder goes in. The flask gets warm and a little mist rises.',
      equation: '2H2O2(aq) -> 2H2O(l) + O2(g)',
      explain: 'Manganese(IV) oxide is a **catalyst**: it speeds up the decomposition and is still there, unchanged, at the end.',
      micro: peroxideView(true),
    },
    {
      title: 'Lower a glowing splint into the neck of flask B',
      detail: 'Light a splint, blow out the flame so that the tip just glows red, then lower it into the neck.',
      hints: ['This gas does not burn itself, but it makes other things burn better.'],
      action: { type: 'use', tool: 'splint-glow', on: 'fB' },
      effects: [
        { on: 'fB', set: { fire: 0.75, fireColor: '#ffc04a', glow: 0.5, glowColor: '#ffd070' }, over: 0.3 },
        { on: 'fB', set: { fire: 0, glow: 0 }, over: 0.7, delay: 1.5 },
        { on: 'fB', set: { foam: 0.15, bubbles: 0.5, vapor: 0 }, over: 1.2, delay: 1.5 },
      ],
      observe: 'The glowing splint **bursts back into flame**: oxygen.',
      explain: 'Air is only about one fifth oxygen. In nearly pure oxygen the glowing wood burns fast enough to relight.',
      wrong: [{ if: 'use:splint-lit>fB', say: 'A burning splint only burns a little brighter in oxygen, which is easy to miss. Use the glowing splint: relighting is unmistakable.' }],
    },
    {
      title: 'Explain what the black powder did',
      action: {
        type: 'choose',
        prompt: 'Flask B fizzed only after manganese(IV) oxide was added, and the black powder is still there. What was its job?',
        options: [
          'It reacted with the hydrogen peroxide and was used up',
          'It is the source of the oxygen',
          'It heated the solution',
          'It was a catalyst: it sped up the reaction without being used up',
        ],
        answer: 3,
        feedback: [
          'The black powder can be filtered off, dried and weighed afterwards: its mass is unchanged.',
          'The oxygen comes from the hydrogen peroxide, `H2O2`.',
          'The flask warmed up because the decomposition is exothermic, not because the powder is a heater.',
          null,
        ],
      },
      explain: 'A catalyst provides an easier route for the reaction. It does not appear in the overall equation.',
    },
    {
      title: 'Carbon dioxide: pour 20 mL of dilute hydrochloric acid onto the marble chips in flask C',
      action: { type: 'add', reagent: 'hcl', to: 'fC', amount: '20 mL' },
      effects: [
        { on: 'fC', set: { level: 0.3, color: C.acid }, over: 0.8 },
        { on: 'fC', set: { bubbles: 0.8, foam: 0.15 }, over: 1, delay: 0.5 },
        { on: 'fB', set: { bubbles: 0.2, foam: 0 }, over: 1.5 },
      ],
      observe: 'Brisk fizzing from the surface of the marble chips.',
      equation: 'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)',
      explain: 'Marble is calcium carbonate. Acid + carbonate → salt + water + carbon dioxide.',
      micro: {
        caption: 'Two `H^+` ions attack each unit of calcium carbonate: a `Ca^2+` ion goes into solution and `CO2` and water are formed.',
        species: {
          cc: { label: 'CaCO3', color: '#e8e6e0', r: 18 },
          h: H,
          cl: CL,
          ca: { label: 'Ca^2+', color: '#e8dcae', r: 11 },
          co2: { label: 'CO2', color: '#c9ced6', r: 11 },
          w: W,
        },
        init: { h: 12, cl: 12 },
        lattice: [{ species: 'cc', rows: 2, cols: 6 }],
        rules: [{ a: 'cc', b: 'h', also: 'h', out: ['ca', 'co2', 'w'], p: 0.7 }],
        rise: ['co2'],
      },
    },
    {
      title: 'Fit the bung and delivery tube to flask C so the gas bubbles through limewater',
      hints: ['Carbon dioxide does not pop or relight a splint. It is identified by what it does to limewater.'],
      action: { type: 'use', tool: 'bung', on: 'fC' },
      effects: [
        { on: 'fC', set: { stopper: 1, foam: 0 }, over: 0.3 },
        { on: 'dt', set: { visible: 1 }, over: 0.4 },
        { on: 'lime', set: { bubbles: 0.6 }, over: 0.5, delay: 0.5 },
        { on: 'lime', set: { turbidity: 0.9, turbidityColor: C.caCO3 }, over: 2.4, delay: 0.9 },
      ],
      observe: 'Bubbles pass through the limewater, which turns **milky white**: carbon dioxide.',
      equation: 'Ca(OH)2(aq) + CO2(g) -> CaCO3(s) + H2O(l)',
      explain: 'The cloudiness is a fine precipitate of calcium carbonate.',
      wrong: [
        { if: 'use:splint-lit>fC', say: 'Carbon dioxide just puts a burning splint out, and so do several other gases. Use the test that only carbon dioxide gives.' },
        { if: 'use:splint-glow>fC', say: 'A glowing splint goes out in carbon dioxide. Lead the gas into the limewater instead.' },
      ],
    },
    {
      title: 'Ammonia: add 5 mL of sodium hydroxide solution to the ammonium chloride in the boiling tube',
      action: { type: 'add', reagent: 'naoh', to: 'tD', amount: '5 mL' },
      effects: [
        { on: 'tD', set: { level: 0.3, color: C.base, solid: 0.18 }, over: 0.9 },
        { on: 'fC', set: { bubbles: 0.25 }, over: 1.5 },
        { on: 'lime', set: { bubbles: 0.15 }, over: 1.5 },
        { on: 'fB', set: { bubbles: 0.08 }, over: 1.5 },
        { on: 'fA', set: { bubbles: 0.2 }, over: 1.5 },
      ],
      observe: 'The white solid starts to dissolve. Nothing else is seen in the cold.',
      explain: 'Ammonia is extremely soluble in cold water, so very little gas escapes yet.',
      micro: ammoniaView(false),
    },
    {
      title: 'Light the burner and warm the tube gently',
      detail: 'Use a small blue flame and keep the tube pointing away from everyone. The mixture should be warm, not boiling.',
      action: { type: 'use', tool: 'lighter', on: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0.4 }, over: 0.4 },
        { on: 'tD', set: { bubbles: 0.3, solid: 0 }, over: 1.8, delay: 0.6 },
      ],
      observe: 'Small bubbles rise through the warm liquid and the rest of the solid dissolves. The gas is colourless.',
      equation: 'NH4^+(aq) + OH^-(aq) -> NH3(g) + H2O(l)',
      explain: 'Any ammonium salt gives ammonia when warmed with an alkali. This is also the test for the ammonium ion.',
      safety: 'Do not sniff at the mouth of the tube. If you need to check the smell, waft a little gas towards your nose with your hand.',
      micro: ammoniaView(true),
    },
    {
      title: 'Hold damp red litmus paper at the mouth of the boiling tube',
      detail: 'Keep the paper in the gas, clear of the glass: a splash of sodium hydroxide on the rim would turn it blue as well.',
      hints: ['Ammonia is an alkaline gas. Which colour of litmus can show an alkali?'],
      action: { type: 'use', tool: 'litmus-red', on: 'tD' },
      toolColor: LITMUS_BLUE,
      observe: 'The damp red litmus paper turns **blue**: ammonia.',
      equation: 'NH3(g) + H2O(l) <=> NH4^+(aq) + OH^-(aq)',
      explain: 'Ammonia dissolves in the water on the paper and makes hydroxide ions, which turn litmus blue.',
      wrong: [
        { if: 'use:litmus-blue>tD', say: 'Blue litmus is already the colour it shows in alkali, so it cannot change. Use red litmus.' },
        { if: 'use:splint-lit>tD', say: 'Ammonia does not pop, and a flame is not the test for it. It is the only common alkaline gas.' },
      ],
    },
    {
      title: 'Turn off the burner',
      detail: 'Click the burner to turn off the gas.',
      action: { type: 'tap', item: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0 }, over: 0.3 },
        { on: 'tD', set: { bubbles: 0 }, over: 1.2 },
        { on: 'fA', set: { bubbles: 0.12 }, over: 1.2 },
        { on: 'fC', set: { bubbles: 0.12 }, over: 1.2 },
        { on: 'lime', set: { bubbles: 0.06, turbidity: 0.75, ppt: 0.2, pptColor: C.caCO3 }, over: 1.5 },
      ],
      observe: 'The bubbling in the boiling tube dies away as it cools.',
    },
    {
      title: 'Explain why the litmus paper must be damp',
      action: {
        type: 'choose',
        prompt: 'Dry red litmus paper does not change in dry ammonia gas. Why does the paper have to be damp?',
        options: [
          'Ammonia must dissolve in water to form the `OH^-` ions that change the indicator',
          'Water stops the paper catching fire',
          'Water makes the paper stick to the tube',
          'Dry litmus paper is not red',
        ],
        answer: 0,
        feedback: [
          null,
          'There is no flame near the paper in this test.',
          'The paper should not touch the tube at all.',
          'Red litmus paper is red whether it is wet or dry.',
        ],
      },
      explain: '`NH3 + H2O <=> NH4^+ + OH^-`. Without water there are no hydroxide ions, so the indicator cannot respond.',
    },
    {
      title: 'Identify a gas from its tests',
      action: {
        type: 'choose',
        prompt: 'A colourless gas puts out a burning splint, has no effect on damp red litmus and turns limewater milky. Which gas is it?',
        options: ['Hydrogen', 'Oxygen', 'Carbon dioxide', 'Ammonia'],
        answer: 2,
        feedback: [
          'Hydrogen would burn with a squeaky pop.',
          'Oxygen would make the splint burn more brightly.',
          null,
          'Ammonia would turn damp red litmus blue.',
        ],
      },
      explain: 'Of the four gases, only carbon dioxide turns limewater milky.',
      record: [
        { label: 'Hydrogen', value: 'burning splint: squeaky pop' },
        { label: 'Oxygen', value: 'glowing splint relights' },
        { label: 'Carbon dioxide', value: 'limewater turns milky' },
        { label: 'Ammonia', value: 'damp red litmus turns blue' },
      ],
    },
  ],
  wrong: [
    { if: 'use:litmus-blue>*', say: 'Blue litmus turns red in acidic gases. None of the four gases made here needs it.' },
    { if: 'use:litmus-red>fA', say: 'Red litmus only changes in an alkaline gas, and hydrogen is not alkaline. Choose the test that fits this gas.' },
    { if: 'use:litmus-red>fB', say: 'Red litmus only changes in an alkaline gas, and oxygen is not alkaline. Choose the test that fits this gas.' },
    { if: 'use:litmus-red>fC', say: 'Carbon dioxide is slightly acidic, so red litmus stays red. Choose the test that fits this gas.' },
    { if: 'use:bung>*', say: 'The bung and delivery tube go on flask C, to lead its gas into the limewater.' },
    { if: 'add:mno2>*', say: 'Manganese(IV) oxide is the catalyst for the hydrogen peroxide in flask B.' },
    { if: 'use:lighter>*', say: 'The lighter is for the burner under the boiling tube, and only once the tube has been filled.' },
  ],
  summary: [
    'Hydrogen: a burning splint gives a squeaky pop.',
    'Oxygen: a glowing splint relights.',
    'Carbon dioxide: limewater turns milky.',
    'Ammonia: damp red litmus paper turns blue. It is the only common alkaline gas.',
    'Choose the test from the gas you expect, and make only small amounts of flammable or toxic gases.',
  ],
  cover: 8,
});
