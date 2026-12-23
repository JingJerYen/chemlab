// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const PKA = 4.76;
// Universal indicator colours at the pH values met in this experiment.
const UI = {
  buffer: 'rgba(240,158,48,0.80)', // pH 4.76: orange
  bufferAcid: 'rgba(240,150,48,0.80)', // pH 4.58: orange, hardly changed
  bufferBase: 'rgba(238,166,46,0.80)', // pH 4.94: orange, a shade yellower
  neutral: 'rgba(88,182,74,0.80)', // pH 7: green
  acid: 'rgba(212,44,44,0.82)', // pH 1.7: red
  alkali: 'rgba(82,60,166,0.86)', // pH 12.3: violet
};

const SPECIES = {
  ha: { label: 'HA', color: '#f0a35a', r: 13 },
  a: { label: 'A^-', color: '#6fd0a0', r: 12 },
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};
/** HA ionises slightly and recombines; A- removes added H+, HA removes added OH-. */
const RULES = [
  { a: 'ha', out: ['a', 'h'], rate: 0.012 },
  { a: 'a', b: 'h', out: ['ha'] },
  { a: 'ha', b: 'oh', out: ['a', 'w'] },
  { a: 'h', b: 'oh', out: ['w'] },
];

export default defineExperiment({
  id: 'buffer-solutions',
  title: tr('Buffer solutions', '緩衝溶液'),
  subtitle: tr('Make an ethanoate buffer and compare how it and pure water respond to added acid and alkali.', '配製乙酸–乙酸鈉緩衝溶液，並比較它和純水在加入酸、鹼後的反應。'),
  level: 'adv',
  field: 'physical',
  topics: ['acids-bases', 'equilibrium'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Bf',
  objective: tr('Prepare an ethanoic acid / sodium ethanoate buffer, measure its pH, and compare the change in pH of the buffer and of deionised water when small amounts of strong acid and strong alkali are added.', '配製乙酸／乙酸鈉緩衝溶液並測量其 pH，再比較加入少量強酸和強鹼時，緩衝溶液與去離子水的 pH 變化。'),
  theory: [
    tr('A **buffer solution** resists changes in pH when small amounts of acid or alkali are added. An acidic buffer contains a weak acid and its conjugate base in similar, fairly large concentrations: here `CH3COOH` and `CH3COO^-` (from sodium ethanoate).', '**緩衝溶液**在加入少量酸或鹼時，能抵抗 pH 的變化。酸性緩衝溶液含有濃度相近、而且都相當大的弱酸及其共軛鹼：本實驗是 `CH3COOH` 和 `CH3COO^-`（來自乙酸鈉）。'),
    tr('Added `H^+` is removed by the base, `CH3COO^- + H^+ -> CH3COOH`. Added `OH^-` is removed by the acid, `CH3COOH + OH^- -> CH3COO^- + H2O`. Either way the ratio of base to acid changes only slightly.', '加入的 `H^+` 被共軛鹼除去：`CH3COO^- + H^+ -> CH3COOH`。加入的 `OH^-` 被弱酸除去：`CH3COOH + OH^- -> CH3COO^- + H2O`。不論哪一種情況，鹼與酸的比例都只有些微改變。'),
    tr('The pH follows the **Henderson–Hasselbalch equation**, pH = pKa + log([`CH3COO^-`] / [`CH3COOH`]), with pKa = 4.76 for ethanoic acid. Because both species share one solution, the ratio of concentrations equals the ratio of moles.', 'pH 遵循**韓德森–哈塞巴赫方程式**（Henderson–Hasselbalch equation）：pH = pKa + log([`CH3COO^-`] / [`CH3COOH`])，乙酸的 pKa = 4.76。因為兩種粒子在同一份溶液中，濃度的比等於莫耳數的比。'),
  ],
  equations: [
    'CH3COOH(aq) <=> CH3COO^-(aq) + H^+(aq)',
    'CH3COO^-(aq) + H^+(aq) -> CH3COOH(aq)',
    'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
  ],
  safety: [
    tr('Sodium hydroxide at 1.00 M is corrosive and can cause permanent eye damage: wear goggles and rinse any splash with water for several minutes.', '1.00 M 的氫氧化鈉具腐蝕性，可能造成眼睛永久性傷害：要戴護目鏡，被濺到時要用水沖洗數分鐘。'),
    tr('Hydrochloric acid at 1.00 M irritates eyes and skin.', '1.00 M 的鹽酸會刺激眼睛和皮膚。'),
    tr('Universal indicator is dissolved in ethanol and is flammable: keep it away from flames.', '廣用指示劑溶於乙醇，屬易燃物：要遠離火源。'),
    tr('Rinse the pH probes with deionised water between readings and handle the glass bulbs gently.', '每次讀數之間要用去離子水沖洗 pH 電極，玻璃球泡要小心輕放。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hac', name: tr('Ethanoic acid', '乙酸'), formula: 'CH3COOH', conc: '0.200 M', color: C.acid, form: 'solution' },
    { id: 'naac', name: tr('Sodium ethanoate', '乙酸鈉'), formula: 'CH3COONa', conc: '0.200 M', color: C.water, form: 'solution' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'ui', name: tr('Universal indicator', '廣用指示劑'), color: UI.neutral, form: 'drops', hazards: ['flammable'] },
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1.00 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '1.00 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
  ],
  scene: [
    { id: 'meterB', kind: 'meter', x: 170, label: tr('pH meter 1', 'pH 計 1'), props: { title: 'pH', probe: 'buffer' }, state: { reading: '' } },
    { id: 'buffer', kind: 'beaker', x: 335, scale: 0.9, label: tr('Buffer', '緩衝溶液') },
    { id: 'control', kind: 'beaker', x: 505, scale: 0.9, label: tr('Water', '水') },
    { id: 'meterW', kind: 'meter', x: 670, label: tr('pH meter 2', 'pH 計 2'), props: { title: 'pH', probe: 'control' }, state: { reading: '' } },
  ],
  micro: {
    caption: tr('Ethanoic acid (HA) on its own: nearly all molecules, with very few `A^-` and `H^+` ions.', '只有乙酸（HA）時：幾乎全是分子，只有極少數的 `A^-` 和 `H^+` 離子。'),
    species: SPECIES,
    init: {},
    rules: RULES,
  },
  steps: [
    {
      title: tr('Measure 25.0 mL of 0.200 M ethanoic acid into the buffer beaker', '量取 25.0 mL 的 0.200 M 乙酸放入緩衝溶液燒杯'),
      detail: tr('Use a pipette: the pH of the buffer depends on the ratio of the two volumes.', '要用吸量管：緩衝溶液的 pH 取決於兩種溶液的體積比。'),
      action: { type: 'add', reagent: 'hac', to: 'buffer', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { level: 0.26, color: C.acid }, over: 1.2 },
        { on: 'meterB', set: { reading: '2.73' }, over: 0.2, delay: 1.1 },
      ],
      observe: tr('Meter 1 reads 2.73: the pH of 0.200 M ethanoic acid.', 'pH 計 1 的讀數是 2.73：這是 0.200 M 乙酸的 pH。'),
      microAdd: { ha: 8 },
    },
    {
      title: tr('Predict the effect of the salt', '預測加入鹽類的影響'),
      action: {
        type: 'choose',
        prompt: tr('Sodium ethanoate solution will now be added to the ethanoic acid. What will happen to the pH?', '接下來要在乙酸中加入乙酸鈉溶液。pH 會怎樣變化？'),
        options: [
          tr('It stays at 2.73: a salt is neutral', '維持在 2.73：鹽是中性的'),
          tr('It falls: more ethanoate means more acid', '下降：乙酸根變多表示酸變多'),
          tr('It rises: extra ethanoate ions push the ionisation of the acid back to the left', '上升：多出的乙酸根離子使酸的解離平衡向左移動'),
          tr('It jumps to above 12: sodium compounds are alkalis', '跳到 12 以上：鈉的化合物都是鹼'),
        ],
        answer: 2,
        feedback: [
          tr('Sodium ethanoate supplies ethanoate ions, which are part of the acid equilibrium.', '乙酸鈉會提供乙酸根離子，而乙酸根離子是酸解離平衡的一部分。'),
          tr('Ethanoate is the conjugate **base** of ethanoic acid.', '乙酸根是乙酸的共軛**鹼**。'),
          null,
          tr('Ethanoate is only a weak base. The pH rises, but not that far.', '乙酸根只是弱鹼。pH 會上升，但不會升那麼多。'),
        ],
      },
      explain: tr('In `CH3COOH <=> CH3COO^- + H^+`, adding the product `CH3COO^-` shifts the position of equilibrium to the left and lowers `[H^+]`.', '在 `CH3COOH <=> CH3COO^- + H^+` 中，加入生成物 `CH3COO^-` 會使平衡向左移動，`[H^+]` 因而降低。'),
    },
    {
      title: tr('Add 25.0 mL of 0.200 M sodium ethanoate and swirl', '加入 25.0 mL 的 0.200 M 乙酸鈉並搖晃'),
      action: { type: 'add', reagent: 'naac', to: 'buffer', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { level: 0.52, stir: 0.7 }, over: 1.2 },
        { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 1.2 },
        { on: 'meterB', set: { reading: '4.76' }, over: 0.2, delay: 1.2 },
      ],
      observe: tr('The pH rises from 2.73 to 4.76. The beaker now holds 50 mL of buffer.', 'pH 由 2.73 上升到 4.76。燒杯中現在有 50 mL 緩衝溶液。'),
      explain: tr('The buffer contains 5.00 mmol of `CH3COOH` and 5.00 mmol of `CH3COO^-`: large, equal reserves of a weak acid and its conjugate base.', '緩衝溶液含有 5.00 mmol 的 `CH3COOH` 和 5.00 mmol 的 `CH3COO^-`：弱酸和它的共軛鹼都有大量而且等量的儲備。'),
      micro: {
        caption: tr('The buffer: plenty of HA molecules and plenty of `A^-` ions. Added `H^+` is caught by `A^-`; added `OH^-` is caught by HA. (`Na^+` and `Cl^-` are not shown.)', '緩衝溶液：有大量的 HA 分子和大量的 `A^-` 離子。加入的 `H^+` 被 `A^-` 抓住；加入的 `OH^-` 被 HA 抓住。（`Na^+` 與 `Cl^-` 未畫出。）'),
        species: SPECIES,
        init: { ha: 8, a: 8 },
        rules: RULES,
      },
    },
    {
      title: tr('Record the pH of the buffer', '記錄緩衝溶液的 pH'),
      detail: tr('Click pH meter 1.', '點一下 pH 計 1。'),
      action: { type: 'measure', item: 'meterB' },
      record: [{ label: tr('pH of buffer', '緩衝溶液的 pH'), value: 4.76 }],
      observe: tr('Buffer: pH 4.76, equal to the pKa of ethanoic acid.', '緩衝溶液：pH 4.76，等於乙酸的 pKa。'),
      explain: tr('With equal moles of acid and base the log term is log 1 = 0, so pH = pKa.', '酸和鹼的莫耳數相等時，對數項為 log 1 = 0，所以 pH = pKa。'),
    },
    {
      title: tr('Pour 50 mL of deionised water into the second beaker', '在第二個燒杯中倒入 50 mL 去離子水'),
      detail: tr('This is the control: the same volume, but with nothing in it to react with added acid or alkali.', '這是對照組：體積相同，但裡面沒有任何能與外加的酸或鹼反應的物質。'),
      action: { type: 'add', reagent: 'water', to: 'control', amount: '50 mL' },
      effects: [
        { on: 'control', set: { level: 0.52, color: C.water }, over: 1.2 },
        { on: 'meterW', set: { reading: '7.00' }, over: 0.2, delay: 1.1 },
      ],
      observe: tr('Meter 2 reads 7.00.', 'pH 計 2 的讀數是 7.00。'),
      explain: tr('Freshly boiled deionised water is neutral. Water that has stood in air reads a little lower, because it dissolves carbon dioxide.', '剛煮沸過的去離子水是中性的。在空氣中放置過的水讀數會稍低，因為它溶解了二氧化碳。'),
      record: [{ label: tr('pH of water', '水的 pH'), value: 7 }],
    },
    {
      title: tr('Add 5 drops of universal indicator to the buffer', '在緩衝溶液中加入 5 滴廣用指示劑'),
      detail: tr('The indicator lets you see the pH as a colour, alongside the meter reading.', '加了指示劑，除了 pH 計的讀數，你還能從顏色看出 pH。'),
      action: { type: 'add', reagent: 'ui', to: 'buffer', amount: tr('5 drops', '5 滴') },
      effects: [{ on: 'buffer', set: { color: UI.buffer, stir: 0.6 }, over: 0.8 }, { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 0.8 }],
      observe: tr('The buffer turns orange.', '緩衝溶液變成橙色。'),
    },
    {
      title: tr('Add 5 drops of universal indicator to the water', '在水中加入 5 滴廣用指示劑'),
      action: { type: 'add', reagent: 'ui', to: 'control', amount: tr('5 drops', '5 滴') },
      effects: [{ on: 'control', set: { color: UI.neutral, stir: 0.6 }, over: 0.8 }, { on: 'control', set: { stir: 0 }, over: 0.8, delay: 0.8 }],
      observe: tr('The water turns green: neutral.', '水變成綠色：中性。'),
    },
    {
      title: tr('Predict the effect of strong acid', '預測加入強酸的影響'),
      action: {
        type: 'choose',
        prompt: tr('1.0 mL of 1.00 M hydrochloric acid (1.00 mmol of `H^+`) will be added to each beaker. What do you expect?', '兩個燒杯各要加入 1.0 mL 的 1.00 M 鹽酸（1.00 mmol 的 `H^+`）。你預期會怎樣？'),
        options: [
          tr('The water changes by several pH units; the buffer by less than half a unit', '水的 pH 改變好幾個單位；緩衝溶液的變化不到半個單位'),
          tr('Both fall by the same amount: the same acid is added', '兩者下降的幅度相同：加入的酸是一樣的'),
          tr('Neither changes: 1 mL is too little to matter', '兩者都不變：1 mL 太少，沒有影響'),
          tr('The buffer changes more, because it already contains acid', '緩衝溶液變化比較大，因為它本來就含有酸'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The same amount of `H^+` goes in, but only one beaker contains a base that can remove it.', '加入的 `H^+` 一樣多，但只有一個燒杯裡有能除去它的鹼。'),
          tr('1 mmol of `H^+` in 50 mL of water is a 0.02 M solution of a strong acid.', '1 mmol 的 `H^+` 在 50 mL 水中，就是 0.02 M 的強酸溶液。'),
          tr('The ethanoate ions in the buffer mop up added `H^+`.', '緩衝溶液中的乙酸根離子會把加入的 `H^+` 吸收掉。'),
        ],
      },
      explain: tr('Water has nothing to react with the added `H^+`. The buffer has 5 mmol of ethanoate ions ready to accept it.', '水中沒有任何能與外加 `H^+` 反應的物質。緩衝溶液則有 5 mmol 的乙酸根離子可以接受它。'),
    },
    {
      title: tr('Add 1.0 mL of 1.00 M hydrochloric acid to the water', '在水中加入 1.0 mL 的 1.00 M 鹽酸'),
      action: { type: 'add', reagent: 'hcl', to: 'control', amount: '1.0 mL', mode: 'pipette' },
      effects: [
        { on: 'control', set: { color: UI.acid, level: 0.53, stir: 0.7 }, over: 0.7 },
        { on: 'control', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterW', set: { reading: '1.71' }, over: 0.2, delay: 0.6 },
      ],
      observe: tr('The water turns red at once and the meter drops from 7.00 to 1.71.', '水立刻變成紅色，pH 計的讀數由 7.00 降到 1.71。'),
      explain: tr('All of the added `H^+` stays in solution: `[H^+]` = 1.00 mmol ÷ 51 mL = 0.0196 mol dm⁻³.', '加入的 `H^+` 全部留在溶液中：`[H^+]` = 1.00 mmol ÷ 51 mL = 0.0196 mol dm⁻³。'),
      record: [{ label: tr('pH of water + HCl', '水 + HCl 的 pH'), value: 1.71 }],
      wrong: [{ if: 'add:hcl>buffer', say: tr('Add the acid to the water first, so that you see what an unbuffered liquid does.', '先把酸加到水中，看看沒有緩衝作用的液體會怎樣。') }],
    },
    {
      title: tr('Add 1.0 mL of 1.00 M hydrochloric acid to the buffer', '在緩衝溶液中加入 1.0 mL 的 1.00 M 鹽酸'),
      action: { type: 'add', reagent: 'hcl', to: 'buffer', amount: '1.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { color: UI.bufferAcid, level: 0.53, stir: 0.7 }, over: 0.7 },
        { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterB', set: { reading: '4.58' }, over: 0.2, delay: 0.6 },
      ],
      observe: tr('The buffer stays orange. The meter moves only from 4.76 to 4.58.', '緩衝溶液仍是橙色。pH 計的讀數只由 4.76 變成 4.58。'),
      equation: 'CH3COO^-(aq) + H^+(aq) -> CH3COOH(aq)',
      explain: tr('Ethanoate ions remove nearly all the added `H^+`. The buffer now holds 4.00 mmol of `CH3COO^-` and 6.00 mmol of `CH3COOH`.', '乙酸根離子除去了幾乎全部外加的 `H^+`。緩衝溶液現在含有 4.00 mmol 的 `CH3COO^-` 和 6.00 mmol 的 `CH3COOH`。'),
      record: [{ label: tr('pH of buffer + HCl', '緩衝溶液 + HCl 的 pH'), value: 4.58 }],
      microAdd: { h: 3 },
    },
    {
      title: tr('Add 2.0 mL of 1.00 M sodium hydroxide to the water', '在水中加入 2.0 mL 的 1.00 M 氫氧化鈉'),
      detail: tr('This is 2.00 mmol of `OH^-`: enough to neutralise the acid just added and leave 1.00 mmol in excess.', '這是 2.00 mmol 的 `OH^-`：足以中和剛才加入的酸，還過量 1.00 mmol。'),
      action: { type: 'add', reagent: 'naoh', to: 'control', amount: '2.0 mL', mode: 'pipette' },
      effects: [
        { on: 'control', set: { color: UI.alkali, level: 0.55, stir: 0.7 }, over: 0.7 },
        { on: 'control', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterW', set: { reading: '12.28' }, over: 0.2, delay: 0.6 },
      ],
      observe: tr('The water swings from red to violet and the meter jumps from 1.71 to 12.28.', '水由紅色一下子變成紫色，pH 計的讀數由 1.71 跳到 12.28。'),
      explain: tr('With nothing to absorb the excess `OH^-`, the pH swings by more than ten units.', '沒有任何物質能吸收過量的 `OH^-`，pH 的變化超過十個單位。'),
      record: [{ label: tr('pH of water + HCl + NaOH', '水 + HCl + NaOH 的 pH'), value: 12.28 }],
      wrong: [{ if: 'add:naoh>buffer', say: tr('Add the alkali to the water first, then to the buffer.', '先把鹼加到水中，再加到緩衝溶液中。') }],
    },
    {
      title: tr('Add 2.0 mL of 1.00 M sodium hydroxide to the buffer', '在緩衝溶液中加入 2.0 mL 的 1.00 M 氫氧化鈉'),
      action: { type: 'add', reagent: 'naoh', to: 'buffer', amount: '2.0 mL', mode: 'pipette' },
      effects: [
        { on: 'buffer', set: { color: UI.bufferBase, level: 0.55, stir: 0.7 }, over: 0.7 },
        { on: 'buffer', set: { stir: 0 }, over: 0.8, delay: 0.8 },
        { on: 'meterB', set: { reading: '4.94' }, over: 0.2, delay: 0.6 },
      ],
      observe: tr('The buffer is still orange. The meter moves only from 4.58 to 4.94.', '緩衝溶液還是橙色。pH 計的讀數只由 4.58 變成 4.94。'),
      equation: 'CH3COOH(aq) + OH^-(aq) -> CH3COO^-(aq) + H2O(l)',
      explain: tr('Ethanoic acid molecules neutralise the added `OH^-`. The buffer now holds 6.00 mmol of `CH3COO^-` and 4.00 mmol of `CH3COOH`.', '乙酸分子中和了外加的 `OH^-`。緩衝溶液現在含有 6.00 mmol 的 `CH3COO^-` 和 4.00 mmol 的 `CH3COOH`。'),
      record: [{ label: tr('pH of buffer + HCl + NaOH', '緩衝溶液 + HCl + NaOH 的 pH'), value: 4.94 }],
      microAdd: { oh: 5 },
    },
    {
      title: tr('Calculate the pH of the buffer after the acid was added', '計算加酸後緩衝溶液的 pH'),
      action: {
        type: 'input',
        prompt: tr('After the hydrochloric acid went in, the buffer held 4.00 mmol of `CH3COO^-` and 6.00 mmol of `CH3COOH`. Use pH = pKa + log(base ÷ acid) with pKa = 4.76 to calculate its pH.', '加入鹽酸後，緩衝溶液含有 4.00 mmol 的 `CH3COO^-` 和 6.00 mmol 的 `CH3COOH`。利用 pH = pKa + log(鹼 ÷ 酸) 和 pKa = 4.76，算出它的 pH。'),
        answer: PKA + Math.log10(4 / 6),
        tolerance: 0.005,
        solution: tr('pH = 4.76 + log(4.00 ÷ 6.00) = 4.76 − 0.18 = 4.58, exactly what the meter showed.', 'pH = 4.76 + log(4.00 ÷ 6.00) = 4.76 − 0.18 = 4.58，與 pH 計的讀數完全相同。'),
      },
    },
    {
      title: tr('Calculate the pH of the water after the acid was added', '計算加酸後水的 pH'),
      action: {
        type: 'input',
        prompt: tr('The water beaker held 1.00 mmol of HCl in a total volume of 51 mL. Calculate its pH.', '裝水的燒杯中有 1.00 mmol 的 HCl，總體積為 51 mL。算出它的 pH。'),
        answer: -Math.log10(1 / 51),
        tolerance: 0.012,
        solution: tr('[H⁺] = 1.00 × 10⁻³ mol ÷ 0.051 dm³ = 0.0196 mol dm⁻³, so pH = −log(0.0196) = 1.71. The same acid moved the buffer by only 0.18.', '[H⁺] = 1.00 × 10⁻³ mol ÷ 0.051 dm³ = 0.0196 mol dm⁻³，所以 pH = −log(0.0196) = 1.71。同樣多的酸只讓緩衝溶液的 pH 改變 0.18。'),
      },
    },
    {
      title: tr('Explain how the buffer works', '說明緩衝溶液的作用原理'),
      action: {
        type: 'choose',
        prompt: tr('Which statement explains why the pH of the buffer hardly changed when sodium hydroxide was added?', '下列哪一項說明了加入氫氧化鈉時，緩衝溶液的 pH 為什麼幾乎不變？'),
        options: [
          tr('The sodium hydroxide did not dissolve in the buffer', '氫氧化鈉沒有溶在緩衝溶液裡'),
          tr('Ethanoic acid molecules reacted with the added `OH^-`, so the ratio of `CH3COO^-` to `CH3COOH` changed only a little', '乙酸分子與外加的 `OH^-` 反應，所以 `CH3COO^-` 與 `CH3COOH` 的比例只改變一點點'),
          tr('Sodium ions from the sodium ethanoate neutralised the `OH^-`', '乙酸鈉的鈉離子中和了 `OH^-`'),
          tr('The buffer contained no water for the `OH^-` to react with', '緩衝溶液中沒有水可以和 `OH^-` 反應'),
        ],
        answer: 1,
        feedback: [
          tr('It mixed in completely. Something in the buffer reacted with it.', '它已經完全混合了。是緩衝溶液中的某種物質與它反應。'),
          null,
          tr('Sodium ions are spectators: they do not react with hydroxide ions.', '鈉離子是旁觀離子：不會與氫氧根離子反應。'),
          tr('The buffer is an aqueous solution, just like the control.', '緩衝溶液和對照組一樣，都是水溶液。'),
        ],
      },
      explain: tr('A buffer works because it holds a reservoir of weak acid to remove `OH^-` and a reservoir of its conjugate base to remove `H^+`. It fails once either reservoir is used up: this one could absorb at most 5 mmol of acid or alkali.', '緩衝溶液之所以有效，是因為它儲備了弱酸來除去 `OH^-`，也儲備了共軛鹼來除去 `H^+`。任何一種儲備用完，它就失效了：這份緩衝溶液最多只能吸收 5 mmol 的酸或鹼。'),
    },
  ],
  wrong: [
    { if: 'add:naac>control', say: tr('The sodium ethanoate belongs in the buffer beaker. The second beaker is a control of plain water.', '乙酸鈉要加到緩衝溶液燒杯。第二個燒杯是只裝水的對照組。') },
    { if: 'add:hac>control', say: tr('The ethanoic acid belongs in the buffer beaker. The second beaker is a control of plain water.', '乙酸要加到緩衝溶液燒杯。第二個燒杯是只裝水的對照組。') },
    { if: 'add:water>buffer', say: tr('Diluting the buffer is not part of this experiment. The water goes in the second beaker as a control.', '這個實驗不需要稀釋緩衝溶液。水要加到第二個燒杯當對照組。') },
  ],
  summary: [
    tr('A buffer contains a weak acid and its conjugate base, both in good supply: here `CH3COOH` and `CH3COO^-`.', '緩衝溶液含有弱酸及其共軛鹼，而且兩者的量都很充足：本實驗是 `CH3COOH` 和 `CH3COO^-`。'),
    tr('Added `H^+` is removed by `CH3COO^-`; added `OH^-` is removed by `CH3COOH`.', '加入的 `H^+` 被 `CH3COO^-` 除去；加入的 `OH^-` 被 `CH3COOH` 除去。'),
    tr('pH = pKa + log([base] ÷ [acid]). Equal amounts give pH = pKa = 4.76.', 'pH = pKa + log([鹼] ÷ [酸])。兩者等量時，pH = pKa = 4.76。'),
    tr('1 mmol of strong acid moved 50 mL of water from pH 7.00 to 1.71, but the buffer only from 4.76 to 4.58.', '1 mmol 的強酸使 50 mL 水的 pH 由 7.00 變成 1.71，卻只讓緩衝溶液由 4.76 變成 4.58。'),
    tr('A buffer has a limited capacity: it stops working when the acid or the base component runs out.', '緩衝溶液的緩衝容量有限：酸或鹼其中一種成分用完，它就失去作用。'),
  ],
  cover: 10,
});
