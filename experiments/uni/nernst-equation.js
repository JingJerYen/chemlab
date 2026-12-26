// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const E0 = 1.1; // V, standard e.m.f. of the zinc–copper cell
const SLOPE = 0.0592 / 2; // V per tenfold change in [Cu2+] at 298 K

/** The four copper half-cell solutions, most dilute first. */
const SOLUTIONS = [
  { id: 'cu0001', conc: '0.0010', log: -3, e: 1.011, color: 'rgba(176,216,244,0.24)', ions: 1, look: tr('practically colourless', '幾乎無色') },
  { id: 'cu001', conc: '0.010', log: -2, e: 1.041, color: 'rgba(150,202,242,0.32)', ions: 2, look: tr('the faintest blue', '呈極淡的藍色') },
  { id: 'cu01', conc: '0.10', log: -1, e: 1.07, color: C.cuso4Pale, ions: 5, look: tr('pale blue', '呈淡藍色') },
  { id: 'cu1', conc: '1.0', log: 0, e: 1.1, color: C.cuso4, ions: 12, look: tr('deep blue', '呈深藍色') },
];
const label = (s) => `E, ${s.conc} M`;

/** @returns {import('../../src/types').MicroDef} */
const view = (s) => ({
  caption: tr(`At the copper surface in ${s.conc} M solution: \`Cu^2+\` ions arrive, take two electrons and join the metal, while copper atoms leave as ions. The fewer ions there are, the less often they arrive, and the less positive the electrode becomes.`, `${s.conc} M 溶液中的銅電極表面：\`Cu^2+\` 離子抵達表面，得到兩個電子後併入金屬；同時也有銅原子變成離子離開。離子越少，抵達的頻率越低，電極的電位就越不正。`),
  species: {
    cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
    so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
    cu: { label: 'Cu', color: '#c0703a', r: 12 },
  },
  init: { cu2: s.ions, so4: s.ions },
  lattice: [{ species: 'cu', rows: 2, cols: 7 }],
});

