// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const NAOH = 0.1; // mol dm^-3, standard sodium hydroxide in the burette
const V_ACID = 50; // mL of acid shaken with the charcoal
const M_CHARCOAL = 1; // g of charcoal in each flask

const SLURRY = 'rgba(26,26,30,0.82)';

/**
 * The five flasks. Two are worked by hand (`id`), the other three are class data.
 * c = equilibrium concentration from the titre; xm = mmol of acid adsorbed per gram of charcoal.
 */
const FLASKS = [
  { c0: 0.4, name: '0.400 M', aliquot: 10, titre: 36.95 },
  { c0: 0.2, name: '0.200 M', aliquot: 10, titre: 17.8, id: 'f200', acid: 'acid200', pip: 'pip10', free: 21, held: 3 },
  { c0: 0.1, name: '0.100 M', aliquot: 25, titre: 21.05, id: 'f100', acid: 'acid100', pip: 'pip25', free: 10, held: 2 },
  { c0: 0.05, name: '0.050 M', aliquot: 25, titre: 9.7 },
  { c0: 0.025, name: '0.025 M', aliquot: 25, titre: 4.3 },
].map((f) => {
  const c = (f.titre * NAOH) / f.aliquot;
  const xm = ((f.c0 - c) * V_ACID) / M_CHARCOAL;
  return { ...f, c, xm, lx: Math.log10(c), ly: Math.log10(xm) };
});
const [F400, F200, F100, F050, F025] = FLASKS;

// Least-squares line through the log-log points, as drawn on the graph.
const N = FLASKS.length;
const mean = (k) => FLASKS.reduce((t, f) => t + f[k], 0) / N;
const GRADIENT = FLASKS.reduce((t, f) => t + (f.lx - mean('lx')) * (f.ly - mean('ly')), 0) / FLASKS.reduce((t, f) => t + (f.lx - mean('lx')) ** 2, 0);
const INTERCEPT = mean('ly') - GRADIENT * mean('lx');
const lineY = (x) => INTERCEPT + GRADIENT * x;
const P1 = { x: -1.8, y: +lineY(-1.8).toFixed(2) };
const P2 = { x: -0.4, y: +lineY(-0.4).toFixed(2) };

/** Two decimal places with a true minus sign. */
const n2 = (v) => v.toFixed(2).replace('-', '−');

const titreLabel = (f) => `Titre, ${f.name} flask`;
const cOf = (f) => (d) => (d[titreLabel(f)] * NAOH) / f.aliquot;
const xmOf = (f) => (d) => ((f.c0 - cOf(f)(d)) * V_ACID) / M_CHARCOAL;

const SPECIES = {
  c: { label: 'C', color: '#596070', r: 12 },
  ha: { label: 'HA', color: '#ff9f5a', r: 10 },
  ads: { label: 'HA*', color: '#ffd58a', r: 10 },
};

/** @returns {import('../../src/types').MicroDef} */
const surface = (f, caption) => ({
  caption,
  species: SPECIES,
  init: { ha: f.free, ads: f.held },
  sink: ['ads'],
  lattice: [{ species: 'c', rows: 2, cols: 8 }],
});

/** Rock a flask from side to side, as on a mechanical shaker. */
const rock = (id) => [6, -6, 6, -6, 6, 0].map((dx, i) => /** @type {import('../../src/types').Effect} */ ({ on: id, set: { dx }, over: 0.3, delay: 0.3 + i * 0.3, ease: 'inout' }));

