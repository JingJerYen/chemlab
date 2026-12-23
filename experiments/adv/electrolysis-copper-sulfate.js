// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const F = 96500; // C mol^-1
const M_CU = 63.5;
const FRESH_CU = '#d98a5a'; // freshly deposited copper is salmon pink

const BALANCE_X = 150;
const CELL_X = 410;
const CELL_SCALE = 1.2;
const ROD = 30; // distance of each electrode from the centre of the cell

/**
 * Lift an electrode out of the cell, stand it on the balance, show its mass and put it back.
 * Electrodes cannot be dragged, so the trip is animated with the dx/dy offsets.
 * @param {'cathode' | 'anode'} id
 * @param {string} reading
 * @returns {import('../../src/types').Effect[]}
 */
function weigh(id, reading) {
  const dx = BALANCE_X - (CELL_X + (id === 'cathode' ? -ROD : ROD));
  return [
    { on: id, set: { dy: -160 }, over: 0.45 },
    { on: id, set: { dx }, over: 0.6, delay: 0.4 },
    { on: id, set: { dy: -34 }, over: 0.35, delay: 0.95 },
    { on: 'balance', set: { reading }, over: 0.2, delay: 1.3 },
    { sfx: 'beep', delay: 1.4 },
    { on: id, set: { dy: -160 }, over: 0.35, delay: 2.3 },
    { on: 'balance', set: { reading: '0.000' }, over: 0.2, delay: 2.4 },
    { on: id, set: { dx: 0 }, over: 0.6, delay: 2.6 },
    { on: id, set: { dy: 0 }, over: 0.4, delay: 3.15 },
  ];
}

const SPECIES = {
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  e: { label: 'e^-', color: '#ffe98a', r: 7 },
  cu: { label: 'Cu', color: '#c0703a', r: 11 },
  cuA: { label: 'Cu', color: '#c0703a', r: 12 },
};