/** Empty the copper half-cell, refill it with the next solution and read the voltmeter. */
function reading(i) {
  const s = SOLUTIONS[i];
  const last = i === SOLUTIONS.length - 1;
  /** @type {import('../../src/types').Step[]} */
  const steps = [];
  if (i > 0) {
    steps.push({
      title: tr('Empty the copper half-cell and rinse it', '倒空銅半電池並潤洗'),
      detail: i === 1
        ? tr('Click the beaker with the copper electrode. Tip the solution into the heavy-metal waste, then rinse the beaker, the electrode and the end of the salt bridge with a little of the next solution.', '點一下裝有銅電極的燒杯。把溶液倒入重金屬廢液桶，再用少量下一種溶液潤洗燒杯、電極和鹽橋的末端。')
        : tr('Rinse the beaker, the electrode and the end of the salt bridge with a little of the next solution.', '用少量下一種溶液潤洗燒杯、電極和鹽橋的末端。'),
      action: { type: 'tap', item: 'cuCell' },
      effects: [
        { on: 'cuCell', set: { level: 0 }, over: 0.8 },
        { on: 'meter', set: { reading: '0.000' }, over: 0.01, delay: 0.3 },
      ],
      observe: tr('With the beaker empty the circuit is broken and the voltmeter falls to zero.', '燒杯倒空後電路中斷，伏特計的讀數降為零。'),
    });
  }
  steps.push(
    {
      title: i === 0 ? tr(`Pour 50 mL of ${s.conc} M copper(II) sulfate into the beaker with the copper electrode`, `在裝有銅電極的燒杯中倒入 50 mL ${s.conc} M 硫酸銅`) : tr(`Refill it with 50 mL of ${s.conc} M copper(II) sulfate`, `重新裝入 50 mL ${s.conc} M 硫酸銅`),
      detail: i === 0
        ? tr('Start with the **most dilute** solution and work up. A drop of dilute solution carried over into a concentrated one changes nothing; the other way round it would ruin the reading.', '從**最稀**的溶液開始，依序換成較濃的。一滴稀溶液混進濃溶液不會有什麼影響；反過來的話，讀數就毀了。')
        : tr(`This solution is ten times more concentrated than the last. Each one was made from the 1.0 M stock by tenfold dilution in a volumetric flask.`, '這份溶液的濃度是上一份的十倍。每一份都是由 1.0 M 的原液在容量瓶中逐次稀釋十倍配成的。'),
      hints: i === 0 ? [tr('Think about carry-over between solutions: which order makes contamination harmless?', '想一想換溶液時殘留液帶入的問題：用什麼順序，污染才不會造成影響？')] : [tr('Work up the series in order: the next solution is ten times more concentrated than the last.', '依序由稀到濃：下一份溶液的濃度是上一份的十倍。')],
      action: { type: 'add', reagent: s.id, to: 'cuCell', amount: '50 mL' },
      effects: [
        { on: 'cuCell', set: { level: 0.6, color: s.color }, over: 1.2 },
        ...(i > 0 ? /** @type {import('../../src/types').Effect[]} */ ([{ on: 'meter', set: { reading: s.e.toFixed(3) }, over: 0.01, delay: 1.3 }]) : []),
      ],
      observe: i === 0 ? tr(`The solution is ${s.look}.`, `溶液${s.look}。`) : tr(`The solution is ${s.look}. The voltmeter settles at a higher value than before.`, `溶液${s.look}。伏特計穩定下來的讀數比上一次高。`),
      micro: view(s),
    },
  );
  if (i === 0) return steps;
  steps.push({
    title: tr(`Record the e.m.f. with ${s.conc} M copper(II) sulfate`, `記錄使用 ${s.conc} M 硫酸銅時的電動勢`),
    detail: tr('Wait for the reading to become steady, then click the voltmeter.', '等讀數穩定後，點一下伏特計。'),
    action: { type: 'measure', item: 'meter' },
    record: [{ label: label(s), value: s.e, unit: 'V' }],
    observe: `E = ${s.e.toFixed(3)} V.`,
    ...(last
      ? {
          explain: tr('Each tenfold increase in `[Cu^2+]` raised the e.m.f. by about 0.030 V. The Graph tab shows E plotted against log₁₀`[Cu^2+]`.', '`[Cu^2+]` 每增為十倍，電動勢約升高 0.030 V。圖表分頁顯示 E 對 log₁₀`[Cu^2+]` 的作圖。'),
          graph: {
            title: tr('E against log₁₀[Cu²⁺]', 'E 對 log₁₀[Cu²⁺] 作圖'),
            xLabel: tr('log₁₀([Cu²⁺] / mol dm⁻³)', 'log₁₀([Cu²⁺] / mol dm⁻³)'),
            yLabel: 'E / V',
            xRange: /** @type {[number, number]} */ ([-3.5, 0.5]),
            yRange: /** @type {[number, number]} */ ([1.0, 1.11]),
            series: [{ points: SOLUTIONS.map((q) => /** @type {[number, number]} */ ([q.log, q.e])), mode: /** @type {const} */ ('points'), fit: true }],
          },
        }
      : {}),
  });
  return steps;
}

const gradient = (d) => (d['E, 1.0 M'] - d['E, 0.0010 M']) / 3;