/** Filter one flask, pipette an aliquot of the filtrate and titrate it. */
function analyse(f, first) {
  const big = f.aliquot === 25;
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: `Filter the ${f.name} mixture`,
      detail: first
        ? 'Pour it through a dry filter paper into a dry flask. Throw away the first 5 mL of filtrate: the paper itself adsorbs a little acid, and the first runnings are slightly too dilute.'
        : 'Use a fresh, dry filter paper and a dry flask, and again discard the first few millilitres.',
      action: { type: 'pour', from: f.id, to: 'filter' },
      effects: [
        { on: f.id, set: { level: 0, turbidity: 0, solid: 0, stopper: 0 }, over: 0.9 },
        { on: 'filter', set: { pour: 0.85, pourColor: SLURRY, flow: 1 }, over: 0.7 },
        { on: 'filter', set: { residue: 0.7, residueColor: C.carbon }, over: 1.4, delay: 0.5 },
        { on: 'filter', set: { pour: 0, level: 0.42, color: C.water }, over: 2, delay: 0.8 },
        { on: 'filter', set: { flow: 0 }, over: 0.3, delay: 2.9 },
      ],
      observe: 'The charcoal stays on the paper as a black sludge. The filtrate is perfectly clear and colourless.',
      ...(first
        ? {}
        : {
            micro: surface(f, `The ${f.name} flask at equilibrium. The solution holds half as many molecules as in the 0.200 M flask, but the surface has kept about two thirds as many: the more dilute the acid, the larger the share that is adsorbed.`),
          }),
    },
    {
      title: `Pipette ${f.aliquot.toFixed(1)} mL of the filtrate into the titration flask`,
      detail: big ? 'This filtrate is more dilute, so take a larger sample.' : 'Rinse the pipette with a little of the filtrate first.',
      hints: big ? ['A 10 mL sample of this filtrate would need less than 9 mL of alkali. Which pipette gives a titre large enough to measure well?'] : ['The sample comes from the clear filtrate under the funnel.'],
      action: { type: 'use', tool: f.pip, on: 'filter' },
      effects: [
        { on: 'filter', set: { level: big ? 0.2 : 0.33 }, over: 0.8 },
        { on: 'tf', set: { level: big ? 0.2 : 0.12, color: C.water }, over: 0.8, delay: 0.9 },
      ],
      observe: `${f.aliquot.toFixed(1)} mL of colourless filtrate is in the titration flask.`,
      wrong: [
        big
          ? { if: 'use:pip10>filter', say: 'This filtrate is dilute: 10.0 mL would give a titre under 9 mL. Use the larger pipette.' }
          : { if: 'use:pip25>filter', say: 'Use the 10.0 mL pipette here: 25.0 mL of this filtrate would need about 44 mL of alkali, almost the whole burette.' },
      ],
    },
    {
      title: 'Add 2 drops of phenolphthalein',
      action: { type: 'add', reagent: 'phph', to: 'tf', amount: '2 drops' },
      observe: 'The solution stays colourless: phenolphthalein is colourless in acid.',
      ...(first ? { explain: 'A weak acid titrated with a strong base has its equivalence point above pH 7, inside the range where phenolphthalein changes colour (pH 8.2 to 10).' } : {}),
    },
    {
      title: `Titrate with 0.100 M sodium hydroxide to the first permanent pale pink`,
      detail: 'Swirl all the time and slow to single drops when the pink flashes start to linger. Read the burette to 0.05 mL.',
      action: {
        type: 'titrate', burette: 'burette', flask: 'tf',
        model: { kind: 'ph', analyte: { pKas: [4.76], conc: f.c, volume: f.aliquot }, titrant: { type: 'strong-base', conc: NAOH } },
        indicator: { name: 'phenolphthalein' },
        recordAs: titreLabel(f),
      },
      observe: 'One drop turns the whole solution a faint pink that lasts for 30 seconds.',
      equation: 'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
    },
  ];
  return steps;
}

