// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const PALE_RED = 'rgba(222,112,48,0.62)'; // dilute FeSCN2+ at equilibrium
const VIOLET = 'rgba(146,84,176,0.80)'; // pink and blue cobalt complexes together

/* ---- particle views ---- */

const FE = {
  fe: { label: 'Fe^3+', color: '#e2b04a', r: 11 },
  scn: { label: 'SCN^-', color: '#9fb4c8', r: 12 },
  cx: { label: 'FeSCN^2+', color: '#b01e1e', r: 17 },
};
const FE_RULES = [
  { a: 'fe', b: 'scn', out: ['cx'], p: 0.5 },
  { a: 'cx', out: ['fe', 'scn'], rate: 0.1 },
];

const CO = {
  co: { label: 'Co^2+', color: '#e46a93', r: 14 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 10 },
  c2: { label: 'CoCl2', color: '#9a6ad0', r: 15 },
  b: { label: 'CoCl4^2-', color: '#2456d8', r: 18 },
};
/** Forward steps happen with probability p per collision, reverse steps at `back` per second. */
const coRules = (p, back) => [
  { a: 'co', b: 'cl', also: 'cl', out: ['c2'], p },
  { a: 'c2', b: 'cl', also: 'cl', out: ['b'], p },
  { a: 'b', out: ['c2', 'cl', 'cl'], rate: back },
  { a: 'c2', out: ['co', 'cl', 'cl'], rate: back },
];
/** @type {import('../../src/types').MicroDef} */
const CO_HOT = {
  caption: tr('Hot: the endothermic forward change is favoured. Chloride ions replace water around cobalt and blue `CoCl4^2-` builds up.', '高溫：有利於吸熱的正反應。氯離子取代鈷周圍的水分子，藍色的 `CoCl4^2-` 逐漸增多。'),
  species: CO,
  init: { co: 3, b: 3, cl: 16 },
  rules: coRules(1, 0.012),
  speed: 1.9,
};
/** @type {import('../../src/types').MicroDef} */
const CO_COLD = {
  caption: tr('Cold: the exothermic reverse change is favoured. `CoCl4^2-` breaks up and pink hydrated `Co^2+` returns.', '低溫：有利於放熱的逆反應。`CoCl4^2-` 分解，粉紅色的水合 `Co^2+` 重新出現。'),
  species: CO,
  init: { co: 1, b: 5, cl: 8 },
  rules: coRules(0.04, 0.3),
  speed: 0.55,
};

