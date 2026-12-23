// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Standard electrode potentials / V
const E = { v54: 1.0, v43: 0.34, v32: -0.26, zn: -0.76, sn: -0.14, mn: 1.51, o2: 1.23 };

const YELLOW_GREEN = 'rgba(132,176,62,0.86)'; // VO2+ (yellow) and VO2+ (blue) together
const TEAL = 'rgba(40,130,150,0.86)'; // VO2+ (blue) and V3+ (green) together
const GREY_MIX = 'rgba(98,116,140,0.86)'; // V3+ (green) and V2+ (violet) together

const V = {
  v5: { label: 'VO2^+', color: '#e8cc3a', r: 13 },
  v4: { label: 'VO^2+', color: '#2c6ed6', r: 13 },
  v3: { label: 'V^3+', color: '#289660', r: 12 },
  v2: { label: 'V^2+', color: '#8c5ab4', r: 12 },
};

/** Take a sample of the current colour into one of the reference tubes. */
function sample(tube, state, color, colourName, flaskLevel, extra = {}) {
  return {
    title: tr(`Pour a sample into tube ${tube.slice(1)} to keep the ${colourName} colour`, `倒一份樣品到試管 ${tube.slice(1)}，把${colourName}保留下來`),
    detail: tube === 't1'
      ? tr('About 3 cm depth is enough. These tubes become your colour chart of the oxidation states.', '液面高約 3 cm 就夠了。這幾支試管會成為你的氧化數顏色對照表。')
      : tr('Decant through the cotton wool so that no zinc gets into the tube. Without zinc the sample stays at this oxidation state.', '隔著棉花倒出溶液，不要讓鋅粒掉進試管。沒有鋅，樣品就會停留在這個氧化數。'),
    action: /** @type {const} */ ({ type: 'pour', from: 'flask', to: tube }),
    effects: [
      { on: 'flask', set: { level: flaskLevel }, over: 0.7 },
      { on: tube, set: { level: 0.5, color, label: state }, over: 0.7 },
    ],
    observe: tr(`Tube ${tube.slice(1)} holds a ${colourName} sample: vanadium in the ${state} oxidation state.`, `試管 ${tube.slice(1)} 中有${colourName}的樣品：釩的氧化數為 ${state}。`),
    wrong: ['t1', 't2', 't3', 't4'].filter((t) => t !== tube).map((t) => ({ if: `drag:flask>${t}`, say: tr(`Use tube ${tube.slice(1)} for this sample, so that the tubes stay in order.`, `這份樣品請用試管 ${tube.slice(1)}，讓試管依序排列。`) })),
    ...extra,
  };
}