export default defineExperiment({
  id: 'nernst-equation',
  title: tr('The Nernst equation', '能士特方程式'),
  subtitle: tr('Measure how the e.m.f. of a zinc–copper cell depends on the copper ion concentration.', '測量鋅銅電池的電動勢如何隨銅離子濃度改變。'),
  level: 'uni',
  field: 'physical',
  topics: ['electrochemistry'],
  minutes: 75,
  difficulty: 2,
  symbol: 'E',
  objective: tr('Measure the e.m.f. of the cell Zn | Zn²⁺ (1.0 M) || Cu²⁺ | Cu for four copper ion concentrations, plot E against log₁₀[Cu²⁺], and use the gradient to find the number of electrons transferred.', '在四種銅離子濃度下，測量電池 Zn | Zn²⁺ (1.0 M) || Cu²⁺ | Cu 的電動勢，以 E 對 log₁₀[Cu²⁺] 作圖，並由斜率求出轉移的電子數。'),
  theory: [
    tr('In the zinc–copper cell, zinc is oxidised (`Zn -> Zn^2+ + 2e^-`) and copper ions are reduced (`Cu^2+ + 2e^- -> Cu`). With both ions at 1.0 mol dm⁻³ the e.m.f. is the standard value, E° = +0.34 − (−0.76) = 1.10 V.', '在鋅銅電池中，鋅被氧化（`Zn -> Zn^2+ + 2e^-`），銅離子被還原（`Cu^2+ + 2e^- -> Cu`）。兩種離子的濃度都是 1.0 mol dm⁻³ 時，電動勢為標準值：E° = +0.34 − (−0.76) = 1.10 V。'),
    tr('Away from standard conditions the **Nernst equation** applies: E = E° − (RT ÷ nF) ln Q, with Q = `[Zn^2+]` ÷ `[Cu^2+]` for this cell. Keeping `[Zn^2+]` at 1.0 mol dm⁻³ gives E = E° + (2.303RT ÷ nF) log₁₀`[Cu^2+]`. At 298 K, 2.303RT ÷ F = 0.0592 V, so a plot of E against log₁₀`[Cu^2+]` is a straight line of gradient 0.0592 ÷ n volts.', '不在標準狀態時，要用**能士特方程式**：E = E° − (RT ÷ nF) ln Q，這個電池的 Q = `[Zn^2+]` ÷ `[Cu^2+]`。`[Zn^2+]` 固定為 1.0 mol dm⁻³ 時，E = E° + (2.303RT ÷ nF) log₁₀`[Cu^2+]`。在 298 K，2.303RT ÷ F = 0.0592 V，所以 E 對 log₁₀`[Cu^2+]` 作圖是一條直線，斜率為 0.0592 ÷ n 伏特。'),
    tr('The voltmeter must have a very high resistance. Then almost no current flows, the concentrations do not change and there is no voltage drop inside the cell, so the reading is the true e.m.f. The salt bridge completes the circuit by letting ions move between the beakers without the solutions mixing.', '伏特計的電阻必須非常高。這樣幾乎沒有電流通過，濃度不會改變，電池內部也沒有電壓降，讀數才是真正的電動勢。鹽橋讓離子在兩個燒杯之間移動而使電路完整，溶液卻不會混合。'),
    tr('Strictly, the Nernst equation is written in activities, not concentrations. In real concentrated copper(II) sulfate the ions interact strongly and the measured gradient comes out lower. The solutions in this virtual lab behave ideally.', '嚴格來說，能士特方程式中應該用活性，而不是濃度。在真實的高濃度硫酸銅溶液中，離子之間的作用力很強，測得的斜率會偏低。這個虛擬實驗室中的溶液則表現為理想溶液。'),
  ],
  equations: [
    'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    'Cu^2+(aq) + 2e^- <=> Cu(s)',
    'Zn^2+(aq) + 2e^- <=> Zn(s)',
  ],
  safety: [
    tr('Copper(II) sulfate at 1.0 M is harmful if swallowed and irritates eyes and skin. Zinc sulfate at 1.0 M can cause serious eye damage. Wear goggles and rinse splashes away at once.', '1.0 M 硫酸銅吞食有害，並會刺激眼睛和皮膚。1.0 M 硫酸鋅可能造成嚴重的眼睛傷害。要戴護目鏡，被濺到時立刻沖洗。'),
    tr('Both metal salts are very toxic to aquatic life: pour all solutions into the heavy-metal waste container, not the sink.', '這兩種金屬鹽對水生生物毒性都很強：所有溶液都要倒入重金屬廢液桶，不可倒入水槽。'),
    tr('Wipe up spills near the voltmeter and its leads, and wash your hands at the end.', '伏特計和導線附近如有液體濺出，要擦乾；實驗結束後要洗手。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'znso4', name: tr('Zinc sulfate', '硫酸鋅'), formula: 'ZnSO4', conc: '1.0 M', color: C.water, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'cu0001', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '0.0010 M', color: SOLUTIONS[0].color, form: 'solution' },
    { id: 'cu001', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '0.010 M', color: SOLUTIONS[1].color, form: 'solution' },
    { id: 'cu01', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '0.10 M', color: SOLUTIONS[2].color, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'cu1', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '1.0 M', color: SOLUTIONS[3].color, form: 'solution', hazards: ['harmful', 'irritant', 'environment'] },
  ],
  tools: [{ id: 'bridge', name: tr('Salt bridge (KNO3)', '鹽橋（KNO3）'), icon: 'tongs' }],
  scene: [
    { id: 'znCell', kind: 'beaker', x: 310, label: tr('Zinc half-cell', '鋅半電池') },
    { id: 'znE', kind: 'electrode', in: 'znCell', props: { side: 'left', metal: 'zinc' } },
    { id: 'cuCell', kind: 'beaker', x: 610, label: tr('Copper half-cell', '銅半電池') },
    { id: 'cuE', kind: 'electrode', in: 'cuCell', props: { side: 'right', metal: 'copper' } },
    { id: 'saltBridge', kind: 'saltBridge', props: { from: 'znCell', to: 'cuCell' }, state: { visible: 0 } },
    { id: 'meter', kind: 'meter', x: 460, label: tr('Voltmeter', '伏特計'), props: { title: tr('High-resistance V', '高電阻伏特計') }, state: { reading: '0.000', unit: 'V' } },
    { id: 'wNeg', kind: 'wire', props: { from: 'meter', fromPort: 'neg', to: 'znE', color: '#20262c' } },
    { id: 'wPos', kind: 'wire', props: { from: 'meter', fromPort: 'pos', to: 'cuE', color: '#d2483e' } },
  ],
  micro: {
    caption: tr('The surface of the copper electrode. The solution will be added next.', '銅電極的表面。接下來要加入溶液。'),
    species: {
      cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
      so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
      cu: { label: 'Cu', color: '#c0703a', r: 12 },
    },
    init: {},
    lattice: [{ species: 'cu', rows: 2, cols: 7 }],
  },
  steps: [
    {
      title: tr('Pour 50 mL of 1.0 M zinc sulfate into the beaker with the zinc electrode', '在裝有鋅電極的燒杯中倒入 50 mL 1.0 M 硫酸鋅'),
      detail: tr('Both electrodes have been cleaned to bright metal with emery paper: an oxide film gives low, drifting readings. This half-cell stays the same for the whole experiment. It is the fixed reference against which the copper half-cell is compared.', '兩個電極都已用砂紙磨到露出光亮的金屬：氧化膜會使讀數偏低而且飄移不定。這個半電池在整個實驗中都不更動，是用來與銅半電池比較的固定基準。'),
      action: { type: 'add', reagent: 'znso4', to: 'znCell', amount: '50 mL' },
      effects: [{ on: 'znCell', set: { level: 0.6, color: C.water }, over: 1.2 }],
      observe: tr('A colourless solution covers the lower half of the zinc electrode.', '無色溶液淹過鋅電極的下半部。'),
    },
    ...reading(0),
    {
      title: tr('Join the two beakers with the salt bridge', '用鹽橋連接兩個燒杯'),
      detail: tr('The bridge is a tube of agar gel made with saturated potassium nitrate. Lower one end into each solution.', '鹽橋是一支管子，裡面裝著用飽和硝酸鉀溶液製成的洋菜凝膠。把兩端分別浸入兩種溶液中。'),
      hints: [tr('The voltmeter reads nothing because the circuit is not complete: electrons can move through the wires, but nothing connects the two solutions.', '伏特計沒有讀數，是因為電路還不完整：電子可以在導線中移動，但兩種溶液之間沒有任何東西相連。')],
      action: { type: 'use', tool: 'bridge', on: 'cuCell' },
      effects: [
        { on: 'saltBridge', set: { visible: 1 }, over: 0.5, delay: 0.5 },
        { on: 'meter', set: { reading: SOLUTIONS[0].e.toFixed(3) }, over: 0.01, delay: 1.1 },
        { sfx: 'beep', delay: 1.1 },
      ],
      observe: tr('As soon as the bridge dips into both solutions the voltmeter jumps from zero to just over one volt.', '鹽橋一浸入兩種溶液，伏特計的讀數就從零跳到一伏特出頭。'),
      explain: tr('`K^+` and `NO3^-` ions move through the gel and carry charge between the solutions. They are chosen because they react with nothing in either beaker and move at nearly the same speed.', '`K^+` 和 `NO3^-` 離子在凝膠中移動，在兩種溶液之間傳遞電荷。選用這兩種離子，是因為它們不會與兩個燒杯中的任何物質反應，而且移動的速率幾乎相同。'),
    },
    {
      title: tr('Predict the polarity of the cell', '預測電池的極性'),
      action: {
        type: 'choose',
        prompt: tr('The voltmeter reads positive with its red lead on copper. If a current were allowed to flow, which way would electrons move in the wire?', '紅色導線接在銅上時，伏特計的讀數為正值。如果讓電流通過，電子在導線中會往哪個方向移動？'),
        options: [
          tr('From copper to zinc, because copper is the better conductor', '從銅流向鋅，因為銅的導電性較好'),
          tr('From the copper(II) sulfate to the zinc sulfate through the salt bridge', '經由鹽橋，從硫酸銅溶液流向硫酸鋅溶液'),
          tr('From zinc to copper, because zinc is oxidised more readily', '從鋅流向銅，因為鋅較容易被氧化'),
          tr('In both directions equally, because the cell is at equilibrium', '兩個方向一樣多，因為電池處於平衡狀態'),
        ],
        answer: 2,
        feedback: [tr('Conductivity does not decide the direction. Compare how easily the two metals lose electrons.', '導電性並不決定方向。比較一下這兩種金屬失去電子的難易。'), tr('Electrons do not travel through the solutions or the salt bridge: ions carry the charge there.', '電子不會通過溶液或鹽橋：在那裡是由離子傳遞電荷。'), null, tr('A cell at equilibrium would have an e.m.f. of zero. This one reads over a volt.', '處於平衡狀態的電池，電動勢為零。這個電池的讀數卻超過一伏特。')],
      },
      explain: tr('Zinc has the more negative electrode potential, so it is the negative electrode: `Zn -> Zn^2+ + 2e^-`. The electrons would flow through the wire to the copper, where `Cu^2+ + 2e^- -> Cu`.', '鋅的電極電位較負，所以是負極：`Zn -> Zn^2+ + 2e^-`。電子會經由導線流向銅，在那裡發生 `Cu^2+ + 2e^- -> Cu`。'),
    },
    {
      title: tr(`Record the e.m.f. with ${SOLUTIONS[0].conc} M copper(II) sulfate`, `記錄使用 ${SOLUTIONS[0].conc} M 硫酸銅時的電動勢`),
      detail: tr('Wait for the reading to become steady, then click the voltmeter.', '等讀數穩定後，點一下伏特計。'),
      action: { type: 'measure', item: 'meter' },
      record: [{ label: label(SOLUTIONS[0]), value: SOLUTIONS[0].e, unit: 'V' }],
      observe: tr(`E = ${SOLUTIONS[0].e.toFixed(3)} V, well below the standard value of 1.10 V.`, `E = ${SOLUTIONS[0].e.toFixed(3)} V，遠低於標準值 1.10 V。`),
    },
    ...reading(1),
    ...reading(2),
    ...reading(3),
    {
      title: tr('Find the gradient of the graph', '求出圖線的斜率'),
      detail: tr('Use the first and last points, which lie on the fitted line: they are three units of log₁₀`[Cu^2+]` apart.', '利用第一個和最後一個點，它們都落在最適直線上：兩點的 log₁₀`[Cu^2+]` 相差三個單位。'),
      action: {
        type: 'input',
        prompt: tr('What is the gradient of E against log₁₀`[Cu^2+]`, in volts per tenfold change in concentration?', 'E 對 log₁₀`[Cu^2+]` 作圖的斜率是多少（濃度每改變十倍所對應的伏特數）？'),
        answer: gradient,
        tolerance: 0.04,
        unit: 'V',
        solution: tr('Gradient = (1.100 − 1.011) ÷ (0 − (−3)) = 0.089 ÷ 3 = 0.0297 V for each tenfold change in `[Cu^2+]`.', '斜率 = (1.100 − 1.011) ÷ (0 − (−3)) = 0.089 ÷ 3 = 0.0297 V，也就是 `[Cu^2+]` 每改變十倍，E 改變 0.0297 V。'),
      },
    },
    {
      title: tr('Deduce the number of electrons transferred', '推算轉移的電子數'),
      action: {
        type: 'input',
        prompt: tr('The Nernst equation predicts a gradient of 0.0592 ÷ n volts at 298 K. What value of n does your gradient give?', '能士特方程式預測，298 K 時的斜率為 0.0592 ÷ n 伏特。由你求得的斜率算出的 n 是多少？'),
        answer: (d) => (2 * SLOPE) / gradient(d),
        tolerance: 0.05,
        solution: tr('n = 0.0592 ÷ 0.0297 = 1.99, so n = 2: two electrons are transferred for each copper ion, as in `Cu^2+ + 2e^- -> Cu`. The intercept at log₁₀`[Cu^2+]` = 0 is E° = 1.10 V.', 'n = 0.0592 ÷ 0.0297 = 1.99，所以 n = 2：每個銅離子轉移兩個電子，與 `Cu^2+ + 2e^- -> Cu` 相符。log₁₀`[Cu^2+]` = 0 處的截距就是 E° = 1.10 V。'),
      },
    },
    {
      title: tr('Explain the trend', '解釋變化的趨勢'),
      action: {
        type: 'choose',
        prompt: tr('Why does the e.m.f. fall when the copper(II) sulfate is diluted?', '為什麼硫酸銅溶液稀釋後，電動勢會下降？'),
        options: [
          tr('The equilibrium `Cu^2+ + 2e^- <=> Cu` shifts to the left, so the copper electrode becomes less positive', '平衡 `Cu^2+ + 2e^- <=> Cu` 向左移動，所以銅電極的電位變得較不正'),
          tr('The dilute solution has a higher resistance, so more voltage is lost inside the cell', '稀溶液的電阻較大，所以電池內部損失的電壓較多'),
          tr('There are too few copper ions to carry the current', '銅離子太少，不足以傳導電流'),
          tr('Dilution makes the zinc electrode less reactive', '稀釋使鋅電極的活性降低'),
        ],
        answer: 0,
        feedback: [null, tr('A high-resistance voltmeter draws almost no current, so there is no voltage drop across the internal resistance.', '高電阻伏特計幾乎不取用電流，所以內電阻上沒有電壓降。'), tr('Practically no current flows during the measurement. The e.m.f. is an equilibrium property.', '測量時幾乎沒有電流通過。電動勢是一種平衡性質。'), tr('The zinc half-cell was not changed at all.', '鋅半電池完全沒有更動。')],
      },
      explain: tr('Lowering `[Cu^2+]` makes the reduction less favourable, so the potential of the copper electrode falls by 0.0296 V for each tenfold dilution while the zinc electrode stays where it was. The difference between them, the e.m.f., falls by the same amount.', '降低 `[Cu^2+]` 使還原反應較不利，所以每稀釋十倍，銅電極的電位下降 0.0296 V，鋅電極的電位則維持不變。兩者之差，也就是電動勢，也下降相同的數值。'),
    },
    {
      title: tr('Use the cell to measure a concentration', '用這個電池測量濃度'),
      detail: tr('This is how ion-selective electrodes and pH meters work: a measured voltage is turned into a concentration with the Nernst equation.', '離子選擇性電極和 pH 計就是這樣運作的：用能士特方程式把測得的電壓換算成濃度。'),
      action: {
        type: 'input',
        prompt: tr('A copper(II) sulfate solution of unknown concentration gives E = 1.056 V in the same cell. Use E = 1.100 + 0.0296 log₁₀`[Cu^2+]` to find `[Cu^2+]`.', '一份濃度未知的硫酸銅溶液，在同一個電池中測得 E = 1.056 V。利用 E = 1.100 + 0.0296 log₁₀`[Cu^2+]` 求出 `[Cu^2+]`。'),
        answer: Math.pow(10, (1.056 - E0) / SLOPE),
        tolerance: 0.12,
        unit: 'mol dm^-3',
        solution: tr('log₁₀`[Cu^2+]` = (1.056 − 1.100) ÷ 0.0296 = −1.49, so `[Cu^2+]` = 10^(−1.49) = 0.033 mol dm⁻³. Because the scale is logarithmic, an error of 1 mV in E changes the answer by about 8 %.', 'log₁₀`[Cu^2+]` = (1.056 − 1.100) ÷ 0.0296 = −1.49，所以 `[Cu^2+]` = 10^(−1.49) = 0.033 mol dm⁻³。因為是對數關係，E 只要有 1 mV 的誤差，答案就會改變約 8 %。'),
      },
    },
  ],
  wrong: [
    { if: 'add:cu*>znCell', say: tr('Copper(II) ions must not go into the zinc half-cell: copper would plate straight onto the zinc and the cell would be short-circuited.', '銅離子絕對不可進入鋅半電池：銅會直接鍍在鋅上，使電池短路。') },
    { if: 'add:znso4>cuCell', say: tr('Zinc sulfate belongs in the beaker with the zinc electrode.', '硫酸鋅要倒入裝有鋅電極的燒杯。') },
    { if: 'add:cu*>cuCell', say: tr('Work from the most dilute copper(II) sulfate to the most concentrated, and empty and rinse the beaker before each new solution.', '硫酸銅溶液要由最稀的依序換到最濃的；每次換新溶液之前，都要先把燒杯倒空並潤洗。') },
    { if: 'use:bridge>*', say: tr('The salt bridge goes in once, when both beakers hold their solutions. After that it stays in place.', '鹽橋只放一次，要等兩個燒杯都裝好溶液才放入，之後就留在原位。') },
  ],
  summary: [
    tr('E = E° + (0.0592 ÷ n) log₁₀`[Cu^2+]` at 298 K when `[Zn^2+]` is 1.0 mol dm⁻³: E against log₁₀`[Cu^2+]` is a straight line.', '298 K 且 `[Zn^2+]` 為 1.0 mol dm⁻³ 時，E = E° + (0.0592 ÷ n) log₁₀`[Cu^2+]`：E 對 log₁₀`[Cu^2+]` 作圖是一條直線。'),
    tr('The gradient was 0.030 V for each tenfold change in concentration, which gives n = 2; the intercept is E° = 1.10 V.', '濃度每改變十倍，E 改變 0.030 V（斜率），由此得 n = 2；截距為 E° = 1.10 V。'),
    tr('Use a high-resistance voltmeter so that no current flows, and a salt bridge to complete the circuit.', '使用高電阻伏特計，使電流不通過；並用鹽橋使電路完整。'),
    tr('Work from dilute to concentrated solutions so that carry-over does not matter.', '溶液由稀到濃依序測量，殘留液的帶入就不會造成影響。'),
    tr('A measured cell voltage can be turned into a concentration: the basis of potentiometry and the pH meter.', '測得的電池電壓可以換算成濃度：這是電位分析法和 pH 計的原理。'),
  ],
  cover: 13,
});
