// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Limiting ionic molar conductivities at 25 °C, S cm² mol⁻¹.
const L_H = 349.8;
const L_OH = 198.6;
const L_NA = 50.1;
const L_CL = 76.3;

const N0 = 1.46; // mmol of HCl in the beaker (25.00 mL of 0.0584 M)
const V0 = 100; // mL in the beaker before titrating
const CT = 0.1; // mol dm⁻³ NaOH
const VEQ = N0 / CT; // 14.60 mL

/** Conductivity of the mixture in mS cm⁻¹ after v mL of NaOH (ideal dilute solution). */
function kappa(v) {
  const vt = V0 + v;
  const nOH = CT * v;
  const h = Math.max(N0 - nOH, 0) / vt;
  const oh = Math.max(nOH - N0, 0) / vt;
  return L_H * h + L_OH * oh + (L_NA * nOH) / vt + (L_CL * N0) / vt;
}

/** Reading corrected for dilution by the titrant. */
const corrected = (v) => /** @type {[number, number]} */ ([v, Number(((kappa(v) * (V0 + v)) / V0).toFixed(2))]);

const NONE = [{ at: 0, color: C.water }, { at: 0.995, color: C.water }, { at: 1.005, color: 'rgba(240,150,200,0.45)' }, { at: 1.04, color: C.phph }, { at: 2, color: C.phph }];

