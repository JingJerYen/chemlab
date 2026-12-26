// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const AQUA_CU = 'rgba(64,150,232,0.66)'; // [Cu(H2O)6]2+ in a test tube
const AQUA_CU_PALE = 'rgba(120,184,238,0.46)';
const GREEN_MIX = 'rgba(84,170,104,0.8)'; // blue aqua ion and yellow chloro complex together
const VIOLET_MIX = 'rgba(134,88,176,0.8)'; // pink and blue cobalt complexes together
const CO_PALE = 'rgba(232,122,154,0.56)';

/**
 * Particle view for chloride replacing water, as a dynamic equilibrium.
 * @returns {import('../../src/types').MicroDef}
 */
function chloro(metal, aquaColor, chloroColor, o) {
  return {
    caption: o.caption,
    species: {
      aq: { label: `${metal}^2+`, color: aquaColor, r: 12 },
      cl: { label: 'Cl^-', color: '#7ed957', r: 9 },
      mid: { label: `${metal}Cl2`, color: o.midColor, r: 14 },
      cx: { label: `${metal}Cl4^2-`, color: chloroColor, r: 17 },
    },
    init: o.init,
    rules: [
      { a: 'aq', b: 'cl', also: 'cl', out: ['mid'] },
      { a: 'mid', b: 'cl', also: 'cl', out: ['cx'] },
      { a: 'cx', out: ['mid', 'cl', 'cl'], rate: o.back },
      { a: 'mid', out: ['aq', 'cl', 'cl'], rate: o.back },
    ],
    speed: 1.2,
  };
}

/** @type {import('../../src/types').MicroDef} */
const AMMONIA_DROPS = {
  caption: tr('Each `Cu^2+` carries six water ligands. A little ammonia acts as a base: it takes `H^+` from two of them, and the uncharged hydroxide complex precipitates.', '每個 `Cu^2+` 帶有六個水配位基。少量的氨作為鹼：它從其中兩個水配位基奪走 `H^+`，不帶電的氫氧化物錯合物便沉澱出來。'),
  species: {
    cu: { label: 'Cu^2+', color: '#3f8cff', r: 12 },
    n: { label: 'NH3', color: '#b9c7ff', r: 9 },
    p: { label: 'Cu(OH)2', color: '#62b0ea', r: 16 },
    a: { label: 'NH4^+', color: '#ffcf8a', r: 10 },
  },
  init: { cu: 8 },
  rules: [{ a: 'cu', b: 'n', also: 'n', out: ['p', 'a', 'a'] }],
  sink: ['p'],
};

/** @type {import('../../src/types').MicroDef} */
const AMMONIA_EXCESS = {
  caption: tr('In excess ammonia, `NH3` molecules replace water ligands two at a time until four are bound: the deep blue `[Cu(NH3)4(H2O)2]^2+`.', '氨過量時，`NH3` 分子每次兩個地取代水配位基，直到接上四個：形成深藍色的 `[Cu(NH3)4(H2O)2]^2+`。'),
  species: {
    cu: { label: 'Cu^2+', color: '#3f8cff', r: 12 },
    n: { label: 'NH3', color: '#b9c7ff', r: 9 },
    d: { label: 'Cu(NH3)2', color: '#3560d8', r: 15 },
    am: { label: 'Cu(NH3)4', color: '#222cb0', r: 18 },
  },
  init: { cu: 6, n: 30 },
  rules: [
    { a: 'cu', b: 'n', also: 'n', out: ['d'] },
    { a: 'd', b: 'n', also: 'n', out: ['am'] },
  ],
  speed: 1.2,
};

