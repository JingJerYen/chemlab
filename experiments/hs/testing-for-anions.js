// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const NA = { label: 'Na^+', color: '#b9a6e8', r: 9 };
const NO3 = { label: 'NO3^-', color: '#8fd0a0', r: 12 };
const AG = { label: 'Ag^+', color: '#aeb8c4', r: 10 };

/**
 * Particle view for a halide ion meeting silver ions.
 * @returns {import('../../src/types').MicroDef}
 */
function halideView(ion, ionColor, ppt, pptColor, caption) {
  return {
    caption,
    species: {
      x: { label: ion, color: ionColor, r: 12 },
      ag: AG,
      na: NA,
      no3: NO3,
      p: { label: ppt, color: pptColor, r: 15 },
    },
    init: { x: 8, na: 8, ag: 8, no3: 8 },
    rules: [{ a: 'ag', b: 'x', out: ['p'] }],
    sink: ['p'],
  };
}

/** One halide tube: add acidified silver nitrate and watch the precipitate. */
function halide(tube, name, ion, ionColor, formula, pptColor, colourName, extra = {}) {
  return {
    title: tr(`Add acidified silver nitrate to the ${name} tube`, `在${name}試管中加入酸化的硝酸銀`),
    action: /** @type {const} */ ({ type: 'add', reagent: 'agno3', to: tube, amount: tr('10 drops', '10 滴') }),
    effects: [
      { on: tube, set: { level: 0.58, turbidity: 0.95, turbidityColor: pptColor }, over: 0.7 },
      { on: tube, set: { turbidity: 0.62, ppt: 0.8, pptColor }, over: 2.2, delay: 1 },
    ],
    observe: tr(`A **${colourName}** precipitate forms at once.`, `立刻產生**${colourName}**沉澱。`),
    equation: `Ag^+(aq) + ${ion}(aq) -> ${formula}(s)`,
    micro: halideView(ion, ionColor, formula, pptColor, tr(`\`Ag^+\` ions and \`${ion}\` ions join to make insoluble ${formula}. \`Na^+\` and \`NO3^-\` are spectators.`, `\`Ag^+\` 與 \`${ion}\` 結合，生成難溶的 ${formula}。\`Na^+\` 和 \`NO3^-\` 是旁觀離子。`)),
    ...extra,
  };
}

