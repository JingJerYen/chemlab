// @ts-check
import { defineExperiment } from '../../src/define.js';

const K = 6000; // p × V in kPa mL at room temperature for this sample of air
const p = (v) => Math.round(K / v);

/** Compress to a volume, then read the gauge. */
function reading(v) {
  return [
    {
      title: `Push the piston in until the volume is ${v} mL`,
      detail: 'Move the slider slowly so the gas stays at room temperature.',
      action: /** @type {const} */ ({ type: 'set', control: 'volume', value: v }),
      settle: 0.4,
    },
    {
      title: 'Read the pressure gauge',
      action: /** @type {const} */ ({ type: 'measure', item: 'gauge' }),
      record: [{ label: `p at ${v} mL`, value: p(v), unit: 'kPa' }],
      observe: `At ${v} mL the gauge reads ${p(v)} kPa.`,
    },
  ];
}

export default defineExperiment({
  id: 'boyles-law',
  title: "Boyle's law",
  subtitle: 'Squeeze a fixed mass of air and find how pressure depends on volume.',
  level: 'adv',
  field: 'physical',
  topics: ['gases'],
  minutes: 30,
  difficulty: 1,
  symbol: 'pV',
  objective: 'Measure the pressure of a trapped sample of air at several volumes and test whether p × V is constant at fixed temperature.',
  theory: [
    'Gas pressure comes from molecules striking the walls of the container. Halve the volume and the molecules hit the walls twice as often.',
    "**Boyle's law**: for a fixed amount of gas at constant temperature, pressure is inversely proportional to volume, `pV = constant`.",
    'A plot of p against 1/V is therefore a straight line through the origin.',
  ],
  equations: ['p1V1 -> p2V2'],
  safety: ['Do not exceed the maximum pressure marked on the apparatus.', 'Wear eye protection whenever a gas is under pressure.'],
  reagents: [],
  scene: [
    { id: 'piston', kind: 'piston', x: 420, label: 'Air trapped under a piston', props: { n: 26 } },
    { id: 'gauge', kind: 'meter', x: 640, label: 'Pressure gauge', props: { title: 'PRESSURE' }, state: { reading: 100, unit: 'kPa' } },
  ],
  controls: [
    {
      id: 'volume', label: 'Volume', min: 20, max: 60, step: 5, value: 60, unit: 'mL',
      apply: (v, api) => {
        api.set('piston', { plunger: (v - 10) / 50 });
        api.set('gauge', { reading: p(v) });
      },
    },
  ],
  micro: {
    caption: 'Air molecules move freely. In a smaller space they strike the walls more often: that is higher pressure.',
    medium: 'gas',
    species: { n: { label: 'N2', color: '#8fc7ff', r: 10 }, o: { label: 'O2', color: '#ff8f8f', r: 10 } },
    init: { n: 12, o: 3 },
    speed: 1.4,
  },
  steps: [
    {
      title: 'Read the gauge at the starting volume of 60 mL',
      detail: 'Click the gauge to record its reading.',
      action: { type: 'measure', item: 'gauge' },
      record: [{ label: 'p at 60 mL', value: p(60), unit: 'kPa' }],
      observe: 'At 60 mL the gauge reads 100 kPa, atmospheric pressure.',
    },
    ...reading(40),
    ...reading(30),
    ...reading(20),
    {
      title: 'Check p × V',
      action: {
        type: 'input',
        prompt: 'Multiply pressure by volume for the 30 mL reading. What is p × V?',
        answer: (d) => d['p at 30 mL'] * 30,
        unit: 'kPa mL',
        solution: 'p × V = 200 kPa × 30 mL = 6000 kPa mL, the same as 100 × 60 at the start.',
      },
      graph: {
        title: 'Pressure against 1/volume',
        xLabel: '1/V / mL⁻¹',
        yLabel: 'p / kPa',
        xRange: [0, 0.06],
        yRange: [0, 320],
        series: [{ points: [60, 40, 30, 20].map((v) => /** @type {[number, number]} */ ([1 / v, p(v)])), mode: 'points', fit: true }],
      },
    },
    {
      title: 'Predict a new pressure',
      action: {
        type: 'input',
        prompt: 'What pressure would the same air have at 25 mL?',
        answer: K / 25,
        unit: 'kPa',
        solution: 'p₂ = p₁V₁ ÷ V₂ = 100 × 60 ÷ 25 = 240 kPa.',
      },
    },
  ],
  summary: [
    'At constant temperature, `pV` is constant for a fixed amount of gas.',
    'p against 1/V is a straight line through the origin.',
    'Compress slowly: fast compression warms the gas and breaks the constant-temperature condition.',
  ],
  cover: 5,
});
