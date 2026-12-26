// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const VEQ = 23.5; // mL of 0.100 M thiosulfate for 25.0 mL of 0.0940 M Cu2+
const CUI = '#e6dcc4'; // copper(I) iodide: off-white
const CUI_BROWN = '#c9a878'; // the same solid stained by iodine
const CREAM = 'rgba(238,230,212,0.55)';

export default defineExperiment({
  id: 'iodine-thiosulfate-titration',
  title: tr('Copper(II) by iodine–thiosulfate titration', '碘–硫代硫酸鈉滴定：測定銅(II)離子'),
  subtitle: tr('Liberate iodine with excess iodide, titrate it with thiosulfate and starch, and find the copper(II) concentration.', '用過量的碘離子釋出碘，再以澱粉為指示劑、用硫代硫酸鈉滴定，求出銅(II)離子的濃度。'),
  level: 'adv',
  field: 'analytical',
  topics: ['titration', 'redox'],
  minutes: 50,
  difficulty: 3,
  symbol: 'I',
  objective: tr('Determine the concentration of copper(II) ions in a solution by adding excess potassium iodide and titrating the iodine set free with 0.100 M sodium thiosulfate, using starch as the indicator.', '在溶液中加入過量的碘化鉀，再以澱粉為指示劑，用 0.100 M 硫代硫酸鈉滴定釋出的碘，求出溶液中銅(II)離子的濃度。'),
  theory: [
    tr('Copper(II) ions oxidise iodide ions to iodine and are reduced to copper(I), which precipitates as off-white copper(I) iodide: `2Cu^2+ + 4I^- -> 2CuI + I2`. With iodide in excess, the amount of iodine formed is fixed by the amount of copper(II).', '銅(II)離子把碘離子氧化成碘，本身還原成銅(I)，並以米白色的碘化亞銅沉澱析出：`2Cu^2+ + 4I^- -> 2CuI + I2`。碘離子過量時，生成的碘量完全由銅(II)離子的量決定。'),
    tr('The iodine is then titrated with sodium thiosulfate, which reduces it back to colourless iodide: `I2 + 2S2O3^2- -> 2I^- + S4O6^2-`. The brown colour fades to pale yellow as the iodine is used up.', '接著用硫代硫酸鈉滴定碘，把它還原回無色的碘離子：`I2 + 2S2O3^2- -> 2I^- + S4O6^2-`。隨著碘被消耗，棕色逐漸褪成淡黃色。'),
    tr('Pale yellow to colourless is hard to judge, so **starch** is added near the end. It forms an intense blue-black complex with iodine, and the endpoint is the sharp disappearance of that colour.', '淡黃色變成無色很難判斷，所以接近終點時要加入**澱粉**。澱粉與碘形成顏色很深的藍黑色錯合物，這個顏色突然消失時就是滴定終點。'),
    tr('Overall `2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`, so the moles of copper(II) in the flask equal the moles of thiosulfate run in.', '整體而言 `2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`，所以錐形瓶中銅(II)離子的莫耳數等於滴入的硫代硫酸根莫耳數。'),
  ],
  equations: [
    '2Cu^2+(aq) + 4I^-(aq) -> 2CuI(s) + I2(aq)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
  ],
  safety: [
    tr('Copper(II) sulfate solution is harmful if swallowed, irritates eyes and skin and is toxic to aquatic life: wear goggles and collect the waste, do not pour it down the sink.', '硫酸銅溶液誤食有害，會刺激眼睛和皮膚，而且對水生生物有毒：要戴護目鏡，廢液要收集起來，不可以倒入水槽。'),
    tr('The iodine formed stains skin and clothing and is harmful. Keep the flask away from your face and rinse splashes off at once.', '生成的碘會使皮膚和衣物染色，而且有害。錐形瓶要遠離臉部，被濺到時立刻沖洗。'),
    tr('Use a pipette filler. Never pipette by mouth.', '要使用安全吸球。絕對不可以用嘴吸取溶液。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'cuso4', name: tr('Copper(II) sulfate solution', '硫酸銅溶液'), formula: 'CuSO4', conc: tr('unknown', '濃度未知'), color: C.cuso4Pale, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'ki', name: tr('Potassium iodide', '碘化鉀'), formula: 'KI', conc: '1 M', color: C.water, form: 'solution' },
    { id: 'thio', name: tr('Sodium thiosulfate', '硫代硫酸鈉'), formula: 'Na2S2O3', conc: '0.100 M', color: C.water, form: 'solution' },
    { id: 'starch', name: tr('Starch solution', '澱粉溶液'), conc: '1 %', color: 'rgba(240,240,234,0.5)', form: 'drops' },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['flammable', 'health'] },
  ],
  scene: [
    { id: 'cyl', kind: 'cylinder', x: 310, scale: 0.7, label: tr('10 mL cylinder', '10 mL 量筒') },
    { id: 'burette', kind: 'burette', x: 500, label: tr('Burette', '滴定管') },
    { id: 'flask', kind: 'flask', x: 500, label: tr('Conical flask', '錐形瓶') },
  ],
  micro: {
    caption: tr('Each `Cu^2+` takes an electron from an iodide ion and pairs with another as solid `CuI`. The iodine atoms left over join up as `I2`.', '每個 `Cu^2+` 從一個碘離子取得一個電子，再與另一個碘離子結合成固體 `CuI`。剩下的碘原子兩兩結合成 `I2`。'),
    species: {
      cu: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
      i: { label: 'I^-', color: '#b9a1e6', r: 12 },
      cui: { label: 'CuI', color: '#e6dcc4', r: 13 },
      ia: { label: 'I', color: '#b3742f', r: 9 },
      i2: { label: 'I2', color: '#8a4a1c', r: 13 },
    },
    init: {},
    rules: [
      { a: 'cu', b: 'i', also: 'i', out: ['cui', 'ia'] },
      { a: 'ia', b: 'ia', out: ['i2'] },
    ],
    sink: ['cui'],
  },
  steps: [
    {
      title: tr('Fill the burette with sodium thiosulfate solution', '將硫代硫酸鈉溶液裝入滴定管'),
      detail: tr('Rinse the burette with a little thiosulfate first, then fill it and run some through the tap to clear the air from the tip.', '先用少量硫代硫酸鈉溶液潤洗滴定管，再裝滿，然後打開活栓放出一些溶液，把尖嘴裡的空氣趕出來。'),
      hints: [tr('The standard solution goes in the burette. Which solution has a concentration printed on its label?', '標準溶液要裝在滴定管裡。哪一瓶溶液的標籤上寫有濃度？')],
      action: { type: 'add', reagent: 'thio', to: 'burette', amount: tr('to 0.00 mL', '裝至 0.00 mL') },
      effects: [{ on: 'burette', set: { level: 1, color: C.water }, over: 1.6 }],
      observe: tr('The burette is filled to 0.00 mL with colourless sodium thiosulfate.', '滴定管中裝入無色的硫代硫酸鈉溶液，液面在 0.00 mL。'),
    },
    {
      title: tr('Pipette 25.0 mL of the copper(II) solution into the conical flask', '用吸量管取 25.0 mL 銅(II)溶液放入錐形瓶'),
      detail: tr('Rinse the pipette with the copper(II) solution, fill it to the mark and let it drain with the tip touching the glass.', '先用銅(II)溶液潤洗吸量管，吸取至標線，再讓管尖輕靠瓶壁，使溶液自然流出。'),
      action: { type: 'add', reagent: 'cuso4', to: 'flask', amount: '25.0 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.28, color: C.cuso4Pale }, over: 1.4 }],
      observe: tr('A pale blue solution: the colour of hydrated `Cu^2+` ions.', '淡藍色的溶液：這是水合 `Cu^2+` 離子的顏色。'),
      microAdd: { cu: 6 },
    },
    {
      title: tr('Measure 10 mL of potassium iodide solution into the cylinder', '用量筒量取 10 mL 碘化鉀溶液'),
      detail: tr('This is about 0.010 mol of iodide, roughly twice what the copper(II) can react with, so the iodide is in excess.', '這大約是 0.010 mol 的碘離子，約為銅(II)離子所能反應量的兩倍，所以碘離子是過量的。'),
      action: { type: 'add', reagent: 'ki', to: 'cyl', amount: '10 mL' },
      effects: [{ on: 'cyl', set: { level: 0.82, color: C.water }, over: 0.9 }],
      observe: tr('The potassium iodide solution is colourless.', '碘化鉀溶液是無色的。'),
    },
    {
      title: tr('Predict what the iodide will do', '預測碘離子的作用'),
      action: {
        type: 'choose',
        prompt: tr('Iodide ions reduce `Cu^2+` to copper(I). What will you see when the potassium iodide is poured into the flask?', '碘離子會把 `Cu^2+` 還原成銅(I)。把碘化鉀倒入錐形瓶時，你會看到什麼？'),
        options: [
          tr('The blue colour simply gets paler as it is diluted', '只是因為稀釋，藍色變淡'),
          tr('A deep blue solution, as with ammonia', '像加入氨水時一樣，變成深藍色溶液'),
          tr('A blue-black colour', '藍黑色'),
          tr('A brown mixture: iodine in solution and an off-white precipitate', '棕色的混合物：溶液中有碘，並有米白色沉澱'),
        ],
        answer: 3,
        feedback: [
          tr('There is a reaction: iodide is oxidised and copper(II) is reduced.', '這裡有反應發生：碘離子被氧化，銅(II)離子被還原。'),
          tr('Deep blue is the ammonia complex of copper(II). Iodide is a reducing agent, not a ligand here.', '深藍色是銅(II)的氨錯離子。碘離子在這裡是還原劑，不是配位基。'),
          tr('Blue-black needs starch as well as iodine.', '要同時有澱粉和碘才會出現藍黑色。'),
          null,
        ],
      },
      explain: tr('Iodide is oxidised to iodine, which is brown in potassium iodide solution, and copper(I) iodide is insoluble.', '碘離子被氧化成碘，碘在碘化鉀溶液中呈棕色；碘化亞銅則不溶於水。'),
    },
    {
      title: tr('Pour the potassium iodide into the flask and swirl', '把碘化鉀倒入錐形瓶並搖晃'),
      action: { type: 'pour', from: 'cyl', to: 'flask' },
      effects: [
        { on: 'cyl', set: { level: 0 }, over: 0.6 },
        { on: 'flask', set: { level: 0.36, color: C.iodine, turbidity: 0.7, turbidityColor: CUI_BROWN, stir: 0.8 }, over: 0.7 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.9 },
      ],
      observe: tr('The blue colour disappears at once. The mixture turns brown and cloudy: iodine in solution, with a fine precipitate of copper(I) iodide that looks buff while the iodine is there.', '藍色立刻消失。混合物變成棕色而且混濁：溶液中有碘，還有細小的碘化亞銅沉澱；有碘存在時，沉澱看起來是淡黃褐色。'),
      equation: '2Cu^2+(aq) + 4I^-(aq) -> 2CuI(s) + I2(aq)',
      explain: tr('The iodine dissolves in the excess iodide as brown `I3^-`. Two `Cu^2+` ions set free one `I2` molecule.', '碘溶於過量的碘離子中，形成棕色的 `I3^-`。每兩個 `Cu^2+` 離子釋出一個 `I2` 分子。'),
      microAdd: { i: 14 },
    },
    {
      title: tr('Explain the choice of apparatus', '說明器材的選擇'),
      action: {
        type: 'choose',
        prompt: tr('The copper(II) solution was pipetted, but the potassium iodide was only measured in a cylinder. Why is that good enough?', '銅(II)溶液用吸量管量取，碘化鉀卻只用量筒量取。為什麼這樣就夠了？'),
        options: [
          tr('Iodide is in excess, so its exact amount does not change how much iodine forms', '碘離子過量，所以它的準確用量不影響生成的碘量'),
          tr('Potassium iodide takes no part in the reaction', '碘化鉀不參與反應'),
          tr('A cylinder is as accurate as a pipette for 10 mL', '量取 10 mL 時，量筒和吸量管一樣準確'),
          tr('Any extra iodide is removed by the starch', '多餘的碘離子會被澱粉除去'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Iodide is the reducing agent, and it also precipitates the copper(I).', '碘離子是還原劑，而且還會使銅(I)沉澱。'),
          tr('A 10 mL cylinder is good to about 0.2 mL, a pipette to about 0.03 mL.', '10 mL 量筒的準確度約為 0.2 mL，吸量管則約為 0.03 mL。'),
          tr('Starch only detects iodine. It does not remove anything.', '澱粉只能檢測碘，不會除去任何物質。'),
        ],
      },
      explain: tr('The copper(II) is the limiting reagent, so only its volume needs to be accurate.', '銅(II)離子是限量試劑，所以只有它的體積需要準確。'),
    },
    {
      title: tr('Titrate until the mixture is pale straw', '滴定到混合物呈淡稻草黃色'),
      detail: tr('Run in the thiosulfate with swirling. The brown fades through orange to yellow. Stop when the liquid is the colour of pale straw: do **not** go on to colourless.', '一邊搖晃一邊滴入硫代硫酸鈉。棕色會經過橙色褪成黃色。液體呈淡稻草黃色時就停止：**不要**滴到無色。'),
      hints: [tr('Most of the iodine must be gone before the indicator is added. A pale yellow tells you only a little is left.', '加入指示劑之前，大部分的碘必須已經反應掉。淡黃色表示碘只剩一點點。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: C.iodine, turbidity: 0.7 },
            { at: 0.5, color: 'rgba(188,108,34,0.86)', turbidity: 0.7 },
            { at: 0.78, color: 'rgba(216,156,58,0.72)', turbidity: 0.7 },
            { at: 0.9, color: C.iodinePale, turbidity: 0.7 },
            { at: 1.0, color: CREAM, turbidity: 0.7 },
          ],
        },
        until: { fraction: 0.9, label: tr('pale straw', '淡稻草黃色') },
      },
      effects: [{ on: 'flask', set: { turbidityColor: '#dccf9e' }, over: 0.6 }],
      observe: tr('The brown colour fades to a pale straw yellow. The precipitate is still suspended.', '棕色褪成淡稻草黃色。沉澱仍懸浮在液體中。'),
      equation: 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
      explain: tr('Thiosulfate reduces iodine to colourless iodide and is oxidised to tetrathionate.', '硫代硫酸根把碘還原成無色的碘離子，本身被氧化成四硫磺酸根。'),
      micro: {
        caption: tr('Each `I2` molecule is reduced by two thiosulfate ions. The `CuI` precipitate takes no further part.', '每個 `I2` 分子被兩個硫代硫酸根離子還原。`CuI` 沉澱不再參與反應。'),
        species: {
          i2: { label: 'I2', color: '#8a4a1c', r: 13 },
          s: { label: 'S2O3^2-', color: '#6fb8ff', r: 15 },
          i: { label: 'I^-', color: '#b9a1e6', r: 12 },
          tet: { label: 'S4O6^2-', color: '#57c7a4', r: 17 },
          cui: { label: 'CuI', color: '#e6dcc4', r: 13 },
        },
        init: { i2: 3, i: 2, cui: 6 },
        rules: [{ a: 'i2', b: 's', also: 's', out: ['tet', 'i', 'i'] }],
        sink: ['cui'],
      },
      microAdd: { s: 4 },
    },
    {
      title: tr('Add 1 mL of starch solution', '加入 1 mL 澱粉溶液'),
      action: { type: 'add', reagent: 'starch', to: 'flask', amount: '1 mL' },
      effects: [
        { on: 'flask', set: { color: C.starchIodine, turbidityColor: '#23284f', stir: 0.7 }, over: 0.7 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.8 },
      ],
      observe: tr('The mixture turns an intense blue-black.', '混合物變成很深的藍黑色。'),
      explain: tr('Iodine molecules slot inside the coiled starch (amylose) chains and form a deeply coloured complex, visible even at very low iodine concentrations.', '碘分子嵌入螺旋狀的澱粉（直鏈澱粉）鏈中，形成顏色很深的錯合物，即使碘的濃度很低也看得見。'),
      wrong: [{ if: 'add:phph>flask', say: tr('Phenolphthalein responds to pH. This is a redox titration: the indicator for iodine is starch.', '酚酞是隨 pH 變色的。這是氧化還原滴定：碘的指示劑是澱粉。') }],
    },
    {
      title: tr('Titrate dropwise until the blue-black colour disappears', '逐滴滴定到藍黑色消失'),
      detail: tr('Only about 2 mL more is needed. Add **single drops**, swirling after each, until one drop removes the blue-black colour.', '只需要再加約 2 mL。**一滴一滴地加**，每加一滴就搖晃，直到一滴讓藍黑色消失為止。'),
      hints: [tr('You stopped at 90 % of the way. The colour change is sudden, so approach it one drop at a time.', '你剛才停在 90 % 的地方。顏色的變化很突然，所以要一滴一滴地接近終點。')],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: {
          by: 'fraction',
          stops: [
            { at: 0, color: C.starchIodine, turbidity: 0.7 },
            { at: 0.96, color: C.starchIodine, turbidity: 0.7 },
            { at: 0.997, color: 'rgba(52,60,128,0.88)', turbidity: 0.7 },
            { at: 1.0, color: CREAM, turbidity: 0.7 },
            { at: 1.5, color: CREAM, turbidity: 0.7 },
          ],
        },
        continued: true,
      },
      effects: [
        { on: 'flask', set: { turbidityColor: CUI }, over: 0.4 },
        { on: 'flask', set: { turbidity: 0.45, ppt: 0.3, pptColor: CUI }, over: 2.2, delay: 0.3 },
      ],
      observe: tr('One drop discharges the blue-black colour. What is left is a milky, off-white suspension of copper(I) iodide.', '一滴就讓藍黑色消失。剩下的是碘化亞銅形成的乳狀米白色懸浮液。'),
      explain: tr('All the iodine has been reduced, so there is nothing left for the starch to colour.', '所有的碘都已被還原，澱粉沒有碘可以顯色了。'),
      microAdd: { s: 2 },
    },
    {
      title: tr('Explain when the starch is added', '說明加入澱粉的時機'),
      action: {
        type: 'choose',
        prompt: tr('Why is the starch added only when the mixture is pale straw, and not at the start?', '為什麼要等混合物呈淡稻草黃色才加澱粉，而不是一開始就加？'),
        options: [
          tr('Starch reacts with thiosulfate and would use some of it up', '澱粉會與硫代硫酸根反應，消耗掉一部分'),
          tr('Starch is destroyed by copper(I) iodide', '澱粉會被碘化亞銅破壞'),
          tr('With a lot of iodine present the starch complex is slow to break up, so the endpoint would be late and blurred', '碘很多時，澱粉錯合物分解得很慢，終點會延後而且不明顯'),
          tr('Starch only dissolves when the solution is pale', '溶液顏色淡時澱粉才會溶解'),
        ],
        answer: 2,
        feedback: [
          tr('Starch does not react with thiosulfate.', '澱粉不與硫代硫酸根反應。'),
          tr('The precipitate does not affect the starch.', '沉澱不會影響澱粉。'),
          null,
          tr('The starch solution is already made up. Think about how firmly it holds iodine.', '澱粉溶液是事先配好的。想一想澱粉把碘抓得有多緊。'),
        ],
      },
      explain: tr('At high iodine concentration the blue-black complex releases its iodine only slowly, so thiosulfate would be overrun before the colour went. Added late, starch gives a sharp, single-drop endpoint.', '碘濃度高時，藍黑色錯合物釋出碘的速度很慢，顏色還沒消失，硫代硫酸鈉就已經滴過頭了。晚一點加澱粉，終點才會明顯，一滴就能變色。'),
    },
    {
      title: tr('Calculate the moles of thiosulfate used', '計算所用硫代硫酸根的莫耳數'),
      action: {
        type: 'input',
        prompt: tr('Use your titre and 0.100 M `Na2S2O3`. How many moles of thiosulfate reacted?', '利用你的滴定體積和 0.100 M 的 `Na2S2O3`，算出有多少莫耳的硫代硫酸根參與反應？'),
        answer: (d) => (0.1 * d['Titre']) / 1000,
        tolerance: 0.02,
        unit: 'mol',
        solution: tr('Moles of S₂O₃²⁻ = 0.100 × titre ÷ 1000. For a titre of 23.50 mL this is 2.35 × 10⁻³ mol.', 'S₂O₃²⁻ 的莫耳數 = 0.100 × 滴定體積 ÷ 1000。滴定體積為 23.50 mL 時，是 2.35 × 10⁻³ mol。'),
      },
      record: [{ label: tr('Ratio Cu^2+ : S2O3^2-', 'Cu^2+ : S2O3^2- 的莫耳數比'), value: '1 : 1' }],
    },
    {
      title: tr('Calculate the concentration of copper(II) ions', '計算銅(II)離子的濃度'),
      action: {
        type: 'input',
        prompt: tr('`2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`. What is the concentration of `Cu^2+` in the original 25.0 mL sample?', '`2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`。原來 25.0 mL 樣品中 `Cu^2+` 的濃度是多少？'),
        answer: (d) => (0.1 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: tr('Two Cu²⁺ give one I₂, which reacts with two S₂O₃²⁻, so moles of Cu²⁺ = moles of S₂O₃²⁻ = 2.35 × 10⁻³ mol. Concentration = 2.35 × 10⁻³ ÷ 0.0250 dm³ = 0.0940 mol dm⁻³.', '兩個 Cu²⁺ 產生一個 I₂，一個 I₂ 再與兩個 S₂O₃²⁻ 反應，所以 Cu²⁺ 的莫耳數 = S₂O₃²⁻ 的莫耳數 = 2.35 × 10⁻³ mol。濃度 = 2.35 × 10⁻³ ÷ 0.0250 dm³ = 0.0940 mol dm⁻³。'),
      },
    },
  ],
  wrong: [
    { if: 'add:phph>*', say: tr('Phenolphthalein is an acid-base indicator. Iodine is detected with starch.', '酚酞是酸鹼指示劑。檢測碘要用澱粉。') },
    { if: 'add:starch>flask', say: tr('Not yet. Starch goes in only when the iodine colour has faded to pale straw.', '還不行。要等碘的顏色褪成淡稻草黃色才加澱粉。') },
    { if: 'add:ki>flask', say: tr('Measure the potassium iodide into the cylinder first, so that it can be added in one go.', '先用量筒量取碘化鉀，才能一次全部加入。') },
    { if: 'add:cuso4>burette', say: tr('The copper(II) solution is the unknown: it is pipetted into the flask. The burette takes the sodium thiosulfate.', '銅(II)溶液是待測溶液，要用吸量管量取後放入錐形瓶。滴定管裝的是硫代硫酸鈉。') },
    { if: 'add:thio>flask', say: tr('The thiosulfate is the titrant. It goes in the burette.', '硫代硫酸鈉是滴定液，要裝在滴定管裡。') },
  ],
  summary: [
    tr('Excess iodide converts copper(II) into an equivalent amount of iodine: `2Cu^2+ + 4I^- -> 2CuI + I2`.', '過量的碘離子把銅(II)離子轉換成相當量的碘：`2Cu^2+ + 4I^- -> 2CuI + I2`。'),
    tr('Thiosulfate titrates the iodine: `I2 + 2S2O3^2- -> 2I^- + S4O6^2-`.', '用硫代硫酸鈉滴定碘：`I2 + 2S2O3^2- -> 2I^- + S4O6^2-`。'),
    tr('Add starch only at pale straw. The endpoint is the sudden loss of the blue-black colour, not the off-white precipitate that remains.', '溶液呈淡稻草黃色時才加澱粉。終點是藍黑色突然消失的時候；留下的米白色沉澱不是判斷依據。'),
    tr('Moles of `Cu^2+` = moles of `S2O3^2-`, because `2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`.', '`Cu^2+` 的莫耳數 = `S2O3^2-` 的莫耳數，因為 `2Cu^2+` ≡ `I2` ≡ `2S2O3^2-`。'),
  ],
  cover: 7,
});
