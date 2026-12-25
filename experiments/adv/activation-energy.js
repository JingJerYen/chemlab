// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const R = 8.31; // J K^-1 mol^-1

// Clock times for 10 mL of solution A + 10 mL of solution B, consistent with Ea close to 51 kJ mol^-1.
const RUNS = [
  { n: 1, celsius: 20, seconds: 120, real: 8, speed: 0.8, p: 0.06 },
  { n: 2, celsius: 30, seconds: 59, real: 6.5, speed: 1.1, p: 0.12 },
  { n: 3, celsius: 40, seconds: 31, real: 5, speed: 1.5, p: 0.24 },
  { n: 4, celsius: 50, seconds: 17, real: 4, speed: 2, p: 0.48 },
];

/** Arrhenius plot: x = 1000/T (so the axis reads in 10^-3 K^-1), y = ln(1/t). */
const POINTS = RUNS.map((r) => /** @type {[number, number]} */ ([1000 / (r.celsius + 273), Math.log(1 / r.seconds)]));
const N = POINTS.length;
const SX = POINTS.reduce((a, q) => a + q[0], 0);
const SY = POINTS.reduce((a, q) => a + q[1], 0);
const SXX = POINTS.reduce((a, q) => a + q[0] * q[0], 0);
const SXY = POINTS.reduce((a, q) => a + q[0] * q[1], 0);
const SLOPE = (N * SXY - SX * SY) / (N * SXX - SX * SX);
const INTERCEPT = (SY - SLOPE * SX) / N;
// Two points read from the best-fit line, as a student would take them from the graph.
const X1 = 3.1;
const X2 = 3.4;
const Y1 = Number((SLOPE * X1 + INTERCEPT).toFixed(2));
const Y2 = Number((SLOPE * X2 + INTERCEPT).toFixed(2));
const GRADIENT = (Y2 - Y1) / ((X2 - X1) * 1e-3); // in K
const EA = (-GRADIENT * R) / 1000; // kJ mol^-1

/** @returns {import('../../src/types').MicroDef} */
const micro = (r, mixed) => ({
  caption: tr(
    `At ${r.celsius} °C: only collisions with at least the activation energy turn \`I^-\` into \`I2\`. Warmer particles move faster and far more collisions succeed.`,
    `${r.celsius} °C 時：只有能量達到活化能的碰撞，才能把 \`I^-\` 變成 \`I2\`。溫度越高，粒子運動越快，成功的碰撞也多得多。`,
  ),
  speed: r.speed,
  species: {
    i: { label: 'I^-', color: '#c9a6ff', r: 10 },
    t: { label: 'S2O3^2-', color: '#6fb8ff', r: 13 },
    p: { label: 'S2O8^2-', color: '#ffb35a', r: 15 },
    i2: { label: 'I2', color: '#27306e', r: 13 },
    s: { label: 'SO4^2-', color: '#f2d24b', r: 11 },
  },
  init: mixed ? { i: 14, t: 2, p: 6 } : { i: 14, t: 2 },
  rules: [
    { a: 'p', b: 'i', also: 'i', out: ['i2', 's', 's'], p: r.p },
    { a: 'i2', b: 't', also: 't', out: ['i', 'i'] },
  ],
});

