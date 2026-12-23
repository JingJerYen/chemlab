// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Colours of the crystal violet solutions as the dye is used up.
const CV_STOCK = 'rgba(92,34,182,0.88)';
const CV_MIX = 'rgba(112,56,200,0.76)';
const CV_HALF = 'rgba(150,118,216,0.36)';
const CV_FADED = 'rgba(178,166,226,0.17)';

const LOG_S = 300; // logging time per run, s
const REAL_S = 8; // how long a run takes on screen, s
const RUN1 = { a0: 0.812, k: 0.004, oh: 0.025, color: '#8a5ce6' };
const RUN2 = { a0: 0.781, k: 0.008, oh: 0.05, color: '#f08a3c' };
const absorbance = (run) => (t) => run.a0 * Math.exp(-run.k * t);
const aEnd = (run) => Number(absorbance(run)(LOG_S).toFixed(3));

/** Readings every 30 s, as ln A, with the small scatter of a real instrument. */
const lnPoints = (run) => Array.from({ length: 11 }, (_, i) => /** @type {[number, number]} */ ([i * 30, Number((Math.log(absorbance(run)(i * 30)) + 0.008 * Math.sin(i * 2.3 + run.k * 900)).toFixed(3))]));
const curvePoints = (run) => Array.from({ length: 31 }, (_, i) => /** @type {[number, number]} */ ([i * 10, absorbance(run)(i * 10)]));

/**
 * `during` effects that make the spectrophotometer display follow A(t) through a logged run
 * (piecewise linear: each piece aims past its end point so that it is on the curve when the next one starts).
 * @returns {import('../../src/types').Effect[]}
 */
function display(run, n = 12) {
  const f = absorbance(run);
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const v0 = f((i / n) * LOG_S);
    const v1 = f(((i + 1) / n) * LOG_S);
    out.push({ on: 'spec', set: { reading: i === n - 1 ? aEnd(run) : v0 + (v1 - v0) * (n - i) }, delay: (i / n) * REAL_S, ease: 'linear' });
  }
  return out;
}