export default defineExperiment({
  id: 'vanadium-oxidation-states',
  title: tr('The oxidation states of vanadium', '釩的各種氧化數'),
  subtitle: tr('Reduce yellow vanadium(V) with zinc through blue, green and violet, then oxidise it back.', '用鋅把黃色的釩(V) 逐步還原，經過藍色、綠色到紫色，再把它氧化回去。'),
  level: 'adv',
  field: 'inorganic',
  topics: ['redox'],
  minutes: 45,
  difficulty: 2,
  symbol: 'V',
  objective: tr('Reduce acidified ammonium vanadate(V) step by step with zinc, record the colour of each oxidation state from +5 to +2, reoxidise vanadium(II), and explain every change with standard electrode potentials.', '用鋅把酸化的偏釩酸銨逐步還原，記錄氧化數從 +5 到 +2 各階段的顏色，再把釩(II) 重新氧化，並用標準還原電位解釋每一個變化。'),
  theory: [
    tr('Vanadium shows four oxidation states in acidic solution, each with its own colour: **+5** `VO2^+` yellow, **+4** `VO^2+` blue, **+3** `V^3+` green and **+2** `V^2+` violet.', '釩在酸性溶液中有四種氧化數，各有不同的顏色：**+5** `VO2^+` 黃色、**+4** `VO^2+` 藍色、**+3** `V^3+` 綠色、**+2** `V^2+` 紫色。'),
    tr('A reducing agent can carry out a reduction only if its own electrode potential is more negative than that of the couple being reduced. The values are: `VO2^+`/`VO^2+` +1.00 V, `VO^2+`/`V^3+` +0.34 V, `V^3+`/`V^2+` −0.26 V and `Zn^2+`/Zn −0.76 V.', '還原劑本身的電極電位必須比被還原的氧化還原對更負，才能使還原反應發生。各數值為：`VO2^+`/`VO^2+` +1.00 V、`VO^2+`/`V^3+` +0.34 V、`V^3+`/`V^2+` −0.26 V、`Zn^2+`/Zn −0.76 V。'),
    tr('Zinc lies below all three vanadium couples, so in acid it takes vanadium all the way down to +2. The first colour seen is green, but this is only a mixture of unreacted yellow `VO2^+` and newly formed blue `VO^2+`.', '鋅的電位比三組釩的氧化還原對都低，所以在酸中能把釩一路還原到 +2。最先看到的顏色是綠色，但那只是尚未反應的黃色 `VO2^+` 與剛生成的藍色 `VO^2+` 混合的結果。'),
    tr('Vanadium(II) is a powerful reducing agent. Oxygen in the air (+1.23 V) and manganate(VII) ions (+1.51 V) oxidise it back up the series.', '釩(II) 是很強的還原劑。空氣中的氧（+1.23 V）和過錳酸根離子（+1.51 V）能把它一步步氧化回去。'),
  ],
  equations: [
    'VO2^+(aq) + 2H^+(aq) + e^- <=> VO^2+(aq) + H2O(l)',
    'VO^2+(aq) + 2H^+(aq) + e^- <=> V^3+(aq) + H2O(l)',
    'V^3+(aq) + e^- <=> V^2+(aq)',
    'Zn(s) -> Zn^2+(aq) + 2e^-',
  ],
  safety: [
    tr('Ammonium vanadate(V) is toxic if swallowed or inhaled and irritates the eyes and airways. Wear gloves, avoid skin contact and wash your hands afterwards.', '偏釩酸銨吞食或吸入有毒，並會刺激眼睛和呼吸道。戴手套，避免接觸皮膚，實驗後要洗手。'),
    tr('The solution contains 1 mol dm⁻³ sulfuric acid, an irritant. Wear eye protection.', '溶液中含有 1 mol dm⁻³ 的硫酸，具刺激性。配戴護目鏡。'),
    tr('Zinc and acid give off hydrogen, which is extremely flammable: no flames nearby, and plug the flask loosely with cotton wool, never with a tight bung.', '鋅與酸反應會放出氫氣，氫氣極易燃：附近不可有火焰；錐形瓶口只能用棉花鬆鬆地塞住，絕對不可用橡皮塞塞緊。'),
    tr('Potassium manganate(VII) solution stains skin and clothing brown. Vanadium and zinc residues are harmful to aquatic life: pour everything into the waste container provided.', '過錳酸鉀溶液會把皮膚和衣物染成棕色。含釩和鋅的殘餘物對水生生物有害：全部倒入指定的廢液容器。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'vanadate', name: tr('Ammonium vanadate(V)', '偏釩酸銨'), formula: 'NH4VO3', conc: tr('0.1 M, acidified', '0.1 M，已酸化'), color: C.vo2plus, form: 'solution', hazards: ['toxic', 'environment'] },
    { id: 'zinc', name: tr('Zinc granules', '鋅粒'), formula: 'Zn', color: C.zinc, form: 'powder', hazards: ['environment'] },
    { id: 'copper', name: tr('Copper turnings', '銅屑'), formula: 'Cu', color: C.copper, form: 'powder' },
    { id: 'kmno4', name: tr('Potassium manganate(VII)', '過錳酸鉀'), formula: 'KMnO4', conc: '0.02 M', color: C.kmno4, form: 'drops' },
  ],
  tools: [{ id: 'wool', name: tr('Cotton wool plug', '棉花塞'), icon: 'stopper' }],
  scene: [
    { id: 'flask', kind: 'flask', x: 330, label: tr('Conical flask', '錐形瓶') },
    { id: 'rack', kind: 'rack', x: 570, scale: 1.2, props: { slots: 4 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: tr('Tube 1', '試管 1') },
    { id: 't2', kind: 'testTube', on: 'rack', label: tr('Tube 2', '試管 2') },
    { id: 't3', kind: 'testTube', on: 'rack', label: tr('Tube 3', '試管 3') },
    { id: 't4', kind: 'testTube', on: 'rack', label: tr('Tube 4', '試管 4') },
  ],
  micro: {
    caption: tr('Acidified ammonium vanadate(V) contains yellow `VO2^+` ions: vanadium in the +5 oxidation state.', '酸化的偏釩酸銨溶液含有黃色的 `VO2^+` 離子：釩的氧化數為 +5。'),
    species: { v5: V.v5 },
    init: {},
  },
  steps: [
    {
      title: tr('Pour 50 mL of acidified ammonium vanadate(V) solution into the flask', '在錐形瓶中倒入 50 mL 酸化的偏釩酸銨溶液'),
      action: { type: 'add', reagent: 'vanadate', to: 'flask', amount: '50 mL' },
      effects: [{ on: 'flask', set: { level: 0.44, color: C.vo2plus }, over: 1.2 }],
      observe: tr('A clear yellow solution.', '澄清的黃色溶液。'),
      explain: tr('In acid the vanadate(V) ion becomes the dioxovanadium(V) ion: `VO3^-(aq) + 2H^+(aq) -> VO2^+(aq) + H2O(l)`.', '在酸中，偏釩酸根離子變成二氧釩(V) 離子：`VO3^-(aq) + 2H^+(aq) -> VO2^+(aq) + H2O(l)`。'),
      microAdd: { v5: 8 },
    },
    sample('t1', '+5', C.vo2plus, tr('yellow', '黃色'), 0.4),
    {
      title: tr('Assign the first oxidation state', '判定第一個氧化數'),
      action: {
        type: 'input',
        prompt: tr('What is the oxidation state of vanadium in the yellow `VO2^+` ion?', '黃色的 `VO2^+` 離子中，釩的氧化數是多少？'),
        answer: 5,
        tolerance: 0.01,
        solution: tr('Oxygen is −2 and the ion has a charge of 1+. So V + 2(−2) = +1, which gives V = +5.', '氧為 −2，離子的電荷為 1+。所以 V + 2(−2) = +1，得到 V = +5。'),
      },
    },
    {
      title: tr('Add two spatulas of zinc granules to the flask', '在錐形瓶中加入兩刮勺鋅粒'),
      detail: tr('Zinc is the reducing agent. It also reacts with the sulfuric acid, so expect steady fizzing.', '鋅是還原劑。它也會與硫酸反應，所以會持續冒泡。'),
      hints: [tr('Choose a metal whose electrode potential is more negative than every vanadium couple.', '選一種電極電位比每一組釩的氧化還原對都更負的金屬。')],
      safety: tr('Hydrogen is given off: no flames.', '會放出氫氣：不可有火焰。'),
      action: { type: 'add', reagent: 'zinc', to: 'flask', amount: tr('2 spatulas', '2 刮勺') },
      effects: [
        { on: 'flask', set: { solid: 0.38, solidKind: 'granules', solidColor: C.zinc, bubbles: 0.5 }, over: 0.6 },
        { on: 'flask', set: { color: YELLOW_GREEN }, over: 2.2, delay: 0.8 },
        { sfx: 'fizz', delay: 0.4 },
      ],
      observe: tr('The zinc fizzes steadily and, within a minute, the yellow solution turns **green**.', '鋅粒持續冒泡，不到一分鐘，黃色溶液就變成**綠色**。'),
      equation: ['2VO2^+ + 4H^+ + Zn -> 2VO^2+ + Zn^2+ + 2H2O', 'Zn(s) + 2H^+(aq) -> Zn^2+(aq) + H2(g)'],
      micro: {
        caption: tr('Each zinc atom gives up two electrons and moves two vanadium ions one step down: +5 yellow, +4 blue, +3 green, +2 violet. The later steps are slower.', '每個鋅原子失去兩個電子，使兩個釩離子各往下降一階：+5 黃色、+4 藍色、+3 綠色、+2 紫色。越後面的步驟越慢。'),
        species: { ...V, zn: { label: 'Zn', color: '#9ea7b2', r: 12 }, zn2: { label: 'Zn^2+', color: '#d7e0ea', r: 10 } },
        init: { v5: 8 },
        lattice: [{ species: 'zn', rows: 2, cols: 11 }],
        rules: [
          { a: 'v5', b: 'zn', also: 'v5', out: ['v4', 'v4', 'zn2'] },
          { a: 'v4', b: 'zn', also: 'v4', out: ['v3', 'v3', 'zn2'], p: 0.4 },
          { a: 'v3', b: 'zn', also: 'v3', out: ['v2', 'v2', 'zn2'], p: 0.2 },
        ],
        speed: 1.3,
      },
      wrong: [{ if: 'add:copper>flask', say: tr('Copper (E° = +0.34 V) is too weak a reducing agent: it could only take vanadium(V) down to +4. Use zinc (E° = −0.76 V).', '銅（E° = +0.34 V）的還原力太弱：它最多只能把釩(V) 還原到 +4。請使用鋅（E° = −0.76 V）。') }],
    },
    {
      title: tr('Interpret the first green colour', '解釋最初出現的綠色'),
      action: {
        type: 'choose',
        prompt: tr('Green appeared almost at once. `V^3+` is green, but two reduction steps cannot be finished already. What is this green?', '綠色幾乎立刻就出現了。`V^3+` 是綠色的，但兩步還原不可能這麼快就完成。這個綠色是什麼？'),
        options: [
          tr('Green `V^3+`: zinc skips the +4 state', '綠色的 `V^3+`：鋅跳過了 +4 這個氧化數'),
          tr('Zinc sulfate, which is green in solution', '硫酸鋅，它在溶液中呈綠色'),
          tr('A new oxidation state, vanadium(+4.5)', '一種新的氧化數：釩(+4.5)'),
          tr('A mixture of yellow `VO2^+` that is left and blue `VO^2+` that has formed', '剩下的黃色 `VO2^+` 與已生成的藍色 `VO^2+` 的混合物'),
        ],
        answer: 3,
        feedback: [
          tr('The states are reached in order. Keep watching: the green will give way to blue first.', '各個氧化數是依序到達的。繼續觀察：綠色會先變成藍色。'),
          tr('Zinc ions have a full d sub-shell and are colourless.', '鋅離子的 d 副殼層是全滿的，所以無色。'),
          tr('Oxidation states of single ions are whole numbers. Think about what yellow and blue look like together.', '單一離子的氧化數是整數。想想看，黃色和藍色混在一起是什麼顏色。'),
          null,
        ],
      },
      explain: tr('Yellow and blue together look green. The solution only reaches a true blue when all the vanadium(V) has been reduced to vanadium(IV).', '黃色和藍色混在一起看起來是綠色。要等所有的釩(V) 都還原成釩(IV)，溶液才會變成真正的藍色。'),
    },
    {
      title: tr('Plug the flask loosely with cotton wool', '用棉花鬆鬆地塞住錐形瓶口'),
      detail: tr('The plug lets hydrogen out but keeps air from circulating. Oxygen would oxidise the lower oxidation states again.', '棉花塞能讓氫氣逸出，同時阻擋空氣流通。氧氣會把低氧化數的釩重新氧化。'),
      hints: [tr('Something must keep air out of the flask without sealing it.', '要有東西把空氣擋在瓶外，但又不能把瓶口封死。')],
      action: { type: 'use', tool: 'wool', on: 'flask' },
      effects: [{ on: 'flask', set: { stopper: 1 }, over: 0.3 }],
      observe: tr('The flask is plugged. Bubbles of hydrogen still escape through the cotton wool.', '錐形瓶已塞上棉花。氫氣的氣泡仍能穿過棉花逸出。'),
    },
    {
      title: tr('Swirl the flask until the colour stops changing', '搖晃錐形瓶，直到顏色不再改變'),
      action: { type: 'wait', label: tr('Swirl for 2 minutes', '搖晃 2 分鐘') },
      effects: [
        { on: 'flask', set: { stir: 0.7 }, over: 0.3 },
        { on: 'flask', set: { color: C.vo2 }, over: 2 },
        { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 2 },
      ],
      observe: tr('The green turns to a clear **blue**.', '綠色變成澄清的**藍色**。'),
      explain: tr('All the vanadium is now in the +4 state as the oxovanadium(IV) ion, `VO^2+`.', '現在所有的釩都處於 +4，以氧釩(IV) 離子 `VO^2+` 的形式存在。'),
    },
    sample('t2', '+4', C.vo2, tr('blue', '藍色'), 0.36),
    {
      title: tr('Keep swirling the flask', '繼續搖晃錐形瓶'),
      action: { type: 'wait', label: tr('Swirl for 5 minutes', '搖晃 5 分鐘') },
      effects: [
        { on: 'flask', set: { stir: 0.7 }, over: 0.3 },
        { on: 'flask', set: { color: TEAL }, over: 1 },
        { on: 'flask', set: { color: C.v3 }, over: 1.4, delay: 1 },
        { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 2.2 },
      ],
      observe: tr('The blue slowly becomes blue-green and then a clear **green**.', '藍色慢慢變成藍綠色，然後變成澄清的**綠色**。'),
      equation: '2VO^2+ + 4H^+ + Zn -> 2V^3+ + Zn^2+ + 2H2O',
      explain: tr('This time the green is a single species: `V^3+`, vanadium(III).', '這一次的綠色來自單一物種：`V^3+`，也就是釩(III)。'),
    },
    sample('t3', '+3', C.v3, tr('green', '綠色'), 0.32),
    {
      title: tr('Swirl until there is no further change', '繼續搖晃，直到不再有變化'),
      detail: tr('The last step is the slowest. Gentle warming helps, and the cotton wool must stay in place.', '最後一步最慢。稍微加熱會有幫助，而且棉花塞一定要留在瓶口。'),
      action: { type: 'wait', label: tr('Swirl for 10 minutes', '搖晃 10 分鐘') },
      effects: [
        { on: 'flask', set: { stir: 0.7 }, over: 0.3 },
        { on: 'flask', set: { color: GREY_MIX, solid: 0.26 }, over: 1.1 },
        { on: 'flask', set: { color: C.v2 }, over: 1.5, delay: 1.1 },
        { on: 'flask', set: { stir: 0, bubbles: 0.3 }, over: 0.6, delay: 2.4 },
      ],
      observe: tr('The green dulls to grey-green and finally turns **violet** (lilac).', '綠色變暗成灰綠色，最後變成**紫色**（淡紫色）。'),
      equation: '2V^3+(aq) + Zn(s) -> 2V^2+(aq) + Zn^2+(aq)',
      explain: tr('Vanadium(II), `V^2+`. Zinc can go no further: reducing `V^2+` to the metal would need a far more negative potential (−1.20 V).', '釩(II)，`V^2+`。鋅無法再往下還原：要把 `V^2+` 還原成金屬，需要負得多的電位（−1.20 V）。'),
    },
    sample('t4', '+2', C.v2, tr('violet', '紫色'), 0.28),
    {
      title: tr('Check the last step with electrode potentials', '用電極電位檢驗最後一步'),
      detail: tr('E°(`V^3+`/`V^2+`) = −0.26 V and E°(`Zn^2+`/Zn) = −0.76 V.', '已知 E°(`V^3+`/`V^2+`) = −0.26 V，E°(`Zn^2+`/Zn) = −0.76 V。'),
      hints: [tr('E°cell = E°(couple being reduced) − E°(couple being oxidised).', 'E°cell = E°（被還原的氧化還原對）− E°（被氧化的氧化還原對）。')],
      action: {
        type: 'input',
        prompt: tr('Calculate E°cell for zinc reducing `V^3+` to `V^2+`. A positive answer means the reaction is feasible.', '計算鋅把 `V^3+` 還原成 `V^2+` 的 E°cell。答案為正值，表示反應可自發進行。'),
        answer: E.v32 - E.zn,
        tolerance: 0.03,
        unit: 'V',
        solution: tr('E°cell = E°(reduction) − E°(oxidation) = (−0.26) − (−0.76) = +0.50 V. It is positive, so zinc can reduce `V^3+`. The earlier steps are even more favourable: +1.10 V for +4 to +3 and +1.76 V for +5 to +4.', 'E°cell = E°（還原）− E°（氧化）= (−0.26) − (−0.76) = +0.50 V。數值為正，所以鋅能還原 `V^3+`。前面幾步更容易進行：+4 到 +3 為 +1.10 V，+5 到 +4 為 +1.76 V。'),
      },
    },
    {
      title: tr('Leave tube 4 standing open to the air', '讓試管 4 敞口靜置在空氣中'),
      detail: tr('Tube 4 has no zinc and no plug to protect it.', '試管 4 中沒有鋅，也沒有棉花塞保護。'),
      hints: [tr('Vanadium(II) is a strong reducing agent. What oxidising agent is all around it?', '釩(II) 是強還原劑。它的周圍到處都有哪一種氧化劑？')],
      action: { type: 'wait', label: tr('Leave for 10 minutes', '靜置 10 分鐘') },
      effects: [
        { on: 't4', set: { color: GREY_MIX }, over: 1.2 },
        { on: 't4', set: { color: C.v3, label: '+3' }, over: 1.4, delay: 1.2 },
      ],
      observe: tr('Starting at the surface, the violet colour is replaced by green: tube 4 now matches tube 3.', '從液面開始，紫色逐漸被綠色取代：試管 4 現在和試管 3 顏色相同。'),
      equation: '4V^2+ + O2 + 4H^+ -> 4V^3+ + 2H2O',
      explain: tr('Oxygen (E° = +1.23 V) oxidises `V^2+` quickly to `V^3+`. Further oxidation by air to blue `VO^2+` is much slower.', '氧氣（E° = +1.23 V）很快就把 `V^2+` 氧化成 `V^3+`。空氣要再把它氧化成藍色的 `VO^2+`，就慢得多了。'),
      micro: {
        caption: tr('Dissolved oxygen takes electrons from `V^2+`. One `O2` molecule oxidises four `V^2+` ions to `V^3+`, in two stages.', '溶解的氧從 `V^2+` 奪走電子。一個 `O2` 分子分兩個階段，把四個 `V^2+` 離子氧化成 `V^3+`。'),
        species: { v2: V.v2, v3: V.v3, o2: { label: 'O2', color: '#ff8f8f', r: 10 }, hp: { label: 'H2O2', color: '#ffd0c0', r: 11 } },
        init: { v2: 12, o2: 3 },
        rules: [
          { a: 'o2', b: 'v2', also: 'v2', out: ['v3', 'v3', 'hp'], p: 0.6 },
          { a: 'hp', b: 'v2', also: 'v2', out: ['v3', 'v3'] },
        ],
      },
    },
    {
      title: tr('Add potassium manganate(VII) to tube 4, a few drops at a time', '在試管 4 中加入過錳酸鉀，每次幾滴'),
      detail: tr('Shake after each drop and watch the purple colour of the drop disappear.', '每加一滴就搖晃試管，觀察液滴的紫紅色消失。'),
      action: { type: 'add', reagent: 'kmno4', to: 't4', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 't4', set: { level: 0.54, color: TEAL }, over: 1 },
        { on: 't4', set: { color: C.vo2, label: '+4' }, over: 1.2, delay: 1 },
      ],
      observe: tr('Each purple drop is decolourised at once. The green solution turns **blue**, like tube 2.', '每一滴紫紅色的溶液都立刻褪色。綠色溶液變成**藍色**，和試管 2 一樣。'),
      equation: '5V^3+ + MnO4^- + H2O -> 5VO^2+ + Mn^2+ + 2H^+',
      micro: {
        caption: tr('Purple `MnO4^-` is a strong oxidising agent. Each ion takes five electrons in all, lifting vanadium back to +4 and then +5, and ends as almost colourless `Mn^2+`.', '紫紅色的 `MnO4^-` 是強氧化劑。每個離子總共奪走五個電子，把釩提升回 +4、再到 +5，自己則變成幾乎無色的 `Mn^2+`。'),
        species: { v3: V.v3, v4: V.v4, v5: V.v5, mn: { label: 'MnO4^-', color: '#8a1ea0', r: 14 }, mn2: { label: 'Mn^2+', color: '#f0d6de', r: 10 } },
        init: { v3: 8, mn: 2 },
        rules: [
          { a: 'mn', b: 'v3', out: ['v4', 'mn'], p: 0.6 },
          { a: 'mn', b: 'v4', out: ['v5', 'mn'], p: 0.3 },
          { a: 'mn', out: ['mn2'], rate: 0.07 },
        ],
      },
      wrong: [{ if: 'add:kmno4>flask', say: tr('The flask still contains zinc, which would simply reduce everything again. Add the manganate(VII) to tube 4.', '錐形瓶中還有鋅，會把所有東西再還原回去。過錳酸鉀要加在試管 4。') }],
    },
    {
      title: tr('Carry on adding manganate(VII) dropwise until the colour stops changing', '繼續逐滴加入過錳酸鉀，直到顏色不再改變'),
      action: { type: 'add', reagent: 'kmno4', to: 't4', amount: tr('5 more drops', '再加 5 滴') },
      effects: [
        { on: 't4', set: { level: 0.58, color: YELLOW_GREEN }, over: 1 },
        { on: 't4', set: { color: C.vo2plus, label: '+5' }, over: 1.2, delay: 1 },
      ],
      observe: tr('The blue passes through green to **yellow**, the colour you started with. One more drop would leave a pink tinge of unreacted manganate(VII).', '藍色經過綠色變成**黃色**，也就是一開始的顏色。再多加一滴，就會留下未反應的過錳酸根的淡粉紅色。'),
      equation: '5VO^2+ + MnO4^- + H2O -> 5VO2^+ + Mn^2+ + 2H^+',
      explain: tr('E°(`MnO4^-`/`Mn^2+`) = +1.51 V is more positive than every vanadium couple, so manganate(VII) oxidises vanadium all the way back to +5. The passing green is the yellow and blue mixture again.', 'E°(`MnO4^-`/`Mn^2+`) = +1.51 V，比每一組釩的氧化還原對都更正，所以過錳酸根能把釩一路氧化回 +5。途中出現的綠色，同樣是黃色與藍色的混合。'),
      microAdd: { mn: 2 },
    },
    {
      title: tr('Predict with electrode potentials', '用電極電位預測'),
      action: {
        type: 'choose',
        prompt: tr('E°(`Sn^2+`/Sn) = −0.14 V. If tin were used in place of zinc, at which colour would the reduction of `VO2^+` stop?', '已知 E°(`Sn^2+`/Sn) = −0.14 V。如果用錫代替鋅，`VO2^+` 的還原會停在哪一種顏色？'),
        options: [
          tr('Blue `VO^2+`, because tin is a weak reducing agent', '藍色的 `VO^2+`，因為錫是弱還原劑'),
          tr('Green `V^3+`: −0.14 V is below +0.34 V but not below −0.26 V', '綠色的 `V^3+`：−0.14 V 低於 +0.34 V，但沒有低於 −0.26 V'),
          tr('Violet `V^2+`, the same as with zinc', '紫色的 `V^2+`，和用鋅時一樣'),
          tr('It would stay yellow, because tin cannot reduce vanadium(V)', '維持黃色，因為錫無法還原釩(V)'),
        ],
        answer: 1,
        feedback: [
          tr('Compare −0.14 V with +0.34 V for `VO^2+`/`V^3+`: tin is still the more negative, so that step goes.', '把 −0.14 V 和 `VO^2+`/`V^3+` 的 +0.34 V 比較：錫仍然比較負，所以這一步會進行。'),
          null,
          tr('For the last step tin would need a potential more negative than −0.26 V. It is not.', '要進行最後一步，錫的電位必須比 −0.26 V 更負。但它並沒有。'),
          tr('Tin (−0.14 V) is far below `VO2^+`/`VO^2+` at +1.00 V, so the first step is easy.', '錫（−0.14 V）遠低於 `VO2^+`/`VO^2+` 的 +1.00 V，所以第一步很容易進行。'),
        ],
      },
      explain: tr('Tin can reduce +5 to +4 (E°cell = +1.14 V) and +4 to +3 (+0.48 V), but not +3 to +2 (−0.12 V, not feasible). The reducing agent decides where the staircase stops.', '錫能把 +5 還原到 +4（E°cell = +1.14 V），也能把 +4 還原到 +3（+0.48 V），但不能把 +3 還原到 +2（−0.12 V，無法自發進行）。還原劑的強弱決定了這道階梯會停在哪一階。'),
    },
  ],
  wrong: [
    { if: 'add:kmno4>*', say: tr('Manganate(VII) is an oxidising agent. Keep it for the reoxidation of tube 4 at the end.', '過錳酸根是氧化劑。留到最後把試管 4 重新氧化時再用。') },
    { if: 'add:zinc>t1', say: tr('Zinc goes in the flask. The tubes are for zinc-free samples.', '鋅要加在錐形瓶裡。試管是用來裝不含鋅的樣品。') },
    { if: 'add:copper>*', say: tr('Copper (E° = +0.34 V) is too weak a reducing agent for this experiment.', '銅（E° = +0.34 V）的還原力太弱，不適合這個實驗。') },
    { if: 'use:wool>*', say: tr('The cotton wool plug is for the flask, once the zinc is in.', '棉花塞是給錐形瓶用的，要等加入鋅之後再塞。') },
  ],
  summary: [
    tr('Vanadium colours in acid: +5 `VO2^+` yellow, +4 `VO^2+` blue, +3 `V^3+` green, +2 `V^2+` violet.', '釩在酸中的顏色：+5 `VO2^+` 黃色、+4 `VO^2+` 藍色、+3 `V^3+` 綠色、+2 `V^2+` 紫色。'),
    tr('The first green seen with zinc is a mixture of yellow +5 and blue +4, not `V^3+`.', '加鋅後最先看到的綠色，是黃色的 +5 與藍色的 +4 的混合，並不是 `V^3+`。'),
    tr('A reducing agent works only on couples with a more positive E° than its own: zinc (−0.76 V) reaches +2, tin (−0.14 V) would stop at +3.', '還原劑只能還原 E° 比自己更正的氧化還原對：鋅（−0.76 V）能到達 +2，錫（−0.14 V）則會停在 +3。'),
    tr('Vanadium(II) is oxidised by air, so the flask is plugged with cotton wool; manganate(VII) takes it back to +5.', '釩(II) 會被空氣氧化，所以錐形瓶要用棉花塞住；過錳酸根能把它氧化回 +5。'),
  ],
  cover: 12,
});
