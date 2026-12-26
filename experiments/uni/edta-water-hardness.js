// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const WINE = 'rgba(172,34,78,0.74)'; // Mg-EBT complex
const VIOLET = 'rgba(150,44,122,0.74)';
const PURPLE = 'rgba(112,62,166,0.76)';
const BLUE = 'rgba(34,104,214,0.80)'; // free EBT at pH 10

export default defineExperiment({
  id: 'edta-water-hardness',
  title: tr('Water hardness by EDTA titration', 'EDTA 滴定法測定水的硬度'),
  subtitle: tr('Titrate calcium and magnesium in tap water with EDTA, from wine red to pure blue.', '用 EDTA 滴定自來水中的鈣和鎂，顏色由酒紅色變為純藍色。'),
  level: 'uni',
  field: 'analytical',
  topics: ['titration', 'coordination'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Ed',
  objective: tr('Determine the total hardness of a water sample by titrating 50.0 mL portions, buffered at pH 10, with 0.0100 M EDTA using Eriochrome Black T, and express the result as mg L⁻¹ of calcium carbonate.', '取 50.0 mL 水樣，緩衝在 pH 10，以鉻黑 T 為指示劑，用 0.0100 M EDTA 滴定，求出水樣的總硬度，並以碳酸鈣的 mg L⁻¹ 表示。'),
  theory: [
    tr('**Hardness** is the total concentration of `Ca^2+` and `Mg^2+` in water. EDTA (written `H4Y`) is a hexadentate ligand: its fully deprotonated form `Y^4-` wraps around a metal ion through two nitrogen and four oxygen atoms and forms a very stable **1 : 1 complex** with almost every metal ion, whatever its charge.', '**硬度**是水中 `Ca^2+` 與 `Mg^2+` 的總濃度。EDTA（寫成 `H4Y`）是六牙配位基：完全去質子化的 `Y^4-` 以兩個氮原子和四個氧原子把金屬離子包住，不論金屬離子帶多少電荷，幾乎都能形成非常穩定的 **1 : 1 錯合物**。'),
    tr('The indicator Eriochrome Black T is itself a weaker complexing agent. At pH 10 the free indicator is blue (`HIn^2-`) and its magnesium complex is wine red. While free metal ions remain, the indicator stays bound to magnesium and the flask is red. EDTA takes the free ions first, then strips magnesium from the indicator, and the colour moves through purple to **pure blue** at the endpoint.', '指示劑鉻黑 T 本身也是錯合劑，只是能力較弱。在 pH 10 時，游離的指示劑（`HIn^2-`）呈藍色，它與鎂形成的錯合物則呈酒紅色。只要還有游離的金屬離子，指示劑就一直與鎂結合，錐形瓶中的溶液是紅色的。EDTA 先與游離的離子結合，接著把鎂從指示劑上奪走，顏色就經過紫色，在終點變成**純藍色**。'),
    tr('The pH must be held near 10. EDTA is a weak acid, so in acid most of it is protonated and binds `Ca^2+` and `Mg^2+` too weakly for a sharp endpoint, and the indicator itself turns red below about pH 7. Much above pH 10 magnesium hydroxide starts to precipitate. The ammonia/ammonium chloride buffer also absorbs the `H^+` released as the complex forms.', 'pH 必須維持在 10 附近。EDTA 是弱酸，在酸性溶液中大部分被質子化，與 `Ca^2+`、`Mg^2+` 結合得太弱，終點不明顯；而且指示劑本身在 pH 約 7 以下就會變成紅色。pH 比 10 高出許多時，氫氧化鎂會開始沉澱。氨–氯化銨緩衝溶液還能吸收錯合物生成時釋出的 `H^+`。'),
    tr('By convention the result is reported as if all the hardness were calcium carbonate (M = 100.09 g mol⁻¹). Water above about 200 mg L⁻¹ is usually described as hard, and above 300 mg L⁻¹ as very hard.', '習慣上，結果是把所有硬度都當作碳酸鈣（M = 100.09 g mol⁻¹）來表示。超過約 200 mg L⁻¹ 的水通常稱為硬水，超過 300 mg L⁻¹ 則稱為極硬水。'),
  ],
  equations: [
    'Ca^2+(aq) + H2Y^2-(aq) -> CaY^2-(aq) + 2H^+(aq)',
    'Mg^2+(aq) + H2Y^2-(aq) -> MgY^2-(aq) + 2H^+(aq)',
    'MgIn^-(aq) + H2Y^2-(aq) -> MgY^2-(aq) + HIn^2-(aq) + H^+(aq)',
  ],
  safety: [
    tr('The pH 10 buffer contains concentrated ammonia: it is corrosive, and its vapour irritates eyes and lungs. Dispense it in a fume cupboard and keep the bottle stoppered.', 'pH 10 緩衝溶液含有濃氨水：具腐蝕性，蒸氣會刺激眼睛和肺部。要在抽氣櫃中取用，瓶子隨時塞好。'),
    tr('Eriochrome Black T is an eye irritant and is harmful to aquatic life. Avoid skin contact: it stains.', '鉻黑 T 會刺激眼睛，對水生生物有害。避免接觸皮膚：它會染色。'),
    tr('EDTA solution is of low hazard at this concentration, but wear goggles for all titration work.', '這個濃度的 EDTA 溶液危害性低，但進行任何滴定操作都要戴護目鏡。'),
    tr('Fill the burette below eye level through a funnel, then remove the funnel.', '裝填滴定管時，管口要低於眼睛的高度，並使用漏斗；裝完後把漏斗取下。'),
  ],
  ppe: ['goggles', 'coat', 'fume-hood'],
  reagents: [
    { id: 'edta', name: tr('EDTA (disodium salt)', 'EDTA（二鈉鹽）'), formula: 'Na2H2Y', conc: '0.0100 M', color: C.water, form: 'solution' },
    { id: 'sample', name: tr('Hard water sample', '硬水水樣'), color: C.water, form: 'solution' },
    { id: 'buf10', name: tr('Ammonia buffer pH 10', 'pH 10 氨緩衝溶液'), formula: 'NH3/NH4Cl', color: C.base, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'buf5', name: tr('Ethanoate buffer pH 5', 'pH 5 乙酸緩衝溶液'), formula: 'CH3COOH/CH3COONa', color: C.acid, form: 'solution' },
    { id: 'ebt', name: tr('Eriochrome Black T', '鉻黑 T'), color: 'rgba(40,48,110,0.88)', form: 'drops', hazards: ['irritant', 'environment'] },
  ],
  tools: ['ph-paper'],
  scene: [
    { id: 'burette', kind: 'burette', x: 420, label: tr('Burette', '滴定管') },
    { id: 'flask', kind: 'flask', x: 420, label: tr('Conical flask', '錐形瓶') },
    { id: 'ref', kind: 'flask', x: 640, scale: 0.8, label: tr('Endpoint reference', '終點對照瓶'), state: { level: 0.42, color: BLUE } },
  ],
  micro: {
    caption: tr('Hard water contains `Ca^2+` and `Mg^2+` ions, shown together as `M^2+`.', '硬水含有 `Ca^2+` 和 `Mg^2+` 離子，圖中合併以 `M^2+` 表示。'),
    species: {
      m: { label: 'M^2+', color: '#6f8196', r: 12 },
      y: { label: 'EDTA', color: '#b9851c', r: 14 },
      my: { label: 'M-EDTA', color: '#2f8f68', r: 18 },
      ind: { label: 'In', color: '#2a62c8', r: 11 },
      min: { label: 'MgIn', color: '#b02a55', r: 14 },
    },
    init: {},
    rules: [
      { a: 'm', b: 'ind', out: ['min'] },
      { a: 'm', b: 'y', out: ['my'] },
      { a: 'min', b: 'y', out: ['my', 'ind'], p: 0.25 },
    ],
  },
  steps: [
    {
      title: tr('Fill the burette with 0.0100 M EDTA', '將 0.0100 M EDTA 裝入滴定管'),
      detail: tr('Rinse the burette with a little EDTA solution first, fill it through a funnel and clear the air bubble from the tip.', '先用少量 EDTA 溶液潤洗滴定管，再透過漏斗裝滿，並把尖嘴裡的氣泡趕出來。'),
      hints: [tr('The solution of accurately known concentration goes in the burette.', '濃度已精確得知的溶液要裝在滴定管裡。')],
      action: { type: 'add', reagent: 'edta', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.water }, over: 1.6 }],
      observe: tr('The burette reads 0.00 mL.', '滴定管的讀數是 0.00 mL。'),
      wrong: [{ if: 'add:sample>burette', say: tr('The water sample is the unknown: it is pipetted into the flask. The burette takes the standard EDTA.', '水樣是待測溶液：要用吸量管量取後放入錐形瓶。滴定管裝的是 EDTA 標準溶液。') }],
    },
    {
      title: tr('Pipette 50.0 mL of the water sample into the flask', '用吸量管取 50.0 mL 水樣放入錐形瓶'),
      detail: tr('Hardness is low in concentration, so a large sample is taken to give a titre of sensible size.', '硬度的濃度很低，所以要取較大體積的水樣，滴定體積才會大小適中。'),
      action: { type: 'add', reagent: 'sample', to: 'flask', amount: '50.0 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.4, color: C.water }, over: 1.4 }],
      observe: tr('The flask holds 50.0 mL of clear, colourless water.', '錐形瓶中有 50.0 mL 澄清無色的水。'),
      microAdd: { m: 9 },
    },
    {
      title: tr('Add 2 mL of pH 10 ammonia buffer', '加入 2 mL pH 10 氨緩衝溶液'),
      detail: tr('Add the buffer just before titrating. If a buffered sample stands, calcium carbonate can slowly precipitate and the result comes out low.', '緩衝溶液要在滴定前才加。加了緩衝溶液的水樣如果久放，碳酸鈣可能會慢慢沉澱，使結果偏低。'),
      hints: [tr('EDTA must be largely deprotonated to bind calcium and magnesium strongly, but too much alkali precipitates magnesium hydroxide.', 'EDTA 必須大部分去質子化，才能與鈣、鎂牢牢結合；但鹼性太強又會使氫氧化鎂沉澱。')],
      action: { type: 'add', reagent: 'buf10', to: 'flask', amount: '2 mL' },
      effects: [
        { on: 'flask', set: { level: 0.42, stir: 0.7, vapor: 0.18 }, over: 0.8 },
        { on: 'flask', set: { stir: 0, vapor: 0 }, over: 1, delay: 1.2 },
      ],
      observe: tr('The solution stays clear and smells of ammonia.', '溶液仍然澄清，並有氨的氣味。'),
      safety: tr('Ammonia vapour is irritating: add the buffer in the fume cupboard.', '氨的蒸氣具刺激性：要在抽氣櫃中加入緩衝溶液。'),
      wrong: [{ if: 'add:buf5>flask', say: tr('At pH 5 most of the EDTA is protonated and binds calcium and magnesium too weakly, and the indicator would be red whether or not metal ions were present.', '在 pH 5 時，大部分 EDTA 被質子化，與鈣、鎂結合得太弱；而且不論有沒有金屬離子，指示劑都會是紅色的。') }],
    },
    {
      title: tr('Check the pH with indicator paper', '用 pH 試紙檢查 pH'),
      detail: tr('Touch a drop of the solution onto the paper with a glass rod. Never dip the paper into the flask.', '用玻璃棒沾一滴溶液點在試紙上。絕對不要把試紙浸到錐形瓶裡。'),
      action: { type: 'use', tool: 'ph-paper', on: 'flask' },
      toolColor: '#2f6fb8',
      effects: [{ on: 'flask', set: { stir: 0.4 }, over: 0.3 }, { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 0.5 }],
      observe: tr('The paper turns blue: about pH 10.', '試紙變成藍色：pH 約為 10。'),
    },
    {
      title: tr('Explain the choice of pH', '說明為什麼選這個 pH'),
      action: {
        type: 'choose',
        prompt: tr('Why is this titration carried out at pH 10 and not in acid or in strong alkali?', '這個滴定為什麼要在 pH 10 進行，而不是在酸性或強鹼性溶液中？'),
        options: [
          tr('EDTA only dissolves in alkaline solution', 'EDTA 只溶於鹼性溶液'),
          tr('At pH 10 EDTA binds both ions strongly and the indicator change is sharp; lower pH weakens the complexes, higher pH precipitates `Mg(OH)2`', '在 pH 10 時，EDTA 與兩種離子都結合得很牢，指示劑的變色也很明顯；pH 較低時錯合物變弱，pH 較高時 `Mg(OH)2` 會沉澱'),
          tr('Ammonia is needed to complex the calcium before EDTA can react', '必須先用氨與鈣形成錯合物，EDTA 才能反應'),
          tr('The buffer removes carbonate, which would otherwise react with EDTA', '緩衝溶液能除去碳酸根，否則碳酸根會與 EDTA 反應'),
        ],
        answer: 1,
        feedback: [
          tr('The disodium salt of EDTA is soluble at any pH used here.', '在本實驗用到的任何 pH 下，EDTA 二鈉鹽都可溶。'),
          null,
          tr('Ammonia does not complex calcium or magnesium to any useful extent. It is there as a buffer.', '氨與鈣、鎂形成錯合物的程度微不足道。它在這裡只是緩衝溶液的成分。'),
          tr('Carbonate does not react with EDTA.', '碳酸根不會與 EDTA 反應。'),
        ],
      },
      explain: tr('The conditional formation constants at pH 10 are about 10¹⁰ for `CaY^2-` and 10⁸ for `MgY^2-`, large enough for a sharp endpoint. At pH 5 they are several powers of ten smaller.', '在 pH 10 時，`CaY^2-` 的條件生成常數約為 10¹⁰，`MgY^2-` 約為 10⁸，足以得到明顯的終點。在 pH 5 時，它們會小好幾個數量級。'),
    },
    {
      title: tr('Add 3 drops of Eriochrome Black T', '加入 3 滴鉻黑 T'),
      detail: tr('Use just enough to colour the solution. Too much indicator makes the endpoint dark and hard to judge.', '用量只要足以讓溶液呈色就好。指示劑太多會使終點顏色太深，不易判斷。'),
      action: { type: 'add', reagent: 'ebt', to: 'flask', amount: tr('3 drops', '3 滴') },
      effects: [
        { on: 'flask', set: { color: WINE, stir: 0.7 }, over: 0.9 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.9 },
      ],
      observe: tr('The solution turns **wine red**.', '溶液變成**酒紅色**。'),
      equation: 'Mg^2+(aq) + HIn^2-(aq) -> MgIn^-(aq) + H^+(aq)',
      explain: tr('The blue indicator binds magnesium ions to give the red complex `MgIn^-`. The colour shows that free metal ions are present.', '藍色的指示劑與鎂離子結合，形成紅色的錯合物 `MgIn^-`。這個顏色表示溶液中有游離的金屬離子。'),
      microAdd: { ind: 2 },
    },
    {
      title: tr('Predict the endpoint', '預測滴定終點'),
      action: {
        type: 'choose',
        prompt: tr('What will you see as EDTA is added and the endpoint is reached?', '加入 EDTA 直到終點的過程中，你會看到什麼？'),
        options: [
          tr('Wine red, then purple, then a pure blue with no trace of red', '酒紅色，接著是紫色，最後是不帶一絲紅色的純藍色'),
          tr('Wine red fading to colourless', '酒紅色褪成無色'),
          tr('Blue turning to a permanent wine red', '藍色變成不褪色的酒紅色'),
          tr('A white precipitate of the calcium-EDTA complex', '鈣–EDTA 錯合物的白色沉澱'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The free indicator is strongly coloured at pH 10.', '游離的指示劑在 pH 10 時顏色很深。'),
          tr('That is the reverse direction: it would apply if metal ions were being added to EDTA.', '方向反了：把金屬離子加到 EDTA 中才會這樣。'),
          tr('The EDTA complexes are soluble, which is why hard-water scale dissolves in EDTA.', 'EDTA 的錯合物可溶於水，這也是 EDTA 能溶解水垢的原因。'),
        ],
      },
      explain: tr('Purple is a mixture of red `MgIn^-` and blue `HIn^2-`. The endpoint is the point where the last tinge of red has gone, so compare with the blue reference flask.', '紫色是紅色的 `MgIn^-` 與藍色的 `HIn^2-` 混合的結果。終點是最後一絲紅色消失的那一刻，所以要和藍色的對照瓶比較。'),
    },
    {
      title: tr('Titrate to the pure blue endpoint', '滴定至純藍色的終點'),
      detail: tr('Run the EDTA in quickly at first, swirling. When the red starts to turn violet, slow down and add **one drop at a time**, waiting a few seconds after each drop: EDTA removes magnesium from the indicator slowly.', '一開始可以快速加入 EDTA，同時搖晃錐形瓶。紅色開始轉為紫紅色時，就放慢速度，**一滴一滴地加**，每加一滴都等幾秒鐘：EDTA 從指示劑上奪走鎂的速率很慢。'),
      hints: [tr('Purple means you are close. Stop when the solution matches the blue reference flask.', '出現紫色表示快到終點了。溶液顏色與藍色對照瓶相同時就停止。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: 14.3 },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: WINE },
            { at: 0.9, color: WINE },
            { at: 0.97, color: VIOLET },
            { at: 0.992, color: PURPLE },
            { at: 1.0, color: BLUE },
            { at: 1.5, color: BLUE },
          ],
        },
      },
      observe: tr('The red turns violet, then purple, and the last drop gives a clear blue that matches the reference.', '紅色先變成紫紅色，再變成紫色，最後一滴使溶液變成與對照瓶相同的澄清藍色。'),
      equation: 'MgIn^-(aq) + H2Y^2-(aq) -> MgY^2-(aq) + HIn^2-(aq) + H^+(aq)',
      explain: tr('EDTA binds the metal ions more strongly than the indicator does. Once every free ion is complexed, the next drop takes magnesium from `MgIn^-` and releases the blue free indicator.', 'EDTA 與金屬離子的結合力比指示劑強。所有游離的離子都形成錯合物之後，再加一滴就會把 `MgIn^-` 中的鎂奪走，釋出藍色的游離指示劑。'),
      microAdd: { y: 9 },
    },
    {
      title: tr('Calculate the amount of calcium and magnesium', '計算鈣和鎂的總量'),
      action: {
        type: 'input',
        prompt: tr('EDTA reacts 1 : 1 with both ions. Using your titre of 0.0100 M EDTA, how many millimoles of `Ca^2+` + `Mg^2+` were in the 50.0 mL sample?', 'EDTA 與這兩種離子都以 1 : 1 反應。利用你的 0.0100 M EDTA 滴定體積，算出 50.0 mL 水樣中 `Ca^2+` + `Mg^2+` 共有多少毫莫耳？'),
        answer: (d) => 0.01 * d['Titre'],
        tolerance: 0.02,
        unit: 'mmol',
        solution: tr('Amount of EDTA = 0.0100 mol dm⁻³ × titre in mL = 0.0100 × 14.30 = 0.143 mmol. The ratio is 1 : 1, so the sample held 0.143 mmol of calcium plus magnesium.', 'EDTA 的量 = 0.0100 mol dm⁻³ × 滴定體積（mL）= 0.0100 × 14.30 = 0.143 mmol。反應比例為 1 : 1，所以水樣中鈣和鎂共有 0.143 mmol。'),
      },
    },
    {
      title: tr('Express the hardness as calcium carbonate', '把硬度換算成碳酸鈣表示'),
      hints: [tr('Scale the amount in 50.0 mL up to one litre, then multiply by the molar mass of `CaCO3`, 100.09 g mol⁻¹.', '先把 50.0 mL 中的量換算成一公升的量，再乘以 `CaCO3` 的莫耳質量 100.09 g mol⁻¹。')],
      action: {
        type: 'input',
        prompt: tr('What is the total hardness of the water in mg L⁻¹ of `CaCO3` (M = 100.09 g mol⁻¹)?', '以 `CaCO3`（M = 100.09 g mol⁻¹）的 mg L⁻¹ 表示，這個水樣的總硬度是多少？'),
        answer: (d) => (0.01 * d['Titre'] * 100.09 * 1000) / 50,
        tolerance: 0.02,
        unit: 'mg L^-1',
        solution: tr('Concentration = 0.143 mmol ÷ 0.0500 L = 2.86 mmol L⁻¹. Hardness = 2.86 mmol L⁻¹ × 100.09 mg mmol⁻¹ = 286 mg L⁻¹ as CaCO₃ (titre × 20.02). This is hard water.', '濃度 = 0.143 mmol ÷ 0.0500 L = 2.86 mmol L⁻¹。硬度 = 2.86 mmol L⁻¹ × 100.09 mg mmol⁻¹ = 286 mg L⁻¹（以 CaCO₃ 計；即滴定體積 × 20.02）。這是硬水。'),
      },
    },
    {
      title: tr('Explain how the indicator works', '說明指示劑的作用原理'),
      action: {
        type: 'choose',
        prompt: tr('A sample containing calcium but no magnesium gives a poor, drawn-out endpoint with this indicator. Why, and what is the remedy?', '只含鈣、不含鎂的樣品，用這種指示劑滴定時，終點模糊又拖得很長。為什麼？該怎麼補救？'),
        options: [
          tr('Calcium does not react with EDTA; titrate at pH 12 instead', '鈣不會與 EDTA 反應；改在 pH 12 滴定'),
          tr('The calcium-EDTA complex is red; use a different titrant', '鈣–EDTA 錯合物是紅色的；改用別的滴定液'),
          tr('Calcium precipitates as the hydroxide at pH 10; add less buffer', '鈣在 pH 10 時會形成氫氧化物沉澱；少加一點緩衝溶液'),
          tr('The calcium-indicator complex is too weak to give a clear red; add a little Mg-EDTA so that magnesium is present', '鈣與指示劑的錯合物太弱，無法呈現明顯的紅色；加入少量 Mg-EDTA，讓溶液中有鎂'),
        ],
        answer: 3,
        feedback: [
          tr('Calcium forms an even more stable EDTA complex than magnesium does.', '鈣與 EDTA 形成的錯合物比鎂的還要穩定。'),
          tr('The metal-EDTA complexes of calcium and magnesium are colourless.', '鈣和鎂的 EDTA 錯合物都是無色的。'),
          tr('Calcium hydroxide is fairly soluble. It is magnesium that precipitates in strong alkali.', '氫氧化鈣的溶解度還算大。在強鹼中會沉澱的是鎂。'),
          null,
        ],
      },
      explain: tr('The indicator needs magnesium. Adding a trace of `MgY^2-` does not change the titre: calcium displaces the magnesium, which colours the indicator, and the same amount of EDTA is used up again at the end.', '這種指示劑需要鎂。加入微量的 `MgY^2-` 不會改變滴定體積：鈣會把鎂置換出來，鎂使指示劑呈色，到了最後又消耗等量的 EDTA。'),
    },
  ],
  wrong: [
    { if: 'add:ebt>burette', say: tr('The indicator goes in the conical flask with the water sample.', '指示劑要加在錐形瓶中的水樣裡。') },
    { if: 'add:buf10>burette', say: tr('The buffer goes in the flask, to hold the sample at pH 10.', '緩衝溶液要加在錐形瓶裡，把水樣維持在 pH 10。') },
    { if: 'add:*>ref', say: tr('Leave the reference flask alone. It is there only so you can compare colours at the endpoint.', '不要動對照瓶。它只是讓你在終點時比對顏色用的。') },
    { if: 'add:edta>flask', say: tr('EDTA is the titrant. It goes in the burette and is run in under control.', 'EDTA 是滴定液，要裝在滴定管裡，控制著慢慢加入。') },
  ],
  summary: [
    tr('EDTA forms 1 : 1 complexes with `Ca^2+` and `Mg^2+`, so moles of EDTA at the endpoint equal the total moles of both ions.', 'EDTA 與 `Ca^2+`、`Mg^2+` 都形成 1 : 1 錯合物，所以終點時 EDTA 的莫耳數等於這兩種離子的總莫耳數。'),
    tr('Buffer at pH 10: lower pH weakens the complexes, higher pH precipitates `Mg(OH)2`.', '緩衝在 pH 10：pH 較低時錯合物變弱，pH 較高時 `Mg(OH)2` 會沉澱。'),
    tr('Eriochrome Black T is wine red while bound to magnesium and pure blue when free. The endpoint is the loss of the last red tinge.', '鉻黑 T 與鎂結合時呈酒紅色，游離時呈純藍色。終點就是最後一絲紅色消失的時候。'),
    tr('Hardness in mg L⁻¹ as `CaCO3` = moles per litre × 100.09 × 1000.', '以 `CaCO3` 計的硬度（mg L⁻¹）= 每公升的莫耳數 × 100.09 × 1000。'),
  ],
  cover: 7,
});