/** Mix the two warmed solutions and time the clock at one temperature. */
function run(r) {
  const kelvin = r.celsius + 273;
  /** @type {import('../../src/types').Step[]} */
  const steps = [];
  if (r.n > 1) {
    steps.push({
      title: tr(`Run ${r.n}: raise the water bath to ${r.celsius} °C`, `第 ${r.n} 次：將水浴升溫至 ${r.celsius} °C`),
      detail: tr(
        'Turn the knob under the water bath. Clean tubes with fresh 10 mL portions of solutions A and B are put in the bath for you. Wait until the thermometer in tube A has stopped rising.',
        '轉動水浴下方的旋鈕。水浴中已替你換上乾淨的試管，各裝有新的 10 mL 溶液 A 和溶液 B。等試管 A 中溫度計的讀數不再上升。',
      ),
      hints: [tr('The water-bath temperature is set with the knob on the bench front under it.', '水浴的溫度用它下方的旋鈕設定。')],
      action: { type: 'set', control: 'temp', value: r.celsius, tolerance: 0 },
      effects: [
        { on: 'a', set: { level: 0.3, color: C.water, stir: 0 }, over: 0.5 },
        { on: 'b', set: { level: 0.3, color: C.water }, over: 0.5 },
      ],
      settle: 2.7,
      observe: tr(`The thermometer in tube A climbs and settles at ${r.celsius}.0 °C. Both solutions are colourless.`, `試管 A 中溫度計的讀數上升，最後穩定在 ${r.celsius}.0 °C。兩種溶液都是無色。`),
      explain: tr(
        'Both solutions must be at the bath temperature before they meet. Otherwise the mixture would start cooler than the temperature you record.',
        '兩種溶液混合之前，都必須達到水浴的溫度。否則混合液一開始的溫度會低於你記錄的溫度。',
      ),
      micro: micro(r, false),
    });
  }
  steps.push(
    {
      title: tr(`${r.n === 1 ? 'Run 1: p' : 'P'}our tube B into tube A`, `${r.n === 1 ? '第 1 次：' : ''}將試管 B 的溶液倒入試管 A`),
      detail: r.n === 1
        ? tr(
            'Check that the thermometer in tube A is steady at the bath temperature. Then add all of solution B at once, stir with the thermometer and keep tube A in the bath.',
            '先確認試管 A 中溫度計的讀數已穩定在水浴的溫度。然後把溶液 B 一次全部倒入，用溫度計攪拌，並讓試管 A 留在水浴中。',
          )
        : tr(
            'Add it all at once and keep tube A in the bath, so the mixture stays at the set temperature while you time it.',
            '一次全部倒入，並讓試管 A 留在水浴中，這樣計時期間混合液才會維持在設定的溫度。',
          ),
      action: { type: 'pour', from: 'b', to: 'a' },
      effects: [
        { on: 'b', set: { level: 0 }, over: 0.6 },
        { on: 'a', set: { level: 0.6, stir: 0.8 }, over: 0.4 },
        { on: 'a', set: { stir: 0 }, over: 0.8, delay: 0.5 },
        { sfx: 'pour' },
      ],
      settle: 0.6,
      observe: tr('The mixture in tube A is colourless.', '試管 A 中的混合液無色。'),
      microAdd: { p: 6 },
    },
    {
      title: tr(`Time the reaction at ${r.celsius} °C`, `測量 ${r.celsius} °C 時的反應時間`),
      detail: tr('Stop the clock the instant the blue-black colour appears.', '藍黑色一出現，就立刻按停碼錶。'),
      hints: r.n === 4 ? [tr('This run is fast. Be ready as soon as the clock starts.', '這一次反應很快。碼錶一開始計時，你就要準備好。')] : undefined,
      action: {
        type: 'timing',
        prompt: tr('Stop the clock the instant the mixture turns blue-black.', '混合液一變成藍黑色，就立刻按停碼錶。'),
        seconds: r.seconds,
        realSeconds: r.real,
        recordAs: tr(`Time at ${r.celsius} °C`, `${r.celsius} °C 時的時間`),
        during: [{ on: 'a', set: { color: C.starchIodine }, delay: r.real - 0.3 }],
      },
      effects: [{ on: 'a', set: { color: C.starchIodine }, over: 0.2 }],
      observe: tr(`At ${r.celsius} °C the mixture turns blue-black after about ${r.seconds} s.`, `${r.celsius} °C 時，混合液約在 ${r.seconds} s 後變成藍黑色。`),
      equation: r.n === 1 ? ['S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)', 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)'] : undefined,
      explain: r.n === 1
        ? tr(
            'The colour appears when the fixed amount of thiosulfate has been used up. The same amount of iodine forms before the colour in every run, so 1/t is proportional to the rate constant k.',
            '固定量的硫代硫酸根用完時，顏色就會出現。每一次實驗在顏色出現前生成的碘量都相同，所以 1/t 與速率常數 k 成正比。',
          )
        : undefined,
      record: [{ label: tr(`T, run ${r.n}`, `第 ${r.n} 次的 T`), value: kelvin, unit: 'K' }],
    },
  );
  return steps;
}

