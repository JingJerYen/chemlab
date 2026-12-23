// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

/** Colour of the tris(phenanthroline)iron(II) complex at c mg L⁻¹ of iron, seen through a flask. */
const ferroin = (c) => (c <= 0 ? C.water : `rgba(244,${Math.round(140 - 12 * c)},50,${Math.min(0.92, 0.34 + 0.13 * c).toFixed(2)})`);
const FE3 = 'rgba(232,206,120,0.30)'; // very dilute iron(III): the faintest yellow

// Flask id, iron concentration after dilution to the mark (mg L⁻¹), level before any reagent is added.
const FLASKS = [
  { id: 'fb', c: 0, l0: 0 },
  { id: 'f1', c: 1, l0: 0.03 },
  { id: 'f2', c: 2, l0: 0.04 },
  { id: 'f3', c: 4, l0: 0.06 },
  { id: 'fu', c: 2.57, l0: 0.1 },
];

/** One effect per flask. */
const each = (fn, over = 1, delay = 0) => FLASKS.map((f) => ({ on: f.id, set: fn(f), over, delay }));

// The cuvette becomes a child of the spectrophotometer once it has been placed in it.
// These offsets bring it back to its place on the bench between readings.
const OUT_X = -95;
const OUT_Y = 60;
const LIFT = -46;

/** Lift the cuvette out of the cell holder, put it back on the bench and empty it. */
const takeOut = (t) => [
  { on: 'cuv', set: { dy: LIFT }, over: 0.25, delay: t },
  { on: 'cuv', set: { dx: OUT_X }, over: 0.35, delay: t + 0.25 },
  { on: 'cuv', set: { dy: OUT_Y }, over: 0.25, delay: t + 0.6 },
  { on: 'cuv', set: { level: 0 }, over: 0.3, delay: t + 0.85 },
  { on: 'cuv', set: { label: tr('Cuvette', '比色槽') }, over: 0.1, delay: t + 0.85 },
];

/** Put the filled cuvette into the cell holder, show the reading, then take it out again. */
const readAndReturn = (reading, t) => [
  { on: 'cuv', set: { label: '' }, over: 0.1, delay: t },
  { on: 'cuv', set: { dy: LIFT }, over: 0.25, delay: t },
  { on: 'cuv', set: { dx: 0 }, over: 0.35, delay: t + 0.25 },
  { on: 'cuv', set: { dy: 0 }, over: 0.25, delay: t + 0.6 },
  { on: 'spec', set: { reading }, over: 0.1, delay: t + 0.95 },
  /** @type {const} */ ({ sfx: 'beep', delay: t + 0.95 }),
  ...takeOut(t + 1.8),
];

const POINTS = /** @type {[number, number][]} */ ([[0, 0], [1, 0.201], [2, 0.396], [4, 0.797]]);

/** Fill the cuvette from a flask and read it. */
function measure(flask, name, zh, c, A, extra = {}) {
  return {
    title: tr(`Fill the cuvette with ${name} and read its absorbance`, `把${zh}裝入比色槽，讀取吸光度`),
    action: /** @type {const} */ ({ type: 'pour', from: flask, to: 'cuv' }),
    effects: [
      { on: flask, set: { stopper: 0 }, over: 0.1 },
      { on: flask, set: { level: 0.86 }, over: 0.5 },
      { on: 'cuv', set: { level: 0.8, color: ferroin(c) }, over: 0.4 },
      ...readAndReturn(A.toFixed(3), 0.5),
    ],
    settle: 3.6,
    record: [{ label: tr(`A, ${name}`, `A，${zh}`), value: A }],
    observe: tr(`Absorbance at 510 nm: ${A.toFixed(3)}.`, `510 nm 的吸光度：${A.toFixed(3)}。`),
    ...extra,
  };
}

