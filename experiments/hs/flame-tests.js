// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const CLEAR = 'rgba(0,0,0,0)';

/** Two steps for one salt: pick up a sample on the loop, then hold it in the flame. */
function test(dishId, salt, ion, flame, colourName, extra = {}) {
  return [
    {
      title: tr(`Pick up a little ${salt} on the clean loop`, `用乾淨的鎳鉻絲沾取少量${salt}`),
      detail: tr('A loop moistened with acid picks up a few crystals. You only need a trace.', '鎳鉻絲沾了酸之後，就能黏起幾粒晶體。只需要極少量。'),
      action: /** @type {const} */ ({ type: 'use', tool: 'loop', on: dishId }),
      effects: [{ on: dishId, set: { solid: 0.42 }, over: 0.4 }],
    },
    {
      title: tr('Hold the loop in the edge of the blue flame', '把鎳鉻絲放在藍色火焰的邊緣'),
      hints: [tr('The hottest part of a roaring flame is just above the inner blue cone.', '猛烈燃燒的藍色火焰中，溫度最高的地方就在藍色內焰的正上方。')],
      action: /** @type {const} */ ({ type: 'use', tool: 'loop', on: 'burner' }),
      effects: [
        { on: 'burner', set: { flameColor: flame }, over: 0.25 },
        { on: 'burner', set: { flameColor: CLEAR }, over: 0.9, delay: 2.6 },
      ],
      settle: 3.3,
      observe: tr(`The flame turns **${colourName}**.`, `火焰變成**${colourName}**。`),
      explain: tr(`Heat promotes electrons in ${ion} to higher energy levels. As they fall back they emit light of characteristic wavelengths.`, `受熱後，${ion} 中的電子躍遷到較高的能階。它們落回原來的能階時，會放出特定波長的光。`),
      ...extra,
    },
  ];
}