/** Mix, fill the cuvette, start logging: the same five steps for each hydroxide concentration. */
function run(n, r, beaker, naoh, conc) {
  const other = n === 1 ? 'naoh2' : 'naoh1';
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: tr(`Run ${n}: pipette 10.0 mL of crystal violet solution into beaker ${n === 1 ? 'A' : 'B'}`, `第 ${n} 次：用吸量管取 10.0 mL 結晶紫溶液放入燒杯 ${n === 1 ? 'A' : 'B'}`),
      detail: n === 1
        ? tr('The dye is very dilute, 2.0 × 10⁻⁵ mol dm⁻³, yet strongly coloured: its molar absorption coefficient at 590 nm is close to 9 × 10⁴ dm³ mol⁻¹ cm⁻¹.', '染料的濃度很低，只有 2.0 × 10⁻⁵ mol dm⁻³，顏色卻很深：它在 590 nm 的莫耳吸光係數接近 9 × 10⁴ dm³ mol⁻¹ cm⁻¹。')
        : tr('Use the same volume of dye as before. Only the hydroxide concentration changes between the runs.', '染料的體積和上次相同。兩次實驗之間只改變氫氧根離子的濃度。'),
      action: { type: 'add', reagent: 'cv', to: beaker, amount: '10.0 mL', mode: 'pipette' },
      effects: [{ on: beaker, set: { level: 0.22, color: CV_STOCK }, over: 1.2 }],
      observe: tr('A clear, deep violet solution.', '澄清的深紫色溶液。'),
      ...(n === 1 ? { microAdd: { cv: 8 } } : {}),
    },
    {
      title: tr(`Add 10.0 mL of ${conc} M sodium hydroxide and swirl`, `加入 10.0 mL ${conc} M 氫氧化鈉並搖晃`),
      detail: n === 1
        ? tr('The reaction starts the moment the solutions meet, so work briskly from here. After mixing, `[OH^-]` is 0.025 mol dm⁻³, about 2500 times the dye concentration.', '兩種溶液一接觸，反應就開始了，所以接下來動作要快。混合後 `[OH^-]` 為 0.025 mol dm⁻³，約為染料濃度的 2500 倍。')
        : tr('After mixing, `[OH^-]` is 0.050 mol dm⁻³, twice the value in run 1. Both hydroxide solutions were made up to the same ionic strength with sodium chloride, so nothing else changes.', '混合後 `[OH^-]` 為 0.050 mol dm⁻³，是第 1 次的兩倍。兩種氫氧化鈉溶液都已用氯化鈉調成相同的離子強度，所以其他條件都沒有改變。'),
      hints: [n === 1 ? tr('Run 1 uses the more dilute of the two hydroxide solutions.', '第 1 次實驗用的是兩種氫氧化鈉溶液中較稀的那一種。') : tr('This run needs double the hydroxide concentration of run 1.', '這次實驗的氫氧根離子濃度要是第 1 次的兩倍。')],
      action: { type: 'add', reagent: naoh, to: beaker, amount: '10.0 mL', mode: 'pipette' },
      effects: [
        { on: beaker, set: { level: 0.44, color: CV_MIX, stir: 0.8 }, over: 0.8 },
        { on: beaker, set: { stir: 0 }, over: 0.8, delay: 1 },
      ],
      observe: tr('The mixture is still violet, a little paler only because it has been diluted twofold.', '混合液仍是紫色，只是因為稀釋成兩倍體積而稍微變淡。'),
      equation: n === 1 ? 'CV^+(aq) + OH^-(aq) -> CVOH(aq)' : undefined,
      explain: n === 1 ? tr('Hydroxide attacks the central carbon of the dye cation. The product, a carbinol, has lost the conjugation that joins the three rings, so it is colourless.', '氫氧根離子攻擊染料陽離子的中心碳原子。產物是一種醇（三芳基甲醇），三個環之間的共軛已經中斷，所以是無色的。') : undefined,
      wrong: [{ if: `add:${other}>${beaker}`, say: n === 1 ? tr('Run 1 uses the 0.050 M sodium hydroxide. Keep the 0.100 M solution for run 2.', '第 1 次實驗用的是 0.050 M 氫氧化鈉。0.100 M 的溶液要留給第 2 次。') : tr('Run 2 needs the 0.100 M sodium hydroxide, so that the hydroxide concentration is doubled.', '第 2 次實驗要用 0.100 M 氫氧化鈉，氫氧根離子的濃度才會加倍。') }],
      ...(n === 1
        ? { microAdd: { oh: 12, na: 6 } }
        : {
            micro: {
              caption: tr('Run 2: twice as many `OH^-` ions in the same volume, so each `CV^+` meets one twice as often.', '第 2 次：相同體積中的 `OH^-` 多了一倍，所以每個 `CV^+` 遇到 `OH^-` 的頻率也變成兩倍。'),
              species: SPECIES,
              init: { cv: 8, oh: 24, na: 6 },
              rules: [{ a: 'cv', b: 'oh', out: ['cvoh'], p: 0.06 }],
            },
          }),
    },
    {
      title: n === 1 ? tr('Fill the cuvette three-quarters full from beaker A', '把燒杯 A 的溶液倒入比色槽至四分之三滿') : tr('Rinse the cuvette with the new mixture, then fill it from beaker B', '用新的混合液潤洗比色槽，再倒入燒杯 B 的溶液'),
      detail: n === 1
        ? tr('Hold the cuvette by its frosted faces, fill it to about three quarters and wipe the clear faces with a tissue. Fingerprints and drops scatter light and read as absorbance.', '手只能拿比色槽的霧面，裝到約四分之三滿，再用拭鏡紙把透光面擦乾淨。指紋和液滴會散射光線，儀器會把它當成吸光度。')
        : tr('Tip the spent solution into the waste bottle and rinse twice with small portions of the new mixture, so that no old solution dilutes it.', '把用過的溶液倒入廢液瓶，再用少量新的混合液潤洗兩次，以免殘留的舊溶液把它稀釋。'),
      action: { type: 'pour', from: beaker, to: 'cuvette' },
      effects: [
        { on: beaker, set: { level: 0.34 }, over: 0.7 },
        { on: 'cuvette', set: { level: 0.82, color: CV_MIX }, over: 0.7 },
      ],
      observe: tr('The cuvette holds violet reaction mixture.', '比色槽中裝有紫色的反應混合液。'),
      settle: 0.8,
    },
    {
      title: tr('Put the cuvette in the spectrophotometer and close the lid', '把比色槽放入分光光度計並蓋上蓋子'),
      detail: tr('The clear faces must sit in the light path. Close the lid: stray room light lowers the reading.', '透光面必須對準光徑。要蓋上蓋子：室內的雜散光會使讀數偏低。'),
      action: { type: 'place', item: 'cuvette', at: 'spec', how: 'in' },
      effects: [{ on: 'spec', set: { reading: r.a0 }, over: 0.01 }, { on: 'cuvette', set: { label: '' }, over: 0.01 }, { sfx: 'click' }],
      observe: tr(`The absorbance at 590 nm reads ${r.a0.toFixed(3)}.`, `590 nm 的吸光度讀數為 ${r.a0.toFixed(3)}。`),
      explain: n === 1
        ? tr('Some dye has already reacted, but that does not matter: for a first-order decay the gradient of ln A against time is the same wherever you start the clock.', '有些染料已經反應掉了，但沒有關係：對一級衰減而言，不論從什麼時候開始計時，ln A 對時間作圖的斜率都相同。')
        : tr('The first reading is lower than in run 1 because more dye reacted in the time it took to fill the cuvette. The reaction is clearly faster.', '第一個讀數比第 1 次低，因為在裝填比色槽的這段時間裡，已有更多染料反應掉了。反應顯然變快了。'),
      ...(n === 2 ? { graph: { title: tr('Absorbance against time', '吸光度對時間作圖'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('A at 590 nm', '吸光度 A（590 nm）'), yRange: /** @type {[number, number]} */ ([0, 0.9]), xRange: /** @type {[number, number]} */ ([0, LOG_S]), series: [{ name: tr('Run 1', '第 1 次'), color: RUN1.color, points: curvePoints(RUN1), mode: /** @type {const} */ ('line') }] } } : {}),
    },
    {
      title: tr(`Log the absorbance for ${LOG_S} s`, `記錄吸光度 ${LOG_S} s`),
      detail: tr('Press **Start**. The data logger takes a reading every second; watch the display and the live trace.', '按下**開始記錄**。數據記錄器每秒讀取一次；注意觀察顯示器的讀數和即時畫出的曲線。'),
      action: {
        type: 'timing', auto: true,
        prompt: tr(`Logging absorbance at 590 nm for ${LOG_S} s.`, `記錄 590 nm 的吸光度，共 ${LOG_S} s。`),
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: tr(`Logging time, run ${n}`, `第 ${n} 次：記錄時間`),
        during: [
          ...display(r),
          { on: 'cuvette', set: { color: n === 1 ? CV_HALF : CV_FADED }, ease: 'out' },
          { on: beaker, set: { color: n === 1 ? CV_HALF : CV_FADED }, ease: 'out' },
        ],
        trace: { title: tr('Absorbance against time', '吸光度對時間作圖'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('A at 590 nm', '吸光度 A（590 nm）'), name: tr(`Run ${n}`, `第 ${n} 次`), color: r.color, fn: absorbance(r), append: n === 2, yRange: [0, 0.9] },
      },
      observe: n === 1
        ? tr(`The absorbance falls quickly at first and then more and more slowly, from ${r.a0.toFixed(3)} to ${aEnd(r).toFixed(3)}. The violet colour fades.`, `吸光度起初下降得很快，之後越來越慢，從 ${r.a0.toFixed(3)} 降到 ${aEnd(r).toFixed(3)}。紫色逐漸褪去。`)
        : tr(`The absorbance falls about twice as fast as in run 1, from ${r.a0.toFixed(3)} to ${aEnd(r).toFixed(3)}. The solution is almost colourless.`, `吸光度下降的速率約為第 1 次的兩倍，從 ${r.a0.toFixed(3)} 降到 ${aEnd(r).toFixed(3)}。溶液幾乎變成無色。`),
      explain: n === 1 ? tr('By the Beer–Lambert law the absorbance is proportional to `[CV^+]`, so the trace is a picture of the dye concentration against time.', '根據比爾定律，吸光度與 `[CV^+]` 成正比，所以這條曲線就代表染料濃度隨時間的變化。') : undefined,
      record: [
        { label: tr(`A at 0 s, run ${n}`, `第 ${n} 次：0 s 時的 A`), value: r.a0 },
        { label: tr(`A at ${LOG_S} s, run ${n}`, `第 ${n} 次：${LOG_S} s 時的 A`), value: aEnd(r) },
        { label: tr(`[OH^-], run ${n}`, `第 ${n} 次：[OH^-]`), value: r.oh, unit: 'mol dm^-3' },
      ],
    },
  ];
  return steps;
}

