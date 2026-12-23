// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const ETHANOL = 'rgba(226,236,240,0.24)';

const RUNS = [
  { tube: 'tA', letter: 'A', reagent: 'rcl', name: '1-chlorobutane', x: 'Cl', salt: 'silver chloride', look: 'white', color: C.agCl, seconds: 960, cloud: 0.5, ppt: 0.12, rate: 0.03, bond: 346 },
  { tube: 'tB', letter: 'B', reagent: 'rbr', name: '1-bromobutane', x: 'Br', salt: 'silver bromide', look: 'cream', color: C.agBr, seconds: 170, cloud: 0.75, ppt: 0.2, rate: 0.15, bond: 290 },
  { tube: 'tC', letter: 'C', reagent: 'ri', name: '1-iodobutane', x: 'I', salt: 'silver iodide', look: 'pale yellow', color: C.agI, seconds: 30, cloud: 0.9, ppt: 0.26, rate: 0.9, bond: 228 },
];

const HALIDE_COLORS = { Cl: '#7ed957', Br: '#c9803a', I: '#a070d0' };

/**
 * Particle view for one tube: water slowly breaks the C–X bond, then Ag+ catches the halide ion.
 * @param {typeof RUNS[number]} r
 * @returns {import('../../src/types').MicroDef}
 */
const view = (r) => ({
  caption: `Tube ${r.letter}: a water molecule from the solvent attacks the carbon atom and the C–${r.x} bond breaks. The freed \`${r.x}^-\` ion is caught by \`Ag^+\` as solid \`Ag${r.x}\`.`,
  speed: 1.3,
  species: {
    rx: { label: `R${r.x}`, color: '#8fa3b5', r: 14 },
    roh: { label: 'ROH', color: '#8fd0a8', r: 13 },
    x: { label: `${r.x}^-`, color: HALIDE_COLORS[r.x], r: 11 },
    ag: { label: 'Ag^+', color: '#c9d2da', r: 9 },
    agx: { label: `Ag${r.x}`, color: r.color, r: 14 },
  },
  init: { rx: 9, ag: 9 },
  rules: [
    { a: 'rx', out: ['roh', 'x'], rate: r.rate },
    { a: 'x', b: 'ag', out: ['agx'] },
  ],
  sink: ['agx'],
});

/** Add the halogenoalkane to its tube of ethanol. @param {typeof RUNS[number]} r @param {number} i */
function prepare(r, i) {
  return /** @type {import('../../src/types').Step} */ ({
    title: `Add 5 drops of ${r.name} to tube ${r.letter}`,
    detail: i === 0
      ? 'Each tube holds 1 mL of ethanol and has been standing in the bath for five minutes, so everything is at 50 °C. Use the same number of drops each time: only the halogen may differ.'
      : undefined,
    action: { type: 'add', reagent: r.reagent, to: r.tube, amount: '5 drops' },
    effects: [
      { on: r.tube, set: { level: 0.19, stir: 0.6, label: `${r.letter}: C4H9${r.x}` }, over: 0.5 },
      { on: r.tube, set: { stir: 0 }, over: 0.7, delay: 0.7 },
    ],
    observe: `The ${r.name} dissolves in the ethanol to give a clear, colourless solution.`,
    explain: i === 0 ? 'Halogenoalkanes do not mix with water. Ethanol is a co-solvent: it dissolves both the halogenoalkane and the aqueous silver nitrate, so the reactants can meet.' : undefined,
    microAdd: { [r.reagent]: 5 },
  });
}

