// @ts-check
import { defineExperiment, C, indicatorColor, tr } from '../../src/define.js';

const ui = (pH) => indicatorColor('universal', pH);

const H = { label: 'H^+', color: '#ff6b5e', r: 9 };
const OH = { label: 'OH^-', color: '#5aa9ff', r: 11 };
const W = { label: 'H2O', color: '#dfefff', r: 8 };

/**
 * Particle view of one household liquid: how many H+ and OH- ions it has.
 * @param {string} caption
 * @param {number} h
 * @param {number} oh
 * @param {Record<string, import('../../src/types').SpeciesDef>} others
 * @param {Record<string, number>} counts
 * @returns {import('../../src/types').MicroDef}
 */
function liquid(caption, h, oh, others = {}, counts = {}) {
  return {
    caption,
    species: { h: H, oh: OH, w: W, ...others },
    init: { h, oh, w: 6, ...counts },
  };
}

// Chinese names of the liquids. `name` itself stays English: answers look up d['pH of vinegar'].
const ZH = {
  'lemon juice': '檸檬汁',
  vinegar: '食醋',
  water: '水',
  'baking soda solution': '小蘇打水',
  'household ammonia': '家用氨水',
};

/** Add indicator to one tube, match the colour to the chart, record the pH. */
function test(tube, name, pH, colourName, view, extra = {}) {
  const zh = ZH[name];
  return {
    title: tr(`Add 3 drops of universal indicator to the ${name}`, `在${zh}中加入 3 滴廣用指示劑`),
    action: /** @type {const} */ ({ type: 'add', reagent: 'ui', to: tube, amount: tr('3 drops', '3 滴') }),
    effects: [
      { on: tube, set: { stir: 0.6 }, over: 0.3 },
      { on: tube, set: { color: ui(pH) }, over: 1.1, delay: 0.2 },
      { on: tube, set: { stir: 0 }, over: 0.6, delay: 1 },
    ],
    observe: tr(`The ${name} turns **${colourName}**. Against the colour chart that is about pH ${pH}.`, `${zh}變成**${colourName}**。對照色卡，pH 約為 ${pH}。`),
    record: [{ label: tr(`pH of ${name}`, `${zh}的 pH`), value: pH }],
    micro: view,
    ...extra,
  };
}