const SPECIES = {
  cv: { label: 'CV^+', color: '#7a3fe0', r: 13 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 9 },
  cvoh: { label: 'CVOH', color: '#d8d4e6', r: 13 },
  na: { label: 'Na^+', color: '#c9a6ff', r: 8 },
};

const kObs = (d, n) => Math.log(d[`A at 0 s, run ${n}`] / d[`A at ${LOG_S} s, run ${n}`]) / d[`Logging time, run ${n}`];

export default defineExperiment({
  id: 'kinetics-crystal-violet',
  title: tr('Kinetics of crystal violet fading', '結晶紫褪色的反應動力學'),
  subtitle: tr('Follow a dye reacting with hydroxide in a spectrophotometer and find the rate law.', '用分光光度計追蹤染料與氫氧根離子的反應，求出速率定律式。'),
  level: 'uni',
  field: 'physical',
  topics: ['kinetics', 'spectroscopy'],
  minutes: 90,
  difficulty: 3,
  symbol: 'Cv',
  objective: tr('Follow the reaction of crystal violet with sodium hydroxide by its absorbance at 590 nm, show that it is first order in the dye, and use a second run at double the hydroxide concentration to find the order in hydroxide and the rate constant.', '以 590 nm 的吸光度追蹤結晶紫與氫氧化鈉的反應，證明反應對染料為一級；再以氫氧根離子濃度加倍的第二次實驗，求出對氫氧根離子的反應級數和速率常數。'),
  theory: [
    tr('The crystal violet cation, `CV^+`, is intensely violet because its three aromatic rings are conjugated through the central carbon atom. Hydroxide ions add to that carbon and give a colourless carbinol, `CVOH`. Only `CV^+` absorbs at 590 nm, so by the **Beer–Lambert law**, A = εcl, the absorbance is proportional to `[CV^+]`.', '結晶紫陽離子 `CV^+` 的三個芳香環透過中心碳原子互相共軛，所以呈現很深的紫色。氫氧根離子加成到這個碳原子上，生成無色的醇 `CVOH`（三芳基甲醇）。在 590 nm 只有 `CV^+` 會吸收，所以根據**比爾定律** A = εcl，吸光度與 `[CV^+]` 成正比。'),
    tr('The rate law has the form rate = k`[CV^+]`ᵐ`[OH^-]`ⁿ. Hydroxide is present in a several-thousand-fold excess, so its concentration is effectively constant during a run. The rate law collapses to rate = k′`[CV^+]`ᵐ with k′ = k`[OH^-]`ⁿ: the **isolation method**, and k′ is a pseudo rate constant.', '速率定律式的形式為：速率 = k`[CV^+]`ᵐ`[OH^-]`ⁿ。氫氧根離子過量達數千倍，所以在一次實驗中它的濃度幾乎不變。速率定律式因此簡化為：速率 = k′`[CV^+]`ᵐ，其中 k′ = k`[OH^-]`ⁿ。這種做法稱為**孤立法**，k′ 則是擬速率常數。'),
    tr('If m = 1 the dye decays exponentially and ln A = ln A₀ − k′t: a plot of ln A against t is a straight line of gradient −k′. Repeating the run at a different `[OH^-]` and comparing the two values of k′ gives n, and then k itself.', '如果 m = 1，染料的濃度呈指數衰減，ln A = ln A₀ − k′t：以 ln A 對 t 作圖會得到斜率為 −k′ 的直線。改用另一個 `[OH^-]` 重做一次，比較兩個 k′ 值就能求出 n，進而求出 k。'),
  ],
  equations: ['CV^+(aq) + OH^-(aq) -> CVOH(aq)'],
  safety: [
    tr('Crystal violet is harmful, a suspected carcinogen and very toxic to aquatic life. It also stains skin and clothing: wear gloves and collect all waste in the labelled bottle, not the sink.', '結晶紫有害，疑似致癌物，對水生生物毒性很強，還會把皮膚和衣物染色：要戴手套，所有廢液都要收集在有標示的廢液瓶中，不可倒入水槽。'),
    tr('Sodium hydroxide solution, even at 0.1 M, irritates skin and is dangerous to eyes: wear goggles.', '氫氧化鈉溶液即使只有 0.1 M，也會刺激皮膚，對眼睛很危險：要戴護目鏡。'),
    tr('Wipe up any spill in the sample compartment at once. Liquid inside the instrument damages the optics.', '樣品室內如有液體濺出，要立刻擦乾。液體流進儀器會損壞光學元件。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'cv', name: tr('Crystal violet', '結晶紫'), formula: 'C25H30N3Cl', conc: '20 µM', color: CV_STOCK, form: 'solution', hazards: ['harmful', 'health', 'environment'] },
    { id: 'naoh1', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.050 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'naoh2', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'spec', kind: 'spec', x: 250, label: tr('Spectrophotometer', '分光光度計'), props: { wavelength: 590 }, state: { reading: '0.036' } },
    { id: 'rack', kind: 'rack', x: 470, scale: 0.9, label: tr('Cuvette rack', '比色槽架'), props: { slots: 3 } },
    // The cuvettes carry their caption in state so that it can be hidden while they sit inside the instrument.
    { id: 'blank', kind: 'cuvette', in: 'spec', scale: 1.4, props: { slot: 0 }, state: { level: 0.82, color: C.water } },
    { id: 'cuvette', kind: 'cuvette', on: 'rack', scale: 1.4, props: { slot: 2 }, state: { label: tr('Cuvette', '比色槽') } },
    { id: 'mixA', kind: 'beaker', x: 640, scale: 0.72, label: tr('Beaker A', '燒杯 A') },
    { id: 'mixB', kind: 'beaker', x: 770, scale: 0.72, label: tr('Beaker B', '燒杯 B') },
  ],
  micro: {
    caption: tr('A `CV^+` cation becomes colourless `CVOH` when it collides successfully with `OH^-`. Hydroxide is in huge excess, so its concentration hardly changes.', '`CV^+` 陽離子與 `OH^-` 發生有效碰撞後，變成無色的 `CVOH`。氫氧根離子大幅過量，所以濃度幾乎不變。'),
    species: SPECIES,
    init: {},
    rules: [{ a: 'cv', b: 'oh', out: ['cvoh'], p: 0.06 }],
  },
  steps: [
    {
      title: tr('Zero the spectrophotometer on the water blank', '用水作空白，將分光光度計歸零'),
      detail: tr('The instrument is set to 590 nm, where crystal violet absorbs most strongly, and a cuvette of deionised water is in the sample holder. Click the spectrophotometer to set zero.', '儀器的波長已設定在結晶紫吸收最強的 590 nm，樣品槽中放著一個裝去離子水的比色槽。點一下分光光度計即可歸零。'),
      hints: [tr('Absorbance is measured relative to a blank that contains everything except the dye.', '吸光度是相對於空白溶液來測量的；空白溶液含有染料以外的所有成分。')],
      action: { type: 'tap', item: 'spec' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.01, delay: 0.3 }, { sfx: 'beep', delay: 0.3 }],
      observe: tr('The display changes from 0.036 to 0.000.', '顯示的讀數由 0.036 變為 0.000。'),
      explain: tr('The cuvette walls and the solvent reflect and scatter a little light. Zeroing on the blank removes that, so later readings are due to the dye alone. Violet solutions absorb yellow-orange light, which is why 590 nm is used.', '比色槽的器壁和溶劑會反射、散射少許光線。用空白溶液歸零可以扣除這部分，之後的讀數就只來自染料。紫色溶液吸收的是黃橙色光，所以選用 590 nm。'),
    },
    {
      title: tr('Take the blank out and stand it in the cuvette rack', '取出空白比色槽，放在比色槽架上'),
      action: { type: 'place', item: 'blank', at: 'rack', how: 'on' },
      effects: [{ on: 'blank', set: { label: tr('Blank', '空白') }, over: 0.01 }],
      observe: tr('The sample holder is empty and ready for the reaction mixture.', '樣品槽已經空出來，可以放入反應混合液。'),
      settle: 0.3,
    },
    ...run(1, RUN1, 'mixA', 'naoh1', '0.050'),
    {
      title: tr('Choose the plot that tests for first-order kinetics', '選出可以檢驗一級反應的作圖方式'),
      detail: tr('Look at the trace in the **Graph** tab: a curve that falls steeply at first and then levels off.', '看看**圖表**分頁中的曲線：起初下降得很陡，之後逐漸趨於平緩。'),
      action: {
        type: 'choose',
        prompt: tr('If the reaction is first order in crystal violet, which plot of the logged data will be a straight line?', '如果反應對結晶紫為一級，用記錄到的數據怎樣作圖會得到直線？'),
        options: [tr('A against t', 'A 對 t 作圖'), tr('1/A against t', '1/A 對 t 作圖'), tr('ln A against t', 'ln A 對 t 作圖'), tr('A² against t', 'A² 對 t 作圖')],
        answer: 2,
        feedback: [tr('A straight line of A against t would mean zero order: a constant rate. Your trace is clearly curved.', 'A 對 t 作圖若為直線，表示反應是零級，也就是速率固定。但你的曲線明顯是彎的。'), tr('A straight line of 1/A against t is the test for second order in the dye.', '1/A 對 t 作圖為直線，是用來檢驗對染料為二級的方法。'), null, tr('No simple rate law gives a straight line for A² against t.', '沒有哪一種簡單的速率定律式會讓 A² 對 t 作圖成為直線。')],
      },
      explain: tr('For a first-order decay `[CV^+]` = `[CV^+]`₀e^(−k′t), so ln A = ln A₀ − k′t. The Graph tab now shows ln A against t for run 1: the points lie on a straight line, so the reaction is first order in crystal violet.', '對一級衰減而言，`[CV^+]` = `[CV^+]`₀e^(−k′t)，所以 ln A = ln A₀ − k′t。圖表分頁現在顯示第 1 次實驗的 ln A 對 t 作圖：各點落在一條直線上，所以反應對結晶紫為一級。'),
      graph: {
        title: tr('ln A against time', 'ln A 對時間作圖'),
        xLabel: tr('time / s', '時間 / s'),
        yLabel: 'ln A',
        xRange: [0, LOG_S],
        yRange: [-3, 0],
        series: [{ name: tr('Run 1', '第 1 次'), color: RUN1.color, points: lnPoints(RUN1), mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Calculate the pseudo-first-order rate constant for run 1', '計算第 1 次實驗的擬一級速率常數'),
      detail: tr('The gradient of the ln A line is −k′. Use the first and last readings in your data table.', 'ln A 直線的斜率是 −k′。請用數據表中的第一個和最後一個讀數來計算。'),
      action: {
        type: 'input',
        prompt: tr(`In run 1 the absorbance fell from ${RUN1.a0.toFixed(3)} to ${aEnd(RUN1).toFixed(3)} in ${LOG_S} s. What is k′?`, `第 1 次實驗中，吸光度在 ${LOG_S} s 內從 ${RUN1.a0.toFixed(3)} 降到 ${aEnd(RUN1).toFixed(3)}。k′ 是多少？`),
        answer: (d) => kObs(d, 1),
        tolerance: 0.04,
        unit: 's^-1',
        solution: tr(`k′ = ln(A₀ ÷ A) ÷ t = ln(${RUN1.a0.toFixed(3)} ÷ ${aEnd(RUN1).toFixed(3)}) ÷ ${LOG_S} = ${Math.log(RUN1.a0 / aEnd(RUN1)).toFixed(3)} ÷ ${LOG_S} = 4.0 × 10⁻³ s⁻¹. The half-life is ln 2 ÷ k′, about 170 s.`, `k′ = ln(A₀ ÷ A) ÷ t = ln(${RUN1.a0.toFixed(3)} ÷ ${aEnd(RUN1).toFixed(3)}) ÷ ${LOG_S} = ${Math.log(RUN1.a0 / aEnd(RUN1)).toFixed(3)} ÷ ${LOG_S} = 4.0 × 10⁻³ s⁻¹。半生期為 ln 2 ÷ k′，約 170 s。`),
      },
    },
    {
      title: tr('Take the cuvette out of the spectrophotometer', '從分光光度計中取出比色槽'),
      detail: tr('Stand it in the rack. The spent solution goes into the dye waste bottle.', '把它放在比色槽架上。用過的溶液要倒入染料廢液瓶。'),
      action: { type: 'place', item: 'cuvette', at: 'rack', how: 'on' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.01 }, { on: 'cuvette', set: { label: tr('Cuvette', '比色槽') }, over: 0.01 }],
      observe: tr('The mixture left in beaker A has faded to the same pale lilac as the cuvette.', '燒杯 A 中剩下的混合液，也褪成和比色槽中一樣的淡紫色。'),
      settle: 0.3,
    },
    ...run(2, RUN2, 'mixB', 'naoh2', '0.100'),
    {
      title: tr('Calculate the pseudo-first-order rate constant for run 2', '計算第 2 次實驗的擬一級速率常數'),
      action: {
        type: 'input',
        prompt: tr(`In run 2 the absorbance fell from ${RUN2.a0.toFixed(3)} to ${aEnd(RUN2).toFixed(3)} in ${LOG_S} s. What is k′ for this run?`, `第 2 次實驗中，吸光度在 ${LOG_S} s 內從 ${RUN2.a0.toFixed(3)} 降到 ${aEnd(RUN2).toFixed(3)}。這次實驗的 k′ 是多少？`),
        answer: (d) => kObs(d, 2),
        tolerance: 0.04,
        unit: 's^-1',
        solution: tr(`k′ = ln(${RUN2.a0.toFixed(3)} ÷ ${aEnd(RUN2).toFixed(3)}) ÷ ${LOG_S} = ${Math.log(RUN2.a0 / aEnd(RUN2)).toFixed(3)} ÷ ${LOG_S} = 8.0 × 10⁻³ s⁻¹, twice the value in run 1.`, `k′ = ln(${RUN2.a0.toFixed(3)} ÷ ${aEnd(RUN2).toFixed(3)}) ÷ ${LOG_S} = ${Math.log(RUN2.a0 / aEnd(RUN2)).toFixed(3)} ÷ ${LOG_S} = 8.0 × 10⁻³ s⁻¹，是第 1 次的兩倍。`),
      },
      graph: {
        title: tr('ln A against time', 'ln A 對時間作圖'),
        xLabel: tr('time / s', '時間 / s'),
        yLabel: 'ln A',
        xRange: [0, LOG_S],
        yRange: [-3, 0],
        series: [
          { name: tr('Run 1, 0.025 M OH⁻', '第 1 次，0.025 M OH⁻'), color: RUN1.color, points: lnPoints(RUN1), mode: 'points', fit: true },
          { name: tr('Run 2, 0.050 M OH⁻', '第 2 次，0.050 M OH⁻'), color: RUN2.color, points: lnPoints(RUN2), mode: 'points', fit: true },
        ],
      },
    },
    {
      title: tr('Deduce the order with respect to hydroxide', '推導對氫氧根離子的反應級數'),
      detail: tr('The Graph tab shows ln A against t for both runs. Compare the gradients.', '圖表分頁顯示兩次實驗的 ln A 對 t 作圖。比較兩條直線的斜率。'),
      action: {
        type: 'choose',
        prompt: tr('Doubling `[OH^-]` from 0.025 to 0.050 mol dm⁻³ doubled k′. What is the rate law?', '`[OH^-]` 從 0.025 加倍到 0.050 mol dm⁻³ 時，k′ 也加倍。速率定律式是哪一個？'),
        options: [
          tr('rate = k`[CV^+]`: zero order in hydroxide', '速率 = k`[CV^+]`：對氫氧根離子為零級'),
          tr('rate = k`[CV^+]``[OH^-]`: first order in each', '速率 = k`[CV^+]``[OH^-]`：對兩者各為一級'),
          tr('rate = k`[CV^+]``[OH^-]`²: second order in hydroxide', '速率 = k`[CV^+]``[OH^-]`²：對氫氧根離子為二級'),
          tr('rate = k`[OH^-]`: zero order in the dye', '速率 = k`[OH^-]`：對染料為零級'),
        ],
        answer: 1,
        feedback: [tr('If hydroxide did not appear in the rate law, k′ would have been the same in both runs.', '如果速率定律式中沒有氫氧根離子，兩次實驗的 k′ 應該相同。'), null, tr('Second order in hydroxide would have made k′ four times larger, not twice.', '如果對氫氧根離子為二級，k′ 應該變成四倍，而不是兩倍。'), tr('Both ln A plots are straight lines, so the reaction is first order in the dye.', '兩次的 ln A 作圖都是直線，所以反應對染料為一級。')],
      },
      explain: tr('k′ = k`[OH^-]`ⁿ. Doubling the concentration multiplied k′ by 2 = 2ⁿ, so n = 1. The reaction is second order overall, which fits a single bimolecular step in which `OH^-` attacks `CV^+`.', 'k′ = k`[OH^-]`ⁿ。濃度加倍使 k′ 變成 2 倍，2 = 2ⁿ，所以 n = 1。反應的總級數為二級，符合 `OH^-` 攻擊 `CV^+` 的單一雙分子步驟。'),
    },
    {
      title: tr('Calculate the second-order rate constant', '計算二級速率常數'),
      action: {
        type: 'input',
        prompt: tr('Use k′ = k`[OH^-]` with your result for run 1, where `[OH^-]` = 0.025 mol dm⁻³. What is k?', '利用 k′ = k`[OH^-]` 和你第 1 次實驗的結果（`[OH^-]` = 0.025 mol dm⁻³），算出 k 是多少？'),
        answer: (d) => kObs(d, 1) / d['[OH^-], run 1'],
        tolerance: 0.04,
        unit: 'dm^3 mol^-1 s^-1',
        solution: tr('k = k′ ÷ `[OH^-]` = 4.0 × 10⁻³ ÷ 0.025 = 0.16 dm³ mol⁻¹ s⁻¹. Run 2 gives the same value, 8.0 × 10⁻³ ÷ 0.050 = 0.16, which confirms the rate law.', 'k = k′ ÷ `[OH^-]` = 4.0 × 10⁻³ ÷ 0.025 = 0.16 dm³ mol⁻¹ s⁻¹。第 2 次實驗得到相同的值：8.0 × 10⁻³ ÷ 0.050 = 0.16，證實了這個速率定律式。'),
      },
    },
  ],
  wrong: [
    { if: 'add:*>cuvette', say: tr('Mix the two solutions in the beaker first, then fill the cuvette from the beaker.', '先在燒杯中把兩種溶液混合，再從燒杯倒入比色槽。') },
    { if: 'add:*>blank', say: tr('The blank must stay as pure water. It is the reference for zero absorbance.', '空白比色槽裡只能是純水，它是吸光度為零的基準。') },
    { if: 'add:water>*', say: tr('Extra water would change both concentrations. Each run is exactly 10.0 mL of dye plus 10.0 mL of hydroxide.', '多加水會改變兩種物質的濃度。每次實驗都是恰好 10.0 mL 染料加 10.0 mL 氫氧化鈉。') },
    { if: 'tap:spec', say: tr('The instrument is already zeroed on the blank. Zeroing it again on a sample would wipe out the reading you want.', '儀器已經用空白溶液歸零了。如果用樣品再歸零一次，你要的讀數就會被歸零掉。') },
    { if: 'drag:blank>spec', say: tr('The blank has done its job. The sample holder is for the reaction mixture now.', '空白溶液的任務已經完成，樣品槽現在要用來放反應混合液。') },
  ],
  summary: [
    tr('With hydroxide in large excess its concentration stays constant, and the rate law reduces to rate = k′`[CV^+]`: pseudo-first-order conditions.', '氫氧根離子大幅過量時，它的濃度保持不變，速率定律式簡化為：速率 = k′`[CV^+]`，這就是擬一級條件。'),
    tr('A straight line for ln A against t shows first order in the dye; the gradient is −k′.', 'ln A 對 t 作圖為直線，表示反應對染料為一級；斜率為 −k′。'),
    tr('Doubling `[OH^-]` doubled k′, so the reaction is also first order in hydroxide: rate = k`[CV^+]``[OH^-]` with k about 0.16 dm³ mol⁻¹ s⁻¹.', '`[OH^-]` 加倍時 k′ 也加倍，所以反應對氫氧根離子也是一級：速率 = k`[CV^+]``[OH^-]`，k 約為 0.16 dm³ mol⁻¹ s⁻¹。'),
    tr('Absorbance can stand in for concentration because A = εcl. Always zero on a blank and keep the cuvette faces clean.', '因為 A = εcl，可以用吸光度代表濃度。一定要先用空白溶液歸零，並保持比色槽的透光面乾淨。'),
  ],
  cover: 6,
});
