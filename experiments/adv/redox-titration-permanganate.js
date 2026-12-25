// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const VEQ = 23.3; // mL of 0.0200 M KMnO4 needed by the two tablets
const POWDER = '#d3c8b4';
const FE2 = 'rgba(176,214,164,0.42)';
const BINDER = '#e6e2d6';

export default defineExperiment({
  id: 'redox-titration-permanganate',
  title: tr('Iron tablets: a manganate(VII) titration', '鐵劑藥錠：過錳酸鉀滴定'),
  subtitle: tr('Titrate the iron(II) in two iron tablets with potassium manganate(VII) and find the mass of iron in each.', '用過錳酸鉀滴定兩顆鐵劑藥錠中的鐵(II)，求出每顆藥錠的含鐵質量。'),
  level: 'adv',
  field: 'analytical',
  topics: ['titration', 'redox'],
  minutes: 50,
  difficulty: 3,
  symbol: 'Mn',
  objective: tr('Find the mass of iron in an iron tablet by dissolving two tablets in dilute sulfuric acid and titrating the iron(II) ions with 0.0200 M potassium manganate(VII).', '把兩顆鐵劑藥錠溶於稀硫酸，再用 0.0200 M 過錳酸鉀滴定其中的鐵(II)離子，求出一顆藥錠的含鐵質量。'),
  theory: [
    tr('Iron tablets contain iron(II) sulfate. In acid solution, manganate(VII) ions oxidise `Fe^2+` to `Fe^3+` and are themselves reduced from purple `MnO4^-` to almost colourless `Mn^2+`.', '鐵劑藥錠含有硫酸亞鐵。在酸性溶液中，過錳酸根離子把 `Fe^2+` 氧化成 `Fe^3+`，本身則由紫色的 `MnO4^-` 還原成幾乎無色的 `Mn^2+`。'),
    tr('Each `Fe^2+` loses one electron and each `MnO4^-` gains five, so **one mole of manganate(VII) reacts with five moles of iron(II)**. The reaction needs `H^+` ions, which are supplied by an excess of dilute sulfuric acid.', '每個 `Fe^2+` 失去一個電子，每個 `MnO4^-` 得到五個電子，所以 **1 莫耳過錳酸根與 5 莫耳鐵(II)離子反應**。這個反應需要 `H^+` 離子，由過量的稀硫酸提供。'),
    tr('The titration is **self-indicating**. While `Fe^2+` remains, every drop of purple manganate(VII) is decolourised. The first drop in excess leaves a permanent pale pink colour: that is the endpoint.', '在這個滴定中，過錳酸鉀**本身就是指示劑**。只要還有 `Fe^2+`，滴入的每一滴紫色過錳酸鉀都會褪色。第一滴過量的過錳酸鉀會留下不褪色的淡粉紅色，這就是滴定終點。'),
  ],
  equations: [
    'MnO4^-(aq) + 8H^+(aq) + 5e^- -> Mn^2+(aq) + 4H2O(l)',
    'Fe^2+(aq) -> Fe^3+(aq) + e^-',
    'MnO4^-(aq) + 8H^+(aq) + 5Fe^2+(aq) -> Mn^2+(aq) + 5Fe^3+(aq) + 4H2O(l)',
  ],
  safety: [
    tr('Dilute sulfuric acid (1 M) is an irritant: wear goggles and rinse splashes off skin at once.', '稀硫酸（1 M）具刺激性：要戴護目鏡，皮膚被濺到時立刻用水沖洗。'),
    tr('Potassium manganate(VII) solution stains skin and clothing brown and is harmful to aquatic life. Fill the burette below eye level and collect the waste for disposal.', '過錳酸鉀溶液會把皮膚和衣物染成棕色，而且對水生生物有害。裝填滴定管時，管口要低於眼睛的高度；廢液要收集起來，另行處理。'),
    tr('Iron tablets are harmful if swallowed in quantity. Never taste anything in the laboratory.', '大量吞食鐵劑藥錠有害健康。在實驗室裡絕對不可以嚐任何東西。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'kmno4', name: tr('Potassium manganate(VII)', '過錳酸鉀'), formula: 'KMnO4', conc: '0.0200 M', color: C.kmno4, form: 'solution', hazards: ['environment'] },
    { id: 'h2so4', name: tr('Sulfuric acid, dilute', '稀硫酸'), formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'hcl', name: tr('Hydrochloric acid, dilute', '稀鹽酸'), formula: 'HCl', conc: '1 M', color: C.acid, form: 'solution' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [{ id: 'pestle', name: tr('Pestle', '杵'), icon: 'glass-rod' }, 'wash-bottle'],
  scene: [
    { id: 'mortar', kind: 'dish', x: 300, label: tr('Mortar', '研缽'), state: { solid: 0.5, solidKind: 'chunks', solidColor: '#b0624a' } },
    { id: 'burette', kind: 'burette', x: 520, label: tr('Burette', '滴定管') },
    { id: 'flask', kind: 'flask', x: 520, label: tr('Conical flask', '錐形瓶') },
  ],
  micro: {
    caption: tr('Inside a tablet: iron(II) sulfate, a solid lattice of `Fe^2+` and `SO4^2-` ions.', '藥錠內部：硫酸亞鐵，由 `Fe^2+` 與 `SO4^2-` 離子排列成的固態晶格。'),
    medium: 'none',
    species: { fes: { label: 'FeSO4', color: '#a9cf9c', r: 18 } },
    init: {},
    lattice: [{ species: 'fes', rows: 2, cols: 5 }],
  },
  steps: [
    {
      title: tr('Crush the two iron tablets to a fine powder', '把兩顆鐵劑藥錠磨成細粉'),
      detail: tr('Grind with the pestle until no lumps are left. A fine powder dissolves quickly and completely.', '用杵研磨到沒有顆粒為止。磨成細粉才能快速而完全地溶解。'),
      action: { type: 'use', tool: 'pestle', on: 'mortar' },
      effects: [{ on: 'mortar', set: { solidKind: 'powder', solidColor: POWDER, solid: 0.55 }, over: 1.2 }],
      observe: tr('The red-brown coated tablets break down to a pale powder.', '帶紅棕色外衣的藥錠被磨成淺色的粉末。'),
    },
    {
      title: tr('Tip the powder into the conical flask', '把粉末倒入錐形瓶'),
      action: { type: 'pour', from: 'mortar', to: 'flask' },
      effects: [
        { on: 'mortar', set: { solid: 0.06 }, over: 0.6 },
        { on: 'flask', set: { solid: 0.3, solidKind: 'powder', solidColor: POWDER }, over: 0.7 },
      ],
      observe: tr('Most of the powder is in the flask. A dusting is left in the mortar.', '大部分粉末已進入錐形瓶，研缽裡還殘留一層薄粉。'),
    },
    {
      title: tr('Rinse the mortar and pestle with the wash bottle', '用洗瓶沖洗研缽和杵'),
      detail: tr('Every trace of the tablets has to reach the flask, or the result will be low.', '藥錠的每一點粉末都要進到錐形瓶，否則結果會偏低。'),
      hints: [tr('Powder is still clinging to the mortar and pestle. It contains iron that must be titrated.', '研缽和杵上還黏著粉末，裡面含有必須滴定的鐵。')],
      action: { type: 'use', tool: 'wash-bottle', on: 'mortar' },
      effects: [{ on: 'mortar', set: { level: 0.55, color: 'rgba(206,218,200,0.34)', solid: 0, turbidity: 0.3, turbidityColor: BINDER }, over: 0.8 }],
      observe: tr('The last of the powder is washed down into a little water.', '殘餘的粉末被少量的水沖了下來。'),
    },
    {
      title: tr('Pour the washings into the flask', '把洗液倒入錐形瓶'),
      action: { type: 'pour', from: 'mortar', to: 'flask' },
      effects: [
        { on: 'mortar', set: { level: 0, turbidity: 0 }, over: 0.7 },
        { on: 'flask', set: { level: 0.08, color: 'rgba(206,218,200,0.34)' }, over: 0.7 },
      ],
      observe: tr('All of the tablet material is now in the flask.', '藥錠的所有成分現在都在錐形瓶裡了。'),
    },
    {
      title: tr('Add about 50 mL of dilute sulfuric acid to the flask', '在錐形瓶中加入約 50 mL 稀硫酸'),
      detail: tr('A measuring cylinder is accurate enough: the acid is in large excess.', '用量筒量取就夠準確了：酸是大幅過量的。'),
      hints: [tr('The reduction of `MnO4^-` uses up `H^+` ions, so the flask must be strongly acidic. Not every acid is suitable.', '`MnO4^-` 還原時會消耗 `H^+` 離子，所以錐形瓶中必須是強酸性。但不是每一種酸都適用。')],
      action: { type: 'add', reagent: 'h2so4', to: 'flask', amount: tr('about 50 mL', '約 50 mL') },
      effects: [{ on: 'flask', set: { level: 0.3, color: FE2 }, over: 1.2 }],
      observe: tr('The powder lies under a faintly green liquid.', '粉末沉在極淡的綠色液體底下。'),
      wrong: [{ if: 'add:water>flask', say: tr('Water alone will not do: the reaction needs a large excess of `H^+` ions. Add the dilute sulfuric acid.', '只加水是不行的：這個反應需要大量過量的 `H^+` 離子。請加入稀硫酸。') }],
    },
    {
      title: tr('Swirl the flask until the tablets have dissolved', '搖晃錐形瓶，直到藥錠溶解'),
      detail: tr('Click the flask and swirl it until no solid is left.', '點一下錐形瓶，搖晃到看不見固體為止。'),
      action: { type: 'tap', item: 'flask' },
      effects: [
        { on: 'flask', set: { stir: 1 }, over: 0.3 },
        { on: 'flask', set: { solid: 0, turbidity: 0.12, turbidityColor: BINDER }, over: 1.8, delay: 0.3 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 2 },
      ],
      observe: tr('A very pale green solution. It stays slightly cloudy, because the tablet binder does not dissolve.', '得到極淡綠色的溶液。溶液仍然有點混濁，因為藥錠中的黏合劑不會溶解。'),
      explain: tr('Pale green is the colour of hydrated `Fe^2+` ions. Acid also slows the oxidation of `Fe^2+` by oxygen in the air.', '淡綠色是水合 `Fe^2+` 離子的顏色。酸也能減緩空氣中的氧氣對 `Fe^2+` 的氧化。'),
      micro: {
        caption: tr('In the flask: `Fe^2+` ions. Each one can give up one electron; a `MnO4^-` ion needs five. (`H^+` and `SO4^2-` are not shown.)', '錐形瓶中：`Fe^2+` 離子。每個離子可以給出一個電子，而一個 `MnO4^-` 離子需要五個。（`H^+` 與 `SO4^2-` 未畫出。）'),
        species: {
          fe2: { label: 'Fe^2+', color: '#9fd08f', r: 11 },
          fe3: { label: 'Fe^3+', color: '#e0a336', r: 11 },
          mno4: { label: 'MnO4^-', color: '#8e24aa', r: 15 },
          mn5: { label: 'Mn(V)', color: '#6f63c9', r: 14 },
          mn3: { label: 'Mn(III)', color: '#b9728f', r: 14 },
          mn2: { label: 'Mn^2+', color: '#f1c7d6', r: 11 },
        },
        init: { fe2: 10 },
        rules: [
          { a: 'mno4', b: 'fe2', also: 'fe2', out: ['mn5', 'fe3', 'fe3'] },
          { a: 'mn5', b: 'fe2', also: 'fe2', out: ['mn3', 'fe3', 'fe3'] },
          { a: 'mn3', b: 'fe2', out: ['mn2', 'fe3'] },
        ],
      },
    },
    {
      title: tr('Choose the acid', '選擇酸化用的酸'),
      action: {
        type: 'choose',
        prompt: tr('Why is the flask acidified with dilute sulfuric acid and not with hydrochloric acid?', '為什麼用稀硫酸來酸化，而不用鹽酸？'),
        options: [
          tr('Hydrochloric acid is too weak to supply enough `H^+`', '鹽酸太弱，無法提供足夠的 `H^+`'),
          tr('Sulfuric acid oxidises `Fe^2+` to `Fe^3+`, ready for the titration', '硫酸會把 `Fe^2+` 氧化成 `Fe^3+`，方便接下來的滴定'),
          tr('Manganate(VII) would oxidise chloride ions as well, so the titre would be too high', '過錳酸鉀也會氧化氯離子，使滴定體積偏大'),
          tr('Sulfuric acid acts as the indicator', '硫酸可以當作指示劑'),
        ],
        answer: 2,
        feedback: [
          tr('Hydrochloric acid is a strong acid. The problem is its chloride ion.', '鹽酸是強酸。問題出在它的氯離子。'),
          tr('That would ruin the analysis: the iron must still be `Fe^2+` when you titrate it. Dilute sulfuric acid is not an oxidising agent.', '那樣分析就失敗了：滴定時鐵必須仍是 `Fe^2+`。稀硫酸不是氧化劑。'),
          null,
          tr('No indicator is needed. Think about what else manganate(VII) could oxidise.', '這個滴定不需要指示劑。想一想過錳酸鉀還能氧化什麼。'),
        ],
      },
      explain: tr('Dilute sulfuric acid is neither oxidised by `MnO4^-` nor able to oxidise `Fe^2+`. Chloride ions would be oxidised to chlorine, using up extra manganate(VII); nitric acid would oxidise the `Fe^2+` itself.', '稀硫酸既不會被 `MnO4^-` 氧化，也不會氧化 `Fe^2+`。氯離子會被氧化成氯氣，多消耗過錳酸鉀；硝酸則會直接把 `Fe^2+` 氧化。'),
    },
    {
      title: tr('Fill the burette with potassium manganate(VII) solution', '將過錳酸鉀溶液裝入滴定管'),
      detail: tr('The solution is too dark to see the bottom of the meniscus, so read the **top** of the meniscus, for both the start and the end readings.', '溶液顏色太深，看不到彎月面的最低點，所以起始和最終讀數都要讀彎月面的**上緣**。'),
      hints: [tr('The solution of known concentration goes in the burette.', '已知濃度的溶液要裝在滴定管裡。')],
      action: { type: 'add', reagent: 'kmno4', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.kmno4 }, over: 1.6 }],
      observe: tr('The burette is filled to the 0.00 mL mark with deep purple solution.', '滴定管中裝入深紫色的溶液，液面在 0.00 mL 刻度。'),
    },
    {
      title: tr('Predict what you will see', '預測你會看到什麼'),
      action: {
        type: 'choose',
        prompt: tr('What happens in the flask as the manganate(VII) is run in?', '滴入過錳酸鉀時，錐形瓶中會發生什麼變化？'),
        options: [
          tr('The solution turns purple at once and steadily darkens', '溶液立刻變成紫色，而且越來越深'),
          tr('Each portion loses its purple colour on swirling; the endpoint is the first pale pink that stays', '每次滴入的紫色在搖晃後都會褪去；終點是第一次出現不褪色的淡粉紅色'),
          tr('Nothing is seen until an indicator is added', '加入指示劑之前看不到任何變化'),
          tr('A purple colour appears, then fades to green at the endpoint', '先出現紫色，到終點時褪成綠色'),
        ],
        answer: 1,
        feedback: [
          tr('While `Fe^2+` is present it reduces the purple `MnO4^-` to almost colourless `Mn^2+`.', '只要還有 `Fe^2+`，它就會把紫色的 `MnO4^-` 還原成幾乎無色的 `Mn^2+`。'),
          null,
          tr('Manganate(VII) is intensely coloured: it is its own indicator.', '過錳酸鉀的顏色很深：它本身就是指示劑。'),
          tr('The pale green of `Fe^2+` is there at the start, not at the end.', '`Fe^2+` 的淡綠色是一開始就有的，不是到終點才出現。'),
        ],
      },
      explain: tr('The first drop of `MnO4^-` that finds no `Fe^2+` left stays in solution and colours it pale pink.', '第一滴找不到 `Fe^2+` 可反應的 `MnO4^-` 會留在溶液中，使溶液呈淡粉紅色。'),
    },
    {
      title: tr('Titrate to the first permanent pale pink', '滴定到第一次出現不褪色的淡粉紅色'),
      detail: tr('Run the manganate(VII) in with constant swirling. When the pink streaks take longer to clear, add **one drop at a time**. Stop at the first pale pink that lasts for 30 seconds.', '一邊持續搖晃，一邊滴入過錳酸鉀。當粉紅色的紋路要比較久才消失時，改成**一次加一滴**。第一次出現能維持 30 秒的淡粉紅色時就停止。'),
      hints: [tr('A dark purple flask means a large overshoot. You are looking for the faintest pink that does not fade.', '錐形瓶呈深紫色表示滴過頭很多。你要找的是最淡、而且不會褪去的粉紅色。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: FE2, turbidity: 0.12 },
            { at: 0.6, color: 'rgba(212,216,150,0.40)', turbidity: 0.12 },
            { at: 0.995, color: 'rgba(232,214,140,0.42)', turbidity: 0.12 },
            { at: 1.0, color: 'rgba(238,168,176,0.48)', turbidity: 0.12 },
            { at: 1.03, color: C.kmno4Pale, turbidity: 0.12 },
            { at: 1.4, color: 'rgba(150,40,150,0.88)', turbidity: 0.12 },
          ],
        },
      },
      observe: tr('The purple colour vanishes as it enters the flask and the solution turns faintly yellow. At the endpoint one drop leaves a permanent pale pink.', '紫色一進入錐形瓶就消失，溶液變成極淡的黃色。到達終點時，一滴就留下不褪色的淡粉紅色。'),
      equation: 'MnO4^- + 8H^+ + 5Fe^2+ -> Mn^2+ + 5Fe^3+ + 4H2O',
      explain: tr('The yellow tinge is `Fe^3+`. The pink is the first trace of unreacted `MnO4^-`: all the `Fe^2+` has been oxidised.', '淡黃色來自 `Fe^3+`。粉紅色則是第一點沒有反應掉的 `MnO4^-`：所有的 `Fe^2+` 都已被氧化。'),
      microAdd: { mno4: 2 },
    },
    {
      title: tr('Calculate the moles of iron(II) in the flask', '計算錐形瓶中鐵(II)離子的莫耳數'),
      action: {
        type: 'input',
        prompt: tr('Use your titre and 0.0200 M `KMnO4`. How many moles of `Fe^2+` were in the flask?', '利用你的滴定體積和 0.0200 M 的 `KMnO4`，算出錐形瓶中有多少莫耳的 `Fe^2+`？'),
        answer: (d) => (5 * 0.02 * d['Titre']) / 1000,
        tolerance: 0.02,
        unit: 'mol',
        solution: tr('Moles of MnO₄⁻ = 0.0200 × titre ÷ 1000 (4.66 × 10⁻⁴ mol for 23.30 mL). The ratio Fe²⁺ : MnO₄⁻ is 5 : 1, so moles of Fe²⁺ = 5 × 4.66 × 10⁻⁴ = 2.33 × 10⁻³ mol.', 'MnO₄⁻ 的莫耳數 = 0.0200 × 滴定體積 ÷ 1000（23.30 mL 時為 4.66 × 10⁻⁴ mol）。Fe²⁺ : MnO₄⁻ 的比例為 5 : 1，所以 Fe²⁺ 的莫耳數 = 5 × 4.66 × 10⁻⁴ = 2.33 × 10⁻³ mol。'),
      },
      record: [{ label: tr('Ratio Fe^2+ : MnO4^-', 'Fe^2+ : MnO4^- 的莫耳數比'), value: '5 : 1' }],
    },
    {
      title: tr('Calculate the mass of iron in one tablet', '計算一顆藥錠的含鐵質量'),
      action: {
        type: 'input',
        prompt: tr('The flask held two tablets. What mass of iron does one tablet contain, in milligrams? (A_r of Fe = 55.8)', '錐形瓶中有兩顆藥錠。一顆藥錠含有多少毫克的鐵？（Fe 的 A_r = 55.8）'),
        answer: (d) => ((5 * 0.02 * d['Titre']) / 1000) * 55.8 * 1000 / 2,
        tolerance: 0.02,
        unit: 'mg',
        solution: tr('Mass of iron in two tablets = 2.33 × 10⁻³ mol × 55.8 g mol⁻¹ = 0.130 g = 130 mg. One tablet contains 130 ÷ 2 = 65 mg of iron, which matches the 65 mg on the label.', '兩顆藥錠的含鐵質量 = 2.33 × 10⁻³ mol × 55.8 g mol⁻¹ = 0.130 g = 130 mg。一顆藥錠含鐵 130 ÷ 2 = 65 mg，與標示的 65 mg 相符。'),
      },
    },
    {
      title: tr('Evaluate the method', '評估實驗方法'),
      action: {
        type: 'choose',
        prompt: tr('A student dissolves the tablets in acid but leaves the open flask on the bench overnight before titrating. What happens to the result?', '一位同學把藥錠溶於酸之後，讓沒加蓋的錐形瓶在桌上放了一夜才滴定。結果會怎樣？'),
        options: [
          tr('No change: iron cannot leave the flask', '沒有影響：鐵不會離開錐形瓶'),
          tr('The titre is higher, because the solution has become more concentrated', '滴定體積變大，因為溶液變濃了'),
          tr('The endpoint turns green instead of pink', '終點變成綠色而不是粉紅色'),
          tr('The titre is lower, because air has oxidised some `Fe^2+` to `Fe^3+`', '滴定體積變小，因為空氣把一部分 `Fe^2+` 氧化成 `Fe^3+`'),
        ],
        answer: 3,
        feedback: [
          tr('The iron is still there, but not all of it is still iron(II).', '鐵還在瓶中，但已經不全是鐵(II)了。'),
          tr('The moles of iron do not depend on how much water has evaporated.', '鐵的莫耳數與蒸發掉多少水無關。'),
          tr('The endpoint colour comes from excess manganate(VII), which is pink.', '終點的顏色來自過量的過錳酸鉀，是粉紅色。'),
          null,
        ],
      },
      explain: tr('Manganate(VII) only reacts with `Fe^2+`. Any iron already oxidised by air to `Fe^3+` is missed, so the tablets appear to contain less iron. Titrate soon after dissolving.', '過錳酸鉀只與 `Fe^2+` 反應。已經被空氣氧化成 `Fe^3+` 的鐵就測不到，藥錠的含鐵量看起來會偏低。溶解後要盡快滴定。'),
    },
  ],
  wrong: [
    { if: 'add:hcl>flask', say: tr('Manganate(VII) oxidises chloride ions to chlorine, so hydrochloric acid would make the titre too high. Use dilute sulfuric acid.', '過錳酸鉀會把氯離子氧化成氯氣，所以用鹽酸會使滴定體積偏大。請使用稀硫酸。') },
    { if: 'add:kmno4>flask', say: tr('The manganate(VII) is the standard solution. It goes in the burette and is run in a little at a time.', '過錳酸鉀是標準溶液，要裝在滴定管裡，一點一點地滴入。') },
    { if: 'add:h2so4>burette', say: tr('The acid goes in the flask with the iron tablets. The burette takes the potassium manganate(VII).', '酸要加到裝有鐵劑藥錠的錐形瓶中。滴定管裝的是過錳酸鉀。') },
    { if: 'add:water>burette', say: tr('Water in the burette would dilute the standard solution and make the titre too large.', '滴定管裡如果有水，會稀釋標準溶液，使滴定體積偏大。') },
  ],
  summary: [
    tr('Manganate(VII) titrations are self-indicating: the endpoint is the first permanent pale pink.', '過錳酸鉀滴定不需另加指示劑：終點是第一次出現不褪色的淡粉紅色。'),
    tr('`MnO4^-` gains five electrons and `Fe^2+` loses one, so moles of `Fe^2+` = 5 × moles of `MnO4^-`.', '`MnO4^-` 得到五個電子，`Fe^2+` 失去一個電子，所以 `Fe^2+` 的莫耳數 = 5 × `MnO4^-` 的莫耳數。'),
    tr('Acidify with dilute **sulfuric** acid: hydrochloric acid would be oxidised and nitric acid would oxidise the iron.', '要用稀**硫酸**酸化：鹽酸會被氧化，硝酸則會氧化鐵。'),
    tr('Transfer the sample quantitatively, and titrate promptly so that air does not oxidise the `Fe^2+`.', '樣品要定量轉移，並且盡快滴定，以免空氣把 `Fe^2+` 氧化。'),
    tr('Read the top of the meniscus when the burette solution is too dark to see through.', '滴定管中的溶液顏色太深、看不透時，要讀彎月面的上緣。'),
  ],
  cover: 9,
});
