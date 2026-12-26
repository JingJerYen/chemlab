// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const RED = '#d9272e';
const BLUE = '#1f6fd8';
const YELLOW = '#eab308';
const GREEN = '#2e9e4f';
const RF = { red: 0.3, yellow: 0.55, blue: 0.85 };
const FRONT = 8.0; // cm travelled by the solvent
const X = [-0.72, -0.24, 0.24, 0.72];
const WIDE = 92; // paper width in bench units, so that the four spots are well apart

/**
 * Spots on the baseline after the first `n` samples have been applied.
 * `run` gives the sheet that goes into the solvent: the green colouring is then drawn as its two dyes.
 */
function spots(n, run = false) {
  const col = (i, c) => (i < n ? c : undefined); // a cross with nothing on it yet
  return [
    { x: X[0], color: col(0, RED), rf: RF.red, label: 'R' },
    { x: X[1], color: col(1, BLUE), rf: RF.blue, label: 'B' },
    { x: X[2], color: col(2, YELLOW), rf: RF.yellow, label: 'Y' },
    run
      ? { x: X[3], parts: [{ color: YELLOW, rf: RF.yellow }, { color: BLUE, rf: RF.blue }], label: 'G' }
      : { x: X[3], color: col(3, GREEN), rf: 0, label: 'G' },
  ];
}

const swap = (from, to) => /** @type {import('../../src/types').Effect[]} */ ([
  { on: to, set: { visible: 1 }, over: 0.12 },
  { on: from, set: { visible: 0 }, over: 0.2, delay: 0.12 },
]);

/** One step: touch a sample onto its pencil cross. */
function spot(reagent, name, letter, from, to, extra = {}) {
  return {
    title: tr(`Spot the ${name} onto the cross labelled ${letter}`, `把${name}點在標示 ${letter} 的十字記號上`),
    action: /** @type {const} */ ({ type: 'add', reagent, to: from, amount: tr('1 small spot', '1 小點'), lane: letter }),
    effects: swap(from, to),
    ...extra,
  };
}

const dyes = {
  y: { label: 'Y', color: '#eab308', r: 11 },
  b: { label: 'B', color: '#1f6fd8', r: 11 },
};

