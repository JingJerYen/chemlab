// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Standard electrode potentials / V
const E_ZN = -0.76;
const E_CU = 0.34;
const E_AG = 0.8;

const BLACK = '#7d8894';
const RED = '#d2483e';

/** Particle views: the surface of one metal strip (bottom) and the solution next to it. */
const SP = {
  zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
  zn2: { label: 'Zn^2+', color: '#d7e0ea', r: 10 },
  cu: { label: 'Cu', color: '#c0703a', r: 12 },
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 10 },
  ag: { label: 'Ag', color: '#cdd0d6', r: 12 },
  ag1: { label: 'Ag^+', color: '#f1f3f6', r: 10 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  no3: { label: 'NO3^-', color: '#8fd3a8', r: 11 },
};

/** @type {import('../../src/types').MicroDef} */
const ZINC_REST = {
  caption: tr('The zinc half-cell: `Zn` atoms in the strip, `Zn^2+` and `SO4^2-` ions in the solution. Nothing can flow until the circuit is complete.', '鋅半電池：鋅片中是 `Zn` 原子，溶液中有 `Zn^2+` 和 `SO4^2-` 離子。電路接通之前，什麼都不會流動。'),
  species: { zn: SP.zn, zn2: SP.zn2, so4: SP.so4 },
  init: { zn2: 5, so4: 5 },
  lattice: [{ species: 'zn', rows: 2, cols: 11 }],
};

/** @type {import('../../src/types').MicroDef} */
const ZINC_ANODE = {
  caption: tr('At the zinc strip (negative electrode): `Zn` atoms leave as `Zn^2+` and their electrons go round the wire. `NO3^-` from the salt bridge balances the new positive charge.', '鋅片（負極）上：`Zn` 原子變成 `Zn^2+` 離開，留下的電子沿導線流走。來自鹽橋的 `NO3^-` 平衡新增的正電荷。'),
  species: { zn: SP.zn, zn2: SP.zn2, so4: SP.so4, no3: SP.no3 },
  init: { zn2: 5, so4: 5, no3: 3 },
  lattice: [{ species: 'zn', rows: 2, cols: 11 }],
  rules: [{ a: 'zn', out: ['zn2'], rate: 0.035 }],
};

/** @type {import('../../src/types').MicroDef} */
const COPPER_CATHODE = {
  caption: tr('At the copper strip (positive electrode): each `Cu^2+` that arrives takes two electrons from the wire and joins the metal as a `Cu` atom.', '銅片（正極）上：每個到達的 `Cu^2+` 從導線取得兩個電子，變成 `Cu` 原子附著在金屬上。'),
  species: { cu: SP.cu, cu2: SP.cu2, so4: SP.so4 },
  init: { cu2: 10, so4: 8 },
  lattice: [{ species: 'cu', rows: 2, cols: 11 }],
  rules: [{ a: 'cu2', b: 'cu', out: ['cu', 'cu'], p: 0.5 }],
  sink: ['cu'],
};

/** @type {import('../../src/types').MicroDef} */
const SILVER_REST = {
  caption: tr('The silver half-cell: `Ag` atoms in the metal, `Ag^+` and `NO3^-` ions in the solution.', '銀半電池：金屬中是 `Ag` 原子，溶液中有 `Ag^+` 和 `NO3^-` 離子。'),
  species: { ag: SP.ag, ag1: SP.ag1, no3: SP.no3 },
  init: { ag1: 9, no3: 9 },
  lattice: [{ species: 'ag', rows: 2, cols: 11 }],
};

/** @type {import('../../src/types').MicroDef} */
const SILVER_CATHODE = {
  caption: tr('At the silver electrode (positive): `Ag^+` ions take one electron each and plate out as `Ag` atoms. The electrons come from copper, which is now being oxidised.', '銀電極（正極）上：每個 `Ag^+` 離子得到一個電子，變成 `Ag` 原子析出。電子來自銅，銅現在被氧化了。'),
  species: { ag: SP.ag, ag1: SP.ag1, no3: SP.no3 },
  init: { ag1: 9, no3: 9 },
  lattice: [{ species: 'ag', rows: 2, cols: 11 }],
  rules: [{ a: 'ag1', b: 'ag', out: ['ag', 'ag'], p: 0.5 }],
  sink: ['ag'],
};

