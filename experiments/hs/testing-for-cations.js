// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const CU_SOLN = 'rgba(70,150,230,0.62)';
const FE3_SOLN = 'rgba(226,170,52,0.74)';
const CU_PALER = 'rgba(140,190,236,0.36)';
const FE2_PALER = 'rgba(192,222,186,0.30)';
const FE3_PALER = 'rgba(232,204,124,0.38)';
const WHITE_PPT = '#f2f2ee';
const FE_OH2_AIR = '#7a6a3e';

const OH = { label: 'OH^-', color: '#5aa9ff', r: 10 };
const NA = { label: 'Na^+', color: '#b9a6e8', r: 9 };

/**
 * Particle view for a 2+ ion meeting hydroxide ions.
 * @returns {import('../../src/types').MicroDef}
 */
function twoPlus(ion, ionColor, ppt, pptColor, caption) {
  return {
    caption,
    species: {
      m: { label: ion, color: ionColor, r: 11 },
      oh: OH,
      na: NA,
      p: { label: ppt, color: pptColor, r: 15 },
    },
    init: { m: 6, oh: 12, na: 12 },
    rules: [{ a: 'm', b: 'oh', also: 'oh', out: ['p'] }],
    sink: ['p'],
  };
}

/**
 * Particle view for a 3+ ion: hydroxide ions are picked up one, then two more.
 * @returns {import('../../src/types').MicroDef}
 */
function threePlus(ion, half, ionColor, ppt, pptColor, caption) {
  return {
    caption,
    species: {
      m: { label: ion, color: ionColor, r: 11 },
      mh: { label: half, color: ionColor, r: 13 },
      oh: OH,
      na: NA,
      p: { label: ppt, color: pptColor, r: 15 },
    },
    init: { m: 5, oh: 15, na: 15 },
    rules: [
      { a: 'm', b: 'oh', out: ['mh'] },
      { a: 'mh', b: 'oh', also: 'oh', out: ['p'] },
    ],
    sink: ['p'],
  };
}

/** A few drops of sodium hydroxide: cloudiness first, then the precipitate settles. */
function drops(tube, pptColor, amount = 0.9, cloud = 0.6) {
  return [
    { on: tube, set: { level: 0.56, turbidity: 0.95, turbidityColor: pptColor }, over: 0.8 },
    { on: tube, set: { turbidity: cloud, ppt: amount, pptColor }, over: 2.2, delay: 1 },
  ];
}