export default defineExperiment({
  id: 'testing-for-anions',
  title: tr('Testing for carbonate, sulfate and halide ions', '檢驗碳酸根、硫酸根與鹵素離子'),
  subtitle: tr('Use dilute acid, barium chloride and silver nitrate to identify negative ions, then an unknown salt.', '用稀酸、氯化鋇和硝酸銀辨認陰離子，再檢驗一種未知的鹽。'),
  level: 'hs',
  field: 'analytical',
  topics: ['qualitative-analysis', 'precipitation'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Ag',
  objective: tr('Carry out the standard tests for carbonate, sulfate, chloride, bromide and iodide ions on known salts, then use the same tests to identify the negative ion in an unknown salt X.', '用已知的鹽練習碳酸根、硫酸根、氯離子、溴離子、碘離子的標準檢驗法，再用同樣的方法找出未知鹽 X 中的陰離子。'),
  theory: [
    tr('**Carbonates** react with dilute acid to give carbon dioxide: you see fizzing, and the gas turns limewater milky.', '**碳酸鹽**與稀酸反應產生二氧化碳：可以看到冒泡，而且這種氣體會使澄清石灰水變混濁。'),
    tr('**Sulfate** ions give a white precipitate of barium sulfate with barium chloride solution. The sample is first acidified with dilute hydrochloric acid, which destroys any carbonate ions: barium carbonate is also white and insoluble, and would give a false positive.', '**硫酸根**離子遇氯化鋇溶液會產生白色的硫酸鋇沉澱。樣品要先用稀鹽酸酸化，把可能存在的碳酸根離子除去：因為碳酸鋇也是白色的難溶物，會造成誤判。'),
    tr('**Halide** ions give precipitates with silver nitrate solution acidified with dilute nitric acid: silver chloride is white, silver bromide is cream and silver iodide is yellow. Again the acid removes carbonate, which would otherwise precipitate as silver carbonate.', '**鹵素**離子遇到用稀硝酸酸化的硝酸銀溶液會產生沉澱：氯化銀是白色，溴化銀是淡黃色，碘化銀是黃色。同樣地，酸能除去碳酸根，否則會產生碳酸銀沉澱。'),
    tr('The acid used must not contain the ion being tested for. That is why hydrochloric acid is used before barium chloride, but nitric acid before silver nitrate.', '酸化所用的酸，不可含有要檢驗的離子。所以加氯化鋇之前用鹽酸，加硝酸銀之前則用硝酸。'),
  ],
  equations: [
    'CO3^2-(aq) + 2H^+(aq) -> CO2(g) + H2O(l)',
    'Ba^2+(aq) + SO4^2-(aq) -> BaSO4(s)',
    'Ag^+(aq) + Cl^-(aq) -> AgCl(s)',
    'Ag^+(aq) + Br^-(aq) -> AgBr(s)',
    'Ag^+(aq) + I^-(aq) -> AgI(s)',
  ],
  safety: [
    tr('Barium chloride solution is harmful if swallowed: wash your hands after the practical.', '氯化鋇溶液誤食有害：實驗結束後要洗手。'),
    tr('Silver nitrate solution is an irritant and stains skin and clothes black: wear gloves and wipe up spills at once.', '硝酸銀溶液具刺激性，還會把皮膚和衣物染黑：要戴手套，灑出來時立刻擦乾淨。'),
    tr('Dilute acids are irritants: wear eye protection and rinse splashes off skin.', '稀酸具刺激性：要戴護目鏡，皮膚被濺到時要用水沖洗。'),
    tr('Collect barium and silver residues in the waste container. Do not pour them down the sink.', '含鋇和含銀的廢棄物要收集在廢液桶中，不可倒入水槽。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
    { id: 'bacl2', name: tr('Barium chloride', '氯化鋇'), formula: 'BaCl2', conc: '0.1 M', color: C.water, form: 'drops', hazards: ['harmful'] },
    { id: 'agno3', name: tr('Acidified silver nitrate', '酸化的硝酸銀'), formula: 'AgNO3 + HNO3', conc: '0.05 M', color: C.water, form: 'drops', hazards: ['irritant', 'environment'] },
    { id: 'h2so4', name: tr('Sulfuric acid', '硫酸'), formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
  ],
  tools: [{ id: 'bung', name: tr('Bung and delivery tube', '橡皮塞與導管'), icon: 'stopper' }],
  scene: [
    { id: 'carb', kind: 'flask', x: 170, scale: 0.72, label: tr('Sodium carbonate', '碳酸鈉'), state: { solid: 0.3, solidKind: 'powder', solidColor: C.white } },
    { id: 'lime', kind: 'beaker', x: 300, scale: 0.6, label: tr('Limewater', '澄清石灰水'), state: { level: 0.6, color: C.water } },
    { id: 'dt', kind: 'tube', props: { from: 'carb', to: 'lime' }, state: { visible: 0 } },
    { id: 'rack', kind: 'rack', x: 580, props: { slots: 6 } },
    { id: 'tS', kind: 'testTube', on: 'rack', label: tr('sulfate tube', '硫酸根試管'), state: { label: 'SO₄²⁻', level: 0.46, color: C.water } },
    { id: 'tCl', kind: 'testTube', on: 'rack', label: tr('chloride tube', '氯離子試管'), state: { label: 'Cl⁻', level: 0.46, color: C.water } },
    { id: 'tBr', kind: 'testTube', on: 'rack', label: tr('bromide tube', '溴離子試管'), state: { label: 'Br⁻', level: 0.46, color: C.water } },
    { id: 'tI', kind: 'testTube', on: 'rack', label: tr('iodide tube', '碘離子試管'), state: { label: 'I⁻', level: 0.46, color: C.water } },
    { id: 'tX1', kind: 'testTube', on: 'rack', label: tr('tube X1', '試管 X1'), state: { label: 'X1', level: 0.46, color: C.water } },
    { id: 'tX2', kind: 'testTube', on: 'rack', label: tr('tube X2', '試管 X2'), state: { label: 'X2', level: 0.46, color: C.water } },
  ],
  micro: {
    caption: tr('Sodium carbonate: `CO3^2-` ions with `Na^+` ions. Acid will bring `H^+` ions.', '碳酸鈉：`CO3^2-` 與 `Na^+`。加入的酸會帶來 `H^+`。'),
    species: {
      co3: { label: 'CO3^2-', color: '#d9c88a', r: 14 },
      na: NA,
      h: { label: 'H^+', color: '#ff6b5e', r: 8 },
      cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
      co2: { label: 'CO2', color: '#c9ced6', r: 11 },
      w: { label: 'H2O', color: '#dfefff', r: 8 },
    },
    init: { co3: 6, na: 12 },
    rules: [{ a: 'co3', b: 'h', also: 'h', out: ['co2', 'w'] }],
    rise: ['co2'],
  },
  steps: [
    {
      title: tr('Add dilute hydrochloric acid to the sodium carbonate', '在碳酸鈉中加入稀鹽酸'),
      detail: tr('Have the bung and delivery tube ready: the gas comes off straight away.', '先把橡皮塞和導管準備好：氣體馬上就會冒出來。'),
      action: { type: 'add', reagent: 'hcl', to: 'carb', amount: '10 mL', mode: 'pour' },
      effects: [
        { on: 'carb', set: { level: 0.3, color: C.acid }, over: 0.7 },
        { on: 'carb', set: { bubbles: 0.9, foam: 0.3, solid: 0.14 }, over: 0.8, delay: 0.3 },
      ],
      observe: tr('Vigorous **fizzing**: a colourless gas is given off and the white solid starts to disappear.', '劇烈**冒泡**：產生無色氣體，白色固體開始消失。'),
      equation: 'CO3^2-(aq) + 2H^+(aq) -> CO2(g) + H2O(l)',
      explain: tr('Fizzing with dilute acid suggests a carbonate. The gas still has to be identified.', '遇稀酸冒泡，表示可能是碳酸鹽。但還需要確認產生的是什麼氣體。'),
      microAdd: { h: 12, cl: 12 },
    },
    {
      title: tr('Fit the bung and delivery tube so the gas bubbles through limewater', '裝上橡皮塞和導管，把氣體通入澄清石灰水'),
      hints: [tr('Fizzing only shows that a gas is made. Limewater identifies which gas it is.', '冒泡只能說明有氣體產生。用澄清石灰水才能確認是哪一種氣體。')],
      action: { type: 'use', tool: 'bung', on: 'carb' },
      effects: [
        { on: 'carb', set: { stopper: 1, foam: 0.1 }, over: 0.3 },
        { on: 'dt', set: { visible: 1 }, over: 0.4 },
        { on: 'lime', set: { bubbles: 0.6 }, over: 0.5, delay: 0.5 },
        { on: 'lime', set: { turbidity: 0.9, turbidityColor: C.caCO3 }, over: 2.2, delay: 0.9 },
        { on: 'carb', set: { bubbles: 0.3, solid: 0.04, foam: 0 }, over: 1.2, delay: 2.6 },
        { on: 'lime', set: { bubbles: 0.2 }, over: 1, delay: 2.8 },
      ],
      observe: tr('Bubbles pass through the limewater and it turns **milky white**.', '氣泡通過澄清石灰水，石灰水變成**白色混濁**。'),
      equation: 'Ca(OH)2(aq) + CO2(g) -> CaCO3(s) + H2O(l)',
      explain: tr('Carbon dioxide turns limewater milky because a fine white suspension of calcium carbonate forms.', '二氧化碳使澄清石灰水變混濁，是因為產生了細小的白色碳酸鈣懸浮顆粒。'),
    },
    {
      title: tr('Interpret the carbonate test', '解讀碳酸鹽的檢驗結果'),
      action: {
        type: 'choose',
        prompt: tr('A solid fizzes with dilute acid and the gas turns limewater milky. What does this show?', '某固體遇稀酸冒泡，產生的氣體使澄清石灰水變混濁。這說明了什麼？'),
        options: [
          tr('The gas is hydrogen, so the solid is a metal', '氣體是氫氣，所以固體是金屬'),
          tr('The gas is oxygen, so the solid is an oxide', '氣體是氧氣，所以固體是氧化物'),
          tr('The gas is carbon dioxide, so the solid is a carbonate', '氣體是二氧化碳，所以固體是碳酸鹽'),
          tr('The gas is chlorine, so the solid is a chloride', '氣體是氯氣，所以固體是氯化物'),
        ],
        answer: 2,
        feedback: [
          tr('Hydrogen has no effect on limewater. It is tested with a burning splint.', '氫氣對澄清石灰水沒有作用，要用點燃的木條檢驗。'),
          tr('Oxygen has no effect on limewater. It relights a glowing splint.', '氧氣對澄清石灰水沒有作用，它會使餘燼木條復燃。'),
          null,
          tr('Dilute acid does not release chlorine from a chloride, and chlorine does not turn limewater milky.', '稀酸不會使氯化物放出氯氣，而且氯氣也不會使澄清石灰水變混濁。'),
        ],
      },
      explain: tr('Acid + carbonate → salt + water + carbon dioxide.', '酸 + 碳酸鹽 → 鹽 + 水 + 二氧化碳。'),
    },
    {
      title: tr('Acidify the sulfate tube with dilute hydrochloric acid', '用稀鹽酸酸化硫酸根試管中的溶液'),
      detail: tr('A few drops are enough. Watch for any fizzing as the acid goes in.', '幾滴就夠了。加酸時注意有沒有冒泡。'),
      hints: [tr('The acid you choose must not contain the ion you are testing for.', '你選用的酸不可含有要檢驗的離子。')],
      action: { type: 'add', reagent: 'hcl', to: 'tS', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'tS', set: { level: 0.52 }, over: 0.6 },
        { on: 'carb', set: { bubbles: 0 }, over: 1 },
        { on: 'lime', set: { bubbles: 0, turbidity: 0.6, ppt: 0.15, pptColor: C.caCO3 }, over: 1.5 },
      ],
      observe: tr('No fizzing and no other change, so the sample contains no carbonate.', '沒有冒泡，也沒有其他變化，所以樣品不含碳酸根。'),
      wrong: [{ if: 'add:bacl2>tS', say: tr('Acidify first. Without acid, a carbonate would also give a white precipitate with barium chloride.', '要先酸化。沒有加酸的話，碳酸鹽遇到氯化鋇也會產生白色沉澱。') }],
    },
    {
      title: tr('Add barium chloride solution to the sulfate tube', '在硫酸根試管中加入氯化鋇溶液'),
      action: { type: 'add', reagent: 'bacl2', to: 'tS', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'tS', set: { level: 0.58, turbidity: 1, turbidityColor: C.baSO4 }, over: 0.6 },
        { on: 'tS', set: { turbidity: 0.7, ppt: 0.85, pptColor: C.baSO4 }, over: 2.4, delay: 1 },
      ],
      observe: tr('A dense **white** precipitate forms at once.', '立刻產生濃密的**白色**沉澱。'),
      equation: 'Ba^2+(aq) + SO4^2-(aq) -> BaSO4(s)',
      explain: tr('Barium sulfate is one of the least soluble salts known. `Na^+` and `Cl^-` stay in solution.', '硫酸鋇是已知最難溶的鹽類之一。`Na^+` 和 `Cl^-` 則留在溶液中。'),
      micro: {
        caption: tr('`Ba^2+` ions meet `SO4^2-` ions and lock together as insoluble barium sulfate. `Na^+` and `Cl^-` are spectators.', '`Ba^2+` 遇到 `SO4^2-` 就緊緊結合，成為難溶的硫酸鋇。`Na^+` 和 `Cl^-` 是旁觀離子。'),
        species: {
          so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
          ba: { label: 'Ba^2+', color: '#7fc8c0', r: 12 },
          na: NA,
          cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
          p: { label: 'BaSO4', color: C.baSO4, r: 16 },
        },
        init: { so4: 7, na: 10, ba: 7, cl: 10 },
        rules: [{ a: 'ba', b: 'so4', out: ['p'] }],
        sink: ['p'],
      },
    },
    {
      title: tr('Explain why the acid was added first', '說明為什麼要先加酸'),
      action: {
        type: 'choose',
        prompt: tr('Why is the sample acidified with hydrochloric acid before barium chloride is added?', '為什麼加入氯化鋇之前，要先用鹽酸把樣品酸化？'),
        options: [
          tr('To make the precipitate form faster', '使沉澱更快生成'),
          tr('To turn the sulfate ions into sulfuric acid', '把硫酸根離子變成硫酸'),
          tr('To dissolve the barium sulfate', '使硫酸鋇溶解'),
          tr('To remove carbonate ions, which would also give a white precipitate', '除去碳酸根離子，因為它也會產生白色沉澱'),
        ],
        answer: 3,
        feedback: [
          tr('The precipitate forms instantly anyway.', '沉澱本來就是瞬間生成的。'),
          tr('The sulfate ions are unchanged by the acid.', '酸不會使硫酸根離子發生變化。'),
          tr('Barium sulfate does not dissolve in dilute acid. That is exactly what makes the test reliable.', '硫酸鋇不溶於稀酸，這正是這個檢驗可靠的原因。'),
          null,
        ],
      },
      explain: tr('Barium carbonate is white and insoluble too, but it cannot form in acid. Sulfuric acid cannot be used because it would add sulfate ions.', '碳酸鋇也是白色的難溶物，但在酸性溶液中無法生成。不能用硫酸來酸化，因為它會帶入硫酸根離子。'),
    },
    halide('tCl', tr('chloride', '氯離子'), 'Cl^-', '#7ed957', 'AgCl', C.agCl, tr('white', '白色'), {
      detail: tr('The silver nitrate has already been acidified with dilute nitric acid.', '這瓶硝酸銀已經先用稀硝酸酸化過了。'),
      explain: tr('Silver chloride is white. It slowly turns grey-purple in daylight.', '氯化銀是白色的，在日光下會慢慢變成灰紫色。'),
    }),
    halide('tBr', tr('bromide', '溴離子'), 'Br^-', '#e8a66a', 'AgBr', C.agBr, tr('cream', '淡黃色'), {
      explain: tr('Silver bromide is cream: off-white with a hint of yellow. Compare it with the tube next to it.', '溴化銀是淡黃色的：白中帶一點黃。和旁邊的試管比較一下。'),
    }),
    halide('tI', tr('iodide', '碘離子'), 'I^-', '#c9a0e0', 'AgI', C.agI, tr('pale yellow', '黃色'), {
      explain: tr('Silver iodide is yellow. Hold the three tubes side by side against a white background to compare the colours.', '碘化銀是黃色的。把三支試管並排，襯著白色背景比較顏色。'),
    }),
    {
      title: tr('Test X for carbonate: add dilute hydrochloric acid to tube X1', '檢驗 X 是否含碳酸根：在試管 X1 中加入稀鹽酸'),
      detail: tr('Salt X has been dissolved in water and divided between tubes X1 and X2, so that each test starts with a fresh portion.', '鹽 X 已經溶於水，並分裝在試管 X1 和 X2 中，這樣每項檢驗都能使用一份未動過的樣品。'),
      action: { type: 'add', reagent: 'hcl', to: 'tX1', amount: tr('5 drops', '5 滴') },
      effects: [{ on: 'tX1', set: { level: 0.52 }, over: 0.6 }],
      observe: tr('No fizzing. X is not a carbonate.', '沒有冒泡。X 不是碳酸鹽。'),
    },
    {
      title: tr('Test X for sulfate: add barium chloride to tube X1', '檢驗 X 是否含硫酸根：在試管 X1 中加入氯化鋇'),
      action: { type: 'add', reagent: 'bacl2', to: 'tX1', amount: tr('5 drops', '5 滴') },
      effects: [{ on: 'tX1', set: { level: 0.58 }, over: 0.6 }],
      observe: tr('The solution stays clear and colourless. X is not a sulfate.', '溶液仍然澄清無色。X 不是硫酸鹽。'),
      explain: tr('A negative result is still a result: it rules an ion out.', '陰性結果也是一種結果：它排除了一種離子。'),
    },
    {
      title: tr('Test X for halides: add acidified silver nitrate to tube X2', '檢驗 X 是否含鹵素離子：在試管 X2 中加入酸化的硝酸銀'),
      hints: [tr('Tube X1 now contains chloride ions from the reagents you added. Which portion is still untouched?', '試管 X1 現在含有你加入的試劑所帶來的氯離子。哪一份樣品還沒有動過？')],
      action: { type: 'add', reagent: 'agno3', to: 'tX2', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 'tX2', set: { level: 0.58, turbidity: 0.95, turbidityColor: C.agBr }, over: 0.7 },
        { on: 'tX2', set: { turbidity: 0.62, ppt: 0.8, pptColor: C.agBr }, over: 2.2, delay: 1 },
      ],
      observe: tr('A **cream** precipitate forms. It matches the third halide tube, not the white or the yellow one.', '產生**淡黃色**沉澱。顏色和試管架上的第三支試管相同，而不是白色或黃色的那兩支。'),
      micro: halideView('X^-', '#d0d6de', 'AgX', C.agBr, tr('The unknown negative ions join `Ag^+` ions to give a cream solid. Which halide is it?', '未知的陰離子與 `Ag^+` 結合，產生淡黃色固體。它是哪一種鹵素離子？')),
      wrong: [{ if: 'add:agno3>tX1', say: tr('Tube X1 now contains chloride ions from the hydrochloric acid and barium chloride, so it would give a white precipitate whatever X is. Use the fresh portion in X2.', '試管 X1 現在含有來自鹽酸和氯化鋇的氯離子，所以不論 X 是什麼，都會產生白色沉澱。請使用 X2 中那份未動過的樣品。') }],
    },
    {
      title: tr('Identify the negative ion in salt X', '判斷鹽 X 中的陰離子'),
      action: {
        type: 'choose',
        prompt: tr('X: no fizzing with acid, no precipitate with barium chloride, a cream precipitate with acidified silver nitrate. Which ion does X contain?', 'X：加酸不冒泡，加氯化鋇沒有沉澱，加酸化的硝酸銀產生淡黃色沉澱。X 含有哪一種離子？'),
        options: [tr('Chloride, `Cl^-`', '氯離子 `Cl^-`'), tr('Bromide, `Br^-`', '溴離子 `Br^-`'), tr('Sulfate, `SO4^2-`', '硫酸根 `SO4^2-`'), tr('Carbonate, `CO3^2-`', '碳酸根 `CO3^2-`')],
        answer: 1,
        feedback: [
          tr('Silver chloride is pure white. This precipitate was cream.', '氯化銀是純白色的，而這個沉澱是淡黃色的。'),
          null,
          tr('A sulfate would have given a white precipitate with barium chloride.', '如果是硫酸鹽，加氯化鋇時就會產生白色沉澱。'),
          tr('A carbonate would have fizzed with the acid.', '如果是碳酸鹽，加酸時就會冒泡。'),
        ],
      },
      explain: tr('Cream silver bromide shows that X is a bromide. A flame test would identify the metal ion.', '淡黃色的溴化銀說明 X 是溴化物。金屬離子則可以用焰色試驗來辨認。'),
      record: [
        { label: tr('Carbonate + acid', '碳酸鹽 + 酸'), value: tr('fizzing, limewater milky', '冒泡，石灰水變混濁') },
        { label: tr('Sulfate + HCl + BaCl2', '硫酸鹽 + HCl + BaCl2'), value: tr('white ppt', '白色沉澱') },
        { label: tr('Chloride + AgNO3', '氯化物 + AgNO3'), value: tr('white ppt', '白色沉澱') },
        { label: tr('Bromide + AgNO3', '溴化物 + AgNO3'), value: tr('cream ppt', '淡黃色沉澱') },
        { label: tr('Iodide + AgNO3', '碘化物 + AgNO3'), value: tr('yellow ppt', '黃色沉澱') },
        { label: 'X', value: tr('cream ppt with AgNO3 only', '只與 AgNO3 產生淡黃色沉澱') },
      ],
    },
    {
      title: tr('Choose the right acid', '選擇正確的酸'),
      action: {
        type: 'choose',
        prompt: tr('Silver nitrate is acidified with dilute nitric acid. Why would hydrochloric acid be the wrong choice?', '硝酸銀是用稀硝酸酸化的。為什麼不能用鹽酸？'),
        options: [
          tr('It adds chloride ions, so every sample would give a white precipitate', '它會帶入氯離子，使每個樣品都產生白色沉澱'),
          tr('It is too weak to react with carbonates', '它的酸性太弱，無法與碳酸鹽反應'),
          tr('It would dissolve the silver halide precipitates', '它會使鹵化銀沉澱溶解'),
          tr('It would turn the solution yellow', '它會使溶液變成黃色'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Hydrochloric acid is a strong acid and reacts readily with carbonates.', '鹽酸是強酸，很容易與碳酸鹽反應。'),
          tr('Silver halides do not dissolve in dilute acids.', '鹵化銀不溶於稀酸。'),
          tr('Dilute hydrochloric acid is colourless.', '稀鹽酸是無色的。'),
        ],
      },
      explain: tr('The acid must never contain the ion you are testing for: nitric acid before silver nitrate, hydrochloric acid before barium chloride.', '酸化用的酸絕對不可含有要檢驗的離子：加硝酸銀前用硝酸，加氯化鋇前用鹽酸。'),
    },
  ],
  wrong: [
    { if: 'add:h2so4>*', say: tr('Sulfuric acid contains sulfate ions, so it would give a white precipitate with barium chloride whatever the sample is. Acidify with hydrochloric acid.', '硫酸含有硫酸根離子，所以不論樣品是什麼，遇到氯化鋇都會產生白色沉澱。請用鹽酸酸化。') },
    { if: 'add:bacl2>tCl', say: tr('Barium chloride tests for sulfate. For a halide use acidified silver nitrate.', '氯化鋇是用來檢驗硫酸根的。檢驗鹵素離子要用酸化的硝酸銀。') },
    { if: 'add:agno3>tS', say: tr('Silver nitrate tests for halides. This tube is for the sulfate test with barium chloride.', '硝酸銀是用來檢驗鹵素離子的。這支試管要用氯化鋇做硫酸根的檢驗。') },
    { if: 'add:agno3>carb', say: tr('The carbonate test only needs dilute acid and limewater.', '檢驗碳酸鹽只需要稀酸和澄清石灰水。') },
    { if: 'use:bung>*', say: tr('The bung and delivery tube fit the conical flask.', '橡皮塞和導管是裝在錐形瓶上的。') },
  ],
  summary: [
    tr('Carbonate: fizzes with dilute acid, and the gas (carbon dioxide) turns limewater milky.', '碳酸鹽：遇稀酸冒泡，產生的氣體（二氧化碳）使澄清石灰水變混濁。'),
    tr('Sulfate: white precipitate of barium sulfate with barium chloride, after acidifying with hydrochloric acid.', '硫酸鹽：先用鹽酸酸化，再加氯化鋇，產生白色的硫酸鋇沉澱。'),
    tr('Halides with acidified silver nitrate: chloride white, bromide cream, iodide yellow.', '鹵化物加酸化的硝酸銀：氯化物產生白色沉澱，溴化物淡黃色，碘化物黃色。'),
    tr('Acidify first to remove carbonate, and never with an acid that contains the ion you are testing for.', '先酸化以除去碳酸根，而且絕不可使用含有待檢驗離子的酸。'),
    tr('Use a fresh portion of the unknown for each test, and record negative results too.', '每項檢驗都要用一份未動過的未知樣品，陰性結果也要記錄下來。'),
  ],
  cover: 8,
});
