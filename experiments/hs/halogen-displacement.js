// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Colours in water
const BR2_DILUTE = 'rgba(236,186,72,0.62)';
const I2_DILUTE = 'rgba(176,100,34,0.80)';
const I2_FROM_BR2 = 'rgba(166,90,30,0.84)';
// Colours after shaking with cyclohexane
const CYCLOHEXANE = 'rgba(226,236,232,0.26)';
const BR2_IN_HEXANE = 'rgba(222,112,26,0.82)';
const AQ_AFTER = 'rgba(214,226,224,0.26)';

const HALOGEN = {
  cl: { molecule: 'Cl2', ion: 'Cl^-', mColor: '#b8d65c', iColor: '#7ed957' },
  br: { molecule: 'Br2', ion: 'Br^-', mColor: '#e07a2a', iColor: '#f0b27a' },
  i: { molecule: 'I2', ion: 'I^-', mColor: '#9a5ad0', iColor: '#d0b0ee' },
};

/**
 * Particle view for halogen molecules X2 added to halide ions Y-.
 * @param {'cl'|'br'|'i'} x halogen added
 * @param {'cl'|'br'|'i'} y halide in the tube
 * @param {boolean} reacts
 * @param {string} caption
 * @returns {import('../../src/types').MicroDef}
 */
function view(x, y, reacts, caption) {
  const X = HALOGEN[x];
  const Y = HALOGEN[y];
  return {
    caption,
    species: {
      x2: { label: X.molecule, color: X.mColor, r: 14 },
      y: { label: Y.ion, color: Y.iColor, r: 11 },
      xi: { label: X.ion, color: X.iColor, r: 11 },
      y2: { label: Y.molecule, color: Y.mColor, r: 14 },
      k: { label: 'K^+', color: '#8f9aa8', r: 9 },
    },
    init: { x2: 5, y: 10, k: 10 },
    rules: reacts ? [{ a: 'x2', b: 'y', also: 'y', out: ['xi', 'xi', 'y2'], p: 0.6 }] : [],
  };
}

/**
 * Particle view of a halogen leaving the water for the cyclohexane layer above.
 * @param {'br'|'i'} made halogen now in the tube
 * @param {'cl'|'br'} ion halide ion left in the water
 * @returns {import('../../src/types').MicroDef}
 */
function layerView(made, ion) {
  const M = HALOGEN[made];
  const X = HALOGEN[ion];
  return {
    caption: tr(`\`${M.molecule}\` molecules have no charge, so they move out of the water into the cyclohexane above. The ions stay in the water.`, `\`${M.molecule}\` 分子不帶電荷，所以會離開水層，進入上方的環己烷層。離子則留在水中。`),
    species: {
      y2: { label: M.molecule, color: M.mColor, r: 14 },
      xi: { label: X.ion, color: X.iColor, r: 11 },
      k: { label: 'K^+', color: '#8f9aa8', r: 9 },
    },
    init: { y2: 5, xi: 10, k: 10 },
    rise: ['y2'],
    speed: 0.5,
  };
}

/** Add cyclohexane, shake, and let the layers separate. */
function extract(tube, n, upper, colourName, halogen, made, ion, extra = {}) {
  return {
    title: tr(`Add 1 mL of cyclohexane to tube ${n}, stopper and shake`, `在試管 ${n} 中加入 1 mL 環己烷，塞上塞子後搖晃`),
    action: /** @type {const} */ ({ type: 'add', reagent: 'hexane', to: tube, amount: '1 mL' }),
    effects: [
      { on: tube, set: { level2: 0.16, color2: CYCLOHEXANE }, over: 0.6 },
      { on: tube, set: { stopper: 1, stir: 1 }, over: 0.3, delay: 0.7 },
      { on: tube, set: { color2: upper, color: AQ_AFTER }, over: 1.3, delay: 1.1 },
      { on: tube, set: { stir: 0 }, over: 0.6, delay: 2.2 },
    ],
    observe: tr(`Two layers form. The upper cyclohexane layer is **${colourName}** and the water layer below is almost colourless.`, `溶液分成兩層。上層的環己烷層呈**${colourName}**，下方的水層幾乎無色。`),
    explain: tr(`${halogen} is far more soluble in cyclohexane than in water, so shaking pulls it into the upper layer, where its colour is easy to recognise.`, `${halogen}在環己烷中的溶解度比在水中大得多，所以搖晃後它會進入上層，在那裡它的顏色很容易辨認。`),
    micro: layerView(made, ion),
    ...extra,
  };
}

