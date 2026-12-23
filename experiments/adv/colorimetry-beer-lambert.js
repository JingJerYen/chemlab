// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Bench layout: cuvettes stand in a row; the colorimeter cell holder is at SPEC_X - 50, 60 units up.
const SPEC_X = 640;
const HOLDER_X = SPEC_X - 50;
const HOLDER_Y = 60;

/** Standards made from 0.40 mol dm^-3 copper(II) sulfate, with the absorbance each gives at 635 nm in a 1 cm cuvette. */
const CUVETTES = [
  { id: 'c0', x: 180, label: tr('Blank', '空白'), conc: 0, A: 0, color: C.water, ions: 0 },
  { id: 'c1', x: 236, label: '0.10 M', conc: 0.1, A: 0.28, color: 'rgba(112,178,240,0.30)', ions: 4 },
  { id: 'c2', x: 292, label: '0.20 M', conc: 0.2, A: 0.55, color: 'rgba(82,158,236,0.46)', ions: 8 },
  { id: 'c3', x: 348, label: '0.30 M', conc: 0.3, A: 0.85, color: 'rgba(54,138,230,0.64)', ions: 12 },
  { id: 'c4', x: 404, label: '0.40 M', conc: 0.4, A: 1.12, color: 'rgba(30,114,220,0.84)', ions: 16 },
  { id: 'cx', x: 460, label: tr('Unknown', '未知溶液'), conc: 0.25, A: 0.7, color: 'rgba(68,148,233,0.55)', ions: 10 },
];
const STANDARDS = CUVETTES.slice(0, 5);
const UNKNOWN = CUVETTES[5];

// Least-squares line through the blank and the four standards.
const N = STANDARDS.length;
const SX = STANDARDS.reduce((a, s) => a + s.conc, 0);
const SY = STANDARDS.reduce((a, s) => a + s.A, 0);
const SXX = STANDARDS.reduce((a, s) => a + s.conc * s.conc, 0);
const SXY = STANDARDS.reduce((a, s) => a + s.conc * s.A, 0);
const SLOPE = Number(((N * SXY - SX * SY) / (N * SXX - SX * SX)).toFixed(1)); // 2.8 dm^3 mol^-1

/** Send a measured cuvette back to its place in the row. */
const back = (c) => ({ on: c.id, set: { dx: c.x - HOLDER_X, dy: HOLDER_Y }, over: 0.5 });

/** @returns {import('../../src/types').MicroDef} */
const light = (c) => ({
  caption: c.ions
    ? tr(`Red light (hν) enters from the top. In ${c === UNKNOWN ? tr('the unknown', '未知溶液') : tr(`the ${c.label} standard`, `標準溶液（${c.label}）`)} some photons are absorbed by \`Cu^2+\` complexes; the rest reach the detector at the bottom.`, `紅光（hν）從上方射入。在${c === UNKNOWN ? tr('the unknown', '未知溶液') : tr(`the ${c.label} standard`, `標準溶液（${c.label}）`)}中，部分光子被 \`Cu^2+\` 錯離子吸收；其餘的到達下方的偵測器。`)
    : tr('Red light (hν) enters from the top. In the blank there is nothing to absorb it, so every photon reaches the detector at the bottom.', '紅光（hν）從上方射入。空白溶液中沒有會吸收紅光的物質，所以每個光子都到達下方的偵測器。'),
  species: {
    cu: { label: 'Cu^2+', color: '#3f8cff', r: 12 },
    ph: { label: 'hν', color: '#ff6a4a', r: 7 },
  },
  init: { cu: c.ions },
  rules: [{ a: 'ph', b: 'cu', out: ['cu'], p: 0.75 }],
  sink: ['ph'],
});