export default defineExperiment({
  id: 'le-chatelier-equilibria',
  title: tr("Le Chatelier's principle", '勒沙特列原理'),
  subtitle: tr('Shift three coloured equilibria by changing concentration and temperature, predicting each move first.', '改變濃度和溫度，使三個有顏色的平衡移動，並在每次操作前先預測移動的方向。'),
  level: 'adv',
  field: 'physical',
  topics: ['equilibrium'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Le',
  objective: tr("Use colour changes in three equilibrium mixtures to test Le Chatelier's principle: iron(III) thiocyanate and chromate/dichromate for changes in concentration, and the cobalt(II) chloride equilibrium for changes in temperature.", '利用三種平衡混合物的顏色變化來驗證勒沙特列原理：用硫氰酸鐵和鉻酸根／二鉻酸根的平衡觀察濃度改變的影響，用氯化亞鈷的平衡觀察溫度改變的影響。'),
  theory: [
    tr('In a **dynamic equilibrium** the forward and reverse reactions go on at equal rates, so the concentrations stay constant. **Le Chatelier\'s principle** says that if a system at equilibrium is disturbed, the position of equilibrium shifts in the direction that opposes the change.', '在**動態平衡**中，正反應和逆反應以相同的速率進行，所以各物質的濃度保持不變。**勒沙特列原理**指出：平衡系統受到干擾時，平衡會朝抵消這個改變的方向移動。'),
    tr('Adding a reactant shifts the equilibrium towards the products; removing a reactant shifts it back. In `Fe^3+ + SCN^- <=> FeSCN^2+` the product is blood red, and in `2CrO4^2- + 2H^+ <=> Cr2O7^2- + H2O` yellow chromate becomes orange dichromate, so every shift can be seen.', '加入反應物，平衡向生成物的方向移動；移走反應物，平衡則往回移動。在 `Fe^3+ + SCN^- <=> FeSCN^2+` 中，生成物是血紅色；在 `2CrO4^2- + 2H^+ <=> Cr2O7^2- + H2O` 中，黃色的鉻酸根變成橙色的二鉻酸根，所以每一次移動都看得見。'),
    tr('Raising the temperature favours the **endothermic** direction. In `[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O` the pink complex is on the left and the blue one on the right, so the colour at different temperatures shows which direction takes in heat.', '升高溫度有利於**吸熱**的方向。在 `[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O` 中，粉紅色的錯離子在左邊，藍色的在右邊，所以由不同溫度下的顏色就能看出哪個方向是吸熱的。'),
  ],
  equations: [
    'Fe^3+(aq) + SCN^-(aq) <=> FeSCN^2+(aq)',
    '2CrO4^2-(aq) + 2H^+(aq) <=> Cr2O7^2-(aq) + H2O(l)',
    '[Co(H2O)6]^2+(aq) + 4Cl^-(aq) <=> [CoCl4]^2-(aq) + 6H2O(l)',
  ],
  safety: [
    tr('Potassium chromate and the dichromate formed from it contain chromium(VI): carcinogenic, skin sensitisers and very toxic to aquatic life. Wear gloves, avoid all skin contact and put the waste in the labelled container, never down the sink.', '鉻酸鉀和由它生成的二鉻酸鹽都含有六價鉻（鉻(VI)）：會致癌、使皮膚過敏，而且對水生生物毒性很強。要戴手套，避免任何皮膚接觸；廢液要倒入有標示的容器，絕對不可以倒入水槽。'),
    tr('The cobalt(II) chloride mixture is made up in concentrated hydrochloric acid, so it is corrosive; cobalt compounds are sensitisers and suspected carcinogens. Wear gloves and keep the mouth of the tube pointing away from people while it is heated.', '氯化亞鈷混合液是用濃鹽酸配製的，所以具腐蝕性；鈷的化合物是致敏物，也是疑似致癌物。要戴手套，加熱時試管口不可以對著人。'),
    tr('Sodium hydroxide (1 M) is corrosive and dilute sulfuric acid is an irritant. Potassium thiocyanate is harmful and must never be mixed with concentrated acids.', '氫氧化鈉（1 M）具腐蝕性，稀硫酸具刺激性。硫氰酸鉀有害，絕對不可以與濃酸混合。'),
    tr('Water at 80 °C scalds: lift the tube in and out with a holder.', '80 °C 的水會燙傷：要用試管夾把試管放入和取出。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'fe3', name: tr('Iron(III) nitrate', '硝酸鐵'), formula: 'Fe(NO3)3', conc: '0.1 M', color: 'rgba(226,186,84,0.55)', form: 'drops', hazards: ['irritant'] },
    { id: 'kscn', name: tr('Potassium thiocyanate', '硫氰酸鉀'), formula: 'KSCN', conc: '0.1 M', color: C.water, form: 'drops', hazards: ['harmful'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '1 M', color: C.base, form: 'drops', hazards: ['corrosive'] },
    { id: 'h2so4', name: tr('Sulfuric acid, dilute', '稀硫酸'), formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
    { id: 'k2cro4', name: tr('Potassium chromate', '鉻酸鉀'), formula: 'K2CrO4', conc: '0.1 M', color: C.chromate, form: 'solution', hazards: ['health', 'irritant', 'environment'] },
    { id: 'cocl', name: tr('Cobalt(II) chloride in HCl', '氯化亞鈷鹽酸溶液'), formula: 'CoCl2', conc: tr('in conc. HCl', '溶於濃鹽酸'), color: VIOLET, form: 'solution', hazards: ['corrosive', 'health', 'environment'] },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 235, props: { slots: 5 } },
    { id: 'fa', kind: 'testTube', on: 'rack', label: tr('Tube A', '試管 A'), state: { level: 0.42, color: PALE_RED } },
    { id: 'fb', kind: 'testTube', on: 'rack', label: tr('Tube B', '試管 B'), state: { level: 0.42, color: PALE_RED } },
    { id: 'fc', kind: 'testTube', on: 'rack', label: tr('Tube C', '試管 C'), state: { level: 0.42, color: PALE_RED } },
    { id: 'cr', kind: 'testTube', on: 'rack', label: tr('Tube D', '試管 D') },
    { id: 'co', kind: 'testTube', on: 'rack', label: tr('Tube E', '試管 E') },
    { id: 'hot', kind: 'waterBath', x: 475, scale: 0.85, label: tr('Hot water bath', '熱水浴'), state: { temp: 80, vapor: 0.22 } },
    { id: 'ice', kind: 'iceBath', x: 695, scale: 0.85, label: tr('Ice bath', '冰浴') },
  ],
  micro: {
    caption: tr('Tubes A to C: `Fe^3+` and `SCN^-` keep joining to form red `FeSCN^2+`, and the complex keeps breaking up again. The numbers hold steady.', '試管 A 到 C：`Fe^3+` 和 `SCN^-` 不斷結合成紅色的 `FeSCN^2+`，而這個錯離子也不斷分解。各種粒子的數目維持穩定。'),
    species: FE,
    init: { fe: 5, scn: 5, cx: 2 },
    rules: FE_RULES,
  },
  steps: [
    {
      title: tr('Predict: more iron(III) ions', '預測：增加鐵(III)離子'),
      action: {
        type: 'choose',
        prompt: tr('Tubes A, B and C hold the same pale orange-red equilibrium mixture, `Fe^3+ + SCN^- <=> FeSCN^2+`. What will happen in tube A when a few drops of iron(III) nitrate are added?', '試管 A、B、C 裝有相同的淡橙紅色平衡混合物：`Fe^3+ + SCN^- <=> FeSCN^2+`。在試管 A 中加入幾滴硝酸鐵，會發生什麼變化？'),
        options: [
          tr('The colour fades, because the mixture is diluted', '顏色變淡，因為混合物被稀釋了'),
          tr('Nothing: the system is already at equilibrium', '沒有變化：系統已經達到平衡'),
          tr('The red deepens: the equilibrium shifts to the right, using up some of the added `Fe^3+`', '紅色加深：平衡向右移動，消耗掉一部分加入的 `Fe^3+`'),
          tr('It turns yellow, the colour of `Fe^3+`', '變成黃色，也就是 `Fe^3+` 的顏色'),
        ],
        answer: 2,
        feedback: [
          tr('A few drops hardly dilute it. Think about what the system does with extra reactant.', '幾滴幾乎不會稀釋溶液。想一想系統會怎樣處理多出來的反應物。'),
          tr('Adding a reactant disturbs the equilibrium, and the system responds.', '加入反應物會干擾平衡，系統會有所反應。'),
          null,
          tr('The pale yellow of `Fe^3+` is swamped by the intense red of the complex.', '`Fe^3+` 的淡黃色會被錯離子的深紅色蓋過。'),
        ],
      },
      explain: tr('The system opposes the increase in `[Fe^3+]` by converting some of it, with `SCN^-`, into more of the red complex.', '系統為了抵消 `[Fe^3+]` 的增加，會讓一部分 `Fe^3+` 與 `SCN^-` 結合，生成更多紅色的錯離子。'),
    },
    {
      title: tr('Add 5 drops of iron(III) nitrate to tube A', '在試管 A 中加入 5 滴硝酸鐵'),
      action: { type: 'add', reagent: 'fe3', to: 'fa', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'fa', set: { level: 0.47, color: C.feSCN, stir: 0.6 }, over: 1.2 },
        { on: 'fa', set: { stir: 0 }, over: 0.6, delay: 1.2 },
      ],
      observe: tr('The pale orange-red solution darkens to blood red.', '淡橙紅色的溶液加深成血紅色。'),
      equation: 'Fe^3+(aq) + SCN^-(aq) <=> FeSCN^2+(aq)',
      explain: tr('More `FeSCN^2+` has formed: the position of equilibrium has moved to the right.', '生成了更多的 `FeSCN^2+`：平衡向右移動了。'),
      microAdd: { fe: 8 },
    },
    {
      title: tr('Add 5 drops of potassium thiocyanate to tube B', '在試管 B 中加入 5 滴硫氰酸鉀'),
      detail: tr('The other reactant should have the same effect. Compare tube B with untouched tube C.', '另一種反應物應該有相同的效果。把試管 B 和沒有動過的試管 C 比較一下。'),
      action: { type: 'add', reagent: 'kscn', to: 'fb', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'fb', set: { level: 0.47, color: C.feSCN, stir: 0.6 }, over: 1.2 },
        { on: 'fb', set: { stir: 0 }, over: 0.6, delay: 1.2 },
      ],
      observe: tr('Tube B also turns blood red, although the solution added was colourless.', '雖然加入的溶液是無色的，試管 B 也變成血紅色。'),
      explain: tr('Raising `[SCN^-]` shifts the equilibrium to the right just as raising `[Fe^3+]` did.', '提高 `[SCN^-]` 和提高 `[Fe^3+]` 一樣，都會使平衡向右移動。'),
      micro: {
        caption: tr('Tube B: with extra `SCN^-` around, each `Fe^3+` is more likely to meet one, so more red `FeSCN^2+` forms.', '試管 B：周圍的 `SCN^-` 變多，每個 `Fe^3+` 更容易碰到它，所以生成更多紅色的 `FeSCN^2+`。'),
        species: FE,
        init: { fe: 5, scn: 13, cx: 2 },
        rules: FE_RULES,
      },
    },
    {
      title: tr('Predict: removing iron(III) ions', '預測：移走鐵(III)離子'),
      action: {
        type: 'choose',
        prompt: tr('Sodium hydroxide removes `Fe^3+` from solution as insoluble iron(III) hydroxide. What will happen to the colour of tube C?', '氫氧化鈉會使溶液中的 `Fe^3+` 變成不溶的氫氧化鐵而被移走。試管 C 的顏色會怎樣變化？'),
        options: [
          tr('The red fades: the equilibrium shifts to the left, replacing some of the `Fe^3+` that was removed', '紅色變淡：平衡向左移動，補充一部分被移走的 `Fe^3+`'),
          tr('The red deepens: hydroxide is one of the products', '紅色加深：氫氧根是生成物之一'),
          tr('The red deepens: removing a reactant speeds up the forward reaction', '紅色加深：移走反應物會加快正反應'),
          tr('No change: sodium hydroxide is not in the equation', '沒有變化：方程式裡沒有氫氧化鈉'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Hydroxide does not appear in the equilibrium. It acts by removing `Fe^3+`.', '氫氧根並不在這個平衡式中。它的作用是移走 `Fe^3+`。'),
          tr('Lowering a reactant concentration slows the forward reaction, so the reverse reaction wins for a while.', '反應物濃度降低會使正反應變慢，所以逆反應會暫時占上風。'),
          tr('It is not in the equation, but it changes the concentration of something that is.', '它雖然不在方程式中，卻會改變方程式中某種物質的濃度。'),
        ],
      },
      explain: tr('Taking away a reactant makes the complex break up to replace it, so the colour of the complex fades.', '移走反應物會使錯離子分解來補充它，所以錯離子的顏色變淡。'),
    },
    {
      title: tr('Add 5 drops of sodium hydroxide to tube C', '在試管 C 中加入 5 滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'fc', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'fc', set: { level: 0.47, color: 'rgba(238,224,176,0.32)', turbidity: 0.7, turbidityColor: C.feOH3 }, over: 1.2 },
        { on: 'fc', set: { turbidity: 0.22, ppt: 0.5, pptColor: C.feOH3 }, over: 2.2, delay: 1.2 },
      ],
      observe: tr('The red colour disappears. Rust-brown flecks of a jelly-like precipitate form and slowly sink, and the liquid around them is almost colourless.', '紅色消失。出現鐵鏽色的膠狀沉澱碎片，並慢慢下沉，周圍的液體幾乎無色。'),
      equation: 'Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)',
      explain: tr('As `Fe^3+` is locked away in solid iron(III) hydroxide, `FeSCN^2+` dissociates to replace it, until hardly any of the red complex is left.', '`Fe^3+` 被固定在固態的氫氧化鐵中，`FeSCN^2+` 就解離來補充它，直到紅色的錯離子幾乎完全消失。'),
      micro: {
        caption: tr('Tube C: `OH^-` ions carry `Fe^3+` off as solid `Fe(OH)3`. The red complex breaks up to replace the lost `Fe^3+`, and that is removed too.', '試管 C：`OH^-` 離子把 `Fe^3+` 變成固體 `Fe(OH)3` 帶走。紅色的錯離子分解來補充失去的 `Fe^3+`，而這些 `Fe^3+` 也同樣被移走。'),
        species: {
          ...FE,
          oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
          feoh: { label: 'FeOH^2+', color: '#d08a3c', r: 15 },
          hyd: { label: 'Fe(OH)3', color: '#a2542c', r: 17 },
        },
        init: { fe: 3, scn: 3, cx: 3, oh: 18 },
        rules: [
          { a: 'fe', b: 'scn', out: ['cx'], p: 0.3 },
          { a: 'cx', out: ['fe', 'scn'], rate: 0.25 },
          { a: 'fe', b: 'oh', out: ['feoh'] },
          { a: 'feoh', b: 'oh', also: 'oh', out: ['hyd'] },
        ],
        sink: ['hyd'],
      },
    },
    {
      title: tr('Pour 2 mL of potassium chromate solution into tube D', '在試管 D 中倒入 2 mL 鉻酸鉀溶液'),
      detail: tr('A second equilibrium: `2CrO4^2- + 2H^+ <=> Cr2O7^2- + H2O`. In neutral solution it lies far to the left.', '第二個平衡：`2CrO4^2- + 2H^+ <=> Cr2O7^2- + H2O`。在中性溶液中，平衡遠偏向左邊。'),
      action: { type: 'add', reagent: 'k2cro4', to: 'cr', amount: '2 mL' },
      effects: [{ on: 'cr', set: { level: 0.4, color: C.chromate }, over: 1 }],
      observe: tr('A bright yellow solution: chromate ions, `CrO4^2-`.', '鮮黃色的溶液：鉻酸根離子 `CrO4^2-`。'),
      safety: tr('Chromium(VI) compounds are carcinogenic. Wear gloves and do not spill any on the bench or your skin.', '六價鉻（鉻(VI)）化合物會致癌。要戴手套，不可以灑到桌面或皮膚上。'),
      micro: {
        caption: tr('Tube D: yellow chromate ions. Adding `H^+` turns them, two at a time, into orange dichromate; `OH^-` reverses the change. (Water is not shown.)', '試管 D：黃色的鉻酸根離子。加入 `H^+` 會使它們每兩個結合成一個橙色的二鉻酸根；`OH^-` 則使變化逆轉。（水未畫出。）'),
        species: {
          cro: { label: 'CrO4^2-', color: '#f2cf1d', r: 15 },
          h: { label: 'H^+', color: '#ff6b5e', r: 8 },
          hcr: { label: 'HCrO4^-', color: '#f0a030', r: 15 },
          di: { label: 'Cr2O7^2-', color: '#ee7a16', r: 19 },
          oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
        },
        init: { cro: 10 },
        rules: [
          { a: 'cro', b: 'h', out: ['hcr'] },
          { a: 'hcr', b: 'hcr', out: ['di'] },
          { a: 'di', b: 'oh', also: 'oh', out: ['cro', 'cro'] },
          { a: 'hcr', b: 'oh', out: ['cro'] },
          { a: 'h', b: 'oh', out: [] },
        ],
      },
    },
    {
      title: tr('Add 10 drops of dilute sulfuric acid to tube D', '在試管 D 中加入 10 滴稀硫酸'),
      hints: [tr('`H^+` is a reactant on the left-hand side of this equilibrium.', '`H^+` 是這個平衡式左邊的反應物。')],
      action: { type: 'add', reagent: 'h2so4', to: 'cr', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 'cr', set: { level: 0.47, color: C.dichromate, stir: 0.6 }, over: 1.2 },
        { on: 'cr', set: { stir: 0 }, over: 0.6, delay: 1.2 },
      ],
      observe: tr('The yellow solution turns orange.', '黃色的溶液變成橙色。'),
      equation: '2CrO4^2-(aq) + 2H^+(aq) <=> Cr2O7^2-(aq) + H2O(l)',
      explain: tr('Raising `[H^+]` shifts the equilibrium to the right: yellow chromate is converted into orange dichromate.', '提高 `[H^+]` 使平衡向右移動：黃色的鉻酸根轉變成橙色的二鉻酸根。'),
      microAdd: { h: 10 },
    },
    {
      title: tr('Predict: adding alkali', '預測：加入鹼'),
      action: {
        type: 'choose',
        prompt: tr('Sodium hydroxide will now be added to the orange solution. `OH^-` ions react with `H^+`. What will you see?', '接下來要在橙色溶液中加入氫氧化鈉。`OH^-` 離子會與 `H^+` 反應。你會看到什麼？'),
        options: [
          tr('It stays orange: the change cannot be undone', '仍是橙色：這個變化無法逆轉'),
          tr('It turns green as chromium(III) forms', '生成三價鉻（鉻(III)），變成綠色'),
          tr('An orange precipitate forms', '產生橙色沉澱'),
          tr('It turns yellow again: removing `H^+` shifts the equilibrium back to the left', '又變回黃色：移走 `H^+` 使平衡向左移回去'),
        ],
        answer: 3,
        feedback: [
          tr('This is an equilibrium, so it can be pushed either way.', '這是平衡，所以可以往任何一個方向推動。'),
          tr('Green chromium(III) needs a reducing agent. Nothing is being reduced here.', '要有還原劑才會生成綠色的三價鉻（鉻(III)）。這裡沒有任何物質被還原。'),
          tr('Sodium and potassium chromates and dichromates are all soluble.', '鈉和鉀的鉻酸鹽、二鉻酸鹽都可溶於水。'),
          null,
        ],
      },
      explain: tr('Hydroxide ions remove `H^+` as water. The system replaces some `H^+` by turning dichromate back into chromate.', '氫氧根離子把 `H^+` 變成水而移走。系統則把二鉻酸根變回鉻酸根，來補充一部分 `H^+`。'),
    },
    {
      title: tr('Add 15 drops of sodium hydroxide to tube D', '在試管 D 中加入 15 滴氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'cr', amount: tr('15 drops', '15 滴') },
      effects: [
        { on: 'cr', set: { level: 0.56, color: C.chromate, stir: 0.6 }, over: 1.3 },
        { on: 'cr', set: { stir: 0 }, over: 0.6, delay: 1.3 },
      ],
      observe: tr('The orange solution turns back to yellow.', '橙色的溶液變回黃色。'),
      equation: 'Cr2O7^2-(aq) + 2OH^-(aq) -> 2CrO4^2-(aq) + H2O(l)',
      explain: tr('The colour can be switched back and forth as often as you like: nothing is used up, the position of equilibrium simply moves.', '顏色可以來回變換任意多次：沒有任何物質被用完，只是平衡位置移動而已。'),
      microAdd: { oh: 12 },
    },
    {
      title: tr('Pour 3 mL of the cobalt(II) chloride mixture into tube E', '在試管 E 中倒入 3 mL 氯化亞鈷混合液'),
      detail: tr('The mixture contains pink `[Co(H2O)6]^2+` and blue `[CoCl4]^2-` in equilibrium. At room temperature there is enough of each for the solution to look violet.', '混合液中含有達成平衡的粉紅色 `[Co(H2O)6]^2+` 和藍色 `[CoCl4]^2-`。在室溫下兩者的量都夠多，所以溶液看起來是紫色。'),
      action: { type: 'add', reagent: 'cocl', to: 'co', amount: '3 mL' },
      effects: [{ on: 'co', set: { level: 0.45, color: VIOLET }, over: 1 }],
      observe: tr('A violet solution: a blend of the pink and the blue complex.', '紫色的溶液：粉紅色和藍色錯離子混合的顏色。'),
      equation: '[Co(H2O)6]^2+(aq) + 4Cl^-(aq) <=> [CoCl4]^2-(aq) + 6H2O(l)',
      safety: tr('This mixture contains concentrated hydrochloric acid. Wear gloves and wipe up any drips at once.', '這種混合液含有濃鹽酸。要戴手套，滴出來時要立刻擦乾淨。'),
      micro: {
        caption: tr('Tube E at room temperature: pink hydrated `Co^2+` and blue `CoCl4^2-` are both present, swapping water and chloride back and forth.', '室溫下的試管 E：粉紅色的水合 `Co^2+` 和藍色的 `CoCl4^2-` 同時存在，水分子和氯離子不斷互相交換。'),
        species: CO,
        init: { co: 3, b: 3, cl: 16 },
        rules: coRules(0.3, 0.06),
      },
    },
    {
      title: tr('Stand tube E in the hot water bath', '把試管 E 放入熱水浴'),
      action: { type: 'place', item: 'co', at: 'hot', how: 'in' },
      effects: [{ on: 'co', set: { color: C.coCl4, temp: 80 }, over: 3 }],
      observe: tr('As the tube warms up, the violet solution turns deep blue.', '試管變熱後，紫色的溶液變成深藍色。'),
      explain: tr('Heating has shifted the equilibrium towards `[CoCl4]^2-`.', '加熱使平衡向 `[CoCl4]^2-` 的方向移動。'),
      micro: CO_HOT,
    },
    {
      title: tr('Interpret the colour change and predict the effect of cooling', '解釋顏色變化，並預測冷卻的影響'),
      action: {
        type: 'choose',
        prompt: tr('Heating moved the equilibrium towards blue `[CoCl4]^2-`. What does that show, and what will happen in ice?', '加熱使平衡向藍色的 `[CoCl4]^2-` 移動。這說明了什麼？放進冰浴後又會怎樣？'),
        options: [
          tr('The forward reaction is exothermic; in ice the solution stays blue', '正反應是放熱反應；在冰浴中溶液仍是藍色'),
          tr('The forward reaction is endothermic; in ice the solution turns pink', '正反應是吸熱反應；在冰浴中溶液變成粉紅色'),
          tr('The forward reaction is exothermic; in ice the solution turns pink', '正反應是放熱反應；在冰浴中溶液變成粉紅色'),
          tr('Temperature only changes the rate; in ice the solution stays blue', '溫度只改變反應速率；在冰浴中溶液仍是藍色'),
        ],
        answer: 1,
        feedback: [
          tr('A rise in temperature favours the direction that absorbs heat.', '溫度升高有利於吸收熱量的方向。'),
          null,
          tr('The prediction is right, but heating favours the endothermic direction, and heating gave blue.', '預測是對的，但加熱有利於吸熱的方向，而加熱後得到的是藍色。'),
          tr('Temperature changes the equilibrium constant as well as the rates.', '溫度不只改變反應速率，也改變平衡常數。'),
        ],
      },
      explain: tr('Heating favours the endothermic direction, so pink to blue takes in heat (ΔH is positive). Cooling favours the exothermic reverse change, blue to pink.', '加熱有利於吸熱的方向，所以粉紅色變藍色是吸熱的（ΔH 為正值）。冷卻則有利於放熱的逆向變化，也就是藍色變粉紅色。'),
    },
    {
      title: tr('Move tube E into the ice bath', '把試管 E 移到冰浴中'),
      action: { type: 'place', item: 'co', at: 'ice', how: 'in' },
      effects: [{ on: 'co', set: { color: C.co, temp: 2, frost: 0.3 }, over: 3 }],
      observe: tr('The blue solution passes through violet and turns pink.', '藍色的溶液先變成紫色，再變成粉紅色。'),
      explain: tr('At low temperature the equilibrium lies on the side of `[Co(H2O)6]^2+`.', '低溫時，平衡偏向 `[Co(H2O)6]^2+` 這一邊。'),
      micro: CO_COLD,
    },
    {
      title: tr('Return tube E to the hot water bath', '把試管 E 放回熱水浴'),
      detail: tr('A change in position of equilibrium is reversible. Check that the blue colour comes back.', '平衡位置的改變是可逆的。確認一下藍色是否會回來。'),
      action: { type: 'place', item: 'co', at: 'hot', how: 'in' },
      effects: [{ on: 'co', set: { color: C.coCl4, temp: 80, frost: 0 }, over: 3 }],
      observe: tr('The pink solution turns blue again.', '粉紅色的溶液又變回藍色。'),
      explain: tr('The same tube can be cycled between pink and blue indefinitely: only the position of equilibrium changes.', '同一支試管可以在粉紅色和藍色之間無限次來回變化：改變的只是平衡位置。'),
      micro: { ...CO_HOT, init: { co: 5, b: 1, cl: 24 } },
    },
  ],
  wrong: [
    { if: 'add:naoh>fa', say: tr('Tube A is for extra iron(III) ions. Sodium hydroxide goes into tube C, and later into tube D.', '試管 A 是用來增加鐵(III)離子的。氫氧化鈉要加到試管 C，之後再加到試管 D。') },
    { if: 'add:naoh>fb', say: tr('Tube B is for extra thiocyanate ions. Sodium hydroxide goes into tube C, and later into tube D.', '試管 B 是用來增加硫氰酸根離子的。氫氧化鈉要加到試管 C，之後再加到試管 D。') },
    { if: 'add:h2so4>co', say: tr('Tube E is for the cobalt(II) chloride mixture. The acid is used to shift the chromate equilibrium in tube D.', '試管 E 是用來裝氯化亞鈷混合液的。酸是用來使試管 D 中的鉻酸根平衡移動的。') },
    { if: 'drag:cr>*', say: tr('Tube D stays in the rack: the chromate equilibrium is shifted with acid and alkali, not by temperature.', '試管 D 要留在試管架上：鉻酸根的平衡是用酸和鹼來移動的，不是靠溫度。') },
    { if: 'drag:co>rack', say: tr('Tube E goes into one of the baths.', '試管 E 要放進熱水浴或冰浴。') },
  ],
  summary: [
    tr('A system at equilibrium responds to a disturbance by shifting in the direction that opposes it.', '平衡系統受到干擾時，會朝抵消干擾的方向移動。'),
    tr('Adding `Fe^3+` or `SCN^-` deepens the red of `FeSCN^2+`; removing `Fe^3+` with `OH^-` makes it fade.', '加入 `Fe^3+` 或 `SCN^-` 會使 `FeSCN^2+` 的紅色加深；用 `OH^-` 移走 `Fe^3+` 則使紅色變淡。'),
    tr('Acid turns yellow chromate into orange dichromate; alkali reverses the change.', '酸使黃色的鉻酸根變成橙色的二鉻酸根；鹼則使變化逆轉。'),
    tr('Heating favours the endothermic direction: the cobalt mixture is blue when hot and pink when cold, so pink to blue is endothermic.', '加熱有利於吸熱的方向：鈷的混合液高溫時呈藍色、低溫時呈粉紅色，所以粉紅色變藍色是吸熱的。'),
    tr('Concentration changes shift the position of equilibrium without changing K. A temperature change alters K itself.', '濃度改變會使平衡位置移動，但不改變 K。溫度改變則會改變 K 本身。'),
  ],
  cover: 10,
});
