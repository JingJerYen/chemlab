// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const CRUDE = '#e9e3d2';
const PURE = '#fbfbf9';
const FECL3 = 'rgba(228,190,84,0.36)';
const VIOLET = 'rgba(132,70,168,0.72)';
const M_SALICYLIC = 138.1;
const M_ASPIRIN = 180.2;

const species = {
  sa: { label: tr('salicylic', '柳酸'), color: '#9ec7ff', r: 18 },
  an: { label: tr('anhydride', '乙酐'), color: '#ffb86b', r: 17 },
  asp: { label: tr('aspirin', '阿斯匹靈'), color: '#f4f4f0', r: 18 },
  ea: { label: 'CH3COOH', color: '#ff8d7a', r: 15 },
  w: { label: 'H2O', color: '#bfe2ff', r: 9 },
};

export default defineExperiment({
  id: 'synthesis-of-aspirin',
  title: tr('Synthesis of aspirin', '阿斯匹靈的合成'),
  subtitle: tr('Make aspirin from salicylic acid, purify it, check its purity and work out the percentage yield.', '以柳酸製備阿斯匹靈，純化後檢驗純度，並計算產率。'),
  level: 'adv',
  field: 'organic',
  topics: ['synthesis', 'purification'],
  minutes: 90,
  difficulty: 3,
  symbol: 'As',
  objective: tr(
    'Prepare aspirin (2-ethanoyloxybenzoic acid) by ethanoylating 2-hydroxybenzoic acid with ethanoic anhydride, isolate and recrystallise the product, test its purity with iron(III) chloride and a melting point, and calculate the percentage yield.',
    '用乙酐將 2-羥基苯甲酸乙醯化，製備阿斯匹靈（2-乙醯氧基苯甲酸）；分離產物並再結晶，以氯化鐵試驗和熔點測定檢驗純度，最後計算產率。',
  ),
  theory: [
    tr(
      'Salicylic acid (2-hydroxybenzoic acid) has two functional groups on a benzene ring: a carboxylic acid and a **phenol** O–H. In aspirin the phenol group has been turned into an ester by reaction with **ethanoic anhydride**. A few drops of concentrated acid catalyse the reaction.',
      '柳酸（2-羥基苯甲酸）的苯環上有兩個官能基：一個羧基和一個**酚**羥基（O–H）。酚羥基與**乙酐**反應後變成酯基，就得到阿斯匹靈。加入幾滴濃酸可以催化這個反應。',
    ),
    tr(
      'Ethanoic anhydride is used instead of ethanoic acid because the reaction goes to completion rather than to an equilibrium, and instead of ethanoyl chloride because it is cheaper, less corrosive and does not give off hydrogen chloride.',
      '使用乙酐而不用乙酸，是因為反應可以進行完全，不會停在平衡狀態；不用乙醯氯，則是因為乙酐比較便宜、腐蝕性較低，而且不會放出氯化氫。',
    ),
    tr(
      'At the end, water destroys the excess anhydride and the aspirin, which is almost insoluble in cold water, crystallises. The crude solid is filtered off under reduced pressure and **recrystallised**. Its purity is checked in two ways: iron(III) chloride gives a purple complex with any phenol group, so with unreacted salicylic acid but not with aspirin; and a pure solid melts sharply at its data-book melting point, while impurities lower and broaden the range.',
      '反應結束後加水，水會分解過量的乙酐，而阿斯匹靈幾乎不溶於冷水，便結晶析出。粗產物以抽氣過濾收集，再進行**再結晶**。純度用兩種方法檢驗：氯化鐵遇到酚羥基會生成紫色錯合物，所以未反應的柳酸會呈色，阿斯匹靈則不會；另外，純的固體會在文獻記載的熔點附近、很窄的溫度範圍內熔化，雜質則會使熔點降低、熔點範圍變寬。',
    ),
    tr(
      '**Percentage yield** = actual mass of pure, dry product ÷ maximum theoretical mass × 100. The theoretical mass comes from the moles of the limiting reagent, here salicylic acid.',
      '**產率** = 乾燥純產物的實際質量 ÷ 理論上最多可得的質量 × 100。理論質量由限量試劑的莫耳數算出，本實驗的限量試劑是柳酸。',
    ),
  ],
  equations: [
    'HOC6H4COOH + (CH3CO)2O -> CH3COOC6H4COOH + CH3COOH',
    '(CH3CO)2O + H2O -> 2CH3COOH',
  ],
  safety: [
    tr('Ethanoic anhydride is corrosive and flammable, and its vapour attacks the eyes and lungs. Measure it in a fume cupboard and keep water away from the stock bottle.', '乙酐具腐蝕性且易燃，蒸氣會傷害眼睛和肺部。務必在抽氣櫃中量取，並且不可讓水接觸試藥瓶。'),
    tr('Concentrated phosphoric(V) acid is corrosive: add it dropwise, wearing gloves and goggles.', '濃磷酸具腐蝕性：要戴上手套和護目鏡，逐滴加入。'),
    tr('Salicylic acid is harmful if swallowed and can cause serious eye damage. Avoid raising dust.', '柳酸吞食有害，並可能造成嚴重的眼睛傷害。操作時避免揚起粉塵。'),
    tr('Adding water to left-over ethanoic anhydride gives out heat and acidic fumes: add the first few drops slowly.', '在剩餘的乙酐中加水會放熱，並產生酸性煙霧：最初幾滴一定要慢慢加。'),
    tr('Ethanol, used for recrystallisation, is highly flammable: heat it only with hot water.', '再結晶使用的乙醇極易燃：只能用熱水加熱。'),
    tr('The product is not pure enough to be a medicine. Never taste it.', '產物的純度不足以作為藥品，絕對不可以嚐。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'sal', name: tr('Salicylic acid', '柳酸'), formula: 'HOC6H4COOH', color: C.white, form: 'powder', hazards: ['harmful', 'irritant'] },
    { id: 'anhydride', name: tr('Ethanoic anhydride', '乙酐'), formula: '(CH3CO)2O', color: 'rgba(226,236,240,0.24)', form: 'liquid', hazards: ['corrosive', 'flammable'] },
    { id: 'h3po4', name: tr('Concentrated phosphoric(V) acid', '濃磷酸'), formula: 'H3PO4', conc: '85 %', color: 'rgba(226,226,214,0.4)', form: 'drops', hazards: ['corrosive'] },
    { id: 'water', name: tr('Cold deionised water', '冷的去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['ice', 'spatula', 'capillary', 'glass-rod'],
  scene: [
    { id: 'balance', kind: 'balance', x: 72, scale: 0.8, label: tr('Balance', '天平'), state: { reading: '0.00', unit: 'g' } },
    { id: 'wg', kind: 'watchGlass', on: 'balance', scale: 0.8, state: { visible: 0 } },
    { id: 'flask', kind: 'flask', on: 'balance', scale: 0.7 },
    { id: 'bath', kind: 'waterBath', x: 226, scale: 0.75, state: { temp: 80, label: tr('Hot water bath', '熱水浴') } },
    { id: 'buchner', kind: 'buchner', x: 386, scale: 0.9, label: tr('Büchner funnel', '布氏漏斗') },
    { id: 'rack', kind: 'rack', x: 574, props: { slots: 2 } },
    { id: 't1', kind: 'testTube', on: 'rack', label: tr('FeCl3: crude', 'FeCl3：粗產物'), state: { level: 0.3, color: FECL3 } },
    { id: 't2', kind: 'testTube', on: 'rack', label: tr('FeCl3: pure', 'FeCl3：純產物'), state: { level: 0.3, color: FECL3 } },
    { id: 'mp', kind: 'meltingPoint', x: 712, scale: 0.8, label: tr('Melting point', '熔點測定儀'), state: { temp: 25 } },
  ],
  micro: {
    caption: tr('In the flask: salicylic acid molecules and an excess of ethanoic anhydride. Cold and without a catalyst, they hardly react.', '錐形瓶中：柳酸分子和過量的乙酐。溫度低又沒有催化劑時，兩者幾乎不反應。'),
    medium: 'none',
    speed: 0.6,
    species,
    init: {},
    rules: [{ a: 'sa', b: 'an', out: ['asp', 'ea'], p: 0.01 }],
  },
  steps: [
    {
      title: tr('Weigh 2.00 g of salicylic acid into the conical flask', '秤取 2.00 g 柳酸放入錐形瓶'),
      detail: tr('The dry 100 mL flask is on the balance and has been tared to 0.00 g. Add the powder a little at a time.', '乾燥的 100 mL 錐形瓶已放在天平上，並已歸零至 0.00 g。粉末要一點一點地加入。'),
      action: { type: 'add', reagent: 'sal', to: 'flask', amount: '2.00 g' },
      effects: [
        { on: 'flask', set: { solid: 0.32, solidKind: 'powder', solidColor: C.white }, over: 0.9 },
        { on: 'balance', set: { reading: '2.00' }, over: 0.9 },
      ],
      observe: tr('A white powder. The balance reads 2.00 g.', '白色粉末。天平讀數為 2.00 g。'),
      record: [{ label: tr('Mass of salicylic acid', '柳酸的質量'), value: 2.0, unit: 'g' }],
      microAdd: { sa: 6 },
    },
    {
      title: tr('Stand the flask in the hot water bath', '將錐形瓶放入熱水浴'),
      detail: tr('Drag the flask into the bath, which is in the fume cupboard. The reaction is carried out at about 80 °C.', '把錐形瓶拖曳到水浴中；水浴設在抽氣櫃內。反應在約 80 °C 下進行。'),
      action: { type: 'place', item: 'flask', at: 'bath' },
      effects: [{ on: 'balance', set: { reading: '0.00' }, over: 0.3 }],
      observe: tr('The flask of powder stands in water at 80 °C.', '裝有粉末的錐形瓶立在 80 °C 的水中。'),
    },
    {
      title: tr('Add 4.0 mL of ethanoic anhydride', '加入 4.0 mL 乙酐'),
      detail: tr('This is about three times the amount needed, so salicylic acid is the **limiting reagent**.', '這大約是所需用量的三倍，所以柳酸是**限量試劑**。'),
      hints: [tr('The phenol group has to be turned into an ester. Which reagent supplies the ethanoyl group?', '酚羥基必須轉變成酯基。哪一種試劑能提供乙醯基？')],
      action: { type: 'add', reagent: 'anhydride', to: 'flask', amount: '4.0 mL' },
      effects: [{ on: 'flask', set: { level: 0.2, color: C.water, turbidity: 0.45, turbidityColor: C.white, solid: 0.26 }, over: 1 }],
      observe: tr('The powder is wetted by the colourless liquid, but most of it does not dissolve.', '粉末被無色液體潤濕，但大部分沒有溶解。'),
      safety: tr('Ethanoic anhydride fumes are corrosive: keep the flask in the fume cupboard.', '乙酐的蒸氣具腐蝕性：錐形瓶要一直留在抽氣櫃內。'),
      microAdd: { an: 12 },
    },
    {
      title: tr('Add 5 drops of concentrated phosphoric(V) acid and swirl', '加入 5 滴濃磷酸並搖晃'),
      hints: [tr('The reaction needs an acid catalyst.', '這個反應需要酸作為催化劑。')],
      action: { type: 'add', reagent: 'h3po4', to: 'flask', amount: tr('5 drops', '5 滴') },
      effects: [
        { on: 'flask', set: { stir: 0.8 }, over: 0.4 },
        { on: 'flask', set: { stir: 0, solid: 0.2 }, over: 1, delay: 1 },
      ],
      observe: tr('The mixture is swirled. The solid begins to dissolve.', '搖晃混合物後，固體開始溶解。'),
      explain: tr('`H^+` from the acid catalyses the attack of the phenol oxygen on the anhydride.', '酸提供的 `H^+` 可催化酚羥基的氧原子對乙酐的攻擊。'),
    },
    {
      title: tr('Keep the flask in the hot water for 15 minutes, swirling now and then', '讓錐形瓶在熱水中保持 15 分鐘，並不時搖晃'),
      action: { type: 'wait', label: tr('Warm for 15 minutes', '加熱 15 分鐘') },
      effects: [
        { on: 'flask', set: { stir: 0.6 }, over: 0.5 },
        { on: 'flask', set: { solid: 0, turbidity: 0 }, over: 2 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 2 },
      ],
      observe: tr('All the solid dissolves to give a clear, colourless solution.', '固體全部溶解，得到澄清無色的溶液。'),
      equation: 'HOC6H4COOH + (CH3CO)2O -> CH3COOC6H4COOH + CH3COOH',
      explain: tr('The salicylic acid has reacted. Aspirin stays dissolved in the hot mixture of ethanoic acid and left-over anhydride.', '柳酸已經反應完畢。阿斯匹靈仍溶在由乙酸和剩餘乙酐組成的熱混合液中。'),
      micro: {
        caption: tr('Hot, with catalyst: each salicylic acid molecule takes an ethanoyl group from an anhydride molecule. The other half of the anhydride leaves as ethanoic acid.', '加熱並有催化劑時：每個柳酸分子從一個乙酐分子取得一個乙醯基，乙酐的另一半則變成乙酸離開。'),
        medium: 'none',
        speed: 1.5,
        species,
        init: { sa: 6, an: 12 },
        rules: [{ a: 'sa', b: 'an', out: ['asp', 'ea'], p: 0.7 }],
      },
    },
    {
      title: tr('Predict the effect of adding water', '預測加水後的變化'),
      action: {
        type: 'choose',
        prompt: tr('The hot solution still contains excess ethanoic anhydride. What will happen when cold water is added?', '熱溶液中還有過量的乙酐。加入冷水後會發生什麼事？'),
        options: [
          tr('The aspirin dissolves better, because water is a polar solvent', '阿斯匹靈會溶得更好，因為水是極性溶劑'),
          tr('Water reverses the reaction and salicylic acid comes straight back', '水使反應逆向進行，直接變回柳酸'),
          tr('The excess anhydride is hydrolysed to ethanoic acid, and aspirin starts to come out of solution', '過量的乙酐水解成乙酸，阿斯匹靈開始從溶液中析出'),
          tr('Nothing happens: the water is only there to cool the flask', '沒有任何變化：加水只是為了讓錐形瓶降溫'),
        ],
        answer: 2,
        feedback: [
          tr('Aspirin is mostly a non-polar ring and ester: only about 0.3 g dissolves in 100 mL of cold water.', '阿斯匹靈分子大部分是非極性的苯環和酯基：100 mL 冷水只能溶解約 0.3 g。'),
          tr('Hydrolysis of the ester group in aspirin is very slow in cold, weakly acidic water.', '在低溫的弱酸性水溶液中，阿斯匹靈的酯基水解得非常慢。'),
          null,
          tr('Water reacts vigorously with ethanoic anhydride.', '水會與乙酐劇烈反應。'),
        ],
      },
      explain: tr('Water does two jobs: it destroys the corrosive anhydride and it makes the mixture a poor solvent for aspirin.', '水有兩個作用：分解具腐蝕性的乙酐，並使混合液變得不易溶解阿斯匹靈。'),
    },
    {
      title: tr('Add 20 mL of cold water, the first few drops slowly', '加入 20 mL 冷水，最初幾滴要慢慢加'),
      action: { type: 'add', reagent: 'water', to: 'flask', amount: '20 mL' },
      effects: [
        { on: 'flask', set: { level: 0.5, vapor: 0.4 }, over: 0.9 },
        { on: 'flask', set: { turbidity: 0.55, turbidityColor: C.white }, over: 1.4, delay: 0.6 },
        { on: 'flask', set: { vapor: 0 }, over: 1, delay: 1.6 },
        { on: 'bath', set: { temp: 62 }, over: 2 },
      ],
      observe: tr('The flask gives off a puff of sharp-smelling vapour and gets hot, then the solution turns cloudy white.', '錐形瓶冒出一陣刺鼻的蒸氣並且發熱，接著溶液變得白色混濁。'),
      equation: '(CH3CO)2O + H2O -> 2CH3COOH',
      explain: tr('Hydrolysis of the anhydride is exothermic. The cloudiness is aspirin beginning to separate.', '乙酐的水解是放熱反應。溶液變混濁，是因為阿斯匹靈開始析出。'),
      safety: tr('Add the first 2 mL a drop at a time: the reaction with left-over anhydride can make the mixture spit.', '最初的 2 mL 要一滴一滴地加：水與剩餘的乙酐反應時，混合液可能會噴濺。'),
      micro: {
        caption: tr('Water molecules split the left-over anhydride into two molecules of ethanoic acid. Aspirin is left unchanged.', '水分子把剩餘的乙酐分解成兩個乙酸分子，阿斯匹靈則不受影響。'),
        speed: 1.2,
        species,
        init: { asp: 6, an: 6, ea: 6, w: 10 },
        rules: [{ a: 'an', b: 'w', out: ['ea', 'ea'], p: 0.6 }],
      },
    },
    {
      title: tr('Replace the hot water with ice and cool the flask for 15 minutes', '把熱水換成冰塊，讓錐形瓶冷卻 15 分鐘'),
      detail: tr('Drag the ice onto the bath. If no crystals appear, scratching the inside of the flask with a glass rod gives them somewhere to start.', '把冰塊拖曳到水浴上。如果沒有晶體出現，可用玻璃棒刮擦瓶子內壁，讓晶體有地方開始生長。'),
      hints: [tr('Aspirin is less soluble the colder the mixture is.', '混合液的溫度越低，阿斯匹靈的溶解度越小。')],
      action: { type: 'use', tool: 'ice', on: 'bath' },
      effects: [
        { on: 'bath', set: { solid: 0.85, solidKind: 'ice', temp: 2, label: tr('Ice bath', '冰浴') }, over: 1 },
        { on: 'flask', set: { solid: 0.5, solidKind: 'crystals', solidColor: CRUDE, turbidity: 0.12, frost: 0.3 }, over: 2.2, delay: 0.9 },
      ],
      observe: tr('White crystals grow and settle until the flask is thick with solid.', '白色晶體不斷生成並沉降，最後瓶中滿是固體。'),
      explain: tr('The solubility of aspirin falls as the temperature drops, so more crystallises and less is lost in the filtrate.', '溫度下降時阿斯匹靈的溶解度變小，因此結晶出來的更多，流失在濾液中的更少。'),
      micro: {
        caption: tr('Cold: aspirin molecules stick together and build crystals. Ethanoic acid stays in solution.', '低溫時：阿斯匹靈分子互相聚集、堆積成晶體，乙酸則留在溶液中。'),
        speed: 0.5,
        species,
        init: { asp: 10, ea: 12 },
        sink: ['asp'],
      },
    },
    {
      title: tr('Filter the crystals on the Büchner funnel', '用布氏漏斗過濾晶體'),
      detail: tr(
        'Drag the flask onto the funnel. Wet the filter paper first so it seals, switch on the suction, pour, then wash the solid with a little **ice-cold** water. Leave the suction on to pull air through the crystals.',
        '把錐形瓶拖曳到漏斗上。先把濾紙潤濕使它貼緊，打開抽氣，倒入混合物，再用少量**冰冷**的水洗滌固體。繼續抽氣，讓空氣通過晶體。',
      ),
      action: { type: 'pour', from: 'flask', to: 'buchner' },
      effects: [
        { on: 'buchner', set: { on: 1, pour: 0.7, pourColor: C.milky, flow: 0.8 }, over: 0.6 },
        { on: 'flask', set: { level: 0, solid: 0, turbidity: 0, frost: 0 }, over: 0.7 },
        { on: 'buchner', set: { pour: 0, residue: 0.7, residueColor: CRUDE, level: 0.34, color: C.water }, over: 1.8, delay: 0.6 },
        { on: 'buchner', set: { flow: 0 }, over: 0.5, delay: 2.6 },
      ],
      observe: tr('The liquid is sucked through in seconds, leaving a cake of off-white crude aspirin on the paper.', '液體在幾秒內就被抽走，濾紙上留下一層灰白色的阿斯匹靈粗產物。'),
      explain: tr('Reduced pressure in the flask pulls the liquid through quickly and leaves the solid much drier than gravity filtration would.', '抽濾瓶內的壓力降低，能把液體快速抽過濾紙，得到的固體也比重力過濾乾得多。'),
      record: [{ label: tr('Crude product', '粗產物'), value: tr('off-white crystals', '灰白色晶體') }],
    },
    {
      title: tr('Test the crude product: add a few crystals to iron(III) chloride tube 1', '檢驗粗產物：取幾粒晶體加入第 1 支氯化鐵試管'),
      hints: [tr('Use the spatula to move a few crystals from the funnel into the first tube of iron(III) chloride solution.', '用刮勺從漏斗取幾粒晶體，放入第一支裝有氯化鐵溶液的試管。')],
      action: { type: 'use', tool: 'spatula', on: 't1' },
      effects: [
        { on: 'buchner', set: { residue: 0.66 }, over: 0.4 },
        { on: 't1', set: { stir: 0.7 }, over: 0.3 },
        { on: 't1', set: { color: VIOLET }, over: 1.4, delay: 0.4 },
        { on: 't1', set: { stir: 0 }, over: 0.6, delay: 1.6 },
      ],
      observe: tr('The pale yellow solution turns **purple**.', '淡黃色溶液變成**紫色**。'),
      explain: tr('Iron(III) ions form a purple complex with a phenol group. The crude product still contains some unreacted salicylic acid.', '鐵(III) 離子與酚羥基生成紫色錯合物。粗產物中還含有一些未反應的柳酸。'),
      record: [{ label: tr('Crude product + FeCl3', '粗產物 + FeCl3'), value: tr('purple', '紫色') }],
      wrong: [{ if: 'use:spatula>t2', say: tr('Keep tube 2 for the recrystallised product. Test the crude solid in tube 1.', '第 2 支試管要留給再結晶後的產物。粗產物請用第 1 支試管檢驗。') }],
    },
    {
      title: tr('Recrystallise the crude aspirin', '將阿斯匹靈粗產物再結晶'),
      detail: tr(
        'In the lab: dissolve the crude solid in the **minimum** volume of hot ethanol (about 5 mL), pour it into 15 mL of warm water, let it cool slowly, chill it in ice and filter again on a clean paper. Soluble impurities stay in the cold solvent.',
        '在實驗室裡：用**最少量**的熱乙醇（約 5 mL）溶解粗產物，倒入 15 mL 溫水中，讓它慢慢冷卻，再用冰浴降溫，然後用乾淨的濾紙重新過濾。可溶的雜質會留在冷的溶劑中。',
      ),
      action: { type: 'wait', label: tr('Recrystallise: 30 minutes', '再結晶：30 分鐘') },
      effects: [
        { on: 'buchner', set: { residue: 0, flow: 0 }, over: 0.7 },
        { on: 'buchner', set: { residueColor: PURE }, over: 0.1, delay: 0.8 },
        { on: 'buchner', set: { pour: 0.5, flow: 0.8 }, over: 0.5, delay: 1 },
        { on: 'buchner', set: { pour: 0, residue: 0.56, level: 0.5 }, over: 1.3, delay: 1.6 },
        { on: 'buchner', set: { flow: 0 }, over: 0.5, delay: 3 },
      ],
      observe: tr('Glistening white needles are collected on the clean filter paper. There is a little less solid than before.', '乾淨的濾紙上得到閃亮的白色針狀晶體。固體比先前少了一些。'),
      explain: tr('Recrystallisation always costs some product, because a little stays dissolved in the cold solvent. That is the price of purity.', '再結晶一定會損失一些產物，因為總有少量仍溶在冷的溶劑中。這是提高純度必須付出的代價。'),
    },
    {
      title: tr('Test the recrystallised product in iron(III) chloride tube 2', '用第 2 支氯化鐵試管檢驗再結晶後的產物'),
      action: { type: 'use', tool: 'spatula', on: 't2' },
      effects: [
        { on: 'buchner', set: { residue: 0.52 }, over: 0.4 },
        { on: 't2', set: { stir: 0.7 }, over: 0.3 },
        { on: 't2', set: { stir: 0 }, over: 0.8, delay: 1.2 },
      ],
      observe: tr('The solution stays pale yellow: no purple colour.', '溶液仍為淡黃色：沒有出現紫色。'),
      record: [{ label: tr('Recrystallised product + FeCl3', '再結晶產物 + FeCl3'), value: tr('no change', '無變化') }],
    },
    {
      title: tr('Interpret the iron(III) chloride tests', '解釋氯化鐵試驗的結果'),
      action: {
        type: 'choose',
        prompt: tr('The crude solid turned iron(III) chloride purple but the recrystallised solid did not. What does this show?', '粗產物使氯化鐵溶液變成紫色，再結晶後的固體卻不會。這說明了什麼？'),
        options: [
          tr('The crude solid contained unreacted salicylic acid, whose phenol group gives the colour; recrystallisation removed it', '粗產物含有未反應的柳酸，它的酚羥基使溶液呈色；再結晶把它除去了'),
          tr('The crude solid was pure aspirin, and recrystallisation decomposed it', '粗產物是純的阿斯匹靈，再結晶使它分解了'),
          tr('The purple colour is caused by the carboxylic acid group, which only the crude product has', '紫色是羧基造成的，而只有粗產物含有羧基'),
          tr('The recrystallised solid is no longer an ester', '再結晶後的固體已經不是酯了'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Aspirin has no phenol O–H, so pure aspirin gives no colour.', '阿斯匹靈沒有酚羥基（O–H），所以純的阿斯匹靈不會呈色。'),
          tr('Aspirin and salicylic acid both have a carboxylic acid group, so that cannot explain the difference.', '阿斯匹靈和柳酸都有羧基，所以這不能解釋兩者的差異。'),
          tr('The ester group is exactly what stops aspirin giving the purple colour.', '正是因為有酯基，阿斯匹靈才不會呈現紫色。'),
        ],
      },
      explain: tr('In aspirin the phenol O–H has become an ester, so a negative test means the starting material has gone.', '阿斯匹靈中的酚羥基已經變成酯基，所以試驗沒有呈色，就表示起始物已經除去。'),
    },
    {
      title: tr('Load a capillary tube with dry crystals and put it in the melting point apparatus', '將乾燥的晶體裝入毛細管，放進熔點測定儀'),
      detail: tr(
        'Press the open end of the capillary into the dry crystals and tap the sealed end on the bench until about 3 mm of solid is packed down. Heat quickly at first, to about 15 °C below the expected melting point.',
        '把毛細管的開口端壓入乾燥的晶體，再將封閉端在桌面上輕敲，直到底部填實約 3 mm 高的固體。一開始可以快速加熱，升到比預期熔點低約 15 °C 為止。',
      ),
      action: { type: 'use', tool: 'capillary', on: 'mp' },
      effects: [
        { on: 'mp', set: { on: 1, front: 0 }, over: 0.3 },
        { on: 'mp', set: { temp: 120 }, over: 2, delay: 0.3 },
      ],
      observe: tr('The display climbs quickly to 120 °C. The crystals are still solid.', '顯示的溫度迅速升到 120 °C。晶體仍是固體。'),
    },
    {
      title: tr('Heat slowly and watch for melting', '緩慢加熱，觀察熔化的情形'),
      detail: tr(
        'Click the apparatus. Near the melting point the temperature should rise by only about 2 °C per minute, so that the sample and the thermometer stay in step.',
        '點一下熔點測定儀。接近熔點時，升溫速率應該只有每分鐘約 2 °C，這樣樣品和溫度計的溫度才會一致。',
      ),
      action: { type: 'tap', item: 'mp' },
      effects: [
        { on: 'mp', set: { temp: 134 }, over: 1.4 },
        { on: 'mp', set: { front: 1, temp: 136 }, over: 1.5, delay: 1.5 },
        { on: 'mp', set: { on: 0 }, over: 0.3, delay: 3.1 },
      ],
      observe: tr('The first liquid appears at 134 °C and the sample is completely clear by 136 °C.', '134 °C 時開始出現液體，到 136 °C 時樣品完全變成澄清的液體。'),
      explain: tr('A sharp melting range that ends at the data-book value of 136 °C shows a pure product. The crude solid would have melted lower and over a wider range.', '熔點範圍很窄，而且終點就是文獻值 136 °C，表示產物是純的。粗產物的熔點會比較低，熔點範圍也比較寬。'),
      record: [{ label: tr('Melting range of product', '產物的熔點範圍'), value: tr('134 to 136 °C', '134～136 °C') }],
    },
    {
      title: tr('Weigh the dry, recrystallised aspirin', '秤量乾燥後的再結晶阿斯匹靈'),
      detail: tr('The crystals have been dried between filter papers and then in a warm oven. Use the spatula to transfer them to the tared watch glass on the balance.', '晶體已先夾在濾紙間吸乾，再放進溫熱的烘箱中烘乾。用刮勺把晶體移到天平上已歸零的錶玻璃。'),
      action: { type: 'use', tool: 'spatula', on: 'balance' },
      effects: [
        { on: 'wg', set: { visible: 1, solid: 0.5, solidKind: 'crystals', solidColor: PURE }, over: 0.5 },
        { on: 'buchner', set: { residue: 0, on: 0 }, over: 0.6 },
        { on: 'balance', set: { reading: '1.85' }, over: 0.8, delay: 0.2 },
      ],
      observe: tr('The balance reads 1.85 g.', '天平讀數為 1.85 g。'),
      record: [{ label: tr('Mass of dry aspirin', '乾燥阿斯匹靈的質量'), value: 1.85, unit: 'g' }],
    },
    {
      title: tr('Calculate the theoretical yield', '計算理論產量'),
      action: {
        type: 'input',
        prompt: tr(
          'You used 2.00 g of salicylic acid (M = 138.1 g mol⁻¹) and an excess of ethanoic anhydride. What is the maximum mass of aspirin (M = 180.2 g mol⁻¹) that could form?',
          '你使用了 2.00 g 柳酸（M = 138.1 g mol⁻¹）和過量的乙酐。最多可以生成多少質量的阿斯匹靈（M = 180.2 g mol⁻¹）？',
        ),
        answer: (d) => (d['Mass of salicylic acid'] / M_SALICYLIC) * M_ASPIRIN,
        tolerance: 0.02,
        unit: 'g',
        solution: tr(
          'Moles of salicylic acid = 2.00 ÷ 138.1 = 0.01448 mol. The ratio is 1 : 1, so 0.01448 mol of aspirin can form. Mass = 0.01448 × 180.2 = 2.61 g.',
          '柳酸的莫耳數 = 2.00 ÷ 138.1 = 0.01448 mol。反應比例為 1 : 1，所以可生成 0.01448 mol 阿斯匹靈。質量 = 0.01448 × 180.2 = 2.61 g。',
        ),
      },
      record: [{ label: tr('Theoretical yield', '理論產量'), value: 2.61, unit: 'g' }],
    },
    {
      title: tr('Calculate the percentage yield', '計算產率'),
      action: {
        type: 'input',
        prompt: tr('The dry, recrystallised aspirin weighed 1.85 g and the theoretical yield is 2.61 g. What is the percentage yield?', '乾燥後的再結晶阿斯匹靈重 1.85 g，理論產量為 2.61 g。產率是多少？'),
        answer: (d) => (d['Mass of dry aspirin'] / ((d['Mass of salicylic acid'] / M_SALICYLIC) * M_ASPIRIN)) * 100,
        tolerance: 0.02,
        unit: '%',
        solution: tr(
          'Percentage yield = 1.85 ÷ 2.61 × 100 = 71 %. Product is lost in the filtrate, on the glassware and paper, and above all in the recrystallisation.',
          '產率 = 1.85 ÷ 2.61 × 100 = 71 %。產物會流失在濾液中、殘留在玻璃器材和濾紙上，其中以再結晶時損失最多。',
        ),
      },
    },
  ],
  wrong: [
    { if: 'add:water>flask', say: tr('Not yet. Water destroys ethanoic anhydride, so it goes in only after the reaction is finished.', '還不行。水會分解乙酐，所以要等反應結束後才能加水。') },
    { if: 'use:ice>bath', say: tr('Cooling now would stop the reaction. The mixture needs its time in hot water, and then the water, first.', '現在冷卻會使反應停止。混合物要先在熱水中加熱足夠的時間，然後加水，之後才能冷卻。') },
    { if: 'drag:flask>buchner', say: tr('There is nothing to filter yet: the aspirin has not crystallised.', '現在還沒有東西可以過濾：阿斯匹靈尚未結晶。') },
    { if: 'use:glass-rod>*', say: tr('Scratching with a glass rod only helps to start crystals in a cold, supersaturated solution. It is not needed here.', '用玻璃棒刮擦，只能幫助低溫的過飽和溶液開始結晶。這裡不需要。') },
  ],
  summary: [
    tr('Ethanoic anhydride converts the phenol group of salicylic acid into an ester. Anhydride is in excess, so salicylic acid is the limiting reagent.', '乙酐把柳酸的酚羥基轉變成酯基。乙酐過量，所以柳酸是限量試劑。'),
    tr('Water hydrolyses the left-over anhydride, and cooling in ice makes the aspirin crystallise.', '水使剩餘的乙酐水解，用冰浴冷卻則讓阿斯匹靈結晶。'),
    tr('Filter under reduced pressure, wash with a little ice-cold solvent, then recrystallise from the minimum volume of hot solvent.', '抽氣過濾後，用少量冰冷的溶劑洗滌，再用最少量的熱溶劑再結晶。'),
    tr('Purity checks: no purple colour with iron(III) chloride (no phenol left) and a sharp melting point at the data-book value.', '純度檢驗：遇氯化鐵不呈紫色（沒有殘留的酚羥基），而且熔點範圍很窄、與文獻值相符。'),
    tr('Percentage yield = actual mass ÷ theoretical mass × 100. Here 1.85 g ÷ 2.61 g gives 71 %.', '產率 = 實際質量 ÷ 理論質量 × 100。本實驗為 1.85 g ÷ 2.61 g，即 71 %。'),
  ],
  cover: 10,
});