export default defineExperiment({
  id: 'transition-metal-complexes',
  title: tr('Ligand exchange in copper and cobalt complexes', '銅與鈷錯離子的配位基交換'),
  subtitle: tr('Swap water ligands for ammonia and chloride, watch the colours change, then reverse them.', '把水配位基換成氨和氯離子，觀察顏色的變化，再讓反應逆向進行。'),
  level: 'adv',
  field: 'inorganic',
  topics: ['coordination', 'equilibrium'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Cx',
  objective: tr('Carry out ligand exchange reactions of the aqua complexes of copper(II) and cobalt(II) with ammonia and with chloride ions, and explain the colour changes in terms of the complexes formed, their coordination numbers and shapes.', '讓銅(II) 和鈷(II) 的水合錯離子分別與氨、氯離子進行配位基交換反應，並從生成的錯離子及其配位數、形狀來解釋顏色的變化。'),
  theory: [
    tr('In water a transition metal ion is a **complex**: a central ion bonded to **ligands** by coordinate bonds. Copper(II) sulfate solution is blue because of the octahedral `[Cu(H2O)6]^2+` ion; cobalt(II) solutions are pink because of `[Co(H2O)6]^2+`.', '在水中，過渡金屬離子是以**錯離子**的形式存在：中心離子以配位鍵與**配位基**結合。硫酸銅溶液呈藍色，是因為含有八面體的 `[Cu(H2O)6]^2+` 離子；鈷(II) 溶液呈粉紅色，是因為含有 `[Co(H2O)6]^2+`。'),
    tr('Other ligands can replace water: **ligand exchange**. Ammonia is about the same size as water and uncharged, so the coordination number stays at 6. Chloride ions are larger, so only four fit round the metal ion: the coordination number falls to 4 and the complex is tetrahedral.', '其他配位基可以取代水：這就是**配位基交換**。氨分子的大小與水相近，而且不帶電，所以配位數維持 6。氯離子比較大，金屬離子周圍只容得下四個：配位數降為 4，錯離子呈四面體。'),
    tr('A change of ligand, coordination number or shape changes the splitting of the d orbitals, and with it the colour of light absorbed. Each exchange is an equilibrium, so it can be pushed either way by changing concentrations.', '配位基、配位數或形狀改變時，d 軌域的分裂情形跟著改變，吸收的光的顏色也隨之不同。每個交換反應都是平衡，所以改變濃度就能讓它往任一方向移動。'),
    tr('Ammonia is also a base. A small amount removes `H^+` from water ligands and precipitates the neutral hydroxide `[Cu(H2O)4(OH)2]` before any exchange is seen.', '氨同時也是鹼。少量的氨會奪走水配位基上的 `H^+`，在看到任何配位基交換之前，先產生電中性的氫氧化物 `[Cu(H2O)4(OH)2]` 沉澱。'),
  ],
  equations: [
    '[Cu(H2O)6]^2+ + 2NH3 -> [Cu(H2O)4(OH)2](s) + 2NH4^+',
    '[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O',
    '[Cu(H2O)6]^2+ + 4Cl^- <=> [CuCl4]^2- + 6H2O',
    '[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O',
  ],
  safety: [
    tr('Concentrated hydrochloric acid is corrosive and gives off choking fumes: use it only in a fume cupboard, with gloves and goggles.', '濃鹽酸具腐蝕性，並會放出嗆人的煙霧：只能在抽氣櫃中使用，並戴上手套和護目鏡。'),
    tr('Cobalt(II) chloride is toxic, a skin and respiratory sensitiser and a suspected carcinogen. Wear gloves, use the smallest volume and do not pour it down the sink.', '氯化亞鈷有毒，是皮膚和呼吸道致敏物，也是疑似致癌物。戴上手套，使用最少的量，不可倒入水槽。'),
    tr('Ammonia solution is an irritant with a pungent vapour. Keep the bottle stoppered and do not sniff it directly.', '氨水具刺激性，蒸氣有刺鼻的氣味。瓶子要蓋好，不要直接聞。'),
    tr('Copper(II) salts are harmful and very toxic to aquatic life. Collect all residues for disposal.', '銅(II) 鹽有害，對水生生物毒性很強。所有殘餘物都要收集起來統一處理。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'cuso4', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '0.2 M', color: AQUA_CU, form: 'solution', hazards: ['harmful', 'environment'] },
    { id: 'cocl2', name: tr('Cobalt(II) chloride', '氯化亞鈷'), formula: 'CoCl2', conc: '0.2 M', color: C.co, form: 'solution', hazards: ['toxic', 'health', 'environment'] },
    { id: 'nh3', name: tr('Ammonia solution', '氨水'), formula: 'NH3', conc: '2 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'hclc', name: tr('Conc. hydrochloric acid', '濃鹽酸'), formula: 'HCl', conc: '11 M', color: C.acid, form: 'solution', hazards: ['corrosive'] },
    { id: 'h2so4', name: tr('Dilute sulfuric acid', '稀硫酸'), formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.4 M', color: C.base, form: 'drops', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 380, scale: 1.25, props: { slots: 3 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: tr('Tube 1', '試管 1') },
    { id: 't2', kind: 'testTube', on: 'rack', label: tr('Tube 2', '試管 2') },
    { id: 't3', kind: 'testTube', on: 'rack', label: tr('Tube 3', '試管 3') },
    { id: 'beaker', kind: 'beaker', x: 590, label: tr('Beaker of water', '裝水的燒杯'), state: { level: 0.45, color: C.water } },
  ],
  micro: { ...AMMONIA_DROPS, init: {} },
  steps: [
    {
      title: tr('Pour 3 mL of copper(II) sulfate solution into tube 1', '在試管 1 中倒入 3 mL 硫酸銅溶液'),
      detail: tr('A depth of about 3 cm is plenty. Small volumes leave room for the reagents you will add.', '液面高約 3 cm 就夠了。用量少，才有空間加入之後的試劑。'),
      action: { type: 'add', reagent: 'cuso4', to: 't1', amount: '3 mL' },
      effects: [{ on: 't1', set: { level: 0.3, color: AQUA_CU }, over: 0.8 }],
      observe: tr('A clear blue solution.', '澄清的藍色溶液。'),
      microAdd: { cu: 8 },
    },
    {
      title: tr('Pour 3 mL of copper(II) sulfate solution into tube 2', '在試管 2 中倒入 3 mL 硫酸銅溶液'),
      action: { type: 'add', reagent: 'cuso4', to: 't2', amount: '3 mL' },
      effects: [{ on: 't2', set: { level: 0.3, color: AQUA_CU }, over: 0.8 }],
      observe: tr('The same blue solution, ready for a different ligand.', '同樣的藍色溶液，準備用來與另一種配位基反應。'),
    },
    {
      title: tr('Identify the starting complex', '辨認起始的錯離子'),
      action: {
        type: 'choose',
        prompt: tr('Which species gives copper(II) sulfate solution its blue colour?', '硫酸銅溶液的藍色來自哪一種粒子？'),
        options: [
          tr('Bare `Cu^2+` ions with nothing attached', '沒有結合任何東西的裸 `Cu^2+` 離子'),
          tr('The sulfate ion, `SO4^2-`', '硫酸根離子 `SO4^2-`'),
          tr('The octahedral complex `[Cu(H2O)6]^2+`', '八面體錯離子 `[Cu(H2O)6]^2+`'),
          tr('The tetrahedral complex `[Cu(H2O)4]^2+`', '四面體錯離子 `[Cu(H2O)4]^2+`'),
        ],
        answer: 2,
        feedback: [
          tr('In solution the ion is never bare: water molecules bond to it. Anhydrous copper(II) sulfate, with no water ligands, is white.', '在溶液中，離子絕不會是裸露的：水分子會與它鍵結。不含水配位基的無水硫酸銅是白色的。'),
          tr('Sulfate is colourless: sodium sulfate solution has no colour.', '硫酸根是無色的：硫酸鈉溶液沒有顏色。'),
          null,
          tr('Six water molecules fit round `Cu^2+`, not four.', '`Cu^2+` 周圍可以容納六個水分子，不是四個。'),
        ],
      },
      explain: tr('Six water molecules each donate a lone pair to `Cu^2+`: coordination number 6, octahedral. The water ligands split the d orbitals, and the ion absorbs red and orange light.', '六個水分子各提供一對孤對電子給 `Cu^2+`：配位數為 6，呈八面體。水配位基使 d 軌域分裂，這個離子因此吸收紅光和橙光。'),
    },
    {
      title: tr('Add ammonia solution to tube 1, a few drops at a time', '在試管 1 中加入氨水，每次幾滴'),
      detail: tr('Add it dropwise and shake gently after each drop, so that you see every stage.', '逐滴加入，每加一滴就輕輕搖晃，這樣才能看到每一個階段。'),
      hints: [tr('The first change needs only a little ammonia. Do not flood the tube yet.', '第一個變化只需要少量的氨水。先不要一次加太多。')],
      action: { type: 'add', reagent: 'nh3', to: 't1', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 't1', set: { level: 0.34, turbidity: 0.9, turbidityColor: C.cuOH2 }, over: 0.8 },
        { on: 't1', set: { turbidity: 0.3, ppt: 0.8, pptColor: C.cuOH2, color: AQUA_CU_PALE }, over: 2.2, delay: 1 },
      ],
      observe: tr('A pale blue, jelly-like precipitate forms and slowly settles. The solution above it is paler.', '生成淡藍色的膠狀沉澱，並慢慢沉降。上層的溶液顏色變淡。'),
      equation: '[Cu(H2O)6]^2+ + 2NH3 -> [Cu(H2O)4(OH)2](s) + 2NH4^+',
      microAdd: { n: 12 },
      wrong: [{ if: 'add:naoh>t1', say: tr('Sodium hydroxide gives the same pale blue precipitate, but it would not dissolve in excess. Use ammonia, which can also act as a ligand.', '氫氧化鈉也會產生同樣的淡藍色沉澱，但過量時沉澱不會溶解。請使用氨水，因為氨還能作為配位基。') }],
    },
    {
      title: tr('Interpret the precipitate', '解釋沉澱的成因'),
      action: {
        type: 'choose',
        prompt: tr('What has the ammonia done in forming the pale blue precipitate?', '形成淡藍色沉澱時，氨做了什麼？'),
        options: [
          tr('Replaced all six water ligands', '取代了全部六個水配位基'),
          tr('Acted as a base, removing `H^+` from two water ligands', '作為鹼，奪走兩個水配位基上的 `H^+`'),
          tr('Reduced `Cu^2+` to copper metal', '把 `Cu^2+` 還原成金屬銅'),
          tr('Replaced four water ligands', '取代了四個水配位基'),
        ],
        answer: 1,
        feedback: [
          tr('Six ammonia ligands only bind in very concentrated or liquid ammonia, and that complex would be soluble.', '只有在濃度極高的氨水或液態氨中，才會接上六個氨配位基，而且那種錯離子可溶於水。'),
          null,
          tr('Copper metal is pink-brown, and ammonia is not acting as a reducing agent here.', '金屬銅是紅棕色的，而且氨在這裡並不是還原劑。'),
          tr('That is what happens next, with excess ammonia, and the product is soluble.', '那是下一步加入過量氨水時發生的事，而且產物可溶於水。'),
        ],
      },
      explain: tr('Losing two `H^+` ions leaves a complex with no overall charge, `[Cu(H2O)4(OH)2]`. Uncharged complexes are insoluble, so it precipitates. This is an acid-base reaction, not ligand exchange.', '失去兩個 `H^+` 離子後，剩下的錯合物 `[Cu(H2O)4(OH)2]` 整體不帶電。不帶電的錯合物不溶於水，所以沉澱出來。這是酸鹼反應，不是配位基交換。'),
    },
    {
      title: tr('Add excess ammonia solution to tube 1', '在試管 1 中加入過量的氨水'),
      detail: tr('Keep adding, with shaking, until there is no further change.', '邊加邊搖晃，一直加到不再有變化為止。'),
      action: { type: 'add', reagent: 'nh3', to: 't1', amount: tr('about 3 mL', '約 3 mL'), mode: 'pour' },
      effects: [
        { on: 't1', set: { level: 0.58, color: C.cuAmmine, stir: 0.7 }, over: 1.2 },
        { on: 't1', set: { ppt: 0, turbidity: 0 }, over: 1.6, delay: 0.4 },
        { on: 't1', set: { stir: 0 }, over: 0.6, delay: 2 },
      ],
      observe: tr('The precipitate dissolves to give a clear, intense **deep royal blue** solution.', '沉澱溶解，得到澄清、顏色很濃的**深寶藍色**溶液。'),
      equation: '[Cu(H2O)6]^2+ + 4NH3 <=> [Cu(NH3)4(H2O)2]^2+ + 4H2O',
      explain: tr('Now ammonia acts as a ligand. Four `NH3` molecules take the place of water ligands (the equation shows the overall change from the aqua ion). The complex is charged again, so the precipitate dissolves.', '現在氨作為配位基。四個 `NH3` 分子取代了水配位基（方程式表示的是從水合離子開始的總變化）。錯離子又帶電了，所以沉澱溶解。'),
      micro: AMMONIA_EXCESS,
    },
    {
      title: tr('State the coordination number', '寫出配位數'),
      detail: tr('Count the coordinate bonds to the copper ion in `[Cu(NH3)4(H2O)2]^2+`.', '數一數 `[Cu(NH3)4(H2O)2]^2+` 中與銅離子形成的配位鍵數目。'),
      action: {
        type: 'input',
        prompt: tr('What is the coordination number of copper in `[Cu(NH3)4(H2O)2]^2+`?', '`[Cu(NH3)4(H2O)2]^2+` 中銅的配位數是多少？'),
        answer: 6,
        tolerance: 0.01,
        solution: tr('Four ammonia ligands and two water ligands each form one coordinate bond: 4 + 2 = 6. The shape is still (distorted) octahedral, because `NH3` and `H2O` are similar in size and both uncharged, so the overall charge stays 2+.', '四個氨配位基和兩個水配位基各形成一個配位鍵：4 + 2 = 6。形狀仍是（變形的）八面體，因為 `NH3` 和 `H2O` 大小相近；兩者都不帶電，所以總電荷仍為 2+。'),
      },
    },
    {
      title: tr('Add concentrated hydrochloric acid to tube 2', '在試管 2 中加入濃鹽酸'),
      detail: tr('Work in the fume cupboard. Add about 3 mL slowly down the side of the tube. The acid is simply a very concentrated source of chloride ions.', '在抽氣櫃中操作。沿著試管壁慢慢加入約 3 mL。濃鹽酸在這裡只是濃度很高的氯離子來源。'),
      hints: [tr('A different ligand this time: chloride. A high concentration is needed to push the equilibrium over.', '這次換一種配位基：氯離子。濃度要夠高，才能把平衡推過去。')],
      safety: tr('Concentrated hydrochloric acid: fume cupboard, gloves, goggles.', '濃鹽酸：抽氣櫃、手套、護目鏡。'),
      action: { type: 'add', reagent: 'hclc', to: 't2', amount: tr('about 3 mL', '約 3 mL') },
      effects: [
        { on: 't2', set: { level: 0.44, color: GREEN_MIX, vapor: 0.25, vaporColor: C.whiteSmoke }, over: 1 },
        { on: 't2', set: { level: 0.58, color: C.cuCl4 }, over: 1.4, delay: 1 },
        { on: 't2', set: { vapor: 0 }, over: 0.6, delay: 1.6 },
      ],
      observe: tr('The blue solution turns green and then **yellow-green**. The acid fumes slightly in moist air.', '藍色溶液先變綠，再變成**黃綠色**。濃鹽酸在潮濕的空氣中微微冒出白霧。'),
      equation: '[Cu(H2O)6]^2+ + 4Cl^- <=> [CuCl4]^2- + 6H2O',
      explain: tr('Green is the mixture of blue `[Cu(H2O)6]^2+` and yellow `[CuCl4]^2-` part of the way across. More chloride pushes the equilibrium further to the right.', '綠色是反應進行到一半時，藍色的 `[Cu(H2O)6]^2+` 和黃色的 `[CuCl4]^2-` 混合的結果。氯離子越多，平衡越向右移動。'),
      micro: chloro('Cu', '#3f8cff', '#a8c83e', {
        caption: tr('With chloride in large excess, `Cl^-` ions replace the water ligands. Complexes still break up now and then, but they soon re-form: a dynamic equilibrium that lies to the right.', '氯離子大幅過量時，`Cl^-` 離子取代水配位基。錯離子偶爾還是會解離，但很快又重新形成：這是偏向右邊的動態平衡。'),
        midColor: '#4fae78', init: { aq: 6, cl: 30 }, back: 0.03,
      }),
      wrong: [{ if: 'add:hclc>t1', say: tr('Tube 1 is for the reactions with ammonia. The concentrated acid goes into tube 2.', '試管 1 是用來做氨水的反應。濃鹽酸要加在試管 2。') }],
    },
    {
      title: tr('Describe the chloro complex', '描述氯錯離子'),
      action: {
        type: 'choose',
        prompt: tr('What are the coordination number and shape of `[CuCl4]^2-`, and why?', '`[CuCl4]^2-` 的配位數和形狀是什麼？為什麼？'),
        options: [
          tr('6, octahedral: the coordination number of copper never changes', '6，八面體：銅的配位數永遠不變'),
          tr('4, square planar: chloride ions repel each other into one plane', '4，平面四邊形：氯離子互相排斥而排在同一平面上'),
          tr('2, linear: only two chloride ions can reach the copper ion', '2，直線形：只有兩個氯離子能接近銅離子'),
          tr('4, tetrahedral: chloride ions are larger than water molecules, so only four fit', '4，四面體：氯離子比水分子大，所以只容得下四個'),
        ],
        answer: 3,
        feedback: [
          tr('The formula shows four ligands. Coordination number depends on the size of the ligand.', '化學式顯示有四個配位基。配位數取決於配位基的大小。'),
          tr('Four is right, but four bulky ligands get furthest apart in a tetrahedron.', '4 是對的，但四個體積大的配位基排成四面體時，彼此距離最遠。'),
          tr('The formula shows four chloride ligands.', '化學式顯示有四個氯配位基。'),
          null,
        ],
      },
      explain: tr('Larger ligand, fewer of them: the coordination number changes from 6 to 4 and the shape from octahedral to tetrahedral. The overall charge changes too: (2+) + 4(1−) = 2−.', '配位基越大，能接上的數目越少：配位數由 6 變為 4，形狀由八面體變為四面體。總電荷也改變了：(2+) + 4(1−) = 2−。'),
    },
    {
      title: tr('Pour 3 mL of cobalt(II) chloride solution into tube 3', '在試管 3 中倒入 3 mL 氯化亞鈷溶液'),
      action: { type: 'add', reagent: 'cocl2', to: 't3', amount: '3 mL' },
      effects: [{ on: 't3', set: { level: 0.3, color: C.co }, over: 0.8 }],
      observe: tr('A clear pink solution: the octahedral `[Co(H2O)6]^2+` ion.', '澄清的粉紅色溶液：八面體的 `[Co(H2O)6]^2+` 離子。'),
      wrong: [{ if: 'add:cuso4>t3', say: tr('Tube 3 is for cobalt. Use the pink cobalt(II) chloride solution.', '試管 3 是用來做鈷的實驗。請使用粉紅色的氯化亞鈷溶液。') }],
    },
    {
      title: tr('Add concentrated hydrochloric acid to tube 3', '在試管 3 中加入濃鹽酸'),
      detail: tr('In the fume cupboard again, about 3 mL, slowly.', '同樣在抽氣櫃中，慢慢加入約 3 mL。'),
      safety: tr('Concentrated hydrochloric acid: fume cupboard, gloves, goggles.', '濃鹽酸：抽氣櫃、手套、護目鏡。'),
      action: { type: 'add', reagent: 'hclc', to: 't3', amount: tr('about 3 mL', '約 3 mL') },
      effects: [
        { on: 't3', set: { level: 0.44, color: VIOLET_MIX, vapor: 0.25, vaporColor: C.whiteSmoke }, over: 1 },
        { on: 't3', set: { level: 0.58, color: C.coCl4 }, over: 1.4, delay: 1 },
        { on: 't3', set: { vapor: 0 }, over: 0.6, delay: 1.6 },
      ],
      observe: tr('The pink solution turns violet, then a strong **blue**.', '粉紅色溶液先變成紫色，再變成很深的**藍色**。'),
      equation: '[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O',
      explain: tr('The same change as with copper: octahedral, 6-coordinate `[Co(H2O)6]^2+` becomes tetrahedral, 4-coordinate `[CoCl4]^2-`.', '與銅的變化相同：八面體、6 配位的 `[Co(H2O)6]^2+` 變成四面體、4 配位的 `[CoCl4]^2-`。'),
      micro: chloro('Co', '#e25c84', '#1e52cc', {
        caption: tr('Chloride replaces water round `Co^2+`. The pink aqua ion and the blue chloro complex are in dynamic equilibrium.', '氯離子取代 `Co^2+` 周圍的水。粉紅色的水合離子與藍色的氯錯離子處於動態平衡。'),
        midColor: '#8658b0', init: { aq: 6, cl: 30 }, back: 0.03,
      }),
    },
    {
      title: tr('Pour tube 2 into the beaker of water', '將試管 2 的溶液倒入裝水的燒杯'),
      detail: tr('A large volume of water lowers the chloride concentration a great deal.', '大量的水會使氯離子的濃度大幅降低。'),
      hints: [tr('Ligand exchange is an equilibrium. What happens if the chloride is diluted?', '配位基交換是一種平衡。氯離子被稀釋後會怎麼樣？')],
      action: { type: 'pour', from: 't2', to: 'beaker' },
      effects: [
        { on: 't2', set: { level: 0 }, over: 0.7 },
        { on: 'beaker', set: { level: 0.56, color: C.cuCl4 }, over: 0.5 },
        { on: 'beaker', set: { color: AQUA_CU_PALE, stir: 0.6 }, over: 1.2, delay: 0.5 },
        { on: 'beaker', set: { stir: 0 }, over: 0.6, delay: 1.8 },
      ],
      observe: tr('The yellow-green colour vanishes as it mixes with the water, leaving a pale blue solution.', '與水混合後，黃綠色消失，剩下淡藍色的溶液。'),
      equation: '[CuCl4]^2- + 6H2O <=> [Cu(H2O)6]^2+ + 4Cl^-',
      micro: chloro('Cu', '#3f8cff', '#a8c83e', {
        caption: tr('After dilution there are few `Cl^-` ions about. When a chloro complex breaks up it rarely re-forms, so water ligands take over again.', '稀釋後，周圍的 `Cl^-` 離子很少。氯錯離子解離後很難再重新形成，所以水配位基又佔了上風。'),
        midColor: '#4fae78', init: { cx: 5, mid: 1, cl: 2 }, back: 0.3,
      }),
      wrong: [{ if: 'add:water>t2', say: tr('A few millilitres of water in the tube is not enough. Pour the tube into the beaker of water for a large dilution.', '在試管裡加幾毫升的水是不夠的。請把試管的溶液倒入裝水的燒杯，才能大幅稀釋。') }],
    },
    {
      title: tr('Fill tube 3 with deionised water', '用去離子水加滿試管 3'),
      detail: tr('Add water until the tube is nearly full, then mix.', '加水到試管快滿，然後混合均勻。'),
      action: { type: 'add', reagent: 'water', to: 't3', amount: tr('to fill', '加滿') },
      effects: [
        { on: 't3', set: { level: 0.76, color: VIOLET_MIX }, over: 0.9 },
        { on: 't3', set: { level: 0.94, color: CO_PALE }, over: 1.3, delay: 0.9 },
      ],
      observe: tr('The blue changes through violet back to pink.', '藍色經過紫色，變回粉紅色。'),
      equation: '[CoCl4]^2- + 6H2O <=> [Co(H2O)6]^2+ + 4Cl^-',
    },
    {
      title: tr('Add dilute sulfuric acid to tube 1 until the colour changes', '在試管 1 中加入稀硫酸，直到顏色改變'),
      detail: tr('Add the acid dropwise with shaking. Acid removes free ammonia from the equilibrium by turning it into `NH4^+`, which has no lone pair and cannot act as a ligand.', '逐滴加入稀硫酸，並搖晃試管。酸把游離的氨變成 `NH4^+`，使它從平衡中移除；`NH4^+` 沒有孤對電子，不能作為配位基。'),
      hints: [tr('To reverse this exchange you must lower the concentration of free `NH3`. What reacts with a base?', '要讓這個交換反應逆向進行，就必須降低游離 `NH3` 的濃度。什麼物質會與鹼反應？')],
      action: { type: 'add', reagent: 'h2so4', to: 't1', amount: tr('about 3 mL', '約 3 mL'), mode: 'pour' },
      effects: [
        { on: 't1', set: { level: 0.74, color: AQUA_CU, turbidity: 0.5, turbidityColor: C.cuOH2 }, over: 1.1 },
        { on: 't1', set: { level: 0.9, color: AQUA_CU_PALE, turbidity: 0 }, over: 1.3, delay: 1.1 },
      ],
      observe: tr('The deep blue fades. A pale blue cloudiness appears for a moment, then clears to leave the original pale blue solution.', '深藍色褪去。溶液短暫出現淡藍色的混濁，隨後變澄清，回到原來的淡藍色溶液。'),
      equation: ['NH3(aq) + H^+(aq) -> NH4^+(aq)', '[Cu(NH3)4(H2O)2]^2+ + 4H2O <=> [Cu(H2O)6]^2+ + 4NH3'],
      wrong: [{ if: 'add:hclc>t1', say: tr('Concentrated hydrochloric acid would bring chloride ligands into play as well. Use the dilute sulfuric acid.', '濃鹽酸會把氯配位基也牽扯進來。請使用稀硫酸。') }],
    },
    {
      title: tr('Explain the reversals', '解釋反應為何能逆轉'),
      action: {
        type: 'choose',
        prompt: tr('Adding water turned `[CuCl4]^2-` and `[CoCl4]^2-` back into the aqua ions. What is the best explanation?', '加水後，`[CuCl4]^2-` 和 `[CoCl4]^2-` 變回水合離子。下列哪一個解釋最恰當？'),
        options: [
          tr('Lowering the `Cl^-` concentration shifts the ligand exchange equilibrium towards the aqua complex', '降低 `Cl^-` 的濃度，使配位基交換的平衡向水合錯離子的方向移動'),
          tr('Water is a stronger acid than hydrochloric acid', '水是比鹽酸更強的酸'),
          tr('The chloro complexes are insoluble in water', '氯錯離子不溶於水'),
          tr('Dilution cools the solution and the reaction is exothermic', '稀釋使溶液降溫，而這個反應是放熱反應'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Acid strength is not involved: the chloride ions are doing the chemistry, not the `H^+`.', '這與酸的強弱無關：起作用的是氯離子，不是 `H^+`。'),
          tr('No precipitate formed. The complexes changed, they did not come out of solution.', '並沒有產生沉澱。錯離子只是改變了，並沒有從溶液中析出。'),
          tr('Temperature does shift these equilibria, but dilution alone explains what you saw.', '溫度確實會使這些平衡移動，但光是稀釋就足以解釋你看到的現象。'),
        ],
      },
      explain: tr('Each exchange is reversible. By Le Chatelier’s principle, removing chloride (by dilution) or ammonia (by adding acid) moves the equilibrium back towards `[M(H2O)6]^2+`. The colour tells you which complex is present.', '每個交換反應都是可逆的。根據勒沙特列原理，移除氯離子（稀釋）或移除氨（加酸），平衡就會向 `[M(H2O)6]^2+` 的方向移回去。從顏色就能知道溶液中是哪一種錯離子。'),
    },
  ],
  wrong: [
    { if: 'add:nh3>t2', say: tr('Ammonia is for tube 1. Tube 2 is for the reaction with chloride ions.', '氨水是給試管 1 用的。試管 2 是用來與氯離子反應的。') },
    { if: 'add:nh3>t3', say: tr('Ammonia is for tube 1 only in this experiment.', '本實驗中，氨水只用在試管 1。') },
    { if: 'add:naoh>*', say: tr('Sodium hydroxide is not needed. It can only act as a base here, not as a ligand that dissolves the precipitate.', '不需要用氫氧化鈉。它在這裡只能作為鹼，不能作為使沉澱溶解的配位基。') },
    { if: 'add:*>beaker', say: tr('Leave the beaker of water as it is until you need it for dilution.', '裝水的燒杯先不要動，等到要稀釋時再用。') },
  ],
  summary: [
    tr('`[Cu(H2O)6]^2+` is blue and octahedral. A little ammonia precipitates pale blue `[Cu(H2O)4(OH)2]`; excess gives deep blue `[Cu(NH3)4(H2O)2]^2+`.', '`[Cu(H2O)6]^2+` 呈藍色，為八面體。少量氨水使淡藍色的 `[Cu(H2O)4(OH)2]` 沉澱；過量時生成深藍色的 `[Cu(NH3)4(H2O)2]^2+`。'),
    tr('Concentrated chloride gives yellow-green `[CuCl4]^2-` and blue `[CoCl4]^2-`: coordination number 4, tetrahedral, because `Cl^-` is larger than water.', '高濃度的氯離子生成黃綠色的 `[CuCl4]^2-` 和藍色的 `[CoCl4]^2-`：配位數為 4，呈四面體，因為 `Cl^-` 比水大。'),
    tr('Ammonia and water are similar in size and uncharged, so that exchange keeps coordination number 6.', '氨和水大小相近，而且都不帶電，所以這個交換反應的配位數維持 6。'),
    tr('Ligand exchange reactions are equilibria: diluting the chloride or neutralising the ammonia reverses them.', '配位基交換反應都是平衡：稀釋氯離子或中和氨，都能使反應逆轉。'),
  ],
  cover: 11,
});
