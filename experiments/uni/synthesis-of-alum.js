// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const GREY = 'rgba(92,97,104,0.62)'; // alkaline solution carrying fine dark particles from the foil
const SPECKS = '#3b3e43';
const GEL = '#f1f4f6'; // gelatinous aluminium hydroxide
const ALUM = '#e9f3f9'; // colourless crystals, drawn icy white so that they show up
const WASH = 'rgba(214,228,238,0.35)';

const M_AL = 26.98;
const M_ALUM = 474.4; // KAl(SO4)2.12H2O
const theoretical = (d) => (d['Mass of aluminium'] / M_AL) * M_ALUM;

const SP = {
  al: { label: 'Al', color: '#b9c0c8', r: 12 },
  k: { label: 'K^+', color: '#b58cf0', r: 11 },
  oh: { label: 'OH^-', color: '#5ad1c8', r: 10 },
  ate: { label: 'Al(OH)4^-', color: '#7fa6c9', r: 19 },
  h2: { label: 'H2', color: '#f4f6f8', r: 8 },
  h: { label: 'H^+', color: '#ff7a6b', r: 8 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  gel: { label: 'Al(OH)3', color: '#e4e9ee', r: 17 },
  al3: { label: 'Al^3+', color: '#8fb4d8', r: 11 },
};

export default defineExperiment({
  id: 'synthesis-of-alum',
  title: tr('Alum from aluminium foil', '用鋁箔製備明礬'),
  subtitle: tr('Dissolve aluminium in alkali and crystallise potassium aluminium sulfate from the solution.', '把鋁溶於鹼液，再從溶液中結晶出硫酸鋁鉀。'),
  level: 'uni',
  field: 'inorganic',
  topics: ['synthesis', 'stoichiometry'],
  minutes: 120,
  difficulty: 2,
  symbol: 'Al',
  objective: tr('Convert a weighed piece of aluminium foil into crystals of potassium alum, KAl(SO₄)₂·12H₂O, by way of potassium aluminate and aluminium hydroxide, and calculate the percentage yield.', '把一片秤過質量的鋁箔，經由鋁酸鉀和氫氧化鋁，轉變成鉀明礬 KAl(SO₄)₂·12H₂O 的晶體，並計算產率。'),
  theory: [
    tr('Aluminium is a reactive metal protected by a thin, tough film of oxide. Hot potassium hydroxide dissolves the film and then the metal itself, giving the soluble aluminate ion `[Al(OH)4]^-` and hydrogen gas. Acids attack the oxide film much more slowly, which is why the synthesis starts in alkali.', '鋁是活潑的金屬，表面有一層又薄又緻密的氧化膜保護著。熱的氫氧化鉀先溶解這層膜，再溶解金屬本身，生成可溶的鋁酸根離子 `[Al(OH)4]^-` 和氫氣。酸侵蝕氧化膜的速率慢得多，所以這個合成從鹼液開始。'),
    tr('Aluminium hydroxide is **amphoteric**. Adding sulfuric acid to the aluminate first neutralises it to insoluble, gelatinous `Al(OH)3`. More acid then dissolves the hydroxide as `Al^3+`. The same solid dissolves in both excess alkali and excess acid.', '氫氧化鋁具有**兩性**。把硫酸加入鋁酸鹽溶液，先中和成不溶的膠狀 `Al(OH)3`；再加入更多酸，氫氧化物又溶解成 `Al^3+`。同一種固體在過量的鹼和過量的酸中都會溶解。'),
    tr('The solution now holds `K^+`, `Al^3+` and `SO4^2-` ions. On cooling they crystallise together, with twelve water molecules for each aluminium ion, as the **double salt** potassium alum, `KAl(SO4)2.12H2O`. Alum is more than twenty times as soluble in hot water as in ice-cold water, so cooling brings most of it out as colourless octahedral crystals.', '此時溶液中含有 `K^+`、`Al^3+` 和 `SO4^2-` 離子。冷卻時它們一起結晶，每個鋁離子配上十二個水分子，形成**複鹽**鉀明礬 `KAl(SO4)2.12H2O`。明礬在熱水中的溶解度是在冰水中的二十倍以上，所以冷卻後大部分會析出，成為無色的八面體晶體。'),
    tr('Every aluminium atom in the foil can end up in one formula unit of alum, so 1 mol of Al (26.98 g) gives at most 1 mol of alum (474.4 g). The potassium hydroxide and the sulfuric acid are both used in excess.', '鋁箔中的每個鋁原子最後都可以進入一個明礬的化學式單位，所以 1 mol 的 Al（26.98 g）最多生成 1 mol 的明礬（474.4 g）。氫氧化鉀和硫酸都是過量的。'),
  ],
  equations: [
    '2Al(s) + 2KOH(aq) + 6H2O(l) -> 2K[Al(OH)4](aq) + 3H2(g)',
    '2K[Al(OH)4](aq) + H2SO4(aq) -> 2Al(OH)3(s) + K2SO4(aq) + 2H2O(l)',
    '2Al(OH)3(s) + 3H2SO4(aq) -> Al2(SO4)3(aq) + 6H2O(l)',
    'K^+(aq) + Al^3+(aq) + 2SO4^2-(aq) + 12H2O(l) -> KAl(SO4)2.12H2O(s)',
  ],
  safety: [
    tr('Hydrogen is given off while the foil dissolves and forms explosive mixtures with air. Work in a fume cupboard with no flames or sparks nearby.', '鋁箔溶解時會放出氫氣，氫氣與空氣混合會形成爆炸性的混合氣體。要在抽氣櫃中操作，附近不可有火焰或火花。'),
    tr('Potassium hydroxide (2 M) and sulfuric acid (6 M) are corrosive and cause severe burns and eye damage. Wear goggles and gloves; flood any splash with water at once.', '氫氧化鉀（2 M）和硫酸（6 M）具腐蝕性，會造成嚴重灼傷和眼睛傷害。要戴護目鏡和手套；被濺到時立刻用大量的水沖洗。'),
    tr('The neutralisation is strongly exothermic: add the acid slowly with stirring, or the mixture may spit.', '中和反應會放出大量的熱：要邊攪拌邊慢慢加酸，否則混合物可能噴濺。'),
    tr('Ethanol is highly flammable. Use the hotplate, never a Bunsen burner, and keep the wash bottle away from it.', '乙醇高度易燃。要用加熱板，絕對不可用本生燈，洗瓶也要遠離加熱板。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'al', name: tr('Aluminium foil', '鋁箔'), formula: 'Al', color: C.aluminium, form: 'solid' },
    { id: 'koh', name: tr('Potassium hydroxide', '氫氧化鉀'), formula: 'KOH', conc: '2 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'h2so4', name: tr('Sulfuric acid', '硫酸'), formula: 'H2SO4', conc: '6 M', color: C.acid, form: 'solution', hazards: ['corrosive'] },
    { id: 'wash', name: tr('Ethanol–water (1:1)', '乙醇–水（1:1）'), formula: 'C2H5OH', conc: tr('ice-cold', '冰冷'), color: C.water, form: 'liquid', hazards: ['flammable'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['spatula', 'splint-lit'],
  scene: [
    { id: 'balance', kind: 'balance', x: 110, label: tr('Balance', '天平'), state: { reading: '0.00', unit: 'g' } },
    { id: 'boat', kind: 'watchGlass', on: 'balance' },
    { id: 'hotplate', kind: 'hotplate', x: 290, label: tr('Hotplate', '加熱板') },
    { id: 'beaker', kind: 'beaker', on: 'hotplate', scale: 0.9 },
    { id: 'ice', kind: 'iceBath', x: 480, label: tr('Ice bath', '冰浴') },
    { id: 'buchner', kind: 'buchner', x: 680, label: tr('Büchner funnel', '布氏漏斗') },
  ],
  micro: {
    caption: tr('Aluminium metal: a regular lattice of atoms. In air the surface carries a thin film of oxide that protects the metal underneath.', '金屬鋁：原子排列成規則的晶格。在空氣中，表面有一層薄薄的氧化膜，保護底下的金屬。'),
    species: { al: SP.al, k: SP.k, oh: SP.oh },
    init: {},
    lattice: [{ species: 'al', rows: 2, cols: 7 }],
  },
  steps: [
    {
      title: tr('Weigh out about 1 g of aluminium foil', '秤取約 1 g 鋁箔'),
      detail: tr('The watch glass has been tared. Tear the foil into small pieces first: more surface means a faster reaction. Write down the exact mass.', '錶玻璃已經歸零。先把鋁箔撕成小片：表面積越大，反應越快。記下準確的質量。'),
      action: { type: 'add', reagent: 'al', to: 'boat', amount: tr('about 1 g', '約 1 g') },
      effects: [
        { on: 'boat', set: { solid: 0.7, solidKind: 'chunks', solidColor: C.aluminium }, over: 0.7 },
        { on: 'balance', set: { reading: '1.02' }, over: 0.01, delay: 0.7 },
      ],
      observe: tr('Small pieces of shiny foil. The balance reads 1.02 g.', '發亮的小片鋁箔。天平讀數為 1.02 g。'),
      record: [{ label: tr('Mass of aluminium', '鋁的質量'), value: 1.02, unit: 'g' }],
    },
    {
      title: tr('Tip the foil into the beaker on the hotplate', '把鋁箔倒入加熱板上的燒杯'),
      action: { type: 'pour', from: 'boat', to: 'beaker' },
      effects: [
        { on: 'boat', set: { solid: 0 }, over: 0.5 },
        { on: 'beaker', set: { solid: 0.55, solidKind: 'chunks', solidColor: C.aluminium }, over: 0.6 },
        { on: 'balance', set: { reading: '0.00' }, over: 0.01, delay: 0.5 },
      ],
      observe: tr('The pieces of foil lie in the bottom of the 250 mL beaker.', '鋁箔碎片落在 250 mL 燒杯的底部。'),
      settle: 0.8,
    },
    {
      title: tr('In the fume cupboard, add 25 mL of 2 M potassium hydroxide', '在抽氣櫃中，加入 25 mL 2 M 氫氧化鉀'),
      detail: tr('This is 0.050 mol of KOH, a comfortable excess over the 0.038 mol of aluminium.', '這相當於 0.050 mol 的 KOH，比 0.038 mol 的鋁多出不少，足夠過量。'),
      action: { type: 'add', reagent: 'koh', to: 'beaker', amount: '25 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.3, color: C.water }, over: 1 },
        { on: 'beaker', set: { bubbles: 0.3 }, over: 1.2, delay: 1 },
      ],
      observe: tr('Nothing happens for a moment. Then small bubbles begin to rise from the surface of the foil.', '起初沒有任何變化。過了一會兒，鋁箔表面開始冒出小氣泡。'),
      explain: tr('The delay is the time the alkali takes to dissolve the oxide film: `Al2O3 + 2OH^- + 3H2O -> 2[Al(OH)4]^-`. Only then can it reach the metal.', '這段延遲是鹼液溶解氧化膜所需的時間：`Al2O3 + 2OH^- + 3H2O -> 2[Al(OH)4]^-`。之後鹼液才能接觸到金屬。'),
      microAdd: { k: 6, oh: 6 },
      safety: tr('Potassium hydroxide is corrosive. Hydrogen is being produced: no flames.', '氫氧化鉀具腐蝕性。正在產生氫氣：不可有火焰。'),
    },
    {
      title: tr('Identify the gas and the precaution it needs', '辨認氣體和所需的防護措施'),
      action: {
        type: 'choose',
        prompt: tr('A colourless gas is bubbling off the aluminium. What is it, and what precaution does it call for?', '鋁的表面冒出無色的氣體。這是什麼氣體？需要採取什麼防護措施？'),
        options: [
          tr('Oxygen from the water: keep the ethanol well away', '來自水的氧氣：要讓乙醇離得遠遠的'),
          tr('Carbon dioxide: no special precaution is needed', '二氧化碳：不需要特別的防護措施'),
          tr('Hydrogen: fume cupboard, with no flames or sparks nearby', '氫氣：在抽氣櫃中操作，附近不可有火焰或火花'),
          tr('Steam: the alkali is boiling the water', '水蒸氣：鹼液使水沸騰'),
        ],
        answer: 2,
        feedback: [tr('Aluminium is being oxidised, so something must be reduced. Water is reduced, and that does not give oxygen.', '鋁被氧化，所以一定有物質被還原。被還原的是水，而這不會產生氧氣。'), tr('There is no carbon in the reactants.', '反應物中沒有碳。'), null, tr('The mixture is barely warm. The bubbles form on the metal, where the reaction takes place.', '混合物只是微溫。氣泡是在金屬表面產生的，也就是反應發生的地方。')],
      },
      explain: tr('Aluminium is oxidised from 0 to +3 and the hydrogen of water is reduced from +1 to 0: `2Al + 2OH^- + 6H2O -> 2[Al(OH)4]^- + 3H2`. One gram of foil gives about 1.4 dm³ of hydrogen.', '鋁從 0 被氧化到 +3，水中的氫從 +1 被還原到 0：`2Al + 2OH^- + 6H2O -> 2[Al(OH)4]^- + 3H2`。一克鋁箔大約產生 1.4 dm³ 的氫氣。'),
    },
    {
      title: tr('Switch on the hotplate and warm gently until the fizzing stops', '打開加熱板，溫和加熱到不再冒泡'),
      detail: tr('Click the hotplate. Keep the heat low: the reaction speeds up as it warms and can froth over. It takes about 15 minutes.', '點一下加熱板。火力要小：溫度升高後反應加快，泡沫可能溢出。大約需要 15 分鐘。'),
      action: { type: 'tap', item: 'hotplate' },
      effects: [
        { on: 'hotplate', set: { on: 1 }, over: 0.4 },
        { on: 'beaker', set: { bubbles: 1, foam: 0.35, foamColor: '#c9ced3', vapor: 0.2 }, over: 0.8, delay: 0.2 },
        { on: 'beaker', set: { solid: 0, color: GREY, turbidity: 0.55, turbidityColor: SPECKS }, over: 2, delay: 0.6 },
        { on: 'beaker', set: { bubbles: 0, foam: 0, vapor: 0, level: 0.28 }, over: 0.7, delay: 2.7 },
        { on: 'hotplate', set: { on: 0 }, over: 0.3, delay: 3.1 },
      ],
      observe: tr('The foil fizzes vigorously and froths, then disappears. A murky dark grey liquid is left, with fine black specks floating in it.', '鋁箔劇烈冒泡、起泡沫，然後消失。留下混濁的深灰色液體，裡面漂著細小的黑色顆粒。'),
      equation: '2Al(s) + 2KOH(aq) + 6H2O(l) -> 2K[Al(OH)4](aq) + 3H2(g)',
      explain: tr('The aluminium is now in solution as the aluminate ion. The dark specks are impurities that do not dissolve in alkali: iron, silicon and other alloying elements in the foil.', '鋁現在以鋁酸根離子的形式存在於溶液中。黑色顆粒是不溶於鹼液的雜質：鋁箔中的鐵、矽和其他合金元素。'),
      micro: {
        caption: tr('Each aluminium atom has lost three electrons and is surrounded by four hydroxide ions as `[Al(OH)4]^-`. The electrons went to water molecules, which released hydrogen.', '每個鋁原子失去三個電子，周圍有四個氫氧根離子，成為 `[Al(OH)4]^-`。電子交給了水分子，水分子放出氫氣。'),
        species: { ate: SP.ate, k: SP.k, oh: SP.oh, h2: SP.h2 },
        init: { ate: 5, k: 6, oh: 1, h2: 7 },
      },
    },
    {
      title: tr('Filter the warm mixture through the Büchner funnel', '用布氏漏斗過濾溫熱的混合物'),
      detail: tr('Switch on the vacuum, wet the paper, and pour the mixture down a glass rod onto the middle of the paper. Rinse the beaker with a few millilitres of water.', '打開抽氣，潤濕濾紙，把混合物沿著玻璃棒倒在濾紙中央。用幾毫升水沖洗燒杯。'),
      action: { type: 'pour', from: 'beaker', to: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 1 }, over: 0.2 },
        { on: 'beaker', set: { level: 0, turbidity: 0, color: C.water }, over: 0.9 },
        { on: 'buchner', set: { pour: 0.8, pourColor: GREY, flow: 1 }, over: 0.7 },
        { on: 'buchner', set: { residue: 0.3, residueColor: SPECKS }, over: 1.2, delay: 0.5 },
        { on: 'buchner', set: { pour: 0, level: 0.34, color: C.water }, over: 1.8, delay: 0.8 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.7 },
        { sfx: 'whoosh' },
      ],
      observe: tr('A thin layer of black residue stays on the paper. The filtrate in the flask is clear and colourless.', '濾紙上留下一薄層黑色濾渣。抽濾瓶中的濾液澄清無色。'),
      explain: tr('The product is in the filtrate, as dissolved potassium aluminate. The residue is discarded.', '產物在濾液中，是溶解的鋁酸鉀。濾渣則丟棄。'),
    },
    {
      title: tr('Pour the filtrate back into the rinsed beaker', '把濾液倒回洗淨的燒杯'),
      detail: tr('Click the Büchner flask. Release the vacuum before you switch off the pump, then rinse the flask and fit a fresh filter paper ready for the crystals.', '點一下抽濾瓶。先解除真空，再關掉抽氣幫浦；然後沖洗抽濾瓶，換上新的濾紙，準備過濾晶體。'),
      action: { type: 'tap', item: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 0 }, over: 0.2 },
        { on: 'buchner', set: { level: 0, residue: 0 }, over: 1 },
        { on: 'beaker', set: { level: 0.3, color: C.water }, over: 1, delay: 0.3 },
      ],
      observe: tr('The clear, colourless filtrate is back in the beaker. The funnel is clean.', '澄清無色的濾液回到燒杯中。漏斗已清洗乾淨。'),
    },
    {
      title: tr('Add 20 mL of 6 M sulfuric acid slowly, with stirring', '邊攪拌邊慢慢加入 20 mL 6 M 硫酸'),
      detail: tr('Add it a few millilitres at a time. The neutralisation gives out a lot of heat.', '每次加幾毫升。中和反應會放出大量的熱。'),
      hints: [tr('The solution is strongly alkaline and holds the aluminium as `[Al(OH)4]^-`. It must be made acidic to give `Al^3+` and to supply the sulfate.', '溶液是強鹼性的，鋁以 `[Al(OH)4]^-` 的形式存在。必須使溶液變成酸性，才能得到 `Al^3+`，同時提供硫酸根。')],
      action: { type: 'add', reagent: 'h2so4', to: 'beaker', amount: '20 mL' },
      effects: [
        { on: 'beaker', set: { level: 0.5, turbidity: 1, turbidityColor: GEL, color: 'rgba(236,240,243,0.75)', stir: 0.7, vapor: 0.25, temp: 70 }, over: 1.4 },
        { on: 'beaker', set: { stir: 0, turbidity: 0.75 }, over: 1, delay: 1.6 },
      ],
      observe: tr('A thick, white, gelatinous precipitate forms at once. As the rest of the acid goes in it thins out, but lumps of white solid remain. The beaker becomes hot.', '立刻產生濃稠的白色膠狀沉澱。其餘的酸加入後，沉澱變稀，但仍有白色固體的團塊。燒杯變燙。'),
      equation: '2K[Al(OH)4](aq) + H2SO4(aq) -> 2Al(OH)3(s) + K2SO4(aq) + 2H2O(l)',
      safety: tr('6 M sulfuric acid is corrosive and the mixture gets hot. Add slowly; goggles and gloves.', '6 M 硫酸具腐蝕性，混合物會變燙。要慢慢加，並戴護目鏡和手套。'),
      micro: {
        caption: tr('Hydrogen ions from the acid remove one hydroxide from each aluminate ion. The neutral `Al(OH)3` that is left is insoluble and comes out as a gel.', '酸提供的氫離子從每個鋁酸根離子上移走一個氫氧根。留下的中性 `Al(OH)3` 不溶於水，以凝膠的形式析出。'),
        species: { ate: SP.ate, h: SP.h, k: SP.k, so4: SP.so4, gel: SP.gel },
        init: { ate: 5, h: 5, k: 5, so4: 3 },
        rules: [{ a: 'ate', b: 'h', out: ['gel'] }],
        sink: ['gel'],
      },
    },
    {
      title: tr('Explain the white precipitate', '解釋白色沉澱'),
      action: {
        type: 'choose',
        prompt: tr('What is the white gelatinous solid, and why does it dissolve as more acid is added?', '白色膠狀固體是什麼？為什麼加入更多酸之後會溶解？'),
        options: [
          tr('Aluminium hydroxide: it is amphoteric, so excess acid converts it to soluble `Al^3+`', '氫氧化鋁：它具有兩性，所以過量的酸使它變成可溶的 `Al^3+`'),
          tr('Potassium sulfate: it dissolves once the mixture is diluted', '硫酸鉀：混合物稀釋後就溶解了'),
          tr('Aluminium metal re-forming: the acid then dissolves it with fizzing', '重新生成的金屬鋁：之後被酸溶解並冒泡'),
          tr('Alum: it melts in the heat of the reaction', '明礬：被反應放出的熱熔化了'),
        ],
        answer: 0,
        feedback: [null, tr('Potassium sulfate is soluble in this volume of water and is crystalline, not gelatinous.', '硫酸鉀在這麼多的水中是可溶的，而且是晶體，不是膠狀。'), tr('Nothing here could reduce aluminium back to the metal, and there is no fizzing.', '這裡沒有任何物質能把鋁還原成金屬，而且也沒有冒泡。'), tr('Alum is soluble in the hot solution and only crystallises on cooling. A gelatinous solid is typical of a metal hydroxide.', '明礬可溶於熱的溶液，要冷卻才會結晶。膠狀固體是金屬氫氧化物的典型特徵。')],
      },
      explain: tr('`Al(OH)3` reacts with alkali to give `[Al(OH)4]^-` and with acid to give `Al^3+`: `Al(OH)3 + 3H^+ -> Al^3+ + 3H2O`. Passing from one to the other, the solution must go through the point where the hydroxide precipitates.', '`Al(OH)3` 與鹼反應生成 `[Al(OH)4]^-`，與酸反應生成 `Al^3+`：`Al(OH)3 + 3H^+ -> Al^3+ + 3H2O`。從前者變成後者，溶液必然會經過氫氧化物沉澱的那一點。'),
    },
    {
      title: tr('Warm and stir on the hotplate until the solution is clear', '在加熱板上加熱並攪拌，直到溶液澄清'),
      detail: tr('Click the hotplate. A few minutes of gentle heating is enough. Do not boil the solution down, or the crystals will come out too fast and trap impurities.', '點一下加熱板。溫和加熱幾分鐘就夠了。不可把溶液煮到濃縮，否則晶體析出太快，會把雜質包在裡面。'),
      action: { type: 'tap', item: 'hotplate' },
      effects: [
        { on: 'hotplate', set: { on: 1, stir: 1 }, over: 0.3 },
        { on: 'beaker', set: { stir: 0.9, turbidity: 0, color: C.water, vapor: 0.3, temp: 80 }, over: 2.2, delay: 0.3 },
        { on: 'beaker', set: { stir: 0, vapor: 0.1 }, over: 0.5, delay: 2.7 },
        { on: 'hotplate', set: { on: 0, stir: 0 }, over: 0.3, delay: 2.8 },
      ],
      observe: tr('The last of the white solid dissolves. The solution is clear and colourless.', '最後一點白色固體也溶解了。溶液澄清無色。'),
      equation: '2Al(OH)3(s) + 3H2SO4(aq) -> Al2(SO4)3(aq) + 6H2O(l)',
      micro: {
        caption: tr('The hot solution holds `K^+`, `Al^3+` and `SO4^2-` ions in the ratio 1 : 1 : 2 that alum needs, plus some extra acid.', '熱溶液中含有 `K^+`、`Al^3+` 和 `SO4^2-` 離子，比例正是明礬所需的 1 : 1 : 2，另外還有一些過量的酸。'),
        species: { k: SP.k, al3: SP.al3, so4: SP.so4, h: SP.h },
        init: { k: 5, al3: 5, so4: 10, h: 3 },
      },
    },
    {
      title: tr('Stand the beaker in the ice bath', '把燒杯放入冰浴'),
      action: { type: 'place', item: 'beaker', at: 'ice', how: 'in' },
      effects: [
        { on: 'beaker', set: { label: tr('Beaker', '燒杯') }, over: 0.01 },
        { on: 'beaker', set: { vapor: 0 }, over: 0.5 },
      ],
      observe: tr('The hot beaker sits in ice and water.', '熱燒杯浸在冰水中。'),
      settle: 0.5,
    },
    {
      title: tr('Leave the solution to cool for 20 minutes', '讓溶液冷卻 20 分鐘'),
      detail: tr('Do not stir. If no crystals appear, scratch the inside of the beaker with a glass rod to start them off.', '不要攪拌。如果沒有晶體出現，用玻璃棒刮一刮燒杯內壁，引發結晶。'),
      action: { type: 'wait', label: tr('Cool for 20 minutes', '冷卻 20 分鐘') },
      effects: [
        { on: 'beaker', set: { temp: 4, frost: 0.4 }, over: 1.5 },
        { on: 'beaker', set: { solid: 0.95, solidKind: 'crystals', solidColor: ALUM }, over: 2.4, delay: 0.5 },
      ],
      observe: tr('Colourless, glassy crystals grow from the bottom of the beaker until they fill a good part of the liquid. Many have the shape of an octahedron.', '無色、玻璃般的晶體從燒杯底部長出來，直到占去液體的一大部分。許多晶體呈八面體形。'),
      equation: 'K^+(aq) + Al^3+(aq) + 2SO4^2-(aq) + 12H2O(l) -> KAl(SO4)2.12H2O(s)',
      explain: tr('The solubility of alum falls from over 100 g per 100 g of water near boiling to about 6 g at 0 °C, so most of it crystallises. Each `Al^3+` and `K^+` ion is surrounded by six water molecules in the crystal.', '明礬的溶解度從接近沸騰時每 100 g 水超過 100 g，降到 0 °C 時的約 6 g，所以大部分會結晶析出。在晶體中，每個 `Al^3+` 和 `K^+` 離子周圍都有六個水分子。'),
      micro: {
        caption: tr('On cooling the ions pack into the alum lattice: one `K^+` and one `Al^3+` for every two `SO4^2-`, each cation carrying six water molecules (not shown).', '冷卻時，離子堆積成明礬的晶格：每兩個 `SO4^2-` 配一個 `K^+` 和一個 `Al^3+`，每個陽離子帶著六個水分子（圖中未畫出）。'),
        species: { k: SP.k, al3: SP.al3, so4: SP.so4, h: SP.h },
        init: { k: 1, al3: 1, so4: 3, h: 3 },
        lattice: [{ species: 'so4', rows: 1, cols: 6 }, { species: 'al3', rows: 1, cols: 3 }, { species: 'k', rows: 1, cols: 3 }],
        speed: 0.7,
      },
    },
    {
      title: tr('Switch on the vacuum, swirl the cold mixture and pour it into the Büchner funnel', '打開抽氣，搖晃冷卻的混合物，倒入布氏漏斗'),
      detail: tr('Use a little of the filtrate to rinse the last crystals out of the beaker. Water would dissolve them.', '用少量濾液把燒杯中最後的晶體沖出來。用水會把晶體溶掉。'),
      action: { type: 'pour', from: 'beaker', to: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 1 }, over: 0.2 },
        { on: 'beaker', set: { level: 0, solid: 0, frost: 0 }, over: 0.9 },
        { on: 'buchner', set: { pour: 0.9, pourColor: WASH, flow: 1 }, over: 0.7 },
        { on: 'buchner', set: { residue: 0.95, residueColor: ALUM }, over: 1.4, delay: 0.5 },
        { on: 'buchner', set: { pour: 0, level: 0.36, color: C.water }, over: 1.8, delay: 0.8 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.7 },
        { sfx: 'whoosh' },
      ],
      observe: tr('The liquid is pulled through and a thick cake of white, sparkling crystals is left on the paper.', '液體被抽走，濾紙上留下一層厚厚的、閃閃發亮的白色晶體濾餅。'),
    },
    {
      title: tr('Wash the crystals with two 10 mL portions of ice-cold ethanol–water', '用冰冷的乙醇–水洗滌晶體兩次，每次 10 mL'),
      detail: tr('Release the vacuum, cover the crystals with the wash liquid, then suck dry. After the second wash, draw air through for 10 minutes.', '先解除真空，用洗滌液蓋過晶體，再抽乾。第二次洗滌後，繼續抽氣 10 分鐘。'),
      hints: [tr('The wash must carry away the acidic mother liquor without dissolving much of the product.', '洗滌液必須能帶走酸性的母液，又不會溶解太多產物。')],
      action: { type: 'add', reagent: 'wash', to: 'buchner', amount: '2 × 10 mL' },
      effects: [
        { on: 'buchner', set: { pour: 0.5, pourColor: WASH, flow: 1 }, over: 0.6 },
        { on: 'buchner', set: { pour: 0, level: 0.46 }, over: 1.4, delay: 0.7 },
        { on: 'buchner', set: { flow: 0 }, over: 0.3, delay: 2.1 },
        { on: 'buchner', set: { on: 0 }, over: 0.3, delay: 2.6 },
      ],
      observe: tr('The washings run through. The crystals turn from wet and glassy to a dry, free-running white solid.', '洗液流過濾餅。晶體從濕潤而像玻璃的樣子，變成乾燥、不結塊的白色固體。'),
      explain: tr('Alum is much less soluble in aqueous ethanol than in water, and ethanol evaporates quickly, so the crystals dry in the air stream.', '明礬在乙醇水溶液中的溶解度比在水中小得多，而且乙醇揮發得快，所以晶體在氣流中就能乾燥。'),
      wrong: [
        { if: 'add:water>buchner', say: tr('Alum is fairly soluble in water, so a water wash would carry product through the filter. Use the cold ethanol–water mixture.', '明礬在水中的溶解度不小，用水洗會讓產物穿過濾紙流走。請用冷的乙醇–水混合液。') },
      ],
    },
    {
      title: tr('Scrape the dry crystals onto the tared watch glass and weigh them', '把乾燥的晶體刮到已歸零的錶玻璃上並秤重'),
      action: { type: 'use', tool: 'spatula', on: 'buchner' },
      effects: [
        { on: 'buchner', set: { residue: 0 }, over: 0.8 },
        { on: 'boat', set: { solid: 1, solidKind: 'crystals', solidColor: ALUM }, over: 0.8, delay: 0.5 },
        { on: 'balance', set: { reading: '12.74' }, over: 0.01, delay: 1.3 },
      ],
      observe: tr('Colourless crystals of potassium alum. The balance reads 12.74 g.', '無色的鉀明礬晶體。天平讀數為 12.74 g。'),
      record: [{ label: tr('Mass of alum', '明礬的質量'), value: 12.74, unit: 'g' }],
    },
    {
      title: tr('Calculate the theoretical yield', '計算理論產量'),
      action: {
        type: 'input',
        prompt: tr('You started with 1.02 g of aluminium (A = 26.98). What mass of `KAl(SO4)2.12H2O` (M = 474.4 g mol⁻¹) could be formed?', '你一開始取用 1.02 g 的鋁（A = 26.98）。可以生成多少質量的 `KAl(SO4)2.12H2O`（M = 474.4 g mol⁻¹）？'),
        answer: theoretical,
        tolerance: 0.02,
        unit: 'g',
        solution: tr('Moles of Al = 1.02 ÷ 26.98 = 0.0378 mol. Each mole of Al gives one mole of alum, so the theoretical yield = 0.0378 × 474.4 = 17.9 g. One gram of foil can make nearly eighteen grams of crystals because most of the mass of alum is sulfate and water.', 'Al 的莫耳數 = 1.02 ÷ 26.98 = 0.0378 mol。每莫耳 Al 生成一莫耳明礬，所以理論產量 = 0.0378 × 474.4 = 17.9 g。一克鋁箔能製得將近十八克晶體，是因為明礬的質量大部分來自硫酸根和水。'),
      },
    },
    {
      title: tr('Calculate the percentage yield', '計算產率'),
      action: {
        type: 'input',
        prompt: tr('You obtained 12.74 g of alum. What is the percentage yield?', '你得到 12.74 g 明礬。產率是多少？'),
        answer: (d) => (d['Mass of alum'] / theoretical(d)) * 100,
        tolerance: 0.02,
        unit: '%',
        solution: tr('Percentage yield = 12.74 ÷ 17.9 × 100 = 71 %.', '產率 = 12.74 ÷ 17.9 × 100 = 71 %。'),
      },
    },
    {
      title: tr('Account for the missing product', '說明損失的產物到哪裡去了'),
      action: {
        type: 'choose',
        prompt: tr('About 29 % of the possible alum was not collected. Where did most of it go?', '大約有 29 % 的明礬沒有收集到。其中大部分到哪裡去了？'),
        options: [
          tr('It left as hydrogen gas in the first step', '在第一個步驟中變成氫氣逸出'),
          tr('It stayed on the first filter paper as the black residue', '留在第一張濾紙上，成為黑色濾渣'),
          tr('It was destroyed by the excess sulfuric acid', '被過量的硫酸破壞了'),
          tr('It stayed dissolved in the cold filtrate and washings', '仍溶解在冷的濾液和洗液中'),
        ],
        answer: 3,
        feedback: [tr('Hydrogen carries away no aluminium.', '氫氣不會帶走任何鋁。'), tr('The residue weighed only a few milligrams and was mostly not aluminium.', '濾渣只有幾毫克重，而且大部分不是鋁。'), tr('Alum is stable in dilute sulfuric acid. The excess acid in fact stops `Al(OH)3` from forming again.', '明礬在稀硫酸中很穩定。過量的酸其實能防止 `Al(OH)3` 再度生成。'), null],
      },
      explain: tr('Even at 0 °C about 6 g of alum dissolves in 100 g of water, so the 40 mL or so of mother liquor keeps back two to three grams. Small amounts are also lost on the glassware and in the wash. Leaving the filtrate to evaporate slowly would give a second crop.', '即使在 0 °C，每 100 g 水仍能溶解約 6 g 明礬，所以約 40 mL 的母液中留住了兩到三克。也有少量損失在玻璃器皿上和洗液中。讓濾液慢慢蒸發，可以得到第二批晶體。'),
    },
  ],
  wrong: [
    { if: 'use:splint-lit>*', say: tr('No flames here. The beaker is giving off hydrogen, and ethanol is on the bench. The fume cupboard carries the gas away safely.', '這裡不可有火焰。燒杯正在放出氫氣，實驗桌上還有乙醇。抽氣櫃會把氣體安全地排走。') },
    { if: 'add:h2so4>*', say: tr('The acid goes into the clear filtrate in the beaker, after the foil has dissolved and the residue has been filtered off.', '要等鋁箔溶解、濾去濾渣之後，才把酸加入燒杯中澄清的濾液。') },
    { if: 'add:koh>*', say: tr('Potassium hydroxide is added once, to the foil in the beaker.', '氫氧化鉀只加一次，加到燒杯中的鋁箔上。') },
    { if: 'drag:beaker>ice', say: tr('Cool the solution only when it is acidic, hot and perfectly clear. Otherwise impurities or aluminium hydroxide end up in the crystals.', '溶液必須是酸性、熱的而且完全澄清，才可以冷卻。否則雜質或氫氧化鋁會混進晶體中。') },
    { if: 'add:water>*', say: tr('Extra water keeps more alum in solution and lowers the yield. Use only the amounts in the procedure.', '多加水會讓更多明礬留在溶液中，使產率降低。只使用步驟中規定的量。') },
  ],
  summary: [
    tr('Aluminium dissolves in hot potassium hydroxide to give the aluminate ion `[Al(OH)4]^-` and hydrogen: fume cupboard, no flames.', '鋁溶於熱的氫氧化鉀，生成鋁酸根離子 `[Al(OH)4]^-` 和氫氣：要在抽氣櫃中操作，不可有火焰。'),
    tr('Aluminium hydroxide is amphoteric: acid precipitates it from the aluminate, and more acid dissolves it as `Al^3+`.', '氫氧化鋁具有兩性：酸使它從鋁酸鹽溶液中沉澱出來，更多的酸又使它溶解成 `Al^3+`。'),
    tr('Alum, `KAl(SO4)2.12H2O`, is a double salt that crystallises on cooling because its solubility falls steeply with temperature.', '明礬 `KAl(SO4)2.12H2O` 是一種複鹽，因為溶解度隨溫度降低而急遽減小，所以冷卻時會結晶。'),
    tr('1 mol of Al gives 1 mol of alum: 1.02 g of foil could give 17.9 g, and 12.74 g is a yield of 71 %.', '1 mol 的 Al 生成 1 mol 的明礬：1.02 g 鋁箔最多可得 17.9 g，實際得到 12.74 g，產率為 71 %。'),
    tr('Most of the loss is product left dissolved in the mother liquor; wash crystals with a cold solvent in which they are poorly soluble.', '損失的產物大多仍溶在母液中；洗滌晶體時，要用晶體不易溶解的冷溶劑。'),
  ],
  cover: 12,
});
