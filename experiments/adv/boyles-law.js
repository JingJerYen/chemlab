// @ts-check
import { defineExperiment, tr } from '../../src/define.js';

const K = 6000; // p × V in kPa mL at room temperature for this sample of air
const p = (v) => Math.round(K / v);

/** Compress to a volume, then read the gauge. */
function reading(v) {
  return [
    {
      title: tr(`Push the piston in until the volume is ${v} mL`, `將活塞往內推，直到體積為 ${v} mL`),
      detail: tr('Hold the plate on top of the piston and push it down slowly, so the gas stays at room temperature.', '按住活塞頂端的壓板慢慢往下推，讓氣體維持在室溫。'),
      action: /** @type {const} */ ({ type: 'set', control: 'volume', value: v }),
      settle: 0.4,
    },
    {
      title: tr('Read the pressure gauge', '讀取壓力計'),
      action: /** @type {const} */ ({ type: 'measure', item: 'gauge' }),
      record: [{ label: tr(`p at ${v} mL`, `${v} mL 時的 p`), value: p(v), unit: 'kPa' }],
      observe: tr(`At ${v} mL the gauge reads ${p(v)} kPa.`, `體積為 ${v} mL 時，壓力計的讀數是 ${p(v)} kPa。`),
    },
  ];
}

export default defineExperiment({
  id: 'boyles-law',
  title: tr("Boyle's law", '波以耳定律'),
  subtitle: tr('Squeeze a fixed mass of air and find how pressure depends on volume.', '壓縮一定質量的空氣，找出壓力與體積的關係。'),
  level: 'adv',
  field: 'physical',
  topics: ['gases'],
  minutes: 30,
  difficulty: 1,
  symbol: 'pV',
  objective: tr('Measure the pressure of a trapped sample of air at several volumes and test whether p × V is constant at fixed temperature.', '測量一份密閉空氣在不同體積下的壓力，檢驗在定溫下 p × V 是否為定值。'),
  theory: [
    tr('Gas pressure comes from molecules striking the walls of the container. Halve the volume and the molecules hit the walls twice as often.', '氣體的壓力來自分子對容器壁的撞擊。體積減半，分子撞擊器壁的頻率就變成兩倍。'),
    tr("**Boyle's law**: for a fixed amount of gas at constant temperature, pressure is inversely proportional to volume, `pV = constant`.", '**波以耳定律**：定量的氣體在定溫下，壓力與體積成反比，`pV = constant`（pV 為定值）。'),
    tr('A plot of p against 1/V is therefore a straight line through the origin.', '因此，以 p 對 1/V 作圖，會得到一條通過原點的直線。'),
  ],
  equations: ['p1V1 = p2V2'],
  safety: [tr('Do not exceed the maximum pressure marked on the apparatus.', '不可超過儀器上標示的最大壓力。'), tr('Wear eye protection whenever a gas is under pressure.', '只要氣體處於加壓狀態，就必須戴護目鏡。')],
  reagents: [],
  scene: [
    { id: 'piston', kind: 'piston', x: 420, label: tr('Air trapped under a piston', '活塞下的密閉空氣'), props: { n: 26 } },
    { id: 'gauge', kind: 'meter', x: 640, label: tr('Pressure gauge', '壓力計'), props: { title: tr('PRESSURE', '壓力') }, state: { reading: 100, unit: 'kPa' } },
  ],
  controls: [
    {
      id: 'volume', label: tr('Volume', '體積'), min: 20, max: 60, step: 5, value: 60, unit: 'mL', on: 'piston', travel: 152, with: ['gauge'],
      apply: (v, api) => {
        api.set('piston', { plunger: (v - 10) / 50 });
        api.set('gauge', { reading: p(v) });
      },
    },
  ],
  micro: {
    caption: tr('Air molecules move freely. In a smaller space they strike the walls more often: that is higher pressure.', '空氣分子自由運動。空間變小時，分子撞擊器壁的次數變多：這就是壓力升高的原因。'),
    medium: 'gas',
    species: { n: { label: 'N2', color: '#8fc7ff', r: 10 }, o: { label: 'O2', color: '#ff8f8f', r: 10 } },
    init: { n: 12, o: 3 },
    speed: 1.4,
  },
  steps: [
    {
      title: tr('Read the gauge at the starting volume of 60 mL', '讀取初始體積 60 mL 時的壓力計'),
      detail: tr('Click the gauge to record its reading.', '點一下壓力計，記錄讀數。'),
      action: { type: 'measure', item: 'gauge' },
      record: [{ label: tr('p at 60 mL', '60 mL 時的 p'), value: p(60), unit: 'kPa' }],
      observe: tr('At 60 mL the gauge reads 100 kPa, atmospheric pressure.', '體積為 60 mL 時，壓力計的讀數是 100 kPa，也就是大氣壓力。'),
    },
    ...reading(40),
    ...reading(30),
    ...reading(20),
    {
      title: tr('Check p × V', '檢驗 p × V'),
      action: {
        type: 'input',
        prompt: tr('Multiply pressure by volume for the 30 mL reading. What is p × V?', '把 30 mL 那一組讀數的壓力乘以體積。p × V 是多少？'),
        answer: (d) => d['p at 30 mL'] * 30,
        unit: 'kPa mL',
        solution: tr('p × V = 200 kPa × 30 mL = 6000 kPa mL, the same as 100 × 60 at the start.', 'p × V = 200 kPa × 30 mL = 6000 kPa mL，和一開始的 100 × 60 相同。'),
      },
      graph: {
        title: tr('Pressure against 1/volume', '壓力對 1/體積的關係圖'),
        xLabel: '1/V / mL⁻¹',
        yLabel: 'p / kPa',
        xRange: [0, 0.06],
        yRange: [0, 320],
        series: [{ points: [60, 40, 30, 20].map((v) => /** @type {[number, number]} */ ([1 / v, p(v)])), mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Predict a new pressure', '預測新的壓力'),
      action: {
        type: 'input',
        prompt: tr('What pressure would the same air have at 25 mL?', '同一份空氣在 25 mL 時的壓力會是多少？'),
        answer: K / 25,
        unit: 'kPa',
        solution: 'p₂ = p₁V₁ ÷ V₂ = 100 × 60 ÷ 25 = 240 kPa.',
      },
    },
  ],
  summary: [
    tr('At constant temperature, `pV` is constant for a fixed amount of gas.', '在定溫下，定量氣體的 `pV` 為定值。'),
    tr('p against 1/V is a straight line through the origin.', '以 p 對 1/V 作圖，是一條通過原點的直線。'),
    tr('Compress slowly: fast compression warms the gas and breaks the constant-temperature condition.', '壓縮時要慢：快速壓縮會使氣體升溫，破壞定溫的條件。'),
  ],
  cover: 5,
});