/** Put one cuvette in the colorimeter, then read it. */
function measure(c, prev) {
  const name = c === UNKNOWN ? tr('the unknown solution', '未知溶液') : tr(`the ${c.label} standard`, `標準溶液（${c.label}）`);
  return [
    {
      title: tr(`Put the cuvette of ${name} in the colorimeter`, `將裝有${name}的比色槽放入比色計`),
      detail: c === CUVETTES[1]
        ? tr('Hold a cuvette only by its ribbed sides, wipe the clear faces with a tissue and line them up with the light beam. The blank goes back in the row.', '只能拿比色槽有紋路的兩側，用面紙把透光面擦乾淨，並讓透光面對準光束。空白溶液放回原來的位置。')
        : tr('Same cuvette type, same orientation, clear faces wiped.', '同一種比色槽、同樣的方向，透光面要擦乾淨。'),
      action: /** @type {const} */ ({ type: 'place', item: c.id, at: 'spec', how: 'in' }),
      effects: [
        back(prev),
        { on: 'spec', set: { reading: c.A.toFixed(3) }, over: 0.3, delay: 0.7 },
        { sfx: /** @type {const} */ ('click'), delay: 0.5 },
      ],
      observe: tr(`The display settles at ${c.A.toFixed(3)}.`, `顯示的讀數穩定在 ${c.A.toFixed(3)}。`),
      micro: light(c),
    },
    {
      title: tr(`Record the absorbance of ${name}`, `記錄${name}的吸光度`),
      detail: tr('Click the colorimeter to log the reading.', '點一下比色計，記下讀數。'),
      action: /** @type {const} */ ({ type: 'measure', item: 'spec' }),
      record: [{ label: c === UNKNOWN ? tr('A, unknown', 'A, 未知溶液') : `A, ${c.label}`, value: c.A }],
      observe: tr(`${c === UNKNOWN ? 'Unknown' : c.label}: A = ${c.A.toFixed(2)}.`, `${c === UNKNOWN ? '未知溶液' : c.label}：A = ${c.A.toFixed(2)}。`),
      microAdd: { ph: 14 },
    },
  ];
}