export default defineExperiment({
  id: 'activation-energy',
  title: tr('Activation energy from a clock reaction', '由時鐘反應求活化能'),
  subtitle: tr('Time the iodine clock at four temperatures and find Ea from an Arrhenius plot.', '在四種溫度下為碘鐘反應計時，由阿瑞尼斯圖求出 Ea。'),
  level: 'adv',
  field: 'physical',
  topics: ['kinetics'],
  minutes: 60,
  difficulty: 3,
  symbol: 'Ea',
  objective: tr(
    'Measure how the rate of the peroxodisulfate and iodide clock reaction changes between 20 °C and 50 °C, plot ln(1/t) against 1/T and calculate the activation energy from the gradient.',
    '測量過二硫酸根與碘離子的時鐘反應在 20 °C 到 50 °C 之間速率的變化，以 ln(1/t) 對 1/T 作圖，並由斜率計算活化能。',
  ),
  theory: [
    tr(
      'Particles react only if they collide with at least the **activation energy**, Ea. Raising the temperature moves the Maxwell-Boltzmann distribution to higher energies, so a much larger fraction of collisions can succeed.',
      '粒子碰撞時的能量至少要達到**活化能** Ea，才會發生反應。溫度升高時，馬克士威–波茲曼分布往高能量的方向移動，所以能成功反應的碰撞比例大幅增加。',
    ),
    tr(
      'The **Arrhenius equation** puts this in numbers: k = A e^(−Ea/RT), or in logarithmic form ln k = ln A − Ea/(RT). A graph of ln k against 1/T is a straight line with gradient −Ea/R.',
      '**阿瑞尼斯方程式**把這個關係寫成數學式：k = A e^(−Ea/RT)，取對數後為 ln k = ln A − Ea/(RT)。以 ln k 對 1/T 作圖會得到一條直線，斜率為 −Ea/R。',
    ),
    tr(
      'In a clock reaction the concentrations are the same in every run and the same amount of iodine forms before the colour appears. The time t is then inversely proportional to k, so ln(1/t) can be plotted in place of ln k. The gradient is unchanged.',
      '時鐘反應中，每一次實驗的濃度都相同，顏色出現前生成的碘量也相同。因此時間 t 與 k 成反比，可以用 ln(1/t) 代替 ln k 來作圖，斜率不變。',
    ),
    tr(
      'T must be in **kelvin**, and both solutions must reach the bath temperature before they are mixed.',
      'T 必須以**克耳文**為單位，而且兩種溶液都要先達到水浴的溫度才能混合。',
    ),
  ],
  equations: [
    'S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
  ],
  safety: [
    tr(
      'Potassium peroxodisulfate is an oxidiser, is harmful if swallowed and is an irritant that can cause sensitisation: avoid skin contact.',
      '過二硫酸鉀是氧化劑，吞食有害，具刺激性並可能引起過敏：避免接觸皮膚。',
    ),
    tr(
      'Water at 50 °C can scald. Lift tubes out of the bath by the rim and mop up spills round the bath at once.',
      '50 °C 的水會燙傷人。從水浴取出試管時要拿管口邊緣，水浴周圍有水濺出要立刻擦乾。',
    ),
    tr('Wear eye protection. Stir gently with the thermometer and never use it to crush solids.', '配戴護目鏡。用溫度計攪拌時動作要輕，絕對不可用它壓碎固體。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'mix', name: tr('Solution A: iodide mixture', '溶液 A：碘化鉀混合液'), formula: 'KI + Na2S2O3', conc: tr('with starch', '含澱粉'), color: C.water, form: 'solution' },
    { id: 'k2s2o8', name: tr('Solution B: oxidant', '溶液 B：氧化劑'), formula: 'K2S2O8', conc: '0.10 M', color: C.water, form: 'solution', hazards: ['oxidizer', 'harmful'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'bath', kind: 'waterBath', x: 450, label: tr('Water bath', '水浴'), state: { temp: 20 } },
    { id: 'a', kind: 'boilingTube', in: 'bath', label: tr('Tube A', '試管 A'), props: { slot: 0, of: 3 } },
    { id: 'b', kind: 'boilingTube', in: 'bath', label: tr('Tube B', '試管 B'), props: { slot: 2, of: 3 } },
    { id: 'thermo', kind: 'thermometer', in: 'a' },
  ],
  controls: [
    {
      id: 'temp', label: tr('Water bath', '水浴'), min: 20, max: 60, step: 5, value: 20, unit: '°C', on: 'bath',
      apply: (v, api) => {
        api.set('bath', { temp: v, vapor: v > 40 ? (v - 40) / 40 : 0 }, 0.5);
        api.set('a', { temp: v }, 2.4);
        api.set('b', { temp: v }, 2.4);
      },
    },
  ],
  micro: { ...micro(RUNS[0], false), init: {} },
  steps: [
    {
      title: tr('Measure 10 mL of solution A into tube A', '量取 10 mL 溶液 A 放入試管 A'),
      detail: tr(
        'Solution A holds potassium iodide (0.20 M), a small fixed amount of sodium thiosulfate (0.0050 M) and starch. Tube A stands in the water bath with a thermometer in it.',
        '溶液 A 含有碘化鉀（0.20 M）、少量而固定的硫代硫酸鈉（0.0050 M）和澱粉。試管 A 放在水浴中，裡面插著一支溫度計。',
      ),
      action: { type: 'add', reagent: 'mix', to: 'a', amount: '10 mL' },
      effects: [{ on: 'a', set: { level: 0.3, color: C.water }, over: 1 }],
      observe: tr('Colourless solution A in tube A. The thermometer reads 20.0 °C.', '試管 A 中有無色的溶液 A。溫度計的讀數為 20.0 °C。'),
      microAdd: { i: 14, t: 2 },
      wrong: [{ if: 'add:mix>b', say: tr('Put solution A in tube A, the one with the thermometer. Tube B is for the peroxodisulfate.', '溶液 A 要放入試管 A，也就是插著溫度計的那一支。試管 B 是用來裝過二硫酸鉀溶液的。') }],
    },
    {
      title: tr('Measure 10 mL of solution B into tube B', '量取 10 mL 溶液 B 放入試管 B'),
      detail: tr(
        'Solution B is 0.10 M potassium peroxodisulfate, the oxidising agent. It warms up in its own tube, so the reaction cannot start until you choose to mix them.',
        '溶液 B 是 0.10 M 的過二硫酸鉀，也就是氧化劑。它在自己的試管中單獨升溫，所以在你決定混合之前，反應不會開始。',
      ),
      hints: [tr('The two solutions must stay apart until both are at the bath temperature.', '兩種溶液都達到水浴的溫度之前，必須分開放置。')],
      action: { type: 'add', reagent: 'k2s2o8', to: 'b', amount: '10 mL' },
      effects: [{ on: 'b', set: { level: 0.3, color: C.water }, over: 1 }],
      observe: tr('Colourless peroxodisulfate solution in tube B, standing in the same bath.', '試管 B 中有無色的過二硫酸鉀溶液，放在同一個水浴中。'),
      wrong: [{ if: 'add:k2s2o8>a', say: tr('Not yet. If the solutions meet now the clock starts before you are ready. The peroxodisulfate goes in tube B.', '還不行。兩種溶液現在就接觸的話，你還沒準備好，反應就開始了。過二硫酸鉀溶液要放入試管 B。') }],
    },
    ...run(RUNS[0]),
    {
      title: tr('Predict the effect of a 10 °C rise', '預測升溫 10 °C 的影響'),
      action: {
        type: 'choose',
        prompt: tr(
          'Run 1 took about 120 s at 20 °C (293 K). The bath will now be raised to 30 °C (303 K). What time do you expect?',
          '第 1 次在 20 °C（293 K）時約花了 120 s。現在要把水浴升溫到 30 °C（303 K）。你預期時間會是多少？',
        ),
        options: [
          tr('About 116 s, because the kelvin temperature has risen by only 3 %', '約 116 s，因為克耳文溫度只上升了 3 %'),
          tr('About 60 s: roughly twice as fast', '約 60 s：速率大約變為兩倍'),
          tr('About 12 s: ten times as fast', '約 12 s：速率變為十倍'),
          tr('About 120 s again, because the concentrations are unchanged', '仍然約 120 s，因為濃度沒有改變'),
        ],
        answer: 1,
        feedback: [
          tr(
            'The particles do collide slightly more often, but that is a tiny effect. Think about the fraction of collisions with enough energy.',
            '粒子的碰撞頻率確實略為增加，但影響很小。想想看，能量足夠的碰撞所占的比例會怎麼變。',
          ),
          null,
          tr('The rise is large, but not that large for a 10 °C change near room temperature.', '速率確實增加很多，但在室溫附近只升高 10 °C，還不至於增加這麼多。'),
          tr('Concentration is not the only thing that sets the rate. The rate constant itself depends on temperature.', '決定速率的不只是濃度。速率常數本身也會隨溫度改變。'),
        ],
      },
      explain: tr(
        'For many reactions with Ea near 50 kJ mol⁻¹, a 10 °C rise near room temperature roughly doubles the rate. You are about to measure it.',
        '許多 Ea 接近 50 kJ mol⁻¹ 的反應，在室溫附近每升高 10 °C，速率大約加倍。接下來你就要實際測量。',
      ),
    },
    ...run(RUNS[1]),
    ...run(RUNS[2]),
    ...run(RUNS[3]),
    {
      title: tr('Process the 50 °C result', '處理 50 °C 的數據'),
      detail: tr('Each run gives one point: x = 1/T (T in kelvin) and y = ln(1/t).', '每一次實驗提供一個點：x = 1/T（T 以克耳文為單位），y = ln(1/t)。'),
      action: {
        type: 'input',
        prompt: tr('Calculate ln(1/t) for your run at 50 °C. Include the minus sign.', '計算你在 50 °C 那一次的 ln(1/t)。記得寫出負號。'),
        answer: (d) => Math.log(1 / d['Time at 50 °C']),
        tolerance: 0.02,
        solution: tr(
          `For t = 17 s, 1/t = 0.0588 s⁻¹ and ln(0.0588) = −2.83. The x value is 1/323 K = 3.10 × 10⁻³ K⁻¹. The other runs give ln(1/t) = −4.79 (293 K), −4.08 (303 K) and −3.43 (313 K).`,
          `t = 17 s 時，1/t = 0.0588 s⁻¹，ln(0.0588) = −2.83。x 值為 1/323 K = 3.10 × 10⁻³ K⁻¹。其他幾次的 ln(1/t) 為 −4.79（293 K）、−4.08（303 K）和 −3.43（313 K）。`,
        ),
      },
      graph: {
        title: tr('Arrhenius plot', '阿瑞尼斯圖'),
        xLabel: '1/T / 10⁻³ K⁻¹',
        yLabel: 'ln(1/t)',
        xRange: [3.05, 3.45],
        yRange: [-5.2, -2.4],
        series: [{ points: POINTS, mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Find the gradient of the best-fit line', '求出最適直線的斜率'),
      detail: tr(
        'Open the **Graph** tab. Take two points on the line that are far apart, not two of your data points. Remember that the x axis is in units of 10⁻³ K⁻¹.',
        '打開**圖表**分頁。在直線上取兩個相距較遠的點，而不是取你的兩個數據點。記得 x 軸的單位是 10⁻³ K⁻¹。',
      ),
      hints: [tr('Gradient = change in y ÷ change in x. Here the change in x is 0.30 × 10⁻³ K⁻¹.', '斜率 = y 的變化量 ÷ x 的變化量。這裡 x 的變化量是 0.30 × 10⁻³ K⁻¹。')],
      action: {
        type: 'input',
        prompt: tr(
          `The best-fit line passes through (${X1.toFixed(2)} × 10⁻³ K⁻¹, ${Y1.toFixed(2)}) and (${X2.toFixed(2)} × 10⁻³ K⁻¹, ${Y2.toFixed(2)}). What is its gradient, in K? Include the sign.`,
          `最適直線通過 (${X1.toFixed(2)} × 10⁻³ K⁻¹, ${Y1.toFixed(2)}) 和 (${X2.toFixed(2)} × 10⁻³ K⁻¹, ${Y2.toFixed(2)}) 兩點。它的斜率是多少（單位為 K）？記得寫出正負號。`,
        ),
        answer: GRADIENT,
        tolerance: 0.02,
        unit: 'K',
        solution: tr(
          `Gradient = (${Y2.toFixed(2)} − (${Y1.toFixed(2)})) ÷ ((${X2.toFixed(2)} − ${X1.toFixed(2)}) × 10⁻³ K⁻¹) = ${(Y2 - Y1).toFixed(2)} ÷ 0.00030 = ${Math.round(GRADIENT)} K. The line slopes down: a larger 1/T means a lower temperature and a slower reaction.`,
          `斜率 = (${Y2.toFixed(2)} − (${Y1.toFixed(2)})) ÷ ((${X2.toFixed(2)} − ${X1.toFixed(2)}) × 10⁻³ K⁻¹) = ${(Y2 - Y1).toFixed(2)} ÷ 0.00030 = ${Math.round(GRADIENT)} K。直線向右下傾斜：1/T 越大，表示溫度越低、反應越慢。`,
        ),
      },
      record: [{ label: tr('Gradient', '斜率'), value: Math.round(GRADIENT), unit: 'K' }],
    },
    {
      title: tr('Calculate the activation energy', '計算活化能'),
      action: {
        type: 'input',
        prompt: tr('Gradient = −Ea/R, with R = 8.31 J K⁻¹ mol⁻¹. Calculate Ea in kJ mol⁻¹.', '斜率 = −Ea/R，其中 R = 8.31 J K⁻¹ mol⁻¹。計算 Ea，單位為 kJ mol⁻¹。'),
        answer: (d) => (-d['Gradient'] * R) / 1000,
        tolerance: 0.02,
        unit: 'kJ mol^-1',
        solution: tr(
          `Ea = −gradient × R = ${Math.round(-GRADIENT)} K × 8.31 J K⁻¹ mol⁻¹ = ${Math.round(-GRADIENT * R)} J mol⁻¹ = ${EA.toFixed(1)} kJ mol⁻¹. The accepted value for this reaction is close to 52 kJ mol⁻¹.`,
          `Ea = −斜率 × R = ${Math.round(-GRADIENT)} K × 8.31 J K⁻¹ mol⁻¹ = ${Math.round(-GRADIENT * R)} J mol⁻¹ = ${EA.toFixed(1)} kJ mol⁻¹。這個反應的公認值接近 52 kJ mol⁻¹。`,
        ),
      },
    },
    {
      title: tr('Explain the size of the temperature effect', '解釋溫度的影響為何這麼大'),
      action: {
        type: 'choose',
        prompt: tr(
          'From 20 °C to 30 °C the average kinetic energy of the particles rises by about 3 %, yet the rate doubles. Why?',
          '從 20 °C 升到 30 °C，粒子的平均動能只增加約 3 %，速率卻加倍。為什麼？',
        ),
        options: [
          tr('The particles collide about twice as often', '粒子的碰撞頻率大約變為兩倍'),
          tr('The activation energy is lower at the higher temperature', '溫度較高時活化能較低'),
          tr('The reaction becomes more exothermic when it is warmed', '升溫後反應放出的熱更多'),
          tr('The fraction of collisions with energy of at least Ea roughly doubles', '能量至少達到 Ea 的碰撞所占的比例大約加倍'),
        ],
        answer: 3,
        feedback: [
          tr('Collision frequency rises only by a per cent or two for a 10 K change.', '溫度改變 10 K，碰撞頻率只增加百分之一、二。'),
          tr('Ea is a property of the reaction pathway. Only a catalyst changes it.', 'Ea 是反應途徑本身的性質，只有催化劑能改變它。'),
          tr('The enthalpy change does not control the rate.', '焓變化並不決定反應速率。'),
          null,
        ],
      },
      explain: tr(
        'Only the high-energy tail of the Maxwell-Boltzmann distribution lies beyond Ea, and that tail grows very steeply with temperature. This is the e^(−Ea/RT) factor in the Arrhenius equation.',
        '馬克士威–波茲曼分布中，只有高能量的尾端超過 Ea，而這一段會隨溫度升高而急遽增大。這就是阿瑞尼斯方程式中的 e^(−Ea/RT) 因子。',
      ),
    },
  ],
  wrong: [
    { if: 'drag:a>b', say: tr('Pour tube B into tube A. Tube A holds the thermometer, so you can check the temperature of the mixture.', '要把試管 B 倒入試管 A。溫度計在試管 A 裡，這樣你才能確認混合液的溫度。') },
    { if: 'add:water>a', say: tr('Do not dilute it. Every run must use the same concentrations, so that only the temperature changes.', '不要稀釋。每一次實驗的濃度都必須相同，這樣才只有溫度改變。') },
    { if: 'add:water>b', say: tr('Do not dilute it. Every run must use the same concentrations, so that only the temperature changes.', '不要稀釋。每一次實驗的濃度都必須相同，這樣才只有溫度改變。') },
    { if: 'tap:bath', say: tr('The bath temperature is set with the knob under it.', '水浴的溫度用它下方的旋鈕設定。') },
  ],
  summary: [
    tr(
      'Warm both solutions to the bath temperature before mixing, and keep the mixture in the bath while you time it.',
      '混合之前，先讓兩種溶液都達到水浴的溫度；計時期間混合液要留在水浴中。',
    ),
    tr('With the same concentrations in every run, 1/t is proportional to the rate constant k.', '每一次實驗的濃度都相同時，1/t 與速率常數 k 成正比。'),
    tr(
      'A plot of ln(1/t) against 1/T (in K⁻¹) is a straight line with gradient −Ea/R, so Ea = −gradient × R.',
      '以 ln(1/t) 對 1/T（單位為 K⁻¹）作圖會得到一條直線，斜率為 −Ea/R，所以 Ea = −斜率 × R。',
    ),
    tr('Here Ea is about 51 kJ mol⁻¹: a 10 °C rise near room temperature roughly doubles the rate.', '本實驗的 Ea 約為 51 kJ mol⁻¹：在室溫附近升高 10 °C，速率大約加倍。'),
    tr(
      'The rate rises because many more collisions have at least the activation energy, not because collisions are much more frequent.',
      '速率增加，是因為能量達到活化能的碰撞多了很多，而不是因為碰撞頻率大幅增加。',
    ),
  ],
  cover: 11,
});