export default defineExperiment({
  id: 'spectrophotometric-iron',
  title: tr('Spectrophotometric determination of iron', '分光光度法測定鐵'),
  subtitle: tr('Turn iron into an orange-red phenanthroline complex and measure it against a calibration line.', '把鐵轉變成橘紅色的啡啉錯合物，再利用檢量線求出濃度。'),
  level: 'uni',
  field: 'analytical',
  topics: ['spectroscopy'],
  minutes: 120,
  difficulty: 3,
  symbol: 'Fe',
  objective: tr('Determine the iron concentration of a water sample by converting the iron into tris(1,10-phenanthroline)iron(II), measuring the absorbance at 510 nm, and reading the concentration from a calibration line prepared with iron standards.', '把水樣中的鐵轉變成參(1,10-啡啉)鐵(II)，在 510 nm 測量吸光度，再從鐵標準溶液製作的檢量線讀出濃度，求出水樣的鐵濃度。'),
  theory: [
    tr('Iron(II) reacts with three molecules of 1,10-phenanthroline (phen), a bidentate nitrogen ligand, to give the intensely **orange-red** complex `[Fe(phen)3]^2+`. It absorbs strongly at 510 nm (molar absorptivity about 1.1 × 10⁴ L mol⁻¹ cm⁻¹), is stable for days, and its colour does not depend on pH between about 2 and 9.', '鐵(II) 與三個 1,10-啡啉（phen）分子反應，生成顏色很深的**橘紅色**錯合物 `[Fe(phen)3]^2+`；1,10-啡啉是以氮原子配位的雙牙配位基。這個錯合物在 510 nm 有很強的吸收（莫耳吸光係數約 1.1 × 10⁴ L mol⁻¹ cm⁻¹），可以穩定好幾天，而且在 pH 約 2 到 9 之間，顏色不受 pH 影響。'),
    tr('Only iron(II) gives the colour, and samples exposed to air contain iron(III). All the iron is therefore first **reduced** with hydroxylamine hydrochloride. An ethanoate buffer then brings the pH to about 4 to 5, where the complex forms quickly and completely and iron does not hydrolyse.', '只有鐵(II) 會呈現這個顏色，而接觸過空氣的樣品含有鐵(III)。因此要先用鹽酸羥胺把所有的鐵都**還原**。接著用乙酸緩衝溶液把 pH 調到約 4 到 5，在這個範圍內，錯合物生成得又快又完全，鐵也不會水解。'),
    tr('The **Beer-Lambert law**, A = εcl, says that absorbance is proportional to concentration for a fixed path length l. A series of standards treated in exactly the same way as the sample gives a straight calibration line, and the unknown is read from it. The unknown must lie inside the range of the standards.', '**比爾定律** A = εcl 指出：光徑 l 固定時，吸光度與濃度成正比。一系列標準溶液用與樣品完全相同的方式處理，可以得到一條直線的檢量線，再從線上讀出未知樣品的濃度。未知樣品必須落在標準溶液的濃度範圍之內。'),
    tr('A **reagent blank** contains everything except iron. Setting the instrument to zero absorbance with the blank in the beam cancels the absorbance of the reagents, the solvent and the cuvette, and any trace of iron in the reagents.', '**試劑空白**含有鐵以外的所有成分。把空白溶液放在光路中，將儀器的吸光度歸零，就能扣除試劑、溶劑和比色槽的吸收，以及試劑中微量的鐵。'),
  ],
  equations: [
    '4Fe^3+(aq) + 2NH2OH(aq) -> 4Fe^2+(aq) + N2O(g) + 4H^+(aq) + H2O(l)',
    'Fe^2+(aq) + 3phen(aq) -> [Fe(phen)3]^2+(aq)',
  ],
  safety: [
    tr('Hydroxylamine hydrochloride is harmful, a skin sensitiser and a suspected carcinogen. Wear gloves and avoid skin contact.', '鹽酸羥胺有害，會引起皮膚過敏，而且是疑似致癌物。要戴手套，避免接觸皮膚。'),
    tr('1,10-Phenanthroline is toxic if swallowed and very toxic to aquatic life. Collect all coloured solutions in the labelled waste container.', '1,10-啡啉吞食有毒，對水生生物毒性很強。所有有顏色的溶液都要倒進標示好的廢液桶。'),
    tr('The iron standard is made up in dilute acid and is an irritant. Wear goggles.', '鐵標準溶液以稀酸配製，具刺激性。要戴護目鏡。'),
    tr('Use a pipette filler for every transfer. Keep liquids away from the cell compartment of the spectrophotometer and wipe up drips at once.', '每次吸取溶液都要使用安全吸球。液體要遠離分光光度計的樣品室，滴出來的要馬上擦乾。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'sample', name: tr('Water sample', '水樣'), formula: 'Fe^3+', conc: tr('unknown', '濃度未知'), color: FE3, form: 'solution' },
    { id: 'hydrox', name: tr('Hydroxylamine hydrochloride', '鹽酸羥胺'), formula: 'NH2OH.HCl', conc: '10 %', color: C.water, form: 'solution', hazards: ['harmful', 'health', 'environment'] },
    { id: 'phen', name: tr('1,10-Phenanthroline', '1,10-啡啉'), formula: 'C12H8N2', conc: '0.1 %', color: C.water, form: 'solution', hazards: ['toxic', 'environment'] },
    { id: 'buffer', name: tr('Sodium ethanoate', '乙酸鈉'), formula: 'CH3COONa', conc: '10 %', color: C.water, form: 'solution' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'fb', kind: 'volumetric', x: 110, scale: 0.62, label: tr('Blank', '空白') },
    { id: 'f1', kind: 'volumetric', x: 186, scale: 0.62, label: '1.00 mg/L', props: { labelRow: 1 }, state: { level: 0.03, color: C.water } },
    { id: 'f2', kind: 'volumetric', x: 262, scale: 0.62, label: '2.00 mg/L', state: { level: 0.04, color: C.water } },
    { id: 'f3', kind: 'volumetric', x: 338, scale: 0.62, label: '4.00 mg/L', props: { labelRow: 1 }, state: { level: 0.06, color: C.water } },
    { id: 'fu', kind: 'volumetric', x: 414, scale: 0.62, label: tr('Unknown', '未知樣品') },
    { id: 'spec', kind: 'spec', x: 650, label: tr('Spectrophotometer', '分光光度計'), props: { wavelength: 510 }, state: { reading: '-.---', unit: 'A' } },
    { id: 'cuv', kind: 'cuvette', x: 505, state: { label: tr('Cuvette', '比色槽') } },
  ],
  micro: {
    caption: tr('Iron in an aerated water sample is mostly `Fe^3+`, which does not give the coloured complex.', '接觸過空氣的水樣中，鐵大部分是 `Fe^3+`，它不會生成有顏色的錯合物。'),
    species: {
      fe3: { label: 'Fe^3+', color: '#a9781c', r: 12 },
      red: { label: 'NH2OH', color: '#4f6f9a', r: 16 },
      fe2: { label: 'Fe^2+', color: '#4f8f62', r: 12 },
      phen: { label: tr('phen', 'phen'), color: '#66788a', r: 13 },
      c2: { label: tr('Fe(phen)2', 'Fe(phen)2'), color: '#b8743a', r: 22 },
      cplx: { label: tr('Fe(phen)3', 'Fe(phen)3'), color: '#d2501e', r: 24 },
    },
    init: {},
    rules: [
      { a: 'fe3', b: 'red', out: ['fe2'] },
      { a: 'fe2', b: 'phen', also: 'phen', out: ['c2'] },
      { a: 'c2', b: 'phen', out: ['cplx'] },
    ],
  },
  steps: [
    {
      title: tr('Pipette 10.00 mL of the water sample into the flask marked Unknown', '用吸量管取 10.00 mL 水樣放入標示「未知樣品」的容量瓶'),
      detail: tr('Three 100 mL volumetric flasks already hold 1.00, 2.00 and 4.00 mL of a 100 mg L⁻¹ iron standard, which will give 1.00, 2.00 and 4.00 mg L⁻¹ after dilution. The flask marked Blank gets the reagents only.', '三個 100 mL 容量瓶已經分別裝有 1.00、2.00 和 4.00 mL 的 100 mg L⁻¹ 鐵標準溶液，稀釋後濃度會是 1.00、2.00 和 4.00 mg L⁻¹。標示「空白」的容量瓶只加試劑。'),
      action: { type: 'add', reagent: 'sample', to: 'fu', amount: '10.00 mL', mode: 'pipette' },
      effects: [{ on: 'fu', set: { level: 0.1, color: FE3 }, over: 1.2 }],
      observe: tr('The sample looks almost colourless: iron at this level cannot be seen or measured directly.', '水樣看起來幾乎無色：這麼低濃度的鐵，無法直接看出來，也無法直接測量。'),
      microAdd: { fe3: 4 },
    },
    {
      title: tr('Add 2 mL of hydroxylamine hydrochloride to every flask', '每個容量瓶都加入 2 mL 鹽酸羥胺'),
      detail: tr('Treat all five flasks alike. Drag the reagent to the Unknown flask; the bench shows the same addition to the others.', '五個容量瓶的處理方式要完全相同。把試劑拖到「未知樣品」容量瓶上；實驗桌上的其他容量瓶也會同時加入。'),
      hints: [tr('The complexing agent only gives its colour with one oxidation state of iron.', '這個錯合劑只會與某一種氧化數的鐵呈色。')],
      action: { type: 'add', reagent: 'hydrox', to: 'fu', amount: tr('2 mL each', '各 2 mL') },
      effects: [
        ...each((f) => ({ level: f.l0 + 0.02, stir: 0.5 }), 0.8),
        { on: 'fu', set: { color: C.water }, over: 1.2 },
        ...each(() => ({ stir: 0 }), 0.6, 1),
      ],
      observe: tr('The last trace of yellow in the unknown disappears. Every flask is colourless.', '未知樣品中最後一絲黃色消失了。每個容量瓶都是無色的。'),
      equation: '4Fe^3+(aq) + 2NH2OH(aq) -> 4Fe^2+(aq) + N2O(g) + 4H^+(aq) + H2O(l)',
      microAdd: { red: 5 },
      wrong: [{ if: 'add:phen>fu', say: tr('Reduce the iron first. Phenanthroline added to iron(III) gives only a weak, slowly changing colour.', '要先把鐵還原。啡啉加到鐵(III) 中，只會出現很淡而且慢慢變化的顏色。') }],
    },
    {
      title: tr('Explain the reduction step', '說明還原步驟的作用'),
      action: {
        type: 'choose',
        prompt: tr('Why is hydroxylamine added before the phenanthroline?', '為什麼要先加羥胺，再加啡啉？'),
        options: [
          tr('To remove dissolved oxygen, which absorbs at 510 nm', '除去溶氧，因為溶氧在 510 nm 有吸收'),
          tr('To buffer the solution', '作為溶液的緩衝劑'),
          tr('To reduce `Fe^3+` to `Fe^2+`, because only iron(II) forms the orange-red complex', '把 `Fe^3+` 還原成 `Fe^2+`，因為只有鐵(II) 會生成橘紅色錯合物'),
          tr('To oxidise `Fe^2+` to `Fe^3+`, which reacts faster', '把 `Fe^2+` 氧化成 `Fe^3+`，因為後者反應較快'),
        ],
        answer: 2,
        feedback: [
          tr('Oxygen does not absorb visible light. It matters only because it oxidises iron(II).', '氧氣不吸收可見光。它的影響只在於會把鐵(II) 氧化。'),
          tr('The buffer is sodium ethanoate, added later.', '緩衝劑是後面才加的乙酸鈉。'),
          null,
          tr('Hydroxylamine is a reducing agent, and it is iron(II) that is wanted.', '羥胺是還原劑，而且這裡需要的是鐵(II)。'),
        ],
      },
      explain: tr('The method measures **total** iron: whatever its original oxidation state, all of it ends up as `Fe^2+`. An excess of hydroxylamine also stops air from re-oxidising it.', '這個方法測的是**總**鐵量：不論原本的氧化數是多少，最後全部都變成 `Fe^2+`。過量的羥胺還能防止它再被空氣氧化。'),
    },
    {
      title: tr('Add 10 mL of 1,10-phenanthroline solution to every flask', '每個容量瓶都加入 10 mL 1,10-啡啉溶液'),
      detail: tr('The ligand must be in large excess, so that every iron ion picks up three molecules.', '配位基必須大幅過量，每個鐵離子才能接上三個分子。'),
      action: { type: 'add', reagent: 'phen', to: 'fu', amount: tr('10 mL each', '各 10 mL') },
      effects: [
        ...each((f) => ({ level: f.l0 + 0.1, color: f.c ? `rgba(244,150,60,${(0.3 + 0.08 * f.c).toFixed(2)})` : C.water }), 1.4),
      ],
      observe: tr('An orange colour starts to develop in every flask except the blank.', '除了空白以外，每個容量瓶都開始出現橘色。'),
      equation: 'Fe^2+(aq) + 3phen(aq) -> [Fe(phen)3]^2+(aq)',
      explain: tr('The solutions are still quite acidic, so the ligand is partly protonated and the complex forms slowly.', '溶液的酸性仍然很強，配位基有一部分被質子化，錯合物生成得很慢。'),
      microAdd: { phen: 14 },
    },
    {
      title: tr('Add 8 mL of sodium ethanoate solution to every flask', '每個容量瓶都加入 8 mL 乙酸鈉溶液'),
      hints: [tr('The ligand is a base. In strong acid it is protonated and cannot bind the metal.', '配位基是鹼。在強酸中它會被質子化，無法與金屬結合。')],
      action: { type: 'add', reagent: 'buffer', to: 'fu', amount: tr('8 mL each', '各 8 mL') },
      effects: [
        ...each((f) => ({ level: f.l0 + 0.17, color: f.c ? `rgba(240,${Math.round(112 - 8 * f.c)},44,${Math.min(0.94, 0.6 + 0.09 * f.c).toFixed(2)})` : C.water }), 1.2),
      ],
      observe: tr('The colour deepens at once to a strong orange-red. The blank stays colourless.', '顏色立刻加深，變成很濃的橘紅色。空白仍然無色。'),
      explain: tr('Ethanoate takes up the excess acid and holds the pH near 4.5, where phenanthroline is free to coordinate.', '乙酸根吸收了過量的酸，把 pH 維持在 4.5 附近，啡啉就能自由地配位。'),
    },
    {
      title: tr('Make every flask up to the mark with deionised water and mix', '每個容量瓶都用去離子水稀釋到標線，並混合均勻'),
      detail: tr('Bring the bottom of the meniscus onto the line with a dropper, at eye level. Stopper each flask and invert it ten times.', '眼睛平視標線，用滴管把彎月面的底部調到標線上。每個容量瓶都塞上瓶塞，上下倒轉 10 次。'),
      action: { type: 'add', reagent: 'water', to: 'fu', amount: tr('to 100.0 mL', '加至 100.0 mL') },
      effects: [
        ...each((f) => ({ level: 0.92, color: ferroin(f.c * 0.75) }), 1.4),
        ...each(() => ({ stopper: 1 }), 0.2, 1.5),
      ],
      observe: tr('Diluted to 100.0 mL, the flasks show a graded series of orange shades. The unknown lies between the 2.00 and 4.00 mg L⁻¹ standards.', '稀釋到 100.0 mL 後，各容量瓶呈現由淺到深的一系列橘色。未知樣品的顏色介於 2.00 和 4.00 mg L⁻¹ 的標準溶液之間。'),
      explain: tr('The sample has been diluted from 10.00 mL to 100.0 mL: a dilution factor of 10 that must be undone in the calculation.', '樣品由 10.00 mL 稀釋到 100.0 mL：稀釋倍數是 10，計算時必須換算回來。'),
    },
    {
      title: tr('Leave the solutions for 10 minutes', '把溶液靜置 10 分鐘'),
      detail: tr('Absorbance readings are only comparable if the colour has developed fully in every flask.', '每個容量瓶都完全呈色之後，吸光度的讀數才能互相比較。'),
      action: { type: 'wait', label: tr('Wait 10 minutes', '等待 10 分鐘') },
      effects: [...each((f) => ({ color: ferroin(f.c) }), 1.8)],
      observe: tr('The colours deepen slightly and then stop changing.', '顏色稍微加深，之後就不再變化。'),
    },
    {
      title: tr('Fill the cuvette with the reagent blank', '把試劑空白裝入比色槽'),
      detail: tr('Hold the cuvette by its frosted sides. Rinse it twice with the solution, fill it about three quarters full, check for air bubbles and wipe the clear faces with lens tissue.', '拿比色槽時要捏住磨砂面。先用待測溶液潤洗兩次，再裝到大約四分之三滿，檢查有沒有氣泡，並用拭鏡紙把透光面擦乾淨。'),
      hints: [tr('The first solution into the beam is the one that contains everything except the analyte.', '第一個放進光路的溶液，是含有待測物以外所有成分的那一個。')],
      action: { type: 'pour', from: 'fb', to: 'cuv' },
      effects: [
        { on: 'fb', set: { stopper: 0 }, over: 0.1 },
        { on: 'fb', set: { level: 0.86 }, over: 0.5 },
        { on: 'cuv', set: { level: 0.8, color: C.water }, over: 0.5 },
      ],
      observe: tr('The cuvette holds colourless blank solution.', '比色槽裡裝著無色的空白溶液。'),
    },
    {
      title: tr('Place the cuvette in the spectrophotometer', '把比色槽放進分光光度計'),
      detail: tr('The clear faces must be in the light path. Always put the cuvette in the same way round, then close the lid.', '透光面必須對準光路。每次都以相同的方向放入比色槽，然後蓋上蓋子。'),
      action: { type: 'place', item: 'cuv', at: 'spec', how: 'in' },
      effects: [{ on: 'cuv', set: { label: '' }, over: 0.1 }, { on: 'spec', set: { reading: '0.012' }, over: 0.1, delay: 0.3 }],
      observe: tr('With the blank in the beam the display shows a small absorbance, 0.012.', '空白溶液在光路中時，顯示幕上有一個很小的吸光度：0.012。'),
    },
    {
      title: tr('Set zero absorbance on the blank', '用空白溶液把吸光度歸零'),
      detail: tr('Click the spectrophotometer to press **ZERO**. Then take the cuvette out and empty it.', '點一下分光光度計，按下 **ZERO**（歸零）鍵。然後取出比色槽並倒空。'),
      action: { type: 'tap', item: 'spec' },
      effects: [
        /** @type {const} */ ({ sfx: 'beep' }),
        { on: 'spec', set: { reading: '0.000' }, over: 0.1, delay: 0.2 },
        ...takeOut(1.2),
      ],
      settle: 2.5,
      observe: tr('The display reads 0.000.', '顯示幕的讀數是 0.000。'),
      explain: tr('Everything the blank absorbs (reagents, water, glass) is now subtracted from every later reading.', '空白溶液吸收的部分（試劑、水、玻璃），從此會自動從之後的每個讀數中扣除。'),
      record: [{ label: tr('A, blank', 'A，空白'), value: 0 }],
    },
    measure('f1', 'the 1.00 mg/L standard', '標準溶液（1.00 mg/L）', 1, 0.201, {
      detail: tr('Drag the flask onto the cuvette. Rinse, fill and wipe the cuvette as before; the bench then shows it going into the instrument. Work from the most dilute solution to the most concentrated.', '把容量瓶拖到比色槽上。和前面一樣潤洗、裝填並擦拭比色槽；接著實驗桌上會顯示它被放進儀器。要從最稀的溶液做到最濃的溶液。'),
    }),
    measure('f2', 'the 2.00 mg/L standard', '標準溶液（2.00 mg/L）', 2, 0.396),
    measure('f3', 'the 4.00 mg/L standard', '標準溶液（4.00 mg/L）', 4, 0.797, {
      graph: {
        title: tr('Calibration line at 510 nm', '510 nm 的檢量線'),
        xLabel: tr('Iron concentration / mg L⁻¹', '鐵濃度 / mg L⁻¹'),
        yLabel: tr('Absorbance', '吸光度'),
        xRange: [0, 5],
        yRange: [0, 1],
        series: [{ name: tr('standards', '標準溶液'), points: POINTS, mode: 'points', fit: true }],
      },
      explain: tr('The four points (blank included) lie on a straight line through the origin: the Beer-Lambert law holds over this range.', '四個點（包含空白）落在一條通過原點的直線上：在這個範圍內符合比爾定律。'),
    }),
    measure('fu', 'the unknown', '未知樣品', 2.57, 0.512, {
      graph: {
        title: tr('Calibration line at 510 nm', '510 nm 的檢量線'),
        xLabel: tr('Iron concentration / mg L⁻¹', '鐵濃度 / mg L⁻¹'),
        yLabel: tr('Absorbance', '吸光度'),
        xRange: [0, 5],
        yRange: [0, 1],
        series: [
          { name: tr('standards', '標準溶液'), points: POINTS, mode: 'points', fit: true },
          { name: tr('unknown', '未知樣品'), points: [[0, 0.512], [5, 0.512]], mode: 'line' },
        ],
      },
      explain: tr('The reading lies between those of the 2.00 and 4.00 mg L⁻¹ standards, inside the calibrated range.', '這個讀數介於 2.00 和 4.00 mg L⁻¹ 標準溶液的讀數之間，落在檢量線的範圍之內。'),
    }),
    {
      title: tr('Read the concentration from the calibration line', '從檢量線讀出濃度'),
      detail: tr('Open the **Graph** tab. The least-squares line through the standards is A = 0.199 × c, with c in mg L⁻¹.', '打開**圖表**分頁。由各標準溶液的數據以最小平方法求得的最適直線是 A = 0.199 × c，c 的單位是 mg L⁻¹。'),
      action: {
        type: 'input',
        prompt: tr('The calibration line is A = 0.199 × c. What is the iron concentration in the solution you measured for the unknown?', '檢量線是 A = 0.199 × c。你所測量的未知樣品溶液中，鐵的濃度是多少？'),
        answer: (d) => d['A, the unknown'] / 0.199,
        tolerance: 0.02,
        unit: 'mg L^-1',
        solution: tr('c = A ÷ slope = 0.512 ÷ 0.199 = 2.57 mg L⁻¹. This is the concentration in the 100 mL flask, not in the original sample.', 'c = A ÷ 斜率 = 0.512 ÷ 0.199 = 2.57 mg L⁻¹。這是 100 mL 容量瓶中的濃度，不是原始水樣的濃度。'),
      },
      record: [{ label: tr('Slope of calibration line', '檢量線的斜率'), value: 0.199, unit: 'L mg^-1' }],
    },
    {
      title: tr('Correct for the dilution', '修正稀釋的影響'),
      hints: [tr('10.00 mL of sample was made up to 100.0 mL.', '10.00 mL 的水樣被稀釋成 100.0 mL。')],
      action: {
        type: 'input',
        prompt: tr('What is the iron concentration in the original water sample?', '原始水樣中鐵的濃度是多少？'),
        answer: (d) => (d['A, the unknown'] / 0.199) * 10,
        tolerance: 0.02,
        unit: 'mg L^-1',
        solution: tr('Dilution factor = 100.0 ÷ 10.00 = 10. Original concentration = 2.57 × 10 = 25.7 mg L⁻¹.', '稀釋倍數 = 100.0 ÷ 10.00 = 10。原始濃度 = 2.57 × 10 = 25.7 mg L⁻¹。'),
      },
    },
    {
      title: tr('Calculate the molar absorptivity', '計算莫耳吸光係數'),
      action: {
        type: 'input',
        prompt: tr('The slope is 0.199 L mg⁻¹ in a 1.00 cm cuvette, and M(Fe) = 55.85 g mol⁻¹. What is the molar absorptivity ε of the complex, in L mol⁻¹ cm⁻¹?', '使用 1.00 cm 的比色槽時，斜率是 0.199 L mg⁻¹，而 M(Fe) = 55.85 g mol⁻¹。這個錯合物的莫耳吸光係數 ε 是多少 L mol⁻¹ cm⁻¹？'),
        answer: 0.199 * 55850,
        tolerance: 0.02,
        unit: 'L mol^-1 cm^-1',
        solution: tr('A = εcl, so ε = slope ÷ l, with the slope converted to molar units: 0.199 L mg⁻¹ × 55 850 mg mol⁻¹ ÷ 1.00 cm = 1.11 × 10⁴ L mol⁻¹ cm⁻¹, in agreement with the accepted value.', 'A = εcl，所以 ε = 斜率 ÷ l，並把斜率換算成以莫耳計的單位：0.199 L mg⁻¹ × 55 850 mg mol⁻¹ ÷ 1.00 cm = 1.11 × 10⁴ L mol⁻¹ cm⁻¹，與公認值相符。'),
      },
    },
    {
      title: tr('Deal with a reading outside the range', '處理超出範圍的讀數'),
      action: {
        type: 'choose',
        prompt: tr('A second sample, treated in the same way, gives A = 1.92. What should you do?', '第二個樣品用相同的方式處理後，測得 A = 1.92。你應該怎麼做？'),
        options: [
          tr('Take a smaller volume of sample (or dilute it), develop the colour again and measure a solution that falls within the standards', '取較少體積的樣品（或先稀釋），重新呈色，再測量一個落在標準溶液範圍內的溶液'),
          tr('Extend the calibration line with a ruler and read off the concentration', '用尺把檢量線延長，再讀出濃度'),
          tr('Report c = 1.92 ÷ 0.199 = 9.6 mg L⁻¹', '直接報告 c = 1.92 ÷ 0.199 = 9.6 mg L⁻¹'),
          tr('Zero the instrument on this sample and measure the standards against it', '用這個樣品把儀器歸零，再以它為基準測量標準溶液'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The line has only been tested up to 4 mg L⁻¹. Beyond that there is no evidence that it stays straight.', '這條直線只驗證到 4 mg L⁻¹。超過這個濃度，沒有證據顯示它仍然是直線。'),
          tr('That is the same extrapolation done by arithmetic. At A near 2 only 1 % of the light reaches the detector, and stray light makes readings low.', '這只是用算術做同樣的外插。A 接近 2 時，只有 1 % 的光到達偵測器，雜散光會使讀數偏低。'),
          tr('The blank must contain no analyte, or every reading would be wrong.', '空白溶液不能含有待測物，否則每個讀數都會出錯。'),
        ],
      },
      explain: tr('Calibration lines are used for interpolation only. Readings between about 0.1 and 1.0 are the most precise, so the sample is diluted until it falls within the standards.', '檢量線只能用來內插。吸光度在 0.1 到 1.0 左右時最精確，所以要把樣品稀釋到落在標準溶液的範圍之內。'),
    },
  ],
  wrong: [
    { if: 'drag:*>spec', say: tr('Only the filled, wiped cuvette goes into the cell holder. Never pour liquid over the instrument.', '只有裝好溶液、擦乾淨的比色槽才能放進比色槽座。絕對不要把液體倒在儀器上。') },
    { if: 'add:*>cuv', say: tr('Fill the cuvette from the volumetric flask whose solution you want to measure.', '要測量哪個容量瓶的溶液，就從那個容量瓶把溶液裝入比色槽。') },
    { if: 'add:*>spec', say: tr('Nothing is poured into the instrument itself.', '儀器本身不能倒入任何東西。') },
    { if: 'drag:fu>cuv', say: tr('Measure the standards first, from the most dilute to the most concentrated, and the unknown last.', '先測量標準溶液，由最稀的測到最濃的，最後才測未知樣品。') },
    { if: 'tap:spec', say: tr('The zero has been set on the blank. Pressing ZERO again with a coloured solution in the beam would spoil the calibration.', '已經用空白溶液歸零了。光路中放著有顏色的溶液時再按 ZERO，會破壞校正。') },
  ],
  summary: [
    tr('Reduce all iron to `Fe^2+` with hydroxylamine, then complex it with excess phenanthroline in an ethanoate buffer.', '先用羥胺把所有的鐵還原成 `Fe^2+`，再於乙酸緩衝溶液中用過量的啡啉使它形成錯合物。'),
    tr('Zero the spectrophotometer on a reagent blank and measure at the absorption maximum, 510 nm.', '用試劑空白把分光光度計歸零，並在最大吸收波長 510 nm 測量。'),
    tr('Standards treated like the sample give a straight line, A = εcl. Read the unknown from the line by interpolation.', '與樣品以相同方式處理的標準溶液會得到一條直線，A = εcl。用內插法從線上讀出未知樣品的濃度。'),
    tr('Multiply by the dilution factor to get back to the original sample.', '乘以稀釋倍數，換算回原始樣品的濃度。'),
    tr('Dilute any sample whose absorbance falls outside the range of the standards.', '吸光度超出標準溶液範圍的樣品，都要先稀釋。'),
  ],
  cover: 12,
});
