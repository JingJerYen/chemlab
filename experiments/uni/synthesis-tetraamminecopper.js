// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const HYDRATE = '#2f7fe0'; // blue crystals of CuSO4.5H2O
const COMPLEX = '#2b2c9c'; // dark blue-violet crystals of the product
const COMPLEX_DRY = '#3536b0';
const MOTHER = 'rgba(52,70,190,0.62)'; // mother liquor after crystallisation
const FILTRATE = 'rgba(70,96,204,0.5)';

const M_HYDRATE = 249.7; // CuSO4.5H2O
const M_PRODUCT = 245.8; // [Cu(NH3)4]SO4.H2O
const theoretical = (d) => (d['Mass of hydrated copper(II) sulfate'] / M_HYDRATE) * M_PRODUCT;

const ION = {
  cu: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
};
const AMMINE = { label: 'CuL4^2+', color: '#3a34c8', r: 20 };

export default defineExperiment({
  id: 'synthesis-tetraamminecopper',
  title: tr('Tetraamminecopper(II) sulfate', '硫酸四氨銅(II)'),
  subtitle: tr('Turn pale blue copper(II) sulfate into deep blue crystals of an ammine complex.', '把淡藍色的硫酸銅變成深藍色的氨錯合物晶體。'),
  level: 'uni',
  field: 'inorganic',
  topics: ['synthesis', 'coordination'],
  minutes: 90,
  difficulty: 2,
  symbol: 'Cu',
  objective: tr('Prepare tetraamminecopper(II) sulfate monohydrate from copper(II) sulfate pentahydrate and concentrated ammonia, isolate it by crystallisation from aqueous ethanol and vacuum filtration, and calculate the percentage yield.', '用五水合硫酸銅和濃氨水製備一水合硫酸四氨銅(II)，在乙醇水溶液中結晶並以抽氣過濾分離產物，再計算產率。'),
  theory: [
    tr('In water the copper(II) ion is the pale blue aqua complex `[Cu(H2O)6]^2+`. Ammonia is a stronger ligand than water and replaces four of the water molecules: `[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O`. The overall stability constant is about 10¹³, so with excess ammonia the exchange is complete. The stronger ligand field moves the absorption towards shorter wavelengths and makes it far more intense, which is why the colour changes to deep royal blue.', '銅(II) 離子在水中是淡藍色的水合錯離子 `[Cu(H2O)6]^2+`。氨是比水更強的配位基，會取代其中四個水分子：`[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O`。總穩定常數約為 10¹³，所以氨過量時，取代反應進行得很完全。較強的配位場使吸收移向較短的波長，強度也大幅增加，所以顏色變成深寶藍色。'),
    tr('Ammonia is also a weak base. The first few drops raise the pH and precipitate pale blue copper(II) hydroxide (strictly a basic sulfate). More ammonia dissolves the precipitate again as the ammine complex forms.', '氨也是弱鹼。最初的幾滴使 pH 升高，沉澱出淡藍色的氫氧化銅（嚴格來說是鹼式硫酸鹽）。加入更多氨水後，形成氨錯離子，沉澱又溶解。'),
    tr('The salt `[Cu(NH3)4]SO4.H2O` is very soluble in water but much less soluble in ethanol. Adding ethanol lowers the polarity of the solvent and the complex crystallises. The solution cannot be concentrated by boiling, because heat drives off ammonia and the complex falls apart.', '`[Cu(NH3)4]SO4.H2O` 這種鹽易溶於水，在乙醇中的溶解度卻小得多。加入乙醇會降低溶劑的極性，使錯合物結晶析出。這份溶液不能用煮沸的方式濃縮，因為加熱會把氨趕走，使錯合物分解。'),
    tr('One mole of `CuSO4.5H2O` gives one mole of product, so the theoretical yield follows from the mass of copper(II) sulfate taken.', '一莫耳 `CuSO4.5H2O` 生成一莫耳產物，所以由所取硫酸銅的質量就能算出理論產量。'),
  ],
  equations: [
    'Cu^2+(aq) + 2NH3(aq) + 2H2O(l) -> Cu(OH)2(s) + 2NH4^+(aq)',
    'Cu(OH)2(s) + 4NH3(aq) -> [Cu(NH3)4]^2+(aq) + 2OH^-(aq)',
    'CuSO4.5H2O + 4NH3 -> [Cu(NH3)4]SO4.H2O + 4H2O',
  ],
  safety: [
    tr('Concentrated ammonia is corrosive and its vapour attacks eyes and lungs. Open the bottle and carry out every step that involves it in a fume cupboard, wearing gloves and goggles.', '濃氨水具腐蝕性，蒸氣會傷害眼睛和肺部。開瓶以及所有用到濃氨水的步驟，都要在抽氣櫃中進行，並戴手套和護目鏡。'),
    tr('Ethanol is highly flammable: no flames or hot plates anywhere near.', '乙醇高度易燃：附近絕對不可有火焰或加熱板。'),
    tr('Copper(II) compounds are harmful if swallowed and very toxic to aquatic life. The filtrate goes into the heavy-metal waste, not the sink.', '銅(II) 化合物吞食有害，對水生生物毒性很強。濾液要倒入重金屬廢液桶，不可倒入水槽。'),
    tr('The product slowly loses ammonia in air. Keep it in a stoppered sample tube.', '產物在空氣中會慢慢失去氨，要保存在有塞子的樣品管中。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'cuso4', name: tr('Copper(II) sulfate pentahydrate', '五水合硫酸銅'), formula: 'CuSO4.5H2O', color: HYDRATE, form: 'powder', hazards: ['harmful', 'irritant', 'environment'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'nh3', name: tr('Concentrated ammonia', '濃氨水'), formula: 'NH3', conc: '15 M', color: C.base, form: 'solution', hazards: ['corrosive', 'irritant', 'environment'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '2 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'etoh', name: tr('Ethanol', '乙醇'), formula: 'C2H5OH', conc: tr('95 %, ice-cold', '95 %，冰冷'), color: C.water, form: 'liquid', hazards: ['flammable', 'irritant'] },
  ],
  tools: ['spatula'],
  scene: [
    { id: 'balance', kind: 'balance', x: 140, label: tr('Balance', '天平'), state: { reading: '0.00', unit: 'g' } },
    { id: 'boat', kind: 'watchGlass', on: 'balance' },
    { id: 'beaker', kind: 'beaker', x: 292, scale: 0.9, label: tr('100 mL beaker', '100 mL 燒杯') },
    { id: 'ice', kind: 'iceBath', x: 472, label: tr('Ice bath', '冰浴') },
    { id: 'buchner', kind: 'buchner', x: 672, label: tr('Büchner funnel', '布氏漏斗') },
  ],
  micro: {
    caption: tr('Copper(II) sulfate in water: hydrated `Cu^2+` and `SO4^2-` ions move about independently.', '硫酸銅水溶液：水合的 `Cu^2+` 和 `SO4^2-` 離子各自獨立運動。'),
    species: { ...ION },
    init: {},
  },
  steps: [
    {
      title: tr('Weigh out about 5 g of copper(II) sulfate pentahydrate', '秤取約 5 g 五水合硫酸銅'),
      detail: tr('The watch glass has been tared. Add crystals until the balance reads close to 5 g, and write down the exact mass.', '錶玻璃已經歸零。加入晶體直到天平讀數接近 5 g，並記下準確的質量。'),
      action: { type: 'add', reagent: 'cuso4', to: 'boat', amount: tr('about 5 g', '約 5 g') },
      effects: [
        { on: 'boat', set: { solid: 0.8, solidKind: 'crystals', solidColor: HYDRATE }, over: 0.8 },
        { on: 'balance', set: { reading: '4.99' }, over: 0.01, delay: 0.8 },
      ],
      observe: tr('Bright blue crystals. The balance reads 4.99 g.', '鮮藍色的晶體。天平讀數為 4.99 g。'),
      record: [{ label: tr('Mass of hydrated copper(II) sulfate', '五水合硫酸銅的質量'), value: 4.99, unit: 'g' }],
    },
    {
      title: tr('Tip the crystals into the beaker', '把晶體倒入燒杯'),
      action: { type: 'pour', from: 'boat', to: 'beaker' },
      effects: [
        { on: 'boat', set: { solid: 0 }, over: 0.5 },
        { on: 'beaker', set: { solid: 0.5, solidKind: 'crystals', solidColor: HYDRATE }, over: 0.6 },
        { on: 'balance', set: { reading: '0.00' }, over: 0.01, delay: 0.5 },
      ],
      observe: tr('The blue crystals lie in the bottom of the beaker.', '藍色晶體落在燒杯底部。'),
      settle: 0.8,
    },
    {
      title: tr('Add 20 mL of deionised water and swirl until the crystals dissolve', '加入 20 mL 去離子水，搖晃至晶體溶解'),
      detail: tr('Use no more water than this. The product is very soluble in water, and every extra millilitre keeps some of it in solution at the end.', '水不可加得比這更多。產物易溶於水，每多加一毫升，最後就有更多產物留在溶液中。'),
      action: { type: 'add', reagent: 'water', to: 'beaker', amount: '20 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.24, color: C.cuso4Pale, stir: 0.8 }, over: 1 },
        { on: 'beaker', set: { solid: 0, color: C.cuso4 }, over: 2.2, delay: 0.8 },
        { on: 'beaker', set: { stir: 0 }, over: 0.6, delay: 2.8 },
      ],
      observe: tr('The crystals dissolve to give a clear blue solution.', '晶體溶解，得到澄清的藍色溶液。'),
      explain: tr('The blue colour belongs to the aqua complex `[Cu(H2O)6]^2+`.', '藍色來自水合錯離子 `[Cu(H2O)6]^2+`。'),
      microAdd: { cu: 6, so4: 6 },
    },
    {
      title: tr('In the fume cupboard, add 2 mL of concentrated ammonia with swirling', '在抽氣櫃中，邊搖晃邊加入 2 mL 濃氨水'),
      detail: tr('Add it a little at a time and watch what happens where the ammonia meets the solution.', '每次只加一點，觀察氨水與溶液接觸的地方發生什麼變化。'),
      action: { type: 'add', reagent: 'nh3', to: 'beaker', amount: '2 mL', mode: 'drops' },
      effects: [
        { on: 'beaker', set: { level: 0.27, turbidity: 0.95, turbidityColor: C.cuOH2, color: 'rgba(110,176,236,0.7)', vapor: 0.25, stir: 0.6 }, over: 1 },
        { on: 'beaker', set: { stir: 0 }, over: 0.8, delay: 1.2 },
      ],
      observe: tr('A pale blue, gelatinous precipitate forms and the mixture turns milky. There is a sharp smell of ammonia.', '產生淡藍色的膠狀沉澱，混合物變得混濁如乳。可以聞到刺鼻的氨味。'),
      equation: 'Cu^2+(aq) + 2NH3(aq) + 2H2O(l) -> Cu(OH)2(s) + 2NH4^+(aq)',
      safety: tr('Concentrated ammonia: fume cupboard, gloves, goggles. Never sniff the bottle.', '濃氨水：要在抽氣櫃中操作，戴手套和護目鏡。絕對不可湊近瓶口聞。'),
      micro: {
        caption: tr('Ammonia is a weak base: `NH3 + H2O <=> NH4^+ + OH^-`. With only a little of it, the hydroxide ions precipitate copper(II) hydroxide.', '氨是弱鹼：`NH3 + H2O <=> NH4^+ + OH^-`。氨的量還很少時，氫氧根離子使氫氧化銅沉澱出來。'),
        species: {
          ...ION,
          oh: { label: 'OH^-', color: '#5ad1c8', r: 9 },
          nh4: { label: 'NH4^+', color: '#c9a6ff', r: 10 },
          s: { label: 'Cu(OH)2', color: '#62b0ea', r: 15 },
        },
        init: { cu: 6, so4: 6, oh: 6, nh4: 6 },
        rules: [{ a: 'cu', b: 'oh', also: 'oh', out: ['s'] }],
        sink: ['s'],
      },
    },
    {
      title: tr('Predict the effect of more ammonia', '預測加入更多氨水的結果'),
      action: {
        type: 'choose',
        prompt: tr('The pale blue solid is copper(II) hydroxide. What will happen when ammonia is added in excess?', '淡藍色固體是氫氧化銅。加入過量的氨水時會發生什麼變化？'),
        options: [
          tr('More precipitate forms, because the solution becomes more alkaline', '生成更多沉澱，因為溶液的鹼性更強'),
          tr('The precipitate dissolves to give a deep blue solution of an ammine complex', '沉澱溶解，形成深藍色的氨錯離子溶液'),
          tr('The precipitate turns black as copper(II) oxide forms', '沉澱變黑，因為生成了氧化銅'),
          tr('Nothing more: the reaction is already complete', '不再有變化：反應已經完成'),
        ],
        answer: 1,
        feedback: [tr('That is what excess sodium hydroxide would do. Ammonia can also act as a ligand.', '過量的氫氧化鈉才會這樣。氨還可以當作配位基。'), null, tr('Copper(II) hydroxide only dehydrates to black copper(II) oxide when it is heated.', '氫氧化銅要加熱才會脫水變成黑色的氧化銅。'), tr('Far too little ammonia has been added so far to form the complex, and it has acted only as a base.', '目前加入的氨還太少，不足以形成錯離子，它只發揮了鹼的作用。')],
      },
      explain: tr('Ammonia molecules bond to `Cu^2+` through the lone pair on nitrogen. Forming the complex removes free `Cu^2+` from solution, so the hydroxide dissolves again.', '氨分子以氮原子上的孤對電子與 `Cu^2+` 鍵結。形成錯離子後，溶液中游離的 `Cu^2+` 減少，所以氫氧化物又溶解了。'),
    },
    {
      title: tr('Add a further 8 mL of concentrated ammonia and swirl', '再加入 8 mL 濃氨水並搖晃'),
      detail: tr('This is a large excess: 10 mL of 15 M ammonia contains 0.15 mol, and the copper needs only 0.08 mol.', '這是大幅過量：10 mL 15 M 氨水含有 0.15 mol 的氨，而銅只需要 0.08 mol。'),
      action: { type: 'add', reagent: 'nh3', to: 'beaker', amount: '8 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.36, stir: 0.9 }, over: 0.8 },
        { on: 'beaker', set: { turbidity: 0, color: C.cuAmmine }, over: 2, delay: 0.5 },
        { on: 'beaker', set: { stir: 0, vapor: 0.12 }, over: 0.8, delay: 2.4 },
      ],
      observe: tr('The precipitate dissolves and the solution turns an intense, clear royal blue.', '沉澱溶解，溶液變成濃豔而澄清的寶藍色。'),
      equation: 'Cu(OH)2(s) + 4NH3(aq) -> [Cu(NH3)4]^2+(aq) + 2OH^-(aq)',
      explain: tr('Four ammonia ligands have replaced four water molecules around each copper ion. The colour is so strong that it is used as a test for `Cu^2+`.', '每個銅離子周圍有四個水分子被四個氨配位基取代。這個顏色非常深，因此可用來檢驗 `Cu^2+`。'),
      micro: {
        caption: tr('With excess ammonia, four `NH3` molecules bond to each `Cu^2+` to give `[Cu(NH3)4]^2+`, drawn here as `CuL4^2+` (L = `NH3`). Each green particle stands for two `NH3`. Sulfate is a spectator.', '氨過量時，每個 `Cu^2+` 與四個 `NH3` 分子鍵結，形成 `[Cu(NH3)4]^2+`，圖中畫成 `CuL4^2+`（L = `NH3`）。每個綠色粒子代表兩個 `NH3`。硫酸根是旁觀離子。'),
        species: { ...ION, n2: { label: '2NH3', color: '#5ad1c8', r: 14 }, cx: AMMINE },
        init: { cu: 6, so4: 6, n2: 16 },
        rules: [{ a: 'cu', b: 'n2', also: 'n2', out: ['cx'] }],
      },
    },
    {
      title: tr('Add 20 mL of ethanol slowly, with stirring', '邊攪拌邊慢慢加入 20 mL 乙醇'),
      detail: tr('Run the ethanol down the side of the beaker over about a minute. Slow addition gives larger crystals that are easier to filter.', '讓乙醇沿著燒杯內壁流下，約用一分鐘加完。慢慢加可以得到較大的晶體，比較容易過濾。'),
      hints: [tr('The complex is an ionic salt. What happens to the solubility of a salt when the solvent is made less polar?', '這個錯合物是離子性的鹽。溶劑的極性降低時，鹽的溶解度會怎樣？')],
      action: { type: 'add', reagent: 'etoh', to: 'beaker', amount: '20 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.6, turbidity: 0.8, turbidityColor: COMPLEX, vapor: 0 }, over: 1.2 },
        { on: 'beaker', set: { solid: 0.5, solidKind: 'crystals', solidColor: COMPLEX }, over: 2, delay: 1 },
        { on: 'beaker', set: { turbidity: 0.25, color: 'rgba(40,54,184,0.82)' }, over: 2, delay: 1.4 },
      ],
      observe: tr('Fine, dark blue crystals appear throughout the liquid and begin to settle.', '整杯液體中出現細小的深藍色晶體，並開始沉降。'),
      equation: 'CuSO4.5H2O + 4NH3 -> [Cu(NH3)4]SO4.H2O + 4H2O',
      explain: tr('Ethanol is less polar than water and solvates the ions less well, so the salt becomes much less soluble and crystallises.', '乙醇的極性比水小，對離子的溶劑合作用較弱，所以鹽的溶解度大幅降低而結晶析出。'),
      micro: {
        caption: tr('In aqueous ethanol the ions are held less strongly by the solvent. Complex cations (`CuL4^2+`, L = `NH3`) and sulfate anions pack together into a crystal.', '在乙醇水溶液中，溶劑對離子的作用力較弱。錯陽離子（`CuL4^2+`，L = `NH3`）和硫酸根陰離子堆積在一起，形成晶體。'),
        species: { so4: ION.so4, cx: AMMINE },
        init: { cx: 2, so4: 2 },
        lattice: [{ species: 'cx', rows: 1, cols: 5 }, { species: 'so4', rows: 1, cols: 5 }],
        speed: 0.7,
      },
    },
    {
      title: tr('Stand the beaker in the ice bath', '把燒杯放入冰浴'),
      action: { type: 'place', item: 'beaker', at: 'ice', how: 'in' },
      observe: tr('The beaker sits in ice and water up to the level of the liquid inside.', '燒杯浸在冰水中，冰水的高度與杯內液面齊平。'),
      settle: 0.4,
    },
    {
      title: tr('Leave the mixture to cool for 15 minutes', '讓混合物冷卻 15 分鐘'),
      detail: tr('Stir occasionally. Solubility falls with temperature, so cooling brings more of the product out of solution.', '偶爾攪拌一下。溶解度隨溫度降低而減小，所以冷卻能讓更多產物從溶液中析出。'),
      action: { type: 'wait', label: tr('Cool for 15 minutes', '冷卻 15 分鐘') },
      effects: [
        { on: 'beaker', set: { solid: 0.85, turbidity: 0, color: MOTHER, temp: 3, frost: 0.4 }, over: 2.6 },
      ],
      observe: tr('A thick layer of dark blue crystals has settled. The liquid above is a paler blue than before.', '底部沉積了厚厚一層深藍色晶體。上方液體的藍色比先前淡。'),
    },
    {
      title: tr('Switch on the vacuum at the Büchner funnel', '打開布氏漏斗的抽氣'),
      detail: tr('Click the funnel. Wet the filter paper with a little ethanol first so that the suction seals it flat over all the holes.', '點一下布氏漏斗。先用少量乙醇把濾紙潤濕，抽氣時濾紙才會平貼並蓋住所有的孔。'),
      action: { type: 'tap', item: 'buchner' },
      effects: [{ on: 'buchner', set: { on: 1 }, over: 0.3 }, { sfx: 'whoosh' }],
      observe: tr('The pump hisses and the filter paper is pulled down flat.', '抽氣幫浦發出嘶嘶聲，濾紙被吸得平貼在漏斗上。'),
    },
    {
      title: tr('Swirl the cold mixture and pour it into the Büchner funnel', '搖晃冷卻的混合物，倒入布氏漏斗'),
      detail: tr('Swirl to lift the crystals, then pour in one go. Use the filtrate, not water, to rinse the last crystals out of the beaker.', '先搖晃讓晶體懸浮起來，再一口氣倒入。燒杯中殘留的晶體要用濾液沖出來，不可用水。'),
      action: { type: 'pour', from: 'beaker', to: 'buchner' },
      effects: [
        { on: 'beaker', set: { level: 0, solid: 0, frost: 0 }, over: 0.9 },
        { on: 'buchner', set: { pour: 0.9, pourColor: MOTHER, flow: 1 }, over: 0.7 },
        { on: 'buchner', set: { residue: 0.85, residueColor: COMPLEX }, over: 1.4, delay: 0.5 },
        { on: 'buchner', set: { pour: 0, level: 0.42, color: FILTRATE }, over: 1.8, delay: 0.8 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.7 },
      ],
      observe: tr('The blue liquid is sucked through into the flask. A cake of dark blue crystals stays on the paper.', '藍色液體被吸入抽濾瓶，濾紙上留下一層深藍色的晶體濾餅。'),
    },
    {
      title: tr('Wash the crystals with two 5 mL portions of ice-cold ethanol', '用冰冷的乙醇洗滌晶體兩次，每次 5 mL'),
      detail: tr('Release the vacuum, cover the crystals with ethanol, then suck dry again. Repeat once.', '先解除真空，用乙醇蓋過晶體，再抽乾。重複一次。'),
      hints: [tr('The wash liquid must remove the mother liquor without dissolving the product.', '洗滌液必須能洗去母液，又不會溶解產物。')],
      action: { type: 'add', reagent: 'etoh', to: 'buchner', amount: '2 × 5 mL' },
      effects: [
        { on: 'buchner', set: { pour: 0.5, pourColor: 'rgba(160,176,236,0.4)', flow: 1 }, over: 0.6 },
        { on: 'buchner', set: { pour: 0, level: 0.5 }, over: 1.4, delay: 0.7 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.1 },
      ],
      observe: tr('The washings run through almost colourless. The crystals are not dissolved.', '流下來的洗液幾乎無色，晶體沒有溶解。'),
      explain: tr('Cold ethanol carries away the ammonia solution clinging to the crystals. Water would dissolve a large part of the product.', '冷乙醇帶走附著在晶體上的氨水溶液。如果用水，大部分的產物會被溶掉。'),
      wrong: [
        { if: 'add:water>buchner', say: tr('The product is very soluble in water: a water wash would take much of it through the filter. Use cold ethanol.', '產物易溶於水：用水洗會讓許多產物穿過濾紙流走。請用冷乙醇。') },
      ],
    },
    {
      title: tr('Draw air through the crystals for 10 minutes to dry them', '繼續抽氣 10 分鐘，讓空氣通過晶體使它乾燥'),
      detail: tr('Do not dry this product in an oven: heat drives off ammonia and the crystals decompose.', '這個產物不可用烘箱烘乾：加熱會把氨趕走，使晶體分解。'),
      action: { type: 'wait', label: tr('Draw air through for 10 minutes', '抽氣 10 分鐘') },
      effects: [
        { on: 'buchner', set: { residueColor: COMPLEX_DRY }, over: 1.6 },
        { on: 'buchner', set: { on: 0 }, over: 0.3, delay: 1.8 },
      ],
      observe: tr('The crystals become a loose, free-running dark blue powder that no longer smells strongly of ammonia.', '晶體變成鬆散、不結塊的深藍色粉末，不再有濃烈的氨味。'),
    },
    {
      title: tr('Scrape the dry crystals onto the tared watch glass on the balance', '把乾燥的晶體刮到天平上已歸零的錶玻璃上'),
      action: { type: 'use', tool: 'spatula', on: 'buchner' },
      effects: [
        { on: 'buchner', set: { residue: 0 }, over: 0.8 },
        { on: 'boat', set: { solid: 0.75, solidKind: 'crystals', solidColor: COMPLEX_DRY }, over: 0.8, delay: 0.5 },
        { on: 'balance', set: { reading: '3.98' }, over: 0.01, delay: 1.3 },
      ],
      observe: tr('Dark blue-violet crystals of tetraamminecopper(II) sulfate monohydrate.', '深藍紫色的一水合硫酸四氨銅(II) 晶體。'),
    },
    {
      title: tr('Record the mass of the product', '記錄產物的質量'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of product', '產物的質量'), value: 3.98, unit: 'g' }],
      observe: tr('Mass of product: 3.98 g.', '產物的質量：3.98 g。'),
    },
    {
      title: tr('Calculate the theoretical yield', '計算理論產量'),
      action: {
        type: 'input',
        prompt: tr('You started with 4.99 g of `CuSO4.5H2O` (M = 249.7 g mol⁻¹). What mass of `[Cu(NH3)4]SO4.H2O` (M = 245.8 g mol⁻¹) could be formed?', '你一開始取用 4.99 g 的 `CuSO4.5H2O`（M = 249.7 g mol⁻¹）。最多可以生成多少質量的 `[Cu(NH3)4]SO4.H2O`（M = 245.8 g mol⁻¹）？'),
        answer: theoretical,
        tolerance: 0.02,
        unit: 'g',
        solution: tr('Moles of `CuSO4.5H2O` = 4.99 ÷ 249.7 = 0.01998 mol. The ratio is 1 : 1 and ammonia is in excess, so moles of product = 0.01998. Theoretical yield = 0.01998 × 245.8 = 4.91 g.', '`CuSO4.5H2O` 的莫耳數 = 4.99 ÷ 249.7 = 0.01998 mol。莫耳數比為 1 : 1，而且氨過量，所以產物的莫耳數 = 0.01998。理論產量 = 0.01998 × 245.8 = 4.91 g。'),
      },
    },
    {
      title: tr('Calculate the percentage yield', '計算產率'),
      action: {
        type: 'input',
        prompt: tr('You obtained 3.98 g of product. What is the percentage yield?', '你得到 3.98 g 產物。產率是多少？'),
        answer: (d) => (d['Mass of product'] / theoretical(d)) * 100,
        tolerance: 0.02,
        unit: '%',
        solution: tr('Percentage yield = 3.98 ÷ 4.91 × 100 = 81 %.', '產率 = 3.98 ÷ 4.91 × 100 = 81 %。'),
      },
    },
    {
      title: tr('Account for the method and the yield', '說明實驗方法和產率'),
      action: {
        type: 'choose',
        prompt: tr('Why was the product brought out of solution with ethanol and cooling, rather than by boiling off the water?', '為什麼要用加乙醇和冷卻的方式讓產物析出，而不是把水煮乾？'),
        options: [
          tr('Boiling would oxidise copper(II) to copper(III)', '煮沸會把銅(II) 氧化成銅(III)'),
          tr('Ethanol reacts with the excess ammonia and removes it', '乙醇會與過量的氨反應而把它除去'),
          tr('Boiling would only work if sulfuric acid were added first', '要先加硫酸，煮沸才有效'),
          tr('Heating drives off ammonia, so the complex would decompose', '加熱會把氨趕走，使錯合物分解'),
        ],
        answer: 3,
        feedback: [tr('Copper(III) is not formed under these conditions.', '在這些條件下不會生成銅(III)。'), tr('Ethanol does not react with ammonia. It simply makes the solvent less polar.', '乙醇不會與氨反應，它只是降低了溶劑的極性。'), tr('Acid would protonate the ammonia and destroy the complex at once.', '酸會使氨質子化，立刻破壞錯合物。'), null],
      },
      explain: tr('The complex exists in equilibrium with free ammonia, a volatile gas. Heating removes it and leaves basic copper salts. The 19 % that was lost is mostly product still dissolved in the filtrate, plus what stayed on the glassware and the filter paper.', '錯合物與游離的氨處於平衡，而氨是容易揮發的氣體。加熱會把氨趕走，留下鹼式銅鹽。損失的 19 % 主要是仍溶在濾液中的產物，再加上殘留在玻璃器皿和濾紙上的部分。'),
    },
  ],
  wrong: [
    { if: 'add:naoh>*', say: tr('Sodium hydroxide would precipitate copper(II) hydroxide, and excess would not dissolve it. The ligand you need is ammonia.', '氫氧化鈉會使氫氧化銅沉澱，而且過量也無法使它溶解。你需要的配位基是氨。') },
    { if: 'add:etoh>beaker', say: tr('Ethanol goes into the beaker only once the deep blue complex has formed. Its job is to make the complex crystallise.', '要等深藍色的錯合物形成之後，才把乙醇加入燒杯。它的作用是讓錯合物結晶。') },
    { if: 'add:water>*', say: tr('Extra water only keeps more of the product in solution. Use exactly the amounts in the procedure.', '多加水只會讓更多產物留在溶液中。請完全按照步驟中的用量。') },
    { if: 'add:nh3>*', say: tr('Ammonia is added only to the copper(II) sulfate solution in the beaker, in two portions.', '氨水只加到燒杯中的硫酸銅溶液裡，分兩次加入。') },
    { if: 'drag:beaker>buchner', say: tr('Not yet. Let the crystals form and cool the mixture in ice first, and have the vacuum running before you pour.', '還不到時候。先讓晶體形成，並把混合物放在冰中冷卻；倒入之前也要先打開抽氣。') },
  ],
  summary: [
    tr('Ammonia first acts as a base and precipitates pale blue `Cu(OH)2`, then as a ligand: excess dissolves the precipitate as deep blue `[Cu(NH3)4]^2+`.', '氨先作為鹼，沉澱出淡藍色的 `Cu(OH)2`；再作為配位基：過量時使沉澱溶解，形成深藍色的 `[Cu(NH3)4]^2+`。'),
    tr('The complex salt is crystallised by adding ethanol and cooling, because it is much less soluble in a less polar solvent and would lose ammonia if heated.', '錯鹽是用加乙醇和冷卻的方式結晶，因為它在極性較小的溶劑中溶解度小得多，而加熱會使它失去氨。'),
    tr('Collect by vacuum filtration, wash with a cold solvent that does not dissolve the product, and dry in air.', '用抽氣過濾收集產物，以不會溶解產物的冷溶劑洗滌，並在空氣中乾燥。'),
    tr('Percentage yield = actual mass ÷ theoretical mass × 100. Here 3.98 g out of a possible 4.91 g is 81 %.', '產率 = 實際質量 ÷ 理論質量 × 100。本實驗最多可得 4.91 g，實際得到 3.98 g，產率為 81 %。'),
  ],
  cover: 7,
});
