// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const VIOLET = C.iodineOrganic; // iodine in cyclohexane
const AQ = 'rgba(226,188,104,0.42)'; // iodine in water: pale yellow-brown
const EMULSION = 'rgba(196,128,170,0.72)';
const PINK = 'rgba(226,150,200,0.45)'; // cyclohexane layer with most of its iodine extracted
const SPENT = 'rgba(232,236,226,0.26)'; // cyclohexane with no iodine left
const AMBER = 'rgba(204,126,34,0.84)';
const BLUE = 'rgba(30,38,112,0.93)';

const VEQ_ORG = 15.25; // mL of 0.0500 M thiosulfate for 10.0 mL of the cyclohexane layer
const VEQ_AQ = 12.3; // mL of 0.00500 M thiosulfate for 50.0 mL of the aqueous layer

const cOrg = (d) => (0.5 * 0.05 * d['Titre, organic layer']) / 10.0;
const cAq = (d) => (0.5 * 0.005 * d['Titre, aqueous layer']) / 50.0;

/** @type {import('../../src/types').MicroDef} */
const TITRATION_VIEW = {
  caption: 'In the flask: each `I2` molecule takes two electrons from two thiosulfate ions and becomes two colourless `I^-` ions.',
  species: {
    i2: { label: 'I2', color: '#a3522a', r: 11 },
    s: { label: 'S2O3^2-', color: '#6fb8ff', r: 13 },
    im: { label: 'I^-', color: '#d9c7f2', r: 9 },
    t: { label: 'S4O6^2-', color: '#7ed9c0', r: 15 },
  },
  init: { i2: 8, im: 6 },
  rules: [{ a: 'i2', b: 's', also: 's', out: ['t', 'im', 'im'] }],
};