export default defineExperiment({
  id: 'conductometric-titration',
  title: tr('Conductometric titration', '導電度滴定'),
  subtitle: tr('Find the endpoint of an acid-base titration from the break in a conductivity graph.', '從導電度圖形的轉折點找出酸鹼滴定的終點。'),
  level: 'uni',
  field: 'analytical',
  topics: ['titration', 'acids-bases', 'electrochemistry'],
  minutes: 60,
  difficulty: 2,
  symbol: 'mS',
  objective: tr('Titrate 25.00 mL of hydrochloric acid with 0.100 M sodium hydroxide while measuring the conductivity, plot conductivity against volume, and find the endpoint and the acid concentration from the intersection of two straight lines.', '用 0.100 M 氫氧化鈉滴定 25.00 mL 鹽酸，同時測量導電度，畫出導電度對體積的圖，再由兩條直線的交點求出終點和酸的濃度。'),
  theory: [
    tr('A solution conducts because its ions move in an electric field. Each ion contributes in proportion to its concentration and its **molar ionic conductivity**. `H^+` (350 S cm² mol⁻¹) and `OH^-` (199) are far more mobile than ordinary ions such as `Na^+` (50) or `Cl^-` (76), because protons hop along the hydrogen-bond network of water.', '溶液能導電，是因為其中的離子在電場中移動。每種離子的貢獻與它的濃度和**離子莫耳導電度**成正比。`H^+`（350 S cm² mol⁻¹）和 `OH^-`（199）的移動速率遠大於 `Na^+`（50）或 `Cl^-`（76）這類一般離子，因為質子可以沿著水的氫鍵網絡跳躍傳遞。'),
    tr('Before the endpoint each `OH^-` added removes one fast `H^+` and leaves a slow `Na^+` in its place, so the conductivity **falls** steeply. After the endpoint nothing is left to react: `Na^+` and fast `OH^-` simply accumulate and the conductivity **rises**. The graph is a V whose point is the equivalence point.', '終點之前，每加入一個 `OH^-` 就消耗一個移動快的 `H^+`，換成一個移動慢的 `Na^+`，所以導電度急遽**下降**。終點之後已經沒有東西可以反應：`Na^+` 和移動快的 `OH^-` 只是不斷累積，導電度就**上升**。圖形呈 V 字形，尖端就是當量點。'),
    tr('Both branches are straight lines once the readings are corrected for dilution, so the endpoint is found by extrapolating points taken well away from it. No indicator is needed and no reading has to be taken at the endpoint itself, which makes the method useful for coloured, turbid or very dilute solutions.', '把讀數做稀釋校正之後，兩段都是直線，所以用遠離終點的數據點外插就能找出終點。這個方法不需要指示劑，也不必在終點當下讀數，因此適用於有顏色、混濁或很稀的溶液。'),
    tr('With a weak acid such as ethanoic acid the starting conductivity is low, because few ions are present. The first drops of alkali suppress the ionisation and the reading dips slightly, then it rises gently as the salt forms, and rises more steeply after the endpoint when free `OH^-` appears.', '如果是乙酸這類弱酸，由於離子很少，起始導電度很低。最初幾滴鹼會抑制酸的解離，讀數稍微下降；之後隨著鹽的生成而緩緩上升，終點後出現游離的 `OH^-`，上升得更陡。'),
  ],
  equations: ['HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)', 'H^+(aq) + OH^-(aq) -> H2O(l)'],
  safety: [
    tr('Sodium hydroxide solution is an irritant and is dangerous to eyes: wear goggles throughout.', '氫氧化鈉溶液具刺激性，對眼睛很危險：全程都要戴護目鏡。'),
    tr('Dilute hydrochloric acid is an irritant. Rinse splashes off skin with plenty of water.', '稀鹽酸具刺激性。濺到皮膚要用大量的水沖洗。'),
    tr('Keep the leads and the meter dry, and rinse the conductivity cell with deionised water before and after use. Do not touch the platinised plates.', '導線和電導度計要保持乾燥；導電度電極使用前後都要用去離子水沖洗。不要碰觸鍍鉑黑的電極片。'),
    tr('Fill the burette below eye level through a funnel, then remove the funnel.', '裝填滴定管時，管口要低於眼睛的高度，並使用漏斗；裝完後把漏斗取下。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.100 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: tr('unknown', '濃度未知'), color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['health', 'flammable'] },
  ],
  tools: ['wash-bottle'],
  scene: [
    { id: 'meter', kind: 'meter', x: 235, label: tr('Conductivity meter', '電導度計'), props: { title: tr('Conductivity', '導電度'), probe: 'cell', probeColor: '#3b4652' }, state: { reading: '0.00', unit: 'mS/cm' } },
    { id: 'burette', kind: 'burette', x: 440, label: tr('Burette', '滴定管') },
    { id: 'cell', kind: 'beaker', x: 440, label: tr('Titration beaker', '滴定燒杯') },
  ],
  micro: {
    caption: tr('Hydrochloric acid is fully ionised. The small `H^+` ions carry most of the current.', '鹽酸完全解離。體積小的 `H^+` 離子負責傳導大部分的電流。'),
    species: {
      h: { label: 'H^+', color: '#e2543f', r: 9 },
      cl: { label: 'Cl^-', color: '#3f9a3a', r: 12 },
      na: { label: 'Na^+', color: '#8f6fd0', r: 10 },
      oh: { label: 'OH^-', color: '#3f8fe8', r: 11 },
      w: { label: 'H2O', color: '#55697a', r: 10 },
    },
    init: {},
    rules: [{ a: 'h', b: 'oh', out: ['w'] }],
  },
  steps: [
    {
      title: tr('Fill the burette with 0.100 M sodium hydroxide', '將 0.100 M 氫氧化鈉裝入滴定管'),
      detail: tr('Rinse the burette with a little of the alkali, fill it through a funnel and clear the air bubble from the tip.', '先用少量鹼液潤洗滴定管，再透過漏斗裝滿，並把尖嘴裡的氣泡趕出來。'),
      hints: [tr('The standard solution is the titrant.', '標準溶液就是滴定液。')],
      action: { type: 'add', reagent: 'naoh', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.base }, over: 1.6 }],
      observe: tr('The burette reads 0.00 mL.', '滴定管的讀數是 0.00 mL。'),
      wrong: [{ if: 'add:hcl>burette', say: tr('The acid is the unknown: pipette it into the beaker. The burette takes the standard sodium hydroxide.', '酸是待測溶液：要用吸量管量取後放入燒杯。滴定管裝的是氫氧化鈉標準溶液。') }],
    },
    {
      title: tr('Pipette 25.00 mL of the hydrochloric acid into the beaker', '用吸量管取 25.00 mL 鹽酸放入燒杯'),
      detail: tr('Use a volumetric pipette. The amount of acid delivered here fixes the endpoint volume.', '使用球形吸量管。這裡放入的酸量決定了終點的體積。'),
      action: { type: 'add', reagent: 'hcl', to: 'cell', amount: '25.00 mL', mode: 'pipette' },
      effects: [
        { on: 'cell', set: { level: 0.14, color: C.acid }, over: 1.3 },
        { on: 'meter', set: { reading: '24.9' }, delay: 1.3, over: 0.2 },
      ],
      observe: tr('The acid only just wets the bottom of the conductivity cell. The reading jumps to about 25 mS cm⁻¹.', '酸液只剛好碰到導電度電極的底部。讀數跳到大約 25 mS cm⁻¹。'),
      microAdd: { h: 8, cl: 8 },
    },
    {
      title: tr('Add 75 mL of deionised water', '加入 75 mL 去離子水'),
      detail: tr('The plates of the cell must be fully covered. A large starting volume also keeps the volume change during the titration small, so the two branches of the graph stay nearly straight.', '電極片必須完全浸在液面下。起始體積大，滴定過程中的體積變化也相對較小，圖形的兩段就能保持接近直線。'),
      hints: [tr('Diluting changes every concentration, but not the moles of acid that the alkali has to neutralise.', '稀釋會改變每一種濃度，但不會改變鹼所要中和的酸的莫耳數。')],
      action: { type: 'add', reagent: 'water', to: 'cell', amount: '75 mL' },
      effects: [
        { on: 'cell', set: { level: 0.5, stir: 0.6 }, over: 1.3 },
        { on: 'cell', set: { stir: 0 }, over: 0.8, delay: 1.4 },
        { on: 'meter', set: { reading: '6.22' }, delay: 1.4, over: 0.2 },
      ],
      observe: tr('The cell is covered. Diluting fourfold cuts the conductivity fourfold, to 6.22 mS cm⁻¹.', '電極已完全浸沒。稀釋成四倍，導電度也降為四分之一，變成 6.22 mS cm⁻¹。'),
      explain: tr('Conductivity is proportional to the concentration of ions, so it falls on dilution. The equivalence volume is unchanged.', '導電度與離子濃度成正比，所以稀釋後會下降。當量點體積則不變。'),
    },
    {
      title: tr('Add 2 drops of phenolphthalein', '加入 2 滴酚酞'),
      detail: tr('The conductivity method needs no indicator. It is added here only so that you can compare the two endpoints.', '導電度法不需要指示劑。這裡加入酚酞，只是為了讓你比較兩種終點。'),
      action: { type: 'add', reagent: 'phph', to: 'cell', amount: tr('2 drops', '2 滴') },
      effects: [{ on: 'cell', set: { stir: 0.6 }, over: 0.3 }, { on: 'cell', set: { stir: 0 }, over: 0.8, delay: 0.6 }],
      observe: tr('The solution stays colourless.', '溶液仍然無色。'),
    },
    {
      title: tr('Record the conductivity before any alkali is added', '在加入鹼之前先記錄導電度'),
      detail: tr('Click the meter. Stir, then stop the stirrer and wait for a steady value: conductivity rises by about 2 % per °C, so let the solution reach room temperature.', '點一下電導度計。先攪拌，再停止攪拌，等讀數穩定：溫度每升高 1 °C，導電度大約增加 2 %，所以要等溶液回到室溫。'),
      action: { type: 'measure', item: 'meter' },
      effects: [{ sfx: 'beep' }],
      record: [{ label: tr('κ at 0.00 mL', '0.00 mL 時的 κ'), value: 6.22, unit: 'mS cm^-1' }],
      observe: tr('Starting conductivity: 6.22 mS cm⁻¹.', '起始導電度：6.22 mS cm⁻¹。'),
    },
    {
      title: tr('Predict the trend', '預測變化趨勢'),
      action: {
        type: 'choose',
        prompt: tr('What will happen to the conductivity as sodium hydroxide is run into the acid, up to the endpoint?', '把氫氧化鈉滴入酸中，到終點之前，導電度會怎麼變化？'),
        options: [
          tr('It rises, because ions are being added', '上升，因為加入了離子'),
          tr('It stays constant, because the number of ions does not change', '保持不變，因為離子的數目沒有改變'),
          tr('It falls to zero, because neutralisation removes all the ions', '降到零，因為中和反應把所有離子都消耗掉了'),
          tr('It falls, because fast `H^+` ions are replaced by slower `Na^+` ions', '下降，因為移動快的 `H^+` 離子被移動較慢的 `Na^+` 離子取代'),
        ],
        answer: 3,
        feedback: [
          tr('Each `OH^-` added is consumed at once, and it takes an `H^+` with it. Compare what is lost with what is gained.', '每個加入的 `OH^-` 都立刻被消耗，同時還帶走一個 `H^+`。比較一下失去的和得到的離子。'),
          tr('The number of ions is indeed constant up to the endpoint, but they do not all carry current equally well.', '到終點之前，離子的數目確實不變，但各種離子傳導電流的能力並不相同。'),
          tr('Sodium and chloride ions remain, so the solution still conducts at the endpoint.', '鈉離子和氯離子仍然留在溶液中，所以到了終點溶液還是會導電。'),
          null,
        ],
      },
      explain: tr('One `H^+` (λ = 350) is swapped for one `Na^+` (λ = 50) with every `OH^-` added. The total number of ions is unchanged but the solution conducts less well.', '每加入一個 `OH^-`，就有一個 `H^+`（λ = 350）換成一個 `Na^+`（λ = 50）。離子總數不變，但溶液的導電能力變差了。'),
    },
    {
      title: tr('Run in the first 10 mL of alkali', '滴入最初的 10 mL 鹼液'),
      detail: tr('Add the alkali in 1 to 2 mL portions, stirring after each one. Watch the meter and the **Graph** tab. There is no need to add drop by drop.', '每次加入 1 到 2 mL 鹼液，每加一次都要攪拌。注意電導度計的讀數和**圖表**分頁。不需要一滴一滴地加。'),
      action: {
        type: 'titrate', burette: 'burette', flask: 'cell',
        model: { kind: 'custom', veq: VEQ, y: kappa },
        indicator: { by: 'fraction', stops: NONE },
        until: { volume: 10 },
        meter: 'meter',
        graph: { title: tr('Conductivity during the titration', '滴定過程中的導電度'), yLabel: tr('κ / mS cm⁻¹', 'κ / mS cm⁻¹'), yRange: [0, 7] },
      },
      observe: tr('The conductivity falls steadily, from 6.22 to 2.93 mS cm⁻¹ after 10.00 mL.', '導電度穩定下降，加到 10.00 mL 時由 6.22 降到 2.93 mS cm⁻¹。'),
      equation: 'H^+(aq) + OH^-(aq) -> H2O(l)',
      record: [{ label: tr('κ at 10.00 mL', '10.00 mL 時的 κ'), value: 2.93, unit: 'mS cm^-1' }],
      microAdd: { oh: 5, na: 5 },
    },
    {
      title: tr('Explain the falling branch', '說明下降的這一段'),
      action: {
        type: 'choose',
        prompt: tr('The points so far lie on a falling straight line. What would the line reach if it carried on to the endpoint?', '目前的數據點落在一條下降的直線上。如果這條直線一直延伸到終點，會到達什麼數值？'),
        options: [
          tr('Zero, the conductivity of pure water', '零，也就是純水的導電度'),
          tr('The conductivity of a sodium chloride solution, which is low but not zero', '氯化鈉溶液的導電度，數值很低但不是零'),
          tr('The same value as at the start', '與起始時相同的數值'),
          tr('The conductivity of 0.100 M sodium hydroxide', '0.100 M 氫氧化鈉的導電度'),
        ],
        answer: 1,
        feedback: [
          tr('Only `H^+` and `OH^-` are removed. The spectator ions stay in solution.', '被消耗的只有 `H^+` 和 `OH^-`。旁觀離子仍留在溶液中。'),
          null,
          tr('The solution is losing its best charge carrier all the way to the endpoint.', '一直到終點之前，溶液都在失去它最好的電荷載體。'),
          tr('There is no free hydroxide in the beaker until the acid has gone.', '酸用完之前，燒杯中不會有游離的氫氧根。'),
        ],
      },
      explain: tr('At the endpoint the beaker holds only `Na^+` and `Cl^-`: about 1.6 mS cm⁻¹ here. That is the minimum of the curve.', '到達終點時，燒杯中只有 `Na^+` 和 `Cl^-`：在這裡大約是 1.6 mS cm⁻¹。這就是曲線的最低點。'),
    },
    {
      title: tr('Carry on to 25 mL', '繼續滴到 25 mL'),
      detail: tr('Keep adding 1 to 2 mL portions well past the endpoint. Readings on both sides are needed; readings close to the endpoint are not.', '繼續每次加入 1 到 2 mL，一直加到遠超過終點。終點兩側的讀數都需要；靠近終點的讀數則不需要。'),
      hints: [tr('Watch for the moment the readings stop falling and turn upwards, and for the indicator.', '留意讀數停止下降、轉而上升的那一刻，也留意指示劑的顏色。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'cell',
        model: { kind: 'custom', veq: VEQ, y: kappa },
        indicator: { by: 'fraction', stops: NONE },
        continued: true,
        until: { volume: 25 },
        meter: 'meter',
        graph: { title: tr('Conductivity during the titration', '滴定過程中的導電度'), yLabel: tr('κ / mS cm⁻¹', 'κ / mS cm⁻¹'), yRange: [0, 7] },
      },
      observe: tr('The conductivity passes through a minimum near 14.6 mL, just as the indicator turns pink, and then rises along a second straight line.', '導電度在 14.6 mL 附近降到最低，指示劑也正好在這時變成粉紅色；之後沿著第二條直線上升。'),
      explain: tr('Past the endpoint the added `Na^+` and `OH^-` have nothing to react with. Hydroxide is a fast ion, so the reading climbs, though less steeply than it fell.', '過了終點，加入的 `Na^+` 和 `OH^-` 已經沒有東西可以反應。氫氧根是移動快的離子，所以讀數上升，但上升的斜率比先前下降時平緩。'),
      microAdd: { oh: 6, na: 6 },
      record: [
        { label: tr('κ at 20.00 mL', '20.00 mL 時的 κ'), value: 2.66, unit: 'mS cm^-1' },
        { label: tr('κ at 25.00 mL', '25.00 mL 時的 κ'), value: 3.55, unit: 'mS cm^-1' },
        { label: tr('Line before endpoint', '終點前的直線'), value: 'κ = 6.22 − 0.300 V' },
        { label: tr('Line after endpoint', '終點後的直線'), value: 'κ = −1.79 + 0.249 V' },
      ],
      graph: {
        title: tr('Conductivity corrected for dilution', '經稀釋校正的導電度'),
        xLabel: tr('Volume of NaOH added / mL', '加入 NaOH 的體積 / mL'),
        yLabel: tr('κ × (100 + V) ÷ 100 / mS cm⁻¹', 'κ × (100 + V) ÷ 100 / mS cm⁻¹'),
        xRange: [0, 25],
        yRange: [0, 7],
        series: [
          { name: tr('before', '終點前'), points: [0, 2, 4, 6, 8, 10, 12].map(corrected), mode: 'points', fit: true },
          { name: tr('after', '終點後'), points: [17, 19, 21, 23, 25].map(corrected), mode: 'points', fit: true },
        ],
      },
    },
    {
      title: tr('Find the endpoint from the two lines', '由兩條直線求出終點'),
      detail: tr('The **Graph** tab now shows the readings multiplied by (100 + V) ÷ 100 to correct for dilution, with a best-fit line through each branch. The equations of the lines are in the data table.', '**圖表**分頁現在顯示的是乘以 (100 + V) ÷ 100 做過稀釋校正的讀數，每一段各有一條最適直線。兩條直線的方程式列在數據表中。'),
      hints: [tr('At the intersection both lines give the same κ. Set the two expressions equal and solve for V.', '在交點處，兩條直線的 κ 相同。讓兩個式子相等，解出 V。')],
      action: {
        type: 'input',
        prompt: tr('The fitted lines are κ = 6.22 − 0.300 V and κ = −1.79 + 0.249 V. At what volume do they intersect?', '兩條最適直線是 κ = 6.22 − 0.300 V 和 κ = −1.79 + 0.249 V。它們在多少體積時相交？'),
        answer: 14.6,
        tolerance: 0.015,
        unit: 'mL',
        solution: tr('6.22 − 0.300 V = −1.79 + 0.249 V, so 8.01 = 0.549 V and V = 14.6 mL. This is the equivalence volume.', '6.22 − 0.300 V = −1.79 + 0.249 V，所以 8.01 = 0.549 V，V = 14.6 mL。這就是當量點體積。'),
      },
      record: [{ label: tr('Endpoint volume', '終點體積'), value: 14.6, unit: 'mL' }],
    },
    {
      title: tr('Calculate the concentration of the acid', '計算酸的濃度'),
      action: {
        type: 'input',
        prompt: tr('Use the endpoint volume, 0.100 M NaOH and the 25.00 mL sample of acid. What is the concentration of the hydrochloric acid?', '利用終點體積、0.100 M NaOH 和 25.00 mL 的酸樣品，算出鹽酸的濃度是多少？'),
        answer: (d) => (CT * d['Endpoint volume']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: tr('Moles of NaOH = 0.100 × 14.6 ÷ 1000 = 1.46 × 10⁻³ mol. The ratio is 1 : 1, so the acid contained the same amount. Concentration = 1.46 × 10⁻³ ÷ 0.02500 = 0.0584 mol dm⁻³. The 75 mL of water does not enter the calculation.', 'NaOH 的莫耳數 = 0.100 × 14.6 ÷ 1000 = 1.46 × 10⁻³ mol。反應比例為 1 : 1，所以酸的莫耳數相同。濃度 = 1.46 × 10⁻³ ÷ 0.02500 = 0.0584 mol dm⁻³。加入的 75 mL 水不必列入計算。'),
      },
    },
    {
      title: tr('Explain the dilution correction', '說明稀釋校正'),
      action: {
        type: 'choose',
        prompt: tr('Why were the readings multiplied by (100 + V) ÷ 100 before the lines were fitted?', '為什麼要先把讀數乘以 (100 + V) ÷ 100，再求最適直線？'),
        options: [
          tr('To convert conductance into conductivity', '把電導換算成導電度'),
          tr('To allow for the temperature rise caused by neutralisation', '修正中和反應造成的溫度上升'),
          tr('Because the titrant also dilutes the solution, which bends both branches; the correction makes them straight', '因為滴定液也會稀釋溶液，使兩段都變彎；校正之後就成為直線'),
          tr('To make the two branches equally steep', '讓兩段的斜率大小相同'),
        ],
        answer: 2,
        feedback: [
          tr('The cell constant does that, and the meter applies it already.', '那是電極常數的作用，而且電導度計已經自動換算了。'),
          tr('The heat released here warms 100 mL by less than 0.2 °C.', '這裡放出的熱只能讓 100 mL 溶液升溫不到 0.2 °C。'),
          null,
          tr('The slopes differ for a chemical reason: `H^+` is a better conductor than `OH^-`.', '斜率不同是有化學原因的：`H^+` 的導電能力比 `OH^-` 好。'),
        ],
      },
      explain: tr('Adding V mL of titrant spreads the ions through 100 + V mL. Without the correction, two-point lines through the raw readings would cross near 14.1 mL, about 4 % low. Using a titrant ten times more concentrated than the sample keeps the correction small.', '加入 V mL 滴定液後，離子分散在 100 + V mL 的溶液中。如果不做校正，直接用原始讀數各取兩點畫直線，交點會在 14.1 mL 附近，大約偏低 4 %。滴定液的濃度若是樣品的十倍，校正量就會很小。'),
    },
    {
      title: tr('Compare with a weak acid', '與弱酸比較'),
      action: {
        type: 'choose',
        prompt: tr('How would the graph differ if the beaker held ethanoic acid of the same concentration instead of hydrochloric acid?', '如果燒杯中裝的不是鹽酸，而是相同濃度的乙酸，圖形會有什麼不同？'),
        options: [
          tr('It starts low, dips slightly, rises gently as the salt forms, then rises more steeply after the endpoint', '起始值很低，先稍微下降，隨著鹽的生成緩緩上升，終點後上升得更陡'),
          tr('It would be the same V shape, because the same amount of alkali is needed', '同樣是 V 字形，因為需要的鹼量相同'),
          tr('It falls all the way to the endpoint and then stays level', '一路下降到終點，之後保持水平'),
          tr('It starts high and falls throughout, because ethanoate ions do not conduct', '起始值很高，之後一路下降，因為乙酸根離子不導電'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The endpoint volume is the same, but a weak acid supplies very few `H^+` ions to begin with.', '終點體積相同，但弱酸一開始提供的 `H^+` 離子非常少。'),
          tr('After the endpoint free `OH^-` accumulates, so the reading must rise.', '終點之後游離的 `OH^-` 不斷累積，所以讀數一定會上升。'),
          tr('Ethanoate is an ordinary ion with λ about 41 S cm² mol⁻¹. It conducts.', '乙酸根是一般的離子，λ 約為 41 S cm² mol⁻¹。它會導電。'),
        ],
      },
      explain: tr('Ethanoic acid is barely ionised, so neutralising it creates ions (`Na^+` and `CH3COO^-`) instead of swapping a fast one for a slow one. The break is the change from a gentle rise to a steep one, and the curve is rounded near the endpoint because the salt is hydrolysed.', '乙酸幾乎不解離，所以中和它會產生離子（`Na^+` 和 `CH3COO^-`），而不是把移動快的離子換成移動慢的。轉折點是由緩升變為陡升的地方；又因為鹽會水解，曲線在終點附近呈圓弧狀。'),
    },
  ],
  wrong: [
    { if: 'add:naoh>cell', say: tr('Sodium hydroxide is the titrant. It goes in the burette and is run in under control.', '氫氧化鈉是滴定液。它要裝在滴定管裡，控制著慢慢加入。') },
    { if: 'add:water>burette', say: tr('Water in the burette would dilute the standard solution.', '滴定管裡如果有水，會稀釋標準溶液。') },
    { if: 'add:phph>burette', say: tr('The indicator goes in the beaker with the acid.', '指示劑要加在裝有酸的燒杯裡。') },
    { if: 'use:wash-bottle>cell', say: tr('Extra water now would change the starting volume that the dilution correction relies on.', '現在再加水，會改變稀釋校正所依據的起始體積。') },
  ],
  summary: [
    tr('Conductivity depends on the concentration and the mobility of every ion present. `H^+` and `OH^-` are by far the most mobile.', '導電度取決於溶液中每一種離子的濃度和遷移率。`H^+` 和 `OH^-` 的遷移率遠大於其他離子。'),
    tr('Strong acid with strong base gives a V: the reading falls while `H^+` is replaced by `Na^+`, then rises with excess `OH^-`.', '強酸與強鹼的滴定得到 V 字形：`H^+` 被 `Na^+` 取代時讀數下降，之後 `OH^-` 過量，讀數上升。'),
    tr('The endpoint is the intersection of two straight lines fitted to points well away from it, after correcting for dilution.', '做過稀釋校正後，用遠離終點的數據點求出兩條最適直線，交點就是終點。'),
    tr('No indicator is needed, so the method suits coloured, turbid or very dilute samples.', '這個方法不需要指示劑，所以適用於有顏色、混濁或很稀的樣品。'),
    tr('A weak acid gives a low start and a gentle rise before the endpoint instead of a steep fall.', '弱酸的起始值低，終點前是緩緩上升，而不是急遽下降。'),
  ],
  cover: 8,
});