export default defineExperiment({
  id: 'paper-chromatography',
  title: tr('Paper chromatography', '濾紙層析'),
  subtitle: tr('Separate food dyes on paper, measure Rf values and find out what a green colouring contains.', '在濾紙上分離食用色素，測量 Rf 值，並找出綠色食用色素的成分。'),
  level: 'hs',
  field: 'analytical',
  topics: ['separation'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Rf',
  objective: tr('Run a paper chromatogram of three known food dyes and a green food colouring, calculate Rf values and identify the dyes in the green colouring.', '對三種已知的色素和一種綠色食用色素進行濾紙層析，計算 Rf 值，並鑑定綠色食用色素中含有哪些色素。'),
  theory: [
    tr('**Chromatography** separates the substances in a mixture of dissolved dyes. A spot of the mixture is put near the bottom of a strip of paper, and a solvent is allowed to soak up through it.', '**層析**可以把溶解的色素混合物中的各種物質分開。在濾紙條靠近底端的地方點上一小點混合物，再讓溶劑沿著濾紙往上滲。'),
    tr('The paper is the **stationary phase** and the solvent is the **mobile phase**. Each dye is constantly swapping between sticking to the paper and dissolving in the moving solvent. A dye that is very soluble and only weakly attracted to the paper is carried a long way. A dye that clings to the paper lags behind.', '濾紙是**固定相**，溶劑是**移動相**。每種色素都不斷在「附著在濾紙上」和「溶在移動的溶劑中」兩種狀態之間切換。溶解度大、與濾紙吸引力弱的色素會被帶得很遠；緊緊附著在濾紙上的色素則落在後面。'),
    tr('For a given paper and solvent, each substance moves a fixed fraction of the distance the solvent moves. This fraction is its **Rf value**: distance moved by the spot ÷ distance moved by the solvent front. A pure substance gives one spot. Two samples that give spots with the same Rf and colour contain the same dye.', '在特定的濾紙和溶劑下，每種物質移動的距離與溶劑移動的距離成固定的比例。這個比值就是它的 **Rf 值**：色點移動的距離 ÷ 溶劑前緣移動的距離。純物質只會產生一個色點。兩個樣品如果產生 Rf 值和顏色都相同的色點，就含有同一種色素。'),
  ],
  safety: [
    tr('Food dyes stain skin and clothes: wear a lab coat and wipe up spills at once.', '食用色素會沾染皮膚和衣物：要穿實驗衣，灑出來時立刻擦掉。'),
    tr('Wear eye protection when you handle the dyes and the solvent.', '取用色素和溶劑時要戴護目鏡。'),
    tr('Capillary tubes are fragile glass. Do not press hard, and put used tubes in the glass bin.', '毛細管是易碎的玻璃製品。不要用力壓，用過的毛細管要丟進玻璃回收桶。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'red', name: tr('Red dye R', '紅色色素 R'), color: 'rgba(217,39,46,0.92)', form: 'drops' },
    { id: 'blue', name: tr('Blue dye B', '藍色色素 B'), color: 'rgba(31,111,216,0.92)', form: 'drops' },
    { id: 'yellow', name: tr('Yellow dye Y', '黃色色素 Y'), color: 'rgba(234,179,8,0.92)', form: 'drops' },
    { id: 'green', name: tr('Green colouring G', '綠色食用色素 G'), color: 'rgba(46,158,79,0.92)', form: 'drops' },
    { id: 'water', name: tr('Water (solvent)', '水（溶劑）'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['pencil', { id: 'pen', name: tr('Ballpoint pen', '原子筆'), icon: 'pencil' }],
  scene: [
    { id: 'tank', kind: 'beaker', x: 330, scale: 1.3, label: tr('Beaker', '燒杯') },
    { id: 'p0', kind: 'paper', x: 540, label: tr('Chromatography paper', '層析濾紙'), props: { width: WIDE, spots: spots(0) }, state: { ruled: 0 } },
    { id: 'p1', kind: 'paper', x: 540, label: tr('Chromatography paper', '層析濾紙'), props: { width: WIDE, spots: spots(0) }, state: { visible: 0 } },
    { id: 'p2', kind: 'paper', x: 540, label: tr('Chromatography paper', '層析濾紙'), props: { width: WIDE, spots: spots(1) }, state: { visible: 0 } },
    { id: 'p3', kind: 'paper', x: 540, label: tr('Chromatography paper', '層析濾紙'), props: { width: WIDE, spots: spots(2) }, state: { visible: 0 } },
    { id: 'p4', kind: 'paper', x: 540, label: tr('Chromatography paper', '層析濾紙'), props: { width: WIDE, spots: spots(3) }, state: { visible: 0 } },
    { id: 'p5', kind: 'paper', x: 540, label: tr('Chromatography paper', '層析濾紙'), props: { width: WIDE, spots: spots(4) }, state: { visible: 0 } },
    { id: 'paper', kind: 'paper', in: 'tank', props: { width: WIDE, spots: spots(4, true) }, state: { visible: 0, front: 0 } },
    { id: 'gram', kind: 'paper', x: 540, label: tr('Chromatogram', '層析圖'), props: { width: WIDE, spots: spots(4, true) }, state: { visible: 0, front: 0.8, marked: 1 } },
  ],
  micro: {
    caption: tr('The green spot is a mixture: two different kinds of dye particle, here called Y and B, sitting together on the paper.', '綠色的色點是混合物：兩種不同的色素粒子（這裡稱為 Y 和 B）一起附在濾紙上。'),
    medium: 'none',
    species: dyes,
    init: { y: 8, b: 8 },
    sink: ['y', 'b'],
    speed: 0.5,
  },
  steps: [
    {
      title: tr('Rule the baseline in pencil and label four crosses R, B, Y and G', '用鉛筆畫出起始線，並標出 R、B、Y、G 四個十字記號'),
      detail: tr('The line goes about 2 cm from the bottom edge. Handle the paper by its edges only: grease from fingers spoils the run.', '起始線畫在離底端約 2 cm 處。只能拿濾紙的邊緣：手指上的油脂會影響層析結果。'),
      hints: [tr('The line must still be exactly where you drew it after the solvent has washed over it.', '溶劑流過之後，這條線必須還留在你原來畫的位置。')],
      action: { type: 'use', tool: 'pencil', on: 'p0' },
      effects: [
        { on: 'p0', set: { ruled: 1 }, over: 0.6 },
        { on: 'p0', set: { visible: 0 }, over: 0.2, delay: 0.7 },
        { on: 'p1', set: { visible: 1 }, over: 0.1, delay: 0.6 },
      ],
      observe: tr('A pencil baseline with four evenly spaced, labelled starting points.', '一條鉛筆畫的起始線，上面有四個等距並標好字母的起點。'),
      wrong: [{ if: 'use:pen>*', say: tr('Pen ink is itself a mixture of dyes. It would dissolve in the solvent and travel up the paper with your samples. Graphite does not dissolve.', '原子筆的墨水本身就是色素的混合物，會溶在溶劑中，跟著你的樣品一起往上移動。石墨則不會溶解。') }],
    },
    {
      title: tr('Explain the choice of pencil', '說明為什麼要用鉛筆'),
      action: {
        type: 'choose',
        prompt: tr('Why must the baseline be drawn in pencil and not in ink?', '為什麼起始線一定要用鉛筆畫，不能用墨水筆？'),
        options: [
          tr('Pencil is easier to rub out if you make a mistake', '畫錯時鉛筆比較容易擦掉'),
          tr('Ink would react chemically with the food dyes', '墨水會與食用色素發生化學反應'),
          tr('Graphite is insoluble, so the line stays put. Ink would dissolve and run with the samples', '石墨不溶於溶劑，所以線會留在原處；墨水會溶解，跟著樣品一起移動'),
          tr('Pencil lines are thinner than ink lines', '鉛筆線比墨水線細'),
        ],
        answer: 2,
        feedback: [
          tr('That is not the reason. The line has to survive being soaked in solvent.', '這不是原因。這條線必須在被溶劑浸濕後仍然留著。'),
          tr('There is no reaction. The problem is that ink dissolves.', '不會發生反應。問題在於墨水會溶解。'),
          null,
          tr('Thickness is not the point. Think about what the solvent does to ink.', '粗細不是重點。想一想溶劑會對墨水造成什麼影響。'),
        ],
      },
      explain: tr('Ink is a mixture of soluble dyes, so an ink line would separate into coloured streaks and confuse the chromatogram.', '墨水是可溶性色素的混合物，所以墨水線會分離成一條條有顏色的痕跡，干擾層析結果。'),
    },
    spot('red', tr('red dye', '紅色色素'), 'R', 'p1', 'p2', {
      detail: tr('Dip a clean capillary tube in the dye and touch it briefly on the cross. Keep the spot **small**, about 2 mm across.', '用乾淨的毛細管沾取色素，在十字記號上輕點一下。色點要**小**，直徑約 2 mm。'),
      observe: tr('A small red spot on the baseline.', '起始線上有一個紅色小點。'),
      explain: tr('A small, concentrated spot gives sharp, separate spots later. A large one gives smeared streaks that overlap.', '色點小而濃，之後分離出來的色點才會清晰、分開。色點太大則會拖成互相重疊的條痕。'),
    }),
    spot('blue', tr('blue dye', '藍色色素'), 'B', 'p2', 'p3', {
      detail: tr('Use a fresh capillary tube for each sample so that the dyes are not mixed.', '每種樣品都要換一支新的毛細管，以免色素互相混合。'),
      observe: tr('A small blue spot next to the red one.', '紅色小點旁邊多了一個藍色小點。'),
    }),
    spot('yellow', tr('yellow dye', '黃色色素'), 'Y', 'p3', 'p4', { observe: tr('A small yellow spot on the third cross.', '第三個十字記號上有一個黃色小點。') }),
    spot('green', tr('green food colouring', '綠色食用色素'), 'G', 'p4', 'p5', {
      detail: tr('This is the sample you are investigating. Let all four spots dry before the paper goes near the solvent.', '這就是你要研究的樣品。等四個色點都乾了，才能讓濾紙接觸溶劑。'),
      observe: tr('A small green spot on the fourth cross. All four samples start from the same line.', '第四個十字記號上有一個綠色小點。四個樣品都從同一條線出發。'),
    }),
    {
      title: tr('Pour water into the beaker to a depth of 1 cm', '在燒杯中倒入深 1 cm 的水'),
      detail: tr('Food dyes are soluble in water, so water can be the solvent.', '食用色素可溶於水，所以可以用水當溶劑。'),
      hints: [tr('The solvent has to be shallow. Compare its depth with the height of the baseline.', '溶劑要淺。比較一下溶劑的深度和起始線的高度。')],
      action: { type: 'add', reagent: 'water', to: 'tank', amount: tr('1 cm depth', '深 1 cm') },
      effects: [{ on: 'tank', set: { level: 0.08, color: C.water }, over: 1 }],
      observe: tr('A shallow layer of water covers the bottom of the beaker.', '燒杯底部有一層淺淺的水。'),
    },
    {
      title: tr('Check the solvent level', '檢查溶劑的液面高度'),
      action: {
        type: 'choose',
        prompt: tr('When the paper stands in the beaker, where must the surface of the solvent be?', '濾紙立在燒杯中時，溶劑的液面必須在哪裡？'),
        options: [
          tr('Below the baseline, so the spots are not washed off into the beaker', '低於起始線，色點才不會被沖進燒杯裡'),
          tr('Exactly level with the baseline', '正好與起始線等高'),
          tr('Above the baseline, so the spots are properly wetted', '高於起始線，色點才能充分濕潤'),
          tr('It does not matter, as long as the paper touches the solvent', '都可以，只要濾紙碰到溶劑就好'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Any solvent touching the spots dissolves them into the pool at the bottom.', '溶劑只要直接碰到色點，就會把色點溶進杯底的溶劑中。'),
          tr('The dyes would dissolve straight into the solvent in the beaker instead of travelling up the paper.', '色素會直接溶進燒杯的溶劑裡，而不是沿著濾紙往上移動。'),
          tr('It matters a great deal: think about where the dyes would go if the spots were under the surface.', '這非常重要：想一想，如果色點在液面以下，色素會跑到哪裡去。'),
        ],
      },
      explain: tr('The solvent must reach the spots by soaking **up** through the paper, carrying the dyes with it.', '溶劑必須沿著濾紙**往上**滲到色點，帶著色素一起移動。'),
    },
    {
      title: tr('Stand the paper in the beaker', '把濾紙立在燒杯中'),
      detail: tr('Hang the paper from a splint laid across the rim so that it dips into the water without touching the sides of the beaker.', '把濾紙掛在橫放於杯口的木條上，讓濾紙下端浸入水中，但不碰到燒杯壁。'),
      action: { type: 'place', item: 'p5', at: 'tank', how: 'in' },
      observe: tr('The bottom edge of the paper is in the water. The baseline and the spots are above the surface.', '濾紙的底端浸在水中。起始線和色點都在液面以上。'),
      wrong: [{ if: 'add:water>p5', say: tr('Do not wet the spots directly. The solvent must soak up from the bottom edge.', '不要直接弄濕色點。溶劑必須從濾紙底端往上滲。') }],
    },
    {
      title: tr('Let the solvent rise up the paper', '讓溶劑沿著濾紙上升'),
      detail: tr('Do not move the beaker while the chromatogram runs.', '層析進行中不要移動燒杯。'),
      action: { type: 'wait', label: tr('Wait 15 minutes', '等待 15 分鐘') },
      effects: [
        { on: 'p5', set: { visible: 0 }, over: 0.15 },
        { on: 'paper', set: { visible: 1 }, over: 0.15 },
        { on: 'paper', set: { front: 0.8 }, over: 3.3, delay: 0.1, ease: 'out' },
      ],
      observe: tr('The solvent front creeps up the paper. Red moves a little, yellow further, blue furthest. The green spot splits into **two** spots, one yellow and one blue.', '溶劑前緣沿著濾紙慢慢上升。紅色移動得最少，黃色較遠，藍色最遠。綠色的色點分成**兩個**色點，一黃一藍。'),
      explain: tr('Each dye is carried at its own speed, so the dyes in a mixture are pulled apart.', '每種色素被帶動的速率不同，所以混合物中的色素會被分開。'),
      micro: {
        caption: tr('In the wet paper: Y particles are strongly attracted to the paper fibres and spend most of their time stuck (bottom). B particles stay dissolved in the moving solvent, so they are carried further.', '在濕濾紙中：Y 粒子與濾紙纖維的吸引力強，大部分時間都附著在上面（下方）。B 粒子則一直溶在移動的溶劑中，所以被帶得比較遠。'),
        species: dyes,
        init: { y: 8, b: 8 },
        sink: ['y'],
        speed: 1.2,
      },
    },
    {
      title: tr('Take the paper out and mark the solvent front in pencil', '取出濾紙，用鉛筆標出溶劑前緣'),
      detail: tr('Remove the paper before the solvent reaches the top edge, and mark the front straight away: it becomes invisible as the paper dries.', '在溶劑到達濾紙頂端之前取出濾紙，並立刻標出前緣的位置：濾紙一乾就看不見了。'),
      hints: [tr('To work out an Rf value you need two distances. One of them will vanish when the paper dries.', '計算 Rf 值需要兩個距離，其中一個在濾紙乾了之後就會消失。')],
      action: { type: 'use', tool: 'pencil', on: 'paper' },
      effects: swap('paper', 'gram'),
      observe: tr('The finished chromatogram, with the solvent front marked as a line near the top.', '完成的層析圖，靠近頂端的一條線標示出溶劑前緣。'),
      wrong: [{ if: 'use:pen>*', say: tr('Use the pencil again. Ink would run on the wet paper.', '還是要用鉛筆。墨水在濕濾紙上會暈開。') }],
    },
    {
      title: tr('Measure the chromatogram with a ruler', '用尺測量層析圖'),
      detail: tr('Click the chromatogram. Every distance is measured from the baseline, to the **centre** of a spot or to the solvent front.', '點一下層析圖。所有距離都從起始線量起，量到色點的**中心**或溶劑前緣。'),
      action: { type: 'measure', item: 'gram' },
      record: [
        { label: tr('Distance moved by solvent front', '溶劑前緣移動的距離'), value: FRONT, unit: 'cm' },
        { label: tr('Distance moved by red spot', '紅色色點移動的距離'), value: 2.4, unit: 'cm' },
        { label: tr('Distance moved by yellow spot', '黃色色點移動的距離'), value: 4.4, unit: 'cm' },
        { label: tr('Distance moved by blue spot', '藍色色點移動的距離'), value: 6.8, unit: 'cm' },
        { label: tr('Spots from G', 'G 分離出的色點'), value: tr('4.4 cm and 6.8 cm', '4.4 cm 和 6.8 cm') },
      ],
      observe: tr('Solvent front 8.0 cm. Red 2.4 cm, yellow 4.4 cm, blue 6.8 cm. The green colouring gave two spots, at 4.4 cm and 6.8 cm.', '溶劑前緣 8.0 cm。紅色 2.4 cm，黃色 4.4 cm，藍色 6.8 cm。綠色食用色素分離出兩個色點，分別在 4.4 cm 和 6.8 cm。'),
    },
    {
      title: tr('Calculate the Rf value of the yellow dye', '計算黃色色素的 Rf 值'),
      action: {
        type: 'input',
        prompt: tr('The yellow spot moved 4.4 cm and the solvent front moved 8.0 cm. What is the Rf value of the yellow dye?', '黃色色點移動了 4.4 cm，溶劑前緣移動了 8.0 cm。黃色色素的 Rf 值是多少？'),
        answer: (d) => d['Distance moved by yellow spot'] / d['Distance moved by solvent front'],
        tolerance: 0.02,
        solution: tr('Rf = distance moved by spot ÷ distance moved by solvent front = 4.4 ÷ 8.0 = 0.55. An Rf value has no units and is always less than 1.', 'Rf = 色點移動的距離 ÷ 溶劑前緣移動的距離 = 4.4 ÷ 8.0 = 0.55。Rf 值沒有單位，而且一定小於 1。'),
      },
      record: [{ label: tr('Rf of yellow dye', '黃色色素的 Rf 值'), value: 0.55 }],
    },
    {
      title: tr('Calculate the Rf value of the blue dye', '計算藍色色素的 Rf 值'),
      action: {
        type: 'input',
        prompt: tr('The blue spot moved 6.8 cm. What is the Rf value of the blue dye?', '藍色色點移動了 6.8 cm。藍色色素的 Rf 值是多少？'),
        answer: (d) => d['Distance moved by blue spot'] / d['Distance moved by solvent front'],
        tolerance: 0.02,
        solution: 'Rf = 6.8 ÷ 8.0 = 0.85.',
      },
      record: [{ label: tr('Rf of blue dye', '藍色色素的 Rf 值'), value: 0.85 }, { label: tr('Rf of red dye', '紅色色素的 Rf 值'), value: 0.3 }],
    },
    {
      title: tr('Identify the dyes in the green colouring', '鑑定綠色食用色素中的色素'),
      action: {
        type: 'choose',
        prompt: tr('The green colouring gave a yellow spot with Rf 0.55 and a blue spot with Rf 0.85. What does it contain?', '綠色食用色素分離出 Rf 值為 0.55 的黃色色點和 Rf 值為 0.85 的藍色色點。它含有什麼？'),
        options: [
          tr('A single green dye', '單一種綠色色素'),
          tr('The red dye and the blue dye', '紅色色素和藍色色素'),
          tr('All three dyes', '三種色素都有'),
          tr('The yellow dye and the blue dye', '黃色色素和藍色色素'),
        ],
        answer: 3,
        feedback: [
          tr('A single pure dye gives a single spot. The green colouring gave two.', '單一的純色素只會產生一個色點，綠色食用色素卻產生了兩個。'),
          tr('No spot from G lines up with the red dye at Rf 0.30.', 'G 的色點中，沒有一個和 Rf 值 0.30 的紅色色素對齊。'),
          tr('Only two spots appeared, and neither matches the red dye.', '只出現兩個色點，而且都和紅色色素不相符。'),
          null,
        ],
      },
      explain: tr('Its two spots match the yellow and blue reference dyes in both colour and Rf value, so the green colouring is a **mixture** of those two dyes.', '它的兩個色點在顏色和 Rf 值上都與作為對照的黃色、藍色色素相符，所以綠色食用色素是這兩種色素的**混合物**。'),
    },
    {
      title: tr('Explain why the dyes travel different distances', '說明色素移動距離不同的原因'),
      action: {
        type: 'choose',
        prompt: tr('Why did the blue dye travel further up the paper than the red dye?', '為什麼藍色色素在濾紙上移動得比紅色色素遠？'),
        options: [
          tr('The blue dye was spotted nearer to the solvent', '藍色色素點的位置離溶劑比較近'),
          tr('The blue dye is more soluble in the solvent and less strongly attracted to the paper', '藍色色素在溶劑中的溶解度較大，與濾紙的吸引力較弱'),
          tr('Blue dye particles are lighter, so they float higher', '藍色色素的粒子比較輕，所以浮得比較高'),
          tr('More blue dye was put on the paper', '濾紙上點的藍色色素比較多'),
        ],
        answer: 1,
        feedback: [
          tr('All four spots started on the same baseline.', '四個色點都從同一條起始線出發。'),
          null,
          tr('The dyes are not floating. They are carried along by the solvent as it moves through the paper.', '色素並不是浮上去的，而是被在濾紙中移動的溶劑帶著走。'),
          tr('The amount of dye changes the size of the spot, not its Rf value.', '色素的量只會改變色點的大小，不會改變 Rf 值。'),
        ],
      },
      explain: tr('How far a substance moves depends on the balance between its solubility in the mobile phase and its attraction to the stationary phase. A different solvent would give different Rf values.', '物質移動的距離，取決於它在移動相中的溶解度和它與固定相之間吸引力的相對大小。換用不同的溶劑，Rf 值也會不同。'),
    },
  ],
  wrong: [
    { if: 'add:red>tank', say: tr('The dyes are spotted onto the pencil line on the paper, not put into the solvent.', '色素要點在濾紙的鉛筆線上，不是加進溶劑裡。') },
    { if: 'add:blue>tank', say: tr('The dyes are spotted onto the pencil line on the paper, not put into the solvent.', '色素要點在濾紙的鉛筆線上，不是加進溶劑裡。') },
    { if: 'add:yellow>tank', say: tr('The dyes are spotted onto the pencil line on the paper, not put into the solvent.', '色素要點在濾紙的鉛筆線上，不是加進溶劑裡。') },
    { if: 'add:green>tank', say: tr('The dyes are spotted onto the pencil line on the paper, not put into the solvent.', '色素要點在濾紙的鉛筆線上，不是加進溶劑裡。') },
    { if: 'use:pen>*', say: tr('Never use ink on a chromatogram: it dissolves and runs. Use the pencil.', '層析濾紙上絕對不可用墨水筆：墨水會溶解並暈開。請用鉛筆。') },
    { if: 'drag:p*>tank', say: tr('The paper is not ready for the solvent yet. Finish the baseline, the four spots and the solvent first.', '濾紙還不能放進溶劑。先完成起始線、四個色點，並倒好溶劑。') },
  ],
  summary: [
    tr('Chromatography separates dissolved substances because each is shared differently between the moving solvent and the paper.', '層析能分離溶解的物質，是因為每種物質在移動的溶劑和濾紙之間的分配情形不同。'),
    tr('Draw the baseline in pencil, keep the spots small, and keep the solvent level **below** the baseline.', '用鉛筆畫起始線，色點要小，溶劑液面要**低於**起始線。'),
    tr('Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the baseline.', 'Rf = 色點移動的距離 ÷ 溶劑前緣移動的距離，兩者都從起始線量起。'),
    tr('A pure substance gives one spot. Spots with the same colour and Rf in the same solvent are the same substance: the green colouring is yellow dye plus blue dye.', '純物質只產生一個色點。在同一種溶劑中，顏色和 Rf 值都相同的色點是同一種物質：綠色食用色素就是黃色色素加藍色色素。'),
  ],
  cover: 10,
});