export default defineExperiment({
  id: 'halogen-displacement',
  title: tr('Displacement reactions of the halogens', '鹵素的置換反應'),
  subtitle: tr('Use chlorine, bromine and iodine solutions to find the order of reactivity in group 7.', '利用氯、溴、碘的溶液，找出第 17 族元素的活性順序。'),
  level: 'hs',
  field: 'inorganic',
  topics: ['redox'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Cl',
  objective: tr('Add chlorine water, bromine water and iodine solution to solutions of potassium chloride, bromide and iodide, use the colour changes (and cyclohexane) to decide which halogens are displaced, and deduce the order of reactivity of the halogens.', '把氯水、溴水和碘液分別加入氯化鉀、溴化鉀和碘化鉀溶液中，利用顏色變化（以及環己烷）判斷哪些鹵素被置換出來，並推論鹵素的活性順序。'),
  theory: [
    tr('The halogens are the elements of group 7. They exist as molecules, `Cl2`, `Br2` and `I2`, and react by **gaining electrons** to form halide ions, `Cl^-`, `Br^-` and `I^-`.', '鹵素是第 17 族的元素。它們以分子 `Cl2`、`Br2`、`I2` 的形式存在，反應時會**得到電子**，形成鹵素離子 `Cl^-`、`Br^-`、`I^-`。'),
    tr('A more reactive halogen takes electrons from the halide ions of a less reactive halogen and **displaces** it from solution, for example `Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)`. The halogen molecule is reduced and the halide ion is oxidised, so this is a redox reaction.', '活性較大的鹵素會從活性較小的鹵素離子奪取電子，把它從溶液中**置換**出來，例如 `Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)`。鹵素分子被還原，鹵素離子被氧化，所以這是氧化還原反應。'),
    tr('In water, dilute bromine is yellow-orange and iodine is brown, which can be hard to tell apart. Shaking with **cyclohexane**, which floats on water, pulls the halogen into the upper layer: bromine is orange there and iodine is violet.', '在水中，稀的溴呈黃橙色，碘呈棕色，兩者有時不容易分辨。**環己烷**會浮在水面上，加入後搖晃，鹵素就會進入上層：溴在其中呈橙色，碘則呈紫色。'),
    tr('Reactivity decreases down the group. A larger atom holds an extra electron further from its nucleus and behind more shielding, so it gains one less readily.', '同族元素由上而下，活性逐漸減小。原子越大，新增的電子離原子核越遠，受到的遮蔽也越多，所以越不容易得到電子。'),
  ],
  equations: [
    'Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)',
    'Cl2(aq) + 2I^-(aq) -> 2Cl^-(aq) + I2(aq)',
    'Br2(aq) + 2I^-(aq) -> 2Br^-(aq) + I2(aq)',
  ],
  safety: [
    tr('Chlorine water and bromine water give off toxic, irritating fumes: work in a well-ventilated lab, keep the bottles stoppered and do not breathe over the tubes.', '氯水和溴水會散發有毒且具刺激性的氣體：要在通風良好的實驗室操作，瓶子隨時塞緊，不可在試管上方吸氣。'),
    tr('Cyclohexane is highly flammable: no flames in the room. Keep the tubes stoppered once it is added.', '環己烷高度易燃：實驗室內不可有明火。加入後，試管要一直塞著塞子。'),
    tr('Iodine and bromine stain skin and clothes. Rinse splashes off with plenty of water.', '碘和溴會使皮膚和衣物染色。被濺到時要用大量清水沖洗。'),
    tr('Pour the cyclohexane layers into the organic waste bottle, not down the sink: it is toxic to water life.', '環己烷層要倒入有機廢液瓶，不可倒入水槽：它對水生生物有毒。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'cl2', name: tr('Chlorine water', '氯水'), formula: 'Cl2(aq)', color: C.chlorineWater, form: 'drops', hazards: ['harmful', 'environment'] },
    { id: 'br2', name: tr('Bromine water', '溴水'), formula: 'Br2(aq)', color: C.bromineWater, form: 'drops', hazards: ['harmful', 'irritant'] },
    { id: 'i2', name: tr('Iodine solution', '碘液'), formula: 'I2(aq)', color: C.iodine, form: 'drops' },
    { id: 'hexane', name: tr('Cyclohexane', '環己烷'), formula: 'C6H12', color: CYCLOHEXANE, form: 'liquid', hazards: ['flammable', 'harmful', 'environment'] },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 500, props: { slots: 6 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: tr('tube 1', '試管 1'), state: { label: '1 KBr', level: 0.4, color: C.water } },
    { id: 't2', kind: 'testTube', on: 'rack', label: tr('tube 2', '試管 2'), state: { label: '2 KI', level: 0.4, color: C.water } },
    { id: 't3', kind: 'testTube', on: 'rack', label: tr('tube 3', '試管 3'), state: { label: '3 KCl', level: 0.4, color: C.water } },
    { id: 't4', kind: 'testTube', on: 'rack', label: tr('tube 4', '試管 4'), state: { label: '4 KI', level: 0.4, color: C.water } },
    { id: 't5', kind: 'testTube', on: 'rack', label: tr('tube 5', '試管 5'), state: { label: '5 KCl', level: 0.4, color: C.water } },
    { id: 't6', kind: 'testTube', on: 'rack', label: tr('tube 6', '試管 6'), state: { label: '6 KBr', level: 0.4, color: C.water } },
  ],
  micro: {
    caption: tr('Tube 1: potassium bromide solution. `Br^-` ions and `K^+` ions move freely in the water.', '試管 1：溴化鉀溶液。`Br^-` 與 `K^+` 在水中自由移動。'),
    species: {
      x2: { label: 'Cl2', color: HALOGEN.cl.mColor, r: 14 },
      y: { label: 'Br^-', color: HALOGEN.br.iColor, r: 11 },
      xi: { label: 'Cl^-', color: HALOGEN.cl.iColor, r: 11 },
      y2: { label: 'Br2', color: HALOGEN.br.mColor, r: 14 },
      k: { label: 'K^+', color: '#8f9aa8', r: 9 },
    },
    init: { y: 10, k: 10 },
    rules: [{ a: 'x2', b: 'y', also: 'y', out: ['xi', 'xi', 'y2'], p: 0.6 }],
  },
  steps: [
    {
      title: tr('Add 10 drops of chlorine water to tube 1 (potassium bromide)', '在試管 1（溴化鉀）中加入 10 滴氯水'),
      detail: tr('Chlorine water is almost colourless, with a faint green tinge. Hold the tube against a white background to judge colours.', '氯水幾乎無色，只帶一點淡淡的黃綠色。判斷顏色時，把試管襯在白色背景前面。'),
      action: { type: 'add', reagent: 'cl2', to: 't1', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 't1', set: { level: 0.54 }, over: 0.6 },
        { on: 't1', set: { color: BR2_DILUTE }, over: 1.6, delay: 0.4 },
      ],
      observe: tr('The colourless solution turns **yellow-orange**.', '無色溶液變成**黃橙色**。'),
      equation: 'Cl2(aq) + 2Br^-(aq) -> 2Cl^-(aq) + Br2(aq)',
      explain: tr('The colour is bromine. Chlorine has taken electrons from bromide ions and displaced bromine from the solution.', '這是溴的顏色。氯從溴離子奪取電子，把溴從溶液中置換出來。'),
      microAdd: { x2: 5 },
    },
    {
      title: tr('Predict the result for tube 2', '預測試管 2 的結果'),
      action: {
        type: 'choose',
        prompt: tr('Chlorine displaced bromine from potassium bromide. What do you expect when chlorine water is added to potassium iodide?', '氯能從溴化鉀中置換出溴。把氯水加入碘化鉀溶液，你預期會發生什麼事？'),
        options: [
          tr('No change: iodide ions do not react', '沒有變化：碘離子不會反應'),
          tr('A white precipitate of potassium chloride', '產生白色的氯化鉀沉澱'),
          tr('The solution turns brown as iodine is displaced', '碘被置換出來，溶液變成棕色'),
          tr('Bubbles of chlorine gas come off', '冒出氯氣的氣泡'),
        ],
        answer: 2,
        feedback: [
          tr('Iodine is below bromine in the group. If chlorine can displace bromine, what about iodine?', '在同一族中，碘排在溴的下方。如果氯能置換出溴，那麼碘呢？'),
          tr('Potassium chloride is very soluble, so it cannot precipitate.', '氯化鉀易溶於水，所以不會沉澱。'),
          null,
          tr('The chlorine is used up in the reaction rather than released.', '氯在反應中被消耗掉，而不是被釋放出來。'),
        ],
      },
      explain: tr('Chlorine is more reactive than iodine, so it should displace it. Iodine is brown in water.', '氯的活性比碘大，所以應該能把碘置換出來。碘在水中呈棕色。'),
    },
    {
      title: tr('Add 10 drops of chlorine water to tube 2 (potassium iodide)', '在試管 2（碘化鉀）中加入 10 滴氯水'),
      action: { type: 'add', reagent: 'cl2', to: 't2', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 't2', set: { level: 0.54 }, over: 0.6 },
        { on: 't2', set: { color: I2_DILUTE }, over: 1.6, delay: 0.4 },
      ],
      observe: tr('The colourless solution turns **brown**.', '無色溶液變成**棕色**。'),
      equation: 'Cl2(aq) + 2I^-(aq) -> 2Cl^-(aq) + I2(aq)',
      explain: tr('Chlorine has displaced iodine. Iodine dissolves in the remaining potassium iodide solution to give a brown colour.', '氯把碘置換出來了。碘溶在剩餘的碘化鉀溶液中，呈現棕色。'),
      micro: view('cl', 'i', true, tr('Each `Cl2` molecule takes one electron from each of two `I^-` ions. Two `Cl^-` ions and one `I2` molecule are formed. `K^+` ions are spectators.', '每個 `Cl2` 分子從兩個 `I^-` 各奪取一個電子，產生兩個 `Cl^-` 和一個 `I2` 分子。`K^+` 是旁觀離子。')),
    },
    {
      title: tr('Add 10 drops of bromine water to tube 3 (potassium chloride)', '在試管 3（氯化鉀）中加入 10 滴溴水'),
      action: { type: 'add', reagent: 'br2', to: 't3', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 't3', set: { level: 0.54 }, over: 0.6 },
        { on: 't3', set: { color: BR2_DILUTE }, over: 0.9, delay: 0.2 },
      ],
      observe: tr('The mixture is yellow-orange: just the colour of the bromine water, diluted. There is **no reaction**.', '混合液呈黃橙色：只是溴水被稀釋後的顏色。**沒有反應**。'),
      explain: tr('Bromine cannot take electrons from chloride ions, because chlorine is the more reactive halogen.', '溴無法從氯離子奪取電子，因為氯是活性較大的鹵素。'),
      micro: view('br', 'cl', false, tr('`Br2` molecules collide with `Cl^-` ions but cannot pull electrons away from them. No reaction.', '`Br2` 分子與 `Cl^-` 碰撞，卻無法奪走它們的電子。不反應。')),
    },
    {
      title: tr('Add 10 drops of bromine water to tube 4 (potassium iodide)', '在試管 4（碘化鉀）中加入 10 滴溴水'),
      action: { type: 'add', reagent: 'br2', to: 't4', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 't4', set: { level: 0.54, color: BR2_DILUTE }, over: 0.6 },
        { on: 't4', set: { color: I2_FROM_BR2 }, over: 1.5, delay: 0.6 },
      ],
      observe: tr('The yellow-orange of the bromine water darkens to **brown**.', '溴水的黃橙色加深，變成**棕色**。'),
      equation: 'Br2(aq) + 2I^-(aq) -> 2Br^-(aq) + I2(aq)',
      explain: tr('Bromine has displaced iodine. The brown is darker than diluted bromine water, but the two can be confused: cyclohexane will settle it.', '溴把碘置換出來了。這種棕色比稀釋的溴水深，但兩者仍可能混淆：用環己烷就能確定。'),
      micro: view('br', 'i', true, tr('Each `Br2` molecule takes one electron from each of two `I^-` ions, giving two `Br^-` ions and an `I2` molecule.', '每個 `Br2` 分子從兩個 `I^-` 各奪取一個電子，產生兩個 `Br^-` 和一個 `I2` 分子。')),
    },
    {
      title: tr('Add 10 drops of iodine solution to tube 5 (potassium chloride)', '在試管 5（氯化鉀）中加入 10 滴碘液'),
      action: { type: 'add', reagent: 'i2', to: 't5', amount: tr('10 drops', '10 滴') },
      effects: [{ on: 't5', set: { level: 0.54, color: I2_DILUTE }, over: 0.8 }],
      observe: tr('The mixture is brown: just the colour of the iodine solution, diluted. **No reaction**.', '混合液呈棕色：只是碘液被稀釋後的顏色。**沒有反應**。'),
      explain: tr('Iodine is less reactive than chlorine and cannot displace it.', '碘的活性比氯小，無法把氯置換出來。'),
      micro: view('i', 'cl', false, tr('`I2` molecules cannot take electrons from `Cl^-` ions. No reaction.', '`I2` 分子無法從 `Cl^-` 奪取電子。不反應。')),
    },
    {
      title: tr('Add 10 drops of iodine solution to tube 6 (potassium bromide)', '在試管 6（溴化鉀）中加入 10 滴碘液'),
      action: { type: 'add', reagent: 'i2', to: 't6', amount: tr('10 drops', '10 滴') },
      effects: [{ on: 't6', set: { level: 0.54, color: I2_DILUTE }, over: 0.8 }],
      observe: tr('Brown again, the colour of the diluted iodine solution. **No reaction**.', '同樣是棕色，也就是碘液稀釋後的顏色。**沒有反應**。'),
      explain: tr('Iodine is less reactive than bromine and cannot displace it.', '碘的活性比溴小，無法把溴置換出來。'),
      micro: view('i', 'br', false, tr('`I2` molecules cannot take electrons from `Br^-` ions. No reaction.', '`I2` 分子無法從 `Br^-` 奪取電子。不反應。')),
    },
    {
      title: tr('Decide which tubes showed a reaction', '判斷哪些試管發生了反應'),
      action: {
        type: 'choose',
        prompt: tr('In which tubes did the colour show that a new halogen had been formed, rather than just the added solution being diluted?', '哪些試管的顏色顯示產生了新的鹵素，而不只是加入的溶液被稀釋？'),
        options: [tr('Tubes 1, 2 and 4', '試管 1、2、4'), tr('Tubes 3, 5 and 6', '試管 3、5、6'), tr('All six tubes', '六支試管全部'), tr('Tubes 1 and 2 only', '只有試管 1 和 2')],
        answer: 0,
        feedback: [
          null,
          tr('Those are the three tubes where the colour was only that of the halogen you added.', '這三支試管的顏色，只是你加入的鹵素本身的顏色。'),
          tr('In tubes 3, 5 and 6 the colour was simply the diluted bromine water or iodine solution.', '試管 3、5、6 的顏色只是稀釋後的溴水或碘液。'),
          tr('Look again at tube 4: orange bromine water went in, but the mixture ended up brown.', '再看一次試管 4：加入的是橙色的溴水，混合液最後卻變成棕色。'),
        ],
      },
      explain: tr('Chlorine displaced bromine (tube 1) and iodine (tube 2); bromine displaced iodine (tube 4). Iodine displaced nothing.', '氯置換出溴（試管 1）和碘（試管 2）；溴置換出碘（試管 4）。碘則什麼都置換不出來。'),
      record: [
        { label: '1: Cl2 + KBr', value: tr('yellow-orange, bromine formed', '黃橙色，產生溴') },
        { label: '2: Cl2 + KI', value: tr('brown, iodine formed', '棕色，產生碘') },
        { label: '3: Br2 + KCl', value: tr('no reaction', '不反應') },
        { label: '4: Br2 + KI', value: tr('brown, iodine formed', '棕色，產生碘') },
        { label: '5: I2 + KCl', value: tr('no reaction', '不反應') },
        { label: '6: I2 + KBr', value: tr('no reaction', '不反應') },
      ],
    },
    extract('t1', 1, BR2_IN_HEXANE, tr('orange', '橙色'), tr('Bromine', '溴'), 'br', 'cl', {
      detail: tr('Cyclohexane does not mix with water and is less dense, so it forms the upper layer. Hold the bung in while you shake, then let the layers settle.', '環己烷不與水互溶，密度又比水小，所以會成為上層。搖晃時要按住塞子，然後靜置讓液體分層。'),
      safety: tr('Cyclohexane is highly flammable. Check that there are no flames nearby.', '環己烷高度易燃。先確認附近沒有明火。'),
    }),
    extract('t2', 2, C.iodineOrganic, tr('violet', '紫色'), tr('Iodine', '碘'), 'i', 'cl'),
    extract('t4', 4, C.iodineOrganic, tr('violet', '紫色'), tr('Iodine', '碘'), 'i', 'br', {
      hints: [tr('One more tube turned brown after a different halogen was added. Which halogen is really in it now?', '還有一支試管在加入另一種鹵素後變成棕色。現在裡面到底是哪一種鹵素？')],
      explain: tr('The upper layer is violet, not orange: the bromine has gone and iodine has taken its place. This confirms that bromine displaces iodine.', '上層是紫色而不是橙色：溴已經消失，取而代之的是碘。這證實溴能置換出碘。'),
    }),
    {
      title: tr('Deduce the order of reactivity', '推論活性順序'),
      action: {
        type: 'choose',
        prompt: tr('Chlorine displaced bromine and iodine. Bromine displaced only iodine. Iodine displaced neither. What is the order of reactivity, most reactive first?', '氯置換出溴和碘。溴只置換出碘。碘則兩者都置換不出來。活性由大到小的順序是什麼？'),
        options: [
          tr('Iodine, bromine, chlorine', '碘、溴、氯'),
          tr('Bromine, chlorine, iodine', '溴、氯、碘'),
          tr('Chlorine, iodine, bromine', '氯、碘、溴'),
          tr('Chlorine, bromine, iodine', '氯、溴、碘'),
        ],
        answer: 3,
        feedback: [
          tr('That is the order backwards: iodine displaced nothing, so it is the least reactive.', '順序正好相反：碘什麼都置換不出來，所以它的活性最小。'),
          tr('Bromine could not displace chlorine, so it cannot be above it.', '溴無法置換出氯，所以不可能排在氯的前面。'),
          tr('Bromine displaced iodine, so bromine is the more reactive of those two.', '溴置換出碘，所以這兩者中溴的活性較大。'),
          null,
        ],
      },
      explain: tr('Reactivity falls down group 7: Cl > Br > I. A smaller atom attracts an extra electron more strongly.', '第 17 族元素的活性由上而下遞減：Cl > Br > I。原子越小，對新增電子的吸引力越強。'),
    },
    {
      title: tr('Write the ionic equation for tube 1', '寫出試管 1 的離子反應式'),
      action: {
        type: 'choose',
        prompt: tr('Which ionic equation shows chlorine displacing bromine?', '下列哪一個離子反應式表示氯置換出溴？'),
        options: [
          '`Cl2 + Br^- -> Cl^- + Br2`',
          '`Cl2 + 2Br^- -> 2Cl^- + Br2`',
          '`2Cl^- + Br2 -> Cl2 + 2Br^-`',
          '`Cl2 + 2KBr -> 2KCl + 2Br`',
        ],
        answer: 1,
        feedback: [
          tr('Count the atoms and the charges: there are two Cl on the left but one on the right.', '數一數原子和電荷：左邊有兩個 Cl，右邊卻只有一個。'),
          null,
          tr('That is the reverse reaction, which does not happen: bromine cannot displace chlorine.', '這是逆反應，並不會發生：溴無法置換出氯。'),
          tr('Bromine exists as `Br2` molecules, and potassium ions are spectators that are left out of an ionic equation.', '溴以 `Br2` 分子的形式存在；鉀離子是旁觀離子，不寫在離子反應式裡。'),
        ],
      },
      explain: tr('Each `Cl2` molecule gains two electrons (reduction) and two `Br^-` ions lose one electron each (oxidation). `K^+` takes no part.', '每個 `Cl2` 分子得到兩個電子（還原），兩個 `Br^-` 各失去一個電子（氧化）。`K^+` 不參與反應。'),
    },
  ],
  wrong: [
    { if: 'add:cl2>t3', say: tr('Tube 3 holds potassium chloride. Chlorine cannot displace itself: chlorine water is for tubes 1 and 2.', '試管 3 裝的是氯化鉀。氯無法置換出自己：氯水要加在試管 1 和 2。') },
    { if: 'add:cl2>t5', say: tr('Tube 5 holds potassium chloride. Chlorine cannot displace itself: chlorine water is for tubes 1 and 2.', '試管 5 裝的是氯化鉀。氯無法置換出自己：氯水要加在試管 1 和 2。') },
    { if: 'add:br2>t1', say: tr('Tube 1 holds potassium bromide. Bromine cannot displace itself: bromine water is for tubes 3 and 4.', '試管 1 裝的是溴化鉀。溴無法置換出自己：溴水要加在試管 3 和 4。') },
    { if: 'add:br2>t6', say: tr('Tube 6 holds potassium bromide. Bromine cannot displace itself: bromine water is for tubes 3 and 4.', '試管 6 裝的是溴化鉀。溴無法置換出自己：溴水要加在試管 3 和 4。') },
    { if: 'add:i2>t2', say: tr('Tube 2 holds potassium iodide. Iodine cannot displace itself: iodine solution is for tubes 5 and 6.', '試管 2 裝的是碘化鉀。碘無法置換出自己：碘液要加在試管 5 和 6。') },
    { if: 'add:i2>t4', say: tr('Tube 4 holds potassium iodide. Iodine cannot displace itself: iodine solution is for tubes 5 and 6.', '試管 4 裝的是碘化鉀。碘無法置換出自己：碘液要加在試管 5 和 6。') },
    { if: 'add:hexane>t3', say: tr('No new halogen was formed in tube 3. Use the cyclohexane on the tubes where a displacement took place.', '試管 3 中沒有產生新的鹵素。環己烷要加在發生置換反應的試管中。') },
    { if: 'add:hexane>t5', say: tr('No new halogen was formed in tube 5. Use the cyclohexane on the tubes where a displacement took place.', '試管 5 中沒有產生新的鹵素。環己烷要加在發生置換反應的試管中。') },
    { if: 'add:hexane>t6', say: tr('No new halogen was formed in tube 6. Use the cyclohexane on the tubes where a displacement took place.', '試管 6 中沒有產生新的鹵素。環己烷要加在發生置換反應的試管中。') },
  ],
  summary: [
    tr('A more reactive halogen displaces a less reactive halogen from a solution of its halide.', '活性較大的鹵素能把活性較小的鹵素從它的鹵化物溶液中置換出來。'),
    tr('Chlorine displaces bromine and iodine; bromine displaces iodine; iodine displaces neither. Reactivity: Cl > Br > I.', '氯能置換出溴和碘；溴能置換出碘；碘則兩者都置換不出來。活性：Cl > Br > I。'),
    tr('In cyclohexane bromine is orange and iodine is violet, which identifies the halogen present.', '在環己烷中，溴呈橙色，碘呈紫色，由此可以辨認是哪一種鹵素。'),
    tr('The halogen molecule gains electrons (is reduced); the halide ion loses electrons (is oxidised).', '鹵素分子得到電子（被還原）；鹵素離子失去電子（被氧化）。'),
    tr('Reactivity decreases down group 7 because larger atoms attract an extra electron less strongly.', '第 17 族元素的活性由上而下遞減，因為原子越大，對新增電子的吸引力越弱。'),
  ],
  cover: 10,
});
