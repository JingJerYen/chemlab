// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const PINK = 'rgba(238,120,184,0.34)';
const DEEP_PINK = 'rgba(232,84,164,0.46)';

const ONE_PER_TROUGH = tr('Each metal has its own trough, and they are added one at a time in the order lithium, sodium, potassium. Never add a second piece while one is still reacting.', '每種金屬各用一個水槽，而且要依照鋰、鈉、鉀的順序一次只加一種。前一塊還在反應時，絕對不可以再加第二塊。');

/**
 * Particle view of one metal meeting water.
 * @param {string} sym
 * @param {string} ion
 * @param {string} color
 * @param {number} p chance that a collision reacts
 * @param {string} caption
 * @returns {import('../../src/types').MicroDef}
 */
function metalView(sym, ion, color, p, caption) {
  return {
    caption,
    species: {
      w: { label: 'H2O', color: '#dfefff', r: 8 },
      m: { label: sym, color, r: 13 },
      mi: { label: ion, color: '#c9a6ff', r: 10 },
      oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
    },
    init: { w: 22 },
    lattice: [{ species: 'm', rows: 2, cols: 6 }],
    rules: [{ a: 'm', b: 'w', out: ['mi', 'oh'], p }],
  };
}

export default defineExperiment({
  id: 'alkali-metals-and-water',
  title: tr('Alkali metals and water', '鹼金屬與水的反應'),
  subtitle: tr('Watch lithium fizz, sodium skate and potassium catch fire, and explain the trend down Group 1.', '觀察鋰冒泡、鈉在水面遊走、鉀起火燃燒，並解釋第 1 族由上而下的變化趨勢。'),
  level: 'hs',
  field: 'inorganic',
  topics: ['metals', 'redox'],
  minutes: 25,
  difficulty: 1,
  symbol: 'Na',
  objective: tr(
    'Compare the reactions of lithium, sodium and potassium with cold water, identify the products, and explain why reactivity increases down Group 1.',
    '比較鋰、鈉、鉀與冷水的反應，辨認生成物，並解釋第 1 族元素的活性為什麼由上而下增加。',
  ),
  theory: [
    tr(
      'The **alkali metals** of Group 1 each have one electron in their outer shell. They react with water by giving that electron away, forming a metal hydroxide and hydrogen: metal + water → metal hydroxide + hydrogen.',
      '第 1 族的**鹼金屬**，最外層都只有一個電子。它們與水反應時會失去這個電子，生成金屬氫氧化物和氫氣：金屬 + 水 → 金屬氫氧化物 + 氫氣。',
    ),
    tr(
      'The hydroxide dissolves and makes the water **alkaline**, which is where the group gets its name. An indicator such as phenolphthalein shows this by turning pink.',
      '氫氧化物溶於水，使水呈**鹼性**，這一族的名稱就是這樣來的。加入酚酞之類的指示劑，溶液會變成粉紅色。',
    ),
    tr(
      'Going down the group the atoms get bigger. The outer electron is further from the nucleus and shielded by more inner shells, so it is **lost more easily** and the reaction becomes more violent: lithium < sodium < potassium.',
      '由上而下，原子越來越大。最外層電子離原子核更遠，又被更多內層電子遮蔽，所以**更容易失去**，反應也就更劇烈：鋰 < 鈉 < 鉀。',
    ),
    tr(
      'The reactions give out heat. Sodium melts at 98 °C and potassium at 63 °C, so both melt into a silvery ball; with potassium the heat is enough to set the hydrogen alight at once.',
      '這些反應都會放熱。鈉的熔點是 98 °C，鉀是 63 °C，所以兩者都會熔成銀色的小球；鉀放出的熱甚至足以立刻點燃氫氣。',
    ),
  ],
  equations: [
    '2Li(s) + 2H2O(l) -> 2LiOH(aq) + H2(g)',
    '2Na(s) + 2H2O(l) -> 2NaOH(aq) + H2(g)',
    '2K(s) + 2H2O(l) -> 2KOH(aq) + H2(g)',
  ],
  safety: [
    tr('This is a **teacher demonstration** behind a safety screen. Everyone wears eye protection and stands at least 2 m back.', '這是在安全擋板後進行的**教師示範實驗**。所有人都要戴護目鏡，並且站在至少 2 m 以外。'),
    tr('Use a piece no bigger than a grain of rice (about 3 mm). A larger piece of sodium or potassium can explode and throw out molten metal and hot alkali.', '金屬塊不可以比一粒米大（約 3 mm）。較大的鈉塊或鉀塊可能爆炸，噴出熔融的金屬和高溫的鹼液。'),
    tr('The metals are stored under oil and handled with forceps, never with fingers: they react with the moisture on skin.', '這些金屬保存在油裡，要用鑷子夾取，絕對不可以用手拿：它們會與皮膚上的水分反應。'),
    tr('Never cover the trough or trap the metal: trapped hydrogen is what turns a fizz into an explosion.', '絕對不可以蓋住水槽或把金屬困住：氫氣一旦累積，冒泡就會變成爆炸。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'water', name: tr('Water', '水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['health'] },
    { id: 'li', name: tr('Lithium', '鋰'), formula: 'Li', color: '#b9bec6', form: 'solid', hazards: ['flammable', 'corrosive'] },
    { id: 'na', name: tr('Sodium', '鈉'), formula: 'Na', color: '#d6dae0', form: 'solid', hazards: ['flammable', 'corrosive'] },
    { id: 'k', name: tr('Potassium', '鉀'), formula: 'K', color: '#c8ccd6', form: 'solid', hazards: ['flammable', 'corrosive'] },
  ],
  scene: [
    { id: 'tLi', kind: 'trough', x: 200, scale: 0.8, label: tr('lithium trough', '鋰水槽'), state: { level: 0 } },
    { id: 'tNa', kind: 'trough', x: 500, scale: 0.8, label: tr('sodium trough', '鈉水槽'), state: { level: 0.6 } },
    { id: 'tK', kind: 'trough', x: 800, scale: 0.8, label: tr('potassium trough', '鉀水槽'), state: { level: 0.6 } },
  ],
  micro: {
    caption: tr('Water molecules, before any metal is added.', '加入金屬之前的水分子。'),
    species: { w: { label: 'H2O', color: '#dfefff', r: 8 } },
    init: { w: 22 },
    rules: [],
  },
  steps: [
    {
      title: tr('Half-fill the lithium trough with cold water', '在鋰水槽中裝入半槽冷水'),
      detail: tr('The other two troughs have already been prepared the same way: half full of cold water with a few drops of indicator.', '另外兩個水槽已經用同樣的方式準備好：半槽冷水，加了幾滴指示劑。'),
      action: { type: 'add', reagent: 'water', to: 'tLi', amount: tr('about 150 mL', '約 150 mL') },
      effects: [{ on: 'tLi', set: { level: 0.6, color: C.water }, over: 1.2 }],
      observe: tr('The trough is half full of water.', '水槽裝了半槽水。'),
      explain: tr('A large volume of water absorbs the heat and keeps the hot alkali dilute.', '大量的水可以吸收熱量，也讓生成的熱鹼液保持稀薄。'),
    },
    {
      title: tr('Add 3 drops of phenolphthalein', '加入 3 滴酚酞'),
      action: { type: 'add', reagent: 'phph', to: 'tLi', amount: tr('3 drops', '3 滴') },
      effects: [{ on: 'tLi', set: { stir: 0.5 }, over: 0.3 }, { on: 'tLi', set: { stir: 0 }, over: 0.8, delay: 0.5 }],
      observe: tr('The water stays colourless.', '水仍然無色。'),
      explain: tr('Phenolphthalein is colourless in neutral water. It will show when an alkali has formed.', '酚酞在中性的水中無色。一旦生成鹼，它就會顯色。'),
    },
    {
      title: tr('Drop a rice-grain piece of lithium onto the water', '把米粒大小的鋰塊放到水面上'),
      detail: tr('Lift the piece out of its oil with forceps, blot it on filter paper, and let it fall onto the water from just above the surface.', '用鑷子把金屬塊從油裡夾出來，用濾紙吸乾，然後在水面正上方放開，讓它落到水面上。'),
      hints: [tr('Start with the metal at the top of Group 1.', '從第 1 族最上面的金屬開始。')],
      action: { type: 'add', reagent: 'li', to: 'tLi', amount: tr('1 small piece', '1 小塊') },
      effects: [
        { sfx: 'plop' },
        { on: 'tLi', set: { floater: 0.55, floaterColor: '#b9bec6', dart: 0.1, bubbles: 0.4 }, over: 0.3 },
        { on: 'tLi', set: { color: PINK }, over: 4.5, delay: 0.6 },
        { on: 'tLi', set: { floater: 0, bubbles: 0 }, over: 1.2, delay: 5.2 },
      ],
      settle: 6.6,
      observe: tr('The lithium **floats** and fizzes steadily, moving slowly, until it has disappeared. Pink trails spread out behind it.', '鋰**浮在水面**，穩定地冒泡並緩慢移動，直到完全消失。它經過的地方留下粉紅色的痕跡。'),
      equation: '2Li(s) + 2H2O(l) -> 2LiOH(aq) + H2(g)',
      explain: tr('Lithium is less dense than water. It keeps its shape: the reaction does not release heat fast enough to melt it (lithium melts at 181 °C).', '鋰的密度比水小。它會保持原來的形狀：反應放熱的速度不足以讓它熔化（鋰的熔點是 181 °C）。'),
      micro: metalView('Li', 'Li^+', '#b9bec6', 0.25, tr('Each `Li` atom gives its outer electron to a water molecule and becomes `Li^+`, leaving `OH^-` behind. The hydrogen atoms that are freed pair up and leave as `H2` gas.', '每個 `Li` 原子把最外層的電子交給水分子，變成 `Li^+`，並留下 `OH^-`。被釋放出來的氫原子兩兩結合，形成 `H2` 氣體離開。')),
    },
    {
      title: tr('Explain the pink colour', '解釋為什麼出現粉紅色'),
      action: {
        type: 'choose',
        prompt: tr('Why does the water turn pink where the lithium has been?', '鋰經過的地方，水為什麼會變成粉紅色？'),
        options: [
          tr('Lithium hydroxide has formed, making the water alkaline', '生成了氫氧化鋰，使水呈鹼性'),
          tr('Lithium metal is pink when it dissolves', '鋰金屬溶解後呈粉紅色'),
          tr('The hydrogen gas reacts with the indicator', '氫氣與指示劑發生反應'),
          tr('The water has become acidic', '水變成了酸性'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Lithium ions are colourless in solution. Think about what else is made.', '鋰離子在溶液中是無色的。想想還生成了什麼。'),
          tr('Hydrogen is neutral and almost insoluble: it simply bubbles away.', '氫氣是中性的，而且幾乎不溶於水，只會冒泡離開。'),
          tr('Phenolphthalein is colourless in acid. Pink means the opposite.', '酚酞在酸性溶液中無色。粉紅色代表的正好相反。'),
        ],
      },
      explain: tr('The product `LiOH` releases `OH^-` ions. Phenolphthalein is pink above about pH 8.3, so it shows the alkali forming.', '生成物 `LiOH` 會釋出 `OH^-`。酚酞在 pH 高於約 8.3 時呈粉紅色，所以能顯示出鹼的生成。'),
    },
    {
      title: tr('Drop a rice-grain piece of sodium onto its trough', '把米粒大小的鈉塊放到鈉水槽的水面上'),
      detail: tr('Stand back behind the screen as soon as the piece is in.', '金屬塊一放進去，就要立刻退到安全擋板後面。'),
      hints: [tr('The next metal down Group 1.', '第 1 族往下的第二種金屬。')],
      action: { type: 'add', reagent: 'na', to: 'tNa', amount: tr('1 small piece', '1 小塊') },
      effects: [
        { sfx: 'plop' },
        { sfx: 'hiss', delay: 0.3 },
        { on: 'tNa', set: { floater: 0.6, floaterColor: '#e6e9ee', dart: 0.62, bubbles: 0.7 }, over: 0.35 },
        { on: 'tNa', set: { color: PINK }, over: 3, delay: 0.4 },
        { on: 'tNa', set: { fire: 0.22, fireColor: '#ffb347' }, over: 0.2, delay: 2.6 },
        { sfx: 'pop', delay: 3.9 },
        { on: 'tNa', set: { fire: 0, floater: 0, bubbles: 0 }, over: 0.3, delay: 3.9 },
        { on: 'tNa', set: { color: DEEP_PINK }, over: 1, delay: 3.9 },
      ],
      settle: 5.4,
      observe: tr('The sodium melts into a **silvery ball** that darts across the surface with a hiss. Near the end it catches with a yellow-orange flame and goes with a small pop.', '鈉熔成一顆**銀色的小球**，嘶嘶作響地在水面上四處亂竄。快反應完時，它冒出橘黃色的火焰，最後「啵」的一聲消失。'),
      equation: '2Na(s) + 2H2O(l) -> 2NaOH(aq) + H2(g)',
      explain: tr('The ball rides on a cushion of hydrogen, which pushes it around. The yellow-orange colour of the flame comes from sodium itself.', '小球被底下的氫氣墊著，並被推得到處移動。火焰的橘黃色來自鈉本身。'),
      micro: metalView('Na', 'Na^+', '#d6dae0', 0.5, tr('Sodium atoms lose their outer electron more easily than lithium atoms, so more collisions with water react.', '鈉原子比鋰原子更容易失去最外層電子，所以與水碰撞時，有更多次會發生反應。')),
    },
    {
      title: tr('Explain why sodium becomes a ball', '解釋鈉為什麼變成小球'),
      action: {
        type: 'choose',
        prompt: tr('Lithium kept its shape, but sodium turned into a shiny ball. Why?', '鋰保持原來的形狀，鈉卻變成亮晶晶的小球。為什麼？'),
        options: [
          tr('The reaction is exothermic and sodium melts at only 98 °C', '反應放熱，而鈉的熔點只有 98 °C'),
          tr('Sodium dissolves in water and then solidifies again', '鈉先溶於水，然後再凝固'),
          tr('The hydrogen gas squeezes it into a sphere', '氫氣把它擠壓成球形'),
          tr('Sodium is denser than water', '鈉的密度比水大'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The metal does not dissolve as a metal: it reacts. Think about the heat given out.', '金屬不是以金屬的形式溶解，而是發生反應。想想放出的熱。'),
          tr('Gas does not shape a solid. A liquid pulls itself into a sphere.', '氣體不會改變固體的形狀。液體才會自己收縮成球形。'),
          tr('Sodium floats, so it is less dense than water. That does not explain the ball.', '鈉浮在水面上，所以密度比水小。但這不能解釋為什麼變成小球。'),
        ],
      },
      explain: tr('The heat released melts the sodium, and surface tension pulls the liquid metal into a sphere.', '反應放出的熱使鈉熔化，表面張力再把液態金屬拉成球形。'),
    },
    {
      title: tr('Drop a rice-grain piece of potassium onto its trough', '把米粒大小的鉀塊放到鉀水槽的水面上'),
      detail: tr('This is the most violent of the three. Be behind the screen before it touches the water.', '這是三者之中最劇烈的。在它碰到水之前，就要先退到安全擋板後面。'),
      hints: [tr('The third metal down Group 1.', '第 1 族往下的第三種金屬。')],
      action: { type: 'add', reagent: 'k', to: 'tK', amount: tr('1 small piece', '1 小塊') },
      effects: [
        { sfx: 'plop' },
        { sfx: 'ignite', delay: 0.15 },
        { on: 'tK', set: { floater: 0.55, floaterColor: '#dfe2ea', dart: 1, bubbles: 0.95, fire: 0.5, fireColor: '#c9a0ff' }, over: 0.25 },
        { on: 'tK', set: { color: PINK }, over: 2, delay: 0.3 },
        { sfx: 'crackle', delay: 0.5 },
        { on: 'tK', set: { sparks: 0.5 }, over: 0.2, delay: 0.5 },
        { sfx: 'crackle', delay: 1.5 },
        { on: 'tK', set: { fire: 0.8, sparks: 1 }, over: 0.15, delay: 2.5 },
        { flash: '#f1e2ff', delay: 2.65 },
        { shake: 1, delay: 2.65 },
        { sfx: 'bang', delay: 2.65 },
        { on: 'tK', set: { vapor: 0.7, fire: 0, floater: 0, bubbles: 0, color: DEEP_PINK }, over: 0.25, delay: 2.7 },
        { on: 'tK', set: { sparks: 0 }, over: 0.3, delay: 3 },
        { on: 'tK', set: { vapor: 0 }, over: 1.6, delay: 3.4 },
      ],
      settle: 5.2,
      observe: tr('The potassium bursts into a **lilac flame** the moment it touches the water, crackles as it races about, and finishes with a sharp **bang** that spits sparks.', '鉀一碰到水就冒出**淡紫色的火焰**，一邊劈啪作響一邊在水面亂竄，最後「砰」的一聲**爆開**，噴出火花。'),
      equation: '2K(s) + 2H2O(l) -> 2KOH(aq) + H2(g)',
      explain: tr('Enough heat is released to ignite the hydrogen immediately. The lilac colour is the flame colour of potassium. The bang is the last of the molten metal reacting all at once.', '反應放出的熱足以立刻點燃氫氣。淡紫色是鉀的焰色。最後的爆裂聲，是剩下的熔融金屬在瞬間反應完畢。'),
      micro: metalView('K', 'K^+', '#c8ccd6', 0.85, tr('Potassium atoms lose their outer electron most easily of the three: almost every collision with water reacts.', '三者之中，鉀原子最容易失去最外層電子：與水的碰撞幾乎每一次都會反應。')),
    },
    {
      title: tr('Explain the trend down the group', '解釋這一族由上而下的趨勢'),
      action: {
        type: 'choose',
        prompt: tr('Why does reactivity increase from lithium to potassium?', '從鋰到鉀，活性為什麼越來越大？'),
        options: [
          tr('The outer electron is further from the nucleus and more shielded, so it is lost more easily', '最外層電子離原子核更遠，受到的遮蔽更多，所以更容易失去'),
          tr('The atoms have more outer electrons to lose', '原子有更多的最外層電子可以失去'),
          tr('The nucleus has more protons, so it holds the outer electron more tightly', '原子核的質子更多，所以把最外層電子抓得更緊'),
          tr('The metals get denser down the group', '由上而下，金屬的密度越來越大'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Every Group 1 atom has exactly one outer electron.', '第 1 族的每一種原子，最外層都正好只有一個電子。'),
          tr('The extra protons are cancelled out by the extra inner shells. Holding the electron more tightly would make the metal less reactive.', '多出來的質子被多出來的內層電子抵消了。把電子抓得更緊，只會讓金屬更不活潑。'),
          tr('Density does not decide how easily an atom loses an electron.', '密度並不決定原子有多容易失去電子。'),
        ],
      },
      explain: tr('Each step down the group adds an electron shell. The single outer electron feels a weaker pull from the nucleus, so less energy is needed to remove it.', '每往下一個週期，就多一層電子殼層。唯一的最外層電子受到原子核的吸引力變弱，所以移走它需要的能量更少。'),
    },
    {
      title: tr('Calculate the volume of hydrogen', '計算產生的氫氣體積'),
      action: {
        type: 'input',
        prompt: tr(
          'A 0.115 g piece of sodium reacts completely with water. What volume of hydrogen forms at room conditions? (Na = 23.0; one mole of gas occupies 24 000 cm³.)',
          '一塊 0.115 g 的鈉與水完全反應。在室溫常壓下，會產生多少體積的氫氣？（Na = 23.0；一莫耳氣體的體積是 24 000 cm³。）',
        ),
        unit: 'cm³',
        answer: 60,
        tolerance: 0.03,
        solution: tr(
          'Moles of Na = 0.115 ÷ 23.0 = 0.00500 mol. The equation gives 2 Na : 1 `H2`, so moles of `H2` = 0.00250 mol. Volume = 0.00250 × 24 000 = **60 cm³**.',
          'Na 的莫耳數 = 0.115 ÷ 23.0 = 0.00500 mol。由方程式可知 2 Na : 1 `H2`，所以 `H2` 的莫耳數 = 0.00250 mol。體積 = 0.00250 × 24 000 = **60 cm³**。',
        ),
      },
      explain: tr('Even a rice-grain piece makes a test-tube full of hydrogen in a second or two. That is why larger pieces are dangerous.', '即使只有米粒大小，也能在一兩秒內產生一整支試管的氫氣。這就是金屬塊太大會有危險的原因。'),
    },
    {
      title: tr('Predict what rubidium would do', '預測銣會發生什麼事'),
      action: {
        type: 'choose',
        prompt: tr('Rubidium is below potassium in Group 1. What would you expect if a piece were dropped into water?', '銣在第 1 族中位於鉀的下方。如果把一塊銣丟進水裡，你預期會發生什麼事？'),
        options: [
          tr('It explodes violently at once', '立刻猛烈爆炸'),
          tr('It fizzes gently, like lithium', '像鋰一樣溫和地冒泡'),
          tr('Nothing: it is too heavy to react', '沒有反應：它太重了'),
          tr('It reacts about as fast as sodium', '反應速率和鈉差不多'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Lithium is the least reactive of the group. The trend runs the other way.', '鋰是這一族裡最不活潑的。趨勢的方向正好相反。'),
          tr('Mass does not stop a reaction. Follow the trend you have just seen.', '質量不會阻止反應發生。依照你剛才觀察到的趨勢來推論。'),
          tr('Each metal was more violent than the one above it. Rubidium is two places below sodium.', '每一種金屬都比上面的那一種更劇烈。銣比鈉還往下兩個位置。'),
        ],
      },
      explain: tr('Rubidium loses its outer electron even more easily than potassium and explodes on contact with water. It is never demonstrated in a school laboratory.', '銣比鉀更容易失去最外層電子，一碰到水就會爆炸。學校的實驗室裡絕對不會示範這個反應。'),
    },
  ],
  wrong: [
    { if: 'add:na>tLi', say: ONE_PER_TROUGH },
    { if: 'add:na>tK', say: ONE_PER_TROUGH },
    { if: 'add:k>tLi', say: ONE_PER_TROUGH },
    { if: 'add:k>tNa', say: ONE_PER_TROUGH },
    { if: 'add:li>tNa', say: ONE_PER_TROUGH },
    { if: 'add:li>tK', say: ONE_PER_TROUGH },
    { if: 'add:water>*', say: tr('Only the lithium trough needs filling; the other two are ready.', '只有鋰水槽需要裝水，另外兩個已經準備好了。') },
  ],
  summary: [
    tr('Alkali metal + water → metal hydroxide + hydrogen. The hydroxide makes the water alkaline.', '鹼金屬 + 水 → 金屬氫氧化物 + 氫氣。氫氧化物使水呈鹼性。'),
    tr('Lithium fizzes steadily; sodium melts into a ball and darts about; potassium burns with a lilac flame and can explode.', '鋰穩定地冒泡；鈉熔成小球並四處亂竄；鉀燃燒時火焰呈淡紫色，而且可能爆炸。'),
    tr('Reactivity increases down Group 1 because the outer electron is further from the nucleus and lost more easily.', '第 1 族的活性由上而下增加，因為最外層電子離原子核更遠，更容易失去。'),
    tr('All three float: they are less dense than water.', '三種金屬都浮在水面上：它們的密度都比水小。'),
    tr('Rice-grain pieces only, behind a safety screen, with eye protection. Never trap the metal or the hydrogen.', '只能使用米粒大小的金屬塊，在安全擋板後進行，並戴上護目鏡。絕對不可以把金屬或氫氣困住。'),
  ],
  cover: 7,
});