export default defineExperiment({
  id: 'electrochemical-cells',
  title: tr('Electrochemical cells', '電化電池'),
  subtitle: tr('Build a Daniell cell, measure its e.m.f., then swap in a silver half-cell and predict the new reading.', '組裝丹尼爾電池並測量電動勢，再換上銀半電池，預測新的讀數。'),
  level: 'adv',
  field: 'physical',
  topics: ['electrochemistry', 'redox'],
  minutes: 50,
  difficulty: 2,
  symbol: 'Ec',
  objective: tr('Set up zinc, copper and silver half-cells, measure the e.m.f. of two cells with a high-resistance voltmeter and compare the readings with values predicted from standard electrode potentials.', '組裝鋅、銅、銀三種半電池，用高電阻伏特計測量兩組電池的電動勢，並與由標準還原電位預測的數值比較。'),
  theory: [
    tr('A metal dipping into a solution of its own ions is a **half-cell**. An equilibrium such as `Zn^2+(aq) + 2e^- <=> Zn(s)` is set up on the metal surface, and how far it lies to each side gives the metal its **electrode potential**, E°.', '金屬浸在含有自身離子的溶液中，就構成一個**半電池**。金屬表面會建立 `Zn^2+(aq) + 2e^- <=> Zn(s)` 這類的平衡，平衡偏向哪一邊、偏多少，決定了該金屬的**電極電位** E°。'),
    tr('Joining two half-cells with a wire and a **salt bridge** makes a cell. The half-cell with the more negative E° releases electrons (oxidation, the negative electrode). They flow through the wire to the half-cell with the more positive E°, where reduction takes place.', '用導線和**鹽橋**把兩個半電池連接起來，就成為電池。E° 較負的半電池釋出電子（氧化，負極）；電子經導線流到 E° 較正的半電池，在那裡發生還原。'),
    tr('The cell e.m.f. under standard conditions (1.0 mol dm⁻³ solutions, 298 K) is **E°cell = E°(positive electrode) − E°(negative electrode)**. A high-resistance voltmeter draws almost no current, so it reads the full e.m.f.', '標準狀態下（溶液濃度 1.0 mol dm⁻³、298 K）的電池電動勢為 **E°cell = E°（正極）− E°（負極）**。高電阻伏特計幾乎不取用電流，所以讀到的是完整的電動勢。'),
    tr('The salt bridge completes the circuit. Its ions move into the two solutions to keep each one electrically neutral. Potassium nitrate is used because its ions do not react with any of the solutions here.', '鹽橋使電路完整。鹽橋中的離子移入兩邊的溶液，讓兩邊都維持電中性。這裡使用硝酸鉀，是因為它的離子不會與本實驗的任何溶液反應。'),
  ],
  equations: [
    'Zn^2+(aq) + 2e^- <=> Zn(s)',
    'Cu^2+(aq) + 2e^- <=> Cu(s)',
    'Ag^+(aq) + e^- <=> Ag(s)',
    'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
    'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
  ],
  safety: [
    tr('Silver nitrate solution is corrosive and stains skin and clothes black: wear gloves and eye protection, and wipe up drips at once.', '硝酸銀溶液具腐蝕性，會把皮膚和衣物染黑：戴手套和護目鏡，滴出的溶液要立刻擦掉。'),
    tr('Copper(II) sulfate and zinc sulfate solutions are harmful and irritant, and both are toxic to aquatic life. Collect all three solutions for disposal: nothing goes down the sink.', '硫酸銅和硫酸鋅溶液有害且具刺激性，兩者都對水生生物有毒。三種溶液都要收集起來統一處理：任何東西都不可倒入水槽。'),
    tr('Handle the salt bridge strips with tongs or forceps, and use a fresh strip for each cell.', '用坩堝鉗或鑷子拿取鹽橋濾紙條，每組電池都要換一條新的。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'znstrip', name: tr('Zinc strip (cleaned)', '鋅片（已清潔）'), formula: 'Zn', color: C.zinc, form: 'solid' },
    { id: 'custrip', name: tr('Copper strip (cleaned)', '銅片（已清潔）'), formula: 'Cu', color: C.copper, form: 'solid' },
    { id: 'agstrip', name: tr('Silver strip (cleaned)', '銀片（已清潔）'), formula: 'Ag', color: C.silver, form: 'solid' },
  ],
  tools: [
    { id: 'lead-black', name: tr('Black lead (COM)', '黑色導線（COM）'), icon: 'tongs' },
    { id: 'lead-red', name: tr('Red lead (V)', '紅色導線（V）'), icon: 'tongs' },
  ],
  scene: [
    { id: 'meter', kind: 'meter', x: 150, label: tr('Voltmeter', '伏特計'), props: { title: tr('Volts DC', '直流電壓') }, state: { reading: '0.00', unit: 'V' } },
    { id: 'znb', kind: 'beaker', x: 315, label: tr('Zinc sulfate', '硫酸鋅'), state: { level: 0.62, color: C.water } },
    { id: 'cub', kind: 'beaker', x: 465, label: tr('Copper(II) sulfate', '硫酸銅'), props: { labelRow: 1 }, state: { level: 0.62, color: C.cuso4 } },
    { id: 'agb', kind: 'beaker', x: 615, label: tr('Silver nitrate', '硝酸銀'), state: { level: 0.62, color: C.water } },
    { id: 'dish', kind: 'petri', x: 745, scale: 0.8, label: tr('Salt bridges', '鹽橋'), props: { labelRow: 1 }, state: { level: 0.5, color: C.water, solid: 0.35, solidKind: 'strip', solidColor: '#f1efe6' } },
    { id: 'zn', kind: 'electrode', in: 'znb', label: tr('Zinc', '鋅片'), props: { side: 'left', metal: 'zinc', labelRow: 2 }, state: { visible: 0 } },
    { id: 'cu', kind: 'electrode', in: 'cub', label: tr('Copper', '銅片'), props: { side: 'left', metal: 'copper', labelRow: 2 }, state: { visible: 0, dx: 25 } },
    { id: 'ag', kind: 'electrode', in: 'agb', label: tr('Silver', '銀片'), props: { side: 'right', metal: 'silver', labelRow: 2 }, state: { visible: 0 } },
    { id: 'sb1', kind: 'saltBridge', props: { from: 'znb', to: 'cub' }, state: { visible: 0 } },
    { id: 'sb2', kind: 'saltBridge', props: { from: 'cub', to: 'agb' }, state: { visible: 0 } },
    // Electrons run from `from` to `to` when a wire is on.
    { id: 'wZnCom', kind: 'wire', props: { from: 'zn', to: 'meter', toPort: 'neg', color: BLACK }, state: { visible: 0 } },
    { id: 'wVCu', kind: 'wire', props: { from: 'meter', fromPort: 'pos', to: 'cu', color: RED }, state: { visible: 0 } },
    { id: 'wCuCom', kind: 'wire', props: { from: 'cu', to: 'meter', toPort: 'neg', color: BLACK }, state: { visible: 0 } },
    { id: 'wVAg', kind: 'wire', props: { from: 'meter', fromPort: 'pos', to: 'ag', color: RED }, state: { visible: 0 } },
  ],
  micro: ZINC_REST,
  steps: [
    {
      title: tr('Stand the zinc strip in the zinc sulfate solution', '將鋅片立在硫酸鋅溶液中'),
      detail: tr('Each metal goes into a 1.0 mol dm⁻³ solution of **its own ions**. The strips have been rubbed with emery paper to remove the oxide layer, then rinsed.', '每種金屬都要放進含有**自身離子**的 1.0 mol dm⁻³ 溶液。金屬片已先用砂紙磨去氧化層，再沖洗乾淨。'),
      hints: [tr('A half-cell is a metal in contact with a solution of its own ions.', '半電池就是金屬與含有自身離子的溶液互相接觸。')],
      action: { type: 'add', reagent: 'znstrip', to: 'znb', amount: tr('1 strip', '1 片') },
      effects: [{ on: 'zn', set: { visible: 1 }, over: 0.6 }, { sfx: 'click', delay: 0.4 }],
      observe: tr('A grey zinc strip stands in colourless zinc sulfate solution. This is the zinc half-cell.', '灰色的鋅片立在無色的硫酸鋅溶液中。這就是鋅半電池。'),
      equation: 'Zn^2+(aq) + 2e^- <=> Zn(s)',
      wrong: [
        { if: 'add:znstrip>cub', say: tr('Zinc placed straight into copper(II) sulfate reacts on the spot: copper plates onto the zinc and no electrons go through a wire. Keep each metal in a solution of its own ions.', '鋅直接放進硫酸銅溶液會當場反應：銅析出在鋅片上，電子不會經過導線。每種金屬都要放在含有自身離子的溶液中。') },
        { if: 'add:znstrip>agb', say: tr('Zinc would displace silver directly from silver nitrate. Each metal goes in a solution of its own ions.', '鋅會直接把硝酸銀中的銀置換出來。每種金屬都要放在含有自身離子的溶液中。') },
      ],
    },
    {
      title: tr('Stand the copper strip in the copper(II) sulfate solution', '將銅片立在硫酸銅溶液中'),
      action: { type: 'add', reagent: 'custrip', to: 'cub', amount: tr('1 strip', '1 片') },
      effects: [{ on: 'cu', set: { visible: 1 }, over: 0.6 }, { sfx: 'click', delay: 0.4 }],
      observe: tr('A pink-brown copper strip stands in blue copper(II) sulfate solution: the copper half-cell.', '紅棕色的銅片立在藍色的硫酸銅溶液中：這是銅半電池。'),
      equation: 'Cu^2+(aq) + 2e^- <=> Cu(s)',
      wrong: [
        { if: 'add:custrip>znb', say: tr('Copper belongs in the copper(II) sulfate solution, with its own ions.', '銅片要放在硫酸銅溶液中，與自身的離子在一起。') },
        { if: 'add:custrip>agb', say: tr('Copper would react directly with silver nitrate. Put it in the copper(II) sulfate.', '銅會直接與硝酸銀反應。請把它放進硫酸銅溶液。') },
      ],
    },
    {
      title: tr('Clip the black lead (COM) onto the zinc electrode', '將黑色導線（COM）夾在鋅電極上'),
      detail: tr('A digital voltmeter shows a positive reading when its V terminal is joined to the positive electrode and COM to the negative one.', '數位伏特計的 V 端接正極、COM 端接負極時，讀數為正值。'),
      hints: [tr('Zinc is the more reactive metal: it gives up electrons more readily, so it becomes the negative electrode.', '鋅是比較活潑的金屬：它比較容易失去電子，所以成為負極。')],
      action: { type: 'use', tool: 'lead-black', on: 'zn' },
      effects: [{ on: 'wZnCom', set: { visible: 1 }, over: 0.4 }, { sfx: 'click' }],
      observe: tr('The black lead joins the zinc strip to the COM terminal.', '黑色導線把鋅片接到 COM 端。'),
      wrong: [{ if: 'use:lead-black>cu', say: tr('That would make the reading negative. COM goes to the electrode you expect to be negative: the more reactive metal, zinc.', '這樣讀數會變成負值。COM 要接在你預期為負極的電極上：也就是比較活潑的金屬，鋅。') }],
    },
    {
      title: tr('Clip the red lead (V) onto the copper electrode', '將紅色導線（V）夾在銅電極上'),
      action: { type: 'use', tool: 'lead-red', on: 'cu' },
      effects: [{ on: 'wVCu', set: { visible: 1 }, over: 0.4 }, { sfx: 'click' }],
      observe: tr('Both leads are connected, but the voltmeter still reads 0.00 V.', '兩條導線都接好了，但伏特計的讀數仍是 0.00 V。'),
      wrong: [{ if: 'use:lead-red>zn', say: tr('The black lead is already on zinc. The red lead goes to the other electrode.', '黑色導線已經接在鋅上了。紅色導線要接另一個電極。') }],
    },
    {
      title: tr('Explain the zero reading', '解釋讀數為零的原因'),
      action: {
        type: 'choose',
        prompt: tr('Both electrodes are wired to the voltmeter, yet it reads 0.00 V. What is missing?', '兩個電極都已接上伏特計，讀數卻是 0.00 V。還缺少什麼？'),
        options: [
          tr('The solutions are too dilute to conduct', '溶液太稀，無法導電'),
          tr('The voltmeter leads are the wrong way round', '伏特計的導線接反了'),
          tr('A path for ions between the two solutions, to complete the circuit', '讓離子在兩種溶液之間移動的通路，使電路完整'),
          tr('A power supply to drive the current', '用來推動電流的直流電源供應器'),
        ],
        answer: 2,
        feedback: [
          tr('Both solutions are 1.0 mol dm⁻³ and conduct very well.', '兩種溶液的濃度都是 1.0 mol dm⁻³，導電性很好。'),
          tr('Reversed leads would give a negative reading, not zero.', '導線接反的話，讀數會是負值，不是零。'),
          null,
          tr('A cell is the source of the e.m.f. It needs no power supply.', '電池本身就是電動勢的來源，不需要電源供應器。'),
        ],
      },
      explain: tr('Electrons can travel through the wire, but the circuit is only complete when ions can move between the two beakers. Without that, charge would build up in each solution and stop the reactions at once. The same thing happens if a salt bridge is lifted out of a working cell: the reading drops to zero.', '電子可以經由導線移動，但只有當離子能在兩個燒杯之間移動時，電路才算完整。否則電荷會在兩邊的溶液中累積，反應立刻停止。把鹽橋從運作中的電池取出也一樣：讀數會降到零。'),
    },
    {
      title: tr('Predict the e.m.f. of the zinc and copper cell', '預測鋅銅電池的電動勢'),
      detail: tr('E°(`Zn^2+`/Zn) = −0.76 V and E°(`Cu^2+`/Cu) = +0.34 V.', '已知 E°(`Zn^2+`/Zn) = −0.76 V，E°(`Cu^2+`/Cu) = +0.34 V。'),
      hints: [tr('Subtract the more negative E° from the more positive one.', '用較正的 E° 減去較負的 E°。')],
      action: {
        type: 'input',
        prompt: tr('Use E°cell = E°(positive electrode) − E°(negative electrode). What is E°cell for the zinc and copper cell?', '利用 E°cell = E°（正極）− E°（負極）。鋅銅電池的 E°cell 是多少？'),
        answer: E_CU - E_ZN,
        tolerance: 0.01,
        unit: 'V',
        solution: tr('E°cell = (+0.34) − (−0.76) = +1.10 V. Copper has the more positive E°, so it is the positive electrode.', 'E°cell = (+0.34) − (−0.76) = +1.10 V。銅的 E° 較正，所以銅是正極。'),
      },
    },
    {
      title: tr('Join the two beakers with a salt bridge', '用鹽橋連接兩個燒杯'),
      detail: tr('Click the dish. A strip of filter paper soaked in saturated potassium nitrate solution is lifted out with forceps and laid so that one end dips into each solution.', '點一下培養皿。用鑷子夾起一條浸過飽和硝酸鉀溶液的濾紙，放置時讓兩端各浸入一種溶液。'),
      hints: [tr('The strips soaking in the dish provide the path for ions.', '浸泡在培養皿裡的濾紙條可以提供離子移動的通路。')],
      action: { type: 'tap', item: 'dish' },
      effects: [
        { on: 'sb1', set: { visible: 1 }, over: 0.5 },
        { on: 'dish', set: { solid: 0.2 }, over: 0.4 },
        { on: 'meter', set: { reading: '1.09' }, over: 0.2, delay: 0.6 },
        { on: 'wZnCom', set: { on: 1 }, over: 0.3, delay: 0.6 },
        { on: 'wVCu', set: { on: 1 }, over: 0.3, delay: 0.6 },
        { sfx: 'beep', delay: 0.6 },
      ],
      settle: 2,
      observe: tr('As soon as the salt bridge touches both solutions the voltmeter jumps to 1.09 V and holds steady.', '鹽橋一接觸到兩邊的溶液，伏特計的讀數立刻跳到 1.09 V，並保持穩定。'),
      explain: tr('The yellow dots show the direction in which electrons are pushed through the external circuit: from zinc, through the meter, to copper. The voltmeter has a very high resistance, so only a tiny current actually flows.', '黃色小點顯示電子在外電路中被推動的方向：從鋅出發，經過伏特計，到達銅。伏特計的電阻非常高，所以實際上只有極小的電流通過。'),
      micro: ZINC_ANODE,
    },
    {
      title: tr('Record the cell e.m.f.', '記錄電池的電動勢'),
      detail: tr('Click the voltmeter to record its reading.', '點一下伏特計，記錄讀數。'),
      action: { type: 'measure', item: 'meter' },
      record: [{ label: tr('E cell, Zn/Cu', 'Zn/Cu 電池電動勢'), value: 1.09, unit: 'V' }],
      observe: tr('Zinc and copper cell: 1.09 V, with copper positive. This is very close to the predicted 1.10 V.', '鋅銅電池：1.09 V，銅為正極。這與預測的 1.10 V 非常接近。'),
      equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
      explain: tr('Small differences from E°cell are normal: the temperature is not exactly 298 K and the solutions are not perfectly ideal.', '與 E°cell 有些微差異是正常的：溫度不會剛好是 298 K，溶液也不是完全理想的溶液。'),
    },
    {
      title: tr('Identify the electrodes', '辨認兩個電極'),
      action: {
        type: 'choose',
        prompt: tr('Which description of the working zinc and copper cell is correct?', '下列關於運作中鋅銅電池的敘述，哪一項正確？'),
        options: [
          tr('Copper is the anode; electrons flow through the wire from copper to zinc', '銅是陽極；電子經導線由銅流向鋅'),
          tr('Zinc is the cathode, where `Zn^2+` ions are reduced; electrons flow from zinc to copper', '鋅是陰極，`Zn^2+` 離子在此被還原；電子由鋅流向銅'),
          tr('Electrons flow through the salt bridge from zinc to copper', '電子經鹽橋由鋅流向銅'),
          tr('Zinc is the anode, where oxidation happens; electrons flow through the wire from zinc to copper', '鋅是陽極，在此發生氧化；電子經導線由鋅流向銅'),
        ],
        answer: 3,
        feedback: [
          tr('Copper has the more positive E°, so reduction happens there. It receives electrons.', '銅的 E° 較正，所以還原發生在銅電極。它是接受電子的一方。'),
          tr('The direction is right, but zinc atoms lose electrons: that is oxidation, which happens at the anode.', '方向是對的，但鋅原子是失去電子：這是氧化，發生在陽極。'),
          tr('Only ions move through the salt bridge. Electrons travel in the metal wire.', '鹽橋中只有離子在移動。電子是在金屬導線中傳遞。'),
          null,
        ],
      },
      explain: tr('Oxidation at the anode: `Zn(s) -> Zn^2+(aq) + 2e^-`. Reduction at the cathode: `Cu^2+(aq) + 2e^- -> Cu(s)`. In a cell the anode is the negative electrode.', '陽極發生氧化：`Zn(s) -> Zn^2+(aq) + 2e^-`。陰極發生還原：`Cu^2+(aq) + 2e^- -> Cu(s)`。在電化電池中，陽極是負極。'),
      micro: COPPER_CATHODE,
    },
    {
      title: tr('Stand the silver strip in the silver nitrate solution', '將銀片立在硝酸銀溶液中'),
      detail: tr('Now replace the zinc half-cell with a silver one. Copper will be paired with a less reactive metal this time.', '現在把鋅半電池換成銀半電池。這一次，與銅配對的是活性較小的金屬。'),
      action: { type: 'add', reagent: 'agstrip', to: 'agb', amount: tr('1 strip', '1 片') },
      effects: [{ on: 'ag', set: { visible: 1 }, over: 0.6 }, { sfx: 'click', delay: 0.4 }],
      observe: tr('A bright silver strip stands in colourless silver nitrate solution: the silver half-cell.', '光亮的銀片立在無色的硝酸銀溶液中：這是銀半電池。'),
      equation: 'Ag^+(aq) + e^- <=> Ag(s)',
      micro: SILVER_REST,
      wrong: [{ if: 'add:agstrip>cub', say: tr('Silver goes in the silver nitrate solution, with its own ions.', '銀片要放在硝酸銀溶液中，與自身的離子在一起。') }],
    },
    {
      title: tr('Predict the e.m.f. of the copper and silver cell', '預測銅銀電池的電動勢'),
      detail: tr('E°(`Cu^2+`/Cu) = +0.34 V and E°(`Ag^+`/Ag) = +0.80 V.', '已知 E°(`Cu^2+`/Cu) = +0.34 V，E°(`Ag^+`/Ag) = +0.80 V。'),
      hints: [tr('Both values are positive. The cell e.m.f. is still the difference between them.', '兩個數值都是正的。電池電動勢仍然是兩者的差。')],
      action: {
        type: 'input',
        prompt: tr('What is E°cell for a cell made from the copper and silver half-cells?', '由銅半電池和銀半電池組成的電池，E°cell 是多少？'),
        answer: E_AG - E_CU,
        tolerance: 0.025,
        unit: 'V',
        solution: tr('E°cell = (+0.80) − (+0.34) = +0.46 V. The value is not doubled for the two `Ag^+` ions in the equation: E° does not depend on how many electrons are transferred.', 'E°cell = (+0.80) − (+0.34) = +0.46 V。雖然方程式中有兩個 `Ag^+` 離子，數值並不用乘以 2：E° 與轉移的電子數無關。'),
      },
    },
    {
      title: tr('Predict the polarity', '預測正負極'),
      action: {
        type: 'choose',
        prompt: tr('In the copper and silver cell, which electrode will be negative?', '銅銀電池中，哪一個電極是負極？'),
        options: [
          tr('Copper, because its E° is less positive than that of silver, so copper is oxidised', '銅，因為它的 E° 沒有銀那麼正，所以銅被氧化'),
          tr('Silver, because it is the less reactive metal', '銀，因為它是活性較小的金屬'),
          tr('Copper again, because copper is always the positive electrode', '又是銅，因為銅永遠是正極'),
          tr('Neither: both E° values are positive, so no current flows', '都不是：兩個 E° 都是正值，所以沒有電流'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The less reactive metal holds on to its electrons: its ions are reduced, which makes it the positive electrode.', '活性較小的金屬比較不容易失去電子：它的離子被還原，所以它是正極。'),
          tr('Copper was positive when paired with zinc. Polarity depends on the other half-cell.', '銅與鋅配對時是正極。正負極取決於另一個半電池是什麼。'),
          tr('Only the difference between the two E° values matters, not their signs.', '重要的只是兩個 E° 的差，與它們的正負號無關。'),
        ],
      },
      explain: tr('The half-cell with the more positive E° is reduced. Next to silver (+0.80 V), copper (+0.34 V) is the one that gives up electrons, so it changes from positive electrode to negative electrode.', 'E° 較正的半電池發生還原。與銀（+0.80 V）配對時，銅（+0.34 V）是失去電子的一方，所以銅由正極變成負極。'),
    },
    {
      title: tr('Bridge the copper and silver beakers with a fresh strip', '用新的濾紙條連接銅和銀的燒杯'),
      detail: tr('Click the dish again. The old strip is thrown away: it carries zinc and copper ions. Potassium nitrate is essential here, because a chloride bridge would precipitate silver chloride.', '再點一下培養皿。舊的濾紙條沾有鋅離子和銅離子，要丟棄。這裡一定要用硝酸鉀，因為含氯離子的鹽橋會產生氯化銀沉澱。'),
      action: { type: 'tap', item: 'dish' },
      effects: [
        { on: 'sb1', set: { visible: 0 }, over: 0.4 },
        { on: 'meter', set: { reading: '0.00' }, over: 0.2 },
        { on: 'wZnCom', set: { on: 0 }, over: 0.2 },
        { on: 'wVCu', set: { on: 0 }, over: 0.2 },
        { on: 'sb2', set: { visible: 1 }, over: 0.5, delay: 0.5 },
        { on: 'dish', set: { solid: 0.1 }, over: 0.4 },
      ],
      observe: tr('With the first bridge lifted out the reading falls to 0.00 V. A fresh bridge now links the copper and silver half-cells.', '取出第一條鹽橋後，讀數降到 0.00 V。現在新的鹽橋連接銅半電池和銀半電池。'),
    },
    {
      title: tr('Move the red lead (V) to the silver electrode', '將紅色導線（V）移到銀電極上'),
      hints: [tr('The V terminal goes to the electrode you predicted to be positive.', 'V 端要接在你預測為正極的電極上。')],
      action: { type: 'use', tool: 'lead-red', on: 'ag' },
      effects: [
        { on: 'wVCu', set: { visible: 0 }, over: 0.3 },
        { on: 'wVAg', set: { visible: 1 }, over: 0.4, delay: 0.2 },
        { sfx: 'click', delay: 0.3 },
      ],
      observe: tr('The red lead is now on silver. The copper electrode is free for the black lead.', '紅色導線現在接在銀上。銅電極空出來，可以接黑色導線。'),
      wrong: [{ if: 'use:lead-black>cu', say: tr('Move the red lead off the copper electrode first.', '先把紅色導線從銅電極上移開。') }],
    },
    {
      title: tr('Move the black lead (COM) from zinc to the copper electrode', '將黑色導線（COM）從鋅移到銅電極上'),
      action: { type: 'use', tool: 'lead-black', on: 'cu' },
      effects: [
        { on: 'wZnCom', set: { visible: 0 }, over: 0.3 },
        { on: 'wCuCom', set: { visible: 1 }, over: 0.4, delay: 0.2 },
        { on: 'meter', set: { reading: '0.45' }, over: 0.2, delay: 0.7 },
        { on: 'wCuCom', set: { on: 1 }, over: 0.3, delay: 0.7 },
        { on: 'wVAg', set: { on: 1 }, over: 0.3, delay: 0.7 },
        { sfx: 'beep', delay: 0.7 },
      ],
      settle: 2,
      observe: tr('The voltmeter reads +0.45 V with COM on copper: copper is now the negative electrode.', 'COM 接在銅上時，伏特計的讀數為 +0.45 V：銅現在是負極。'),
      equation: 'Cu(s) + 2Ag^+(aq) -> Cu^2+(aq) + 2Ag(s)',
      explain: tr('Electrons are now pushed from copper to silver. The same copper half-cell that was reduced next to zinc is oxidised next to silver.', '現在電子由銅被推向銀。同一個銅半電池，與鋅配對時發生還原，與銀配對時則發生氧化。'),
      micro: SILVER_CATHODE,
      wrong: [{ if: 'use:lead-black>ag', say: tr('The red lead is on silver. COM goes to the other electrode of this cell: copper.', '紅色導線接在銀上。COM 要接這組電池的另一個電極：銅。') }],
    },
    {
      title: tr('Record the e.m.f. of the copper and silver cell', '記錄銅銀電池的電動勢'),
      action: { type: 'measure', item: 'meter' },
      record: [{ label: tr('E cell, Cu/Ag', 'Cu/Ag 電池電動勢'), value: 0.45, unit: 'V' }],
      observe: tr('Copper and silver cell: 0.45 V, with silver positive. The prediction was 0.46 V.', '銅銀電池：0.45 V，銀為正極。預測值是 0.46 V。'),
    },
    {
      title: tr('Combine your results', '綜合你的結果'),
      detail: tr('Electrode potentials are measured on one scale, so cell e.m.f. values add up along it.', '電極電位都是在同一個標度上量的，所以電池電動勢可以沿著這個標度相加。'),
      hints: [tr('Zinc to copper, then copper to silver: the two steps together span zinc to silver.', '鋅到銅，再從銅到銀：兩段合起來就是鋅到銀。')],
      action: {
        type: 'input',
        prompt: tr('Use your two measured values to predict the reading of a cell made from the zinc and silver half-cells.', '利用你測得的兩個數值，預測由鋅半電池和銀半電池組成的電池讀數是多少。'),
        answer: (d) => d['E cell, Zn/Cu'] + d['E cell, Cu/Ag'],
        tolerance: 0.015,
        unit: 'V',
        solution: tr('E(Zn/Ag) = E(Zn/Cu) + E(Cu/Ag) = 1.09 + 0.45 = 1.54 V. From the data book: (+0.80) − (−0.76) = 1.56 V. Zinc would be the negative electrode.', 'E(Zn/Ag) = E(Zn/Cu) + E(Cu/Ag) = 1.09 + 0.45 = 1.54 V。查表值：(+0.80) − (−0.76) = 1.56 V。鋅會是負極。'),
      },
    },
  ],
  wrong: [
    { if: 'tap:dish', say: tr('The salt bridge goes in when both half-cells and the voltmeter leads are ready.', '兩個半電池和伏特計的導線都準備好之後，才放上鹽橋。') },
    { if: 'tap:meter', say: tr('There is no new reading to record yet.', '目前還沒有新的讀數可以記錄。') },
    { if: 'add:agstrip>znb', say: tr('Silver goes in the silver nitrate solution, with its own ions.', '銀片要放在硝酸銀溶液中，與自身的離子在一起。') },
  ],
  summary: [
    tr('A half-cell is a metal in a solution of its own ions. Two half-cells, a wire and a salt bridge make a cell.', '半電池是金屬浸在含有自身離子的溶液中。兩個半電池加上導線和鹽橋，就組成電池。'),
    tr('E°cell = E°(positive electrode) − E°(negative electrode): 1.10 V for zinc and copper, 0.46 V for copper and silver.', 'E°cell = E°（正極）− E°（負極）：鋅銅電池為 1.10 V，銅銀電池為 0.46 V。'),
    tr('The half-cell with the more negative E° is oxidised. Electrons flow from it through the wire; ions move through the salt bridge.', 'E° 較負的半電池發生氧化。電子由它經導線流出；離子則經鹽橋移動。'),
    tr('Copper is the positive electrode next to zinc but the negative electrode next to silver: polarity depends on the pair.', '銅與鋅配對時是正極，與銀配對時卻是負極：正負極取決於配對的對象。'),
    tr('Use a high-resistance voltmeter so that almost no current is drawn, and a fresh potassium nitrate bridge for each cell.', '使用高電阻伏特計，幾乎不取用電流；每組電池都要換一條新的硝酸鉀鹽橋。'),
  ],
  cover: 8,
});
