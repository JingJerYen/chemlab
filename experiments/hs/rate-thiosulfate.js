// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const SULFUR = '#f3ecc0';

/** One timed run at a given dilution. */
function run(n, thio, water, seconds, conc) {
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: `Run ${n}: measure ${thio} mL of sodium thiosulfate solution into the flask`,
      action: { type: 'add', reagent: 'thio', to: 'flask', amount: `${thio} mL` },
      effects: [{ on: 'flask', set: { level: 0.1 + thio * 0.007, color: C.water, turbidity: 0 }, over: 1 }],
    },
  ];
  if (water) {
    steps.push({
      title: `Add ${water} mL of deionised water`,
      detail: 'The total volume stays at 50 mL, so the depth of liquid you look through is the same in every run.',
      hints: ['Only one thing may change between runs. What keeps the depth of solution the same?'],
      action: { type: 'add', reagent: 'water', to: 'flask', amount: `${water} mL` },
      effects: [{ on: 'flask', set: { level: 0.45 }, over: 1 }],
    });
  }
  steps.push(
    {
      title: 'Measure 5 mL of hydrochloric acid into the small cylinder',
      action: { type: 'add', reagent: 'hcl', to: 'cyl', amount: '5 mL' },
      effects: [{ on: 'cyl', set: { level: 0.5, color: C.acid }, over: 0.8 }],
    },
    {
      title: 'Pour the acid into the flask and swirl once',
      detail: 'The reaction starts the instant the acid goes in, so be ready with the stopwatch.',
      action: { type: 'pour', from: 'cyl', to: 'flask' },
      effects: [{ on: 'cyl', set: { level: 0 }, over: 0.6 }, { on: 'flask', set: { level: 0.5, stir: 0.8 }, over: 0.4 }, { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.5 }],
      settle: 0.6,
    },
    {
      title: 'Time how long the cross takes to disappear',
      detail: 'Look **down through the solution** at the cross (shown in the circle above the flask).',
      action: {
        type: 'timing',
        prompt: 'Stop the clock the moment you can no longer see the cross.',
        seconds,
        recordAs: `Time, run ${n}`,
        during: [{ on: 'flask', set: { turbidity: 0.93, turbidityColor: SULFUR }, over: 1, ease: 'in' }],
      },
      effects: [{ on: 'flask', set: { turbidity: 1 }, over: 0.6 }],
      observe: `The solution turns cloudy pale yellow and hides the cross after about ${seconds} s.`,
      equation: n === 1 ? 'S2O3^2-(aq) + 2H^+(aq) -> S(s) + SO2(g) + H2O(l)' : undefined,
      explain: n === 1 ? 'A fine suspension of solid sulfur forms. The same amount of sulfur is needed to hide the cross each time, so a shorter time means a faster reaction.' : undefined,
      record: [{ label: `[S2O3^2-], run ${n}`, value: conc, unit: 'mol dm^-3' }],
    },
  );
  if (n < 3) {
    steps.push({
      title: 'Empty and rinse the flask',
      detail: 'Click the flask. Wash it out promptly: sulfur dioxide is still being given off.',
      action: { type: 'tap', item: 'flask' },
      effects: [{ on: 'flask', set: { level: 0, turbidity: 0 }, over: 0.7 }],
    });
  }
  return steps;
}