export default defineExperiment({
  id: 'testing-for-cations',
  title: tr('Testing for metal ions with sodium hydroxide', '用氫氧化鈉檢驗金屬離子'),
  subtitle: tr('Identify five metal ions from the colour of their hydroxide precipitates, then name an unknown.', '根據氫氧化物沉澱的顏色辨認五種金屬離子，再判斷未知溶液的成分。'),
  level: 'hs',
  field: 'analytical',
  topics: ['qualitative-analysis', 'precipitation'],
  minutes: 35,
  difficulty: 2,
  symbol: 'OH',
  objective: tr('Add sodium hydroxide solution, first dropwise and then in excess, to solutions containing `Cu^2+`, `Fe^2+`, `Fe^3+`, `Al^3+` and `Ca^2+` ions, record the precipitates, and use the results to identify the metal ion in an unknown solution.', '在含有 `Cu^2+`、`Fe^2+`、`Fe^3+`、`Al^3+`、`Ca^2+` 的溶液中，先逐滴加入、再過量加入氫氧化鈉溶液，記錄產生的沉澱，並利用這些結果辨認未知溶液中的金屬離子。'),
  theory: [
    tr('Most metal hydroxides are insoluble in water. When sodium hydroxide solution is added to a solution of a metal salt, the metal ions and hydroxide ions join to form a solid **precipitate**, for example `Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)`.', '大多數金屬氫氧化物難溶於水。把氫氧化鈉溶液加入金屬鹽的溶液時，金屬離子與氫氧根離子會結合成固體**沉澱**，例如 `Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)`。'),
    tr('Transition-metal hydroxides are coloured, so the colour of the precipitate identifies the ion: blue for copper(II), green for iron(II), rust-brown for iron(III).', '過渡金屬的氫氧化物有顏色，所以由沉澱的顏色就能辨認離子：銅離子為藍色，亞鐵離子（二價鐵）為綠色，鐵離子（三價鐵）為紅褐色。'),
    tr('Aluminium and calcium both give white precipitates. They are told apart by adding **excess** sodium hydroxide: aluminium hydroxide is amphoteric and dissolves again to give a colourless solution, but calcium hydroxide does not.', '鋁離子和鈣離子都產生白色沉澱。要區分兩者，可加入**過量**的氫氧化鈉：氫氧化鋁是兩性氫氧化物，會再溶解成無色溶液，氫氧化鈣則不會。'),
  ],
  equations: [
    'Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)',
    'Fe^2+(aq) + 2OH^-(aq) -> Fe(OH)2(s)',
    'Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)',
    'Al^3+(aq) + 3OH^-(aq) -> Al(OH)3(s)',
    'Al(OH)3(s) + OH^-(aq) -> [Al(OH)4]^-(aq)',
    'Ca^2+(aq) + 2OH^-(aq) -> Ca(OH)2(s)',
  ],
  safety: [
    tr('Sodium hydroxide solution is an irritant and is especially dangerous to eyes: wear eye protection all the time, even when you are only watching.', '氫氧化鈉溶液具刺激性，對眼睛特別危險：全程都要戴護目鏡，即使只是在旁邊觀看也一樣。'),
    tr('Copper and iron salt solutions are harmful if swallowed and irritate skin. Rinse splashes off with water.', '銅鹽和鐵鹽的溶液誤食有害，並會刺激皮膚。被濺到時要用水沖洗。'),
    tr('Add the alkali a drop at a time and do not fill a test tube more than three-quarters full.', '鹼液要一滴一滴地加，試管內的液體不可超過四分之三滿。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.4 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'nh3', name: tr('Ammonia solution', '氨水'), formula: 'NH3', conc: '0.4 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 500, props: { slots: 6 } },
    { id: 'tCu', kind: 'testTube', on: 'rack', label: tr('copper(II) tube', '銅離子試管'), state: { label: 'Cu²⁺', level: 0.5, color: CU_SOLN } },
    { id: 'tFe2', kind: 'testTube', on: 'rack', label: tr('iron(II) tube', '亞鐵離子試管'), state: { label: 'Fe²⁺', level: 0.5, color: C.fe2 } },
    { id: 'tFe3', kind: 'testTube', on: 'rack', label: tr('iron(III) tube', '鐵離子試管'), state: { label: 'Fe³⁺', level: 0.5, color: FE3_SOLN } },
    { id: 'tAl', kind: 'testTube', on: 'rack', label: tr('aluminium tube', '鋁離子試管'), state: { label: 'Al³⁺', level: 0.5, color: C.water } },
    { id: 'tCa', kind: 'testTube', on: 'rack', label: tr('calcium tube', '鈣離子試管'), state: { label: 'Ca²⁺', level: 0.5, color: C.water } },
    { id: 'tX', kind: 'testTube', on: 'rack', label: tr('tube of unknown X', '未知液 X 試管'), state: { label: 'X', level: 0.5, color: C.water } },
  ],
  micro: {
    caption: tr('Copper(II) sulfate solution: `Cu^2+` ions with `SO4^2-` spectator ions.', '硫酸銅溶液：`Cu^2+` 與旁觀離子 `SO4^2-`。'),
    species: {
      m: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
      so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
      oh: OH,
      na: NA,
      p: { label: 'Cu(OH)2', color: C.cuOH2, r: 15 },
    },
    init: { m: 6, so4: 6 },
    rules: [{ a: 'm', b: 'oh', also: 'oh', out: ['p'] }],
    sink: ['p'],
  },
  steps: [
    {
      title: tr('Add a few drops of sodium hydroxide to the copper(II) tube', '在銅離子試管中滴入數滴氫氧化鈉'),
      detail: tr('Add the alkali **dropwise** and watch where the drops land. Too much at once can hide a precipitate that dissolves in excess.', '鹼液要**逐滴**加入，並注意液滴落下的地方。一次加太多，可能會看不到那些遇過量鹼就溶解的沉澱。'),
      action: { type: 'add', reagent: 'naoh', to: 'tCu', amount: tr('a few drops', '數滴') },
      effects: [...drops('tCu', C.cuOH2), { on: 'tCu', set: { color: CU_PALER }, over: 2, delay: 0.6 }],
      observe: tr('A **pale blue** jelly-like precipitate forms where the drops land and slowly sinks. The solution around it becomes paler.', '液滴落下處產生**淡藍色**的膠狀沉澱，並慢慢下沉。周圍溶液的顏色變淡。'),
      equation: 'Cu^2+(aq) + 2OH^-(aq) -> Cu(OH)2(s)',
      explain: tr('Copper(II) hydroxide is insoluble, so `Cu^2+` ions leave the solution as the solid forms. Each `Cu^2+` ion needs two `OH^-` ions; `Na^+` and `SO4^2-` stay in solution as spectators.', '氫氧化銅難溶於水，所以固體形成時 `Cu^2+` 就離開了溶液。每個 `Cu^2+` 需要兩個 `OH^-`；`Na^+` 和 `SO4^2-` 則留在溶液中，是旁觀離子。'),
      microAdd: { oh: 12, na: 12 },
    },
    {
      title: tr('Add a few drops of sodium hydroxide to the iron(II) tube', '在亞鐵離子試管中滴入數滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'tFe2', amount: tr('a few drops', '數滴') },
      effects: [...drops('tFe2', C.feOH2), { on: 'tFe2', set: { color: FE2_PALER }, over: 2, delay: 0.6 }],
      observe: tr('A **green** precipitate forms.', '產生**綠色**沉澱。'),
      equation: 'Fe^2+(aq) + 2OH^-(aq) -> Fe(OH)2(s)',
      explain: tr('Iron(II) hydroxide is often described as dirty green.', '氫氧化亞鐵的顏色常被形容為暗綠色。'),
      micro: twoPlus('Fe^2+', '#8fcf8a', 'Fe(OH)2', C.feOH2, tr('Each `Fe^2+` ion joins two `OH^-` ions to make solid iron(II) hydroxide.', '每個 `Fe^2+` 與兩個 `OH^-` 結合，形成固體氫氧化亞鐵。')),
    },
    {
      title: tr('Predict the result for iron(III)', '預測鐵離子（Fe³⁺）的結果'),
      action: {
        type: 'choose',
        prompt: tr('The third tube contains `Fe^3+` ions. Think of the colour of rust, which is a hydrated iron(III) compound. What precipitate do you expect?', '第三支試管含有 `Fe^3+`。想想鐵鏽的顏色，鐵鏽就是一種含水的三價鐵化合物。你預期會產生什麼沉澱？'),
        options: [tr('Green, the same as iron(II)', '綠色，和亞鐵離子一樣'), tr('White', '白色'), tr('Rust-brown', '紅褐色'), tr('Pale blue', '淡藍色')],
        answer: 2,
        feedback: [
          tr('The two iron ions give different colours. That is how this test tells them apart.', '兩種鐵的離子會產生不同的顏色，這個檢驗就是靠這一點來區分它們。'),
          tr('White precipitates come from ions with no colour of their own, such as aluminium and calcium.', '白色沉澱來自本身沒有顏色的離子，例如鋁離子和鈣離子。'),
          null,
          tr('Pale blue was the copper(II) result.', '淡藍色是銅離子的結果。'),
        ],
      },
      explain: tr('Iron(III) hydroxide is rust-brown (also called red-brown or foxy brown).', '氫氧化鐵是紅褐色的（也有人說是紅棕色或鐵鏽色）。'),
    },
    {
      title: tr('Add a few drops of sodium hydroxide to the iron(III) tube', '在鐵離子試管中滴入數滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'tFe3', amount: tr('a few drops', '數滴') },
      effects: [...drops('tFe3', C.feOH3), { on: 'tFe3', set: { color: FE3_PALER }, over: 2, delay: 0.6 }],
      observe: tr('A **rust-brown** precipitate forms.', '產生**紅褐色**沉澱。'),
      equation: 'Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)',
      explain: tr('An `Fe^3+` ion carries three positive charges, so it needs three `OH^-` ions.', '`Fe^3+` 帶三個正電荷，所以需要三個 `OH^-`。'),
      micro: threePlus('Fe^3+', 'FeOH^2+', '#e0a030', 'Fe(OH)3', C.feOH3, tr('An `Fe^3+` ion collects three `OH^-` ions, one after another, and ends up as solid iron(III) hydroxide.', '一個 `Fe^3+` 陸續結合三個 `OH^-`，最後成為固體氫氧化鐵。')),
    },
    {
      title: tr('Add a few drops of sodium hydroxide to the aluminium tube', '在鋁離子試管中滴入數滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'tAl', amount: tr('a few drops', '數滴') },
      effects: drops('tAl', WHITE_PPT, 0.8, 0.55),
      observe: tr('A **white** precipitate forms.', '產生**白色**沉澱。'),
      equation: 'Al^3+(aq) + 3OH^-(aq) -> Al(OH)3(s)',
      micro: threePlus('Al^3+', 'AlOH^2+', '#cfd8e2', 'Al(OH)3', WHITE_PPT, tr('An `Al^3+` ion collects three `OH^-` ions to make solid aluminium hydroxide.', '一個 `Al^3+` 結合三個 `OH^-`，形成固體氫氧化鋁。')),
    },
    {
      title: tr('Add a few drops of sodium hydroxide to the calcium tube', '在鈣離子試管中滴入數滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'tCa', amount: tr('a few drops', '數滴') },
      effects: drops('tCa', WHITE_PPT, 0.6, 0.45),
      observe: tr('A **white** precipitate forms. It looks just like the one in the aluminium tube.', '產生**白色**沉澱，看起來和鋁離子試管中的一模一樣。'),
      equation: 'Ca^2+(aq) + 2OH^-(aq) -> Ca(OH)2(s)',
      explain: tr('Calcium hydroxide is only slightly soluble, so it precipitates from a fairly concentrated solution.', '氫氧化鈣只微溶於水，所以在濃度較高的溶液中會沉澱出來。'),
      micro: twoPlus('Ca^2+', '#e8dcae', 'Ca(OH)2', WHITE_PPT, tr('Each `Ca^2+` ion joins two `OH^-` ions to make solid calcium hydroxide.', '每個 `Ca^2+` 與兩個 `OH^-` 結合，形成固體氫氧化鈣。')),
    },
    {
      title: tr('Decide how to tell aluminium from calcium', '決定如何區分鋁離子與鈣離子'),
      action: {
        type: 'choose',
        prompt: tr('Aluminium and calcium ions both gave a white precipitate. What should you do next to tell them apart?', '鋁離子和鈣離子都產生白色沉澱。接下來該怎麼做才能區分它們？'),
        options: [
          tr('Warm both tubes in a water bath', '把兩支試管放在水浴中加熱'),
          tr('Add sodium hydroxide until it is in excess', '繼續加入氫氧化鈉，直到過量'),
          tr('Add water to both tubes', '在兩支試管中加水'),
          tr('Shake both tubes and compare the shades of white', '搖晃兩支試管，比較白色的深淺'),
        ],
        answer: 1,
        feedback: [
          tr('Warming does not separate these two.', '加熱無法區分這兩者。'),
          null,
          tr('Neither hydroxide dissolves in a little more water.', '再加一點水，兩種氫氧化物都不會溶解。'),
          tr('Both are plain white. You need a chemical difference.', '兩者都是純白色，必須利用化學性質的差異。'),
        ],
      },
      explain: tr('One of the two hydroxides reacts with more alkali and the other does not.', '兩種氫氧化物中，有一種會與更多的鹼反應，另一種則不會。'),
    },
    {
      title: tr('Add excess sodium hydroxide to the aluminium tube', '在鋁離子試管中加入過量的氫氧化鈉'),
      detail: tr('Keep adding the alkali, shaking gently, until the tube is about three-quarters full.', '繼續加入鹼液並輕輕搖晃，直到試管約四分之三滿。'),
      action: { type: 'add', reagent: 'naoh', to: 'tAl', amount: tr('excess', '過量'), mode: 'pour' },
      effects: [
        { on: 'tAl', set: { level: 0.86, stir: 0.7, turbidity: 0.5 }, over: 0.9 },
        { on: 'tAl', set: { ppt: 0, turbidity: 0, stir: 0 }, over: 2, delay: 0.9 },
      ],
      observe: tr('The white precipitate **dissolves**, leaving a colourless solution.', '白色沉澱**溶解**，成為無色溶液。'),
      equation: 'Al(OH)3(s) + OH^-(aq) -> [Al(OH)4]^-(aq)',
      explain: tr('Aluminium hydroxide is **amphoteric**: it reacts with acids and with alkalis. With extra `OH^-` it forms the soluble aluminate ion.', '氫氧化鋁具有**兩性**：既能與酸反應，也能與鹼反應。遇到更多的 `OH^-` 時，會形成可溶的鋁酸根離子。'),
      micro: {
        caption: tr('Extra `OH^-` ions attack the solid: each `Al(OH)3` unit takes one more `OH^-` and floats away as a soluble `[Al(OH)4]^-` ion.', '多出來的 `OH^-` 進攻固體：每個 `Al(OH)3` 單元再結合一個 `OH^-`，變成可溶的 `[Al(OH)4]^-` 而漂走。'),
        species: {
          p: { label: 'Al(OH)3', color: WHITE_PPT, r: 15 },
          oh: OH,
          na: NA,
          c: { label: '[Al(OH)4]^-', color: '#9fd8d0', r: 16 },
        },
        init: { oh: 10, na: 12 },
        lattice: [{ species: 'p', rows: 1, cols: 5 }],
        rules: [{ a: 'p', b: 'oh', out: ['c'] }],
      },
    },
    {
      title: tr('Add excess sodium hydroxide to the calcium tube', '在鈣離子試管中加入過量的氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'tCa', amount: tr('excess', '過量'), mode: 'pour' },
      effects: [
        { on: 'tCa', set: { level: 0.86, stir: 0.7, turbidity: 0.6, turbidityColor: WHITE_PPT }, over: 0.9 },
        { on: 'tCa', set: { ppt: 0.7, turbidity: 0.4, stir: 0 }, over: 2, delay: 0.9 },
      ],
      observe: tr('The white precipitate **remains**, however much alkali is added.', '不論加入多少鹼，白色沉澱都**不消失**。'),
      explain: tr('Calcium hydroxide is a base only. It does not react with more alkali, so it stays as a solid.', '氫氧化鈣只具有鹼性，不會與更多的鹼反應，所以仍是固體。'),
      micro: {
        caption: tr('Extra `OH^-` ions simply bounce off the calcium hydroxide. It does not dissolve.', '多出來的 `OH^-` 撞上氫氧化鈣後只是彈開，氫氧化鈣不會溶解。'),
        species: {
          p: { label: 'Ca(OH)2', color: WHITE_PPT, r: 15 },
          oh: OH,
          na: NA,
        },
        init: { oh: 10, na: 12 },
        lattice: [{ species: 'p', rows: 1, cols: 5 }],
      },
    },
    {
      title: tr('Leave the rack for five minutes and look at the iron(II) tube again', '將試管架靜置五分鐘，再觀察亞鐵離子試管'),
      action: { type: 'wait', label: tr('Wait 5 minutes', '等待 5 分鐘') },
      effects: [
        { on: 'tFe2', set: { pptColor: FE_OH2_AIR, turbidityColor: FE_OH2_AIR, turbidity: 0.45, ppt: 1 }, over: 2.6 },
        { on: 'tCu', set: { turbidity: 0.4, ppt: 1 }, over: 2 },
        { on: 'tFe3', set: { turbidity: 0.4, ppt: 1 }, over: 2 },
      ],
      observe: tr('The green iron(II) precipitate is turning **brown**, starting at the surface. The blue and rust-brown precipitates have not changed.', '綠色的氫氧化亞鐵沉澱從表面開始逐漸變成**褐色**。藍色和紅褐色的沉澱則沒有變化。'),
      equation: '4Fe(OH)2(s) + O2(g) + 2H2O(l) -> 4Fe(OH)3(s)',
      explain: tr('Oxygen from the air oxidises iron(II) hydroxide to iron(III) hydroxide. Record the colour of a precipitate when it first forms.', '空氣中的氧把氫氧化亞鐵氧化成氫氧化鐵。記錄沉澱的顏色時，要記剛形成時的顏色。'),
    },
    {
      title: tr('Add a few drops of sodium hydroxide to unknown X', '在未知液 X 中滴入數滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'tX', amount: tr('a few drops', '數滴') },
      effects: drops('tX', WHITE_PPT, 0.6, 0.45),
      observe: tr('A white precipitate forms.', '產生白色沉澱。'),
      explain: tr('White rules out copper(II), iron(II) and iron(III). X could contain aluminium or calcium ions.', '白色排除了銅離子、亞鐵離子和鐵離子。X 可能含有鋁離子或鈣離子。'),
      micro: twoPlus('X', '#d0d6de', tr('X hydroxide', 'X 沉澱'), WHITE_PPT, tr('The unknown metal ions join `OH^-` ions to give a white solid. Which metal is it?', '未知的金屬離子與 `OH^-` 結合，產生白色固體。它是哪一種金屬？')),
    },
    {
      title: tr('Add excess sodium hydroxide to unknown X', '在未知液 X 中加入過量的氫氧化鈉'),
      hints: [tr('Two of the ions you tested gave a white precipitate. Which further test separated them?', '你檢驗過的離子中，有兩種產生白色沉澱。當時是用哪一個進一步的檢驗來區分它們的？')],
      action: { type: 'add', reagent: 'naoh', to: 'tX', amount: tr('excess', '過量'), mode: 'pour' },
      effects: [
        { on: 'tX', set: { level: 0.86, stir: 0.7, turbidity: 0.6, turbidityColor: WHITE_PPT }, over: 0.9 },
        { on: 'tX', set: { ppt: 0.7, turbidity: 0.4, stir: 0 }, over: 2, delay: 0.9 },
      ],
      observe: tr('The white precipitate does not dissolve.', '白色沉澱不溶解。'),
    },
    {
      title: tr('Identify the metal ion in X', '判斷 X 中的金屬離子'),
      action: {
        type: 'choose',
        prompt: tr('X gave a white precipitate that did not dissolve in excess sodium hydroxide. Which of the ions you tested does X contain?', 'X 產生白色沉澱，而且沉澱不溶於過量的氫氧化鈉。X 含有你檢驗過的哪一種離子？'),
        options: [tr('Aluminium, `Al^3+`', '鋁離子 `Al^3+`'), tr('Iron(II), `Fe^2+`', '亞鐵離子 `Fe^2+`'), tr('Copper(II), `Cu^2+`', '銅離子 `Cu^2+`'), tr('Calcium, `Ca^2+`', '鈣離子 `Ca^2+`')],
        answer: 3,
        feedback: [
          tr('Aluminium hydroxide dissolved when more alkali was added. This precipitate stayed.', '氫氧化鋁在加入更多鹼之後就溶解了，但這個沉澱沒有消失。'),
          tr('Iron(II) gives a green precipitate.', '亞鐵離子產生的是綠色沉澱。'),
          tr('Copper(II) gives a pale blue precipitate.', '銅離子產生的是淡藍色沉澱。'),
          null,
        ],
      },
      explain: tr('X behaves exactly like the calcium tube. Magnesium ions give the same result, so a flame test (brick red for calcium) is used to confirm.', 'X 的表現和鈣離子試管完全相同。不過鎂離子也會得到同樣的結果，所以還要用焰色試驗（鈣為磚紅色）來確認。'),
      record: [
        { label: 'Cu^2+', value: tr('pale blue ppt', '淡藍色沉澱') },
        { label: 'Fe^2+', value: tr('green ppt, browns in air', '綠色沉澱，在空氣中變褐色') },
        { label: 'Fe^3+', value: tr('rust-brown ppt', '紅褐色沉澱') },
        { label: 'Al^3+', value: tr('white ppt, dissolves in excess', '白色沉澱，溶於過量的鹼') },
        { label: 'Ca^2+', value: tr('white ppt, insoluble in excess', '白色沉澱，不溶於過量的鹼') },
        { label: 'X', value: tr('white ppt, insoluble in excess', '白色沉澱，不溶於過量的鹼') },
      ],
    },
    {
      title: tr('Write the ionic equation', '寫出離子反應式'),
      action: {
        type: 'choose',
        prompt: tr('Which ionic equation correctly shows the rust-brown precipitate forming?', '下列哪一個離子反應式正確表示紅褐色沉澱的生成？'),
        options: [
          '`Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)`',
          '`Fe^3+(aq) + OH^-(aq) -> FeOH(s)`',
          '`Fe^2+(aq) + 2OH^-(aq) -> Fe(OH)2(s)`',
          '`Fe^3+(aq) + 3NaOH(aq) -> Fe(OH)3(s) + 3Na(s)`',
        ],
        answer: 0,
        feedback: [
          null,
          tr('The charges do not balance: 3+ on the iron needs three 1− hydroxide ions.', '電荷不平衡：鐵離子帶 3+，需要三個帶 1− 的氫氧根離子。'),
          tr('That equation is balanced, but it is for iron(II), which gives the green precipitate.', '這個反應式是平衡的，但它是亞鐵離子的反應，產生的是綠色沉澱。'),
          tr('Sodium ions are spectators and stay as `Na^+(aq)`. Sodium metal is never formed.', '鈉離子是旁觀離子，一直以 `Na^+(aq)` 的形式存在，絕不會產生金屬鈉。'),
        ],
      },
      explain: tr('In an ionic equation the charges balance as well as the atoms: one 3+ ion with three 1− ions gives a neutral solid.', '離子反應式除了原子要平衡，電荷也要平衡：一個 3+ 離子配三個 1− 離子，得到電中性的固體。'),
    },
  ],
  wrong: [
    { if: 'add:nh3>*', say: tr('Ammonia solution is the other reagent used to test for metal ions, but its results are different (aluminium hydroxide does not dissolve in excess ammonia). Use sodium hydroxide here.', '氨水是另一種用來檢驗金屬離子的試劑，但結果不同（氫氧化鋁不溶於過量的氨水）。這裡請使用氫氧化鈉。') },
    { if: 'add:water>*', say: tr('Water only dilutes the sample. The test reagent is sodium hydroxide solution.', '水只會稀釋樣品。檢驗用的試劑是氫氧化鈉溶液。') },
    { if: 'add:naoh>*', say: tr('Work along the rack in order, one tube at a time, so you can keep track of your results.', '請沿著試管架依序操作，一次一支試管，這樣才不會弄混結果。') },
  ],
  summary: [
    tr('Sodium hydroxide precipitates insoluble metal hydroxides: `Cu^2+` pale blue, `Fe^2+` green, `Fe^3+` rust-brown.', '氫氧化鈉能使金屬離子生成難溶的氫氧化物沉澱：`Cu^2+` 淡藍色，`Fe^2+` 綠色，`Fe^3+` 紅褐色。'),
    tr('`Al^3+` and `Ca^2+` both give white precipitates. Only aluminium hydroxide dissolves in excess sodium hydroxide.', '`Al^3+` 和 `Ca^2+` 都產生白色沉澱，只有氫氧化鋁能溶於過量的氫氧化鈉。'),
    tr('Add the alkali dropwise first, then in excess, and note the colour as soon as the precipitate forms: iron(II) hydroxide browns in air.', '鹼液要先逐滴加入，再加到過量，而且沉澱一形成就要記下顏色：氫氧化亞鐵在空氣中會變成褐色。'),
    tr('In the ionic equation the number of `OH^-` ions equals the charge on the metal ion.', '在離子反應式中，`OH^-` 的數目等於金屬離子所帶的電荷數。'),
  ],
  cover: 9,
});