export default defineExperiment({
  id: 'partition-coefficient',
  title: 'Partition coefficient of iodine',
  subtitle: 'Share iodine between cyclohexane and water, then titrate each layer.',
  level: 'uni',
  field: 'physical',
  topics: ['equilibrium', 'separation', 'titration'],
  minutes: 120,
  difficulty: 3,
  symbol: 'Kd',
  objective: 'Let iodine come to equilibrium between cyclohexane and water in a separating funnel, find its concentration in each layer by titration with standard sodium thiosulfate, and calculate the partition coefficient.',
  theory: [
    'When a solute is shaken with two immiscible solvents it distributes itself between them. At equilibrium molecules cross the interface in both directions at the same rate, and at a fixed temperature the ratio of the two concentrations is a constant, the **partition coefficient**: K_D = `[I2]`(org) ÷ `[I2]`(aq). The law holds for dilute solutions in which the solute is the same molecular species in both layers.',
    'Iodine is non-polar, so it is far more soluble in cyclohexane than in water. In cyclohexane it is violet, the colour of iodine vapour; in water it is yellow-brown. Cyclohexane (density 0.78 g cm⁻³) floats on water.',
    'The iodine in each layer is found by titration: `I2 + 2S2O3^2- -> 2I^- + S4O6^2-`. Potassium iodide is added to the flask first. It holds iodine in the water as `I3^-`, which draws the iodine out of the cyclohexane as the titration goes on and stops it escaping as vapour. Starch is added only when the solution is pale straw, and the end point is the change from blue-black to colourless.',
    'Because the aqueous layer is about sixty times more dilute, it needs a larger aliquot and a more dilute titrant to give a titre of sensible size.',
  ],
  equations: [
    'I2(aq) <=> I2(org)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
    'I2(aq) + I^-(aq) <=> I3^-(aq)',
  ],
  safety: [
    'Cyclohexane is highly flammable and its vapour causes drowsiness: no flames, and do the shaking and separation in a fume cupboard.',
    'Pressure builds up when the funnel is shaken. Vent it through the tap every few shakes, with the stem pointing away from everyone.',
    'Iodine is harmful and stains; dissolved in an organic solvent it passes through skin easily. Wear gloves and use a pipette filler.',
    'Cyclohexane and iodine are toxic to aquatic life. All organic residues go into the non-halogenated solvent waste.',
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'i2c', name: 'Iodine in cyclohexane', formula: 'I2', conc: '0.040 M', color: VIOLET, form: 'solution', hazards: ['flammable', 'harmful', 'health', 'environment'] },
    { id: 'ki', name: 'Potassium iodide', formula: 'KI', conc: '10 %', color: C.water, form: 'solution' },
    { id: 'starch', name: 'Starch indicator', conc: '1 %', color: 'rgba(240,240,240,0.5)', form: 'drops' },
  ],
  tools: [
    { id: 'pip10', name: '10 mL pipette', icon: 'pipette' },
    { id: 'pip50', name: '50 mL pipette', icon: 'pipette' },
  ],
  scene: [
    { id: 'sep', kind: 'sepFunnel', x: 190, label: 'Separating funnel', state: { stopper: 0 } },
    { id: 'aq', kind: 'beaker', x: 190, scale: 0.8, state: { label: 'Beaker' } },
    { id: 'burA', kind: 'burette', x: 440, label: '0.0500 M thiosulfate', state: { level: 1, color: C.water } },
    { id: 'flaskA', kind: 'flask', x: 440, label: 'Flask A' },
    { id: 'burB', kind: 'burette', x: 680, label: '0.00500 M thiosulfate', state: { level: 1, color: C.water } },
    { id: 'flaskB', kind: 'flask', x: 680, label: 'Flask B' },
  ],
  micro: {
    caption: 'Iodine molecules cross the interface in both directions. At equilibrium the two rates are equal, with far more iodine in the cyclohexane. (The real ratio is about 60 to 1; it is drawn as 10 to 1 so that you can see both.)',
    species: {
      org: { label: 'I2(org)', color: '#b04fc0', r: 12 },
      aqu: { label: 'I2(aq)', color: '#d9a441', r: 12 },
    },
    init: {},
    rules: [
      { a: 'aqu', out: ['org'], rate: 0.6 },
      { a: 'org', out: ['aqu'], rate: 0.06 },
    ],
  },
  steps: [
    {
      title: 'Pour 150 mL of deionised water into the separating funnel',
      detail: 'Check first that the tap is closed and turns freely. The funnel sits in a ring on the stand with a beaker underneath.',
      action: { type: 'add', reagent: 'water', to: 'sep', amount: '150 mL' },
      effects: [{ on: 'sep', set: { level: 0.6, color: C.water }, over: 1.4 }],
      observe: 'The funnel is a little over half full of water.',
    },
    {
      title: 'Add 50.0 mL of the iodine solution in cyclohexane',
      detail: 'Measure it with a pipette and filler. Leave at least a fifth of the funnel empty so that the layers can mix when you shake.',
      action: { type: 'add', reagent: 'i2c', to: 'sep', amount: '50.0 mL', mode: 'pipette' },
      effects: [{ on: 'sep', set: { level2: 0.2, color2: VIOLET }, over: 1.4 }],
      observe: 'The violet solution floats on the water as a separate layer. The water below is still colourless.',
      explain: 'Cyclohexane and water do not mix, and cyclohexane is the less dense of the two.',
      microAdd: { org: 22 },
    },
    {
      title: 'Stopper the funnel, then shake and vent for five minutes',
      detail: 'Click the funnel. Hold the stopper in with your palm, invert the funnel and open the tap for a moment to release the pressure. Close the tap, shake, vent again, and keep going.',
      hints: ['Iodine can only cross from one solvent to the other at the interface. What makes the interface as large as possible?'],
      action: { type: 'tap', item: 'sep' },
      effects: [
        { on: 'sep', set: { stopper: 1 }, over: 0.01 },
        { shake: 0.7, delay: 0.3 },
        { on: 'sep', set: { level: 0.8, level2: 0, color: EMULSION, turbidity: 0.8, turbidityColor: '#d9b8e0', stir: 1 }, over: 0.9, delay: 0.3 },
        { sfx: 'whoosh', delay: 1.4 },
        { shake: 0.6, delay: 1.8 },
        { on: 'sep', set: { stir: 0 }, over: 0.8, delay: 2.6 },
      ],
      observe: 'The two liquids break up into a cloudy mauve emulsion. Each time the tap is opened there is a hiss of escaping vapour.',
      explain: 'Shaking breaks the layers into tiny droplets with a huge surface area, so iodine reaches its equilibrium distribution within minutes instead of days.',
      safety: 'Warm hands and shaking raise the vapour pressure of cyclohexane. An unvented funnel can blow its stopper out.',
    },
    {
      title: 'Clamp the funnel and let the layers separate',
      detail: 'Put the funnel back in its ring. Do not go on until both layers are clear and the boundary between them is sharp.',
      action: { type: 'wait', label: 'Wait 5 minutes' },
      effects: [
        { on: 'sep', set: { level: 0.6, level2: 0.2, color: AQ, color2: VIOLET, turbidity: 0 }, over: 2.8 },
      ],
      observe: 'Two clear layers form: a deep violet upper layer and a pale yellow-brown lower layer.',
      equation: 'I2(aq) <=> I2(org)',
      explain: 'A little iodine has moved into the water. The colours are different because water molecules interact with iodine and shift its absorption, while in cyclohexane it looks like the free vapour.',
    },
    {
      title: 'Identify the layers',
      action: {
        type: 'choose',
        prompt: 'Which layer is the aqueous one, and how could you check?',
        options: [
          'The upper violet layer: iodine is most soluble in water',
          'The lower pale layer: water is denser than cyclohexane, and a drop of water added to the funnel joins it',
          'The lower pale layer: it is the smaller of the two',
          'It cannot be known without measuring both densities',
        ],
        answer: 1,
        feedback: ['Iodine is non-polar and much more soluble in cyclohexane. The violet layer is the organic one.', null, 'The lower layer is the larger one here, and the volumes say nothing about which liquid it is.', 'The densities are known (1.00 and 0.78 g cm⁻³), and there is a quick practical test.'],
      },
      explain: 'Never assume which layer is which: some organic solvents, such as dichloromethane, are denser than water. Adding a drop of water and watching where it goes settles it.',
    },
    {
      title: 'Take out the stopper and run off the lower layer into the beaker',
      detail: 'Click the funnel to open the tap. Close it just before the boundary reaches the tap, so that no cyclohexane goes into the beaker.',
      hints: ['Liquid will not run out of a closed vessel: air has to get in at the top.'],
      action: { type: 'tap', item: 'sep' },
      effects: [
        { on: 'sep', set: { stopper: 0 }, over: 0.01 },
        { on: 'sep', set: { flow: 1 }, over: 0.2, delay: 0.3 },
        // The cyclohexane ends up in the narrow cone of the funnel, where the same volume stands much deeper.
        { on: 'sep', set: { level: 0, level2: 0.42 }, over: 2.6, delay: 0.3, ease: 'linear' },
        { on: 'aq', set: { level: 0.8, color: AQ }, over: 2.6, delay: 0.4, ease: 'linear' },
        { on: 'aq', set: { label: 'Aqueous layer' }, over: 0.01, delay: 0.4 },
        { on: 'sep', set: { flow: 0 }, over: 0.2, delay: 2.9 },
      ],
      observe: 'The pale yellow-brown aqueous layer runs into the beaker. The violet cyclohexane layer stays in the funnel.',
      settle: 3.3,
    },
    {
      title: 'Pipette 10.0 mL of the cyclohexane layer from the funnel into flask A',
      detail: 'Lower the pipette through the neck of the funnel and use a filler. The aliquots are taken without delay, because iodine is volatile.',
      hints: ['The organic layer is concentrated, so a small aliquot is enough.'],
      action: { type: 'use', tool: 'pip10', on: 'sep' },
      effects: [
        { on: 'sep', set: { level2: 0.37 }, over: 0.8 },
        { on: 'flaskA', set: { level: 0.07, color: VIOLET }, over: 0.8, delay: 0.9 },
      ],
      observe: 'Flask A holds a shallow layer of violet solution.',
      wrong: [{ if: 'use:pip50>sep', say: 'The cyclohexane layer is concentrated and there is only 50 mL of it. Use the 10 mL pipette.' }],
    },
    {
      title: 'Add 10 mL of potassium iodide solution to flask A and swirl',
      detail: 'Thiosulfate does not dissolve in cyclohexane, so the iodine has to come into the water to react.',
      action: { type: 'add', reagent: 'ki', to: 'flaskA', amount: '10 mL' },
      effects: [
        { on: 'flaskA', set: { level: 0.15, color: C.iodine, level2: 0.07, color2: PINK, stir: 1 }, over: 1.2 },
        { on: 'flaskA', set: { stir: 0 }, over: 0.8, delay: 1.4 },
      ],
      observe: 'The lower, aqueous layer turns deep brown and the cyclohexane floating on it fades to pink.',
      equation: 'I2(aq) + I^-(aq) <=> I3^-(aq)',
      explain: 'Iodide ions bind iodine as brown `I3^-`, which is very soluble in water. This pulls most of the iodine out of the cyclohexane.',
      micro: TITRATION_VIEW,
    },
    {
      title: 'Titrate flask A with 0.0500 M thiosulfate until the solution is pale straw',
      detail: 'Swirl vigorously the whole time so that iodine keeps moving from the cyclohexane into the water. Stop when the brown has faded to a pale straw colour.',
      hints: ['Starch added too early binds iodine so tightly that the end point drags. It goes in only when most of the iodine has gone.'],
      action: {
        type: 'titrate', burette: 'burA', flask: 'flaskA',
        model: { kind: 'custom', veq: VEQ_ORG },
        indicator: { by: 'fraction', stops: [{ at: 0, color: C.iodine }, { at: 0.55, color: AMBER }, { at: 0.9, color: C.iodinePale }, { at: 1, color: 'rgba(240,228,176,0.3)' }, { at: 1.2, color: C.water }] },
        until: { fraction: 0.9, label: 'pale straw' },
      },
      effects: [{ on: 'flaskA', set: { color2: 'rgba(232,190,214,0.32)' }, over: 0.6 }],
      observe: 'The brown colour fades through amber to pale straw.',
      equation: 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
      microAdd: { s: 12 },
    },
    {
      title: 'Add 1 mL of starch indicator to flask A',
      action: { type: 'add', reagent: 'starch', to: 'flaskA', amount: '1 mL' },
      effects: [{ on: 'flaskA', set: { color: C.starchIodine }, over: 0.7 }],
      observe: 'The aqueous layer turns blue-black.',
      explain: 'Starch forms an intensely coloured complex with iodine and iodide, so the last trace of iodine is easy to see.',
    },
    {
      title: 'Finish the titration of flask A drop by drop',
      detail: 'The end point is reached when the blue-black colour has gone and stays away after shaking, and the cyclohexane layer has lost its last trace of pink.',
      action: {
        type: 'titrate', burette: 'burA', flask: 'flaskA', continued: true,
        model: { kind: 'custom', veq: VEQ_ORG },
        indicator: { by: 'fraction', stops: [{ at: 0, color: C.starchIodine }, { at: 0.95, color: C.starchIodine }, { at: 0.99, color: 'rgba(70,84,160,0.7)' }, { at: 1, color: C.water }, { at: 1.3, color: C.water }] },
        recordAs: 'Titre, organic layer',
      },
      effects: [{ on: 'flaskA', set: { color2: SPENT }, over: 0.6 }],
      observe: 'One drop turns the blue-black solution colourless. Both layers in the flask are now colourless.',
      microAdd: { s: 4 },
    },
    {
      title: 'Pipette 50.0 mL of the aqueous layer from the beaker into flask B',
      hints: ['This layer is very dilute. Which pipette gives a titre large enough to measure well?'],
      action: { type: 'use', tool: 'pip50', on: 'aq' },
      effects: [
        { on: 'aq', set: { level: 0.53 }, over: 0.8 },
        { on: 'flaskB', set: { level: 0.3, color: AQ }, over: 0.8, delay: 0.9 },
      ],
      observe: 'Flask B holds 50.0 mL of the pale yellow-brown solution.',
      wrong: [{ if: 'use:pip10>aq', say: 'The aqueous layer is about sixty times more dilute than the organic one. Take the larger 50.0 mL aliquot.' }],
    },
    {
      title: 'Add 10 mL of potassium iodide solution to flask B',
      detail: 'There is no cyclohexane here, but the iodide still matters: it stops iodine vapour escaping from the open flask and is needed for the starch colour.',
      action: { type: 'add', reagent: 'ki', to: 'flaskB', amount: '10 mL' },
      effects: [
        { on: 'flaskB', set: { level: 0.36, color: 'rgba(228,176,84,0.5)', stir: 0.8 }, over: 0.9 },
        { on: 'flaskB', set: { stir: 0 }, over: 0.7, delay: 1 },
      ],
      observe: 'The solution turns a slightly deeper yellow as `I3^-` forms.',
    },
    {
      title: 'Add 1 mL of starch indicator to flask B',
      detail: 'This solution is already paler than straw, so the starch can go in straight away.',
      action: { type: 'add', reagent: 'starch', to: 'flaskB', amount: '1 mL' },
      effects: [{ on: 'flaskB', set: { color: BLUE }, over: 0.7 }],
      observe: 'The solution turns dark blue.',
    },
    {
      title: 'Titrate flask B with 0.00500 M thiosulfate to the end point',
      detail: 'The titrant is ten times more dilute than the one used for flask A. Add it dropwise near the end, until one drop removes the blue colour.',
      action: {
        type: 'titrate', burette: 'burB', flask: 'flaskB',
        model: { kind: 'custom', veq: VEQ_AQ },
        indicator: { by: 'fraction', stops: [{ at: 0, color: BLUE }, { at: 0.85, color: BLUE }, { at: 0.97, color: 'rgba(60,76,156,0.78)' }, { at: 1, color: C.water }, { at: 1.3, color: C.water }] },
        recordAs: 'Titre, aqueous layer',
      },
      observe: 'The blue colour disappears sharply, leaving a colourless solution.',
    },
    {
      title: 'Calculate the iodine concentration in the cyclohexane layer',
      action: {
        type: 'input',
        prompt: 'Use your titre for flask A: 10.0 mL of the organic layer against 0.0500 M thiosulfate. What is `[I2]` in the cyclohexane layer?',
        answer: cOrg,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: 'Moles of thiosulfate = 0.0500 × titre ÷ 1000. Each `I2` reacts with two `S2O3^2-`, so moles of iodine are half of that. `[I2]` = moles ÷ 0.0100 dm³. For a titre of 15.25 mL: 7.63 × 10⁻⁴ mol of thiosulfate, 3.81 × 10⁻⁴ mol of iodine, 0.0381 mol dm⁻³.',
      },
    },
    {
      title: 'Calculate the partition coefficient',
      detail: 'First find `[I2]` in the aqueous layer in the same way, from 50.0 mL and the 0.00500 M thiosulfate. Then take the ratio.',
      action: {
        type: 'input',
        prompt: 'What is K_D = `[I2]`(cyclohexane) ÷ `[I2]`(water)?',
        answer: (d) => cOrg(d) / cAq(d),
        tolerance: 0.03,
        solution: 'Aqueous layer: for a titre of 12.30 mL, moles of thiosulfate = 0.00500 × 12.30 ÷ 1000 = 6.15 × 10⁻⁵, moles of iodine = 3.08 × 10⁻⁵, `[I2]` = 3.08 × 10⁻⁵ ÷ 0.0500 = 6.15 × 10⁻⁴ mol dm⁻³. K_D = 0.0381 ÷ 6.15 × 10⁻⁴ = 62. It has no units.',
      },
    },
    {
      title: 'Predict the result of a second experiment',
      action: {
        type: 'choose',
        prompt: 'Another group repeats the experiment at the same temperature but starts with half as much iodine. What should they find?',
        options: [
          'K_D about 31, because there is half as much iodine in the cyclohexane',
          'K_D about 124, because a smaller share of the iodine reaches the water',
          'K_D about 62 again: both concentrations are halved',
          'No iodine at all in the water, because cyclohexane holds on to small amounts completely',
        ],
        answer: 2,
        feedback: ['The concentration in the water falls in the same proportion, so the ratio does not change.', 'The share of iodine in each layer is fixed by K_D and the volumes, not by the total amount.', null, 'Equilibrium is dynamic: some iodine always crosses into the water, however little there is.'],
      },
      explain: 'A partition coefficient is an equilibrium constant, so at a given temperature it does not depend on the amounts used. This is why several small extractions remove more solute than one large one: each fresh portion of solvent takes the same fraction of what is left.',
    },
  ],
  wrong: [
    { if: 'add:ki>sep', say: 'Potassium iodide in the funnel would hold iodine in the water as triiodide and change the equilibrium you want to measure. It goes into the titration flasks.' },
    { if: 'add:starch>sep', say: 'Starch is the indicator for the titrations. Nothing but water and the iodine solution goes into the funnel.' },
    { if: 'add:starch>*', say: 'Not yet. Starch goes in near the end of a titration, when the iodine colour has faded to pale straw.' },
    { if: 'add:*>aq', say: 'Nothing is added to the beaker: it only collects the aqueous layer.' },
    { if: 'use:pip10>*', say: 'The 10 mL pipette is for the concentrated cyclohexane layer, which is still in the funnel.' },
    { if: 'use:pip50>*', say: 'The 50 mL pipette is for the dilute aqueous layer in the beaker.' },
  ],
  summary: [
    'At equilibrium the ratio of the iodine concentrations in the two layers is constant at a given temperature: K_D = `[I2]`(org) ÷ `[I2]`(aq), about 62 for cyclohexane and water.',
    'Vent a separating funnel often, remove the stopper before opening the tap, and check which layer is which.',
    'Iodine is titrated with thiosulfate in a 1 : 2 ratio. Potassium iodide brings it into the water as `I3^-`; starch goes in near the end.',
    'Match the aliquot and the titrant to the concentration: 10.0 mL and 0.0500 M for the organic layer, 50.0 mL and 0.00500 M for the aqueous layer.',
    'Because K_D is constant, repeated extraction with small portions of solvent is more efficient than one large portion.',
  ],
  cover: 4,
});
