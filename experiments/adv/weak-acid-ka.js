// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const PKA = 4.76;
const C_ACID = 0.092; // mol dm^-3, the "unknown" ethanoic acid
const HALF = 11.5; // mL: half of the 23.0 mL equivalence volume

const SPECIES = {
  ha: { label: 'HA', color: '#f0a35a', r: 13 },
  a: { label: 'A^-', color: '#6fd0a0', r: 12 },
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};
/** HA ionises slightly and recombines; hydroxide ions take the proton from HA or from free H+. */
const RULES = [
  { a: 'ha', out: ['a', 'h'], rate: 0.02 },
  { a: 'a', b: 'h', out: ['ha'] },
  { a: 'ha', b: 'oh', out: ['a', 'w'] },
  { a: 'h', b: 'oh', out: ['w'] },
];

/** @type {import('../../src/types').TitrationModel} */
const MODEL = { kind: 'ph', analyte: { pKas: [PKA], conc: C_ACID, volume: 25 }, titrant: { type: 'strong-base', conc: 0.1 } };

export default defineExperiment({
  id: 'weak-acid-ka',
  title: tr('Ka of a weak acid from its titration curve', '由滴定曲線求弱酸的 Ka'),
  subtitle: tr('Follow the titration of ethanoic acid with a pH meter and read pKa at half-neutralisation.', '用 pH 計追蹤乙酸的滴定，並在半中和點讀出 pKa。'),
  level: 'adv',
  field: 'physical',
  topics: ['acids-bases', 'titration', 'equilibrium'],
  minutes: 55,
  difficulty: 3,
  symbol: 'Ka',
  objective: tr('Record the pH curve for the titration of 25.0 mL of ethanoic acid with 0.100 M sodium hydroxide, find the equivalence volume, and determine Ka of ethanoic acid from the pH at half-neutralisation.', '用 0.100 M 氫氧化鈉滴定 25.0 mL 乙酸，記錄 pH 曲線，找出當量點體積，並由半中和點的 pH 求出乙酸的 Ka。'),
  theory: [
    tr('Ethanoic acid is a **weak acid**: only a small fraction of its molecules ionise, `CH3COOH <=> CH3COO^- + H^+`, with `Ka = [CH3COO^-][H^+] / [CH3COOH]`.', '乙酸是**弱酸**：只有一小部分的分子解離，`CH3COOH <=> CH3COO^- + H^+`，而 `Ka = [CH3COO^-][H^+] / [CH3COOH]`。'),
    tr('As alkali is added, ethanoic acid is converted into ethanoate ions. The mixture of the two is a **buffer**, so the pH rises only slowly until nearly all the acid has gone, then jumps steeply at the equivalence point.', '加入鹼時，乙酸轉變成乙酸根離子。兩者的混合物是**緩衝溶液**，所以 pH 只會緩慢上升，直到酸幾乎用完，才在當量點急遽跳升。'),
    tr('When exactly half the acid has been neutralised, `[CH3COOH] = [CH3COO^-]`. The two cancel in the Ka expression, leaving `Ka = [H^+]`, so **pH = pKa at half-neutralisation**.', '恰好有一半的酸被中和時，`[CH3COOH] = [CH3COO^-]`。兩者在 Ka 的式子中互相消去，剩下 `Ka = [H^+]`，所以**半中和點的 pH = pKa**。'),
    tr('At the equivalence point the solution contains only sodium ethanoate. The ethanoate ion is a weak base, so the solution is alkaline (pH above 7) and the indicator must change colour in that region.', '到達當量點時，溶液中只有乙酸鈉。乙酸根離子是弱鹼，所以溶液呈鹼性（pH 大於 7），指示劑必須在這個範圍內變色。'),
  ],
  equations: [
    'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
    'CH3COOH(aq) <=> CH3COO^-(aq) + H^+(aq)',
  ],
  safety: [
    tr('Sodium hydroxide, even at 0.100 M, is harmful to eyes: wear goggles and fill the burette below eye level.', '氫氧化鈉即使只有 0.100 M，也會傷害眼睛：要戴護目鏡，裝填滴定管時管口要低於眼睛的高度。'),
    tr('The glass bulb of a pH probe is fragile. Do not let the burette tip or the glass rod knock against it when you stir.', 'pH 電極的玻璃球泡很脆弱。攪拌時不要讓滴定管尖嘴或玻璃棒碰到它。'),
    tr('Rinse splashes of acid or alkali off skin with water.', '皮膚被酸或鹼濺到時，用水沖洗乾淨。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'hac', name: tr('Ethanoic acid', '乙酸'), formula: 'CH3COOH', conc: tr('about 0.1 M', '約 0.1 M'), color: C.acid, form: 'solution' },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['flammable', 'health'] },
    { id: 'mo', name: tr('Methyl orange', '甲基橙'), color: 'rgba(240,138,36,0.78)', form: 'drops' },
  ],
  scene: [
    { id: 'burette', kind: 'burette', x: 440, label: tr('Burette', '滴定管') },
    { id: 'beaker', kind: 'beaker', x: 440, scale: 0.85, label: tr('100 mL beaker', '100 mL 燒杯') },
    { id: 'meter', kind: 'meter', x: 660, label: tr('pH meter', 'pH 計'), props: { title: 'pH', probe: 'beaker' }, state: { reading: '' } },
  ],
  micro: {
    caption: tr('Ethanoic acid (HA) is mostly un-ionised molecules. A few split into `A^-` and `H^+`, and these recombine: a dynamic equilibrium.', '乙酸（HA）大部分是未解離的分子。少數分子解離成 `A^-` 和 `H^+`，這些離子又會重新結合：這是動態平衡。'),
    species: SPECIES,
    init: {},
    rules: RULES,
  },
  steps: [
    {
      title: tr('Fill the burette with 0.100 M sodium hydroxide', '將 0.100 M 氫氧化鈉裝入滴定管'),
      detail: tr('Rinse the burette with a little of the alkali first, then fill it and clear the air from the tip.', '先用少量鹼液潤洗滴定管，再裝滿，並把尖嘴裡的空氣趕出來。'),
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: tr('The burette is filled to 0.00 mL with colourless sodium hydroxide.', '滴定管中裝入無色的氫氧化鈉溶液，液面在 0.00 mL。'),
    },
    {
      title: tr('Predict the starting pH', '預測起始 pH'),
      action: {
        type: 'choose',
        prompt: tr('The ethanoic acid is about 0.1 M. Hydrochloric acid of that concentration has pH 1. What will the pH meter show for the ethanoic acid?', '乙酸的濃度約為 0.1 M。同樣濃度的鹽酸 pH 是 1。pH 計量到的乙酸 pH 會是多少？'),
        options: [
          tr('About 1: the concentration is the same', '約為 1：濃度相同'),
          tr('About 3: only a small fraction of the molecules are ionised', '約為 3：只有一小部分的分子解離'),
          tr('Exactly 7 until alkali is added', '加入鹼之前恰好是 7'),
          tr('About 13', '約為 13'),
        ],
        answer: 1,
        feedback: [
          tr('pH depends on `[H^+]`, not on the total acid concentration. A weak acid releases far fewer `H^+` ions.', 'pH 取決於 `[H^+]`，而不是酸的總濃度。弱酸釋出的 `H^+` 離子少得多。'),
          null,
          tr('It is still an acid, so the pH is below 7.', '它仍然是酸，所以 pH 小於 7。'),
          tr('That would be a strong alkali.', '那是強鹼的 pH。'),
        ],
      },
      explain: tr('For a weak acid `[H^+] = √(Ka × c)`. With Ka near 10⁻⁵ and c near 0.1, `[H^+]` is about 10⁻³ mol dm⁻³, pH about 3.', '弱酸的 `[H^+] = √(Ka × c)`。Ka 約為 10⁻⁵、c 約為 0.1 時，`[H^+]` 約為 10⁻³ mol dm⁻³，pH 約為 3。'),
    },
    {
      title: tr('Pipette 25.0 mL of the ethanoic acid into the beaker', '用吸量管取 25.0 mL 乙酸放入燒杯'),
      detail: tr('The pH probe has been calibrated in pH 4 and pH 7 buffers and rinsed with deionised water. A small beaker is used instead of a conical flask so that the probe can dip in beside the burette tip.', 'pH 電極已經用 pH 4 和 pH 7 的緩衝溶液校正過，並用去離子水沖洗。這裡用小燒杯代替錐形瓶，電極才能和滴定管尖嘴一起伸入液體中。'),
      action: { type: 'add', reagent: 'hac', to: 'beaker', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'beaker', set: { level: 0.3, color: C.acid }, over: 1.4 },
        { on: 'meter', set: { reading: '2.90' }, over: 0.2, delay: 1.2 },
      ],
      observe: tr('The bulb of the probe is covered and the meter gives a steady reading.', '電極的球泡已浸入液面下，pH 計的讀數穩定。'),
      microAdd: { ha: 11, a: 1, h: 1 },
    },
    {
      title: tr('Record the pH of the acid before any alkali is added', '記錄加鹼之前酸的 pH'),
      detail: tr('Click the pH meter to read it.', '點一下 pH 計讀取數值。'),
      action: { type: 'measure', item: 'meter' },
      record: [{ label: tr('Initial pH', '起始 pH'), value: 2.9 }],
      observe: tr('Initial pH: 2.90.', '起始 pH：2.90。'),
    },
    {
      title: tr('Add 3 drops of phenolphthalein', '加入 3 滴酚酞'),
      detail: tr('The indicator lets you see where its colour change falls on the curve the meter is drawing.', '加了指示劑，你就能看出它的變色點落在 pH 計所畫曲線的哪個位置。'),
      action: { type: 'add', reagent: 'phph', to: 'beaker', amount: tr('3 drops', '3 滴') },
      effects: [{ on: 'beaker', set: { stir: 0.6 }, over: 0.3 }, { on: 'beaker', set: { stir: 0 }, over: 0.8, delay: 0.6 }],
      observe: tr('The solution stays colourless.', '溶液仍然無色。'),
      wrong: [{ if: 'add:mo>beaker', say: tr('Methyl orange changes between pH 3.1 and 4.4, long before the equivalence point of a weak acid. Choose the indicator that changes above pH 8.', '甲基橙在 pH 3.1 到 4.4 之間變色，遠早於弱酸的當量點。請選擇在 pH 8 以上變色的指示劑。') }],
    },
    {
      title: tr('Titrate to the endpoint, watching the pH curve', '滴定至終點，同時觀察 pH 曲線'),
      detail: tr('Open the **Graph** tab. Add the alkali in portions, mixing after each, and watch how slowly the pH climbs at first. Go dropwise once the curve begins to steepen, and stop at the first permanent pale pink.', '打開**圖表**分頁。分次加入鹼液，每次加完都要混合均勻，並注意一開始 pH 上升得有多慢。曲線開始變陡時改成逐滴加入，第一次出現不褪色的淡粉紅色時就停止。'),
      hints: [tr('The pH creeps up through the buffer region, then leaps several units for a single drop. That leap is the equivalence point.', 'pH 在緩衝區內緩慢上升，然後只加一滴就跳升好幾個單位。這個跳升處就是當量點。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'beaker',
        model: MODEL,
        indicator: { name: 'phenolphthalein' },
        meter: 'meter',
        graph: { title: tr('Ethanoic acid with NaOH', '以 NaOH 滴定乙酸'), yLabel: 'pH', yRange: [0, 14] },
      },
      observe: tr('The pH rises gently from 2.9 to about 6 over the first 22 mL, then jumps from about 7 to 10 within two drops. The indicator turns pale pink in the middle of the jump.', '在最初的 22 mL 內，pH 由 2.9 緩緩上升到約 6，接著在兩滴之內由約 7 跳到 10。指示劑在跳升的中途變成淡粉紅色。'),
      equation: 'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
      explain: tr('While both `CH3COOH` and `CH3COO^-` are present the mixture is a buffer and resists the change in pH. Once the acid has gone, the next drop of alkali sends the pH up steeply.', '只要 `CH3COOH` 和 `CH3COO^-` 同時存在，混合物就是緩衝溶液，能抵抗 pH 的變化。酸一用完，再加一滴鹼，pH 就急遽上升。'),
      micro: {
        caption: tr('Each `OH^-` from the burette takes a proton from an HA molecule and leaves an `A^-` ion. At the equivalence point only `A^-` (and `Na^+`, not shown) is left.', '滴定管滴下的每個 `OH^-` 從一個 HA 分子取走一個質子，留下一個 `A^-` 離子。到達當量點時，只剩下 `A^-`（還有未畫出的 `Na^+`）。'),
        species: SPECIES,
        init: { ha: 11, a: 1, h: 1 },
        rules: RULES,
      },
      microAdd: { oh: 12 },
    },
    {
      title: tr('Interpret the equivalence point', '解釋當量點'),
      action: {
        type: 'choose',
        prompt: tr('The steep part of the curve is centred near pH 8.7, not pH 7. Why?', '曲線陡升段的中心在 pH 8.7 附近，而不是 pH 7。為什麼？'),
        options: [
          tr('Too much sodium hydroxide was added', '氫氧化鈉加得太多'),
          tr('The pH meter was not calibrated', 'pH 計沒有校正'),
          tr('Phenolphthalein raises the pH', '酚酞使 pH 升高'),
          tr('The ethanoate ion formed is a weak base and reacts with water to give `OH^-`', '生成的乙酸根離子是弱鹼，會與水反應產生 `OH^-`'),
        ],
        answer: 3,
        feedback: [
          tr('At the equivalence point the amounts are exactly equal. The solution is alkaline all the same.', '在當量點時，酸和鹼的量恰好相等，但溶液仍然呈鹼性。'),
          tr('The meter is correct. Think about what the beaker contains at equivalence.', 'pH 計沒有問題。想一想到達當量點時燒杯裡有什麼。'),
          tr('Three drops of indicator have no measurable effect on the pH.', '三滴指示劑對 pH 的影響小到測不出來。'),
          null,
        ],
      },
      equation: 'CH3COO^-(aq) + H2O(l) <=> CH3COOH(aq) + OH^-(aq)',
      explain: tr('At equivalence the beaker holds sodium ethanoate solution. The salt of a weak acid and a strong base is alkaline.', '到達當量點時，燒杯中是乙酸鈉溶液。弱酸與強鹼形成的鹽呈鹼性。'),
    },
    {
      title: tr('Judge the indicators', '評估指示劑'),
      action: {
        type: 'choose',
        prompt: tr('Methyl orange changes colour between pH 3.1 and 4.4. What would happen if it were used for this titration?', '甲基橙在 pH 3.1 到 4.4 之間變色。如果用它來做這個滴定，會怎樣？'),
        options: [
          tr('It would change gradually after only a few mL, long before the equivalence point', '才加了幾 mL 就逐漸變色，遠早於當量點'),
          tr('It would change at the same volume as phenolphthalein', '變色時的體積和酚酞相同'),
          tr('It would never change colour', '完全不會變色'),
          tr('It would change just after the equivalence point', '剛過當量點就變色'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Look at the curve: the pH passes 3.1 to 4.4 in the gently sloping buffer region.', '看看曲線：pH 是在平緩的緩衝區內通過 3.1 到 4.4 的。'),
          tr('The pH does pass through its range, early in the titration.', 'pH 確實會通過它的變色範圍，而且是在滴定的初期。'),
          tr('Its range lies well below the steep part of this curve.', '它的變色範圍遠低於這條曲線的陡升段。'),
        ],
      },
      explain: tr('An indicator must change within the steep part of the curve, here from about pH 7 to 10. Phenolphthalein (8.2 to 10) does; methyl orange does not.', '指示劑必須在曲線的陡升段內變色，這裡大約是 pH 7 到 10。酚酞（8.2 到 10）符合，甲基橙則不符合。'),
    },
    {
      title: tr('Empty and rinse the beaker', '倒空並沖洗燒杯'),
      detail: tr('Click the beaker. Rinse it and the probe with deionised water and dry the beaker, ready for a second sample.', '點一下燒杯。用去離子水沖洗燒杯和電極，並把燒杯擦乾，準備裝第二份樣品。'),
      action: { type: 'tap', item: 'beaker' },
      effects: [
        { on: 'beaker', set: { level: 0, color: C.water }, over: 0.7 },
        { on: 'meter', set: { reading: '' }, over: 0.1 },
      ],
      observe: tr('The beaker is empty, clean and dry.', '燒杯已倒空，而且乾淨、乾燥。'),
    },
    {
      title: tr('Refill the burette with sodium hydroxide', '重新將氫氧化鈉裝滿滴定管'),
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.2 }],
      observe: tr('The burette reads 0.00 mL again.', '滴定管的讀數回到 0.00 mL。'),
    },
    {
      title: tr('Pipette a fresh 25.0 mL of ethanoic acid into the beaker', '用吸量管再取 25.0 mL 乙酸放入燒杯'),
      action: { type: 'add', reagent: 'hac', to: 'beaker', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'beaker', set: { level: 0.3, color: C.acid }, over: 1.4 },
        { on: 'meter', set: { reading: '2.90' }, over: 0.2, delay: 1.2 },
      ],
      observe: tr('The meter reads 2.90 again.', 'pH 計的讀數又是 2.90。'),
      micro: {
        caption: tr('A fresh sample. When half the HA molecules have been turned into `A^-`, the two are present in equal numbers.', '新的一份樣品。當一半的 HA 分子變成 `A^-` 時，兩者的數目相等。'),
        species: SPECIES,
        init: { ha: 12 },
        rules: RULES,
      },
    },
    {
      title: tr('Run in exactly half the equivalence volume: 11.50 mL', '準確滴入當量點體積的一半：11.50 mL'),
      detail: tr('The equivalence volume, read from the steepest part of your curve, is 23.00 mL. Half of it converts exactly half of the acid into ethanoate ions.', '由曲線最陡的地方讀出的當量點體積是 23.00 mL。加入它的一半，恰好把一半的酸變成乙酸根離子。'),
      hints: [tr('At half-neutralisation `[CH3COOH] = [CH3COO^-]`. What does the Ka expression reduce to?', '在半中和點，`[CH3COOH] = [CH3COO^-]`。Ka 的式子會簡化成什麼？')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'beaker',
        model: MODEL,
        indicator: { name: 'phenolphthalein' },
        meter: 'meter',
        until: { volume: HALF },
      },
      effects: [{ on: 'beaker', set: { stir: 0.7 }, over: 0.3 }, { on: 'beaker', set: { stir: 0 }, over: 0.8, delay: 0.5 }],
      observe: tr('The burette has delivered 11.50 mL and the solution is still colourless. The pH has settled in the flat part of the curve.', '滴定管已滴出 11.50 mL，溶液仍然無色。pH 停在曲線平坦的部分。'),
      microAdd: { oh: 6 },
    },
    {
      title: tr('Record the pH at half-neutralisation', '記錄半中和點的 pH'),
      action: { type: 'measure', item: 'meter' },
      record: [{ label: tr('pH at half-equivalence', '半當量點的 pH'), value: PKA }],
      observe: tr('pH at half-neutralisation: 4.76.', '半中和點的 pH：4.76。'),
      explain: tr('Here `[CH3COOH] = [CH3COO^-]`, so `Ka = [H^+]` and the pH equals pKa.', '此時 `[CH3COOH] = [CH3COO^-]`，所以 `Ka = [H^+]`，pH 等於 pKa。'),
    },
    {
      title: tr('Calculate Ka', '計算 Ka'),
      action: {
        type: 'input',
        prompt: tr('pH = pKa at half-neutralisation. Use your reading to calculate Ka for ethanoic acid. (Type powers of ten as 1.2e-5.)', '在半中和點，pH = pKa。利用你的讀數算出乙酸的 Ka。（10 的次方請輸入成 1.2e-5 的形式。）'),
        answer: (d) => 10 ** -d['pH at half-equivalence'],
        tolerance: 0.04,
        unit: 'mol dm^-3',
        solution: tr('pKa = 4.76, so Ka = 10 to the power −4.76 = 1.74 × 10⁻⁵ mol dm⁻³.', 'pKa = 4.76，所以 Ka = 10 的 −4.76 次方 = 1.74 × 10⁻⁵ mol dm⁻³。'),
      },
    },
    {
      title: tr('Calculate the concentration of the ethanoic acid', '計算乙酸的濃度'),
      action: {
        type: 'input',
        prompt: tr('Use your titre from the first titration, 0.100 M NaOH and the 25.0 mL sample. What is the concentration of the ethanoic acid?', '利用第一次滴定的滴定體積、0.100 M 的 NaOH 和 25.0 mL 的樣品，算出乙酸的濃度是多少？'),
        answer: (d) => (0.1 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: tr('Moles of NaOH = 0.100 × 23.00 ÷ 1000 = 2.30 × 10⁻³ mol = moles of CH₃COOH (1 : 1). Concentration = 2.30 × 10⁻³ ÷ 0.0250 = 0.0920 mol dm⁻³.', 'NaOH 的莫耳數 = 0.100 × 23.00 ÷ 1000 = 2.30 × 10⁻³ mol = CH₃COOH 的莫耳數（1 : 1）。濃度 = 2.30 × 10⁻³ ÷ 0.0250 = 0.0920 mol dm⁻³。'),
      },
    },
    {
      title: tr('Check your Ka against the starting pH', '用起始 pH 驗證你的 Ka'),
      action: {
        type: 'input',
        prompt: tr('For a weak acid `[H^+] = √(Ka × c)`. Use your Ka and concentration to calculate the pH of the acid before any alkali was added.', '弱酸的 `[H^+] = √(Ka × c)`。利用你的 Ka 和濃度，算出加鹼之前酸的 pH。'),
        answer: (d) => 0.5 * (d['pH at half-equivalence'] - Math.log10((0.1 * d['Titre']) / 25)),
        tolerance: 0.012,
        solution: tr('[H⁺] = √(1.74 × 10⁻⁵ × 0.0920) = 1.26 × 10⁻³ mol dm⁻³, so pH = 2.90. This matches the reading you recorded at the start, which supports the value of Ka.', '[H⁺] = √(1.74 × 10⁻⁵ × 0.0920) = 1.26 × 10⁻³ mol dm⁻³，所以 pH = 2.90。這與你一開始記錄的讀數相符，可以佐證 Ka 的數值。'),
      },
    },
  ],
  wrong: [
    { if: 'add:mo>*', say: tr('Methyl orange changes colour between pH 3.1 and 4.4, which this titration passes long before the equivalence point. Use phenolphthalein.', '甲基橙在 pH 3.1 到 4.4 之間變色，而這個滴定遠在當量點之前就通過這個範圍了。請使用酚酞。') },
    { if: 'add:hac>burette', say: tr('The ethanoic acid is pipetted into the beaker. The burette takes the standard sodium hydroxide.', '乙酸要用吸量管量取後放入燒杯。滴定管裝的是氫氧化鈉標準溶液。') },
    { if: 'add:naoh>beaker', say: tr('The sodium hydroxide is run in from the burette so that its volume can be measured.', '氫氧化鈉要從滴定管滴入，才能量出它的體積。') },
  ],
  summary: [
    tr('A weak acid starts at a higher pH than a strong acid of the same concentration, and its curve has a flat **buffer region**.', '濃度相同時，弱酸的起始 pH 比強酸高，而且曲線有一段平坦的**緩衝區**。'),
    tr('At half-neutralisation `[HA] = [A^-]`, so pH = pKa. Ka is then 10 to the power −pKa.', '在半中和點，`[HA] = [A^-]`，所以 pH = pKa。Ka 就是 10 的 −pKa 次方。'),
    tr('The equivalence point of a weak acid with a strong base lies above pH 7, because the anion is a weak base.', '強鹼滴定弱酸的當量點高於 pH 7，因為弱酸的陰離子是弱鹼。'),
    tr('Choose an indicator that changes within the steep part of the curve: phenolphthalein, not methyl orange.', '要選擇在曲線陡升段內變色的指示劑：用酚酞，不用甲基橙。'),
  ],
  cover: 5,
});