export default defineExperiment({
  id: 'colorimetry-beer-lambert',
  title: tr('Colorimetry and the Beer-Lambert law', '比色法與比爾定律'),
  subtitle: tr('Build a calibration line from copper(II) sulfate standards and read off the concentration of an unknown.', '用硫酸銅標準溶液建立檢量線，再由檢量線讀出未知溶液的濃度。'),
  level: 'adv',
  field: 'analytical',
  topics: ['spectroscopy'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Ab',
  objective: tr('Measure the absorbance of four standard copper(II) sulfate solutions at 635 nm, plot a calibration graph and use it to find the concentration of an unknown solution.', '在 635 nm 測量四種硫酸銅標準溶液的吸光度，繪製檢量線，並用它求出未知溶液的濃度。'),
  theory: [
    tr('A coloured solution absorbs some wavelengths of visible light. A colorimeter shines light of one colour through a cuvette and compares the intensity that emerges, I, with the intensity that went in, I₀. **Absorbance** is A = log₁₀(I₀/I).', '有色溶液會吸收可見光中的某些波長。比色計讓單一顏色的光通過比色槽，並比較透射光的強度 I 與入射光的強度 I₀。**吸光度**的定義是 A = log₁₀(I₀/I)。'),
    tr('The **Beer-Lambert law** says A = εcl: absorbance is proportional to the concentration c and to the path length l. The constant ε, the molar absorption coefficient, depends on the substance and the wavelength.', '**比爾定律**指出 A = εcl：吸光度與濃度 c 成正比，也與光徑長度 l 成正比。常數 ε 稱為莫耳吸光係數，隨物質和波長而不同。'),
    tr('Because ε is rarely known exactly for a given instrument, a **calibration graph** is used: measure A for several solutions of known concentration, draw the best straight line, then read off the concentration that matches the absorbance of the unknown.', '對某一台儀器而言，ε 很少能確切得知，所以要使用**檢量線**：測量幾種已知濃度溶液的 A，畫出最適直線，再由未知溶液的吸光度讀出對應的濃度。'),
    tr('The wavelength is chosen where the solution absorbs strongly. Copper(II) sulfate looks blue because it absorbs red and orange light, so a red filter or a setting near 635 nm is used.', '波長要選在溶液吸收較強的地方。硫酸銅溶液看起來是藍色，是因為它吸收紅光和橙光，所以使用紅色濾光片，或把波長設定在 635 nm 附近。'),
  ],
  safety: [
    tr('Copper(II) sulfate solution is harmful if swallowed, irritates the eyes and skin and is very toxic to aquatic life. Wear eye protection and collect the solutions for disposal.', '硫酸銅溶液吞食有害，會刺激眼睛和皮膚，對水生生物毒性很強。配戴護目鏡，溶液要收集起來統一處理。'),
    tr('Cuvettes are fragile and easily scratched. Hold them by the ribbed sides and never use a brush on them.', '比色槽易碎，也容易刮傷。只能拿有紋路的兩側，絕對不可用刷子刷洗。'),
    tr('Keep liquids away from the colorimeter: wipe the outside of every cuvette before it goes in.', '不要讓液體接近比色計：每個比色槽放入之前，都要把外壁擦乾。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'stock', name: tr('Stock solution', '儲備溶液'), formula: 'CuSO4', conc: '0.40 M', color: C.cuso4, form: 'solution', hazards: ['harmful', 'environment'] },
  ],
  scene: [
    ...CUVETTES.map((c, i) => /** @type {import('../../src/types').ItemDef} */ ({
      id: c.id, kind: 'cuvette', x: c.x, scale: 1.3, label: c.label, props: { labelRow: i % 2 },
      state: c.id === 'c0' ? {} : { level: 0.8, color: c.color },
    })),
    { id: 'spec', kind: 'spec', x: SPEC_X, label: tr('Colorimeter', '比色計'), props: { title: tr('Colorimeter', '比色計'), wavelength: 635 }, state: { reading: '-.---', unit: 'A' } },
  ],
  micro: light(CUVETTES[0]),
  steps: [
    {
      title: tr('Choose the wavelength', '選擇波長'),
      action: {
        type: 'choose',
        prompt: tr('Copper(II) sulfate solution is blue. Which filter or wavelength setting gives the most sensitive measurements?', '硫酸銅溶液是藍色的。哪一種濾光片或波長設定，測量的靈敏度最高？'),
        options: [
          tr('Blue, about 450 nm, to match the colour of the solution', '藍光，約 450 nm，與溶液的顏色相同'),
          tr('Red, about 635 nm, the light that the blue solution absorbs most', '紅光，約 635 nm，也就是藍色溶液吸收最多的光'),
          tr('Green, about 520 nm, the middle of the spectrum', '綠光，約 520 nm，位於光譜的中間'),
          tr('Any setting: absorbance does not depend on wavelength', '任何設定都可以：吸光度與波長無關'),
        ],
        answer: 1,
        feedback: [
          tr('Blue light is what the solution lets through. Hardly any is absorbed, so every reading would be close to zero.', '藍光正是溶液讓它通過的光，幾乎不被吸收，所以每個讀數都會接近零。'),
          null,
          tr('Green is absorbed only slightly by this solution. Choose the colour it absorbs most strongly.', '這種溶液只吸收一點點綠光。要選它吸收最強的顏色。'),
          tr('Absorbance depends very strongly on wavelength. That is why solutions are coloured.', '吸光度與波長的關係非常密切。溶液會有顏色，就是這個原因。'),
        ],
      },
      explain: tr('A solution has the complementary colour to the light it absorbs. Working near the absorption maximum gives the largest change in absorbance for a given change in concentration.', '溶液的顏色是它所吸收的光的互補色。在吸收最強的波長附近測量，濃度改變相同的量時，吸光度的變化最大。'),
    },
    {
      title: tr('Fill the blank cuvette three-quarters full with deionised water', '在空白比色槽中裝入去離子水至四分之三滿'),
      detail: tr('The blank contains everything except the coloured substance: the same solvent in the same kind of cuvette.', '空白溶液含有有色物質以外的所有成分：同樣的溶劑，裝在同一種比色槽裡。'),
      hints: [tr('The reference must have zero concentration of the absorbing species.', '作為基準的溶液中，吸光物質的濃度必須為零。')],
      action: { type: 'add', reagent: 'water', to: 'c0', amount: '3 mL' },
      effects: [{ on: 'c0', set: { level: 0.8, color: C.water }, over: 0.7 }],
      observe: tr('The blank cuvette holds colourless water.', '空白比色槽中裝著無色的水。'),
      wrong: [{ if: 'add:stock>c0', say: tr('The blank must not contain any copper(II) sulfate. Fill it with the solvent alone: deionised water.', '空白溶液不可含有任何硫酸銅。只能裝溶劑：去離子水。') }],
    },
    {
      title: tr('Put the blank in the colorimeter', '將空白溶液放入比色計'),
      action: { type: 'place', item: 'c0', at: 'spec', how: 'in' },
      effects: [{ on: 'spec', set: { reading: '0.046' }, over: 0.3, delay: 0.7 }, { sfx: 'click', delay: 0.5 }],
      observe: tr('With plain water in the beam the display shows 0.046, not zero.', '光束通過的只是純水，但顯示的讀數是 0.046，而不是零。'),
      explain: tr('The cuvette walls and the water reflect and scatter a little light, so less than 100 % reaches the detector.', '比色槽的槽壁和水會反射、散射少量的光，所以到達偵測器的光不到 100 %。'),
      microAdd: { ph: 14 },
    },
    {
      title: tr('Zero the colorimeter on the blank', '用空白溶液將比色計歸零'),
      detail: tr('Click the colorimeter to press its zero (reference) button.', '點一下比色計，按下歸零（基準）鍵。'),
      action: { type: 'tap', item: 'spec' },
      effects: [{ on: 'spec', set: { reading: '0.000' }, over: 0.2 }, { sfx: 'beep' }],
      observe: tr('The display now reads 0.000 with the blank in place.', '放著空白溶液時，顯示的讀數現在是 0.000。'),
    },
    {
      title: tr('Explain the blank', '解釋空白溶液的作用'),
      action: {
        type: 'choose',
        prompt: tr('Why is the colorimeter set to zero with a cuvette of water in it, and not with an empty cell holder?', '為什麼比色計歸零時，要放入裝水的比色槽，而不是讓樣品槽空著？'),
        options: [
          tr('Water absorbs red light strongly, and that must be measured first', '水會強烈吸收紅光，必須先測出來'),
          tr('To warm up the lamp before the real measurements', '為了在正式測量前讓燈泡暖機'),
          tr('So that light lost to the cuvette and the solvent is cancelled out, leaving only absorbance due to the copper(II) ions', '這樣才能扣除比色槽和溶劑造成的光損失，只留下銅(II) 離子造成的吸光度'),
          tr('Because an empty cell holder would damage the detector', '因為空的樣品槽會損壞偵測器'),
        ],
        answer: 2,
        feedback: [
          tr('Water absorbs almost no visible light. The small reading came mostly from reflection at the cuvette walls.', '水幾乎不吸收可見光。那個小小的讀數主要來自比色槽壁的反射。'),
          tr('Warming up is done before any cuvette goes in, and it is not what zeroing does.', '暖機是在放入任何比色槽之前進行的，而且那並不是歸零的作用。'),
          null,
          tr('The detector is not harmed by an unobstructed beam.', '光束不受遮擋並不會損壞偵測器。'),
        ],
      },
      explain: tr('After zeroing, I₀ is the light that passes through cuvette plus solvent. Any further drop in intensity is caused by the solute alone, so A = 0 corresponds to c = 0.', '歸零之後，I₀ 就是通過比色槽和溶劑的光。光強度若再降低，就完全是溶質造成的，所以 A = 0 對應 c = 0。'),
    },
    ...CUVETTES.slice(1, 5).flatMap((c, i) => {
      const pair = measure(c, CUVETTES[i]);
      if (c === CUVETTES[4]) {
        Object.assign(pair[1], {
          graph: {
            title: tr('Calibration graph at 635 nm', '635 nm 的檢量線'),
            xLabel: tr('[CuSO₄] / mol dm⁻³', '[CuSO₄] / mol dm⁻³'),
            yLabel: tr('absorbance', '吸光度'),
            xRange: [0, 0.5],
            yRange: [0, 1.4],
            series: [{ name: tr('Standards', '標準溶液'), points: STANDARDS.map((s) => /** @type {[number, number]} */ ([s.conc, s.A])), mode: 'points', fit: true }],
          },
          explain: tr('Open the **Graph** tab: the blank and the four standards lie on a straight line through the origin, as the Beer-Lambert law predicts.', '打開**圖表**分頁：空白溶液和四種標準溶液的點落在一條通過原點的直線上，符合比爾定律的預測。'),
        });
      }
      return pair;
    }),
    ...measure(UNKNOWN, CUVETTES[4]),
    {
      title: tr('Find the gradient of the calibration line', '求出檢量線的斜率'),
      detail: tr('The gradient equals εl. With a 1 cm cuvette it is numerically equal to ε.', '斜率等於 εl。使用 1 cm 的比色槽時，斜率的數值就等於 ε。'),
      hints: [tr('The line passes through the origin, so gradient = A ÷ c for any point on it.', '直線通過原點，所以取線上任一點，斜率 = A ÷ c。')],
      action: {
        type: 'input',
        prompt: tr(`The best-fit line passes through the origin and the point (0.40 mol dm⁻³, ${(SLOPE * 0.4).toFixed(2)}). What is its gradient?`, `最適直線通過原點和 (0.40 mol dm⁻³, ${(SLOPE * 0.4).toFixed(2)}) 這一點。它的斜率是多少？`),
        answer: SLOPE,
        tolerance: 0.03,
        unit: 'dm^3 mol^-1',
        solution: tr(`Gradient = ${(SLOPE * 0.4).toFixed(2)} ÷ 0.40 mol dm⁻³ = ${SLOPE.toFixed(1)} dm³ mol⁻¹. The path length is 1 cm, so ε = ${SLOPE.toFixed(1)} dm³ mol⁻¹ cm⁻¹ at 635 nm.`, `斜率 = ${(SLOPE * 0.4).toFixed(2)} ÷ 0.40 mol dm⁻³ = ${SLOPE.toFixed(1)} dm³ mol⁻¹。光徑長度為 1 cm，所以在 635 nm 時 ε = ${SLOPE.toFixed(1)} dm³ mol⁻¹ cm⁻¹。`),
      },
      record: [{ label: tr('Gradient', '斜率'), value: SLOPE, unit: 'dm^3 mol^-1' }],
    },
    {
      title: tr('Find the concentration of the unknown', '求出未知溶液的濃度'),
      hints: [tr('On the calibration line, A = gradient × c.', '在檢量線上，A = 斜率 × c。')],
      action: {
        type: 'input',
        prompt: tr('Use the absorbance of the unknown and the gradient of the calibration line to find its concentration.', '利用未知溶液的吸光度和檢量線的斜率，求出它的濃度。'),
        answer: (d) => d['A, unknown'] / d['Gradient'],
        tolerance: 0.04,
        unit: 'mol dm^-3',
        solution: tr(`c = A ÷ gradient = ${UNKNOWN.A.toFixed(2)} ÷ ${SLOPE.toFixed(1)} dm³ mol⁻¹ = ${(UNKNOWN.A / SLOPE).toFixed(2)} mol dm⁻³. On the graph, go across from A = ${UNKNOWN.A.toFixed(2)} to the line and read down.`, `c = A ÷ 斜率 = ${UNKNOWN.A.toFixed(2)} ÷ ${SLOPE.toFixed(1)} dm³ mol⁻¹ = ${(UNKNOWN.A / SLOPE).toFixed(2)} mol dm⁻³。在圖上，從 A = ${UNKNOWN.A.toFixed(2)} 水平畫到直線，再往下讀出濃度。`),
      },
      graph: {
        title: tr('Calibration graph at 635 nm', '635 nm 的檢量線'),
        xLabel: tr('[CuSO₄] / mol dm⁻³', '[CuSO₄] / mol dm⁻³'),
        yLabel: tr('absorbance', '吸光度'),
        xRange: [0, 0.5],
        yRange: [0, 1.4],
        series: [
          { name: tr('Standards', '標準溶液'), points: STANDARDS.map((s) => /** @type {[number, number]} */ ([s.conc, s.A])), mode: 'points', fit: true },
          { name: tr('Unknown', '未知溶液'), points: [[0, UNKNOWN.A], [UNKNOWN.A / SLOPE, UNKNOWN.A], [UNKNOWN.A / SLOPE, 0]], mode: 'line' },
        ],
      },
    },
    {
      title: tr('Evaluate the method', '評估這個方法'),
      action: {
        type: 'choose',
        prompt: tr('A second unknown gives A = 2.30, well above your highest standard (1.12). What should you do?', '第二個未知溶液的 A = 2.30，遠高於你最濃的標準溶液（1.12）。你應該怎麼做？'),
        options: [
          tr('Extend the line and read the concentration from it', '把直線延長，從延長線讀出濃度'),
          tr('Switch to a blue filter so that the reading is smaller', '改用藍色濾光片，讓讀數變小'),
          tr('Use a second cuvette behind the first', '在第一個比色槽後面再放一個比色槽'),
          tr('Dilute it by a known factor so that A falls within the calibration range, then multiply back', '按已知的倍數稀釋，讓 A 落在檢量線的範圍內，再乘回稀釋倍數'),
        ],
        answer: 3,
        feedback: [
          tr('The line is only known to be straight between the standards. At high absorbance so little light reaches the detector that readings bend away from it.', '只有在標準溶液的範圍內，才能確定這條線是直的。吸光度很高時，到達偵測器的光太少，讀數會偏離直線。'),
          tr('A different wavelength would need a whole new calibration, and blue light is hardly absorbed at all.', '換波長就得重新做一整條檢量線，而且藍光幾乎完全不被吸收。'),
          tr('A longer path would make the absorbance even higher.', '光徑變長，吸光度只會更高。'),
          null,
        ],
      },
      explain: tr('A calibration is valid only over the range of the standards. At A = 2.3 less than 1 % of the light gets through, so stray light and detector noise dominate. Diluting tenfold would bring the reading to about 0.23.', '檢量線只在標準溶液的範圍內有效。A = 2.3 時，只有不到 1 % 的光能通過，雜散光和偵測器的雜訊就成了主要因素。稀釋十倍後，讀數會降到約 0.23。'),
    },
  ],
  wrong: [
    { if: 'add:stock>*', say: tr('The standards are already made up. The stock solution is not needed in the cuvettes.', '標準溶液已經配好了。比色槽裡不需要加儲備溶液。') },
    { if: 'add:water>*', say: tr('Adding water would dilute that solution and change its concentration.', '加水會稀釋那份溶液，改變它的濃度。') },
    { if: 'drag:cx>spec', say: tr('Measure all the standards first, so that the calibration is complete before the unknown goes in.', '先把所有標準溶液測完，讓檢量線完成之後，再測未知溶液。') },
    { if: 'tap:spec', say: tr('Do not press zero again: the colorimeter is zeroed once, with the blank.', '不要再按歸零：比色計只用空白溶液歸零一次。') },
  ],
  summary: [
    tr('Absorbance A = log₁₀(I₀/I), and A = εcl: at a fixed wavelength and path length, A is proportional to concentration.', '吸光度 A = log₁₀(I₀/I)，而 A = εcl：波長和光徑長度固定時，A 與濃度成正比。'),
    tr('Choose the wavelength the solution absorbs most: the complementary colour (red light for a blue solution).', '選擇溶液吸收最強的波長：也就是互補色（藍色溶液用紅光）。'),
    tr('Zero the instrument with a blank, so that only the solute contributes to the readings.', '用空白溶液將儀器歸零，這樣讀數就只來自溶質。'),
    tr('A calibration line from standards turns an absorbance into a concentration: here 0.25 mol dm⁻³.', '由標準溶液做出的檢量線，可以把吸光度換算成濃度：本實驗為 0.25 mol dm⁻³。'),
    tr('Stay inside the range of the standards. Dilute anything that reads higher.', '測量要在標準溶液的範圍內。讀數超出範圍的溶液都要先稀釋。'),
  ],
  cover: 11,
});