export default defineExperiment({
  id: 'indicators-and-ph',
  title: tr('Indicators and the pH scale', '指示劑與 pH 值'),
  subtitle: tr('Find the pH of household liquids with universal indicator, then neutralise vinegar drop by drop.', '用廣用指示劑測出幾種家用液體的 pH，再一滴一滴地中和食醋。'),
  level: 'hs',
  field: 'general',
  topics: ['acids-bases'],
  minutes: 40,
  difficulty: 1,
  symbol: 'pH',
  objective: tr('Use universal indicator to measure the pH of five household liquids and place them on the pH scale, then neutralise diluted vinegar with sodium hydroxide solution and follow the indicator colour through to green.', '用廣用指示劑測量五種家用液體的 pH，並依 pH 大小排列；再用氫氧化鈉溶液中和稀釋的食醋，觀察指示劑的顏色一路變化到綠色。'),
  theory: [
    tr('The **pH scale** runs from about 0 to 14. Acids have a pH below 7, neutral solutions are pH 7 and alkalis are above 7. Acids release `H^+` ions in water; alkalis release `OH^-` ions.', '**pH 值**的範圍大約從 0 到 14。酸的 pH 小於 7，中性溶液的 pH 等於 7，鹼的 pH 大於 7。酸在水中釋出 `H^+`；鹼則釋出 `OH^-`。'),
    tr('**Universal indicator** is a mixture of dyes that gives a different colour at each pH: red and orange for acids, yellow for very weak acids, green for neutral, blue for weak alkalis and purple for strong alkalis.', '**廣用指示劑**是多種染料的混合物，在不同的 pH 會呈現不同的顏色：酸性為紅色和橙色，極弱的酸性為黃色，中性為綠色，弱鹼性為藍色，強鹼性為紫色。'),
    tr('The scale is **logarithmic**: each step of one pH unit is a tenfold change in the concentration of `H^+` ions. A liquid of pH 2 has ten times more `H^+` in each drop than one of pH 3.', 'pH 是**對數**尺度：pH 每相差 1，`H^+` 的濃度就相差十倍。同樣一滴液體，pH 2 的所含的 `H^+` 是 pH 3 的十倍。'),
    tr('In **neutralisation**, `H^+` ions from the acid and `OH^-` ions from the alkali join to make water, leaving a salt in solution. Because of the tenfold steps, the pH climbs slowly while most of the acid is being used up, then changes very quickly when almost none is left.', '**中和**時，酸的 `H^+` 與鹼的 `OH^-` 結合成水，溶液中留下鹽。由於 pH 每一級相差十倍，在大部分的酸被消耗的過程中 pH 上升得很慢，等到酸幾乎用完時，pH 才急遽變化。'),
  ],
  equations: [
    'H^+(aq) + OH^-(aq) -> H2O(l)',
    'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
  ],
  safety: [
    tr('Household ammonia and sodium hydroxide solution are irritants and are harmful to eyes: wear eye protection throughout.', '家用氨水和氫氧化鈉溶液具刺激性，會傷害眼睛：全程都要戴護目鏡。'),
    tr('Never mix household cleaners. Bleach with ammonia, or bleach with acid, gives off toxic gases.', '絕對不可把家用清潔劑混在一起。漂白水與氨水混合，或漂白水與酸混合，都會產生有毒氣體。'),
    tr('Universal indicator solution is flammable (it is made up in ethanol) and stains: keep it away from flames.', '廣用指示劑溶液易燃（它是用乙醇配製的），而且會染色：要遠離火焰。'),
    tr('Do not taste anything in the laboratory, even food items.', '實驗室裡的任何東西都不可以嚐，即使是食品也一樣。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'ui', name: tr('Universal indicator', '廣用指示劑'), color: 'rgba(60,140,80,0.7)', form: 'drops', hazards: ['flammable'] },
    { id: 'vin', name: tr('Diluted white vinegar', '稀釋的白醋'), formula: 'CH3COOH', conc: '0.10 M', color: C.acid, form: 'solution' },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.10 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['health'] },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 190, props: { slots: 5 } },
    { id: 'tLemon', kind: 'testTube', on: 'rack', label: tr('Lemon juice', '檸檬汁'), state: { level: 0.5, color: 'rgba(238,228,150,0.42)' } },
    { id: 'tVinegar', kind: 'testTube', on: 'rack', label: tr('Vinegar', '食醋'), props: { labelRow: 1 }, state: { level: 0.5, color: C.water } },
    { id: 'tWater', kind: 'testTube', on: 'rack', label: tr('Water', '水'), props: { labelRow: 2 }, state: { level: 0.5, color: C.water } },
    { id: 'tSoda', kind: 'testTube', on: 'rack', label: tr('Baking soda', '小蘇打'), state: { level: 0.5, color: C.water } },
    { id: 'tAmmonia', kind: 'testTube', on: 'rack', label: tr('Ammonia', '氨水'), props: { labelRow: 1 }, state: { level: 0.5, color: C.water } },
    { id: 'burette', kind: 'burette', x: 660, label: tr('Burette', '滴定管') },
    { id: 'flask', kind: 'flask', x: 660, label: tr('Conical flask', '錐形瓶') },
    { id: 'meter', kind: 'meter', x: 440, label: tr('pH meter', 'pH 計'), props: { title: 'pH', probe: 'flask' }, state: { reading: '', unit: '' } },
  ],
  micro: {
    caption: tr('Lemon juice contains citric acid. Some of its molecules release `H^+` ions into the water.', '檸檬汁含有檸檬酸。部分檸檬酸分子會在水中釋出 `H^+`。'),
    species: { h: H, oh: OH, w: W, a: { label: 'A^-', color: '#e8d27a', r: 12 } },
    init: { h: 9, a: 9, w: 6 },
  },
  steps: [
    test('tLemon', 'lemon juice', 2, tr('red', '紅色'), liquid(tr('Lemon juice, pH 2: plenty of `H^+` ions (shown with the citrate ions, `A^-`, they came from).', '檸檬汁，pH 2：有大量的 `H^+`（圖中同時畫出釋出它們的檸檬酸根離子 `A^-`）。'), 9, 0, { a: { label: 'A^-', color: '#e8d27a', r: 12 } }, { a: 9 }), {
      detail: tr('A few drops are enough. Swirl, then compare the colour with the chart supplied with the indicator.', '幾滴就夠了。搖晃均勻後，把顏色和指示劑所附的色卡比對。'),
      explain: tr('Red means strongly acidic. The acid in lemon juice is citric acid.', '紅色表示強酸性。檸檬汁中的酸是檸檬酸。'),
    }),
    test('tVinegar', 'vinegar', 3, tr('orange-red', '橙紅色'), liquid(tr('Vinegar, pH 3: ethanoic acid is a weak acid, so only a few of its molecules have split up to give `H^+`.', '食醋，pH 3：乙酸是弱酸，所以只有少數分子解離出 `H^+`。'), 3, 0, { ha: { label: 'CH3COOH', color: '#c9b98a', r: 15 }, a: { label: 'CH3COO^-', color: '#e8d27a', r: 14 } }, { ha: 7, a: 3 }), {
      explain: tr('Vinegar is a dilute solution of ethanoic acid. It is acidic, but a little less so than lemon juice.', '食醋是乙酸的稀溶液。它是酸性的，但比檸檬汁稍弱一些。'),
    }),
    test('tWater', 'water', 7, tr('green', '綠色'), liquid(tr('Pure water, pH 7: a very few water molecules split into `H^+` and `OH^-`, always in equal numbers.', '純水，pH 7：只有極少數水分子解離成 `H^+` 和 `OH^-`，而且兩者的數目永遠相等。'), 1, 1, {}, { w: 16 }), {
      explain: tr('Green is neutral: the tiny numbers of `H^+` and `OH^-` ions are equal.', '綠色表示中性：極少量的 `H^+` 和 `OH^-` 數目相等。'),
    }),
    test('tSoda', 'baking soda solution', 8, tr('blue-green', '藍綠色'), liquid(tr('Baking soda solution, pH 8: hydrogencarbonate ions take a few `H^+` from water, leaving a small excess of `OH^-`.', '小蘇打水，pH 8：碳酸氫根離子從水中奪取少量的 `H^+`，使 `OH^-` 稍微過量。'), 0, 2, { na: { label: 'Na^+', color: '#b9a6e8', r: 9 }, b: { label: 'HCO3^-', color: '#9fd8d0', r: 14 } }, { na: 7, b: 7 }), {
      explain: tr('Baking soda is sodium hydrogencarbonate, `NaHCO3`. Its solution is only just alkaline.', '小蘇打就是碳酸氫鈉 `NaHCO3`。它的溶液只呈微弱的鹼性。'),
    }),
    {
      title: tr('Predict the colour for household ammonia', '預測家用氨水的顏色'),
      action: {
        type: 'choose',
        prompt: tr('Household ammonia is a cleaning liquid that is a much stronger alkali than baking soda. What colour will the indicator turn?', '家用氨水是一種清潔用的液體，鹼性比小蘇打強得多。指示劑會變成什麼顏色？'),
        options: [tr('Red', '紅色'), tr('Yellow', '黃色'), tr('Green', '綠色'), tr('Dark blue to purple', '深藍色到紫色')],
        answer: 3,
        feedback: [
          tr('Red is the colour for a strong acid.', '紅色是強酸的顏色。'),
          tr('Yellow is the colour for a very weak acid, around pH 6.', '黃色是極弱酸的顏色，pH 約為 6。'),
          tr('Green is neutral.', '綠色表示中性。'),
          null,
        ],
      },
      explain: tr('The further above pH 7, the more the colour moves from blue-green through blue towards purple.', 'pH 比 7 大得越多，顏色就越由藍綠色經藍色變向紫色。'),
    },
    test('tAmmonia', 'household ammonia', 11, tr('dark blue-purple', '深藍紫色'), liquid(tr('Household ammonia, pH 11: ammonia molecules take `H^+` from water, leaving plenty of `OH^-` ions.', '家用氨水，pH 11：氨分子從水中奪取 `H^+`，留下大量的 `OH^-`。'), 0, 6, { n: { label: 'NH3', color: '#b8f0c8', r: 11 }, nh4: { label: 'NH4^+', color: '#ffb86b', r: 12 } }, { n: 8, nh4: 6 }), {
      explain: tr('Ammonia solution is clearly alkaline. Bleach is more alkaline still, but it cannot be tested this way because it destroys the indicator dyes.', '氨水明顯呈鹼性。漂白水的鹼性更強，但不能用這種方法檢驗，因為它會破壞指示劑中的染料。'),
      safety: tr('Household ammonia irritates the eyes and nose. Do not sniff it.', '家用氨水會刺激眼睛和鼻子，不可湊近聞。'),
    }),
    {
      title: tr('Compare lemon juice with vinegar', '比較檸檬汁與食醋'),
      action: {
        type: 'input',
        prompt: tr('Each pH unit is a tenfold change in `H^+` concentration. Using your two pH values, how many times greater is the `H^+` concentration in the lemon juice than in the vinegar?', 'pH 每相差 1，`H^+` 的濃度就相差十倍。根據你測得的兩個 pH，檸檬汁中 `H^+` 的濃度是食醋的幾倍？'),
        answer: (d) => 10 ** (d['pH of vinegar'] - d['pH of lemon juice']),
        tolerance: 0.01,
        unit: tr('times', '倍'),
        solution: tr('The pH values are 2 and 3, a difference of 1 unit. One unit is a factor of 10, so lemon juice has 10 times the H⁺ concentration of the vinegar. (A difference of 2 units would be 10 × 10 = 100 times.)', '兩者的 pH 分別是 2 和 3，相差 1。pH 相差 1 就是 10 倍，所以檸檬汁的 H⁺ 濃度是食醋的 10 倍。（如果相差 2，就是 10 × 10 = 100 倍。）'),
      },
      explain: tr('A small difference in pH is a big difference in acidity.', 'pH 相差一點點，酸性就相差很多。'),
    },
    {
      title: tr('Choose a remedy', '選擇處理方法'),
      action: {
        type: 'choose',
        prompt: tr('A bee sting is acidic. Which of the five liquids would be the most sensible to dab on it to neutralise the acid?', '被蜜蜂螫到時，毒液是酸性的。五種液體中，塗哪一種來中和酸最合適？'),
        options: [tr('Lemon juice', '檸檬汁'), tr('Baking soda solution', '小蘇打水'), tr('Vinegar', '食醋'), tr('Water', '水')],
        answer: 1,
        feedback: [
          tr('Lemon juice is an acid itself, so it would add to the problem.', '檸檬汁本身就是酸，只會讓情況更糟。'),
          null,
          tr('Vinegar is an acid. It is the traditional remedy for wasp stings, which are alkaline.', '食醋是酸。它是處理胡蜂螫傷的傳統方法，因為胡蜂的毒液是鹼性的。'),
          tr('Water is neutral: it dilutes the acid but does not neutralise it.', '水是中性的：它能稀釋酸，卻不能中和酸。'),
        ],
      },
      explain: tr('An acid is neutralised by an alkali. Baking soda is a weak alkali that is safe on skin; household ammonia would be too harsh.', '酸要用鹼來中和。小蘇打是弱鹼，用在皮膚上很安全；家用氨水則太刺激了。'),
    },
    {
      title: tr('Measure 20.0 mL of diluted white vinegar into the conical flask', '量取 20.0 mL 稀釋的白醋，放入錐形瓶'),
      detail: tr('The vinegar has been diluted with water to about one eighth of its usual strength. A pH probe dips into the flask so that you can follow the pH as a number while you watch the colour.', '這份白醋已經加水稀釋到原來濃度的八分之一左右。錐形瓶中插有 pH 計的電極，讓你在觀察顏色的同時，也能看到 pH 的數值。'),
      action: { type: 'add', reagent: 'vin', to: 'flask', amount: '20.0 mL', mode: 'pipette' },
      effects: [
        { on: 'flask', set: { level: 0.26, color: C.acid }, over: 1.2 },
        { on: 'meter', set: { reading: '2.88' }, over: 0.4, delay: 0.9 },
      ],
      observe: tr('A colourless solution. The pH meter reads 2.88.', '無色溶液。pH 計的讀數為 2.88。'),
      micro: {
        caption: tr('Diluted vinegar: mostly whole ethanoic acid molecules, with a few split into `H^+` and ethanoate ions. Alkali will bring `OH^-` ions.', '稀釋的白醋：大部分是完整的乙酸分子，只有少數解離成 `H^+` 和乙酸根離子。加入的鹼會帶來 `OH^-`。'),
        species: {
          ha: { label: 'CH3COOH', color: '#c9b98a', r: 15 },
          a: { label: 'CH3COO^-', color: '#e8d27a', r: 14 },
          h: H,
          oh: OH,
          na: { label: 'Na^+', color: '#b9a6e8', r: 10 },
          w: W,
        },
        init: { ha: 8, h: 1, a: 1 },
        rules: [
          { a: 'ha', b: 'oh', out: ['a', 'w'] },
          { a: 'h', b: 'oh', out: ['w'] },
        ],
      },
    },
    {
      title: tr('Add 5 drops of universal indicator to the flask', '在錐形瓶中加入 5 滴廣用指示劑'),
      action: { type: 'add', reagent: 'ui', to: 'flask', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'flask', set: { stir: 0.6 }, over: 0.3 },
        { on: 'flask', set: { color: ui(2.88) }, over: 1, delay: 0.2 },
        { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 1 },
      ],
      observe: tr('The diluted vinegar turns **orange-red**: about pH 3, as in the test tube.', '稀釋的白醋變成**橙紅色**：pH 約為 3，和試管中的結果一樣。'),
      wrong: [{ if: 'add:phph>flask', say: tr('Phenolphthalein has only one colour change, near pH 9. To watch the pH pass through every stage you need universal indicator.', '酚酞只有一次變色，在 pH 9 附近。要觀察 pH 經過每個階段的變化，必須用廣用指示劑。') }],
    },
    {
      title: tr('Fill the burette with sodium hydroxide solution', '將氫氧化鈉溶液裝入滴定管'),
      detail: tr('Fill it below eye level, through a funnel, and take the funnel out afterwards.', '裝填時管口要低於眼睛的高度，並使用漏斗；裝好後把漏斗取下。'),
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: tr('The burette is filled to the 0.00 mL mark with colourless sodium hydroxide.', '滴定管中裝入無色的氫氧化鈉溶液，液面在 0.00 mL 刻度。'),
      wrong: [{ if: 'add:naoh>flask', say: tr('Poured straight in, the alkali would shoot past neutral. Put it in the burette so that you can add it a little at a time.', '如果直接倒進去，鹼會一下子就加過頭，超過中性。要把它裝在滴定管裡，才能一點一點地加。') }],
    },
    {
      title: tr('Predict the colour at the neutral point', '預測中性時的顏色'),
      action: {
        type: 'choose',
        prompt: tr('You will add alkali until the solution in the flask is neutral. What colour will the indicator be at that moment?', '你要加入鹼，直到錐形瓶中的溶液呈中性。那時指示劑會是什麼顏色？'),
        options: [tr('Red', '紅色'), tr('Purple', '紫色'), tr('Green', '綠色'), tr('Colourless', '無色')],
        answer: 2,
        feedback: [
          tr('Red means the solution is strongly acidic.', '紅色表示溶液呈強酸性。'),
          tr('Purple means too much alkali has been added.', '紫色表示鹼加得太多了。'),
          null,
          tr('Universal indicator is coloured at every pH.', '廣用指示劑在任何 pH 都有顏色。'),
        ],
      },
      explain: tr('A neutral solution is pH 7, and universal indicator is green at pH 7.', '中性溶液的 pH 是 7，而廣用指示劑在 pH 7 時呈綠色。'),
    },
    {
      title: tr('Add the alkali a little at a time until the indicator is green', '一點一點地加入鹼，直到指示劑變成綠色'),
      detail: tr('Run the alkali in and swirl. The colour creeps from orange-red through orange to yellow as the acid is used up. Once it is yellow, go **one drop at a time**: green arrives within a few drops, and one drop too many turns it blue.', '加入鹼液並搖晃錐形瓶。隨著酸被消耗，顏色會由橙紅色經橙色慢慢變成黃色。變成黃色後，就要**一滴一滴地加**：再幾滴就會變綠，多加一滴就會變藍。'),
      hints: [tr('Watch the pH meter as well as the colour. Slow right down once the pH passes 6.', '除了顏色，也要注意 pH 計。pH 超過 6 之後就要放得很慢。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'ph', analyte: { pKas: [4.76], conc: 0.1, volume: 20 }, titrant: { type: 'strong-base', conc: 0.1 } },
        indicator: { name: 'universal' },
        meter: 'meter',
        until: { fraction: 0.995, label: tr('green', '綠色') },
        tolerance: 0.1,
        graph: { title: tr('pH as alkali is added', '加入鹼時 pH 的變化'), yLabel: 'pH', yRange: [0, 14] },
        recordAs: tr('Volume of alkali to reach green', '變成綠色所需的鹼體積'),
      },
      observe: tr('Orange-red, orange, yellow, then **green** at pH 7 after about 19.9 mL of alkali.', '橙紅色、橙色、黃色，加入約 19.9 mL 的鹼之後，在 pH 7 時變成**綠色**。'),
      equation: 'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
      explain: tr('The `OH^-` ions have removed almost all the acid, and the solution is neutral. The colour moved slowly at first and fast at the end because each pH unit is a tenfold change in `H^+`.', '`OH^-` 幾乎把所有的酸都反應掉了，溶液呈中性。顏色一開始變得慢、最後變得快，是因為 pH 每相差一個單位，`H^+` 就相差十倍。'),
      microAdd: { oh: 8, na: 8 },
    },
    {
      title: tr('Run in more alkali, up to the 21.0 mL mark', '繼續加入鹼，直到 21.0 mL 刻度'),
      detail: tr('See what happens when you go past the neutral point.', '看看超過中性點之後會發生什麼變化。'),
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'ph', analyte: { pKas: [4.76], conc: 0.1, volume: 20 }, titrant: { type: 'strong-base', conc: 0.1 } },
        indicator: { name: 'universal' },
        meter: 'meter',
        continued: true,
        until: { volume: 21 },
        graph: { title: tr('pH as alkali is added', '加入鹼時 pH 的變化'), yLabel: 'pH', yRange: [0, 14] },
      },
      observe: tr('The green turns blue within a drop or two and then **purple**. The pH meter climbs past 11.', '只要一兩滴，綠色就變成藍色，接著變成**紫色**。pH 計的讀數升到 11 以上。'),
      explain: tr('There is no acid left for the extra `OH^-` ions to react with, so the solution is now alkaline.', '已經沒有酸可以和多出來的 `OH^-` 反應，所以溶液現在呈鹼性。'),
      microAdd: { oh: 3, na: 3 },
    },
    {
      title: tr('Name the products of neutralisation', '說出中和反應的產物'),
      action: {
        type: 'choose',
        prompt: tr('Ethanoic acid, the acid in vinegar, was neutralised by sodium hydroxide. What did the flask contain at the green point (apart from the indicator)?', '食醋中的酸（乙酸）被氫氧化鈉中和了。溶液呈綠色時，錐形瓶中有什麼（指示劑除外）？'),
        options: [
          tr('A solution of a salt, sodium ethanoate, in water', '一種鹽（乙酸鈉）的水溶液'),
          tr('A mixture of acid and alkali that have not reacted', '尚未反應的酸和鹼的混合物'),
          tr('Pure water only', '只有純水'),
          tr('Sodium metal and vinegar', '金屬鈉和食醋'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('They do react: `OH^-` ions take `H^+` from the acid as soon as they meet.', '它們確實會反應：`OH^-` 一遇到酸，就會奪走酸的 `H^+`。'),
          tr('The `Na^+` ions and the ethanoate ions are still there in solution.', '`Na^+` 和乙酸根離子仍然留在溶液中。'),
          tr('Neutralisation does not release the elements.', '中和反應不會產生元素態的物質。'),
        ],
      },
      explain: tr('Acid + alkali → salt + water. Here the salt is sodium ethanoate.', '酸 + 鹼 → 鹽 + 水。這裡的鹽是乙酸鈉。'),
    },
  ],
  wrong: [
    { if: 'add:phph>*', say: tr('Phenolphthalein only shows whether a solution is above or below about pH 9. Universal indicator gives a colour for every pH.', '酚酞只能顯示溶液的 pH 是高於還是低於 9 左右。廣用指示劑則在每個 pH 都有對應的顏色。') },
    { if: 'add:vin>*', say: tr('The diluted vinegar is measured into the conical flask, and only once the household liquids have been tested.', '稀釋的白醋要量取後放入錐形瓶，而且要等家用液體都檢驗完才進行。') },
    { if: 'add:naoh>*', say: tr('The sodium hydroxide goes into the burette for the neutralisation.', '氫氧化鈉要裝在滴定管裡，供中和使用。') },
    { if: 'add:ui>burette', say: tr('The indicator goes in with the liquid being tested, not in the burette.', '指示劑要加在待測的液體裡，不是加在滴定管裡。') },
  ],
  summary: [
    tr('pH below 7 is acidic, 7 is neutral, above 7 is alkaline. Universal indicator runs red, orange, yellow, green, blue, purple across the scale.', 'pH 小於 7 為酸性，等於 7 為中性，大於 7 為鹼性。廣用指示劑的顏色隨 pH 由小到大依序為紅、橙、黃、綠、藍、紫。'),
    tr('Lemon juice and vinegar are acids; baking soda is a weak alkali; household ammonia is a stronger alkali.', '檸檬汁和食醋是酸；小蘇打是弱鹼；家用氨水是較強的鹼。'),
    tr('Each pH unit is a tenfold change in `H^+` concentration.', 'pH 每相差一個單位，`H^+` 的濃度就相差十倍。'),
    tr('Neutralisation: `H^+ + OH^- -> H2O`. Acid + alkali → salt + water.', '中和：`H^+ + OH^- -> H2O`。酸 + 鹼 → 鹽 + 水。'),
    tr('Near the neutral point the pH changes very quickly, so the alkali must be added drop by drop.', '接近中性點時 pH 變化得非常快，所以鹼必須一滴一滴地加。'),
  ],
  cover: 12,
});