export default defineExperiment({
  id: 'rate-thiosulfate',
  title: 'Rate of reaction: the disappearing cross',
  subtitle: 'Time sodium thiosulfate and acid at three concentrations and find how rate depends on concentration.',
  level: 'hs',
  field: 'physical',
  topics: ['kinetics'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Rt',
  objective: 'Investigate how the concentration of sodium thiosulfate affects the rate of its reaction with hydrochloric acid.',
  theory: [
    'Sodium thiosulfate reacts with acid to give a precipitate of **sulfur**, which slowly turns the solution cloudy. The time for a cross under the flask to disappear measures how long a fixed amount of sulfur takes to form.',
    'Because the same amount of product is needed each time, **rate is proportional to 1/time**.',
    'Collision theory: at higher concentration there are more particles in the same volume, so successful collisions happen more often.',
  ],
  equations: ['Na2S2O3(aq) + 2HCl(aq) -> 2NaCl(aq) + S(s) + SO2(g) + H2O(l)'],
  safety: [
    'Sulfur dioxide is released: it is toxic and can trigger asthma. Work in a well-ventilated lab and rinse flasks promptly.',
    'Dilute hydrochloric acid is an irritant: wear goggles.',
  ],
  reagents: [
    { id: 'thio', name: 'Sodium thiosulfate', formula: 'Na2S2O3', conc: '0.25 M', color: C.water, form: 'solution' },
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '2 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'flask', kind: 'flask', x: 440, label: 'Flask on a cross' },
    { id: 'view', kind: 'topView', x: 440, y: 190, label: 'Looking down', props: { of: 'flask' } },
    { id: 'cyl', kind: 'cylinder', x: 640, scale: 0.7, label: '10 mL cylinder' },
  ],
  micro: {
    caption: 'Thiosulfate ions meet `H^+` ions. Each successful collision frees a sulfur atom, and sulfur atoms clump into the solid that clouds the solution.',
    species: {
      t: { label: 'S2O3^2-', color: '#6fb8ff', r: 14 },
      h: { label: 'H^+', color: '#ff6b5e', r: 8 },
      s: { label: 'S', color: '#f4d83a', r: 10 },
      g: { label: 'SO2', color: '#c9c9d6', r: 11 },
    },
    init: { t: 10, h: 0 },
    rules: [{ a: 't', b: 'h', also: 'h', out: ['s', 'g'], p: 0.5 }],
    sink: ['s'],
    rise: ['g'],
  },
  steps: [
    ...run(1, 50, 0, 24, 0.25),
    ...run(2, 30, 20, 40, 0.15),
    ...run(3, 10, 40, 120, 0.05),
    {
      title: 'Work out the rate for run 1',
      action: {
        type: 'input',
        prompt: 'Rate can be taken as 1 ÷ time. What is the rate for run 1, in s⁻¹?',
        answer: (d) => 1 / d['Time, run 1'],
        tolerance: 0.06,
        unit: 's^-1',
        solution: 'Rate = 1 ÷ t. For a time of 24 s, rate = 1 ÷ 24 = 0.042 s⁻¹.',
      },
      graph: {
        title: 'Rate against concentration',
        xLabel: '[S₂O₃²⁻] / mol dm⁻³',
        yLabel: '1/t / s⁻¹',
        xRange: [0, 0.3],
        yRange: [0, 0.05],
        series: [{ points: [[0.05, 1 / 120], [0.15, 1 / 40], [0.25, 1 / 24]], mode: 'points', fit: true }],
      },
    },
    {
      title: 'Interpret the graph',
      detail: 'Open the **Graph** tab: 1/t is plotted against the thiosulfate concentration.',
      action: {
        type: 'choose',
        prompt: 'The points lie on a straight line through the origin. What does that tell you?',
        options: [
          'Rate is directly proportional to the thiosulfate concentration',
          'Rate does not depend on the thiosulfate concentration',
          'Rate is proportional to the square of the concentration',
          'The reaction stops at low concentration',
        ],
        answer: 0,
        feedback: [null, 'Then the line would be horizontal.', 'Then the graph would curve upwards.', 'The dilute run was slow, but it still went to completion.'],
      },
      explain: 'Doubling the concentration doubles the rate: the reaction is first order with respect to thiosulfate.',
    },
  ],
  wrong: [
    { if: 'add:hcl>flask', say: 'Measure the acid into the small cylinder first, so you can add it all at once and start timing.' },
    { if: 'add:water>cyl', say: 'The water goes into the flask to dilute the thiosulfate.' },
  ],
  summary: [
    'Rate ∝ 1/time when the same amount of product is formed each run.',
    'Keep total volume, acid volume, temperature and the cross the same: only one variable changes.',
    'Higher concentration means more frequent collisions, so a faster reaction.',
    'A straight line through the origin for rate against concentration means first order.',
  ],
  cover: 4,
});
