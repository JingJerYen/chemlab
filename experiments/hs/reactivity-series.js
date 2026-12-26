// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const PALE_GREEN = 'rgba(184,220,172,0.40)';

const SPECIES = {
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
  h2: { label: 'H2', color: '#f2f4f8', r: 9 },
};

/**
 * Particle view for one metal in the acid.
 * @param {string} sym metal symbol
 * @param {string} ion formula of its ion
 * @param {string} color colour of the atoms
 * @param {number} p chance that a collision reacts (0 = no reaction)
 * @param {string} caption
 * @returns {import('../../src/types').MicroDef}
 */
function metalView(sym, ion, color, p, caption) {
  return {
    caption,
    species: {
      ...SPECIES,
      m: { label: sym, color, r: 12 },
      mi: { label: ion, color: '#c9a6ff', r: 10 },
    },
    init: { h: 12, cl: 12 },
    lattice: [{ species: 'm', rows: 2, cols: 7 }],
    rules: p > 0 ? [{ a: 'm', b: 'h', also: 'h', out: ['mi', 'h2'], p }] : [],
    rise: ['h2'],
  };
}

/** Pour the same volume of acid into one tube. */
function acid(tube, name, first) {
  return {
    title: tr(`Pour 5 mL of dilute hydrochloric acid into the ${name} tube`, `將 5 mL 稀鹽酸倒入${name}試管`),
    detail: first
      ? tr('A fair test needs the **same volume and concentration** of acid in every tube, so that the metal is the only thing that changes.', '要公平比較，每支試管中酸的**體積和濃度都必須相同**，這樣唯一改變的才是金屬的種類。')
      : undefined,
    action: /** @type {const} */ ({ type: 'add', reagent: 'hcl', to: tube, amount: '5 mL' }),
    effects: [{ on: tube, set: { level: 0.5, color: C.acid }, over: 0.7 }],
    observe: first ? tr('Colourless acid, a little under halfway up the tube.', '無色的酸液，液面略低於試管的一半。') : undefined,
    settle: 0.5,
    ...(first ? { microAdd: { h: 10, cl: 10 } } : {}),
  };
}

