// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const VMAX = 72; // mL of CO2 from 0.30 g of calcium carbonate at room conditions
const RUN = 360; // seconds logged in each run
const REAL = 9; // seconds the run takes on screen
const T_CHIPS = 300; // time for the chips to finish reacting
const T_POWDER = 75; // time for the powder to finish reacting

/** Gas volume for a solid that is used up after T seconds: fast at first, levelling off at VMAX. */
const curve = (T) => (t) => (t >= T ? VMAX : VMAX * (1 - (1 - t / T) ** 2));
const chips = curve(T_CHIPS);
const powder = curve(T_POWDER);

/**
 * `during` effects that make one number follow fn(t) through a timed run.
 * Every effect of a run lasts until the run ends and a later one takes over from an earlier one,
 * so each target is the value its straight line would reach if nothing replaced it.
 * @param {string} on
 * @param {(v: number) => Partial<import('../../src/types').ItemState>} set
 * @param {(t: number) => number} fn
 * @param {number[]} times knots in simulated seconds, from 0 to RUN
 * @returns {import('../../src/types').Effect[]}
 */
function follow(on, set, fn, times) {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < times.length - 1; i++) {
    const t0 = times[i];
    const t1 = times[i + 1];
    const target = fn(t0) + ((fn(t1) - fn(t0)) * (RUN - t0)) / (t1 - t0);
    out.push({ on, set: set(Number(target.toFixed(4))), delay: (t0 / RUN) * REAL, ease: 'linear' });
  }
  return out;
}

const knots = (T) => [0, 0.15, 0.35, 0.6, 0.8, 1].map((f) => f * T).concat(RUN);
/** Plunger position (0..1). It arrives a shade low when the reaction ends and creeps up to the final volume. */
const plunger = (T) => (t) => ((t < T ? 0.98 : 0.98 + (0.02 * (t - T)) / (RUN - T)) * curve(T)(t)) / 100;
/** A quantity that falls from v0 as the solid is used up (power 1: bubbling, power 2: amount of solid) and is gone at the end of the run. */
const fade = (T, v0, power) => (t) => v0 * (t < T ? 0.05 + 0.95 * (1 - t / T) ** power : (0.05 * (RUN - t)) / (RUN - T));

const SPECIES = {
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 10 },
  caco3: { label: 'CaCO3', color: '#e8e6e0', r: 15 },
  ca: { label: 'Ca^2+', color: '#c9a6ff', r: 10 },
  co2: { label: 'CO2', color: '#aab4c0', r: 11 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};
const RULES = [{ a: 'h', b: 'caco3', also: 'h', out: ['ca', 'co2', 'w'] }];

/** @type {import('../../src/types').Step[]} */
const measureAcid = [
  {
    title: 'Measure 40 mL of hydrochloric acid into the measuring cylinder',
    detail: 'Read the bottom of the meniscus at eye level. The acid is in large excess, so the calcium carbonate decides how much gas is made.',
    action: { type: 'add', reagent: 'hcl', to: 'cyl', amount: '40 mL' },
    effects: [{ on: 'cyl', set: { level: 0.4, color: C.acid }, over: 0.9 }],
    observe: 'The cylinder holds 40 mL of colourless acid.',
  },
  {
    title: 'Pour the acid into the conical flask',
    action: { type: 'pour', from: 'cyl', to: 'flask' },
    effects: [{ on: 'cyl', set: { level: 0 }, over: 0.7 }, { on: 'flask', set: { level: 0.3, color: C.acid }, over: 0.8 }],
    observe: 'The flask holds 40 mL of acid, ready for the solid.',
    settle: 0.9,
  },
];

