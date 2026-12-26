// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const H = { label: 'H^+', color: '#ff6b5e', r: 8 };
const CL = { label: 'Cl^-', color: '#7ed957', r: 12 };
const W = { label: 'H2O', color: '#dfefff', r: 8 };
const LITMUS_BLUE = '#3f6fd6';
const MNO2_SUSPENSION = '#3a2c24';

/**
 * Particle view of hydrogen peroxide, without and with the catalyst.
 * @param {boolean} catalyst
 * @returns {import('../../src/types').MicroDef}
 */
function peroxideView(catalyst) {
  return {
    caption: catalyst
      ? tr('On the surface of a `MnO2` particle two `H2O2` molecules break down at once. The `MnO2` comes out unchanged and is used again and again.', '在 `MnO2` 顆粒的表面，兩個 `H2O2` 分子同時分解。`MnO2` 本身沒有改變，可以一再重複作用。')
      : tr('Hydrogen peroxide molecules break down by themselves only very rarely: `2H2O2 -> 2H2O + O2`.', '過氧化氫分子自行分解的機會非常小：`2H2O2 -> 2H2O + O2`。'),
    species: {
      hp: { label: 'H2O2', color: '#8fd0ff', r: 12 },
      w: W,
      o2: { label: 'O2', color: '#ff8f8f', r: 11 },
      cat: { label: 'MnO2', color: '#5a4a40', r: 15 },
    },
    init: catalyst ? { hp: 18, cat: 4 } : { hp: 18 },
    rules: catalyst
      ? [{ a: 'hp', b: 'cat', also: 'hp', out: ['cat', 'w', 'w', 'o2'] }]
      : [{ a: 'hp', b: 'hp', out: ['w', 'w', 'o2'], p: 0.01 }],
    rise: ['o2'],
  };
}

/**
 * Particle view of ammonium ions meeting hydroxide ions, cold or warm.
 * @param {boolean} warm
 * @returns {import('../../src/types').MicroDef}
 */
function ammoniaView(warm) {
  return {
    caption: warm
      ? tr('Warming speeds the particles up and drives the ammonia out of solution: `NH3` molecules escape as gas.', '加熱使粒子運動變快，把氨趕出溶液：`NH3` 分子以氣體的形式逸出。')
      : tr('An `OH^-` ion takes an `H^+` from an `NH4^+` ion, leaving an ammonia molecule and water. In the cold most of the ammonia stays dissolved.', '`OH^-` 從 `NH4^+` 奪走一個 `H^+`，產生氨分子和水。溫度低時，大部分的氨仍溶在水中。'),
    species: {
      nh4: { label: 'NH4^+', color: '#ffb86b', r: 12 },
      oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
      nh3: { label: 'NH3', color: '#b8f0c8', r: 11 },
      w: W,
      na: { label: 'Na^+', color: '#b9a6e8', r: 9 },
      cl: CL,
    },
    init: warm ? { nh4: 5, oh: 5, nh3: 3, w: 3, na: 8, cl: 8 } : { nh4: 8, oh: 8, na: 8, cl: 8 },
    rules: [{ a: 'nh4', b: 'oh', out: ['nh3', 'w'], p: warm ? 1 : 0.25 }],
    rise: warm ? ['nh3'] : [],
    speed: warm ? 1.8 : 1,
  };
}

