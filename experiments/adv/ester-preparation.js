// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const FOAM = '#f4f6f8';

/**
 * Particle view of the esterification equilibrium. Forward and reverse chances are in the ratio 4 : 1, as Kc is about 4.
 * @param {string} caption @param {number} rate @param {number} speed @param {boolean} catalyst
 * @returns {import('../../src/types').MicroDef}
 */
const equilibrium = (caption, rate, speed, catalyst) => ({
  caption,
  speed,
  medium: 'none',
  species: {
    ol: { label: 'EtOH', color: '#8fd0a8', r: 13 },
    ac: { label: 'CH3COOH', color: '#ff8d7a', r: 16 },
    es: { label: tr('ester', '酯'), color: '#ffd76e', r: 17 },
    w: { label: 'H2O', color: '#bfe2ff', r: 9 },
    h: { label: 'H^+', color: '#ff5a4a', r: 7 },
  },
  init: { ol: 10, ac: 10, h: catalyst ? 4 : 0 },
  rules: [
    { a: 'ac', b: 'ol', out: ['es', 'w'], p: 0.8 * rate },
    { a: 'es', b: 'w', out: ['ac', 'ol'], p: 0.2 * rate },
  ],
});

export default defineExperiment({
  id: 'ester-preparation',
  title: tr('Preparing an ester', '酯的製備'),
  subtitle: tr('Warm ethanol and ethanoic acid with an acid catalyst, then pick out ethyl ethanoate by its layer and smell.', '在酸催化劑存在下加熱乙醇和乙酸，再從分層和氣味辨認出乙酸乙酯。'),
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'equilibrium'],
  minutes: 35,
  difficulty: 2,
  symbol: 'Es',
  objective: tr('Make a small sample of ethyl ethanoate from ethanol and ethanoic acid, compare the result with and without concentrated sulfuric acid, and explain the roles of the catalyst and of the equilibrium.', '由乙醇和乙酸製備少量的乙酸乙酯，比較有無濃硫酸時的結果，並解釋催化劑和平衡所扮演的角色。'),
  theory: [
    tr('A carboxylic acid and an alcohol react to form an **ester** and water. The reaction is called esterification, or condensation, because a small molecule (water) is lost as the two join. Ethanoic acid and ethanol give **ethyl ethanoate**: the alcohol supplies the first part of the name and the acid the second.', '羧酸與醇反應生成**酯**和水。這個反應稱為酯化，也稱為縮合，因為兩個分子結合時會脫去一個小分子（水）。乙酸和乙醇生成**乙酸乙酯**：名稱的前半來自酸，後半來自醇（英文名稱 ethyl ethanoate 的順序正好相反）。'),
    tr('The reaction is slow and **reversible**. For ethanol and ethanoic acid `Kc` is about 4, so equal amounts of the two reactants reach equilibrium with only about two thirds converted to ester.', '這個反應很慢，而且是**可逆**的。乙醇與乙酸反應的 `Kc` 約為 4，所以兩種反應物等量時，達到平衡只有約三分之二轉變成酯。'),
    tr('A few drops of concentrated sulfuric acid act as a **catalyst**: `H^+` ions protonate the acid group and make it far easier for the alcohol to attack. A catalyst speeds up the forward and reverse reactions equally, so it brings the mixture to equilibrium sooner but does not change `Kc`. Concentrated sulfuric acid also binds some of the water formed, which helps the yield a little.', '幾滴濃硫酸可作為**催化劑**：`H^+` 離子使羧基質子化，讓醇更容易進攻。催化劑使正反應和逆反應加快的程度相同，所以能讓混合物更快達到平衡，但不會改變 `Kc`。濃硫酸還會結合一部分生成的水，對產率略有幫助。'),
    tr('Small esters are volatile liquids with sweet, fruity smells. They do not mix well with water and are less dense, so the ester floats as an oily layer when the mixture is poured into sodium carbonate solution. The carbonate neutralises the left-over acids, whose sharp smell would otherwise mask the ester.', '小分子的酯是易揮發的液體，有香甜的水果氣味。它們不易與水混合，密度也比水小，所以把混合物倒入碳酸鈉溶液時，酯會浮在上面形成油狀層。碳酸鈉會中和剩餘的酸，否則酸的刺鼻氣味會蓋過酯的香味。'),
  ],
  equations: [
    'CH3COOH + CH3CH2OH <=> CH3COOCH2CH3 + H2O',
    '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
    'H2SO4(aq) + Na2CO3(aq) -> Na2SO4(aq) + H2O(l) + CO2(g)',
  ],
  safety: [
    tr('Concentrated sulfuric acid is highly corrosive: add it one drop at a time, wear gloves and goggles, and flood any splash on skin with water at once.', '濃硫酸具強腐蝕性：一次只加一滴，戴手套和護目鏡；皮膚被濺到時，立刻用大量清水沖洗。'),
    tr('Glacial ethanoic acid is corrosive and flammable, with a choking vapour. Keep the bottle stoppered and work in a well-ventilated lab.', '冰醋酸具腐蝕性且易燃，蒸氣嗆鼻。瓶子要蓋好，並在通風良好的實驗室操作。'),
    tr('Ethanol and ethyl ethanoate are highly flammable: heat only with hot water from a kettle or an electric bath, with no flames in the room.', '乙醇和乙酸乙酯高度易燃：只能用快煮壺燒的熱水或電熱水浴加熱，室內不可有火焰。'),
    tr('Smell the product by wafting the vapour towards your nose with your hand. Never sniff directly from the beaker.', '聞產物的氣味時，要用手把蒸氣搧向鼻子。絕對不可直接對著燒杯聞。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'ethanol', name: tr('Ethanol', '乙醇'), formula: 'CH3CH2OH', color: 'rgba(226,236,240,0.24)', form: 'liquid', hazards: ['flammable'] },
    { id: 'acid', name: tr('Glacial ethanoic acid', '冰醋酸'), formula: 'CH3COOH', color: 'rgba(220,232,240,0.26)', form: 'liquid', hazards: ['corrosive', 'flammable'] },
    { id: 'h2so4', name: tr('Concentrated sulfuric acid', '濃硫酸'), formula: 'H2SO4', conc: '18 M', color: 'rgba(226,226,210,0.4)', form: 'drops', hazards: ['corrosive'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 96, props: { slots: 3 } },
    { id: 'tA', kind: 'boilingTube', on: 'rack', label: tr('Tube A', '試管 A'), props: { slot: 0, of: 3 } },
    { id: 'tB', kind: 'boilingTube', on: 'rack', label: tr('B: no catalyst', 'B：無催化劑'), props: { slot: 2, of: 3 }, state: { level: 0.28, color: C.water } },
    { id: 'bath', kind: 'waterBath', x: 286, scale: 0.85, label: tr('Water bath, 70 °C', '70 °C 水浴'), state: { temp: 70 } },
    { id: 'bkA', kind: 'beaker', x: 450, scale: 0.72, label: 'Na2CO3(aq) A', state: { level: 0.45, color: C.base } },
    { id: 'bkB', kind: 'beaker', x: 542, scale: 0.72, label: 'Na2CO3(aq) B', state: { level: 0.45, color: C.base } },
  ],
  micro: {
    caption: tr('Tube A: the reactant molecules, before any catalyst is added.', '試管 A：加入催化劑之前的反應物分子。'),
    medium: 'none',
    speed: 0.7,
    species: {
      ol: { label: 'EtOH', color: '#8fd0a8', r: 13 },
      ac: { label: 'CH3COOH', color: '#ff8d7a', r: 16 },
    },
    init: {},
  },
  steps: [
    {
      title: tr('Put 2 mL of ethanol into boiling tube A', '在大試管 A 中加入 2 mL 乙醇'),
      detail: tr('Tube B already holds 2 mL of ethanol and 2 mL of ethanoic acid. It is the control and will get no catalyst.', '試管 B 中已裝有 2 mL 乙醇和 2 mL 乙酸。它是對照組，不加催化劑。'),
      action: { type: 'add', reagent: 'ethanol', to: 'tA', amount: '2 mL' },
      effects: [{ on: 'tA', set: { level: 0.14, color: C.water }, over: 0.8 }],
      observe: tr('A colourless liquid.', '無色的液體。'),
      microAdd: { ol: 10 },
    },
    {
      title: tr('Add 2 mL of glacial ethanoic acid to tube A', '在試管 A 中加入 2 mL 冰醋酸'),
      detail: tr('"Glacial" means pure, water-free ethanoic acid. Water is a product of the reaction, so the less there is at the start the better.', '「冰醋酸」是指不含水的純乙酸。水是這個反應的產物，所以一開始的水越少越好。'),
      action: { type: 'add', reagent: 'acid', to: 'tA', amount: '2 mL' },
      effects: [{ on: 'tA', set: { level: 0.28 }, over: 0.8 }],
      observe: tr('The two liquids mix completely. The tube smells sharply of vinegar.', '兩種液體完全互溶。試管散發出強烈的醋酸味。'),
      safety: tr('Glacial ethanoic acid burns skin and its vapour stings the eyes and nose.', '冰醋酸會灼傷皮膚，它的蒸氣會刺痛眼睛和鼻子。'),
      microAdd: { ac: 10 },
    },
    {
      title: tr('Add 5 drops of concentrated sulfuric acid to tube A and swirl', '在試管 A 中加入 5 滴濃硫酸並搖晃'),
      detail: tr('Add the acid drop by drop down the side of the tube. Mixing gives out heat.', '沿著試管壁一滴一滴地加入。混合時會放熱。'),
      hints: [tr('The reaction between an acid and an alcohol is very slow on its own. What speeds it up?', '酸和醇之間的反應本身非常慢。什麼能讓它加快？')],
      action: { type: 'add', reagent: 'h2so4', to: 'tA', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'tA', set: { level: 0.3, stir: 0.8, vapor: 0.2 }, over: 0.5 },
        { on: 'tA', set: { stir: 0, vapor: 0 }, over: 1, delay: 1.2 },
      ],
      observe: tr('The mixture stays colourless and the tube becomes warm.', '混合物仍然無色，試管變熱。'),
      explain: tr('Sulfuric acid supplies `H^+` ions, the catalyst. Its reaction with the traces of water present is exothermic.', '硫酸提供 `H^+` 離子，也就是催化劑。它與混合物中微量的水作用時會放熱。'),
      safety: tr('Concentrated sulfuric acid causes severe burns. Wipe the bottle and replace its cap straight away.', '濃硫酸會造成嚴重灼傷。立刻把瓶子擦乾淨並蓋回瓶蓋。'),
      micro: equilibrium(tr('Tube A, cold: `H^+` ions from the catalyst are present, but at room temperature few collisions between acid and alcohol succeed.', '試管 A，未加熱：催化劑提供的 `H^+` 離子已經存在，但在室溫下，酸與醇之間的碰撞很少能成功反應。'), 0.03, 0.7, true),
      wrong: [{ if: 'add:h2so4>tB', say: tr('Tube B is the control: it must have exactly the same contents as A except for the catalyst.', '試管 B 是對照組：除了沒有催化劑之外，內容物必須與 A 完全相同。') }],
    },
    {
      title: tr('Stand tube A in the hot water bath', '將試管 A 放入熱水浴中'),
      detail: tr('Drag the tube into the bath. Hot water is the safe way to heat flammable liquids.', '把試管拖曳到水浴中。用熱水加熱是加熱易燃液體的安全方法。'),
      action: { type: 'place', item: 'tA', at: 'bath' },
      effects: [{ on: 'tA', set: { vapor: 0.1 }, over: 1.2, delay: 0.5 }],
      observe: tr('Tube A stands in water at about 70 °C.', '試管 A 放在約 70 °C 的水中。'),
    },
    {
      title: tr('Stand tube B in the water bath as well', '把試管 B 也放入水浴中'),
      detail: tr('For a fair comparison both tubes must be at the same temperature for the same time.', '為了公平比較，兩支試管必須在相同的溫度下放置相同的時間。'),
      action: { type: 'place', item: 'tB', at: 'bath' },
      effects: [{ on: 'tB', set: { vapor: 0.1 }, over: 1.2, delay: 0.5 }],
      observe: tr('Both tubes are warming side by side.', '兩支試管並排加熱中。'),
    },
    {
      title: tr('Leave both tubes in the bath for 10 minutes', '讓兩支試管在水浴中放置 10 分鐘'),
      action: { type: 'wait', label: tr('Warm for 10 minutes', '加熱 10 分鐘') },
      effects: [
        { on: 'tA', set: { stir: 0.5 }, over: 0.8 },
        { on: 'tB', set: { stir: 0.5 }, over: 0.8 },
        { on: 'tA', set: { stir: 0, vapor: 0.06 }, over: 1, delay: 1.4 },
        { on: 'tB', set: { stir: 0, vapor: 0.06 }, over: 1, delay: 1.4 },
      ],
      observe: tr('Both mixtures are still colourless. By eye, nothing has changed.', '兩份混合物仍然無色。用肉眼看不出任何變化。'),
      explain: tr('Reactants and products are all colourless liquids that mix, so the ester stays hidden until the mixture is poured into water.', '反應物和產物都是無色而且互溶的液體，所以在把混合物倒入水中之前，看不出有酯。'),
      micro: equilibrium(tr('Tube A, hot with catalyst: ester and water form, and some turn back into acid and alcohol. The mixture settles at about two thirds ester.', '試管 A，加熱並有催化劑：酯和水生成，其中一部分又變回酸和醇。混合物最後穩定在約三分之二是酯。'), 1, 1.6, true),
    },
    {
      title: tr('Predict what happens when tube A is poured into sodium carbonate solution', '預測把試管 A 倒入碳酸鈉溶液會發生什麼'),
      action: {
        type: 'choose',
        prompt: tr('Tube A now contains ester, water, unreacted ethanol and ethanoic acid, and sulfuric acid. What will you see when it is poured into sodium carbonate solution?', '試管 A 現在含有酯、水、未反應的乙醇和乙酸，以及硫酸。把它倒入碳酸鈉溶液時，你會看到什麼？'),
        options: [
          tr('A white precipitate of the ester', '酯形成白色沉澱'),
          tr('Nothing: everything dissolves', '沒有變化：所有物質都溶解'),
          tr('Fizzing, then an oily layer floating on the surface', '先冒泡，然後有油狀層浮在液面上'),
          tr('An oily layer that sinks to the bottom', '油狀層沉到底部'),
        ],
        answer: 2,
        feedback: [
          tr('Ethyl ethanoate is a liquid at room temperature, not a solid.', '乙酸乙酯在室溫下是液體，不是固體。'),
          tr('The acids react with the carbonate, and the ester does not mix well with water.', '酸會與碳酸鈉反應，而酯不易與水混合。'),
          null,
          tr('Ethyl ethanoate has a density of 0.90 g/mL, lower than that of water.', '乙酸乙酯的密度是 0.90 g/mL，比水小。'),
        ],
      },
      explain: tr('The acids are neutralised and give carbon dioxide. Ethanol dissolves. The ester is left as a separate, less dense layer.', '酸被中和，放出二氧化碳。乙醇溶解。酯則留下來，成為密度較小的另一層。'),
    },
    {
      title: tr('Pour tube A into beaker A', '將試管 A 倒入燒杯 A'),
      detail: tr('Pour slowly: the froth can climb out of the beaker.', '慢慢倒：泡沫可能會溢出燒杯。'),
      action: { type: 'pour', from: 'tA', to: 'bkA' },
      effects: [
        { on: 'tA', set: { level: 0, vapor: 0 }, over: 0.6 },
        { on: 'bkA', set: { level: 0.56, bubbles: 1, foam: 0.5, foamColor: FOAM }, over: 0.6 },
        { on: 'bkA', set: { bubbles: 0.25, foam: 0.15, level2: 0.07 }, over: 1.4, delay: 1.6 },
        { on: 'bkA', set: { bubbles: 0, foam: 0 }, over: 0.7, delay: 3 },
      ],
      settle: 3.6,
      observe: tr('The mixture fizzes. When it settles, a thin **oily layer** floats on the solution.', '混合物冒泡。平靜下來後，溶液上浮著一層薄薄的**油狀層**。'),
      equation: '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
      explain: tr('Sodium carbonate removes the ethanoic and sulfuric acids as soluble salts. Ethyl ethanoate is only slightly soluble in the salty solution, so it separates.', '碳酸鈉把乙酸和硫酸變成可溶的鹽而除去。乙酸乙酯在這種含鹽的溶液中只微溶，所以分離出來。'),
      micro: {
        caption: tr('In beaker A: carbonate ions take `H^+` from the left-over acid and release `CO2`. Ester molecules do not react and gather into their own layer.', '燒杯 A 中：碳酸根離子奪走剩餘酸的 `H^+`，放出 `CO2`。酯分子不反應，聚集成自己的一層。'),
        species: {
          es: { label: tr('ester', '酯'), color: '#ffd76e', r: 17 },
          ac: { label: 'CH3COOH', color: '#ff8d7a', r: 16 },
          co3: { label: 'CO3^2-', color: '#9ec7ff', r: 14 },
          a: { label: 'CH3COO^-', color: '#ffc2b5', r: 16 },
          co2: { label: 'CO2', color: '#dfe6ec', r: 11 },
        },
        init: { es: 7, ac: 4, co3: 6 },
        rules: [{ a: 'co3', b: 'ac', also: 'ac', out: ['a', 'a', 'co2'], p: 0.7 }],
        rise: ['co2'],
      },
      record: [{ label: tr('Tube A (catalyst)', '試管 A（有催化劑）'), value: tr('fizzes, oily layer', '冒泡，有油狀層') }],
    },
    {
      title: tr('Waft the vapour from beaker A towards your nose', '把燒杯 A 的蒸氣搧向鼻子'),
      detail: tr('Click the beaker. Keep your face well back and fan a little of the vapour towards you with your hand.', '點一下燒杯。臉要離遠一點，用手把少量蒸氣搧向自己。'),
      action: { type: 'tap', item: 'bkA' },
      effects: [
        { on: 'bkA', set: { vapor: 0.35 }, over: 0.6 },
        { on: 'bkA', set: { vapor: 0 }, over: 1.2, delay: 1.4 },
      ],
      observe: tr('A sweet, fruity smell, like pear drops or nail-varnish remover. The vinegar smell has gone.', '香甜的水果味，像梨子口味的水果糖或去光水。醋酸味已經消失了。'),
      explain: tr('The smell is ethyl ethanoate. Sodium ethanoate, the salt formed from the left-over acid, is ionic and has no smell.', '這是乙酸乙酯的氣味。剩餘的酸所生成的鹽是乙酸鈉，它是離子化合物，沒有氣味。'),
      record: [{ label: tr('Smell, beaker A', '燒杯 A 的氣味'), value: tr('sweet, fruity', '香甜的水果味') }],
    },
    {
      title: tr('Pour tube B, the control, into beaker B', '將對照組試管 B 倒入燒杯 B'),
      action: { type: 'pour', from: 'tB', to: 'bkB' },
      effects: [
        { on: 'tB', set: { level: 0, vapor: 0 }, over: 0.6 },
        { on: 'bkB', set: { level: 0.56, bubbles: 1, foam: 0.8, foamColor: FOAM }, over: 0.6 },
        { on: 'bkB', set: { bubbles: 0.3, foam: 0.2 }, over: 1.4, delay: 1.8 },
        { on: 'bkB', set: { bubbles: 0, foam: 0 }, over: 0.7, delay: 3.1 },
      ],
      settle: 3.7,
      observe: tr('Even more fizzing than before, but **no oily layer** forms and there is hardly any fruity smell.', '冒泡比剛才更劇烈，但**沒有油狀層**，也幾乎聞不到水果味。'),
      explain: tr('Nearly all the ethanoic acid in tube B was still there to react with the carbonate. Almost no ester had formed.', '試管 B 中幾乎所有的乙酸都還在，所以都與碳酸鈉反應。幾乎沒有酯生成。'),
      record: [{ label: tr('Tube B (no catalyst)', '試管 B（無催化劑）'), value: tr('fizzes, no layer', '冒泡，沒有油狀層') }],
    },
    {
      title: tr('Explain the difference between the tubes', '解釋兩支試管的差異'),
      action: {
        type: 'choose',
        prompt: tr('Tubes A and B held the same reactants at the same temperature for the same time. Why did B give almost no ester?', '試管 A 和 B 裝有相同的反應物，在相同的溫度下放置相同的時間。為什麼 B 幾乎沒有生成酯？'),
        options: [
          tr('Without the acid catalyst the reaction is far too slow to get near equilibrium in ten minutes', '沒有酸催化劑，反應太慢，十分鐘內遠遠無法接近平衡'),
          tr('Without sulfuric acid the equilibrium constant is close to zero', '沒有硫酸時，平衡常數接近零'),
          tr('Sulfuric acid is a reactant that ends up in the ester', '硫酸是反應物，最後會成為酯的一部分'),
          tr('Tube B needed a higher temperature to reach its activation energy', '試管 B 需要更高的溫度才能達到活化能'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('A catalyst does not change the equilibrium constant. Given months, tube B would reach the same position.', '催化劑不會改變平衡常數。放上幾個月，試管 B 也會到達相同的平衡位置。'),
          tr('The ester is `CH3COOCH2CH3`: it contains no sulfur. The `H^+` is regenerated.', '酯是 `CH3COOCH2CH3`：其中不含硫。`H^+` 會再生。'),
          tr('Both tubes were at 70 °C. The catalyst gives a different route with a lower activation energy.', '兩支試管都在 70 °C。催化劑提供的是另一條活化能較低的反應途徑。'),
        ],
      },
      explain: tr('The catalyst changes how fast equilibrium is reached, not where it lies.', '催化劑改變的是達到平衡的快慢，而不是平衡的位置。'),
    },
    {
      title: tr('Improve the yield', '提高產率'),
      action: {
        type: 'choose',
        prompt: tr('Even with a catalyst, tube A reached equilibrium with only about two thirds of the acid converted. Which change would give a higher yield of ester from the same amount of ethanoic acid?', '即使有催化劑，試管 A 達到平衡時也只有約三分之二的酸轉變成酯。下列哪一種改變，能讓等量的乙酸得到更高的酯產率？'),
        options: [
          tr('Adding twice as much catalyst', '加入兩倍的催化劑'),
          tr('Adding some water at the start', '一開始就加一些水'),
          tr('Using a lower temperature for longer', '降低溫度並延長時間'),
          tr('Using a large excess of ethanol', '使用大幅過量的乙醇'),
        ],
        answer: 3,
        feedback: [
          tr('More catalyst means equilibrium is reached sooner, but its position does not move.', '催化劑越多，越快達到平衡，但平衡位置不會移動。'),
          tr('Water is a product. Adding it pushes the equilibrium back towards the reactants.', '水是產物。加水會使平衡向反應物的方向移動。'),
          tr('The enthalpy change is close to zero, so temperature hardly shifts this equilibrium. It would only slow the reaction.', '焓變化接近零，所以溫度幾乎不會使這個平衡移動。降溫只會讓反應變慢。'),
          null,
        ],
      },
      explain: tr('Raising the concentration of one reactant shifts the equilibrium towards the products (Le Chatelier). In industry the ester or the water is also distilled off as it forms.', '提高其中一種反應物的濃度，平衡會向產物的方向移動（勒沙特列原理）。工業上還會在酯或水生成時就把它蒸餾出來。'),
    },
    {
      title: tr('Name another ester', '為另一種酯命名'),
      action: {
        type: 'choose',
        prompt: tr('Which ester forms when propanoic acid is warmed with methanol and an acid catalyst?', '丙酸與甲醇在酸催化劑存在下加熱，會生成哪一種酯？'),
        options: [
          tr('Propyl methanoate, `HCOOCH2CH2CH3`', '甲酸丙酯 `HCOOCH2CH2CH3`'),
          tr('Methyl propanoate, `CH3CH2COOCH3`', '丙酸甲酯 `CH3CH2COOCH3`'),
          tr('Methyl ethanoate, `CH3COOCH3`', '乙酸甲酯 `CH3COOCH3`'),
          tr('Ethyl propanoate, `CH3CH2COOCH2CH3`', '丙酸乙酯 `CH3CH2COOCH2CH3`'),
        ],
        answer: 1,
        feedback: [
          tr('That would need methanoic acid and propan-1-ol: the two parts are the wrong way round.', '那需要甲酸和 1-丙醇：酸和醇的部分弄反了。'),
          null,
          tr('The acid has three carbon atoms, so the second word is propanoate.', '酸有三個碳原子，所以名稱中酸的部分是「丙酸」（propanoate）。'),
          tr('The alcohol is methanol, with one carbon atom, so the first word is methyl.', '醇是甲醇，只有一個碳原子，所以名稱中醇的部分是「甲酯」（methyl）。'),
        ],
      },
      explain: tr('The alkyl group of the **alcohol** comes first; the **acid** gives the -oate ending.', '中文名稱先寫**酸**、再寫**醇**的烷基：「某酸某酯」。英文名稱則是醇的烷基在前，酸的部分以 -oate 結尾。'),
    },
    {
      title: tr('Calculate the equilibrium constant', '計算平衡常數'),
      action: {
        type: 'input',
        prompt: tr('In a sealed flask, 1.00 mol of ethanol and 1.00 mol of ethanoic acid reach equilibrium with 0.67 mol of ethyl ethanoate present. Calculate `Kc` for the esterification.', '在密閉的燒瓶中，1.00 mol 乙醇與 1.00 mol 乙酸達到平衡時，有 0.67 mol 乙酸乙酯。計算這個酯化反應的 `Kc`。'),
        answer: (0.67 * 0.67) / (0.33 * 0.33),
        tolerance: 0.05,
        solution: tr('At equilibrium: ester 0.67 mol, water 0.67 mol, ethanol 0.33 mol, ethanoic acid 0.33 mol. The volume cancels because there are two moles on each side. Kc = (0.67 × 0.67) ÷ (0.33 × 0.33) = 4.1, with no units.', '平衡時：酯 0.67 mol、水 0.67 mol、乙醇 0.33 mol、乙酸 0.33 mol。方程式兩邊各有兩莫耳，所以體積可以消去。Kc = (0.67 × 0.67) ÷ (0.33 × 0.33) = 4.1，沒有單位。'),
      },
      explain: tr('`Kc` is about 4 whether or not a catalyst is present.', '不論有沒有催化劑，`Kc` 都約為 4。'),
    },
  ],
  wrong: [
    { if: 'drag:tA>bkA', say: tr('Not yet. The mixture needs its catalyst and ten minutes in the hot water bath first.', '還不行。混合物要先加催化劑，並在熱水浴中放置十分鐘。') },
    { if: 'drag:tA>bkB', say: tr('Keep the two experiments apart: tube A goes into beaker A.', '兩組實驗要分開：試管 A 倒入燒杯 A。') },
    { if: 'drag:tB>bkA', say: tr('Keep the two experiments apart: tube B goes into beaker B.', '兩組實驗要分開：試管 B 倒入燒杯 B。') },
    { if: 'add:water>*', say: tr('Water is a product of this equilibrium. Adding it would push the reaction backwards.', '水是這個平衡的產物。加水會使反應逆向進行。') },
  ],
  summary: [
    tr('Carboxylic acid + alcohol ⇌ ester + water: a slow, reversible condensation reaction.', '羧酸 + 醇 ⇌ 酯 + 水：一個緩慢、可逆的縮合反應。'),
    tr('Concentrated sulfuric acid is the catalyst. It shortens the time to reach equilibrium but does not change `Kc`.', '濃硫酸是催化劑。它縮短達到平衡的時間，但不會改變 `Kc`。'),
    tr('Pouring the mixture into sodium carbonate solution removes the acids (fizzing) and leaves the ester as a floating, fruity-smelling layer.', '把混合物倒入碳酸鈉溶液，可以除去酸（冒泡），留下浮在上層、帶有水果香味的酯。'),
    tr('Yield is raised by using an excess of one reactant or by removing a product.', '使用過量的某一種反應物，或移除某一種產物，都能提高產率。'),
    tr('Ester names: alkyl group from the alcohol, then -oate from the acid.', '酯的命名：中文先寫酸、再寫醇的烷基（某酸某酯）；英文則是醇的烷基在前，酸的部分以 -oate 結尾。'),
  ],
  cover: 8,
});
