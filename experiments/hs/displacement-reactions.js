// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const CU_BLUE = 'rgba(52,138,228,0.72)';
const CU_FADING = 'rgba(112,176,234,0.52)';
const CU_ALMOST_GONE = 'rgba(176,210,236,0.30)';
const CU_NITRATE_FAINT = 'rgba(150,200,238,0.32)';
const CU_NITRATE = 'rgba(70,160,228,0.58)';
const DARK_COPPER = '#6e3a24';
const DARK_SILVER = '#7c8088';

const ION = {
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  zn2: { label: 'Zn^2+', color: '#cfd8e2', r: 10 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
};

export default defineExperiment({
  id: 'displacement-reactions',
  title: tr('Displacement reactions of metals', '金屬的置換反應'),
  subtitle: tr('Watch a more reactive metal push a less reactive one out of its salt solution.', '觀察活性較大的金屬如何把活性較小的金屬從鹽溶液中置換出來。'),
  level: 'hs',
  field: 'inorganic',
  topics: ['metals', 'redox'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Zn',
  objective: tr('Find out which of zinc, copper and silver can displace which from solutions of their salts, write ionic equations for the reactions and use them to place the three metals in order of reactivity.', '找出鋅、銅、銀之中，哪一種金屬能把哪一種從鹽溶液中置換出來，寫出反應的離子反應式，並據此排出三種金屬的活性順序。'),
  theory: [
    tr('A more reactive metal **displaces** a less reactive metal from a solution of its salt. The more reactive metal goes into solution as ions; the less reactive metal comes out of solution as the solid element.', '活性較大的金屬能把活性較小的金屬從它的鹽溶液中**置換**出來。活性較大的金屬變成離子進入溶液；活性較小的金屬則以固態金屬的形式從溶液中析出。'),
    tr('Displacement is a **redox** reaction. Atoms of the more reactive metal lose electrons (oxidation) and the ions of the less reactive metal gain them (reduction). The other ion in the salt, such as sulfate or nitrate, takes no part: it is a **spectator ion** and is left out of the ionic equation.', '置換反應是**氧化還原**反應。活性較大的金屬原子失去電子（氧化），活性較小的金屬離子得到電子（還原）。鹽中的另一種離子（例如硫酸根或硝酸根）不參與反應：它是**旁觀離子**，不寫在離子反應式裡。'),
    tr('If the metal you add is the less reactive of the pair, nothing happens. A set of such tests therefore puts metals in order: the metal that displaces all the others is at the top of the reactivity series.', '如果加入的金屬是兩者中活性較小的，就不會有任何變化。因此做一系列這樣的測試，就能排出金屬的順序：能置換出其他所有金屬的，在金屬活性順序中排在最前面。'),
  ],
  equations: [
    'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
  ],
  safety: [
    tr('Silver nitrate solution is an irritant and stains skin and clothes black: wear gloves and wipe up spills at once.', '硝酸銀溶液具刺激性，還會把皮膚和衣物染黑：要戴手套，灑出來時立刻擦乾淨。'),
    tr('Copper(II) sulfate and zinc sulfate solutions are harmful if swallowed, irritate eyes and are toxic to water life: collect the waste, do not pour it down the sink.', '硫酸銅和硫酸鋅溶液誤食有害，會刺激眼睛，對水生生物有毒：廢液要回收，不可倒入水槽。'),
    tr('Wear eye protection throughout and wash your hands at the end.', '全程戴護目鏡，實驗結束後要洗手。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'cuso4', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '0.2 M', color: CU_BLUE, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'agno3', name: tr('Silver nitrate', '硝酸銀'), formula: 'AgNO3', conc: '0.1 M', color: C.water, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'znso4', name: tr('Zinc sulfate', '硫酸鋅'), formula: 'ZnSO4', conc: '0.2 M', color: C.water, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'zn', name: tr('Zinc strip', '鋅片'), formula: 'Zn', color: C.zinc, form: 'solid' },
    { id: 'cu', name: tr('Copper wire coil', '銅線圈'), formula: 'Cu', color: C.copper, form: 'solid' },
  ],
  scene: [
    { id: 'a', kind: 'beaker', x: 340, scale: 0.85, label: tr('Beaker A', '燒杯 A') },
    { id: 'thermo', kind: 'thermometer', in: 'a' },
    { id: 'b', kind: 'beaker', x: 500, scale: 0.85, label: tr('Beaker B', '燒杯 B') },
    { id: 'c', kind: 'beaker', x: 660, scale: 0.85, label: tr('Beaker C', '燒杯 C') },
  ],
  micro: {
    caption: tr('Copper(II) sulfate solution: blue `Cu^2+` ions and `SO4^2-` ions moving freely in water.', '硫酸銅溶液：藍色的 `Cu^2+` 與 `SO4^2-` 在水中自由移動。'),
    species: { cu2: ION.cu2, so4: ION.so4 },
    init: {},
  },
  steps: [
    {
      title: tr('Pour 40 mL of copper(II) sulfate solution into beaker A', '將 40 mL 硫酸銅溶液倒入燒杯 A'),
      action: { type: 'add', reagent: 'cuso4', to: 'a', amount: '40 mL' },
      effects: [{ on: 'a', set: { level: 0.45, color: CU_BLUE, label: tr('A: copper(II) sulfate', 'A：硫酸銅') }, over: 1 }],
      observe: tr('A clear blue solution. The thermometer reads 21.0 °C.', '澄清的藍色溶液。溫度計讀數為 21.0 °C。'),
      explain: tr('The blue colour is the hydrated copper(II) ion, `Cu^2+(aq)`.', '藍色來自水合銅離子 `Cu^2+(aq)`。'),
      microAdd: { cu2: 8, so4: 8 },
      record: [{ label: tr('Start temperature in A', 'A 的初溫'), value: 21.0, unit: '°C' }],
    },
    {
      title: tr('Predict what zinc will do', '預測鋅會發生什麼變化'),
      action: {
        type: 'choose',
        prompt: tr('Zinc is more reactive than copper. What do you expect when a zinc strip stands in copper(II) sulfate solution?', '鋅的活性比銅大。把鋅片放在硫酸銅溶液中，你預期會發生什麼事？'),
        options: [
          tr('Nothing: a metal cannot react with a salt', '沒有變化：金屬不能與鹽反應'),
          tr('Bubbles of hydrogen form on the zinc', '鋅片上產生氫氣的氣泡'),
          tr('Copper coats the zinc and the blue colour fades', '鋅片表面覆蓋一層銅，藍色變淡'),
          tr('The zinc turns blue and the solution turns grey', '鋅片變成藍色，溶液變成灰色'),
        ],
        answer: 2,
        feedback: [
          tr('A metal can react with a salt solution if it is more reactive than the metal in the salt.', '只要金屬的活性比鹽中的金屬大，就能與鹽溶液反應。'),
          tr('Hydrogen comes from acids. There is no acid here.', '氫氣來自酸，這裡並沒有酸。'),
          null,
          tr('Think about which metal ends up as a solid and which ends up as ions in solution.', '想一想：最後哪一種金屬是固體，哪一種變成溶液中的離子？'),
        ],
      },
      explain: tr('Zinc atoms give electrons to `Cu^2+` ions. Copper metal forms and colourless `Zn^2+` ions replace the blue `Cu^2+` ions.', '鋅原子把電子給 `Cu^2+`，產生金屬銅；無色的 `Zn^2+` 取代了藍色的 `Cu^2+`。'),
    },
    {
      title: tr('Stand a clean zinc strip in beaker A', '把乾淨的鋅片立在燒杯 A 中'),
      detail: tr('Rub the strip with emery paper first: the reaction needs bare metal, not a layer of oxide.', '先用砂紙把鋅片磨亮：反應需要的是裸露的金屬表面，而不是一層氧化物。'),
      action: { type: 'add', reagent: 'zn', to: 'a', amount: tr('1 strip', '1 片') },
      effects: [
        { on: 'a', set: { solid: 0.75, solidKind: 'strip', solidColor: C.zinc }, over: 0.6 },
        { on: 'a', set: { coat: 0.35, coatColor: DARK_COPPER }, over: 2.4, delay: 0.7 },
        { on: 'a', set: { color: 'rgba(66,146,230,0.68)' }, over: 2.4, delay: 0.7 },
      ],
      observe: tr('Within seconds the grey zinc darkens where it is under the solution: a brown-black deposit is forming.', '幾秒鐘內，灰色鋅片浸在溶液中的部分就變暗了：表面正在形成棕黑色的附著物。'),
      equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
      explain: tr('Freshly deposited copper is so finely divided that it looks almost black. It turns pink-brown as it builds up.', '剛析出的銅顆粒非常細小，看起來幾乎是黑色的；累積變厚後才呈現紅棕色。'),
      micro: {
        caption: tr('Each `Zn` atom passes two electrons to a `Cu^2+` ion. The zinc dissolves as `Zn^2+`; the copper atom sticks to the strip. `SO4^2-` ions only watch.', '每個 `Zn` 原子把兩個電子交給一個 `Cu^2+`。鋅變成 `Zn^2+` 溶入溶液；銅原子則附著在鋅片上。`SO4^2-` 只是旁觀。'),
        species: {
          zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
          cu2: ION.cu2,
          zn2: ION.zn2,
          cu0: { label: 'Cu', color: '#c0703a', r: 12 },
          so4: ION.so4,
        },
        init: { cu2: 8, so4: 8 },
        lattice: [{ species: 'zn', rows: 2, cols: 7 }],
        rules: [{ a: 'zn', b: 'cu2', out: ['zn2', 'cu0'], p: 0.7 }],
        sink: ['cu0'],
      },
    },
    {
      title: tr('Pour 40 mL of silver nitrate solution into beaker B', '將 40 mL 硝酸銀溶液倒入燒杯 B'),
      action: { type: 'add', reagent: 'agno3', to: 'b', amount: '40 mL' },
      effects: [{ on: 'b', set: { level: 0.45, color: C.water, label: tr('B: silver nitrate', 'B：硝酸銀') }, over: 1 }],
      observe: tr('A colourless solution.', '無色溶液。'),
      safety: tr('Silver nitrate stains skin black after a few hours in the light. Keep your gloves on.', '皮膚沾到硝酸銀，照光幾小時後會變黑。手套要一直戴著。'),
    },
    {
      title: tr('Hang a coil of clean copper wire in beaker B', '把乾淨的銅線圈懸掛在燒杯 B 中'),
      action: { type: 'add', reagent: 'cu', to: 'b', amount: tr('1 coil', '1 個') },
      effects: [
        { on: 'b', set: { solid: 0.75, solidKind: 'coil', solidColor: C.copper }, over: 0.6 },
        { on: 'b', set: { coat: 0.3, coatColor: DARK_SILVER }, over: 2.4, delay: 0.7 },
        { on: 'b', set: { color: CU_NITRATE_FAINT }, over: 2.4, delay: 1 },
      ],
      observe: tr('The copper goes grey and fuzzy almost at once, and tiny glittering crystals start to grow from the wire.', '銅線幾乎立刻變灰、表面變得毛茸茸的，細小閃亮的晶體開始從銅線上長出來。'),
      equation: 'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
      explain: tr('Copper is more reactive than silver, so copper atoms give electrons to `Ag^+` ions. Each copper atom has two electrons to give, and each `Ag^+` needs only one.', '銅的活性比銀大，所以銅原子把電子給 `Ag^+`。每個銅原子可以給出兩個電子，而每個 `Ag^+` 只需要一個。'),
      micro: {
        caption: tr('One `Cu` atom gives one electron to each of two `Ag^+` ions. Two silver atoms are deposited and a blue `Cu^2+` ion goes into solution. `NO3^-` ions are spectators.', '一個 `Cu` 原子分別給兩個 `Ag^+` 各一個電子，析出兩個銀原子，同時一個藍色的 `Cu^2+` 進入溶液。`NO3^-` 是旁觀離子。'),
        species: {
          cu: { label: 'Cu', color: '#c0703a', r: 12 },
          ag: { label: 'Ag^+', color: '#aeb8c4', r: 10 },
          cu2: ION.cu2,
          ag0: { label: 'Ag', color: '#e6e9ee', r: 12 },
          no3: { label: 'NO3^-', color: '#8fd0a0', r: 12 },
        },
        init: { ag: 12, no3: 12 },
        lattice: [{ species: 'cu', rows: 2, cols: 7 }],
        rules: [{ a: 'cu', b: 'ag', also: 'ag', out: ['cu2', 'ag0', 'ag0'], p: 0.6 }],
        sink: ['ag0'],
      },
    },
    {
      title: tr('Pour 40 mL of zinc sulfate solution into beaker C', '將 40 mL 硫酸鋅溶液倒入燒杯 C'),
      action: { type: 'add', reagent: 'znso4', to: 'c', amount: '40 mL' },
      effects: [{ on: 'c', set: { level: 0.45, color: C.water, label: tr('C: zinc sulfate', 'C：硫酸鋅') }, over: 1 }],
      observe: tr('A colourless solution.', '無色溶液。'),
    },
    {
      title: tr('Predict what copper will do in zinc sulfate', '預測銅在硫酸鋅溶液中的變化'),
      action: {
        type: 'choose',
        prompt: tr('Beaker A showed that zinc displaces copper. What will happen when copper is put into zinc sulfate solution?', '燒杯 A 的結果顯示鋅能置換出銅。把銅放入硫酸鋅溶液中，會發生什麼事？'),
        options: [
          tr('No reaction: copper is less reactive than zinc', '不反應：銅的活性比鋅小'),
          tr('Zinc coats the copper and the solution turns blue', '銅的表面覆蓋一層鋅，溶液變成藍色'),
          tr('The copper dissolves and the solution turns blue', '銅溶解，溶液變成藍色'),
          tr('A white precipitate forms', '產生白色沉澱'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('That would be the reverse of the reaction in beaker A. A displacement only goes one way.', '那是燒杯 A 中反應的逆反應。置換反應只會朝一個方向進行。'),
          tr('For copper to dissolve, something must take its electrons. `Zn^2+` ions cannot: zinc holds on to its ion form more strongly than copper does.', '銅要溶解，必須有東西接受它的電子。`Zn^2+` 辦不到：鋅比銅更傾向維持離子的狀態。'),
          tr('No insoluble compound can form from these ions.', '這些離子無法組成任何難溶的化合物。'),
        ],
      },
      explain: tr('A less reactive metal cannot displace a more reactive one.', '活性較小的金屬無法置換出活性較大的金屬。'),
    },
    {
      title: tr('Hang a coil of copper wire in beaker C', '把銅線圈懸掛在燒杯 C 中'),
      action: { type: 'add', reagent: 'cu', to: 'c', amount: tr('1 coil', '1 個') },
      effects: [{ on: 'c', set: { solid: 0.75, solidKind: 'coil', solidColor: C.copper }, over: 0.6 }],
      observe: tr('No change. The copper stays bright and the solution stays colourless.', '沒有變化。銅線仍然光亮，溶液仍然無色。'),
      explain: tr('Copper atoms cannot give electrons to `Zn^2+` ions, so nothing happens.', '銅原子無法把電子給 `Zn^2+`，所以沒有任何變化。'),
      micro: {
        caption: tr('Copper in zinc sulfate: `Zn^2+` ions hit the copper but cannot take electrons from it. No reaction.', '銅在硫酸鋅溶液中：`Zn^2+` 撞上銅，卻無法從銅取得電子。不反應。'),
        species: {
          cu: { label: 'Cu', color: '#c0703a', r: 12 },
          zn2: ION.zn2,
          so4: ION.so4,
        },
        init: { zn2: 8, so4: 8 },
        lattice: [{ species: 'cu', rows: 2, cols: 7 }],
      },
    },
    {
      title: tr('Leave the three beakers for 15 minutes', '將三個燒杯靜置 15 分鐘'),
      detail: tr('Displacement on a strip is slow because it only happens at the metal surface. Do not stir: you want to see the deposits grow.', '金屬片上的置換反應只發生在金屬表面，所以很慢。不要攪拌：這樣才能看到析出物慢慢長出來。'),
      action: { type: 'wait', label: tr('Wait 15 minutes', '等待 15 分鐘') },
      effects: [
        { on: 'a', set: { color: CU_ALMOST_GONE, coat: 1, coatColor: C.copper, temp: 24.5 }, over: 2.6 },
        { on: 'a', set: { ppt: 0.12, pptColor: C.copper }, over: 1.6, delay: 1.2 },
        { on: 'b', set: { color: CU_NITRATE, coat: 1, coatColor: C.silver }, over: 2.6 },
        { on: 'b', set: { ppt: 0.1, pptColor: C.silver }, over: 1.6, delay: 1.4 },
      ],
      observe: tr('A: the blue has almost gone, the zinc is covered in pink-brown copper and some has fallen to the bottom. B: silver-grey crystals cover the wire and the solution has turned blue. C: no change.', 'A：藍色幾乎消失，鋅片上覆滿紅棕色的銅，有些已掉落杯底。B：銅線上佈滿銀灰色的晶體，溶液變成藍色。C：沒有變化。'),
      explain: tr('In A, blue `Cu^2+` ions have been replaced by colourless `Zn^2+` ions. In B, colourless `Ag^+` ions have been replaced by blue `Cu^2+` ions.', '在 A 中，藍色的 `Cu^2+` 被無色的 `Zn^2+` 取代。在 B 中，無色的 `Ag^+` 被藍色的 `Cu^2+` 取代。'),
    },
    {
      title: tr('Read the thermometer in beaker A', '讀取燒杯 A 中溫度計的讀數'),
      detail: tr('Click the thermometer.', '點一下溫度計。'),
      action: { type: 'measure', item: 'thermo' },
      record: [{ label: tr('Final temperature in A', 'A 的末溫'), value: 24.5, unit: '°C' }],
      observe: tr('The temperature in A has risen from 21.0 °C to 24.5 °C.', 'A 的溫度從 21.0 °C 上升到 24.5 °C。'),
      explain: tr('Displacement reactions are exothermic. With zinc powder instead of a strip the rise is much bigger, because the reaction is faster and loses less heat.', '置換反應會放熱。如果用鋅粉代替鋅片，溫度上升得更多，因為反應較快，散失的熱也較少。'),
    },
    {
      title: tr('Explain the colour in beaker B', '解釋燒杯 B 的顏色'),
      action: {
        type: 'choose',
        prompt: tr('Beaker B started colourless. Why is the solution blue now?', '燒杯 B 的溶液原本是無色的，為什麼現在變成藍色？'),
        options: [
          tr('Silver ions are blue when they are concentrated', '銀離子濃度高時呈藍色'),
          tr('Nitrate ions have turned blue', '硝酸根離子變成了藍色'),
          tr('The copper wire has dyed the water', '銅線把水染上了顏色'),
          tr('Copper atoms have become `Cu^2+` ions in solution', '銅原子變成了溶液中的 `Cu^2+`'),
        ],
        answer: 3,
        feedback: [
          tr('Silver ions are colourless, and there are fewer of them now than at the start.', '銀離子是無色的，而且現在比一開始還少。'),
          tr('Nitrate ions are spectators: they are unchanged and colourless.', '硝酸根離子是旁觀離子：它們沒有改變，而且是無色的。'),
          tr('Copper metal does not dissolve in water. It has to lose electrons first.', '金屬銅不溶於水，必須先失去電子才行。'),
          null,
        ],
      },
      explain: tr('Each copper atom that reacts becomes a `Cu^2+` ion, the same blue ion that is in copper(II) sulfate solution.', '每個參與反應的銅原子都變成 `Cu^2+`，也就是硫酸銅溶液中的那種藍色離子。'),
    },
    {
      title: tr('Put the three metals in order', '排出三種金屬的活性順序'),
      action: {
        type: 'choose',
        prompt: tr('Zinc displaced copper, copper displaced silver, and copper did not displace zinc. What is the order of reactivity, most reactive first?', '鋅置換出銅，銅置換出銀，而銅無法置換出鋅。活性由大到小的順序是什麼？'),
        options: [tr('Silver, copper, zinc', '銀、銅、鋅'), tr('Zinc, copper, silver', '鋅、銅、銀'), tr('Copper, zinc, silver', '銅、鋅、銀'), tr('Zinc, silver, copper', '鋅、銀、銅')],
        answer: 1,
        feedback: [
          tr('That is the order backwards: the metal that is displaced is the less reactive one.', '順序正好相反：被置換出來的金屬才是活性較小的。'),
          null,
          tr('Copper failed to displace zinc, so copper cannot be above zinc.', '銅無法置換出鋅，所以銅不可能排在鋅的前面。'),
          tr('Copper displaced silver, so copper is above silver.', '銅置換出銀，所以銅排在銀的前面。'),
        ],
      },
      explain: tr('Zn > Cu > Ag. Zinc would also displace silver from silver nitrate.', 'Zn > Cu > Ag。鋅也能從硝酸銀溶液中置換出銀。'),
    },
    {
      title: tr('Count the electrons', '計算電子的數目'),
      action: {
        type: 'input',
        prompt: tr('In beaker B, `Cu -> Cu^2+ + 2e^-` and `Ag^+ + e^- -> Ag`. How many moles of silver are deposited when 0.010 mol of copper dissolves?', '在燒杯 B 中，`Cu -> Cu^2+ + 2e^-`，`Ag^+ + e^- -> Ag`。有 0.010 mol 的銅溶解時，會析出多少莫耳的銀？'),
        answer: 0.02,
        unit: 'mol',
        solution: tr('Each copper atom loses 2 electrons and each silver ion gains 1, so 1 mol of Cu deposits 2 mol of Ag. 0.010 × 2 = 0.020 mol of silver (about 2.2 g from only 0.64 g of copper).', '每個銅原子失去 2 個電子，每個銀離子得到 1 個電子，所以 1 mol 的 Cu 可析出 2 mol 的 Ag。0.010 × 2 = 0.020 mol 的銀（只要 0.64 g 的銅，就能得到約 2.2 g 的銀）。'),
      },
      explain: tr('The electrons lost must equal the electrons gained. That is why the ionic equation has `2Ag^+` for every `Cu`.', '失去的電子數必須等於得到的電子數。所以離子反應式中，每個 `Cu` 要對應 `2Ag^+`。'),
    },
  ],
  wrong: [
    { if: 'add:zn>b', say: tr('Zinc would displace silver too, but that is not one of today\'s tests. Beaker B is for copper wire.', '鋅也能置換出銀，但這不是今天要做的測試。燒杯 B 是用來放銅線的。') },
    { if: 'add:zn>c', say: tr('Zinc in zinc sulfate tells you nothing. Beaker C tests copper against zinc ions.', '把鋅放進硫酸鋅溶液，看不出任何結果。燒杯 C 是用來測試銅與鋅離子的。') },
    { if: 'add:cu>a', say: tr('Copper in copper(II) sulfate cannot show a displacement. Beaker A is for the zinc strip.', '把銅放進硫酸銅溶液，看不到置換反應。燒杯 A 是用來放鋅片的。') },
    { if: 'add:agno3>a', say: tr('Keep the solutions separate: one salt solution per beaker.', '溶液不可混在一起：每個燒杯只裝一種鹽溶液。') },
    { if: 'add:cuso4>*', say: tr('The copper(II) sulfate belongs in beaker A only.', '硫酸銅溶液只能倒入燒杯 A。') },
  ],
  summary: [
    tr('A more reactive metal displaces a less reactive metal from a solution of its salt.', '活性較大的金屬能把活性較小的金屬從它的鹽溶液中置換出來。'),
    tr('Zinc + copper(II) sulfate: the blue fades and pink-brown copper is deposited. Copper + silver nitrate: silver crystals grow and the solution turns blue.', '鋅 + 硫酸銅：藍色變淡，析出紅棕色的銅。銅 + 硝酸銀：長出銀的晶體，溶液變成藍色。'),
    tr('Copper does not react with zinc sulfate, so the order of reactivity is Zn > Cu > Ag.', '銅不與硫酸鋅反應，所以活性順序是 Zn > Cu > Ag。'),
    tr('The reactive metal is oxidised (loses electrons); the ion of the less reactive metal is reduced (gains electrons). Spectator ions are left out of the ionic equation.', '活性大的金屬被氧化（失去電子）；活性較小的金屬離子被還原（得到電子）。旁觀離子不寫在離子反應式裡。'),
  ],
  cover: 9,
});
