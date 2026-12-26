// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const IODINE_STOCK = 'rgba(190,104,22,0.86)';
const I_START = 'rgba(222,158,44,0.72)';
const I_MID = 'rgba(230,188,92,0.42)';
const I_LOW = 'rgba(236,216,156,0.16)';

const LOG_S = 180; // logging time per run, s
const REAL_S = 7; // time a run takes on screen, s
const EPS = 800; // calibration of this colorimeter: A = 800 × [I2] in a 1 cm cuvette
const K = 2.7e-5; // dm^3 mol^-1 s^-1 at 25 °C

/** Absorbance against time: a straight line, because the rate does not depend on [I2]. */
const line = (a0, propanone, acid) => (t) => Math.max(0, a0 - EPS * K * propanone * acid * t);
const RUNS = {
  1: { a0: 0.772, propanone: 0.4, acid: 0.2, color: '#f2c14e', vols: { propanone: '0.60', hcl: '0.60', water: '1.20' } },
  2: { a0: 0.745, propanone: 0.8, acid: 0.2, color: '#f0703a', vols: { propanone: '1.20', hcl: '0.60', water: '0.60' } },
};
const fn = (n) => line(RUNS[n].a0, RUNS[n].propanone, RUNS[n].acid);
const aEnd = (n) => Number(fn(n)(LOG_S).toFixed(3));
const twoPoints = (f) => /** @type {[number, number][]} */ ([[0, f(0)], [LOG_S, f(LOG_S)]]);

const SPECIES = {
  p: { label: tr('keto', '酮式'), color: '#8fb8d8', r: 13 },
  h: { label: 'H^+', color: '#ff6b5e', r: 7 },
  e: { label: tr('enol', '烯醇'), color: '#7ed957', r: 13 },
  i: { label: 'I2', color: '#b5651d', r: 10 },
  pi: { label: 'RI', color: '#c9a6ff', r: 13 },
};
const RULES = [
  { a: 'p', b: 'h', out: ['e', 'h'], p: 0.035 },
  { a: 'e', b: 'i', out: ['pi', 'h'] },
];