export default defineExperiment({
  id: 'electrolysis-copper-sulfate',
  title: tr('Electrolysis of copper(II) sulfate with copper electrodes', '用銅電極電解硫酸銅溶液'),
  subtitle: tr('Weigh the electrodes before and after, and test Faraday’s laws with Q = It.', '秤量電解前後電極的質量，用 Q = It 驗證法拉第電解定律。'),
  level: 'adv',
  field: 'physical',
  topics: ['electrochemistry'],
  minutes: 60,
  difficulty: 3,
  symbol: 'Cu',
  objective: tr('Electrolyse copper(II) sulfate solution between copper electrodes with a known current for a known time, measure the change in mass of each electrode and compare it with the mass predicted from the charge passed.', '以已知的電流和時間，用銅電極電解硫酸銅溶液，測量兩個電極的質量變化，並與由通過的電量算出的理論質量比較。'),
  theory: [
    tr('With **copper electrodes** the anode itself takes part. At the anode copper atoms are oxidised and go into solution as `Cu^2+`; at the cathode `Cu^2+` ions are reduced and plate out as copper metal. Copper is transferred from one electrode to the other.', '使用**銅電極**時，陽極本身也會參與反應。陽極的銅原子被氧化，變成 `Cu^2+` 進入溶液；陰極的 `Cu^2+` 離子被還原，以金屬銅的形式析出。銅就這樣從一個電極轉移到另一個電極。'),
    tr('For every `Cu^2+` ion discharged at the cathode, one is released at the anode. The concentration of `Cu^2+(aq)` therefore does not change, and the solution stays the same blue.', '陰極每有一個 `Cu^2+` 離子放電，陽極就釋出一個 `Cu^2+`。因此 `Cu^2+(aq)` 的濃度不變，溶液的藍色也維持不變。'),
    tr('The charge passed is `Q = It` (coulombs = amps × seconds). One mole of electrons carries 96 500 C, the **Faraday constant** F. Each copper ion needs two electrons, so moles of copper = Q ÷ (2F), and the mass follows from M = 63.5 g mol⁻¹.', '通過的電量為 `Q = It`（庫侖 = 安培 × 秒）。1 莫耳電子帶有 96 500 C 的電量，稱為**法拉第常數** F。每個銅離子需要兩個電子，所以銅的莫耳數 = Q ÷ (2F)，再用 M = 63.5 g mol⁻¹ 就能算出質量。'),
  ],
  equations: [
    'Cu(s) -> Cu^2+(aq) + 2e^-',
    'Cu^2+(aq) + 2e^- -> Cu(s)',
  ],
  safety: [
    tr('Copper(II) sulfate solution is harmful if swallowed, irritates eyes and skin and is toxic to aquatic life: wear eye protection and collect the solution for reuse, never pour it down the sink.', '硫酸銅溶液誤食有害，會刺激眼睛和皮膚，對水生生物有毒：務必戴護目鏡，溶液要回收再利用，絕對不可倒入水槽。'),
    tr('Use a low-voltage d.c. supply. Keep the electrodes from touching: a short circuit overheats the leads.', '使用低電壓的直流電源供應器。避免兩個電極互相接觸：短路會使導線過熱。'),
    tr('Switch off before disconnecting or handling the electrodes.', '拆除接線或拿取電極前，要先關閉電源。'),
    tr('Handle the electrodes by their top edges only, so that grease from your fingers does not stop the copper sticking.', '只能拿電極的上緣，以免手指上的油脂使銅無法附著。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'cuso4', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '0.50 M', color: C.cuso4, form: 'solution', hazards: ['irritant', 'environment'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['wash-bottle', 'hairdryer', 'cloth'],
  scene: [
    { id: 'balance', kind: 'balance', x: BALANCE_X, label: tr('Balance (3 d.p.)', '天平（小數 3 位）'), state: { reading: '0.000', unit: 'g' } },
    { id: 'cell', kind: 'beaker', x: CELL_X, scale: CELL_SCALE, label: tr('Electrolysis cell', '電解槽') },
    { id: 'cathode', kind: 'electrode', in: 'cell', label: tr('Cathode', '陰極'), props: { side: 'left', metal: 'copper', sign: '-' } },
    { id: 'anode', kind: 'electrode', in: 'cell', label: tr('Anode', '陽極'), props: { side: 'right', metal: 'copper', sign: '+' } },
    { id: 'psu', kind: 'powerSupply', x: 670, label: tr('Power supply', '直流電源供應器'), state: { on: 0, reading: '0.50', unit: 'A' } },
    { id: 'wNeg', kind: 'wire', props: { from: 'psu', fromPort: 'neg', to: 'cathode', color: '#20262c' }, state: { visible: 0 } },
    { id: 'wPos', kind: 'wire', props: { from: 'psu', fromPort: 'pos', to: 'anode', color: '#d2483e', reverse: true }, state: { visible: 0 } },
  ],
  micro: {
    caption: tr('The particle view shows the solution in the cell.', '粒子示意圖顯示的是電解槽中的溶液。'),
    species: SPECIES,
    init: {},
  },
  steps: [
    {
      title: tr('Weigh the clean, dry cathode', '秤量乾淨且乾燥的陰極'),
      detail: tr('Click the left electrode. Both copper strips have been cleaned with emery paper, rinsed and dried, so that fresh copper will stick to them.', '點一下左邊的電極。兩片銅片都已經用砂紙磨亮、沖洗並乾燥，這樣新析出的銅才能附著在上面。'),
      action: { type: 'tap', item: 'cathode' },
      effects: weigh('cathode', '8.871'),
      settle: 3.6,
      record: [{ label: tr('Cathode before', '電解前陰極質量'), value: 8.871, unit: 'g' }],
      observe: tr('Cathode before electrolysis: 8.871 g.', '電解前陰極的質量：8.871 g。'),
    },
    {
      title: tr('Weigh the clean, dry anode', '秤量乾淨且乾燥的陽極'),
      detail: tr('Click the right electrode.', '點一下右邊的電極。'),
      action: { type: 'tap', item: 'anode' },
      effects: weigh('anode', '9.352'),
      settle: 3.6,
      record: [{ label: tr('Anode before', '電解前陽極質量'), value: 9.352, unit: 'g' }],
      observe: tr('Anode before electrolysis: 9.352 g.', '電解前陽極的質量：9.352 g。'),
    },
    {
      title: tr('Fill the cell with copper(II) sulfate solution', '將硫酸銅溶液倒入電解槽'),
      detail: tr('Pour in enough solution to cover about two thirds of each electrode, and check that the strips are parallel and do not touch.', '倒入足量的溶液，淹過每個電極約三分之二的高度，並確認兩片銅片互相平行、沒有接觸。'),
      action: { type: 'add', reagent: 'cuso4', to: 'cell', amount: tr('about 150 mL', '約 150 mL') },
      effects: [{ on: 'cell', set: { level: 0.62, color: C.cuso4 }, over: 1.4 }],
      observe: tr('A clear blue solution surrounds both copper strips.', '兩片銅片都浸在澄清的藍色溶液中。'),
      explain: tr('The blue colour is the hydrated `Cu^2+` ion.', '藍色來自水合的 `Cu^2+` 離子。'),
      microAdd: { cu2: 8, so4: 8 },
      wrong: [{ if: 'add:water>cell', say: tr('Water has almost no ions to carry the current, and no copper ions to deposit. Use the copper(II) sulfate solution.', '水中幾乎沒有離子可以傳導電流，也沒有銅離子可以析出。請用硫酸銅溶液。') }],
    },
    {
      title: tr('Predict what happens at the anode', '預測陽極發生的變化'),
      action: {
        type: 'choose',
        prompt: tr('The anode is made of copper, not graphite. What do you expect to happen there?', '陽極的材料是銅，不是石墨。你預期那裡會發生什麼變化？'),
        options: [
          tr('Bubbles of oxygen form on it', '表面產生氧氣的氣泡'),
          tr('Copper is deposited on it', '表面有銅析出'),
          tr('Sulfate ions are discharged as sulfur dioxide', '硫酸根離子放電，產生二氧化硫'),
          tr('Copper atoms lose electrons and dissolve as `Cu^2+` ions', '銅原子失去電子，變成 `Cu^2+` 離子而溶解'),
        ],
        answer: 3,
        feedback: [
          tr('That is what happens with an inert anode. Copper metal is oxidised more easily than water.', '使用惰性陽極時才會這樣。金屬銅比水更容易被氧化。'),
          tr('Deposition is reduction. It happens at the cathode, where electrons are supplied.', '析出是還原反應，發生在提供電子的陰極。'),
          tr('Sulfate ions are very hard to oxidise and stay in solution.', '硫酸根離子很難被氧化，會留在溶液中。'),
          null,
        ],
      },
      explain: tr('Oxidation happens at the anode. The easiest oxidation available is that of the copper electrode itself: `Cu -> Cu^2+ + 2e^-`.', '陽極發生氧化反應。這裡最容易發生的氧化，就是銅電極本身的氧化：`Cu -> Cu^2+ + 2e^-`。'),
    },
    {
      title: tr('Connect the leads and switch on at 0.50 A', '接上導線，打開電源，電流設為 0.50 A'),
      detail: tr('Click the power supply. The cathode is joined to the negative terminal. Note the time: the current must stay at 0.50 A for the whole run.', '點一下電源供應器。陰極接在負極端子上。記下開始的時間：整個過程中電流都必須維持在 0.50 A。'),
      action: { type: 'tap', item: 'psu' },
      effects: [
        { on: 'wNeg', set: { visible: 1, on: 1 }, over: 0.3 },
        { on: 'wPos', set: { visible: 1, on: 1 }, over: 0.3 },
        { on: 'psu', set: { on: 1 }, over: 0.2, delay: 0.3 },
        { on: 'cathode', set: { deposit: 0.12, depositColor: FRESH_CU }, over: 2, delay: 0.5 },
      ],
      observe: tr('The supply reads 0.50 A. There are no bubbles at either electrode, and a thin pink film starts to form on the cathode.', '電源供應器顯示 0.50 A。兩個電極都沒有氣泡，陰極表面開始出現一層薄薄的粉紅色物質。'),
      equation: 'Cu^2+(aq) + 2e^- -> Cu(s)',
      explain: tr('No gas is evolved: at both electrodes the only reaction involves copper.', '沒有氣體產生：兩個電極上發生的反應都只與銅有關。'),
      record: [{ label: tr('Current', '電流'), value: 0.5, unit: 'A' }],
      micro: {
        caption: tr('At the cathode (bottom): each `Cu^2+` ion takes two electrons from the electrode and sticks to it as a copper atom.', '陰極（下方）：每個 `Cu^2+` 離子從電極得到兩個電子，變成銅原子附著在電極上。'),
        species: SPECIES,
        init: { cu2: 9, so4: 8 },
        lattice: [{ species: 'e', rows: 1, cols: 20 }],
        rules: [{ a: 'cu2', b: 'e', also: 'e', out: ['cu'] }],
        sink: ['cu'],
      },
    },
    {
      title: tr('Run the electrolysis for exactly 30 minutes', '讓電解進行整整 30 分鐘'),
      detail: tr('Check the current every few minutes and adjust the supply if it drifts.', '每隔幾分鐘檢查一次電流，如果有偏移就調整電源供應器。'),
      action: { type: 'wait', label: tr('Run for 30 minutes', '通電 30 分鐘') },
      effects: [
        { on: 'cathode', set: { deposit: 0.85, depositColor: FRESH_CU }, over: 3 },
        { on: 'anode', set: { erode: 0.55 }, over: 3 },
      ],
      observe: tr('The cathode is covered with a fresh salmon-pink layer of copper. The anode looks thinner and pitted. The solution is exactly as blue as before.', '陰極覆蓋了一層新析出的淡橙紅色的銅。陽極看起來變薄了，表面也出現凹洞。溶液的藍色和之前完全一樣。'),
      equation: 'Cu(s) -> Cu^2+(aq) + 2e^-',
      record: [{ label: tr('Time', '時間'), value: 1800, unit: 's' }],
      micro: {
        caption: tr('At the anode (bottom): copper atoms leave their electrons in the metal and go into solution as `Cu^2+` ions.', '陽極（下方）：銅原子把電子留在金屬中，變成 `Cu^2+` 離子進入溶液。'),
        species: SPECIES,
        init: { cu2: 5, so4: 8 },
        lattice: [{ species: 'cuA', rows: 2, cols: 9 }],
        rules: [{ a: 'cuA', out: ['cu2'], rate: 0.035 }],
      },
    },
    {
      title: tr('Explain the colour of the solution', '解釋溶液的顏色'),
      action: {
        type: 'choose',
        prompt: tr('Copper ions have been removed from the solution at the cathode for 30 minutes. Why is the solution still just as blue?', '30 分鐘以來，溶液中的銅離子不斷在陰極被移除。為什麼溶液的藍色一點也沒有變淡？'),
        options: [
          tr('The blue colour comes from the sulfate ions, which are not discharged', '藍色來自硫酸根離子，而它們不會放電'),
          tr('The anode releases `Cu^2+` ions at the same rate as the cathode removes them', '陽極釋出 `Cu^2+` 離子的速率，和陰極移除它們的速率相同'),
          tr('Only a negligible number of copper ions were discharged', '放電的銅離子少到可以忽略'),
          tr('Water is electrolysed too, which keeps the solution concentrated', '水也同時被電解，使溶液維持原來的濃度'),
        ],
        answer: 1,
        feedback: [
          tr('Sulfate ions are colourless: sodium sulfate solution has no colour.', '硫酸根離子是無色的：硫酸鈉溶液就沒有顏色。'),
          null,
          tr('About 0.3 g of copper was deposited, far too much to ignore.', '析出的銅約有 0.3 g，多到不能忽略。'),
          tr('No gas was seen at either electrode, so water is not being electrolysed.', '兩個電極都沒有看到氣體，所以水並沒有被電解。'),
        ],
      },
      explain: tr('The same charge passes through both electrodes, so every `Cu^2+` deposited is replaced by one from the anode. With graphite electrodes the blue colour would fade.', '通過兩個電極的電量相同，所以每析出一個 `Cu^2+`，陽極就補充一個。如果改用石墨電極，藍色就會變淡。'),
    },
    {
      title: tr('Switch off and disconnect the leads', '關閉電源並拆下導線'),
      action: { type: 'tap', item: 'psu' },
      effects: [
        { on: 'psu', set: { on: 0 }, over: 0.2 },
        { on: 'wNeg', set: { on: 0, visible: 0 }, over: 0.4 },
        { on: 'wPos', set: { on: 0, visible: 0 }, over: 0.4 },
      ],
      observe: tr('The supply is off and the leads are removed after exactly 1800 s.', '剛好經過 1800 s 後，電源已關閉，導線也已拆下。'),
      settle: 0.7,
    },
    {
      title: tr('Rinse the cathode with deionised water', '用去離子水沖洗陰極'),
      detail: tr('Let the water run gently down the strip. Never wipe it: the fresh copper is only loosely attached. The anode is rinsed in the same way.', '讓水沿著銅片輕輕流下。絕對不可擦拭：新析出的銅附著得並不牢固。陽極也用同樣的方法沖洗。'),
      hints: [tr('Copper(II) sulfate solution left on the strip would dry to crystals and add to its mass.', '殘留在銅片上的硫酸銅溶液乾了以後會變成晶體，使質量增加。')],
      action: { type: 'use', tool: 'wash-bottle', on: 'cathode' },
      effects: [{ on: 'cathode', set: { deposit: 0.8 }, over: 0.8 }],
      observe: tr('Blue solution runs off the strip. The pink deposit stays in place.', '藍色溶液從銅片上流下。粉紅色的析出物仍留在原處。'),
      wrong: [{ if: 'use:cloth>cathode', say: tr('Wiping would rub off the fresh copper and ruin the result. Rinse it and dry it in warm air.', '擦拭會把新析出的銅擦掉，使結果失準。要用水沖洗，再用暖風吹乾。') }],
    },
    {
      title: tr('Dry the cathode in warm air', '用暖風吹乾陰極'),
      detail: tr('A wet electrode would weigh too much. Hold it in a stream of warm air until no droplets remain. The anode is dried in the same way.', '潮濕的電極秤起來會偏重。把它放在暖風中，直到表面沒有水滴為止。陽極也用同樣的方法吹乾。'),
      action: { type: 'use', tool: 'hairdryer', on: 'cathode' },
      observe: tr('The cathode is dry, with a matt salmon-pink coating on the part that was in the solution.', '陰極已經乾燥，原先浸在溶液中的部分覆蓋著一層沒有光澤的淡橙紅色鍍層。'),
      wrong: [{ if: 'use:cloth>cathode', say: tr('Wiping would rub off the fresh copper and ruin the result. Dry it in warm air.', '擦拭會把新析出的銅擦掉，使結果失準。要用暖風吹乾。') }],
    },
    {
      title: tr('Reweigh the cathode', '再次秤量陰極'),
      action: { type: 'tap', item: 'cathode' },
      effects: weigh('cathode', '9.160'),
      settle: 3.6,
      record: [{ label: tr('Cathode after', '電解後陰極質量'), value: 9.16, unit: 'g' }],
      observe: tr('Cathode after electrolysis: 9.160 g.', '電解後陰極的質量：9.160 g。'),
    },
    {
      title: tr('Reweigh the anode', '再次秤量陽極'),
      action: { type: 'tap', item: 'anode' },
      effects: weigh('anode', '9.049'),
      settle: 3.6,
      record: [{ label: tr('Anode after', '電解後陽極質量'), value: 9.049, unit: 'g' }],
      observe: tr('Anode after electrolysis: 9.049 g. It has lost 0.303 g.', '電解後陽極的質量：9.049 g，減少了 0.303 g。'),
    },
    {
      title: tr('Calculate the gain in mass of the cathode', '計算陰極增加的質量'),
      action: {
        type: 'input',
        prompt: tr('What mass of copper was deposited on the cathode?', '陰極上析出的銅質量是多少？'),
        answer: (d) => d['Cathode after'] - d['Cathode before'],
        tolerance: 0.01,
        unit: 'g',
        solution: tr('Gain in mass = 9.160 − 8.871 = 0.289 g.', '增加的質量 = 9.160 − 8.871 = 0.289 g。'),
      },
    },
    {
      title: tr('Calculate the charge passed', '計算通過的電量'),
      hints: [tr('Convert the time to seconds before you multiply.', '相乘之前，要先把時間換算成秒。')],
      action: {
        type: 'input',
        prompt: tr('A current of 0.50 A flowed for 30 minutes. What charge passed through the cell, in coulombs?', '0.50 A 的電流通過了 30 分鐘。通過電解槽的電量是多少庫侖？'),
        answer: (d) => d['Current'] * d['Time'],
        tolerance: 0.01,
        unit: 'C',
        solution: 'Q = It = 0.50 A × 1800 s = 900 C.',
      },
    },
    {
      title: tr('Calculate the mass of copper expected', '計算銅的理論質量'),
      hints: [tr('Charge ÷ Faraday constant gives moles of electrons.', '電量 ÷ 法拉第常數 = 電子的莫耳數。'), tr('Each `Cu^2+` ion needs two electrons, so halve the moles of electrons to get moles of copper.', '每個 `Cu^2+` 離子需要兩個電子，所以把電子的莫耳數除以 2，就是銅的莫耳數。')],
      action: {
        type: 'input',
        prompt: tr('Use Q = 900 C, F = 96 500 C mol⁻¹ and M(Cu) = 63.5 g mol⁻¹. What mass of copper should 900 C deposit, in grams?', '利用 Q = 900 C、F = 96 500 C mol⁻¹ 和 M(Cu) = 63.5 g mol⁻¹，算出 900 C 的電量應該析出多少克的銅？'),
        answer: (d) => ((d['Current'] * d['Time']) / F / 2) * M_CU,
        tolerance: 0.02,
        unit: 'g',
        solution: tr('Moles of electrons = 900 ÷ 96 500 = 0.00933 mol. `Cu^2+ + 2e^- -> Cu`, so moles of Cu = 0.00933 ÷ 2 = 0.00466 mol. Mass = 0.00466 × 63.5 = 0.296 g.', '電子的莫耳數 = 900 ÷ 96 500 = 0.00933 mol。`Cu^2+ + 2e^- -> Cu`，所以 Cu 的莫耳數 = 0.00933 ÷ 2 = 0.00466 mol。質量 = 0.00466 × 63.5 = 0.296 g。'),
      },
    },
    {
      title: tr('Compare experiment with theory', '比較實驗值與理論值'),
      action: {
        type: 'choose',
        prompt: tr('Theory predicts 0.296 g. The cathode gained 0.289 g and the anode lost 0.303 g. What is the most likely explanation?', '理論值是 0.296 g。陰極增加了 0.289 g，陽極減少了 0.303 g。最可能的原因是什麼？'),
        options: [
          tr('The Faraday constant is different for copper', '銅的法拉第常數與其他物質不同'),
          tr('Some of the charge was carried by sulfate ions instead of electrons', '有一部分電量是由硫酸根離子而不是電子攜帶的'),
          tr('Some loose copper fell off the cathode, and specks of solid broke away from the anode', '陰極上有些附著不牢的銅掉落了，陽極也有固體碎屑剝落'),
          tr('Each copper ion needed only one electron', '每個銅離子只需要一個電子'),
        ],
        answer: 2,
        feedback: [
          tr('The Faraday constant is the charge on a mole of electrons. It is the same for every substance.', '法拉第常數是 1 莫耳電子所帶的電量，對任何物質都相同。'),
          tr('Ions carry the current through the solution, but the charge passed is the same at both electrodes whatever carries it.', '溶液中的電流確實由離子傳導，但不論由什麼攜帶，通過兩個電極的電量都相同。'),
          null,
          tr('One electron per ion would give twice the mass, 0.59 g. The result is close to the value for two electrons.', '如果每個離子只需要一個電子，析出的質量會是兩倍，也就是 0.59 g。實驗結果接近需要兩個電子時的數值。'),
        ],
      },
      explain: tr('Both results are within about 2.5 % of the prediction. Copper that does not adhere is lost on rinsing, so the cathode gains slightly too little; fragments and impurities drop from the anode as it dissolves, so it loses slightly too much. A lower current gives a firmer deposit.', '兩個結果與理論值的差距都在約 2.5 % 以內。沒有附著好的銅會在沖洗時流失，所以陰極增加的質量略為偏少；陽極溶解時會有碎片和雜質掉落，所以減少的質量略為偏多。電流小一點，析出的銅會附著得更牢固。'),
    },
  ],
  wrong: [
    { if: 'use:cloth>*', say: tr('Do not wipe the electrodes: loose copper would be rubbed off.', '不要擦拭電極：附著不牢的銅會被擦掉。') },
    { if: 'use:hairdryer>anode', say: tr('The anode is dried in the same way. Follow the cathode through in this practical.', '陽極也用同樣的方法吹乾。在這個實驗中，只要跟著陰極的步驟操作就可以了。') },
    { if: 'use:wash-bottle>anode', say: tr('The anode is rinsed in the same way. Follow the cathode through in this practical.', '陽極也用同樣的方法沖洗。在這個實驗中，只要跟著陰極的步驟操作就可以了。') },
    { if: 'add:*>balance', say: tr('Nothing is poured onto the balance. Click an electrode to weigh it.', '不要把任何東西倒在天平上。點一下電極就可以秤量它。') },
  ],
  summary: [
    tr('With copper electrodes the anode dissolves (`Cu -> Cu^2+ + 2e^-`) and the cathode is plated (`Cu^2+ + 2e^- -> Cu`).', '使用銅電極時，陽極溶解（`Cu -> Cu^2+ + 2e^-`），陰極則鍍上銅（`Cu^2+ + 2e^- -> Cu`）。'),
    tr('The loss at the anode equals the gain at the cathode, so the `Cu^2+` concentration and the blue colour do not change.', '陽極減少的質量等於陰極增加的質量，所以 `Cu^2+` 的濃度和溶液的藍色都不變。'),
    tr('Charge Q = It. Moles of electrons = Q ÷ F, with F = 96 500 C mol⁻¹.', '電量 Q = It。電子的莫耳數 = Q ÷ F，其中 F = 96 500 C mol⁻¹。'),
    tr('Moles of copper = moles of electrons ÷ 2: 900 C deposits 0.296 g of copper.', '銅的莫耳數 = 電子的莫耳數 ÷ 2：900 C 的電量可析出 0.296 g 的銅。'),
    tr('Rinse and dry the electrodes without wiping, and use a small current, to keep the deposit on the cathode.', '電極沖洗、乾燥時不可擦拭，並使用較小的電流，才能讓析出的銅留在陰極上。'),
  ],
  cover: 5,
});