export default defineExperiment({
  id: 'adsorption-isotherm',
  title: 'Adsorption isotherm',
  subtitle: 'Measure how much ethanoic acid sticks to activated charcoal and test the Freundlich equation.',
  level: 'uni',
  field: 'physical',
  topics: ['equilibrium', 'titration'],
  minutes: 120,
  difficulty: 3,
  symbol: 'x/m',
  objective: 'Shake ethanoic acid solutions of different concentrations with 1.00 g of activated charcoal, find the equilibrium concentration of each by titration, and plot log(x/m) against log c to find the constants of the Freundlich isotherm.',
  theory: [
    '**Adsorption** is the build-up of molecules on a surface. Activated charcoal is riddled with fine pores and has an internal surface of around 1000 m² per gram, so it takes up measurable amounts of ethanoic acid from water. The molecules are held by weak intermolecular forces (physisorption) and the process is reversible: at equilibrium, molecules land on the surface and leave it at the same rate.',
    'The amount adsorbed is found by difference. If 50.0 mL of acid falls from concentration c₀ to c, the amount removed is x = (c₀ − c) × 50.0 mmol (with c in mol dm⁻³). Dividing by the mass of charcoal m gives x/m, the amount adsorbed per gram.',
    'A plot of x/m against the equilibrium concentration c at constant temperature is an **adsorption isotherm**. For many solutions it fits the empirical **Freundlich equation**, x/m = k c^(1/n), with 1/n between 0 and 1. Taking logarithms gives log(x/m) = log k + (1/n) log c: a straight line of gradient 1/n and intercept log k.',
    'Because 1/n is less than 1 the isotherm curves over: doubling the concentration less than doubles the amount adsorbed, since the best sites on the surface fill first. The Freundlich equation does not predict a final saturation of the surface; the Langmuir isotherm, which assumes a single layer on identical sites, does.',
  ],
  equations: [
    'CH3COOH(aq) <=> CH3COOH(ads)',
    'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
  ],
  safety: [
    'Ethanoic acid at these concentrations and 0.100 M sodium hydroxide can irritate the eyes and skin. Wear goggles and rinse splashes away with water.',
    'Activated charcoal is a fine dust that spreads easily and should not be breathed in. Transfer it gently and wipe up spills with a damp cloth.',
    'Phenolphthalein indicator is dissolved in ethanol, which is flammable. Keep the bottle away from flames.',
    'Fill the burette below eye level, using a small funnel, and remove the funnel before titrating.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'acid200', name: 'Ethanoic acid', formula: 'CH3COOH', conc: '0.200 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'acid100', name: 'Ethanoic acid', formula: 'CH3COOH', conc: '0.100 M', color: C.acid, form: 'solution' },
    { id: 'phph', name: 'Phenolphthalein', color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['flammable'] },
    { id: 'mo', name: 'Methyl orange', color: 'rgba(240,150,40,0.7)', form: 'drops' },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [
    { id: 'pip10', name: '10.0 mL pipette', icon: 'pipette' },
    { id: 'pip25', name: '25.0 mL pipette', icon: 'pipette' },
  ],
  scene: [
    { id: 'f200', kind: 'flask', x: 110, scale: 0.85, label: '0.200 M flask', state: { solid: 0.3, solidKind: 'powder', solidColor: C.carbon } },
    { id: 'f100', kind: 'flask', x: 250, scale: 0.85, label: '0.100 M flask', state: { solid: 0.3, solidKind: 'powder', solidColor: C.carbon } },
    { id: 'filter', kind: 'filtration', x: 420, label: 'Filter' },
    { id: 'burette', kind: 'burette', x: 630, label: '0.100 M NaOH', state: { level: 1, color: C.base } },
    { id: 'tf', kind: 'flask', x: 630, label: 'Titration flask' },
  ],
  micro: {
    caption: 'The surface of a charcoal pore: a sheet of carbon atoms with nothing on it yet.',
    species: SPECIES,
    init: {},
    lattice: [{ species: 'c', rows: 2, cols: 8 }],
  },
  steps: [
    {
      title: 'Pipette 50.0 mL of 0.200 M ethanoic acid into the first flask',
      detail: 'Each flask already holds 1.00 g of activated charcoal, weighed to 0.01 g. The volume and concentration of the acid must be known exactly, because the amount adsorbed is found from a small difference.',
      action: { type: 'add', reagent: 'acid200', to: 'f200', amount: '50.0 mL', mode: 'pipette' },
      effects: [
        { on: 'f200', set: { level: 0.42, color: 'rgba(60,60,66,0.5)', turbidity: 0.6, turbidityColor: C.carbon }, over: 1.2 },
      ],
      observe: 'The charcoal swirls up into the liquid and turns it black. A few bubbles of air escape from the pores.',
      micro: {
        caption: 'Before shaking: ethanoic acid molecules (HA) are all in solution. Water molecules are not shown.',
        species: SPECIES,
        init: { ha: 24 },
        lattice: [{ species: 'c', rows: 2, cols: 8 }],
      },
    },
    {
      title: 'Pipette 50.0 mL of 0.100 M ethanoic acid into the second flask',
      detail: 'Three more flasks, with 0.400 M, 0.050 M and 0.025 M acid, are being run by the group at the next bench.',
      action: { type: 'add', reagent: 'acid100', to: 'f100', amount: '50.0 mL', mode: 'pipette' },
      effects: [
        { on: 'f100', set: { level: 0.42, color: 'rgba(60,60,66,0.5)', turbidity: 0.6, turbidityColor: C.carbon }, over: 1.2 },
      ],
      observe: 'A second black suspension. Both flasks hold the same mass of charcoal and the same volume of liquid.',
    },
    {
      title: 'Predict how the amount adsorbed depends on concentration',
      action: {
        type: 'choose',
        prompt: 'The first flask holds acid at twice the concentration of the second. How will the amounts of acid adsorbed by the 1.00 g of charcoal compare?',
        options: [
          'The same in both: a gram of charcoal has a fixed capacity',
          'Exactly twice as much in the first flask',
          'More in the first flask, but less than twice as much',
          'Less in the first flask: concentrated acid blocks the pores',
        ],
        answer: 2,
        feedback: ['The surface is far from full at these concentrations, so the amount held still depends on how often molecules arrive.', 'That would be true if every site on the surface were equally good and almost all were empty. A real charcoal surface is not like that.', null, 'More molecules in solution means more landing on the surface, not fewer.'],
      },
      explain: 'A higher concentration pushes the equilibrium `CH3COOH(aq) <=> CH3COOH(ads)` towards the surface. But the most strongly binding sites fill first, so each further increase in concentration adds less.',
    },
    {
      title: 'Stopper both flasks and shake them for 30 minutes at 25 °C',
      detail: 'A mechanical shaker in a thermostat bath is best. All the flasks must be at the same temperature: adsorption is exothermic, so less is adsorbed when it is warmer. That is why the result is called an isotherm.',
      action: { type: 'wait', label: 'Shake for 30 minutes' },
      effects: [
        { on: 'f200', set: { stopper: 1 }, over: 0.2 },
        { on: 'f100', set: { stopper: 1 }, over: 0.2 },
        { on: 'f200', set: { turbidity: 1, solid: 0.12, color: SLURRY, stir: 1 }, over: 1.2, delay: 0.3 },
        { on: 'f100', set: { turbidity: 1, solid: 0.12, color: SLURRY, stir: 1 }, over: 1.2, delay: 0.3 },
        { on: 'f200', set: { stir: 0 }, over: 0.8, delay: 2.2 },
        { on: 'f100', set: { stir: 0 }, over: 0.8, delay: 2.2 },
        ...rock('f200'),
        ...rock('f100'),
      ],
      observe: 'The charcoal is spread evenly through each flask as an inky black suspension.',
      explain: 'Shaking brings fresh solution to the charcoal until adsorption and desorption balance. After that the concentration of acid left in solution no longer changes.',
      micro: surface(F200, 'At equilibrium in the 0.200 M flask. Some molecules (HA*) are held on the carbon surface; most are still in solution. Molecules keep landing and leaving at equal rates.'),
    },
    ...analyse(F200, true),
    {
      title: 'Rinse the titration flask and set up for the second filtrate',
      detail: 'Click the titration flask. Empty it and rinse it with deionised water (a wet titration flask does no harm). Fit a fresh, dry filter paper over a clean, dry receiver, and refill the burette to the zero mark.',
      action: { type: 'tap', item: 'tf' },
      effects: [
        { on: 'tf', set: { level: 0, color: C.water }, over: 0.8 },
        { on: 'filter', set: { level: 0, residue: 0 }, over: 0.8 },
        { on: 'burette', set: { level: 1 }, over: 1, delay: 0.5 },
      ],
      observe: 'The titration flask and the filter are clean, and the burette reads 0.00 mL again.',
    },
    ...analyse(F100, false),
    {
      title: 'Calculate the equilibrium concentration in the 0.200 M flask',
      action: {
        type: 'input',
        prompt: 'Use your titre for the 0.200 M flask: 10.0 mL of filtrate against 0.100 M NaOH. What concentration of ethanoic acid, c, was left in solution?',
        answer: cOf(F200),
        tolerance: 0.01,
        unit: 'mol dm^-3',
        solution: `The acid and alkali react 1 : 1, so c × 10.0 = 0.100 × titre. For a titre of ${F200.titre.toFixed(2)} mL, c = 0.100 × ${F200.titre.toFixed(2)} ÷ 10.0 = ${F200.c.toFixed(4)} mol dm⁻³.`,
      },
    },
    {
      title: 'Calculate x/m for the 0.200 M flask',
      detail: 'x is the amount of acid that left the solution; m is the mass of charcoal, 1.00 g.',
      action: {
        type: 'input',
        prompt: 'The concentration fell from 0.200 mol dm⁻³ to c in 50.0 mL of solution. How many millimoles of acid were adsorbed per gram of charcoal?',
        answer: xmOf(F200),
        tolerance: 0.04,
        unit: 'mmol g^-1',
        solution: `x = (0.200 − ${F200.c.toFixed(4)}) × 50.0 = ${(F200.c0 - F200.c).toFixed(4)} × 50.0 = ${F200.xm.toFixed(2)} mmol, on 1.00 g of charcoal, so x/m = ${F200.xm.toFixed(2)} mmol g⁻¹. Only about ${(((F200.c0 - F200.c) / F200.c0) * 100).toFixed(0)} % of the acid was adsorbed, which is why both concentrations must be known accurately.`,
      },
      explain: `Worked the same way, your 0.100 M flask (25.0 mL of filtrate, ${F100.titre.toFixed(2)} mL of alkali) gives c = ${F100.c.toFixed(4)} mol dm⁻³ and x/m = ${F100.xm.toFixed(2)} mmol g⁻¹. The other three flasks are in the Data tab, and the Graph tab shows log(x/m) against log c for all five.`,
      record: [
        ...[F400, F050, F025].flatMap((f) => [
          { label: `c, ${f.name} flask (class data)`, value: +f.c.toFixed(4), unit: 'mol dm^-3' },
          { label: `x/m, ${f.name} flask (class data)`, value: +f.xm.toFixed(2), unit: 'mmol g^-1' },
        ]),
      ],
      graph: {
        title: 'Freundlich plot',
        xLabel: 'log₁₀(c / mol dm⁻³)',
        yLabel: 'log₁₀(x/m)',
        xRange: [-2, -0.2],
        yRange: [-0.5, 0.3],
        series: [{ points: FLASKS.map((f) => /** @type {[number, number]} */ ([+f.lx.toFixed(3), +f.ly.toFixed(3)])), mode: 'points', fit: true }],
      },
    },
    {
      title: 'Interpret the graph',
      action: {
        type: 'choose',
        prompt: 'The five points of log(x/m) against log c lie close to a straight line. What does that show?',
        options: [
          'The amount adsorbed is directly proportional to the concentration',
          'The results fit the Freundlich equation, x/m = k c^(1/n)',
          'The charcoal surface is saturated with acid',
          'Adsorption does not depend on concentration',
        ],
        answer: 1,
        feedback: ['Direct proportion would also give a straight log-log line, but with a gradient of exactly 1. Look at how steep this one is.', null, 'If the surface were saturated, x/m would stop rising and the line would be flat.', 'Then x/m would be the same in every flask and the line would be horizontal.'],
      },
      explain: 'Taking logs of x/m = k c^(1/n) gives log(x/m) = log k + (1/n) log c, the equation of a straight line. The scatter is largest at the dilute end, where the titres are small.',
    },
    {
      title: 'Find 1/n from the gradient',
      action: {
        type: 'input',
        prompt: `The fitted line passes through (${n2(P1.x)}, ${n2(P1.y)}) and (${n2(P2.x)}, ${n2(P2.y)}). What is its gradient, 1/n?`,
        answer: (P2.y - P1.y) / (P2.x - P1.x),
        tolerance: 0.05,
        solution: `Gradient = (${n2(P2.y)} − (${n2(P1.y)})) ÷ (${n2(P2.x)} − (${n2(P1.x)})) = ${n2(P2.y - P1.y)} ÷ ${n2(P2.x - P1.x)} = ${n2((P2.y - P1.y) / (P2.x - P1.x))}, so 1/n = ${n2(GRADIENT)} and n = ${(1 / GRADIENT).toFixed(1)}. The intercept at log c = 0 is ${n2(INTERCEPT)}, so k = 10^${n2(INTERCEPT)} = ${Math.pow(10, INTERCEPT).toFixed(1)} mmol g⁻¹ (with c in mol dm⁻³).`,
      },
    },
    {
      title: 'Explain what 1/n means',
      action: {
        type: 'choose',
        prompt: '1/n is well below 1. What does that mean for the fraction of the acid that charcoal removes from solution?',
        options: [
          'The same fraction is removed whatever the concentration',
          'A larger fraction is removed from concentrated solutions',
          'No acid at all is removed below a threshold concentration',
          'A larger fraction is removed from dilute solutions',
        ],
        answer: 3,
        feedback: ['That would need x/m to be proportional to c, a gradient of 1.', 'Compare the two flasks you ran: which lost the bigger share of its acid?', 'The Freundlich equation has no threshold: x/m falls smoothly towards zero with c.', null],
      },
      explain: `In your flasks, ${(((F200.c0 - F200.c) / F200.c0) * 100).toFixed(0)} % of the acid was adsorbed from the 0.200 M solution but ${(((F100.c0 - F100.c) / F100.c0) * 100).toFixed(0)} % from the 0.100 M solution, and the class found ${(((F025.c0 - F025.c) / F025.c0) * 100).toFixed(0)} % at 0.025 M. This is why charcoal filters are so good at stripping traces of organic impurities from water and air.`,
    },
  ],
  wrong: [
    { if: 'add:mo>*', say: 'Methyl orange changes colour at about pH 4, long before a weak acid has been neutralised. Which indicator changes above pH 8?' },
    { if: 'add:water>*', say: 'Extra water would change the concentration and volume of the acid, and with them the amount adsorbed. Add only the pipetted acid.' },
    { if: 'add:acid*>*', say: 'Each flask gets one 50.0 mL portion of its own acid: 0.200 M in the first flask, 0.100 M in the second.' },
    { if: 'use:pip*>f200', say: 'The suspension cannot be titrated with charcoal in it: the black solid hides the end point and keeps hold of its acid. Filter first, then pipette the clear filtrate.' },
    { if: 'use:pip*>f100', say: 'The suspension cannot be titrated with charcoal in it: the black solid hides the end point and keeps hold of its acid. Filter first, then pipette the clear filtrate.' },
  ],
  summary: [
    'The amount adsorbed is found by difference: x = (c₀ − c) × V, with c measured by titrating the filtrate. Divide by the mass of charcoal to get x/m.',
    'The data fit the Freundlich isotherm x/m = k c^(1/n): log(x/m) against log c is a straight line of gradient 1/n and intercept log k.',
    `Here 1/n was about ${GRADIENT.toFixed(2)}: doubling the concentration raises the amount adsorbed by a factor of only 2^${GRADIENT.toFixed(2)}, about ${Math.pow(2, GRADIENT).toFixed(1)}.`,
    'Charcoal removes a larger fraction of the solute from dilute solutions, which makes it an effective purifier.',
    'Keep the temperature constant, use dry filter paper and flasks, and discard the first runnings of filtrate.',
  ],
  cover: 5,
});