/** Make up one reaction mixture in a cuvette, put it in the colorimeter and log it. */
function run(n) {
  const r = RUNS[n];
  const c = `c${n}`;
  const lv = (ml) => Number(((ml / 3) * 0.82).toFixed(3));
  const v1 = Number(r.vols.propanone);
  const v2 = v1 + Number(r.vols.hcl);
  const v3 = v2 + Number(r.vols.water);
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: tr(`Run ${n}: pipette ${r.vols.propanone} mL of propanone solution into cuvette ${n}`, `第 ${n} 次：吸取 ${r.vols.propanone} mL 丙酮溶液放入比色槽 ${n}`),
      detail: n === 1
        ? tr('Each mixture has a total volume of 3.00 mL, made up with an adjustable micropipette. Use a fresh tip for each solution.', '每份混合液的總體積都是 3.00 mL，用可調式微量吸管量取。每種溶液都要換新的吸管尖。')
        : tr('This run has twice the volume of propanone solution, so `[CH3COCH3]` in the mixture is doubled to 0.800 mol dm⁻³.', '這次丙酮溶液的體積加倍，所以混合液中的 `[CH3COCH3]` 加倍為 0.800 mol dm⁻³。'),
      action: { type: 'add', reagent: 'propanone', to: c, amount: `${r.vols.propanone} mL`, mode: 'pipette' },
      effects: [{ on: c, set: { level: lv(v1), color: C.water }, over: 0.9 }],
      observe: tr('A colourless solution with the sharp, sweet smell of propanone.', '無色溶液，帶有丙酮刺鼻的甜味。'),
      ...(n === 1
        ? { microAdd: { p: 10 } }
        : {
            micro: {
              caption: tr('Run 2: twice as many propanone (keto) molecules, so enol forms twice as often. Iodine still just waits for it.', '第 2 次：丙酮（酮式）分子多了一倍，所以生成烯醇的頻率也加倍。碘仍然只是在等烯醇出現。'),
              species: SPECIES,
              init: { p: 20 },
              rules: RULES,
            },
          }),
    },
    {
      title: tr(`Add ${r.vols.hcl} mL of 1.00 M hydrochloric acid`, `加入 ${r.vols.hcl} mL 1.00 M 鹽酸`),
      detail: n === 1 ? tr('The acid is a catalyst: it is not used up, but the reaction is far too slow to follow without it.', '酸是催化劑：它不會被消耗，但沒有它，反應會慢到無法追蹤。') : tr('The same volume of acid as in run 1: only one concentration may change at a time.', '酸的體積和第 1 次相同：一次只能改變一種濃度。'),
      action: { type: 'add', reagent: 'hcl', to: c, amount: `${r.vols.hcl} mL`, mode: 'pipette' },
      effects: [{ on: c, set: { level: lv(v2) }, over: 0.9 }],
      observe: tr('Still colourless. Nothing visible happens.', '仍然無色，看不出任何變化。'),
      microAdd: { h: 6 },
    },
    {
      title: tr(`Add ${r.vols.water} mL of deionised water`, `加入 ${r.vols.water} mL 去離子水`),
      detail: n === 1
        ? tr('Water makes the total volume up to 3.00 mL once the iodine has been added.', '加水是為了讓加入碘之後的總體積達到 3.00 mL。')
        : tr('Less water this time, because the extra propanone solution has taken its place.', '這次水加得比較少，因為多出來的丙酮溶液取代了一部分的水。'),
      hints: [tr('The total volume must be 3.00 mL in every run, so that a volume of stock solution always gives the same concentration in the mixture.', '每次實驗的總體積都必須是 3.00 mL，這樣相同體積的原液在混合液中才會有相同的濃度。')],
      action: { type: 'add', reagent: 'water', to: c, amount: `${r.vols.water} mL`, mode: 'pipette' },
      effects: [{ on: c, set: { level: lv(v3) }, over: 0.9 }],
      observe: tr('The cuvette is now about four fifths full of colourless solution.', '比色槽現在裝了約五分之四滿的無色溶液。'),
    },
    {
      title: tr('Add 0.60 mL of iodine solution, cap the cuvette and invert it twice', '加入 0.60 mL 碘溶液，蓋上比色槽的蓋子並倒轉兩次'),
      detail: tr('Iodine goes in **last**: the reaction starts the moment it meets the acidified propanone. In the mixture `[I2]` is 1.00 × 10⁻³ mol dm⁻³, hundreds of times less than the propanone and the acid.', '碘要**最後**才加：它一碰到酸化的丙酮，反應就開始了。混合液中的 `[I2]` 為 1.00 × 10⁻³ mol dm⁻³，只有丙酮和酸的數百分之一。'),
      hints: [tr('Which reagent can you see? The one you are going to follow should start the reaction.', '哪一種試劑有顏色、看得見？你要追蹤的那一種，應該用來啟動反應。')],
      action: { type: 'add', reagent: 'iodine', to: c, amount: '0.60 mL', mode: 'pipette' },
      effects: [
        { on: c, set: { level: 0.82, color: I_START, stir: 1, lid: 1 }, over: 0.6 },
        { on: c, set: { stir: 0 }, over: 0.6, delay: 0.9 },
      ],
      observe: tr('The mixture turns clear yellow-brown.', '混合液變成澄清的黃褐色。'),
      equation: n === 1 ? 'CH3COCH3(aq) + I2(aq) -> CH3COCH2I(aq) + H^+(aq) + I^-(aq)' : undefined,
      explain: n === 1 ? tr('The iodine is dissolved in potassium iodide solution as `I3^-`, the only coloured species present. As it is used up the colour fades.', '碘溶在碘化鉀溶液中，以 `I3^-` 的形式存在，是溶液中唯一有顏色的物種。隨著碘被消耗，顏色逐漸變淡。') : undefined,
      microAdd: { i: 5 },
      settle: 1,
    },
    {
      title: tr('Put the cuvette in the colorimeter', '把比色槽放入比色計'),
      detail: n === 1
        ? tr('The colorimeter has a blue filter (470 nm), the colour that the yellow-brown solution absorbs, and has been zeroed on a cuvette of water. Wipe the clear faces first.', '比色計裝的是藍色濾光片（470 nm），正是黃褐色溶液會吸收的色光，並且已經用一個裝水的比色槽歸零。放入前先把透光面擦乾淨。')
        : tr('Work at the same pace as in run 1 so that about the same time passes before logging starts.', '操作的速度要和第 1 次差不多，讓開始記錄前經過的時間大致相同。'),
      action: { type: 'place', item: c, at: 'spec', how: 'in' },
      effects: [{ on: 'spec', set: { reading: r.a0 }, over: 0.01 }, { on: c, set: { label: '' }, over: 0.01 }, { sfx: 'click' }],
      observe: tr(`The absorbance reads ${r.a0.toFixed(3)}.`, `吸光度讀數為 ${r.a0.toFixed(3)}。`),
      explain: n === 2 ? tr('Both mixtures started at A = 0.800. This one has already lost more iodine in the few seconds before the first reading.', '兩份混合液一開始都是 A = 0.800。這一份在讀到第一個數值前的幾秒內，已經消耗了較多的碘。') : undefined,
    },
    {
      title: tr(`Log the absorbance for ${LOG_S} s`, `記錄吸光度 ${LOG_S} s`),
      detail: tr('Press **Start** and watch the shape of the trace as it is drawn.', '按下**開始記錄**，觀察畫出來的圖線是什麼形狀。'),
      action: {
        type: 'timing', auto: true,
        prompt: tr(`Logging absorbance at 470 nm for ${LOG_S} s.`, `記錄 470 nm 的吸光度，共 ${LOG_S} s。`),
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: tr(`Logging time, run ${n}`, `第 ${n} 次：記錄時間`),
        during: [
          { on: 'spec', set: { reading: aEnd(n) }, ease: 'linear' },
          { on: c, set: { color: n === 1 ? I_MID : I_LOW }, ease: 'linear' },
        ],
        trace: { title: tr('Absorbance against time', '吸光度對時間作圖'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('A at 470 nm', '吸光度 A（470 nm）'), name: tr(`Run ${n}`, `第 ${n} 次`), color: r.color, fn: fn(n), append: n === 2, yRange: [0, 0.8] },
      },
      observe: n === 1
        ? tr(`The absorbance falls steadily from ${r.a0.toFixed(3)} to ${aEnd(n).toFixed(3)}. The trace is a straight line.`, `吸光度穩定地從 ${r.a0.toFixed(3)} 降到 ${aEnd(n).toFixed(3)}。記錄到的圖線是一條直線。`)
        : tr(`The absorbance falls from ${r.a0.toFixed(3)} to ${aEnd(n).toFixed(3)}: again a straight line, but twice as steep. The solution is almost colourless.`, `吸光度從 ${r.a0.toFixed(3)} 降到 ${aEnd(n).toFixed(3)}：同樣是一條直線，但斜率是兩倍。溶液幾乎變成無色。`),
      record: [
        { label: tr(`A at 0 s, run ${n}`, `第 ${n} 次：0 s 時的 A`), value: r.a0 },
        { label: tr(`A at ${LOG_S} s, run ${n}`, `第 ${n} 次：${LOG_S} s 時的 A`), value: aEnd(n) },
        ...(n === 2
          ? [
              { label: tr('Rate, run 2 (2 × propanone)', '第 2 次的速率（2 × 丙酮）'), value: 4.32, unit: '× 10^-6 mol dm^-3 s^-1' },
              { label: tr('Rate, run 3 (2 × acid)', '第 3 次的速率（2 × 酸）'), value: 4.3, unit: '× 10^-6 mol dm^-3 s^-1' },
              { label: tr('Rate, run 4 (2 × iodine)', '第 4 次的速率（2 × 碘）'), value: 2.17, unit: '× 10^-6 mol dm^-3 s^-1' },
            ]
          : []),
      ],
      ...(n === 2
        ? {
            explain: tr('Gradient = (0.123 − 0.745) ÷ 180 = −3.46 × 10⁻³ s⁻¹, so the rate is 4.32 × 10⁻⁶ mol dm⁻³ s⁻¹. Two more runs were made for you in the same way and are in the data table: run 3 with double the acid, run 4 with double the iodine.', '斜率 = (0.123 − 0.745) ÷ 180 = −3.46 × 10⁻³ s⁻¹，所以速率為 4.32 × 10⁻⁶ mol dm⁻³ s⁻¹。另外兩次實驗已經用相同的方法替你做好，結果列在數據表中：第 3 次的酸加倍，第 4 次的碘加倍。'),
            graph: {
              title: tr('Absorbance against time, four runs', '四次實驗的吸光度對時間作圖'),
              xLabel: tr('time / s', '時間 / s'),
              yLabel: tr('A at 470 nm', '吸光度 A（470 nm）'),
              xRange: /** @type {[number, number]} */ ([0, LOG_S]),
              yRange: /** @type {[number, number]} */ ([0, 1.6]),
              series: [
                { name: tr('Run 1', '第 1 次'), color: RUNS[1].color, points: twoPoints(fn(1)), mode: /** @type {const} */ ('line') },
                { name: tr('Run 2', '第 2 次'), color: RUNS[2].color, points: twoPoints(fn(2)), mode: /** @type {const} */ ('line') },
                { name: tr('Run 3', '第 3 次'), color: '#58d68d', points: twoPoints(line(0.748, 0.4, 0.398)), mode: /** @type {const} */ ('line') },
                { name: tr('Run 4', '第 4 次'), color: '#5aa9ff', points: twoPoints(line(1.572, 0.4, 0.201)), mode: /** @type {const} */ ('line') },
              ],
            },
          }
        : {}),
    },
  ];
  return steps;
}

