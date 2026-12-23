// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const YELLOW = 'rgba(246,222,60,0.62)'; // dilute chromate
const TINGE = 'rgba(232,160,64,0.80)'; // first trace of silver chromate in the yellow suspension
const BROWN = 'rgba(208,112,56,0.88)';
const BRICK = 'rgba(176,70,44,0.94)';
const CURD = '#f7f4dc'; // silver chloride seen through yellow solution

const VEQ = 18.4;

const STOPS = [
  { at: 0, color: YELLOW, turbidity: 0 },
  { at: 0.06, color: YELLOW, turbidity: 0.16 },
  { at: 0.5, color: YELLOW, turbidity: 0.36 },
  { at: 0.9, color: YELLOW, turbidity: 0.46 },
  { at: 0.985, color: YELLOW, turbidity: 0.42 },
  { at: 1.0, color: TINGE, turbidity: 0.4 },
  { at: 1.04, color: BROWN, turbidity: 0.42 },
  { at: 1.3, color: BRICK, turbidity: 0.5 },
];

export default defineExperiment({
  id: 'mohr-chloride-titration',
  title: tr('Chloride by the Mohr titration', '莫耳法（Mohr）滴定氯離子'),
  subtitle: tr('Titrate chloride with silver nitrate until red-brown silver chromate just appears.', '用硝酸銀滴定氯離子，直到剛好出現紅棕色的鉻酸銀。'),
  level: 'uni',
  field: 'analytical',
  topics: ['titration', 'precipitation'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Ag',
  objective: tr('Determine the chloride content of a saline water sample by titrating 25.00 mL portions with 0.0500 M silver nitrate, using potassium chromate as the indicator (the Mohr method).', '以鉻酸鉀為指示劑（莫耳法，Mohr method），用 0.0500 M 硝酸銀滴定每份 25.00 mL 的鹽水樣品，求出其中氯離子的含量。'),
  theory: [
    tr('Silver ions precipitate chloride quantitatively as white **silver chloride** (Ksp = 1.8 × 10⁻¹⁰). In an argentometric titration the silver nitrate is the standard solution and the reaction is 1 : 1.', '銀離子能把氯離子定量沉澱成白色的**氯化銀**（Ksp = 1.8 × 10⁻¹⁰）。在銀量滴定中，硝酸銀是標準溶液，反應比例為 1 : 1。'),
    tr('Mohr\'s indicator is a second precipitate. Silver chromate, `Ag2CrO4`, is red-brown and has Ksp = 1.1 × 10⁻¹². Although that number is smaller, silver chromate needs a **higher** silver ion concentration to precipitate than silver chloride does, because two `Ag^+` ions are needed per formula unit and the chromate concentration is kept low (about 0.005 M). So `AgCl` forms first, and `Ag2CrO4` appears only when the chloride has been used up and `[Ag^+]` rises past about 1.5 × 10⁻⁵ M, which is almost exactly the equivalence point.', '莫耳法的指示劑是第二種沉澱。鉻酸銀 `Ag2CrO4` 呈紅棕色，Ksp = 1.1 × 10⁻¹²。雖然這個數值比較小，鉻酸銀卻需要比氯化銀**更高**的銀離子濃度才會沉澱，因為每個化學式單位需要兩個 `Ag^+` 離子，而且鉻酸根的濃度維持得很低（約 0.005 M）。所以 `AgCl` 先生成，要等氯離子用完、`[Ag^+]` 升到約 1.5 × 10⁻⁵ M 以上，`Ag2CrO4` 才會出現，而這幾乎正好是當量點。'),
    tr('The pH must lie between about 6.5 and 10. In acid, chromate is protonated to `HCrO4^-` and `Cr2O7^2-`, the chromate concentration falls and the endpoint comes late or not at all. In strong alkali, brown silver hydroxide and oxide precipitate and consume titrant.', 'pH 必須在大約 6.5 到 10 之間。在酸性溶液中，鉻酸根被質子化成 `HCrO4^-` 和 `Cr2O7^2-`，鉻酸根濃度降低，終點會延後出現，甚至不出現。在強鹼中，棕色的氫氧化銀和氧化銀會沉澱，消耗滴定液。'),
    tr('A small excess of silver is needed before the eye can see the red-brown tinge against the yellow suspension. Careful work corrects for this with an **indicator blank**: a chloride-free suspension of calcium carbonate with the same amount of chromate is titrated to the same colour (usually about 0.05 mL).', '銀必須稍微過量，眼睛才能在黃色的懸浮液中看出一絲紅棕色。嚴謹的做法是用**指示劑空白**來校正：取不含氯離子的碳酸鈣懸浮液，加入等量的鉻酸鉀，滴定到相同的顏色（通常約 0.05 mL）。'),
  ],
  equations: [
    'Ag^+(aq) + Cl^-(aq) -> AgCl(s)',
    '2Ag^+(aq) + CrO4^2-(aq) -> Ag2CrO4(s)',
    '2CrO4^2-(aq) + 2H^+(aq) <=> Cr2O7^2-(aq) + H2O(l)',
  ],
  safety: [
    tr('Potassium chromate is toxic, a skin sensitiser and a carcinogen. Wear gloves, avoid all skin contact and do not create aerosols.', '鉻酸鉀有毒，會引起皮膚過敏，而且是致癌物。要戴手套，避免任何皮膚接觸，也不要產生飛沫。'),
    tr('Silver nitrate is corrosive to eyes and stains skin and clothing black. Wear goggles and gloves and wipe up spills at once.', '硝酸銀會腐蝕眼睛，並把皮膚和衣物染黑。要戴護目鏡和手套，濺出來的要馬上擦掉。'),
    tr('Silver and chromate are both very toxic to aquatic life. Nothing from this experiment goes down the sink: collect every residue and rinsing in the labelled silver waste container.', '銀和鉻酸根對水生生物的毒性都很強。這個實驗的任何東西都不能倒進水槽：所有殘餘物和洗液都要收集到標示好的含銀廢液桶。'),
    tr('Fill the burette below eye level through a funnel, then remove the funnel.', '裝填滴定管時，管口要低於眼睛的高度，並使用漏斗；裝完後把漏斗取下。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'agno3', name: tr('Silver nitrate', '硝酸銀'), formula: 'AgNO3', conc: '0.0500 M', color: C.water, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'sample', name: tr('Saline water sample', '鹽水樣品'), formula: 'Cl^-', conc: tr('unknown', '濃度未知'), color: C.water, form: 'solution' },
    { id: 'k2cro4', name: tr('Potassium chromate', '鉻酸鉀'), formula: 'K2CrO4', conc: '5 %', color: C.chromate, form: 'drops', hazards: ['toxic', 'health', 'environment'] },
    { id: 'hno3', name: tr('Nitric acid', '硝酸'), formula: 'HNO3', conc: '2 M', color: C.acid, form: 'solution', hazards: ['corrosive'] },
  ],
  tools: ['ph-paper'],
  scene: [
    { id: 'burette', kind: 'burette', x: 420, label: tr('Burette', '滴定管') },
    { id: 'flask', kind: 'flask', x: 420, label: tr('Conical flask', '錐形瓶') },
    { id: 'waste', kind: 'beaker', x: 640, scale: 0.9, label: tr('Silver waste', '含銀廢液'), state: { level: 0.16, color: 'rgba(214,190,120,0.45)', ppt: 0.35, pptColor: '#a79aa6' } },
  ],
  micro: {
    caption: tr('Chloride ions in the sample. Spectator ions (`Na^+`, `NO3^-`, `K^+`) are left out.', '樣品中的氯離子。旁觀離子（`Na^+`、`NO3^-`、`K^+`）沒有畫出來。'),
    species: {
      cl: { label: 'Cl^-', color: '#3f9a3a', r: 11 },
      ag: { label: 'Ag^+', color: '#77838f', r: 11 },
      cro: { label: 'CrO4^2-', color: '#a8840a', r: 18 },
      agcl: { label: 'AgCl', color: '#e9e9e4', r: 14 },
      ag2: { label: 'Ag2CrO4', color: '#a83a26', r: 20 },
    },
    init: {},
    rules: [
      { a: 'ag', b: 'cl', out: ['agcl'] },
      { a: 'ag', b: 'cro', also: 'ag', out: ['ag2'], p: 0.04 },
      { a: 'ag2', b: 'cl', also: 'cl', out: ['agcl', 'agcl', 'cro'] },
    ],
    sink: ['agcl', 'ag2'],
  },
  steps: [
    {
      title: tr('Fill the burette with 0.0500 M silver nitrate', '將 0.0500 M 硝酸銀裝入滴定管'),
      detail: tr('Silver nitrate is decomposed by light, so it is kept in a brown bottle and the burette is filled just before use. Rinse the burette with a little of the solution first.', '硝酸銀見光會分解，所以要存放在棕色瓶中，滴定管也要到使用前才裝填。先用少量硝酸銀溶液潤洗滴定管。'),
      hints: [tr('The standard solution goes in the burette.', '標準溶液要裝在滴定管裡。')],
      action: { type: 'add', reagent: 'agno3', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.water }, over: 1.6 }],
      observe: tr('The burette reads 0.00 mL.', '滴定管的讀數是 0.00 mL。'),
      wrong: [{ if: 'add:sample>burette', say: tr('The sample is the unknown: pipette it into the flask. The burette takes the standard silver nitrate.', '樣品是待測溶液：要用吸量管量取後放入錐形瓶。滴定管裝的是硝酸銀標準溶液。') }],
    },
    {
      title: tr('Pipette 25.00 mL of the sample into the flask', '用吸量管取 25.00 mL 樣品放入錐形瓶'),
      action: { type: 'add', reagent: 'sample', to: 'flask', amount: '25.00 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.28, color: C.water }, over: 1.4 }],
      observe: tr('The flask holds 25.00 mL of clear, colourless sample.', '錐形瓶中有 25.00 mL 澄清無色的樣品。'),
      microAdd: { cl: 10 },
    },
    {
      title: tr('Check the pH of the sample', '檢查樣品的 pH'),
      detail: tr('Transfer a drop to the paper on a glass rod. If the sample were acidic you would neutralise it with a pinch of sodium hydrogencarbonate; if alkaline, with a drop of dilute nitric acid.', '用玻璃棒沾一滴溶液點在試紙上。如果樣品呈酸性，要加一小撮碳酸氫鈉中和；如果呈鹼性，則加一滴稀硝酸中和。'),
      hints: [tr('The indicator reaction only works in a narrow pH window, so check before adding anything else.', '指示劑的反應只在很窄的 pH 範圍內有效，所以加入其他東西之前要先檢查。')],
      action: { type: 'use', tool: 'ph-paper', on: 'flask' },
      toolColor: '#5cae3c',
      effects: [{ on: 'flask', set: { stir: 0.4 }, over: 0.3 }, { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 0.5 }],
      observe: tr('The paper turns green: pH about 7. No adjustment is needed.', '試紙變成綠色：pH 約為 7。不需要調整。'),
    },
    {
      title: tr('Explain the pH limits', '說明 pH 的限制'),
      action: {
        type: 'choose',
        prompt: tr('The Mohr titration only works between about pH 6.5 and 10. What goes wrong outside this range?', '莫耳法滴定只能在 pH 約 6.5 到 10 之間進行。超出這個範圍會出什麼問題？'),
        options: [
          tr('In acid silver chloride dissolves; in alkali chloride is oxidised', '在酸中氯化銀會溶解；在鹼中氯離子會被氧化'),
          tr('In acid the chromate turns blue; in alkali it turns colourless', '在酸中鉻酸根變成藍色；在鹼中變成無色'),
          tr('In acid chromate is converted to `HCrO4^-` and `Cr2O7^2-`, so the endpoint comes late; in alkali brown `AgOH`/`Ag2O` precipitates', '在酸中鉻酸根轉變成 `HCrO4^-` 和 `Cr2O7^2-`，使終點延後；在鹼中會生成棕色的 `AgOH`/`Ag2O` 沉澱'),
          tr('The pH has no effect on the chemistry, only on the burette glass', 'pH 不影響化學反應，只會影響滴定管的玻璃'),
        ],
        answer: 2,
        feedback: [
          tr('Silver chloride is insoluble in dilute acid, which is why other silver methods can be run in acid.', '氯化銀不溶於稀酸，所以其他的銀量法可以在酸性溶液中進行。'),
          tr('Chromate is yellow and dichromate is orange. Neither is blue or colourless.', '鉻酸根是黃色的，二鉻酸根是橘色的。兩者都不是藍色或無色。'),
          null,
          tr('Both the indicator and the titrant take part in acid-base side reactions.', '指示劑和滴定液都會發生酸鹼副反應。'),
        ],
      },
      explain: tr('Less chromate means that more silver is needed before `Ag2CrO4` can form, so the titre is too high. In alkali the titrant is used up by hydroxide instead. Both errors make the chloride result too large.', '鉻酸根變少，就需要更多的銀才能生成 `Ag2CrO4`，所以滴定體積偏大。在鹼中，滴定液則是被氫氧根消耗掉。這兩種誤差都會使氯離子的結果偏高。'),
    },
    {
      title: tr('Add 1 mL of potassium chromate indicator', '加入 1 mL 鉻酸鉀指示劑'),
      detail: tr('The amount matters: too much makes the yellow so strong that the endpoint is hidden, too little delays it.', '用量很重要：太多會使黃色太深而遮住終點，太少則會使終點延後。'),
      action: { type: 'add', reagent: 'k2cro4', to: 'flask', amount: '1 mL' },
      effects: [
        { on: 'flask', set: { color: YELLOW, turbidityColor: CURD, stir: 0.7 }, over: 0.9 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.9 },
      ],
      observe: tr('The solution turns clear lemon yellow.', '溶液變成澄清的檸檬黃色。'),
      safety: tr('Chromate is a carcinogen: wear gloves and wipe up any drips with a damp paper towel that goes into the solid waste.', '鉻酸鹽是致癌物：要戴手套，滴出來的要用濕紙巾擦掉，紙巾丟進固體廢棄物桶。'),
      microAdd: { cro: 3 },
      wrong: [{ if: 'add:hno3>flask', say: tr('Acid would turn the chromate into dichromate and spoil the endpoint. The sample is already neutral.', '酸會把鉻酸根變成二鉻酸根，破壞終點。樣品已經是中性的了。') }],
    },
    {
      title: tr('Predict the order of precipitation', '預測沉澱的順序'),
      action: {
        type: 'choose',
        prompt: tr('The flask now holds chloride and a little chromate. Which solid forms first when silver nitrate is run in?', '錐形瓶中現在有氯離子和少量鉻酸根。滴入硝酸銀時，哪一種固體先生成？'),
        options: [
          tr('White `AgCl`, because it needs a lower silver ion concentration than `Ag2CrO4` does', '白色的 `AgCl`，因為它所需的銀離子濃度比 `Ag2CrO4` 低'),
          tr('Red-brown `Ag2CrO4`, because its Ksp is smaller', '紅棕色的 `Ag2CrO4`，因為它的 Ksp 比較小'),
          tr('Both together from the first drop', '從第一滴開始兩者同時生成'),
          tr('Neither, until all the silver nitrate has been added', '硝酸銀全部加完之前，兩者都不會生成'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The two Ksp values have different units and cannot be compared directly. Work out the `[Ag^+]` each solid needs.', '這兩個 Ksp 的單位不同，不能直接比較。算出每種固體沉澱所需的 `[Ag^+]`。'),
          tr('The solid that needs the lower `[Ag^+]` holds the silver concentration down until its anion is used up.', '所需 `[Ag^+]` 較低的固體會把銀離子濃度壓低，直到它的陰離子用完為止。'),
          tr('Silver chloride is very insoluble, so it forms at once.', '氯化銀非常難溶，所以會立刻生成。'),
        ],
      },
      explain: tr('With `[Cl^-]` about 0.04 M, `AgCl` precipitates once `[Ag^+]` passes 5 × 10⁻⁹ M. `Ag2CrO4` needs √(1.1 × 10⁻¹² ÷ 0.005) = 1.5 × 10⁻⁵ M, three thousand times more.', '`[Cl^-]` 約為 0.04 M 時，`[Ag^+]` 只要超過 5 × 10⁻⁹ M，`AgCl` 就會沉澱。`Ag2CrO4` 則需要 √(1.1 × 10⁻¹² ÷ 0.005) = 1.5 × 10⁻⁵ M，是前者的三千倍。'),
    },
    {
      title: tr('Run in the first 5 mL of silver nitrate', '滴入最初的 5 mL 硝酸銀'),
      detail: tr('Swirl the flask continuously. Watch the place where each drop lands.', '不停地搖晃錐形瓶。注意每一滴落下的位置。'),
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: { by: 'fraction', stops: STOPS },
        until: { volume: 5 },
      },
      observe: tr('A white cloudiness builds up in the yellow solution. Each drop gives a red-brown flash that vanishes on swirling.', '黃色溶液中的白色混濁愈來愈多。每一滴落下時都閃現紅棕色，一搖晃就消失。'),
      equation: 'Ag^+(aq) + Cl^-(aq) -> AgCl(s)',
      explain: tr('Where the drop lands, silver is briefly in excess and some `Ag2CrO4` forms. On mixing, chloride takes the silver back: `Ag2CrO4(s) + 2Cl^-(aq) -> 2AgCl(s) + CrO4^2-(aq)`.', '液滴落下的地方，銀暫時過量，生成一些 `Ag2CrO4`。混合之後，氯離子又把銀奪回去：`Ag2CrO4(s) + 2Cl^-(aq) -> 2AgCl(s) + CrO4^2-(aq)`。'),
      microAdd: { ag: 3 },
    },
    {
      title: tr('Titrate to the first permanent red-brown tinge', '滴定到剛出現不褪的淡紅棕色'),
      detail: tr('Carry on, swirling hard. Near the end the precipitate clots and the flashes fade more slowly. Add **one drop at a time** and stop at the first faint red-brown tinge that survives 30 seconds of swirling.', '繼續滴定，並用力搖晃。接近終點時，沉澱會凝聚成塊，閃現的紅棕色也消失得比較慢。這時要**一滴一滴地加**，搖晃 30 秒後仍留有一絲淡淡的紅棕色，就停止。'),
      hints: [tr('The endpoint is a slight change of shade in the yellow suspension, not a deep red colour.', '終點是黃色懸浮液的色調略微改變，而不是變成深紅色。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: { by: 'fraction', stops: STOPS },
        continued: true,
      },
      observe: tr('The milky lemon-yellow suspension takes on a faint but permanent red-brown tinge.', '乳狀的檸檬黃色懸浮液帶上一絲淡淡的紅棕色，而且不再褪去。'),
      equation: '2Ag^+(aq) + CrO4^2-(aq) -> Ag2CrO4(s)',
      explain: tr('All the chloride has been precipitated, so the next drop raises `[Ag^+]` far enough for red-brown silver chromate to form and stay.', '氯離子已全部沉澱，所以下一滴會使 `[Ag^+]` 升高到足以生成紅棕色的鉻酸銀，而且不再消失。'),
      microAdd: { ag: 9 },
    },
    {
      title: tr('Calculate the chloride concentration', '計算氯離子的濃度'),
      action: {
        type: 'input',
        prompt: tr('Silver and chloride react 1 : 1. Using your titre of 0.0500 M `AgNO3` and the 25.00 mL sample, what is the chloride concentration?', '銀離子與氯離子以 1 : 1 反應。利用你的 0.0500 M `AgNO3` 滴定體積和 25.00 mL 的樣品，算出氯離子的濃度是多少？'),
        answer: (d) => (0.05 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: tr('Moles of Ag⁺ = 0.0500 × 18.40 ÷ 1000 = 9.20 × 10⁻⁴ mol = moles of Cl⁻. Concentration = 9.20 × 10⁻⁴ ÷ 0.02500 = 0.0368 mol dm⁻³.', 'Ag⁺ 的莫耳數 = 0.0500 × 18.40 ÷ 1000 = 9.20 × 10⁻⁴ mol = Cl⁻ 的莫耳數。濃度 = 9.20 × 10⁻⁴ ÷ 0.02500 = 0.0368 mol dm⁻³。'),
      },
    },
    {
      title: tr('Express the result as a mass concentration', '把結果換算成質量濃度'),
      action: {
        type: 'input',
        prompt: tr('What is the chloride content of the sample in g dm⁻³? (Molar mass of Cl = 35.45 g mol⁻¹.)', '樣品的氯離子含量是多少 g dm⁻³？（Cl 的莫耳質量 = 35.45 g mol⁻¹。）'),
        answer: (d) => ((0.05 * d['Titre']) / 25) * 35.45,
        tolerance: 0.02,
        unit: 'g dm^-3',
        solution: tr('Mass concentration = 0.0368 mol dm⁻³ × 35.45 g mol⁻¹ = 1.30 g dm⁻³ of chloride (titre × 0.0709).', '質量濃度 = 0.0368 mol dm⁻³ × 35.45 g mol⁻¹ = 1.30 g dm⁻³ 的氯離子（即滴定體積 × 0.0709）。'),
      },
    },
    {
      title: tr('Empty the flask into the silver waste container', '把錐形瓶的內容物倒進含銀廢液桶'),
      detail: tr('Rinse the flask into the waste as well. Silver is recovered from this residue, and the chromate must not reach the drains.', '沖洗錐形瓶的水也要倒進廢液桶。這些殘餘物可以回收銀，而鉻酸鹽絕不能流入排水管。'),
      hints: [tr('Think about what the flask contains: a heavy metal and a carcinogen.', '想想錐形瓶裡有什麼：一種重金屬和一種致癌物。')],
      action: { type: 'pour', from: 'flask', to: 'waste' },
      effects: [
        { on: 'flask', set: { level: 0, turbidity: 0 }, over: 0.8 },
        { on: 'waste', set: { level: 0.5, color: BROWN, turbidity: 0.5, turbidityColor: '#e6d2b4' }, over: 0.9 },
        { on: 'waste', set: { turbidity: 0.12, ppt: 0.7, pptColor: '#b98f84' }, over: 2, delay: 1 },
      ],
      observe: tr('The suspension goes into the waste beaker, where the solids settle.', '懸浮液倒進廢液燒杯，固體沉到底部。'),
      explain: tr('Silver chloride darkens to grey-violet in light as it slowly decomposes to silver. Collected residues are treated to recover the metal.', '氯化銀見光會慢慢分解出銀，顏色變深成灰紫色。收集起來的殘餘物會經過處理，把金屬回收。'),
    },
    {
      title: tr('Judge the systematic error', '判斷系統誤差'),
      action: {
        type: 'choose',
        prompt: tr('The eye needs a small excess of silver before the red-brown tinge is visible. How does this affect the result, and how is it corrected?', '銀必須稍微過量，眼睛才看得出紅棕色。這對結果有什麼影響？又該如何校正？'),
        options: [
          tr('The result is too low; add more chromate', '結果偏低；多加一些鉻酸鉀'),
          tr('The result is too high; subtract an indicator blank measured on a chloride-free suspension', '結果偏高；扣除用不含氯離子的懸浮液測得的指示劑空白'),
          tr('There is no effect, because silver chromate is insoluble', '沒有影響，因為鉻酸銀不溶於水'),
          tr('The result is too low; titrate in acid solution', '結果偏低；改在酸性溶液中滴定'),
        ],
        answer: 1,
        feedback: [
          tr('An overshoot means more titrant than the chloride needed, not less.', '滴過頭表示用掉的滴定液比氯離子所需的多，而不是少。'),
          null,
          tr('Some silver chromate must form before it can be seen, and that takes extra titrant.', '必須先生成一些鉻酸銀才看得見，而這需要額外的滴定液。'),
          tr('Acid would destroy the indicator, and the error is in the other direction.', '酸會破壞指示劑，而且誤差的方向正好相反。'),
        ],
      },
      explain: tr('The endpoint lies slightly after the equivalence point. A blank titration (typically 0.05 mL) is subtracted from every titre, or the silver nitrate is standardised against pure sodium chloride under the same conditions so that the error cancels.', '滴定終點比當量點稍微晚一點。可以從每次的滴定體積中扣除空白滴定值（通常為 0.05 mL），或是在相同條件下用純氯化鈉標定硝酸銀，讓誤差互相抵消。'),
    },
  ],
  wrong: [
    { if: 'add:k2cro4>burette', say: tr('The indicator goes in the flask with the chloride sample.', '指示劑要加在裝有氯離子樣品的錐形瓶裡。') },
    { if: 'add:agno3>flask', say: tr('Silver nitrate is the titrant. It goes in the burette and is run in under control.', '硝酸銀是滴定液。它要裝在滴定管裡，控制著慢慢加入。') },
    { if: 'add:*>waste', say: tr('The waste beaker is only for silver and chromate residues from the flask.', '廢液燒杯只用來裝錐形瓶中含銀和鉻酸鹽的殘餘物。') },
    { if: 'drag:flask>waste', say: tr('Not yet. Finish the titration and the calculation before you discard the contents.', '還不行。先完成滴定和計算，再把內容物倒掉。') },
  ],
  summary: [
    tr('`Ag^+` and `Cl^-` react 1 : 1 to give white `AgCl`. Red-brown `Ag2CrO4` forms only when the chloride is used up, and marks the endpoint.', '`Ag^+` 與 `Cl^-` 以 1 : 1 反應，生成白色的 `AgCl`。紅棕色的 `Ag2CrO4` 要等氯離子用完才會生成，並指示終點。'),
    tr('The order of precipitation depends on the `[Ag^+]` each solid needs, not on a direct comparison of Ksp values.', '沉澱的順序取決於每種固體所需的 `[Ag^+]`，而不是直接比較 Ksp 的大小。'),
    tr('Keep the pH between 6.5 and 10: acid removes chromate as dichromate, alkali precipitates silver hydroxide.', 'pH 要維持在 6.5 到 10 之間：酸會使鉻酸根變成二鉻酸根而減少，鹼會使氫氧化銀沉澱。'),
    tr('The endpoint needs a slight excess of silver, so subtract an indicator blank.', '終點需要銀稍微過量，所以要扣除指示劑空白。'),
    tr('Silver and chromate residues are collected for treatment and never poured down the sink.', '含銀和鉻酸鹽的殘餘物要收集起來處理，絕對不能倒進水槽。'),
  ],
  cover: 7,
});