export default defineExperiment({
  id: 'rate-marble-chips',
  title: 'Rate of reaction: marble chips and acid',
  subtitle: 'Collect carbon dioxide in a gas syringe and see how surface area changes the rate.',
  level: 'hs',
  field: 'physical',
  topics: ['kinetics', 'gases'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Ca',
  objective: 'Follow the reaction of calcium carbonate with hydrochloric acid by logging the volume of carbon dioxide, first with large marble chips and then with the same mass of powder, and explain the difference in rate.',
  theory: [
    'Marble is calcium carbonate. It reacts with hydrochloric acid to give calcium chloride, water and **carbon dioxide**. Collecting the gas in a syringe and plotting volume against time shows how fast the reaction is going: the steeper the curve, the faster the rate.',
    'The reaction only happens where acid particles can reach the solid, at its **surface**. Breaking a lump into powder exposes the inside of the lump, so the same mass has a much larger surface area.',
    'Collision theory: a larger surface area means more collisions between `H^+` ions and the solid every second, so more successful collisions per second and a faster rate. The amount of product is not changed, because the amounts of reactants are the same.',
    'The gradient of a volume against time graph is the rate. A **tangent** drawn at one point gives the rate at that moment; total volume ÷ total time gives the mean rate.',
  ],
  equations: ['CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)', 'CaCO3(s) + 2H^+(aq) -> Ca^2+(aq) + H2O(l) + CO2(g)'],
  safety: [
    'Dilute hydrochloric acid is an irritant: wear eye protection and rinse splashes off skin with water.',
    'The mixture fizzes and can spit acid spray, so keep your face away from the flask mouth when adding the solid.',
    'Use no more than 0.30 g of calcium carbonate: more gas than the syringe holds would push the plunger out. Clamp the syringe level so the plunger cannot fall and break.',
    'Calcium carbonate powder is a dust: transfer it gently.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '1.0 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'chips', name: 'Marble chips, large', formula: 'CaCO3', color: C.marble, form: 'solid' },
    { id: 'powder', name: 'Calcium carbonate powder', formula: 'CaCO3', color: C.caCO3, form: 'powder' },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['stopper', 'stirrer'],
  scene: [
    { id: 'cyl', kind: 'cylinder', x: 170, scale: 0.85, label: '100 mL cylinder' },
    { id: 'flask', kind: 'flask', x: 330, label: 'Conical flask' },
    { id: 'syringe', kind: 'gasSyringe', x: 570, label: 'Gas syringe', props: { capacity: 100 }, state: { gasColor: '#dfeaf2' } },
    { id: 'tube', kind: 'tube', props: { from: 'flask', to: 'syringe' }, state: { visible: 0 } },
  ],
  micro: {
    caption: 'Dilute hydrochloric acid: `H^+` and `Cl^-` ions moving freely in water.',
    species: SPECIES,
    init: { h: 14, cl: 14 },
  },
  steps: [
    ...measureAcid,
    {
      title: 'Add 0.30 g of large marble chips to the acid',
      detail: 'Have the bung in your other hand. Gas starts to form the moment the chips touch the acid.',
      hints: ['The first run uses the lumps, the form with the smaller surface area.'],
      action: { type: 'add', reagent: 'chips', to: 'flask', amount: '0.30 g' },
      effects: [
        { on: 'flask', set: { solid: 0.34, solidKind: 'chunks', solidColor: C.marble }, over: 0.5 },
        { on: 'flask', set: { bubbles: 0.5 }, over: 0.8, delay: 0.4 },
      ],
      observe: 'Streams of small bubbles rise steadily from the surface of each chip.',
      equation: 'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)',
      explain: 'Only the outside of each chip is in contact with the acid, so the reaction is limited to that surface.',
      micro: {
        caption: 'A chip is a block of calcium carbonate. `H^+` ions can only collide with the particles on its outside.',
        species: SPECIES,
        init: { h: 18, cl: 18 },
        lattice: [{ species: 'caco3', rows: 2, cols: 4 }],
        rules: RULES,
        rise: ['co2'],
      },
      wrong: [{ if: 'add:powder>flask', say: 'Keep the powder for the second run. Start with the large chips.' }],
    },
    {
      title: 'Fit the bung and delivery tube at once',
      detail: 'Push the bung in firmly within a second or two. Any gas made before the flask is sealed escapes and is not measured.',
      action: { type: 'use', tool: 'stopper', on: 'flask' },
      effects: [{ on: 'flask', set: { stopper: 1 }, over: 0.2 }, { on: 'tube', set: { visible: 1 }, over: 0.4 }],
      observe: 'The flask is now connected to the gas syringe, which reads 0 mL.',
      settle: 0.6,
    },
    {
      title: 'Log the volume of gas for 6 minutes',
      detail: 'The data logger reads the syringe continuously. Watch the bubbles in the flask and the shape of the curve in the **Graph** tab.',
      action: {
        type: 'timing',
        prompt: 'Logging the syringe volume. Notice how the bubbling slows as the curve flattens.',
        seconds: RUN,
        realSeconds: REAL,
        auto: true,
        recordAs: 'Time logged, chips',
        during: [
          ...follow('syringe', (v) => ({ plunger: v }), plunger(T_CHIPS), knots(T_CHIPS)),
          ...follow('flask', (v) => ({ bubbles: v }), fade(T_CHIPS, 0.5, 1), [0, T_CHIPS, RUN]),
          ...follow('flask', (v) => ({ solid: v }), fade(T_CHIPS, 0.34, 2), knots(T_CHIPS)),
        ],
        trace: { title: 'Volume of carbon dioxide', xLabel: 'time / s', yLabel: 'volume of CO₂ / mL', name: 'Large chips', color: '#1f7fd1', fn: chips, yRange: [0, 100] },
      },
      effects: [{ on: 'flask', set: { bubbles: 0, solid: 0 }, over: 0.4 }],
      observe: 'The plunger moves out quickly at first, then more and more slowly. The chips shrink and vanish, the bubbling stops and the syringe stays at 72 mL after about 300 s.',
      explain: 'The rate falls as the chips get smaller, because there is less surface left to react. The reaction stops when all the calcium carbonate has been used up: the acid is in excess.',
      record: [
        { label: 'Final volume, chips', value: VMAX, unit: 'mL' },
        { label: 'Time to finish, chips', value: T_CHIPS, unit: 's' },
      ],
    },
    {
      title: 'Predict the curve for powder',
      action: {
        type: 'choose',
        prompt: 'The second run uses the same mass of calcium carbonate as a powder, with the same acid. How will its curve compare?',
        options: [
          'Steeper at the start and a larger final volume',
          'The same gradient but a larger final volume',
          'Steeper at the start, levelling off at the same final volume',
          'Less steep at the start, levelling off at the same final volume',
        ],
        answer: 2,
        feedback: [
          'More surface makes the gas faster, not more of it. What decides the total amount of gas?',
          'The amount of calcium carbonate has not changed, so the amount of gas cannot change either.',
          null,
          'Powder has more surface area than lumps, not less.',
        ],
      },
      explain: 'Surface area changes how fast the product forms. The amount of product depends only on the amount of the limiting reactant, 0.30 g of calcium carbonate in both runs.',
    },
    {
      title: 'Empty and rinse the flask, and push the plunger back to zero',
      detail: 'Click the flask. Everything except the form of the solid must be the same in the second run: same acid, same volume, same mass, same temperature.',
      action: { type: 'tap', item: 'flask' },
      effects: [
        { on: 'tube', set: { visible: 0 }, over: 0.3 },
        { on: 'flask', set: { stopper: 0, level: 0, solid: 0, bubbles: 0 }, over: 0.7 },
        { on: 'syringe', set: { plunger: 0 }, over: 0.9, delay: 0.2 },
      ],
      observe: 'The flask is clean and the syringe reads 0 mL again.',
      micro: {
        caption: 'Fresh hydrochloric acid for the second run: the same number of `H^+` ions as before.',
        species: SPECIES,
        init: { h: 14, cl: 14 },
      },
    },
    ...measureAcid,
    {
      title: 'Add 0.30 g of calcium carbonate powder to the acid',
      detail: 'Tip the powder in all at once from the weighing boat and be ready with the bung: this run starts much faster.',
      hints: ['Same mass, same substance, but now in the form with the larger surface area.'],
      action: { type: 'add', reagent: 'powder', to: 'flask', amount: '0.30 g' },
      effects: [
        { on: 'flask', set: { solid: 0.2, solidKind: 'powder', solidColor: C.caCO3, turbidity: 0.55, turbidityColor: C.caCO3 }, over: 0.4 },
        { on: 'flask', set: { bubbles: 1, foam: 0.3, foamColor: '#f4f4f0' }, over: 0.5, delay: 0.2 },
      ],
      observe: 'The acid turns milky and froths at once: bubbles form all through the liquid.',
      explain: 'Every grain of powder is surrounded by acid, so far more calcium carbonate is exposed than on the surface of a few chips.',
      micro: {
        caption: 'The same amount of calcium carbonate as a powder: every particle is exposed, so `H^+` ions hit it far more often.',
        species: SPECIES,
        init: { h: 18, cl: 18, caco3: 8 },
        rules: RULES,
        rise: ['co2'],
      },
      wrong: [{ if: 'add:chips>flask', say: 'You have already tested the chips. This run needs the same mass as a powder.' }],
    },
    {
      title: 'Fit the bung and delivery tube at once',
      action: { type: 'use', tool: 'stopper', on: 'flask' },
      effects: [{ on: 'flask', set: { stopper: 1 }, over: 0.2 }, { on: 'tube', set: { visible: 1 }, over: 0.4 }],
      observe: 'The flask is sealed and connected to the syringe.',
      settle: 0.6,
    },
    {
      title: 'Log the volume of gas for 6 minutes again',
      detail: 'The new curve is drawn on the same axes as the first, so you can compare them directly.',
      action: {
        type: 'timing',
        prompt: 'Logging the syringe volume for the powder. Compare the new curve with the first one as it grows.',
        seconds: RUN,
        realSeconds: REAL,
        auto: true,
        recordAs: 'Time logged, powder',
        during: [
          ...follow('syringe', (v) => ({ plunger: v }), plunger(T_POWDER), knots(T_POWDER)),
          ...follow('flask', (v) => ({ bubbles: v }), fade(T_POWDER, 1, 1), [0, T_POWDER, RUN]),
          ...follow('flask', (v) => ({ foam: v }), fade(T_POWDER, 0.3, 1), [0, T_POWDER, RUN]),
          ...follow('flask', (v) => ({ turbidity: v }), fade(T_POWDER, 0.55, 2), knots(T_POWDER)),
          ...follow('flask', (v) => ({ solid: v }), fade(T_POWDER, 0.2, 2), knots(T_POWDER)),
        ],
        trace: { title: 'Volume of carbon dioxide', xLabel: 'time / s', yLabel: 'volume of CO₂ / mL', name: 'Powder', color: '#d81b78', fn: powder, yRange: [0, 100], append: true },
      },
      effects: [{ on: 'flask', set: { bubbles: 0, foam: 0, turbidity: 0, solid: 0 }, over: 0.4 }],
      observe: 'The plunger shoots out, the liquid clears and the syringe stops at 72 mL after only about 75 s, then stays there.',
      explain: 'The powder gives the same 72 mL of gas, four times sooner.',
      record: [
        { label: 'Final volume, powder', value: VMAX, unit: 'mL' },
        { label: 'Time to finish, powder', value: T_POWDER, unit: 's' },
      ],
      graph: {
        title: 'Volume of carbon dioxide',
        xLabel: 'time / s',
        yLabel: 'volume of CO₂ / mL',
        xRange: [0, RUN],
        yRange: [0, 100],
        series: [
          { name: 'Large chips', color: '#1f7fd1', mode: 'line', points: Array.from({ length: 61 }, (_, i) => /** @type {[number, number]} */ ([i * 6, chips(i * 6)])) },
          { name: 'Powder', color: '#d81b78', mode: 'line', points: Array.from({ length: 61 }, (_, i) => /** @type {[number, number]} */ ([i * 6, powder(i * 6)])) },
          { name: 'Tangent', color: '#7d8a96', mode: 'points', fit: true, points: [[0, 0], [100, 48]] },
        ],
      },
    },
    {
      title: 'Compare the two curves',
      detail: 'Open the **Graph** tab. Both runs are on the same axes.',
      action: {
        type: 'choose',
        prompt: 'Both curves level off at 72 mL. Why is the final volume the same?',
        options: [
          'Both runs used the same amount of calcium carbonate, and it was all used up',
          'The syringe was full, so no more gas could enter',
          'The acid ran out at the same moment in both runs',
          'Powder and chips always react at the same rate in the end',
        ],
        answer: 0,
        feedback: [
          null,
          'The syringe holds 100 mL and stopped at 72 mL, so it was not full.',
          '40 mL of 1.0 M acid is far more than 0.30 g of calcium carbonate needs. Which reactant ran out?',
          'A flat curve means the rate is zero: the reaction has finished.',
        ],
      },
      explain: '0.30 g of `CaCO3` is 0.0030 mol and gives 0.0030 mol of `CO2`, about 72 mL at room conditions, whatever the size of the pieces.',
    },
    {
      title: 'Work out the mean rate for the chips',
      action: {
        type: 'input',
        prompt: 'Mean rate = total volume of gas ÷ time taken to finish. What was the mean rate for the large chips, in mL per second?',
        answer: (d) => d['Final volume, chips'] / d['Time to finish, chips'],
        tolerance: 0.03,
        unit: 'mL s^-1',
        solution: 'Mean rate = 72 mL ÷ 300 s = 0.24 mL s⁻¹. For the powder it is 72 ÷ 75 = 0.96 mL s⁻¹, four times as large.',
      },
    },
    {
      title: 'Read the initial rate from the graph',
      detail: 'The grey dashed line in the **Graph** tab is the tangent to the chips curve at t = 0. The rate at that moment is the gradient of the tangent.',
      hints: ['Gradient = change in volume ÷ change in time, using two points that lie on the tangent.'],
      action: {
        type: 'input',
        prompt: 'The tangent to the chips curve at t = 0 passes through (0 s, 0 mL) and (100 s, 48 mL). What is the initial rate, in mL per second?',
        answer: 0.48,
        tolerance: 0.03,
        unit: 'mL s^-1',
        solution: 'Gradient = (48 − 0) mL ÷ (100 − 0) s = 0.48 mL s⁻¹. That is twice the mean rate, because the reaction is fastest at the start and slows as the solid is used up.',
      },
    },
    {
      title: 'Explain the effect of surface area',
      action: {
        type: 'choose',
        prompt: 'Why did the powder react faster than the chips?',
        options: [
          'The particles in a powder have more energy than those in a lump',
          'Powder contains more calcium carbonate than the same mass of chips',
          'The acid is more concentrated around a powder',
          'More of the solid is exposed, so acid particles collide with it more often',
        ],
        answer: 3,
        feedback: [
          'Grinding does not heat the solid. The energy of the collisions is the same: think about how many there are.',
          'The mass was 0.30 g in both runs, and the final volume of gas was the same.',
          'The same acid was used. Something about the solid changed.',
          null,
        ],
      },
      explain: 'A larger surface area gives more frequent collisions between `H^+` ions and calcium carbonate, so more successful collisions each second. The energy of each collision and the amount of product are unchanged.',
    },
  ],
  wrong: [
    { if: 'add:hcl>flask', say: 'Measure the acid in the cylinder first, so that both runs get exactly 40 mL.' },
    { if: 'add:water>*', say: 'Water would dilute the acid and change the rate. Only the form of the solid may differ between the runs.' },
    { if: 'add:*>cyl', say: 'The measuring cylinder is only for the acid. The solid goes into the flask.' },
    { if: 'use:stirrer>flask', say: 'Do not stir or swirl: it would speed up one run and not the other, and the test would no longer be fair.' },
  ],
  summary: [
    'The gradient of a volume against time graph is the rate: steep at the start, zero when the reaction has finished.',
    'Powder has a larger surface area than lumps of the same mass, so collisions are more frequent and the rate is higher.',
    'Surface area changes the rate, not the amount of product: both runs gave 72 mL because the same mass of `CaCO3` was used up.',
    'Mean rate = total change ÷ time; the rate at one moment is the gradient of a tangent to the curve.',
  ],
  cover: 10,
});