const rate1 = (d) => (d['A at 0 s, run 1'] - d[`A at ${LOG_S} s, run 1`]) / d['Logging time, run 1'] / EPS;

export default defineExperiment({
  id: 'iodination-of-propanone',
  title: tr('Iodination of propanone', '丙酮的碘化反應'),
  subtitle: tr('Use a colorimeter to find a rate equation in which the reactant you watch does not appear.', '用比色計求出速率定律式，而你追蹤的那個反應物卻不在式子裡。'),
  level: 'uni',
  field: 'physical',
  topics: ['kinetics'],
  minutes: 90,
  difficulty: 3,
  symbol: 'I2',
  objective: tr('Follow the acid-catalysed reaction of iodine with propanone by colorimetry, find the order with respect to iodine, propanone and acid, and relate the rate equation to the mechanism.', '以比色法追蹤碘與丙酮在酸催化下的反應，求出對碘、丙酮和酸的反應級數，並把速率定律式和反應機構連結起來。'),
  theory: [
    tr('Propanone reacts with iodine in acid solution to give iodopropanone: `CH3COCH3 + I2 -> CH3COCH2I + H^+ + I^-`. Iodine (present as brown `I3^-` in potassium iodide solution) is the only coloured species, so its concentration can be followed with a colorimeter: by the Beer–Lambert law the absorbance is proportional to `[I2]`.', '丙酮在酸性溶液中與碘反應，生成碘丙酮：`CH3COCH3 + I2 -> CH3COCH2I + H^+ + I^-`。碘（在碘化鉀溶液中以褐色的 `I3^-` 存在）是唯一有顏色的物種，所以可以用比色計追蹤它的濃度：根據比爾定律，吸光度與 `[I2]` 成正比。'),
    tr('The rate equation has the form rate = k`[CH3COCH3]`ᵃ`[H^+]`ᵇ`[I2]`ᶜ. Propanone and acid are present in several-hundred-fold excess over iodine, so their concentrations stay constant during a run. The shape of the absorbance–time trace therefore shows the order in iodine directly: a straight line means the rate does not change as iodine is used up, which is **zero order**.', '速率定律式的形式為：速率 = k`[CH3COCH3]`ᵃ`[H^+]`ᵇ`[I2]`ᶜ。丙酮和酸的量是碘的數百倍，所以在一次實驗中它們的濃度保持不變。因此，吸光度對時間的圖線形狀直接顯示對碘的反應級數：如果是直線，表示碘逐漸消耗時速率並沒有改變，也就是**零級**。'),
    tr('The orders in propanone and acid come from comparing runs in which one concentration is changed and everything else, including the total volume, is kept the same.', '對丙酮和酸的反應級數，則要比較幾次實驗的結果：每次只改變一種濃度，其他條件（包括總體積）都保持相同。'),
    tr('A reactant that is missing from the rate equation takes part only **after** the rate-determining step. Here the slow step is the acid-catalysed conversion of propanone into its enol; the enol then reacts with iodine as fast as it is formed.', '沒有出現在速率定律式中的反應物，是在速率決定步驟**之後**才參與反應。這裡的慢步驟是丙酮在酸催化下轉變成烯醇；烯醇一生成，就立刻與碘反應。'),
  ],
  equations: [
    'CH3COCH3(aq) + I2(aq) -> CH3COCH2I(aq) + H^+(aq) + I^-(aq)',
    'CH3COCH3 + H^+ -> CH3C(OH)=CH2 + H^+',
  ],
  safety: [
    tr('Propanone is highly flammable and its vapour irritates the eyes: no flames, and keep the stock bottle closed.', '丙酮高度易燃，蒸氣會刺激眼睛：不可有火焰，試劑瓶要隨時蓋好。'),
    tr('The product, iodopropanone, is a lachrymator. Keep the cuvettes capped and empty them into the waste container in the fume cupboard as soon as a run is over.', '產物碘丙酮具催淚性。比色槽要蓋好，每次實驗一結束，就在抽氣櫃中把溶液倒入廢液桶。'),
    tr('Iodine solution stains skin and clothing, and 1 M hydrochloric acid is an irritant: wear gloves and goggles.', '碘溶液會把皮膚和衣物染色，1 M 鹽酸具刺激性：要戴手套和護目鏡。'),
    tr('Wipe up any spill in the colorimeter at once.', '比色計內如有液體濺出，要立刻擦乾。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'propanone', name: tr('Propanone', '丙酮'), formula: 'CH3COCH3', conc: '2.00 M', color: C.water, form: 'solution', hazards: ['flammable', 'irritant'] },
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1.00 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'iodine', name: tr('Iodine in KI solution', '碘的碘化鉀溶液'), formula: 'I2', conc: '0.00500 M', color: IODINE_STOCK, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'spec', kind: 'spec', x: 300, label: tr('Colorimeter', '比色計'), props: { wavelength: 470, title: tr('Colorimeter', '比色計') }, state: { reading: '0.000' } },
    { id: 'rack', kind: 'rack', x: 540, scale: 0.9, label: tr('Cuvette rack', '比色槽架'), props: { slots: 3 } },
    // The cuvettes carry their caption in state so that it can be hidden while they sit inside the instrument.
    { id: 'c1', kind: 'cuvette', on: 'rack', scale: 1.4, props: { slot: 0 }, state: { label: tr('Cuvette 1', '比色槽 1') } },
    { id: 'c2', kind: 'cuvette', on: 'rack', scale: 1.4, props: { slot: 2 }, state: { label: tr('Cuvette 2', '比色槽 2') } },
  ],
  micro: {
    caption: tr('Slow step: `H^+` turns a propanone molecule (keto form) into its enol. Any enol is snapped up by iodine at once to give iodopropanone, RI.', '慢步驟：`H^+` 使丙酮分子（酮式）轉變成烯醇。烯醇一出現就立刻被碘搶走，生成碘丙酮 RI。'),
    species: SPECIES,
    init: {},
    rules: RULES,
  },
  steps: [
    ...run(1),
    {
      title: tr('Deduce the order with respect to iodine', '推導對碘的反應級數'),
      detail: tr('Look at the trace in the **Graph** tab. During the run `[I2]` fell by about 40 %, while `[CH3COCH3]` and `[H^+]` hardly changed.', '看看**圖表**分頁中的圖線。這次實驗中 `[I2]` 下降了約 40 %，`[CH3COCH3]` 和 `[H^+]` 卻幾乎不變。'),
      action: {
        type: 'choose',
        prompt: tr('Absorbance, and so `[I2]`, falls along a straight line. What is the order of reaction with respect to iodine?', '吸光度（也就是 `[I2]`）沿著一條直線下降。反應對碘的級數是多少？'),
        options: [tr('Zero order: the rate stays the same as iodine is used up', '零級：碘逐漸消耗時，速率保持不變'), tr('First order: the rate is proportional to `[I2]`', '一級：速率與 `[I2]` 成正比'), tr('Second order: the rate is proportional to `[I2]`²', '二級：速率與 `[I2]`² 成正比'), tr('It cannot be found from a single run', '只做一次實驗無法判斷')],
        answer: 0,
        feedback: [null, tr('A first-order reactant decays exponentially: the trace would curve, getting less steep as the iodine ran out.', '一級的反應物呈指數衰減：圖線會是彎的，隨著碘用完而越來越平緩。'), tr('A second-order decay curves even more sharply than a first-order one.', '二級衰減的圖線比一級彎得更厲害。'), tr('The other reactants are in large excess, so this one run isolates the effect of iodine.', '其他反應物都大幅過量，所以這一次實驗就能單獨看出碘的影響。')],
      },
      explain: tr('The gradient of the trace is the rate (times a constant). A constant gradient while `[I2]` falls means the rate does not depend on `[I2]`: zero order.', '圖線的斜率就是速率（乘上一個常數）。`[I2]` 下降時斜率不變，表示速率與 `[I2]` 無關：零級。'),
    },
    {
      title: tr('Calculate the rate of reaction in run 1', '計算第 1 次實驗的反應速率'),
      detail: tr('For this colorimeter and a 1 cm cuvette, A = 800 × `[I2]` with the concentration in mol dm⁻³. The rate is the gradient of the trace divided by 800.', '對這台比色計和 1 cm 的比色槽而言，A = 800 × `[I2]`，濃度的單位是 mol dm⁻³。速率等於圖線的斜率除以 800。'),
      action: {
        type: 'input',
        prompt: tr(`In run 1 the absorbance fell from ${RUNS[1].a0.toFixed(3)} to ${aEnd(1).toFixed(3)} in ${LOG_S} s. What is the rate, −d\`[I2]\`/dt, in units of 10⁻⁶ mol dm⁻³ s⁻¹?`, `第 1 次實驗中，吸光度在 ${LOG_S} s 內從 ${RUNS[1].a0.toFixed(3)} 降到 ${aEnd(1).toFixed(3)}。以 10⁻⁶ mol dm⁻³ s⁻¹ 為單位，速率 −d\`[I2]\`/dt 是多少？`),
        answer: (d) => rate1(d) * 1e6,
        tolerance: 0.03,
        unit: '× 10^-6 mol dm^-3 s^-1',
        solution: tr(`Gradient = (${aEnd(1).toFixed(3)} − ${RUNS[1].a0.toFixed(3)}) ÷ ${LOG_S} = −1.73 × 10⁻³ s⁻¹. Rate = 1.73 × 10⁻³ ÷ 800 = 2.16 × 10⁻⁶ mol dm⁻³ s⁻¹, so the answer is 2.16.`, `斜率 = (${aEnd(1).toFixed(3)} − ${RUNS[1].a0.toFixed(3)}) ÷ ${LOG_S} = −1.73 × 10⁻³ s⁻¹。速率 = 1.73 × 10⁻³ ÷ 800 = 2.16 × 10⁻⁶ mol dm⁻³ s⁻¹，所以答案是 2.16。`),
      },
      record: [{ label: tr('Rate, run 1', '第 1 次的速率'), value: 2.16, unit: '× 10^-6 mol dm^-3 s^-1' }],
    },
    {
      title: tr('Take cuvette 1 out of the colorimeter', '從比色計中取出比色槽 1'),
      detail: tr('Stand it in the rack with its cap on. It will be emptied in the fume cupboard.', '蓋著蓋子放在比色槽架上。之後要在抽氣櫃中倒掉。'),
      action: { type: 'place', item: 'c1', at: 'rack', how: 'on' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.01 }, { on: 'c1', set: { label: tr('Cuvette 1', '比色槽 1') }, over: 0.01 }],
      observe: tr('The mixture is a much paler yellow than at the start.', '混合液的黃色比一開始淡了許多。'),
      settle: 0.3,
    },
    ...run(2),
    {
      title: tr('Find the rate equation from the four runs', '由四次實驗求出速率定律式'),
      detail: tr('The **Data** tab lists the four rates and the Graph tab shows the four traces. Compare each of runs 2 to 4 with run 1.', '**數據**分頁列出四個速率，圖表分頁顯示四條圖線。把第 2 到第 4 次分別與第 1 次比較。'),
      hints: [tr('Doubling a concentration multiplies the rate by 2 raised to the power of the order.', '濃度加倍時，速率會變成 2 的「級數」次方倍。')],
      action: {
        type: 'choose',
        prompt: tr('Doubling `[CH3COCH3]` doubled the rate, doubling `[H^+]` doubled the rate, and doubling `[I2]` left it unchanged. Which rate equation fits?', '`[CH3COCH3]` 加倍時速率加倍，`[H^+]` 加倍時速率也加倍，`[I2]` 加倍時速率不變。哪一個速率定律式符合這些結果？'),
        options: [
          tr('rate = k`[CH3COCH3]``[H^+]``[I2]`', '速率 = k`[CH3COCH3]``[H^+]``[I2]`'),
          tr('rate = k`[CH3COCH3]``[I2]`', '速率 = k`[CH3COCH3]``[I2]`'),
          tr('rate = k`[CH3COCH3]`²`[H^+]`', '速率 = k`[CH3COCH3]`²`[H^+]`'),
          tr('rate = k`[CH3COCH3]``[H^+]`', '速率 = k`[CH3COCH3]``[H^+]`'),
        ],
        answer: 3,
        feedback: [tr('Iodine is zero order: run 4 had twice the iodine and the same rate, and every trace is a straight line.', '對碘是零級：第 4 次的碘加倍，速率卻相同，而且每條圖線都是直線。'), tr('This leaves out the acid, which doubled the rate in run 3, and includes iodine, which had no effect.', '這個式子漏掉了酸（第 3 次酸加倍使速率加倍），卻包含了沒有影響的碘。'), tr('Second order in propanone would have made run 2 four times as fast as run 1, not twice.', '如果對丙酮為二級，第 2 次的速率應該是第 1 次的四倍，而不是兩倍。'), null],
      },
      explain: tr('First order in propanone, first order in `H^+` and zero order in iodine. The acid appears in the rate equation although it is not in the overall equation: it is a catalyst.', '對丙酮為一級，對 `H^+` 為一級，對碘為零級。酸沒有出現在總反應式中，卻出現在速率定律式裡：它是催化劑。'),
    },
    {
      title: tr('Calculate the rate constant', '計算速率常數'),
      action: {
        type: 'input',
        prompt: tr('In run 1, `[CH3COCH3]` = 0.400 and `[H^+]` = 0.200 mol dm⁻³. Use your rate for run 1 to find k, in units of 10⁻⁵ dm³ mol⁻¹ s⁻¹.', '第 1 次實驗中，`[CH3COCH3]` = 0.400、`[H^+]` = 0.200 mol dm⁻³。利用你算出的第 1 次速率求 k，以 10⁻⁵ dm³ mol⁻¹ s⁻¹ 為單位。'),
        answer: (d) => (rate1(d) / (0.4 * 0.2)) * 1e5,
        tolerance: 0.03,
        unit: '× 10^-5 dm^3 mol^-1 s^-1',
        solution: tr('k = rate ÷ (`[CH3COCH3]``[H^+]`) = 2.16 × 10⁻⁶ ÷ (0.400 × 0.200) = 2.70 × 10⁻⁵ dm³ mol⁻¹ s⁻¹, so the answer is 2.70. Run 2 gives the same value: 4.32 × 10⁻⁶ ÷ (0.800 × 0.200).', 'k = 速率 ÷ (`[CH3COCH3]``[H^+]`) = 2.16 × 10⁻⁶ ÷ (0.400 × 0.200) = 2.70 × 10⁻⁵ dm³ mol⁻¹ s⁻¹，所以答案是 2.70。第 2 次實驗得到相同的值：4.32 × 10⁻⁶ ÷ (0.800 × 0.200)。'),
      },
    },
    {
      title: tr('Relate the rate equation to the mechanism', '把速率定律式和反應機構連結起來'),
      action: {
        type: 'choose',
        prompt: tr('Iodine is a reactant but does not appear in the rate equation. What does this tell you about the mechanism?', '碘是反應物，卻沒有出現在速率定律式中。這說明反應機構有什麼特點？'),
        options: [
          tr('Iodine is a catalyst and is re-formed at the end', '碘是催化劑，最後會再生成'),
          tr('Iodine reacts in a fast step after the rate-determining step', '碘在速率決定步驟之後的快步驟中才參與反應'),
          tr('Iodine reacts in the rate-determining step', '碘在速率決定步驟中參與反應'),
          tr('The reaction happens in a single step', '反應只有一個步驟'),
        ],
        answer: 1,
        feedback: [tr('Iodine is used up: the colour fades and it appears in the overall equation.', '碘被消耗掉了：顏色變淡，而且它出現在總反應式中。'), null, tr('Anything that takes part in the rate-determining step, or in an equilibrium before it, appears in the rate equation.', '凡是參與速率決定步驟，或參與它之前的平衡的物質，都會出現在速率定律式中。'), tr('In a single step all the reactants would collide together and all would appear in the rate equation.', '如果只有一個步驟，所有反應物會一起碰撞，也都會出現在速率定律式中。')],
      },
      explain: tr('The slow step is the acid-catalysed change of propanone into its enol, `CH3C(OH)=CH2`, which involves only propanone and `H^+`. The enol reacts with iodine almost as soon as it forms, so the iodine concentration makes no difference to the rate. Bromine reacts at the same rate as iodine for the same reason.', '慢步驟是丙酮在酸催化下轉變成烯醇 `CH3C(OH)=CH2`，只牽涉到丙酮和 `H^+`。烯醇幾乎一生成就與碘反應，所以碘的濃度不影響速率。基於相同的道理，溴的反應速率也和碘一樣。'),
    },
  ],
  wrong: [
    { if: 'add:iodine>*', say: tr('Iodine goes in last. The reaction starts when it is added, and you want everything else in the cuvette by then.', '碘要最後才加。碘一加入反應就開始，所以其他溶液在那之前都要先加進比色槽。') },
    { if: 'add:*>c2', say: tr('Cuvette 2 is for the second run, and the solutions go in the order propanone, acid, water, iodine.', '比色槽 2 是第二次實驗用的；溶液加入的順序是丙酮、酸、水、碘。') },
    { if: 'add:*>c1', say: tr('Check the order and the volumes: propanone, acid, water, then iodine, 3.00 mL in total.', '檢查一下順序和體積：丙酮、酸、水，最後是碘，總共 3.00 mL。') },
    { if: 'drag:c2>spec', say: tr('Make up the whole mixture in the cuvette before it goes into the colorimeter, and take the other cuvette out first.', '要在比色槽中把混合液全部配好，才放入比色計；並且要先把另一個比色槽取出來。') },
    { if: 'drag:c1>spec', say: tr('The cuvette goes into the colorimeter only when all four solutions are in it.', '四種溶液都加入之後，比色槽才能放入比色計。') },
  ],
  summary: [
    tr('A straight-line fall of `[I2]` with time means the reaction is zero order in iodine.', '`[I2]` 隨時間呈直線下降，表示反應對碘為零級。'),
    tr('Comparing runs gives first order in propanone and in `H^+`: rate = k`[CH3COCH3]``[H^+]`, with k about 2.7 × 10⁻⁵ dm³ mol⁻¹ s⁻¹.', '比較各次實驗可知，反應對丙酮和 `H^+` 都是一級：速率 = k`[CH3COCH3]``[H^+]`，k 約為 2.7 × 10⁻⁵ dm³ mol⁻¹ s⁻¹。'),
    tr('Keep the total volume constant with water and change one concentration at a time.', '用水補足，使總體積保持固定，而且一次只改變一種濃度。'),
    tr('A reactant absent from the rate equation reacts after the rate-determining step. Here the slow step is acid-catalysed enol formation.', '沒有出現在速率定律式中的反應物，是在速率決定步驟之後才反應。這裡的慢步驟是酸催化下生成烯醇。'),
  ],
  cover: 5,
});
