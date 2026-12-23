// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const M_MG = 24.3; // g mol^-1
const MASS = 0.06; // g of magnesium ribbon
const V_WARM = 61; // mL on the syringe when the fizzing stops (gas still warm)
const V_FINAL = 59; // mL after cooling back to room temperature
const H2 = 'rgba(206,228,246,0.3)';

/** @type {import('../../src/types').MicroDef['species']} */
const SPECIES = {
  mg: { label: 'Mg', color: '#cbd0d6', r: 13 },
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
  mg2: { label: 'Mg^2+', color: '#c9a6ff', r: 10 },
  h2: { label: 'H2', color: '#f4f7fa', r: 9 },
};

export default defineExperiment({
  id: 'molar-volume-of-gas',
  title: 'Molar volume of a gas',
  subtitle: 'Collect the hydrogen from a weighed strip of magnesium in a gas syringe and find the volume of one mole.',
  level: 'adv',
  field: 'physical',
  topics: ['gases', 'stoichiometry'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Vm',
  objective: 'React a known mass of magnesium with excess hydrochloric acid, measure the volume of hydrogen produced at room temperature and pressure, and calculate the molar volume of the gas.',
  theory: [
    'Equal amounts of any gas occupy the same volume at the same temperature and pressure (Avogadro’s law). The volume of one mole is the **molar volume**, Vm, about 24 dm³ mol⁻¹ at room temperature and pressure.',
    'Magnesium reacts with hydrochloric acid in a 1 : 1 ratio with the hydrogen formed: `Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)`. If the acid is in excess, the moles of hydrogen equal the moles of magnesium weighed out.',
    'Dividing the measured gas volume by the moles of hydrogen gives Vm. The reaction is exothermic, so the gas must cool back to room temperature before the final reading is taken.',
  ],
  equations: ['Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)', 'Mg(s) + 2H^+(aq) -> Mg^2+(aq) + H2(g)'],
  safety: [
    'Hydrogen is extremely flammable and forms explosive mixtures with air: no flames or sparks anywhere near the apparatus.',
    'Hydrochloric acid (1.0 mol dm⁻³) is an irritant. Wear eye protection and rinse splashes off skin.',
    'Magnesium ribbon is flammable. Keep it away from flames and never look directly at burning magnesium.',
    'Check that the syringe plunger moves freely before you start. A stuck plunger lets pressure build up and can blow the bung out.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '1.0 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'mg', name: 'Magnesium ribbon', formula: 'Mg', color: C.magnesium, form: 'solid', hazards: ['flammable'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['stopper', 'splint-lit'],
  scene: [
    { id: 'balance', kind: 'balance', x: 170, label: 'Balance (3 d.p.)', state: { reading: '0.000', unit: 'g' } },
    { id: 'wg', kind: 'watchGlass', on: 'balance', scale: 0.8, state: { solidKind: 'ribbon', solidColor: C.magnesium } },
    { id: 'flask', kind: 'flask', x: 370, label: 'Conical flask' },
    { id: 'syr', kind: 'gasSyringe', x: 590, label: '100 mL gas syringe', props: { capacity: 100 }, state: { plunger: 0, gasColor: H2 } },
    { id: 'tube', kind: 'tube', props: { from: 'flask', to: 'syr' }, state: { visible: 0 } },
  ],
  micro: {
    caption: 'Hydrochloric acid is fully ionised: `H^+` and `Cl^-` ions in water.',
    species: SPECIES,
    init: {},
    rules: [{ a: 'h', b: 'mg', also: 'h', out: ['mg2', 'h2'] }],
    rise: ['h2'],
  },
  steps: [
    {
      title: 'Measure 25 mL of hydrochloric acid into the conical flask',
      detail: 'A measuring cylinder is accurate enough here: the acid is in excess, so its exact volume does not enter the calculation.',
      action: { type: 'add', reagent: 'hcl', to: 'flask', amount: '25 mL' },
      effects: [{ on: 'flask', set: { level: 0.32, color: C.acid }, over: 1.1 }],
      observe: 'The flask holds 25 mL of colourless acid: 0.025 mol of HCl.',
      microAdd: { h: 14, cl: 9 },
    },
    {
      title: 'Plan the quantities',
      action: {
        type: 'choose',
        prompt: 'About 0.0025 mol of magnesium will be used with 0.025 mol of HCl. Why is the acid in such large excess?',
        options: [
          'So that every bit of the weighed magnesium reacts, and moles of `H2` = moles of Mg',
          'So that the reaction is slow enough to follow',
          'Because excess acid dissolves the hydrogen and keeps it in the flask',
          'So that the magnesium chloride does not crystallise',
        ],
        answer: 0,
        feedback: [
          null,
          'More acid makes it faster, not slower.',
          'Hydrogen is almost insoluble in water or acid, which is why it can be collected like this.',
          'Magnesium chloride is very soluble. That is not the reason.',
        ],
      },
      explain: 'Magnesium is the **limiting reagent**. Its mass is the only quantity that has to be measured accurately, so it is weighed on a three-figure balance.',
    },
    {
      title: 'Weigh about 0.06 g of magnesium ribbon on the tared watch glass',
      detail: 'The ribbon (about 6 cm) has been rubbed with emery paper until bright. The balance was zeroed with the empty watch glass on the pan.',
      hints: ['The mass of magnesium must be known before it goes anywhere near the acid.'],
      action: { type: 'add', reagent: 'mg', to: 'wg', amount: 'about 0.06 g' },
      effects: [
        { on: 'wg', set: { solid: 0.45, solidKind: 'ribbon', solidColor: C.magnesium }, over: 0.5 },
        { on: 'balance', set: { reading: MASS.toFixed(3) }, over: 0.5 },
      ],
      observe: 'A short coil of shiny, silvery ribbon lies on the watch glass.',
      wrong: [{ if: 'add:mg>flask', say: 'Weigh the ribbon first. Once it touches the acid you can no longer find its mass.' }],
    },
    {
      title: 'Record the mass of magnesium',
      detail: 'Click the balance to read it.',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of magnesium', value: MASS, unit: 'g' }],
      observe: `Mass of magnesium: ${MASS.toFixed(3)} g.`,
    },
    {
      title: 'Drop the weighed ribbon into the acid',
      detail: 'Have the bung in your other hand. Gas starts to form the moment the metal touches the acid.',
      action: { type: 'add', reagent: 'mg', to: 'flask', amount: 'the weighed strip' },
      effects: [
        { on: 'wg', set: { solid: 0 }, over: 0.3 },
        { on: 'balance', set: { reading: '0.000' }, over: 0.3 },
        { on: 'flask', set: { solid: 0.3, solidKind: 'ribbon', solidColor: C.magnesium, bubbles: 0.85 }, over: 0.5 },
        { sfx: 'fizz', delay: 0.3 },
      ],
      settle: 0.8,
      safety: 'No flames: hydrogen is being released.',
      observe: 'The ribbon fizzes vigorously at once and darts about on the surface of the acid.',
      equation: 'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
      micro: {
        caption: 'Two `H^+` ions take two electrons from a magnesium atom. The atom leaves the metal as `Mg^2+`, and an `H2` molecule escapes as gas. `Cl^-` ions are spectators.',
        species: SPECIES,
        init: { h: 14, cl: 9 },
        lattice: [{ species: 'mg', rows: 1, cols: 5 }],
        rules: [{ a: 'h', b: 'mg', also: 'h', out: ['mg2', 'h2'] }],
        rise: ['h2'],
        speed: 1.3,
      },
    },
    {
      title: 'Push the bung and delivery tube into the flask at once',
      hints: ['Every bubble that escapes before the flask is sealed is hydrogen you will not measure.'],
      action: { type: 'use', tool: 'stopper', on: 'flask' },
      effects: [
        { on: 'flask', set: { stopper: 1 }, over: 0.2 },
        { on: 'tube', set: { visible: 1 }, over: 0.3 },
        { on: 'syr', set: { plunger: 0.1 }, over: 1.2, delay: 0.3 },
      ],
      observe: 'The flask is sealed and the syringe plunger starts to move out.',
      explain: 'The hydrogen pushes an equal volume of air ahead of it into the syringe, so the syringe reading still equals the volume of gas made.',
    },
    {
      title: 'Follow the reaction until the plunger stops',
      detail: 'Swirl the flask gently. The run ends when the syringe reading no longer changes.',
      action: {
        type: 'timing',
        prompt: 'Watch the gas syringe until the volume stops rising.',
        seconds: 90,
        realSeconds: 7,
        auto: true,
        recordAs: 'Time to finish',
        during: [
          { on: 'syr', set: { plunger: V_WARM / 100 }, ease: 'out' },
          { on: 'flask', set: { solid: 0, bubbles: 0.05 }, ease: 'in' },
        ],
        trace: {
          title: 'Hydrogen collected',
          xLabel: 'time / s',
          yLabel: 'volume / mL',
          yRange: [0, 70],
          fn: (t) => 10 + (V_WARM - 10) * (1 - Math.exp(-t / 17)),
        },
      },
      effects: [{ on: 'flask', set: { bubbles: 0, solid: 0, stir: 0 }, over: 0.5 }],
      observe: `The fizzing slows and stops after about a minute and a half. All the magnesium has gone and the syringe reads ${V_WARM} mL. The flask feels warm.`,
      explain: 'The curve levels off because the limiting reagent, magnesium, is used up. Acid is still left over.',
    },
    {
      title: 'Let the apparatus cool to room temperature',
      detail: 'The reaction is exothermic, so the gas in the flask is warmer than the room and takes up extra volume.',
      hints: ['A gas expands when it is warm. Which reading belongs to room temperature?'],
      action: { type: 'wait', label: 'Wait 5 minutes' },
      effects: [{ on: 'syr', set: { plunger: V_FINAL / 100 }, over: 2 }],
      observe: `As the flask cools the plunger creeps back a little and settles at ${V_FINAL} mL.`,
      explain: 'Molar volume is quoted for a stated temperature and pressure, so the gas has to be measured at room conditions (here 20 °C and 101 kPa).',
    },
    {
      title: 'Record the final volume of gas',
      detail: 'Click the gas syringe. Read the scale at the front edge of the plunger, to the nearest 1 mL.',
      action: { type: 'measure', item: 'syr' },
      record: [{ label: 'Final volume', value: V_FINAL, unit: 'mL' }, { label: 'Room temperature', value: 20, unit: '°C' }],
      observe: `Final volume of hydrogen at room temperature: ${V_FINAL} mL.`,
    },
    {
      title: 'Calculate the moles of hydrogen',
      detail: 'Ar(Mg) = 24.3. One mole of magnesium gives one mole of hydrogen.',
      action: {
        type: 'input',
        prompt: 'How many moles of `H2` were produced? Give your answer in mol.',
        answer: (d) => d['Mass of magnesium'] / M_MG,
        tolerance: 0.02,
        unit: 'mol',
        solution: `Moles of Mg = ${MASS.toFixed(3)} g ÷ 24.3 g mol⁻¹ = ${(MASS / M_MG).toFixed(5)} mol. The ratio Mg : H₂ is 1 : 1, so moles of H₂ = ${(MASS / M_MG).toFixed(5)} mol (2.47 × 10⁻³ mol).`,
      },
    },
    {
      title: 'Calculate the molar volume',
      hints: ['Convert the volume to dm³ first: 1 dm³ = 1000 mL.'],
      action: {
        type: 'input',
        prompt: 'Use your final volume and the moles of `H2` to find the molar volume at room conditions, in dm³ mol⁻¹.',
        answer: (d) => d['Final volume'] / 1000 / (d['Mass of magnesium'] / M_MG),
        tolerance: 0.02,
        unit: 'dm^3 mol^-1',
        solution: `Volume = ${V_FINAL} mL = ${(V_FINAL / 1000).toFixed(3)} dm³. Vm = ${(V_FINAL / 1000).toFixed(3)} dm³ ÷ ${(MASS / M_MG).toFixed(5)} mol = ${(V_FINAL / 1000 / (MASS / M_MG)).toFixed(1)} dm³ mol⁻¹. The accepted value at 20 °C and 101 kPa is 24.0 dm³ mol⁻¹.`,
      },
    },
    {
      title: 'Evaluate: the main source of error',
      action: {
        type: 'choose',
        prompt: 'The result is slightly below 24.0 dm³ mol⁻¹. Which feature of this method most probably caused that?',
        options: [
          'Reading the syringe before the gas had cooled',
          'Using too much acid',
          'Air from the flask entering the syringe instead of hydrogen',
          'Some hydrogen escaping before the bung was pushed in',
        ],
        answer: 3,
        feedback: [
          'Warm gas takes up more volume, which would make the answer too high. You avoided this by waiting.',
          'Excess acid does not change the amount of hydrogen: magnesium is limiting.',
          'The displaced air has the same volume as the hydrogen that pushed it out, so it causes no error.',
          null,
        ],
      },
      explain: 'Gas lost in the second or two before the flask is sealed makes the volume, and so Vm, too low. An oxide coating on the ribbon has the same effect, because part of the weighed mass is then not magnesium. Holding the ribbon above the acid in a small tube and tipping it over after sealing removes the first error.',
    },
    {
      title: 'Evaluate: the choice of mass',
      action: {
        type: 'choose',
        prompt: 'Why would 0.15 g of magnesium be a poor choice with this 100 mL syringe?',
        options: [
          'The acid would no longer be in excess',
          'It would give about 150 mL of hydrogen, more than the syringe can hold',
          'A larger mass has a larger percentage uncertainty on the balance',
          'The reaction would be too slow to finish',
        ],
        answer: 1,
        feedback: [
          '0.15 g is 0.0062 mol and needs 0.0124 mol of HCl. The flask holds 0.025 mol, so acid is still in excess.',
          null,
          'A larger mass has a smaller percentage uncertainty. That is the reason not to go much below 0.06 g.',
          'More magnesium surface would not slow the reaction down.',
        ],
      },
      explain: '0.15 g ÷ 24.3 g mol⁻¹ × 24 000 mL mol⁻¹ is about 148 mL. The mass is chosen to give a volume that fills most of the syringe without exceeding it: large enough to read precisely, small enough to stay on the scale.',
    },
  ],
  wrong: [
    { if: 'use:splint-lit>*', say: 'No flames near this apparatus. Hydrogen mixed with air explodes.' },
    { if: 'use:stopper>flask', say: 'The bung goes in immediately after the magnesium, not before.' },
    { if: 'add:water>flask', say: 'Water would only dilute the acid and slow the reaction. It is not needed.' },
    { if: 'tap:syr', say: 'Wait until the plunger has stopped moving and the gas has cooled before you take the reading.' },
  ],
  summary: [
    'With acid in excess, moles of `H2` = moles of Mg = mass ÷ 24.3.',
    'Molar volume = volume of gas (in dm³) ÷ moles of gas: about 24 dm³ mol⁻¹ at room temperature and pressure.',
    'Let the gas cool to room temperature before reading the syringe, and note the temperature and pressure.',
    'Gas lost before the flask is sealed, or oxide on the ribbon, makes the result too low.',
    'Choose the mass so that the gas nearly fills the syringe but cannot exceed its capacity.',
  ],
  cover: 6,
});