export default defineExperiment({
  id: 'reactivity-series',
  title: tr('Metals and acid: a reactivity series', '金屬與酸：金屬活性順序'),
  subtitle: tr('Compare how fast magnesium, zinc, iron and copper react with dilute hydrochloric acid.', '比較鎂、鋅、鐵、銅與稀鹽酸反應的快慢。'),
  level: 'hs',
  field: 'inorganic',
  topics: ['metals', 'redox'],
  minutes: 35,
  difficulty: 1,
  symbol: 'Mg',
  objective: tr('Place magnesium, zinc, iron and copper in order of reactivity by comparing how vigorously each reacts with dilute hydrochloric acid, and identify the gas given off.', '比較鎂、鋅、鐵、銅與稀鹽酸反應的劇烈程度，排出它們的活性順序，並檢驗產生的氣體。'),
  theory: [
    tr('Many metals react with dilute acids to give a **salt** and **hydrogen**: metal + acid → salt + hydrogen. With hydrochloric acid the salt is a chloride.', '許多金屬會與稀酸反應，產生**鹽**和**氫氣**：金屬 + 酸 → 鹽 + 氫氣。與鹽酸反應時，產生的鹽是氯化物。'),
    tr('The reaction is a **redox** reaction. Each metal atom loses electrons (it is oxidised) and becomes a positive ion, for example `Mg -> Mg^2+ + 2e^-`. Hydrogen ions from the acid gain those electrons (they are reduced) and pair up as hydrogen gas: `2H^+ + 2e^- -> H2`.', '這是**氧化還原**反應。金屬原子失去電子（被氧化）而變成陽離子，例如 `Mg -> Mg^2+ + 2e^-`。酸中的氫離子得到這些電子（被還原），兩兩結合成氫氣：`2H^+ + 2e^- -> H2`。'),
    tr('The more easily a metal loses electrons, the faster it reacts. Listing metals from the most to the least vigorous gives a **reactivity series**. Metals below hydrogen in the series, such as copper, cannot give electrons to `H^+` ions and do not react with dilute acids at all.', '金屬越容易失去電子，反應就越快。把金屬依反應由劇烈到緩和排列，就得到**金屬活性順序**。在順序中排在氫後面的金屬（例如銅）無法把電子給 `H^+`，所以完全不與稀酸反應。'),
  ],
  equations: [
    'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
    'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
    'Fe(s) + 2HCl(aq) -> FeCl2(aq) + H2(g)',
  ],
  safety: [
    tr('Dilute hydrochloric acid is an irritant: wear eye protection and rinse splashes off skin straight away.', '稀鹽酸具刺激性：要戴護目鏡，皮膚被濺到時立刻用水沖洗。'),
    tr('Hydrogen is extremely flammable. Only test a test-tube quantity and keep the splint away from the rack until you are ready.', '氫氣極易燃。只能檢驗一支試管的量；準備好之前，木條要遠離試管架。'),
    tr('Magnesium ribbon is flammable and the magnesium tube gets hot: hold tubes near the top and point them away from faces.', '鎂帶可燃，而且鎂試管會變燙：拿試管時要握在靠近管口處，管口不可對著任何人的臉。'),
    tr('Tie back long hair before lighting a splint.', '點燃木條前，先把長髮綁好。'),
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '2 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'mg', name: tr('Magnesium ribbon', '鎂帶'), formula: 'Mg', color: C.magnesium, form: 'solid', hazards: ['flammable'] },
    { id: 'zn', name: tr('Zinc granules', '鋅粒'), formula: 'Zn', color: C.zinc, form: 'solid' },
    { id: 'fe', name: tr('Iron filings', '鐵粉'), formula: 'Fe', color: C.iron, form: 'powder' },
    { id: 'cu', name: tr('Copper turnings', '銅屑'), formula: 'Cu', color: C.copper, form: 'solid' },
  ],
  tools: ['splint-lit', 'splint-glow'],
  scene: [
    { id: 'rack', kind: 'rack', x: 500, props: { slots: 4 } },
    { id: 'tMg', kind: 'testTube', on: 'rack', label: tr('magnesium tube', '鎂試管'), state: { label: tr('Magnesium', '鎂') } },
    { id: 'tZn', kind: 'testTube', on: 'rack', label: tr('zinc tube', '鋅試管'), state: { label: tr('Zinc', '鋅') } },
    { id: 'tFe', kind: 'testTube', on: 'rack', label: tr('iron tube', '鐵試管'), state: { label: tr('Iron', '鐵') } },
    { id: 'tCu', kind: 'testTube', on: 'rack', label: tr('copper tube', '銅試管'), state: { label: tr('Copper', '銅') } },
  ],
  micro: {
    caption: tr('Dilute hydrochloric acid is fully ionised: `H^+` ions and `Cl^-` ions move freely in the water.', '稀鹽酸完全解離：`H^+` 與 `Cl^-` 在水中自由移動。'),
    species: SPECIES,
    init: {},
  },
  steps: [
    acid('tMg', tr('magnesium', '鎂'), true),
    acid('tZn', tr('zinc', '鋅'), false),
    acid('tFe', tr('iron', '鐵'), false),
    acid('tCu', tr('copper', '銅'), false),
    {
      title: tr('Predict the most vigorous reaction', '預測哪一個反應最劇烈'),
      action: {
        type: 'choose',
        prompt: tr('You are about to add a small piece of each metal to its tube. Which metal do you expect to react fastest?', '接下來要在每支試管中各加入一小塊對應的金屬。你認為哪一種金屬反應最快？'),
        options: [tr('Copper', '銅'), tr('Iron', '鐵'), tr('Magnesium', '鎂'), tr('Zinc', '鋅')],
        answer: 2,
        feedback: [
          tr('Copper is used for water pipes and coins because it is so unreactive.', '銅的活性很小，所以才會用來做水管和硬幣。'),
          tr('Iron does react with acids, but only slowly.', '鐵確實會與酸反應，但反應很慢。'),
          null,
          tr('Zinc reacts steadily, but one of the others is faster.', '鋅會穩定地反應，但還有一種金屬更快。'),
        ],
      },
      explain: tr('Magnesium loses its two outer electrons most easily of the four, so it should react fastest.', '四種金屬中，鎂最容易失去最外層的兩個電子，所以應該反應最快。'),
    },
    {
      title: tr('Drop a few copper turnings into the copper tube', '在銅試管中放入少許銅屑'),
      detail: tr('Use a similar amount of each metal. Watch the surface of the metal closely for bubbles.', '每種金屬的用量要差不多。仔細觀察金屬表面有沒有氣泡。'),
      action: { type: 'add', reagent: 'cu', to: 'tCu', amount: tr('a few turnings', '少許') },
      effects: [{ on: 'tCu', set: { solid: 0.4, solidKind: 'chunks', solidColor: C.copper }, over: 0.6 }],
      observe: tr('Nothing happens. The copper stays shiny pink-brown and no bubbles form.', '沒有任何變化。銅仍然是有光澤的紅棕色，沒有氣泡產生。'),
      explain: tr('Copper is below hydrogen in the reactivity series: it cannot give electrons to `H^+` ions.', '在金屬活性順序中，銅排在氫的後面：它無法把電子給 `H^+`。'),
      micro: metalView('Cu', 'Cu^2+', C.copper, 0, tr('Copper: `H^+` ions collide with the copper atoms and simply bounce off. No electrons are transferred.', '銅：`H^+` 撞上銅原子後只是彈開，沒有電子轉移。')),
    },
    {
      title: tr('Add a spatula of iron filings to the iron tube', '在鐵試管中加入一刮勺鐵粉'),
      action: { type: 'add', reagent: 'fe', to: 'tFe', amount: tr('1 spatula', '1 刮勺') },
      effects: [
        { on: 'tFe', set: { solid: 0.35, solidKind: 'powder', solidColor: C.iron }, over: 0.6 },
        { on: 'tFe', set: { bubbles: 0.14 }, over: 1.5, delay: 0.8 },
      ],
      observe: tr('A slow stream of tiny bubbles rises from the iron.', '鐵粉表面緩慢冒出細小的氣泡。'),
      equation: 'Fe(s) + 2HCl(aq) -> FeCl2(aq) + H2(g)',
      explain: tr('Iron reacts, but slowly. The salt formed is iron(II) chloride.', '鐵會反應，但很慢。產生的鹽是氯化亞鐵。'),
      micro: metalView('Fe', 'Fe^2+', C.iron, 0.12, tr('Iron: only a few collisions are successful, so hydrogen forms slowly.', '鐵：只有少數碰撞能發生反應，所以氫氣產生得很慢。')),
    },
    {
      title: tr('Add two zinc granules to the zinc tube', '在鋅試管中加入兩粒鋅粒'),
      action: { type: 'add', reagent: 'zn', to: 'tZn', amount: tr('2 granules', '2 粒') },
      effects: [
        { on: 'tZn', set: { solid: 0.4, solidKind: 'granules', solidColor: C.zinc }, over: 0.6 },
        { on: 'tZn', set: { bubbles: 0.45 }, over: 1.2, delay: 0.6 },
      ],
      observe: tr('A steady stream of bubbles comes off the zinc.', '鋅粒表面穩定地冒出氣泡。'),
      equation: 'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
      explain: tr('Zinc is more reactive than iron: it gives up electrons to `H^+` ions more readily.', '鋅的活性比鐵大：它更容易把電子給 `H^+`。'),
      micro: metalView('Zn', 'Zn^2+', C.zinc, 0.4, tr('Zinc: a zinc atom gives two electrons to two `H^+` ions. It becomes `Zn^2+` and the hydrogen atoms pair up as `H2`.', '鋅：一個鋅原子把兩個電子給兩個 `H^+`，自己變成 `Zn^2+`，氫原子則兩兩結合成 `H2`。')),
    },
    {
      title: tr('Add a 2 cm strip of magnesium ribbon to the magnesium tube', '在鎂試管中加入一段 2 cm 長的鎂帶'),
      detail: tr('Clean ribbon is silvery. A dull grey coating of oxide can be rubbed off with emery paper first.', '乾淨的鎂帶呈銀白色。如果表面有一層暗灰色的氧化物，可以先用砂紙磨掉。'),
      action: { type: 'add', reagent: 'mg', to: 'tMg', amount: '2 cm' },
      effects: [
        { on: 'tMg', set: { solid: 0.45, solidKind: 'ribbon', solidColor: C.magnesium }, over: 0.5 },
        { on: 'tMg', set: { bubbles: 1, foam: 0.25, foamColor: '#f4f8fb' }, over: 0.8, delay: 0.4 },
      ],
      observe: tr('Vigorous fizzing straight away. The ribbon is pushed around by the bubbles and the tube gets warm.', '立刻劇烈冒泡。鎂帶被氣泡推得四處移動，試管也變熱了。'),
      equation: 'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
      explain: tr('Magnesium is the most reactive of the four. The reaction is exothermic, which is why the tube warms up.', '四種金屬中鎂的活性最大。這個反應會放熱，所以試管變熱。'),
      micro: metalView('Mg', 'Mg^2+', C.magnesium, 1, tr('Magnesium: almost every collision works. `Mg` atoms become `Mg^2+` ions and `H2` molecules bubble away. `Cl^-` ions are spectators.', '鎂：幾乎每次碰撞都能反應。`Mg` 原子變成 `Mg^2+`，`H2` 分子形成氣泡逸出。`Cl^-` 是旁觀離子。')),
    },
    {
      title: tr('Hold a burning splint at the mouth of the magnesium tube', '把點燃的木條移到鎂試管的管口'),
      detail: tr('The gas is less dense than air, so it collects at the top of the tube. Bring the flame to the mouth; do not push the splint into the liquid.', '這種氣體的密度比空氣小，所以會聚集在試管上方。把火焰移到管口即可，不要把木條伸進液體裡。'),
      hints: [tr('Which splint tests for the gas made when a metal reacts with an acid?', '金屬與酸反應產生的氣體，要用哪一種木條檢驗？'), tr('A flammable gas needs a flame to show itself.', '可燃性氣體要遇到火焰才會現形。')],
      action: { type: 'use', tool: 'splint-lit', on: 'tMg' },
      effects: [
        { on: 'tMg', set: { fire: 0.3, fireColor: '#ffd9a0' }, over: 0.12 },
        { flash: '#fff3d6' },
        { sfx: 'pop' },
        { shake: 0.4 },
        { on: 'tMg', set: { fire: 0 }, over: 0.5, delay: 0.25 },
      ],
      observe: tr('The gas burns with a **squeaky pop**.', '氣體燃燒，發出尖銳的**爆鳴聲**。'),
      equation: '2H2(g) + O2(g) -> 2H2O(g)',
      explain: tr('The pop is a small explosion of hydrogen mixed with air. This is the standard test for hydrogen.', '爆鳴聲來自氫氣與空氣混合後的小型爆炸。這是檢驗氫氣的標準方法。'),
    },
    {
      title: tr('Name the gas', '判斷是什麼氣體'),
      action: {
        type: 'choose',
        prompt: tr('A burning splint gave a squeaky pop. Which gas is given off when these metals react with the acid?', '點燃的木條發出尖銳的爆鳴聲。這些金屬與酸反應時，產生的是哪一種氣體？'),
        options: [tr('Oxygen', '氧氣'), tr('Hydrogen', '氫氣'), tr('Carbon dioxide', '二氧化碳'), tr('Chlorine', '氯氣')],
        answer: 1,
        feedback: [
          tr('Oxygen relights a glowing splint. It does not pop.', '氧氣會使餘燼木條復燃，不會發出爆鳴聲。'),
          null,
          tr('Carbon dioxide puts a burning splint out.', '二氧化碳會使點燃的木條熄滅。'),
          tr('Chlorine is a green gas that bleaches damp litmus paper. The chloride ions stay in solution here.', '氯氣是黃綠色的氣體，會使潤濕的石蕊試紙褪色。這裡的氯離子仍留在溶液中。'),
        ],
      },
      explain: tr('Metal + acid → salt + hydrogen. The chloride ions stay dissolved as the salt.', '金屬 + 酸 → 鹽 + 氫氣。氯離子仍溶在水中，成為鹽的一部分。'),
    },
    {
      title: tr('Leave the rack for three minutes and compare the tubes', '將試管架靜置三分鐘，再比較各支試管'),
      detail: tr('Compare the **rate of bubbling** and how much of each metal is left.', '比較**冒泡的快慢**，以及各種金屬還剩下多少。'),
      action: { type: 'wait', label: tr('Wait 3 minutes', '等待 3 分鐘') },
      effects: [
        { on: 'tMg', set: { solid: 0, bubbles: 0, foam: 0 }, over: 1.8 },
        { on: 'tZn', set: { solid: 0.3, bubbles: 0.4 }, over: 2 },
        { on: 'tFe', set: { color: PALE_GREEN, solid: 0.32 }, over: 2.5 },
      ],
      observe: tr('Magnesium: all gone, fizzing has stopped. Zinc: still bubbling steadily. Iron: slow bubbles, and the solution is turning very pale green. Copper: no change.', '鎂：完全消失，不再冒泡。鋅：仍穩定地冒泡。鐵：緩慢冒泡，溶液漸漸變成很淡的綠色。銅：沒有變化。'),
      explain: tr('The pale green colour is iron(II) ions, `Fe^2+(aq)`. Magnesium chloride and zinc chloride solutions are colourless.', '淡綠色來自亞鐵離子 `Fe^2+(aq)`。氯化鎂和氯化鋅的溶液都是無色的。'),
      record: [
        { label: tr('Magnesium', '鎂'), value: tr('vigorous fizzing, metal used up', '劇烈冒泡，金屬完全反應') },
        { label: tr('Zinc', '鋅'), value: tr('steady bubbling', '穩定冒泡') },
        { label: tr('Iron', '鐵'), value: tr('slow bubbling, pale green solution', '緩慢冒泡，溶液呈淡綠色') },
        { label: tr('Copper', '銅'), value: tr('no reaction', '不反應') },
      ],
    },
    {
      title: tr('Put the metals in order', '排出金屬的活性順序'),
      action: {
        type: 'choose',
        prompt: tr('Use your observations. Which list runs from the most reactive metal to the least reactive?', '根據你的觀察，下列哪一組是由活性最大排到活性最小？'),
        options: [
          tr('Zinc, magnesium, iron, copper', '鋅、鎂、鐵、銅'),
          tr('Copper, iron, zinc, magnesium', '銅、鐵、鋅、鎂'),
          tr('Magnesium, iron, zinc, copper', '鎂、鐵、鋅、銅'),
          tr('Magnesium, zinc, iron, copper', '鎂、鋅、鐵、銅'),
        ],
        answer: 3,
        feedback: [
          tr('Compare the first two again: which tube fizzed more violently and finished first?', '再比較一下前兩種：哪一支試管冒泡比較劇烈，而且先反應完？'),
          tr('That is the right order backwards: this list starts with the metal that did nothing.', '順序正好相反：這一組是從完全沒有反應的金屬開始排的。'),
          tr('Zinc bubbled steadily but iron only slowly, so zinc is the more reactive of those two.', '鋅穩定地冒泡，鐵卻很緩慢，所以這兩種金屬中鋅的活性較大。'),
          null,
        ],
      },
      explain: tr('Faster bubbling means the metal loses electrons more easily: Mg > Zn > Fe > (H) > Cu.', '冒泡越快，表示金屬越容易失去電子：Mg > Zn > Fe > (H) > Cu。'),
    },
    {
      title: tr('Write the equation', '寫出反應式'),
      action: {
        type: 'choose',
        prompt: tr('Word equation: magnesium + hydrochloric acid → magnesium chloride + hydrogen. Which symbol equation is correct and balanced?', '文字反應式：鎂 + 鹽酸 → 氯化鎂 + 氫氣。下列哪一個化學反應式正確而且已經平衡？'),
        options: [
          '`Mg + HCl -> MgCl + H`',
          '`Mg + 2HCl -> MgCl2 + 2H2`',
          '`Mg + 2HCl -> MgCl2 + H2`',
          '`2Mg + 2HCl -> 2MgCl + H2`',
        ],
        answer: 2,
        feedback: [
          tr('Magnesium forms `Mg^2+`, so the chloride is `MgCl2`, and hydrogen gas is made of `H2` molecules.', '鎂形成 `Mg^2+`，所以氯化物是 `MgCl2`；氫氣則是由 `H2` 分子組成。'),
          tr('Count the hydrogen atoms: 2 on the left, 4 on the right.', '數一數氫原子：左邊有 2 個，右邊有 4 個。'),
          null,
          tr('Magnesium is in group 2: its ion is `Mg^2+`, so the formula is `MgCl2`.', '鎂是第 2 族元素：它的離子是 `Mg^2+`，所以化學式是 `MgCl2`。'),
        ],
      },
      explain: tr('One `Mg` atom needs two `H^+` ions to take its two electrons, so the ratio is 1 Mg : 2 HCl : 1 `H2`. Zinc and iron follow the same pattern.', '一個 `Mg` 原子需要兩個 `H^+` 來接受它的兩個電子，所以比例是 1 Mg : 2 HCl : 1 `H2`。鋅和鐵也是同樣的情形。'),
    },
  ],
  wrong: [
    { if: 'use:splint-glow>*', say: tr('A glowing splint tests for oxygen. Which gas do you expect from a metal and an acid?', '餘燼木條是用來檢驗氧氣的。金屬與酸反應，你預期會產生什麼氣體？') },
    { if: 'use:splint-lit>tCu', say: tr('No gas is coming off the copper. Test the tube that fizzes fastest.', '銅沒有產生氣體。請檢驗冒泡最快的那支試管。') },
    { if: 'use:splint-lit>tFe', say: tr('The iron tube makes gas too slowly to collect enough for a test. Test the tube that fizzes fastest.', '鐵試管產生氣體的速度太慢，收集不到足夠檢驗的量。請檢驗冒泡最快的那支試管。') },
    { if: 'use:splint-lit>tZn', say: tr('This would work in time, but the magnesium tube fills with gas much sooner. Test that one.', '等久一點也可以，但鎂試管更快就充滿氣體。請檢驗那一支。') },
    { if: 'add:hcl>*', say: tr('Work along the rack in order and give each tube one 5 mL portion of acid. A tube with more acid than the others would make the test unfair.', '請沿著試管架依序操作，每支試管各加一份 5 mL 的酸。如果某支試管的酸比別支多，比較就不公平了。') },
    { if: 'add:mg>*', say: tr('Each metal goes into the tube labelled with its name, when the procedure asks for it.', '每種金屬都要放進標有它名稱的試管，而且要等步驟指示時再加。') },
    { if: 'add:zn>*', say: tr('Each metal goes into the tube labelled with its name, when the procedure asks for it.', '每種金屬都要放進標有它名稱的試管，而且要等步驟指示時再加。') },
    { if: 'add:fe>*', say: tr('Each metal goes into the tube labelled with its name, when the procedure asks for it.', '每種金屬都要放進標有它名稱的試管，而且要等步驟指示時再加。') },
    { if: 'add:cu>*', say: tr('Each metal goes into the tube labelled with its name, when the procedure asks for it.', '每種金屬都要放進標有它名稱的試管，而且要等步驟指示時再加。') },
  ],
  summary: [
    tr('Metal + acid → salt + hydrogen. A burning splint and a **squeaky pop** identify hydrogen.', '金屬 + 酸 → 鹽 + 氫氣。用點燃的木條檢驗，發出尖銳的**爆鳴聲**就是氫氣。'),
    tr('The rate of bubbling gives the order of reactivity: magnesium > zinc > iron > copper.', '由冒泡的快慢可以排出活性順序：鎂 > 鋅 > 鐵 > 銅。'),
    tr('Copper is below hydrogen in the reactivity series and does not react with dilute acids.', '在金屬活性順序中，銅排在氫的後面，不與稀酸反應。'),
    tr('The metal atoms are oxidised (lose electrons); `H^+` ions are reduced to `H2`.', '金屬原子被氧化（失去電子）；`H^+` 被還原成 `H2`。'),
    tr('Keep the acid volume, acid concentration and amount of metal the same so the comparison is fair.', '酸的體積、酸的濃度和金屬的用量都要保持相同，比較才公平。'),
  ],
  cover: 8,
});