export default defineExperiment({
  id: 'flame-tests',
  title: tr('Flame tests', '焰色試驗'),
  subtitle: tr('Identify metal ions from the colour they give a Bunsen flame.', '根據金屬離子使本生燈火焰呈現的顏色來辨認它們。'),
  level: 'hs',
  field: 'inorganic',
  topics: ['qualitative-analysis', 'metals'],
  minutes: 30,
  difficulty: 1,
  symbol: 'Fl',
  objective: tr('Record the flame colours of lithium, sodium, potassium and copper compounds, then use them to identify the metal ion in an unknown salt.', '記錄鋰、鈉、鉀和銅的化合物的焰色，再用這些結果辨認未知鹽中的金屬離子。'),
  theory: [
    tr('When a metal compound is heated strongly, electrons in the metal ions absorb energy and jump to higher energy levels. They fall back almost at once, giving out the energy difference as **light**.', '金屬化合物受強熱時，金屬離子中的電子吸收能量，躍遷到較高的能階。它們幾乎立刻又落回去，並把能量差以**光**的形式放出。'),
    tr('The gaps between energy levels are different for every element, so each metal emits its own set of wavelengths: an **emission spectrum**. Our eyes see the mixture as a single characteristic colour.', '每種元素能階之間的間隔都不相同，所以每種金屬會放出自己特有的一組波長：這就是**發射光譜**。我們的眼睛把這些光混合起來，看成一種特有的顏色。'),
    tr('A nichrome or platinum loop is used because it does not colour the flame itself. It must be cleaned in acid between samples, because a trace of sodium is enough to hide other colours.', '使用鎳鉻絲或鉑絲，是因為它們本身不會使火焰帶有顏色。每換一種樣品都必須先用酸洗淨，因為只要有微量的鈉，就足以蓋過其他顏色。'),
  ],
  safety: [
    tr('Tie back long hair and loose clothing before lighting the burner.', '點燃本生燈前，先把長髮綁好，並把寬鬆的衣物紮好。'),
    tr('Concentrated hydrochloric acid is corrosive: keep it in a small beaker and do not lean over it.', '濃鹽酸具腐蝕性：要裝在小燒杯中，不要把身體探到它的上方。'),
    tr('The loop stays hot after it leaves the flame. Rest it on the heatproof mat, never on the bench.', '鎳鉻絲離開火焰後仍然很燙。要把它放在隔熱墊上，絕不可直接放在桌面上。'),
    tr('Copper and barium compounds are harmful: wash your hands at the end.', '銅和鋇的化合物有害：實驗結束後要洗手。'),
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [],
  tools: ['loop', 'lighter'],
  scene: [
    { id: 'acid', kind: 'beaker', x: 110, scale: 0.62, label: tr('Conc. HCl', '濃鹽酸'), state: { level: 0.5, color: C.acid } },
    { id: 'burner', kind: 'burner', x: 270, label: tr('Bunsen burner', '本生燈'), state: { air: 0 } },
    { id: 'li', kind: 'watchGlass', x: 430, label: tr('Lithium chloride', '氯化鋰'), state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'na', kind: 'watchGlass', x: 550, label: tr('Sodium chloride', '氯化鈉'), props: { labelRow: 1 }, state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'k', kind: 'watchGlass', x: 670, label: tr('Potassium chloride', '氯化鉀'), state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'cu', kind: 'watchGlass', x: 790, label: tr('Copper(II) chloride', '氯化銅'), props: { labelRow: 1 }, state: { solid: 0.5, solidKind: 'powder', solidColor: '#4fae9a' } },
    { id: 'x', kind: 'watchGlass', x: 910, label: tr('Unknown X', '未知鹽 X'), state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
  ],
  micro: {
    caption: tr('In the flame: hot metal atoms. An excited atom (bright) drops back and gives out light.', '火焰中：高溫的金屬原子。受激發的原子（較亮）落回原來的狀態，並放出光。'),
    medium: 'gas',
    speed: 1.8,
    species: {
      m: { label: 'M', color: '#8fa3b5', r: 11 },
      mx: { label: 'M*', color: '#ffe36e', r: 12 },
    },
    init: { m: 10 },
    rules: [
      { a: 'm', out: ['mx'], rate: 0.25 },
      { a: 'mx', out: ['m'], rate: 1.2 },
    ],
  },
  steps: [
    {
      title: tr('Light the Bunsen burner', '點燃本生燈'),
      detail: tr('Always light a burner with the air hole **closed**: the yellow safety flame is easy to see.', '點燃本生燈時，空氣孔一定要**關閉**：黃色的安全火焰很容易看見。'),
      action: { type: 'use', tool: 'lighter', on: 'burner' },
      effects: [{ on: 'burner', set: { on: 1 }, over: 0.4 }],
      observe: tr('A tall, luminous yellow flame.', '又高又亮的黃色火焰。'),
      explain: tr('With the air hole closed the gas burns incompletely; glowing soot particles make the flame yellow.', '空氣孔關閉時，瓦斯燃燒不完全；熾熱發光的碳粒使火焰呈黃色。'),
    },
    {
      title: tr('Open the air hole to get a blue flame', '打開空氣孔，得到藍色火焰'),
      detail: tr('Click the burner to turn its collar.', '點一下本生燈，轉動它的空氣調節環。'),
      hints: [tr('A yellow flame would mask the colours you are looking for, and it is not hot enough.', '黃色火焰會蓋過你要觀察的顏色，而且溫度也不夠高。')],
      action: { type: 'tap', item: 'burner' },
      effects: [{ on: 'burner', set: { air: 1 }, over: 0.5 }],
      observe: tr('The flame shortens and turns blue, with a pale inner cone.', '火焰變短並轉為藍色，中間有淡色的內焰。'),
      explain: tr('More air means complete combustion: a hotter, almost colourless flame that will not hide the test colours.', '空氣增加後瓦斯完全燃燒：火焰溫度更高，而且幾乎無色，不會蓋過試驗的顏色。'),
    },
    {
      title: tr('Clean the loop in concentrated hydrochloric acid', '用濃鹽酸清洗鎳鉻絲'),
      detail: tr('Dip the loop in the acid. Metal chlorides are volatile, so residues burn off easily.', '把鎳鉻絲浸入酸中。金屬氯化物容易揮發，所以殘留物很容易燒掉。'),
      action: { type: 'use', tool: 'loop', on: 'acid' },
      observe: tr('The loop comes out wet with acid.', '鎳鉻絲取出時沾著酸液。'),
    },
    {
      title: tr('Check that the loop is clean in the flame', '在火焰中確認鎳鉻絲是否乾淨'),
      action: { type: 'use', tool: 'loop', on: 'burner' },
      observe: tr('No colour: the loop is clean.', '沒有顏色：鎳鉻絲是乾淨的。'),
      explain: tr('If the flame had flashed yellow, you would dip and heat again until it stayed blue.', '如果火焰閃現黃色，就要再浸酸、再灼燒，直到火焰保持藍色為止。'),
    },
    ...test('li', tr('lithium chloride', '氯化鋰'), '`Li^+`', C.flameLi, tr('crimson red', '深紅色')),
    ...test('na', tr('sodium chloride', '氯化鈉'), '`Na^+`', C.flameNa, tr('intense yellow-orange', '強烈的橙黃色'), {
      explain: tr('Sodium emits almost all its visible light at 589 nm. The colour is so strong and lasting that traces of sodium contaminate other tests.', '鈉放出的可見光幾乎全都在 589 nm。這個顏色又強又持久，所以只要有微量的鈉，就會干擾其他試驗。'),
    }),
    ...test('k', tr('potassium chloride', '氯化鉀'), '`K^+`', C.flameK, tr('lilac', '淡紫色')),
    ...test('cu', tr('copper(II) chloride', '氯化銅'), '`Cu^2+`', C.flameCu, tr('blue-green', '藍綠色')),
    ...test('x', tr('unknown salt X', '未知鹽 X'), tr('the metal ion', '金屬離子'), C.flameCa, tr('brick red (orange-red)', '磚紅色（橙紅色）'), { explain: tr('Compare this colour with the ones you have already recorded.', '把這個顏色和你已經記錄的顏色比較。') }),
    {
      title: tr('Identify the metal ion in salt X', '辨認未知鹽 X 中的金屬離子'),
      action: {
        type: 'choose',
        prompt: tr('Salt X gave a brick-red (orange-red) flame. Which ion does it contain?', '未知鹽 X 的焰色是磚紅色（橙紅色）。它含有哪一種離子？'),
        options: [tr('Calcium, `Ca^2+`', '鈣離子 `Ca^2+`'), tr('Lithium, `Li^+`', '鋰離子 `Li^+`'), tr('Sodium, `Na^+`', '鈉離子 `Na^+`'), tr('Barium, `Ba^2+`', '鋇離子 `Ba^2+`')],
        answer: 0,
        feedback: [null, tr('Lithium is a deeper crimson, with no orange in it.', '鋰的焰色是更深的深紅色，不帶橙色。'), tr('Sodium is a strong yellow-orange with no red.', '鈉的焰色是強烈的橙黃色，不帶紅色。'), tr('Barium gives a pale apple green.', '鋇的焰色是淡黃綠色。')],
      },
      explain: tr('Calcium compounds give a brick-red flame. Lithium (crimson) and strontium (scarlet) are redder; viewing through a spectroscope separates them with certainty.', '鈣的化合物焰色為磚紅色。鋰（深紅色）和鍶（鮮紅色）的焰色更紅；用分光鏡觀察，就能確實區分它們。'),
      record: [
        { label: 'Li^+', value: tr('crimson', '深紅色') },
        { label: 'Na^+', value: tr('yellow-orange', '橙黃色') },
        { label: 'K^+', value: tr('lilac', '淡紫色') },
        { label: 'Cu^2+', value: tr('blue-green', '藍綠色') },
        { label: tr('Ca^2+ (salt X)', 'Ca^2+（未知鹽 X）'), value: tr('brick red', '磚紅色') },
      ],
    },
  ],
  wrong: [
    { if: 'use:lighter>*', say: tr('The lighter is only for the Bunsen burner.', '打火機只用來點燃本生燈。') },
    { if: 'use:loop>burner', say: tr('There is nothing new on the loop. Pick up a sample first.', '鎳鉻絲上沒有新的樣品。先沾取樣品。') },
  ],
  summary: [
    tr('Light the burner on the yellow safety flame, then open the air hole: test colours need the hot blue flame.', '先在黃色的安全火焰下點燃本生燈，再打開空氣孔：觀察焰色需要高溫的藍色火焰。'),
    tr('Li crimson · Na yellow-orange · K lilac · Ca brick red · Cu blue-green.', 'Li 深紅色 · Na 橙黃色 · K 淡紫色 · Ca 磚紅色 · Cu 藍綠色。'),
    tr('Clean the loop in acid between samples: sodium contamination hides everything else.', '每換一種樣品都要用酸清洗鎳鉻絲：鈉的污染會蓋過其他所有顏色。'),
    tr('Flame colours come from electrons falling between energy levels, the basis of atomic emission spectroscopy.', '焰色來自電子在能階之間的躍遷，這也是原子發射光譜法的基礎。'),
  ],
  cover: 6,
});