/** Start one tube and time its precipitate. @param {typeof RUNS[number]} r @param {number} i */
function run(r, i) {
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: `Add 1 mL of warm silver nitrate solution to tube ${r.letter}`,
      detail: i === 0
        ? 'The silver nitrate solution has been kept in the same bath, so the mixture is at 50 °C from the first second. Be ready with the stopwatch. In the lab you would start all three tubes together; here each is timed in turn.'
        : 'Start the stopwatch as soon as the solution goes in.',
      action: { type: 'add', reagent: 'agno3', to: r.tube, amount: '1 mL' },
      effects: [
        { on: r.tube, set: { level: 0.34, stir: 0.7, turbidity: 0, turbidityColor: r.color, pptColor: r.color }, over: 0.5 },
        { on: r.tube, set: { stir: 0 }, over: 0.6, delay: 0.5 },
      ],
      settle: 0.8,
      observe: 'The mixture is clear and colourless at first.',
      micro: view(r),
    },
    {
      title: `Time how long tube ${r.letter} takes to turn cloudy`,
      detail: i === 0 ? 'Watch the tube against a dark background. Stop the clock at the **first** permanent cloudiness, not when the precipitate is thick.' : undefined,
      action: {
        type: 'timing',
        prompt: `Stop the clock when a precipitate first clouds tube ${r.letter}.`,
        seconds: r.seconds,
        recordAs: `Time, ${r.name}`,
        during: [{ on: r.tube, set: { turbidity: r.cloud }, over: 1, ease: 'in' }],
      },
      effects: [
        { on: r.tube, set: { turbidity: Math.min(1, r.cloud + 0.1) }, over: 0.6 },
        { on: r.tube, set: { ppt: r.ppt, turbidity: r.cloud * 0.7 }, over: 1.4, delay: 0.6 },
      ],
      observe: r.seconds > 600
        ? `Nothing for a long time. Only after about ${Math.round(r.seconds / 60)} minutes does a faint **${r.look}** cloudiness appear.`
        : `A **${r.look}** precipitate appears after about ${r.seconds >= 120 ? `${Math.round(r.seconds / 60)} minutes` : `${r.seconds} seconds`}.`,
      equation: [`CH3CH2CH2CH2${r.x} + H2O -> CH3CH2CH2CH2OH + H^+ + ${r.x}^-`, `Ag^+(aq) + ${r.x}^-(aq) -> Ag${r.x}(s)`],
      explain: `The precipitate is ${r.salt}. It can only form once hydrolysis has broken C–${r.x} bonds and released \`${r.x}^-\` ions, so the time measures how fast that bond breaks.`,
      record: [{ label: `Precipitate, tube ${r.letter}`, value: `${r.look} Ag${r.x}` }],
    },
  ];
  return steps;
}