export default defineExperiment({
  id: 'gas-tests',
  title: tr('Making and testing four gases', '四種氣體的製備與檢驗'),
  subtitle: tr('Prepare hydrogen, oxygen, carbon dioxide and ammonia, and identify each with its standard test.', '製備氫氣、氧氣、二氧化碳和氨氣，並用標準方法逐一檢驗。'),
  level: 'hs',
  field: 'general',
  topics: ['gases', 'qualitative-analysis'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Gs',
  objective: tr('Make small amounts of hydrogen, oxygen, carbon dioxide and ammonia and carry out the standard laboratory test that identifies each gas.', '製備少量的氫氣、氧氣、二氧化碳和氨氣，並進行實驗室中檢驗各種氣體的標準方法。'),
  theory: [
    tr('Many gases are colourless and have no smell, so each is identified by a **chemical test** that only that gas gives.', '許多氣體無色又無味，所以要靠只有該氣體才會出現的**化學檢驗**來辨認。'),
    tr('**Hydrogen** burns with a squeaky pop when a burning splint is held at the mouth of the tube. **Oxygen** relights a glowing splint, because things burn much faster in pure oxygen than in air.', '把點燃的木條移到管口，**氫氣**會燃燒並發出尖銳的爆鳴聲。**氧氣**能使餘燼木條復燃，因為物質在純氧中燃燒得比在空氣中快得多。'),
    tr('**Carbon dioxide** turns limewater (calcium hydroxide solution) milky, because insoluble calcium carbonate forms. **Ammonia** is the only common alkaline gas: it turns damp red litmus paper blue.', '**二氧化碳**能使澄清石灰水（氫氧化鈣溶液）變混濁，因為產生了難溶的碳酸鈣。**氨氣**是唯一常見的鹼性氣體：它能使潤濕的紅色石蕊試紙變藍。'),
    tr('Each gas is made here by a reaction you will meet again: metal + acid, the catalysed decomposition of hydrogen peroxide, carbonate + acid, and ammonium salt + alkali.', '這裡製備每種氣體所用的反應，你以後還會再遇到：金屬 + 酸、過氧化氫的催化分解、碳酸鹽 + 酸，以及銨鹽 + 鹼。'),
  ],
  equations: [
    'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
    '2H2O2(aq) -> 2H2O(l) + O2(g)',
    'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)',
    'NH4Cl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l) + NH3(g)',
  ],
  safety: [
    tr('Hydrogen is extremely flammable: test only a flask-mouth quantity and keep the splint away until you are ready.', '氫氣極易燃：只能檢驗瓶口的少量氣體；準備好之前，木條要拿遠。'),
    tr('Hydrogen peroxide and sodium hydroxide solutions are irritants and are harmful to eyes. Manganese(IV) oxide is harmful: do not raise dust.', '過氧化氫和氫氧化鈉溶液具刺激性，會傷害眼睛。二氧化錳有害：不要揚起粉塵。'),
    tr('Ammonia gas is toxic and irritates the eyes and lungs. Make only a little, warm gently and never smell it directly at the mouth of the tube.', '氨氣有毒，會刺激眼睛和肺部。只能製備少量，加熱要溫和，絕對不可在管口直接聞。'),
    tr('Tie back long hair before using splints or the burner. Point the tube away from people while warming it.', '使用木條或本生燈之前，先把長髮綁好。加熱時，管口不可對著人。'),
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '2 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'h2o2', name: tr('Hydrogen peroxide', '過氧化氫'), formula: 'H2O2', conc: '6 %', color: C.water, form: 'solution', hazards: ['irritant'] },
    { id: 'mno2', name: tr('Manganese(IV) oxide', '二氧化錳'), formula: 'MnO2', color: C.mno2, form: 'powder', hazards: ['harmful'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '0.4 M', color: C.base, form: 'solution', hazards: ['irritant'] },
  ],
  tools: [
    'splint-lit',
    'splint-glow',
    { id: 'bung', name: tr('Bung and delivery tube', '橡皮塞與導管'), icon: 'stopper' },
    { id: 'litmus-red', name: tr('Damp red litmus', '潤濕的紅色石蕊試紙'), icon: 'litmus-red' },
    { id: 'litmus-blue', name: tr('Damp blue litmus', '潤濕的藍色石蕊試紙'), icon: 'litmus-blue' },
    'lighter',
  ],
  scene: [
    { id: 'fA', kind: 'flask', x: 130, scale: 0.72, label: tr('Flask A', '錐形瓶 A'), state: { label: tr('A: zinc', 'A：鋅'), solid: 0.4, solidKind: 'granules', solidColor: C.zinc } },
    { id: 'fB', kind: 'flask', x: 260, scale: 0.72, label: tr('Flask B', '錐形瓶 B') },
    { id: 'fC', kind: 'flask', x: 390, scale: 0.72, label: tr('Flask C', '錐形瓶 C'), state: { label: tr('C: marble', 'C：大理石'), solid: 0.45, solidKind: 'chunks', solidColor: C.marble } },
    { id: 'lime', kind: 'beaker', x: 510, scale: 0.55, label: tr('Limewater', '澄清石灰水'), state: { level: 0.6, color: C.water } },
    { id: 'dt', kind: 'tube', props: { from: 'fC', to: 'lime' }, state: { visible: 0 } },
    { id: 'stand', kind: 'stand', x: 720, scale: 0.8, props: { clampY: 340 } },
    { id: 'burner', kind: 'burner', x: 662, label: tr('Burner', '本生燈') },
    { id: 'tD', kind: 'boilingTube', on: 'stand', state: { solid: 0.4, solidKind: 'powder', solidColor: C.white } },
  ],
  micro: {
    caption: tr('Flask A holds zinc metal. Acid will bring `H^+` ions.', '錐形瓶 A 裝有金屬鋅。加入的酸會帶來 `H^+`。'),
    species: {
      zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
      h: H,
      cl: CL,
      zn2: { label: 'Zn^2+', color: '#cfd8e2', r: 10 },
      h2: { label: 'H2', color: '#f2f4f8', r: 9 },
    },
    init: {},
    lattice: [{ species: 'zn', rows: 2, cols: 7 }],
    rules: [{ a: 'zn', b: 'h', also: 'h', out: ['zn2', 'h2'], p: 0.5 }],
    rise: ['h2'],
  },
  steps: [
    {
      title: tr('Hydrogen: pour 20 mL of dilute hydrochloric acid onto the zinc in flask A', '氫氣：將 20 mL 稀鹽酸倒在錐形瓶 A 的鋅粒上'),
      action: { type: 'add', reagent: 'hcl', to: 'fA', amount: '20 mL' },
      effects: [
        { on: 'fA', set: { level: 0.3, color: C.acid }, over: 0.8 },
        { on: 'fA', set: { bubbles: 0.55 }, over: 1, delay: 0.5 },
      ],
      observe: tr('Steady fizzing: bubbles of a colourless gas stream off the zinc.', '穩定地冒泡：鋅粒表面不斷冒出無色氣體的氣泡。'),
      equation: 'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)',
      explain: tr('Metal + acid → salt + hydrogen. The gas is less dense than air, so it collects in the neck and escapes upwards.', '金屬 + 酸 → 鹽 + 氫氣。這種氣體的密度比空氣小，所以會聚集在瓶頸並向上逸出。'),
      microAdd: { h: 12, cl: 12 },
    },
    {
      title: tr('Choose the test for the gas in flask A', '選擇錐形瓶 A 中氣體的檢驗方法'),
      action: {
        type: 'choose',
        prompt: tr('Zinc is reacting with an acid. Which gas do you expect, and which test will show it?', '鋅正在與酸反應。你預期產生的是哪一種氣體？要用什麼方法檢驗？'),
        options: [
          tr('Oxygen: a glowing splint relights', '氧氣：餘燼木條復燃'),
          tr('Hydrogen: a burning splint gives a squeaky pop', '氫氣：點燃的木條使它發出尖銳的爆鳴聲'),
          tr('Carbon dioxide: limewater turns milky', '二氧化碳：澄清石灰水變混濁'),
          tr('Ammonia: damp red litmus turns blue', '氨氣：潤濕的紅色石蕊試紙變藍'),
        ],
        answer: 1,
        feedback: [
          tr('Oxygen is not a product of a metal reacting with an acid.', '金屬與酸反應不會產生氧氣。'),
          null,
          tr('Carbon dioxide comes from carbonates. There is no carbon in zinc or hydrochloric acid.', '二氧化碳來自碳酸鹽。鋅和鹽酸中都沒有碳。'),
          tr('Ammonia contains nitrogen, and there is none in this flask.', '氨含有氮，而這個錐形瓶裡沒有氮。'),
        ],
      },
      explain: tr('Metal + acid gives hydrogen, and hydrogen is tested with a flame.', '金屬 + 酸產生氫氣，而氫氣要用火焰檢驗。'),
    },
    {
      title: tr('Hold a burning splint at the mouth of flask A', '把點燃的木條移到錐形瓶 A 的瓶口'),
      detail: tr('Bring the flame to the mouth of the flask. Do not drop the splint in.', '把火焰移到瓶口即可，不要讓木條掉進瓶裡。'),
      action: { type: 'use', tool: 'splint-lit', on: 'fA' },
      effects: [
        { on: 'fA', set: { fire: 0.3, fireColor: '#ffd9a0' }, over: 0.12 },
        { flash: '#fff3d6' },
        { sfx: 'pop' },
        { shake: 0.4 },
        { on: 'fA', set: { fire: 0 }, over: 0.5, delay: 0.25 },
      ],
      observe: tr('The gas burns with a **squeaky pop**: hydrogen.', '氣體燃燒，發出尖銳的**爆鳴聲**：是氫氣。'),
      equation: '2H2(g) + O2(g) -> 2H2O(g)',
      explain: tr('A mixture of hydrogen and air explodes when lit. In a small open vessel this is just a pop.', '氫氣與空氣的混合物點燃時會爆炸。在開口的小容器中，只會發出一聲爆鳴。'),
      wrong: [{ if: 'use:splint-glow>fA', say: tr('A glowing splint relights only in oxygen. Hydrogen needs a flame to set it off.', '餘燼木條只有在氧氣中才會復燃。氫氣要用火焰才能點燃。') }],
    },
    {
      title: tr('Oxygen: pour 20 mL of hydrogen peroxide solution into flask B', '氧氣：將 20 mL 過氧化氫溶液倒入錐形瓶 B'),
      action: { type: 'add', reagent: 'h2o2', to: 'fB', amount: '20 mL' },
      effects: [
        { on: 'fB', set: { level: 0.3, color: C.water, label: tr('B: H2O2', 'B：H2O2') }, over: 0.8 },
        { on: 'fB', set: { bubbles: 0.04 }, over: 1, delay: 0.8 },
        { on: 'fA', set: { bubbles: 0.3 }, over: 1.5 },
      ],
      observe: tr('A colourless solution. Only an occasional tiny bubble forms.', '無色溶液。只偶爾出現一個小氣泡。'),
      explain: tr('Hydrogen peroxide decomposes to water and oxygen, but on its own it does so very slowly.', '過氧化氫會分解成水和氧氣，但單靠它自己分解得非常慢。'),
      micro: peroxideView(false),
    },
    {
      title: tr('Add half a spatula of manganese(IV) oxide to flask B', '在錐形瓶 B 中加入半刮勺二氧化錳'),
      hints: [tr('The decomposition needs speeding up. Which substance on the shelf is a catalyst?', '分解反應需要加快。架上哪一種物質是催化劑？')],
      action: { type: 'add', reagent: 'mno2', to: 'fB', amount: tr('½ spatula', '½ 刮勺') },
      effects: [
        { on: 'fB', set: { solid: 0.12, solidKind: 'powder', solidColor: C.mno2, turbidity: 0.45, turbidityColor: MNO2_SUSPENSION }, over: 0.6 },
        { on: 'fB', set: { bubbles: 1, foam: 0.5, foamColor: '#d9d6d2', vapor: 0.2 }, over: 0.8, delay: 0.4 },
      ],
      observe: tr('Rapid fizzing and frothing as soon as the black powder goes in. The flask gets warm and a little mist rises.', '黑色粉末一加入，立刻劇烈冒泡並產生泡沫。錐形瓶變熱，還冒出少許白霧。'),
      equation: '2H2O2(aq) -> 2H2O(l) + O2(g)',
      explain: tr('Manganese(IV) oxide is a **catalyst**: it speeds up the decomposition and is still there, unchanged, at the end.', '二氧化錳是**催化劑**：它加快分解反應，而且反應結束後仍然存在，沒有改變。'),
      micro: peroxideView(true),
    },
    {
      title: tr('Lower a glowing splint into the neck of flask B', '把餘燼木條伸入錐形瓶 B 的瓶頸'),
      detail: tr('Light a splint, blow out the flame so that the tip just glows red, then lower it into the neck.', '先點燃木條，再把火焰吹熄，讓前端只留下紅色的餘燼，然後伸入瓶頸。'),
      hints: [tr('This gas does not burn itself, but it makes other things burn better.', '這種氣體本身不會燃燒，但能幫助其他物質燃燒得更旺。')],
      action: { type: 'use', tool: 'splint-glow', on: 'fB' },
      effects: [
        { on: 'fB', set: { fire: 0.75, fireColor: '#ffc04a', glow: 0.5, glowColor: '#ffd070' }, over: 0.3 },
        { on: 'fB', set: { fire: 0, glow: 0 }, over: 0.7, delay: 1.5 },
        { on: 'fB', set: { foam: 0.15, bubbles: 0.5, vapor: 0 }, over: 1.2, delay: 1.5 },
      ],
      observe: tr('The glowing splint **bursts back into flame**: oxygen.', '餘燼木條**重新燃起火焰**：是氧氣。'),
      explain: tr('Air is only about one fifth oxygen. In nearly pure oxygen the glowing wood burns fast enough to relight.', '空氣中只有大約五分之一是氧氣。在幾乎純的氧氣中，帶餘燼的木條燃燒得夠快，足以復燃。'),
      wrong: [{ if: 'use:splint-lit>fB', say: tr('A burning splint only burns a little brighter in oxygen, which is easy to miss. Use the glowing splint: relighting is unmistakable.', '點燃的木條在氧氣中只會燒得稍微亮一點，很容易看不出來。請用餘燼木條：復燃的現象一看就知道。') }],
    },
    {
      title: tr('Explain what the black powder did', '說明黑色粉末的作用'),
      action: {
        type: 'choose',
        prompt: tr('Flask B fizzed only after manganese(IV) oxide was added, and the black powder is still there. What was its job?', '錐形瓶 B 在加入二氧化錳之後才開始冒泡，而且黑色粉末現在還在。它的作用是什麼？'),
        options: [
          tr('It reacted with the hydrogen peroxide and was used up', '它與過氧化氫反應而被消耗掉'),
          tr('It is the source of the oxygen', '它是氧氣的來源'),
          tr('It heated the solution', '它把溶液加熱'),
          tr('It was a catalyst: it sped up the reaction without being used up', '它是催化劑：加快反應，本身卻沒有被消耗'),
        ],
        answer: 3,
        feedback: [
          tr('The black powder can be filtered off, dried and weighed afterwards: its mass is unchanged.', '反應後把黑色粉末過濾、乾燥再秤重，會發現它的質量沒有改變。'),
          tr('The oxygen comes from the hydrogen peroxide, `H2O2`.', '氧氣來自過氧化氫 `H2O2`。'),
          tr('The flask warmed up because the decomposition is exothermic, not because the powder is a heater.', '錐形瓶變熱是因為分解反應會放熱，並不是粉末在加熱。'),
          null,
        ],
      },
      explain: tr('A catalyst provides an easier route for the reaction. It does not appear in the overall equation.', '催化劑為反應提供一條較容易進行的途徑。它不會出現在總反應式中。'),
    },
    {
      title: tr('Carbon dioxide: pour 20 mL of dilute hydrochloric acid onto the marble chips in flask C', '二氧化碳：將 20 mL 稀鹽酸倒在錐形瓶 C 的大理石碎塊上'),
      action: { type: 'add', reagent: 'hcl', to: 'fC', amount: '20 mL' },
      effects: [
        { on: 'fC', set: { level: 0.3, color: C.acid }, over: 0.8 },
        { on: 'fC', set: { bubbles: 0.8, foam: 0.15 }, over: 1, delay: 0.5 },
        { on: 'fB', set: { bubbles: 0.2, foam: 0 }, over: 1.5 },
      ],
      observe: tr('Brisk fizzing from the surface of the marble chips.', '大理石碎塊的表面迅速冒泡。'),
      equation: 'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)',
      explain: tr('Marble is calcium carbonate. Acid + carbonate → salt + water + carbon dioxide.', '大理石的成分是碳酸鈣。酸 + 碳酸鹽 → 鹽 + 水 + 二氧化碳。'),
      micro: {
        caption: tr('Two `H^+` ions attack each unit of calcium carbonate: a `Ca^2+` ion goes into solution and `CO2` and water are formed.', '每個碳酸鈣單元受到兩個 `H^+` 的進攻：`Ca^2+` 進入溶液，同時產生 `CO2` 和水。'),
        species: {
          cc: { label: 'CaCO3', color: '#e8e6e0', r: 18 },
          h: H,
          cl: CL,
          ca: { label: 'Ca^2+', color: '#e8dcae', r: 11 },
          co2: { label: 'CO2', color: '#c9ced6', r: 11 },
          w: W,
        },
        init: { h: 12, cl: 12 },
        lattice: [{ species: 'cc', rows: 2, cols: 6 }],
        rules: [{ a: 'cc', b: 'h', also: 'h', out: ['ca', 'co2', 'w'], p: 0.7 }],
        rise: ['co2'],
      },
    },
    {
      title: tr('Fit the bung and delivery tube to flask C so the gas bubbles through limewater', '在錐形瓶 C 裝上橡皮塞和導管，把氣體通入澄清石灰水'),
      hints: [tr('Carbon dioxide does not pop or relight a splint. It is identified by what it does to limewater.', '二氧化碳既不會發出爆鳴聲，也不能使木條復燃。要靠它對澄清石灰水的作用來辨認。')],
      action: { type: 'use', tool: 'bung', on: 'fC' },
      effects: [
        { on: 'fC', set: { stopper: 1, foam: 0 }, over: 0.3 },
        { on: 'dt', set: { visible: 1 }, over: 0.4 },
        { on: 'lime', set: { bubbles: 0.6 }, over: 0.5, delay: 0.5 },
        { on: 'lime', set: { turbidity: 0.9, turbidityColor: C.caCO3 }, over: 2.4, delay: 0.9 },
      ],
      observe: tr('Bubbles pass through the limewater, which turns **milky white**: carbon dioxide.', '氣泡通過澄清石灰水，石灰水變成**白色混濁**：是二氧化碳。'),
      equation: 'Ca(OH)2(aq) + CO2(g) -> CaCO3(s) + H2O(l)',
      explain: tr('The cloudiness is a fine precipitate of calcium carbonate.', '混濁是細小的碳酸鈣沉澱造成的。'),
      wrong: [
        { if: 'use:splint-lit>fC', say: tr('Carbon dioxide just puts a burning splint out, and so do several other gases. Use the test that only carbon dioxide gives.', '二氧化碳只會使點燃的木條熄滅，但還有好幾種氣體也會這樣。請用只有二氧化碳才會出現的檢驗方法。') },
        { if: 'use:splint-glow>fC', say: tr('A glowing splint goes out in carbon dioxide. Lead the gas into the limewater instead.', '餘燼木條在二氧化碳中會熄滅。應該把氣體通入澄清石灰水。') },
      ],
    },
    {
      title: tr('Ammonia: add 5 mL of sodium hydroxide solution to the ammonium chloride in the boiling tube', '氨氣：在大試管的氯化銨中加入 5 mL 氫氧化鈉溶液'),
      action: { type: 'add', reagent: 'naoh', to: 'tD', amount: '5 mL' },
      effects: [
        { on: 'tD', set: { level: 0.3, color: C.base, solid: 0.18 }, over: 0.9 },
        { on: 'fC', set: { bubbles: 0.25 }, over: 1.5 },
        { on: 'lime', set: { bubbles: 0.15 }, over: 1.5 },
        { on: 'fB', set: { bubbles: 0.08 }, over: 1.5 },
        { on: 'fA', set: { bubbles: 0.2 }, over: 1.5 },
      ],
      observe: tr('The white solid starts to dissolve. Nothing else is seen in the cold.', '白色固體開始溶解。未加熱時看不到其他變化。'),
      explain: tr('Ammonia is extremely soluble in cold water, so very little gas escapes yet.', '氨極易溶於冷水，所以目前幾乎沒有氣體逸出。'),
      micro: ammoniaView(false),
    },
    {
      title: tr('Light the burner and warm the tube gently', '點燃本生燈，溫和地加熱試管'),
      detail: tr('Use a small blue flame and keep the tube pointing away from everyone. The mixture should be warm, not boiling.', '用小的藍色火焰，管口不可對著任何人。混合物只要溫熱即可，不可煮沸。'),
      action: { type: 'use', tool: 'lighter', on: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0.4 }, over: 0.4 },
        { on: 'tD', set: { bubbles: 0.3, solid: 0 }, over: 1.8, delay: 0.6 },
      ],
      observe: tr('Small bubbles rise through the warm liquid and the rest of the solid dissolves. The gas is colourless.', '溫熱的液體中冒出小氣泡，剩下的固體也溶解了。產生的氣體是無色的。'),
      equation: 'NH4^+(aq) + OH^-(aq) -> NH3(g) + H2O(l)',
      explain: tr('Any ammonium salt gives ammonia when warmed with an alkali. This is also the test for the ammonium ion.', '任何銨鹽與鹼共熱都會產生氨氣。這也是銨離子的檢驗方法。'),
      safety: tr('Do not sniff at the mouth of the tube. If you need to check the smell, waft a little gas towards your nose with your hand.', '不可把鼻子湊到管口聞。如果需要確認氣味，要用手把少量氣體搧向鼻子。'),
      micro: ammoniaView(true),
    },
    {
      title: tr('Hold damp red litmus paper at the mouth of the boiling tube', '把潤濕的紅色石蕊試紙放在大試管的管口'),
      detail: tr('Keep the paper in the gas, clear of the glass: a splash of sodium hydroxide on the rim would turn it blue as well.', '試紙要停在氣體中，不可碰到玻璃：管口邊緣如果沾有氫氧化鈉，也會使試紙變藍。'),
      hints: [tr('Ammonia is an alkaline gas. Which colour of litmus can show an alkali?', '氨氣是鹼性氣體。哪一種顏色的石蕊試紙能顯示鹼性？')],
      action: { type: 'use', tool: 'litmus-red', on: 'tD' },
      toolColor: LITMUS_BLUE,
      observe: tr('The damp red litmus paper turns **blue**: ammonia.', '潤濕的紅色石蕊試紙變成**藍色**：是氨氣。'),
      equation: 'NH3(g) + H2O(l) <=> NH4^+(aq) + OH^-(aq)',
      explain: tr('Ammonia dissolves in the water on the paper and makes hydroxide ions, which turn litmus blue.', '氨溶於試紙上的水，產生氫氧根離子，使石蕊變藍。'),
      wrong: [
        { if: 'use:litmus-blue>tD', say: tr('Blue litmus is already the colour it shows in alkali, so it cannot change. Use red litmus.', '藍色石蕊試紙本來就是遇鹼時的顏色，所以不會變色。請用紅色石蕊試紙。') },
        { if: 'use:splint-lit>tD', say: tr('Ammonia does not pop, and a flame is not the test for it. It is the only common alkaline gas.', '氨氣不會發出爆鳴聲，也不是用火焰來檢驗。它是唯一常見的鹼性氣體。') },
      ],
    },
    {
      title: tr('Turn off the burner', '關閉本生燈'),
      detail: tr('Click the burner to turn off the gas.', '點一下本生燈，關掉瓦斯。'),
      action: { type: 'tap', item: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0 }, over: 0.3 },
        { on: 'tD', set: { bubbles: 0 }, over: 1.2 },
        { on: 'fA', set: { bubbles: 0.12 }, over: 1.2 },
        { on: 'fC', set: { bubbles: 0.12 }, over: 1.2 },
        { on: 'lime', set: { bubbles: 0.06, turbidity: 0.75, ppt: 0.2, pptColor: C.caCO3 }, over: 1.5 },
      ],
      observe: tr('The bubbling in the boiling tube dies away as it cools.', '大試管冷卻後，氣泡逐漸停止。'),
    },
    {
      title: tr('Explain why the litmus paper must be damp', '說明石蕊試紙為什麼必須潤濕'),
      action: {
        type: 'choose',
        prompt: tr('Dry red litmus paper does not change in dry ammonia gas. Why does the paper have to be damp?', '乾燥的紅色石蕊試紙在乾燥的氨氣中不會變色。為什麼試紙必須是潤濕的？'),
        options: [
          tr('Ammonia must dissolve in water to form the `OH^-` ions that change the indicator', '氨必須溶於水，才能產生使指示劑變色的 `OH^-`'),
          tr('Water stops the paper catching fire', '水能防止試紙著火'),
          tr('Water makes the paper stick to the tube', '水能讓試紙黏在試管上'),
          tr('Dry litmus paper is not red', '乾燥的石蕊試紙不是紅色的'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('There is no flame near the paper in this test.', '這個檢驗中，試紙附近並沒有火焰。'),
          tr('The paper should not touch the tube at all.', '試紙根本不應該碰到試管。'),
          tr('Red litmus paper is red whether it is wet or dry.', '紅色石蕊試紙不論乾濕都是紅色的。'),
        ],
      },
      explain: tr('`NH3 + H2O <=> NH4^+ + OH^-`. Without water there are no hydroxide ions, so the indicator cannot respond.', '`NH3 + H2O <=> NH4^+ + OH^-`。沒有水就沒有氫氧根離子，指示劑也就不會變色。'),
    },
    {
      title: tr('Identify a gas from its tests', '根據檢驗結果判斷氣體'),
      action: {
        type: 'choose',
        prompt: tr('A colourless gas puts out a burning splint, has no effect on damp red litmus and turns limewater milky. Which gas is it?', '某無色氣體使點燃的木條熄滅，不能使潤濕的紅色石蕊試紙變色，並使澄清石灰水變混濁。它是哪一種氣體？'),
        options: [tr('Hydrogen', '氫氣'), tr('Oxygen', '氧氣'), tr('Carbon dioxide', '二氧化碳'), tr('Ammonia', '氨氣')],
        answer: 2,
        feedback: [
          tr('Hydrogen would burn with a squeaky pop.', '氫氣會燃燒並發出尖銳的爆鳴聲。'),
          tr('Oxygen would make the splint burn more brightly.', '氧氣會使木條燒得更旺。'),
          null,
          tr('Ammonia would turn damp red litmus blue.', '氨氣會使潤濕的紅色石蕊試紙變藍。'),
        ],
      },
      explain: tr('Of the four gases, only carbon dioxide turns limewater milky.', '四種氣體中，只有二氧化碳能使澄清石灰水變混濁。'),
      record: [
        { label: tr('Hydrogen', '氫氣'), value: tr('burning splint: squeaky pop', '點燃的木條：尖銳的爆鳴聲') },
        { label: tr('Oxygen', '氧氣'), value: tr('glowing splint relights', '餘燼木條復燃') },
        { label: tr('Carbon dioxide', '二氧化碳'), value: tr('limewater turns milky', '澄清石灰水變混濁') },
        { label: tr('Ammonia', '氨氣'), value: tr('damp red litmus turns blue', '潤濕的紅色石蕊試紙變藍') },
      ],
    },
  ],
  wrong: [
    { if: 'use:litmus-blue>*', say: tr('Blue litmus turns red in acidic gases. None of the four gases made here needs it.', '藍色石蕊試紙遇酸性氣體會變紅。這裡製備的四種氣體都用不到它。') },
    { if: 'use:litmus-red>fA', say: tr('Red litmus only changes in an alkaline gas, and hydrogen is not alkaline. Choose the test that fits this gas.', '紅色石蕊試紙只有遇到鹼性氣體才會變色，而氫氣不是鹼性的。請選擇適合這種氣體的檢驗方法。') },
    { if: 'use:litmus-red>fB', say: tr('Red litmus only changes in an alkaline gas, and oxygen is not alkaline. Choose the test that fits this gas.', '紅色石蕊試紙只有遇到鹼性氣體才會變色，而氧氣不是鹼性的。請選擇適合這種氣體的檢驗方法。') },
    { if: 'use:litmus-red>fC', say: tr('Carbon dioxide is slightly acidic, so red litmus stays red. Choose the test that fits this gas.', '二氧化碳略帶酸性，所以紅色石蕊試紙仍是紅色。請選擇適合這種氣體的檢驗方法。') },
    { if: 'use:bung>*', say: tr('The bung and delivery tube go on flask C, to lead its gas into the limewater.', '橡皮塞和導管要裝在錐形瓶 C 上，把瓶中的氣體導入澄清石灰水。') },
    { if: 'add:mno2>*', say: tr('Manganese(IV) oxide is the catalyst for the hydrogen peroxide in flask B.', '二氧化錳是錐形瓶 B 中過氧化氫的催化劑。') },
    { if: 'use:lighter>*', say: tr('The lighter is for the burner under the boiling tube, and only once the tube has been filled.', '打火機是用來點燃大試管下方的本生燈的，而且要等大試管裝好藥品後才使用。') },
  ],
  summary: [
    tr('Hydrogen: a burning splint gives a squeaky pop.', '氫氣：點燃的木條使它發出尖銳的爆鳴聲。'),
    tr('Oxygen: a glowing splint relights.', '氧氣：餘燼木條復燃。'),
    tr('Carbon dioxide: limewater turns milky.', '二氧化碳：澄清石灰水變混濁。'),
    tr('Ammonia: damp red litmus paper turns blue. It is the only common alkaline gas.', '氨氣：潤濕的紅色石蕊試紙變藍。它是唯一常見的鹼性氣體。'),
    tr('Choose the test from the gas you expect, and make only small amounts of flammable or toxic gases.', '根據預期產生的氣體來選擇檢驗方法；易燃或有毒的氣體只能製備少量。'),
  ],
  cover: 8,
});
