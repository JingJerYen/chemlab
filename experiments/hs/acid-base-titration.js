// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

export default defineExperiment({
  id: 'acid-base-titration',
  title: tr('Acid–base titration', '酸鹼滴定'),
  subtitle: tr('Find the concentration of hydrochloric acid with standard sodium hydroxide.', '用氫氧化鈉標準溶液求出鹽酸的濃度。'),
  level: 'hs',
  field: 'analytical',
  topics: ['titration', 'acids-bases', 'stoichiometry'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Ti',
  objective: tr(
    'Determine the concentration of a hydrochloric acid solution by titrating 25.0 mL portions against 0.100 M sodium hydroxide, using phenolphthalein as the indicator.',
    '以酚酞為指示劑，用 0.100 M 氫氧化鈉滴定 25.0 mL 的鹽酸，求出鹽酸的濃度。',
  ),
  theory: [
    tr(
      'A **titration** measures how much of one solution reacts exactly with a known volume of another. One solution has an accurately known concentration (the **standard solution**); the other is the unknown.',
      '**滴定**是測量一種溶液需要多少體積，才能與已知體積的另一種溶液恰好完全反應。其中一種溶液的濃度已精確得知（**標準溶液**），另一種則是待測溶液。',
    ),
    tr(
      'Hydrochloric acid and sodium hydroxide react in a 1 : 1 ratio, so at the **equivalence point** the moles of `OH^-` added equal the moles of `H^+` that were in the flask. Phenolphthalein is colourless in acid and pink above about pH 8.3, so the first permanent pale pink marks the **endpoint**.',
      '鹽酸與氫氧化鈉以 1 : 1 的比例反應，所以到達**當量點**時，加入的 `OH^-` 莫耳數等於錐形瓶中原有的 `H^+` 莫耳數。酚酞在酸性溶液中無色，pH 高於約 8.3 時呈粉紅色，因此第一次出現不褪色的淡粉紅色就是**滴定終點**。',
    ),
    tr(
      'Because the pH jumps from about 4 to 10 within a single drop near equivalence, the last part of a titration is always done dropwise with swirling.',
      '接近當量點時，只要一滴就能讓 pH 從約 4 跳到 10，所以滴定的最後階段一定要一滴一滴地加，並且邊加邊搖晃錐形瓶。',
    ),
  ],
  equations: ['HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)', 'H^+(aq) + OH^-(aq) -> H2O(l)'],
  safety: [
    tr('Sodium hydroxide is corrosive and especially dangerous to eyes: wear goggles throughout.', '氫氧化鈉具腐蝕性，對眼睛特別危險：全程都要戴護目鏡。'),
    tr('Fill the burette below eye level, using a funnel, and remove the funnel before titrating.', '裝填滴定管時，管口要低於眼睛的高度，並使用漏斗；開始滴定前要把漏斗取下。'),
    tr('Rinse splashes off skin with plenty of water straight away.', '皮膚被濺到時，立刻用大量清水沖洗。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: tr('unknown', '濃度未知'), color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['health'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['wash-bottle'],
  scene: [
    { id: 'burette', kind: 'burette', x: 470, label: tr('Burette', '滴定管') },
    { id: 'flask', kind: 'flask', x: 470, label: tr('Conical flask', '錐形瓶') },
    { id: 'waste', kind: 'beaker', x: 760, label: tr('Waste beaker', '廢液燒杯'), scale: 0.9 },
  ],
  micro: {
    caption: tr('In the flask: hydrochloric acid is fully ionised into `H^+` and `Cl^-`.', '錐形瓶中：鹽酸完全解離成 `H^+` 與 `Cl^-`。'),
    species: {
      h: { label: 'H^+', color: '#ff6b5e', r: 9 },
      cl: { label: 'Cl^-', color: '#7ed957', r: 13 },
      oh: { label: 'OH^-', color: '#5aa9ff', r: 11 },
      na: { label: 'Na^+', color: '#c9a6ff', r: 10 },
      w: { label: 'H2O', color: '#dfefff', r: 8 },
    },
    init: {},
    rules: [{ a: 'h', b: 'oh', out: ['w'] }],
  },
  steps: [
    {
      title: tr('Fill the burette with sodium hydroxide solution', '將氫氧化鈉溶液裝入滴定管'),
      detail: tr(
        'In the lab you first rinse the burette with a little of the alkali, then fill it through a funnel and run some through the tap so the tip holds no air bubble.',
        '在實驗室裡，要先用少量鹼液潤洗滴定管，再透過漏斗裝滿，然後打開活栓放出一些溶液，把尖嘴裡的氣泡趕出來。',
      ),
      hints: [tr('The standard solution, the one whose concentration you know, goes in the burette.', '標準溶液，也就是已知濃度的那一種，要裝在滴定管裡。')],
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: tr('The burette is filled to the 0.00 mL mark with colourless sodium hydroxide.', '滴定管中裝入無色的氫氧化鈉溶液，液面在 0.00 mL 刻度。'),
      explain: tr('Rinsing with the titrant first means leftover water cannot dilute it.', '先用滴定液潤洗，管內殘留的水就不會把它稀釋。'),
      wrong: [{ if: 'add:hcl>burette', say: tr('The acid is the unknown: it is measured out with a pipette into the flask. The burette takes the standard sodium hydroxide.', '鹽酸是待測溶液，要用吸量管量取後放入錐形瓶。滴定管裝的是氫氧化鈉標準溶液。') }],
    },
    {
      title: tr('Pipette 25.0 mL of the hydrochloric acid into the conical flask', '用吸量管取 25.0 mL 鹽酸放入錐形瓶'),
      detail: tr(
        'A volumetric pipette delivers a fixed, accurate volume. Let it drain under gravity and touch the tip on the glass; never blow out the last drop.',
        '球形吸量管能準確量取固定的體積。讓溶液靠重力自然流出，並把管尖輕靠在瓶壁上；絕對不要把最後一滴吹出來。',
      ),
      hints: [tr('The unknown solution is measured accurately into the flask that sits under the burette.', '待測溶液要準確量取，放進滴定管下方的錐形瓶。')],
      action: { type: 'add', reagent: 'hcl', to: 'flask', amount: '25.0 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.28, color: C.acid }, over: 1.4 }],
      observe: tr('The flask holds 25.0 mL of colourless acid.', '錐形瓶中有 25.0 mL 無色的鹽酸。'),
      microAdd: { h: 8, cl: 8 },
    },
    {
      title: tr('Add 3 drops of phenolphthalein indicator', '加入 3 滴酚酞指示劑'),
      detail: tr('Use only a few drops: indicators are weak acids themselves and too much would use up some alkali.', '只需要幾滴：指示劑本身是弱酸，加太多會消耗一部分的鹼。'),
      action: { type: 'add', reagent: 'phph', to: 'flask', amount: tr('3 drops', '3 滴') },
      effects: [{ on: 'flask', set: { stir: 0.6 }, over: 0.3 }, { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.6 }],
      observe: tr('The solution stays colourless.', '溶液仍然無色。'),
      explain: tr('Phenolphthalein is colourless below about pH 8.', '酚酞在 pH 約 8 以下呈無色。'),
    },
    {
      title: tr('Predict the endpoint', '預測滴定終點'),
      action: {
        type: 'choose',
        prompt: tr('What will you see at the endpoint of this titration?', '這個滴定到達終點時，你會看到什麼？'),
        options: [
          tr('The first permanent pale pink colour', '第一次出現不褪色的淡粉紅色'),
          tr('A deep magenta colour', '深紫紅色'),
          tr('The solution turning from pink to colourless', '溶液由粉紅色變成無色'),
          tr('A white precipitate', '白色沉澱'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Deep magenta means you have added too much alkali. The endpoint is the first faint pink that stays.', '深紫紅色表示鹼加得太多了。終點是第一次出現、而且不會褪去的淡粉紅色。'),
          tr('That would be the change if the alkali were in the flask and the acid in the burette.', '如果鹼在錐形瓶、酸在滴定管裡，才會是這種變化。'),
          tr('Sodium chloride is soluble, so no solid forms.', '氯化鈉可溶於水，所以不會產生固體。'),
        ],
      },
      explain: tr('One drop past equivalence makes the solution slightly alkaline, and phenolphthalein turns pale pink. A darker colour means overshoot.', '超過當量點一滴，溶液就會略呈鹼性，酚酞變成淡粉紅色。顏色越深，表示滴過頭越多。'),
    },
    {
      title: tr('Titrate to the endpoint', '滴定至終點'),
      detail: tr(
        'Run the alkali in quickly at first, swirling. When the pink flash takes longer to fade, slow down and finish **one drop at a time**. Record as soon as a pale pink lasts.',
        '一開始可以快速加入鹼液，同時搖晃錐形瓶。當粉紅色要比較久才褪去時，就放慢速度，最後**一滴一滴地加**。淡粉紅色不再褪去時，立刻記錄讀數。',
      ),
      hints: [tr('Watch where the drops land: a pink flash that fades on swirling tells you the endpoint is close.', '注意液滴落下的地方：如果出現粉紅色、搖晃後又褪去，表示快到終點了。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'ph', analyte: { pKas: [], conc: 0.0924, volume: 25, spectator: -1 }, titrant: { type: 'strong-base', conc: 0.1 } },
        indicator: { name: 'phenolphthalein' },
        graph: { title: tr('Titration curve', '滴定曲線'), yLabel: 'pH', yRange: [0, 14] },
      },
      observe: tr('A permanent pale pink colour appears at the endpoint.', '到達終點時，溶液出現不褪色的淡粉紅色。'),
      equation: 'H^+(aq) + OH^-(aq) -> H2O(l)',
      explain: tr('All the `H^+` from the acid has now been neutralised; the next drop of alkali leaves `OH^-` in excess.', '酸中所有的 `H^+` 都已被中和；再多加一滴鹼，`OH^-` 就過量了。'),
      microAdd: { oh: 8, na: 8 },
    },
    {
      title: tr('Calculate the concentration of the acid', '計算鹽酸的濃度'),
      action: {
        type: 'input',
        prompt: tr('Use your titre, 25.0 mL of acid and 0.100 M NaOH. What is the concentration of the hydrochloric acid?', '利用你的滴定體積、25.0 mL 的鹽酸和 0.100 M 的 NaOH，算出鹽酸的濃度是多少？'),
        answer: (d) => (0.1 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: tr(
          'Moles of NaOH = 0.100 × titre ÷ 1000. The ratio is 1 : 1, so moles of HCl are the same. Concentration = moles ÷ 0.0250 dm³ = 0.100 × titre ÷ 25.0, about 0.092 mol dm⁻³ for a titre near 23.1 mL.',
          'NaOH 的莫耳數 = 0.100 × 滴定體積 ÷ 1000。反應比例為 1 : 1，所以 HCl 的莫耳數相同。濃度 = 莫耳數 ÷ 0.0250 dm³ = 0.100 × 滴定體積 ÷ 25.0；滴定體積約 23.1 mL 時，濃度約為 0.092 mol dm⁻³。',
        ),
      },
      record: [{ label: tr('Ratio HCl : NaOH', 'HCl : NaOH 的莫耳數比'), value: '1 : 1' }],
    },
  ],
  wrong: [
    { if: 'add:phph>burette', say: tr('The indicator goes in the conical flask with the solution being titrated, not in the burette.', '指示劑要加在錐形瓶中的待測溶液裡，不是加在滴定管裡。') },
    { if: 'add:water>burette', say: tr('Water in the burette would dilute the standard solution and make every titre too large.', '滴定管裡如果有水，會稀釋標準溶液，使每次的滴定體積都偏大。') },
    { if: 'add:*>waste', say: tr('The waste beaker is only for rinsings.', '廢液燒杯只用來裝潤洗後的廢液。') },
  ],
  summary: [
    tr('The standard solution goes in the burette; the unknown is pipetted into the flask.', '標準溶液裝在滴定管裡；待測溶液用吸量管量取後放入錐形瓶。'),
    tr('Approach the endpoint dropwise: the first **permanent** pale pink is the endpoint.', '接近終點時要逐滴加入：第一次出現**不褪色**的淡粉紅色就是終點。'),
    tr('In a real titration, repeat until two titres agree within 0.10 mL and average them.', '實際滴定時要重複操作，直到有兩次滴定體積相差在 0.10 mL 以內，再取平均值。'),
    tr('Use `n = cV` on both sides and the mole ratio from the balanced equation.', '酸和鹼兩邊都用 `n = cV`，再配合平衡方程式中的莫耳數比來計算。'),
  ],
  cover: 5,
});