export default defineExperiment({
  id: 'hydrolysis-of-halogenoalkanes',
  title: 'Hydrolysis of halogenoalkanes',
  subtitle: 'Time the silver halide precipitates from 1-chloro-, 1-bromo- and 1-iodobutane and relate rate to bond strength.',
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'kinetics'],
  minutes: 40,
  difficulty: 2,
  symbol: 'RX',
  objective: 'Compare the rates of hydrolysis of 1-chlorobutane, 1-bromobutane and 1-iodobutane by timing the appearance of the silver halide precipitate, and decide whether bond polarity or bond enthalpy controls the rate.',
  theory: [
    'In a halogenoalkane the carbon atom bonded to the halogen is slightly positive, so it is attacked by **nucleophiles**. With water the halogen is replaced by an O–H group: this nucleophilic substitution is called **hydrolysis**, and it releases a halide ion.',
    'Halogenoalkanes are covalent and give no precipitate with silver nitrate. As hydrolysis proceeds, the halide ions set free react at once with `Ag^+` to give an insoluble silver halide: white `AgCl`, cream `AgBr` or yellow `AgI`. The time taken for the precipitate to appear shows how fast the C–X bond is being broken.',
    'Two arguments predict opposite orders. **Polarity**: chlorine is the most electronegative, so the carbon in C–Cl is the most positive and should attract nucleophiles best. **Bond enthalpy**: C–Cl (346 kJ mol⁻¹) is stronger than C–Br (290) and C–I (228), so it should be the hardest to break. The experiment decides between them.',
  ],
  equations: [
    'CH3CH2CH2CH2Br + H2O -> CH3CH2CH2CH2OH + H^+ + Br^-',
    'Ag^+(aq) + Br^-(aq) -> AgBr(s)',
  ],
  safety: [
    'The halogenoalkanes and ethanol are flammable, and their vapours are harmful: no naked flames, heat only with a water bath, and work in a well-ventilated lab or fume cupboard.',
    '1-Iodobutane is toxic if inhaled and 1-bromobutane is an irritant: use the dropper bottles, wear gloves and replace the caps at once.',
    'Silver nitrate solution stains skin and clothes black and is harmful to aquatic life: collect the residues in the silver waste container.',
    'Halogenoalkane waste goes in the halogenated organic waste bottle, not down the sink.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'rcl', name: '1-Chlorobutane', formula: 'CH3CH2CH2CH2Cl', color: ETHANOL, form: 'drops', hazards: ['flammable', 'harmful'] },
    { id: 'rbr', name: '1-Bromobutane', formula: 'CH3CH2CH2CH2Br', color: ETHANOL, form: 'drops', hazards: ['flammable', 'irritant', 'environment'] },
    { id: 'ri', name: '1-Iodobutane', formula: 'CH3CH2CH2CH2I', color: 'rgba(240,232,200,0.3)', form: 'drops', hazards: ['flammable', 'toxic'] },
    { id: 'agno3', name: 'Silver nitrate solution', formula: 'AgNO3', conc: '0.05 M', color: C.water, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'naoh', name: 'Sodium hydroxide solution', formula: 'NaOH', conc: '1 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
  ],
  scene: [
    { id: 'bath', kind: 'waterBath', x: 500, label: 'Water bath, 50 °C', state: { temp: 50 } },
    { id: 'tA', kind: 'testTube', in: 'bath', label: 'Tube A', props: { slot: 0, of: 3 }, state: { level: 0.15, color: ETHANOL } },
    { id: 'tB', kind: 'testTube', in: 'bath', label: 'Tube B', props: { slot: 1, of: 3 }, state: { level: 0.15, color: ETHANOL } },
    { id: 'tC', kind: 'testTube', in: 'bath', label: 'Tube C', props: { slot: 2, of: 3 }, state: { level: 0.15, color: ETHANOL } },
  ],
  micro: {
    caption: 'The three halogenoalkanes, RCl, RBr and RI (R = butyl). They are covalent molecules: there are no halide ions yet.',
    speed: 1,
    species: {
      rcl: { label: 'RCl', color: '#7ed957', r: 14 },
      rbr: { label: 'RBr', color: '#c9803a', r: 14 },
      ri: { label: 'RI', color: '#a070d0', r: 14 },
    },
    init: {},
  },
  steps: [
    ...RUNS.map(prepare),
    {
      title: 'Predict the order',
      action: {
        type: 'choose',
        prompt: 'Silver nitrate solution will be added to each tube. Which halogenoalkane do you expect to give a precipitate first?',
        options: [
          '1-Chlorobutane, because C–Cl is the most polar bond',
          'All three at the same time, because they are all primary',
          '1-Iodobutane, because C–I is the weakest bond',
          'None of them, because halogenoalkanes are covalent',
        ],
        answer: 2,
        feedback: [
          'That is the polarity argument. It is reasonable, but check it against the results.',
          'The carbon skeleton is the same in all three, but the bond that has to break is not.',
          null,
          'They are covalent to begin with, but hydrolysis releases halide ions.',
        ],
      },
      explain: 'A good prediction states its reasoning, so that the experiment can test it. Now find out.',
    },
    ...RUNS.flatMap(run),
    {
      title: 'Compare two rates',
      detail: 'The same amount of precipitate is needed to cloud each tube, so rate is proportional to 1 ÷ time.',
      action: {
        type: 'input',
        prompt: 'Using your own times, how many times faster is the hydrolysis of 1-iodobutane than that of 1-bromobutane?',
        answer: (d) => d['Time, 1-bromobutane'] / d['Time, 1-iodobutane'],
        tolerance: 0.06,
        solution: 'Rate is proportional to 1 ÷ t, so rate(RI) ÷ rate(RBr) = t(RBr) ÷ t(RI). With 170 s and 30 s this is 170 ÷ 30 = 5.7, so 1-iodobutane reacts nearly six times faster.',
      },
      graph: {
        title: 'Time for a precipitate against C–X bond enthalpy',
        xLabel: 'C–X bond enthalpy / kJ mol⁻¹',
        yLabel: 'Time / s',
        xRange: [200, 360],
        yRange: [0, 1000],
        series: [{ points: RUNS.map((r) => /** @type {[number, number]} */ ([r.bond, r.seconds])), mode: 'both' }],
      },
    },
    {
      title: 'Decide what controls the rate',
      detail: 'Open the **Graph** tab: the time for each precipitate is plotted against the C–X bond enthalpy.',
      action: {
        type: 'choose',
        prompt: 'The order of rates was RI > RBr > RCl. What does this show?',
        options: [
          'Bond polarity controls the rate: the most polar bond reacts fastest',
          'The rate depends on the colour of the silver halide',
          'Larger molecules always react faster',
          'Bond enthalpy controls the rate: the weakest C–X bond breaks fastest',
        ],
        answer: 3,
        feedback: [
          'C–Cl is the most polar bond, yet 1-chlorobutane was by far the slowest.',
          'The colour only identifies which halide ion was released.',
          'Size is not the cause. Compare the energies needed to break the three C–X bonds.',
          null,
        ],
      },
      explain: 'C–I (228 kJ mol⁻¹) is much weaker than C–Cl (346 kJ mol⁻¹), so less energy is needed to break it and more collisions succeed. Polarity would predict the opposite order, so it is not the deciding factor.',
    },
    {
      title: 'Identify the nucleophile',
      action: {
        type: 'choose',
        prompt: 'Which species acts as the nucleophile that replaces the halogen in this experiment?',
        options: ['The silver ion, `Ag^+`', 'A water molecule', 'The nitrate ion, `NO3^-`', 'An ethanol molecule acting as a catalyst'],
        answer: 1,
        feedback: [
          'A positive ion cannot be a nucleophile. Silver ions only detect the halide ions once they are free.',
          null,
          'Nitrate is a very poor nucleophile and is a spectator here.',
          'Ethanol is the co-solvent that lets the halogenoalkane and the aqueous solution mix.',
        ],
      },
      explain: 'Water uses a lone pair on oxygen to attack the slightly positive carbon. Hydroxide ions would be faster, but they also precipitate brown silver oxide, which would hide the result.',
    },
  ],
  wrong: [
    { if: 'add:naoh>*', say: 'Hydroxide ions would hydrolyse the halogenoalkane, but they also give a brown precipitate with silver ions. Water is the nucleophile in this experiment.' },
    { if: 'add:agno3>*', say: 'Add silver nitrate to one tube at a time, in the order A, B, C, and only when you are ready to time it.' },
    { if: 'add:rcl>*', say: 'Each halogenoalkane has its own tube: 1-chlorobutane in A, 1-bromobutane in B, 1-iodobutane in C.' },
    { if: 'add:rbr>*', say: 'Each halogenoalkane has its own tube: 1-chlorobutane in A, 1-bromobutane in B, 1-iodobutane in C.' },
    { if: 'add:ri>*', say: 'Each halogenoalkane has its own tube: 1-chlorobutane in A, 1-bromobutane in B, 1-iodobutane in C.' },
  ],
  summary: [
    'Hydrolysis of a halogenoalkane is nucleophilic substitution by water: the C–X bond breaks and a halide ion is released.',
    'Silver nitrate shows when halide ions have formed: `AgCl` white, `AgBr` cream, `AgI` yellow.',
    'Rate of hydrolysis: iodo > bromo > chloro, the reverse of the order of bond polarity.',
    'The rate follows C–X bond enthalpy: the weaker the bond, the faster it breaks.',
    'Fair test: same carbon chain, same amounts, same temperature, and ethanol as a common solvent.',
  ],
  cover: 9,
});
