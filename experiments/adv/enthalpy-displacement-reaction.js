// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const MIX = 90; // s, the moment the zinc goes in
const RUN = 390; // s logged
const REAL = 13; // s the run takes on screen
const T_A = 210; // s, first reading used for the cooling line
const LATER = 120; // s, the wait after the logged run
const T0 = 21.0; // steady starting temperature, °C
const TX = 69.5; // cooling line extrapolated back to the time of mixing, °C
const COOL = 0.02; // cooling rate, °C per second
const TAU = 15; // time constant of the reaction, s
const C_WATER = 4.18; // J g^-1 K^-1
const N_CU = 0.025; // mol of Cu2+ in 25.0 mL of 1.00 M solution

/** Temperature the logger records at time t. */
const temp = (t) => (t <= MIX ? T0 : TX - COOL * (t - MIX) - (TX - T0) * Math.exp(-(t - MIX) / TAU));
const r1 = (v) => Math.round(v * 10) / 10;
const T_AT_A = r1(temp(T_A)); // 67.1
const T_END = r1(temp(RUN)); // 63.5
const T_PEAK = 67.7;

const CUP_X = 380;
const BALANCE_X = 600;
const FLY_X = CUP_X - BALANCE_X + 30; // the boat held over the cup
const FLY_Y = -108;
const MURK = '#3d312c'; // zinc and finely divided copper stirred through the liquid

/**
 * `during` effects that take one number along a path of [time, value] points through the run.
 * Every effect of a run lasts until the run ends and a later one takes over from an earlier one,
 * so each target is the value its straight line would reach if nothing replaced it.
 * @param {string} on
 * @param {(v: number) => Partial<import('../../src/types').ItemState>} set
 * @param {[number, number][]} points from t = 0 to t = RUN
 * @returns {import('../../src/types').Effect[]}
 */
function path(on, set, points) {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [t0, v0] = points[i];
    const [t1, v1] = points[i + 1];
    if (i === 0 && v0 === v1) continue;
    const target = v0 + ((v1 - v0) * (RUN - t0)) / (t1 - t0);
    out.push({ on, set: set(Number(target.toFixed(4))), delay: (t0 / RUN) * REAL, ease: 'linear' });
  }
  return out;
}

/** What the logger shows, time in seconds since the start of the run. */
const shown = (t) => (t <= RUN ? temp(t) : temp(RUN) - COOL * (t - RUN)).toFixed(1);

/**
 * The logger display, refreshed every few seconds. Text readings are not tweened, so each one is exact.
 * @returns {import('../../src/types').Effect[]}
 */
function readings() {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let t = MIX + 2; t < RUN; t += t < MIX + 60 ? 2 : 10) out.push({ on: 'logger', set: { reading: shown(t) }, delay: (t / RUN) * REAL });
  return out;
}

const SPECIES = {
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
  zn2: { label: 'Zn^2+', color: '#cfd8e2', r: 10 },
  cu: { label: 'Cu', color: '#c0703a', r: 12 },
};

export default defineExperiment({
  id: 'enthalpy-displacement-reaction',
  title: tr('Enthalpy change of a displacement reaction', '置換反應的焓變化'),
  subtitle: tr('Log the temperature as zinc displaces copper, and correct for heat loss with a cooling curve.', '記錄鋅置換銅時的溫度變化，並用冷卻曲線修正熱的散失。'),
  level: 'adv',
  field: 'physical',
  topics: ['thermochemistry', 'redox'],
  minutes: 50,
  difficulty: 3,
  symbol: 'Zn',
  objective: tr('Find the enthalpy change for the reaction of zinc with copper(II) sulfate solution from a temperature against time graph, extrapolating the cooling line back to the time of mixing.', '利用溫度對時間的關係圖，把冷卻線外推回混合的時刻，求出鋅與硫酸銅溶液反應的焓變化。'),
  theory: [
    tr('Zinc is more reactive than copper, so it **displaces** copper from a solution of its ions. Zinc atoms are oxidised to `Zn^2+` and `Cu^2+` ions are reduced to copper metal. The reaction is strongly exothermic.', '鋅的活性比銅大，所以能把銅從含銅離子的溶液中**置換**出來。鋅原子被氧化成 `Zn^2+`，`Cu^2+` 離子則被還原成金屬銅。這個反應會放出大量的熱。'),
    tr('The reaction takes a minute or more to finish, and all that time the hot mixture is losing heat to the room. The highest temperature actually reached is therefore lower than it would be if the reaction were instantaneous.', '反應需要一分鐘以上才能完成，而在這段時間裡，高溫的混合物一直在向周圍散熱。因此，實際達到的最高溫度會比反應瞬間完成時應有的溫度低。'),
    tr('To correct for this, the temperature is logged before, during and after the reaction. Once the reaction is over the mixture cools at a steady rate. Extending this **cooling line** back to the moment of mixing gives the temperature the mixture would have reached with no heat loss, and so a corrected ΔT.', '為了修正這個誤差，要記錄反應前、反應中和反應後的溫度。反應結束後，混合物以穩定的速率降溫。把這條**冷卻線**往回延伸到混合的那一刻，就能得到沒有熱散失時混合物應該達到的溫度，進而求出修正後的 ΔT。'),
    tr('Then `q = mcΔT` for the 25.0 g of solution, and ΔH = −q ÷ moles of `Cu^2+`. Zinc is used in excess so that all the copper ions react.', '接著對 25.0 g 的溶液使用 `q = mcΔT`，而 ΔH = −q ÷ `Cu^2+` 的莫耳數。鋅要過量，才能讓銅離子全部反應。'),
  ],
  equations: ['Zn(s) + CuSO4(aq) -> ZnSO4(aq) + Cu(s)', 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)'],
  safety: [
    tr('1.00 M copper(II) sulfate is harmful if swallowed, can cause serious eye damage and is toxic to aquatic life: wear goggles and collect the residues, do not pour them down the sink.', '1.00 M 硫酸銅誤食有害，可能造成嚴重的眼睛傷害，對水生生物有毒：務必戴護目鏡，殘餘物要回收，不可倒入水槽。'),
    tr('Zinc powder is flammable: keep it away from flames and do not raise a dust cloud.', '鋅粉易燃：要遠離火焰，也不要揚起粉塵。'),
    tr('The mixture reaches about 70 °C. Stand the polystyrene cup in a beaker so that it cannot tip over.', '混合物的溫度會升到約 70 °C。要把保麗龍杯放在燒杯裡，以免翻倒。'),
    tr('Wash your hands after the practical.', '實驗後要洗手。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'cuso4', name: tr('Copper(II) sulfate', '硫酸銅'), formula: 'CuSO4', conc: '1.00 M', color: C.cuso4, form: 'solution', hazards: ['harmful', 'corrosive', 'environment'] },
    { id: 'zn', name: tr('Zinc powder', '鋅粉'), formula: 'Zn', color: C.zinc, form: 'powder', hazards: ['flammable', 'environment'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['lid', 'stirrer'],
  scene: [
    { id: 'logger', kind: 'meter', x: 160, label: tr('Data logger', '數據記錄器'), props: { title: tr('Temperature', '溫度'), probe: 'cup' }, state: { reading: T0.toFixed(1), unit: '°C' } },
    { id: 'cup', kind: 'calorimeter', x: CUP_X, scale: 1.15, label: tr('Polystyrene cup', '保麗龍杯'), state: { temp: T0 } },
    { id: 'balance', kind: 'balance', x: BALANCE_X, label: tr('Balance, weighing boat', '天平與秤量盤'), state: { reading: '0.00', unit: 'g' } },
    { id: 'boat', kind: 'watchGlass', on: 'balance', props: { title: tr('weighing boat', '秤量盤') } },
  ],
  micro: {
    caption: tr('The particle view shows the solution in the cup.', '粒子示意圖顯示的是杯中的溶液。'),
    species: SPECIES,
    init: {},
  },
  steps: [
    {
      title: tr('Pipette 25.0 mL of copper(II) sulfate solution into the cup', '用吸量管取 25.0 mL 硫酸銅溶液放入保麗龍杯'),
      detail: tr('The volume fixes the moles of `Cu^2+` and the mass that is heated, so it must be measured accurately.', '體積決定了 `Cu^2+` 的莫耳數和被加熱的質量，所以必須準確量取。'),
      action: { type: 'add', reagent: 'cuso4', to: 'cup', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'cup', set: { level: 0.34, color: C.cuso4, temp: T0 }, over: 1.2 },
        // colours and kinds used later in the logged run, set while nothing of them is visible
        { on: 'cup', set: { solidKind: 'powder', solidColor: C.zinc, coatColor: C.copper, turbidityColor: MURK }, over: 0.1 },
      ],
      observe: tr('The cup holds 25.0 mL of clear blue solution.', '杯中有 25.0 mL 澄清的藍色溶液。'),
      explain: tr('25.0 mL of 1.00 mol dm⁻³ solution contains 0.0250 mol of `Cu^2+` ions.', '25.0 mL 的 1.00 mol dm⁻³ 溶液含有 0.0250 mol 的 `Cu^2+` 離子。'),
      microAdd: { cu2: 10, so4: 10 },
    },
    {
      title: tr('Weigh out about 3 g of zinc powder', '秤取約 3 g 鋅粉'),
      detail: tr('The balance has been tared with the weighing boat on it. 0.0250 mol of `Cu^2+` needs 0.0250 × 65.4 = 1.6 g of zinc, so 3 g is a clear excess.', '天平已連同秤量盤一起歸零。0.0250 mol 的 `Cu^2+` 需要 0.0250 × 65.4 = 1.6 g 的鋅，所以 3 g 明顯過量。'),
      action: { type: 'add', reagent: 'zn', to: 'boat', amount: tr('about 3 g', '約 3 g'), as: 'zinc' },
      effects: [
        { on: 'boat', set: { solid: 0.55, solidKind: 'powder', solidColor: C.zinc }, over: 0.7 },
        { on: 'balance', set: { reading: (v) => v.zinc.toFixed(2) }, over: 0.7 },
      ],
      observe: tr('A heap of fine grey powder.', '一堆灰色的細粉末。'),
      wrong: [{ if: 'add:zn>cup', say: tr('Not yet. The zinc goes in at a known time once the logger is running, so weigh it out into the boat first.', '還不到時候。鋅粉要等數據記錄器開始記錄後，在預定的時刻才加入，所以先把它秤到秤量盤裡。') }],
    },
    {
      title: tr('Record the mass of zinc', '記錄鋅的質量'),
      detail: tr('Click the balance.', '點一下天平。'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of zinc', '鋅的質量'), value: (v) => v.zinc, unit: 'g' }],
      observe: tr('Zinc powder: {{zinc:2}} g, about twice the amount needed.', '鋅粉：{{zinc:2}} g，大約是所需量的兩倍。'),
    },
    {
      title: tr('Fit the lid, with the temperature probe through it', '蓋上蓋子，並讓溫度探針穿過蓋子'),
      detail: tr('The lid cuts down heat loss from the surface. It will be lifted only for the second it takes to add the zinc.', '蓋子能減少液面的熱散失。只有在加入鋅粉的那一瞬間才會把它掀開。'),
      action: { type: 'use', tool: 'lid', on: 'cup' },
      effects: [{ on: 'cup', set: { lid: 1 }, over: 0.2 }],
      observe: tr('The cup is covered and the tip of the temperature probe sits in the solution.', '保麗龍杯已經蓋好，溫度探針的尖端浸在溶液中。'),
    },
    {
      title: tr('Check the starting temperature', '確認初始溫度'),
      detail: tr('Click the data logger. The reading must be steady before you start, or the baseline of the graph will slope.', '點一下數據記錄器。開始之前讀數必須穩定，否則圖上的基線會傾斜。'),
      action: { type: 'measure', item: 'logger' },
      record: [{ label: tr('Initial temperature', '初始溫度'), value: T0, unit: '°C' }],
      observe: tr('The solution is steady at 21.0 °C.', '溶液的溫度穩定在 21.0 °C。'),
    },
    {
      title: tr('Predict what you will see', '預測你會看到的現象'),
      action: {
        type: 'choose',
        prompt: tr('What do you expect when the zinc is stirred into the copper(II) sulfate solution?', '把鋅粉加入硫酸銅溶液並攪拌，你預期會發生什麼？'),
        options: [
          tr('The temperature falls and the solution turns a deeper blue', '溫度下降，溶液的藍色變深'),
          tr('Bubbles of hydrogen form and the zinc dissolves, leaving a blue solution', '產生氫氣的氣泡，鋅溶解，留下藍色溶液'),
          tr('Nothing: zinc is less reactive than copper', '沒有變化：鋅的活性比銅小'),
          tr('The temperature rises, the blue colour fades and a red-brown solid forms', '溫度上升，藍色變淡，並生成紅棕色固體'),
        ],
        answer: 3,
        feedback: [
          tr('A deeper blue would mean more `Cu^2+` ions. The reaction removes them.', '藍色變深表示 `Cu^2+` 離子變多，但這個反應會消耗它們。'),
          tr('Hydrogen would need an acid. Here zinc reacts with copper ions.', '要有酸才會產生氫氣。這裡是鋅與銅離子反應。'),
          tr('Zinc is above copper in the reactivity series, so it does displace it.', '在金屬活性順序中，鋅排在銅的前面，所以確實能把銅置換出來。'),
          null,
        ],
      },
      explain: tr('Blue `Cu^2+(aq)` is replaced by colourless `Zn^2+(aq)`, copper metal is deposited and energy is released.', '藍色的 `Cu^2+(aq)` 被無色的 `Zn^2+(aq)` 取代，金屬銅析出，並釋出能量。'),
    },
    {
      title: tr('Start the data logger and add the zinc at exactly 90 s', '啟動數據記錄器，並在第 90 s 整加入鋅粉'),
      detail: tr('The logger records the temperature for 6.5 minutes. For the first 90 s nothing is added, which gives the baseline. The zinc is then tipped in and the mixture is stirred until the end.', '數據記錄器會記錄 6.5 分鐘的溫度。前 90 s 不加入任何東西，用來取得基線。接著倒入鋅粉，並持續攪拌到結束。'),
      action: {
        type: 'timing',
        prompt: tr('Logging the temperature. The zinc goes in at 90 s: watch the cup, the logger and the trace.', '正在記錄溫度。鋅粉會在第 90 s 加入：注意觀察保麗龍杯、數據記錄器和曲線。'),
        seconds: RUN,
        realSeconds: REAL,
        auto: true,
        recordAs: tr('Time logged', '記錄時間'),
        during: [
          ...readings(),
          // the boat is carried over, tipped at 90 s and put back; the lid is off only while it is there
          ...path('boat', (v) => ({ dx: v }), [[0, 0], [68, 0], [84, FLY_X], [95, FLY_X], [111, -3], [RUN, 0]]),
          ...path('boat', (v) => ({ dy: v }), [[0, 0], [68, 0], [84, FLY_Y], [95, FLY_Y], [111, -2], [RUN, 0]]),
          ...path('cup', (v) => ({ lid: v }), [[0, 1], [78, 1], [81, 0], [97, 0], [100, 1], [RUN, 1]]),
          { on: 'balance', set: { reading: '-1.86' }, delay: (69 / RUN) * REAL }, // tared with the boat on: minus the mass of the boat
          { on: 'balance', set: { reading: '0.00' }, delay: (111 / RUN) * REAL },
          ...path('boat', (v) => ({ solid: v }), [[0, 0.55], [86, 0.55], [92, 0], [RUN, 0]]),
          { sfx: 'pour', delay: (86 / RUN) * REAL },
          ...path('cup', (v) => ({ solid: v }), [[0, 0], [87, 0], [94, 0.5], [RUN, 0.5]]),
          ...path('cup', (v) => ({ stir: v }), [[0, 0], [MIX, 0], [102, 0.7], [RUN, 0.7]]),
          ...path('cup', (v) => ({ turbidity: v }), [[0, 0], [MIX, 0], [108, 0.72], [RUN, 0.72]]),
          ...path('cup', (v) => ({ coat: v }), [[0, 0], [94, 0], [170, 1], [RUN, 1]]),
          { on: 'cup', set: { color: 'rgba(170,200,222,0.26)' }, delay: (MIX / RUN) * REAL, ease: 'out' },
          { on: 'cup', set: { temp: T_END }, delay: (MIX / RUN) * REAL, ease: 'out' },
        ],
        trace: { title: tr('Temperature against time', '溫度對時間的關係圖'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('temperature / °C', '溫度 / °C'), fn: temp, yRange: [15, 80], color: '#1f7fd1' },
      },
      effects: [{ on: 'logger', set: { reading: shown(RUN) } }, { on: 'boat', set: { dx: 0, dy: 0 }, over: 0.1 }, { on: 'cup', set: { stir: 0 }, over: 0.6 }],
      observe: tr('The trace is flat at 21.0 °C for 90 s. When the zinc goes in the mixture turns dark and the temperature shoots up, peaking at 67.7 °C about 75 s later. After that it falls slowly and steadily.', '前 90 s 曲線平平地維持在 21.0 °C。鋅粉一加入，混合物就變暗，溫度急速上升，約 75 s 後達到最高的 67.7 °C。之後溫度緩慢而穩定地下降。'),
      equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
      explain: tr('The rise is the reaction. The steady fall afterwards is the hot mixture losing heat to the room, which it was also doing while the reaction was still going on.', '溫度上升是反應造成的。之後的穩定下降，則是高溫的混合物向周圍散熱；其實反應還在進行時，它也一直在散熱。'),
      record: [
        { label: tr('Time of mixing', '混合的時刻'), value: MIX, unit: 's' },
        { label: tr('Highest temperature reached', '達到的最高溫度'), value: T_PEAK, unit: '°C' },
        { label: tr('Temperature at 210 s', '210 s 時的溫度'), value: T_AT_A, unit: '°C' },
        { label: tr('Temperature at 390 s', '390 s 時的溫度'), value: T_END, unit: '°C' },
      ],
      micro: {
        caption: tr('Each `Cu^2+` ion that reaches the zinc takes two electrons from a zinc atom: copper is deposited and `Zn^2+` goes into solution. Some zinc is left over.', '每個碰到鋅的 `Cu^2+` 離子，都會從一個鋅原子得到兩個電子：銅析出，`Zn^2+` 進入溶液。最後還剩下一些鋅。'),
        species: SPECIES,
        speed: 2.5,
        init: { cu2: 10, so4: 10 },
        lattice: [{ species: 'zn', rows: 2, cols: 7 }],
        rules: [{ a: 'cu2', b: 'zn', out: ['cu', 'zn2'] }],
        sink: ['cu'],
      },
    },
    {
      title: tr('Stop stirring and let the solid settle', '停止攪拌，讓固體沉降'),
      action: { type: 'wait', label: tr('Wait 2 minutes', '等待 2 分鐘') },
      effects: [
        { on: 'cup', set: { turbidity: 0.04, color: C.water }, over: 2.4 },
        { on: 'cup', set: { temp: Number(shown(RUN + LATER)) }, over: 2.6 },
        { on: 'logger', set: { reading: shown(RUN + LATER / 3) }, delay: 0.8 },
        { on: 'logger', set: { reading: shown(RUN + (2 * LATER) / 3) }, delay: 1.6 },
        { on: 'logger', set: { reading: shown(RUN + LATER) }, delay: 2.4 },
      ],
      observe: tr('The liquid clears. It is now colourless, and a red-brown sludge of copper covers the unreacted grey zinc at the bottom of the cup.', '液體變得澄清，而且已經變成無色。杯底有一層紅棕色的銅泥，覆蓋在未反應的灰色鋅粉上。'),
      explain: tr('No blue colour is left, so all the `Cu^2+` ions have reacted: zinc was in excess. The colourless solution is zinc sulfate.', '藍色完全消失，表示 `Cu^2+` 離子已全部反應：鋅是過量的。無色的溶液是硫酸鋅。'),
      settle: 2.8,
    },
    {
      title: tr('Decide how to find ΔT', '決定如何求出 ΔT'),
      action: {
        type: 'choose',
        prompt: tr('The highest reading was 67.7 °C. Why is the cooling line extrapolated back to 90 s instead of simply using that reading?', '最高讀數是 67.7 °C。為什麼不直接用這個讀數，而要把冷卻線外推回 90 s？'),
        options: [
          tr('The probe reads too high while the mixture is being stirred', '攪拌混合物時，探針的讀數會偏高'),
          tr('The mixture was already losing heat while the reaction was still going on', '反應還在進行時，混合物就已經在散熱了'),
          tr('The reaction carries on for several minutes after the peak', '到達最高溫後，反應還會持續好幾分鐘'),
          tr('The first 90 s of readings have to be ignored', '前 90 s 的讀數必須捨棄'),
        ],
        answer: 1,
        feedback: [
          tr('Stirring makes the reading more reliable, not less.', '攪拌會讓讀數更可靠，而不是更不可靠。'),
          null,
          tr('After the peak the temperature only falls: the reaction is over and the cup is just cooling.', '到達最高溫後，溫度只會下降：反應已經結束，杯中的混合物只是在降溫。'),
          tr('The first 90 s give the starting temperature, which is needed.', '前 90 s 的讀數提供了初始溫度，這是必要的數據。'),
        ],
      },
      explain: tr('By the time the peak is reached some heat has already escaped. The extrapolated line shows the temperature the mixture would have reached if all the heat had been released at the instant of mixing.', '到達最高溫時，已經有一些熱散失了。外推的直線顯示的是：如果所有的熱都在混合的瞬間放出，混合物應該達到的溫度。'),
      graph: {
        title: tr('Temperature against time', '溫度對時間的關係圖'),
        xLabel: tr('time / s', '時間 / s'),
        yLabel: tr('temperature / °C', '溫度 / °C'),
        xRange: [0, RUN],
        yRange: [15, 95],
        series: [
          { name: tr('Logged', '記錄值'), color: '#1f7fd1', mode: 'line', points: Array.from({ length: RUN / 3 + 1 }, (_, i) => /** @type {[number, number]} */ ([i * 3, temp(i * 3)])) },
          { name: tr('Cooling line', '冷卻線'), color: '#d81b78', mode: 'points', fit: true, points: [[T_A, T_AT_A], [RUN, T_END]] },
          { name: tr('Mixing', '混合時刻'), color: '#7d8a96', mode: 'both', points: [[MIX, T0], [MIX, TX]] },
        ],
      },
    },
    {
      title: tr('Extrapolate the cooling line', '外推冷卻線'),
      detail: tr('The **Graph** tab now shows the cooling line (dashed) through the readings at 210 s and 390 s, extended back to the time of mixing.', '**圖表**分頁現在顯示通過 210 s 和 390 s 兩個讀數的冷卻線（虛線），並往回延伸到混合的時刻。'),
      hints: [tr('Find the gradient of the cooling line from the two readings.', '用這兩個讀數求出冷卻線的斜率。'), tr('The time of mixing is 120 s before the 210 s reading, so add 120 s worth of cooling to that reading.', '混合的時刻比 210 s 的讀數早 120 s，所以要把 120 s 內降低的溫度加回那個讀數。')],
      action: {
        type: 'input',
        prompt: tr('Use the temperatures at 210 s and 390 s to extend the cooling line back to 90 s. What temperature does it give at the time of mixing, in °C?', '利用 210 s 和 390 s 時的溫度，把冷卻線往回延伸到 90 s。它在混合時刻對應的溫度是多少 °C？'),
        answer: (d) => d['Temperature at 210 s'] + ((d['Temperature at 210 s'] - d['Temperature at 390 s']) / (RUN - T_A)) * (T_A - d['Time of mixing']),
        tolerance: 0.008,
        unit: '°C',
        solution: tr('Cooling rate = (67.1 − 63.5) ÷ (390 − 210) = 0.020 °C per second. Going back 120 s from the 210 s reading to 90 s: 67.1 + 0.020 × 120 = 69.5 °C.', '冷卻速率 = (67.1 − 63.5) ÷ (390 − 210) = 每秒 0.020 °C。從 210 s 的讀數往回推 120 s 到 90 s：67.1 + 0.020 × 120 = 69.5 °C。'),
      },
      record: [{ label: tr('Extrapolated temperature', '外推溫度'), value: TX, unit: '°C' }],
    },
    {
      title: tr('Calculate the heat released', '計算放出的熱量'),
      hints: [tr('ΔT is the extrapolated temperature minus the starting temperature.', 'ΔT 是外推溫度減去初始溫度。'), tr('Only the 25.0 g of solution is counted in m.', 'm 只計算 25.0 g 的溶液。')],
      action: {
        type: 'input',
        prompt: tr('Use the corrected ΔT, m = 25.0 g of solution and c = 4.18 J g⁻¹ K⁻¹. How much heat was released, in kJ?', '利用修正後的 ΔT、溶液質量 m = 25.0 g 和 c = 4.18 J g⁻¹ K⁻¹，算出放出的熱量是多少 kJ？'),
        answer: (d) => (25 * C_WATER * (d['Extrapolated temperature'] - d['Initial temperature'])) / 1000,
        tolerance: 0.02,
        unit: 'kJ',
        solution: tr('ΔT = 69.5 − 21.0 = 48.5 °C. q = mcΔT = 25.0 × 4.18 × 48.5 = 5068 J = 5.07 kJ.', 'ΔT = 69.5 − 21.0 = 48.5 °C。q = mcΔT = 25.0 × 4.18 × 48.5 = 5068 J = 5.07 kJ。'),
      },
    },
    {
      title: tr('Calculate the moles that reacted', '計算參與反應的莫耳數'),
      hints: [tr('Zinc was in excess, so the amount of reaction is set by the other reactant.', '鋅是過量的，所以反應的量由另一種反應物決定。')],
      action: {
        type: 'input',
        prompt: tr('Zinc was in excess. How many moles of `Cu^2+` reacted, from 25.0 mL of 1.00 mol dm⁻³ copper(II) sulfate?', '鋅是過量的。25.0 mL 的 1.00 mol dm⁻³ 硫酸銅溶液中，有多少莫耳的 `Cu^2+` 參與反應？'),
        answer: N_CU,
        tolerance: 0.02,
        unit: 'mol',
        solution: tr('n(`Cu^2+`) = 1.00 × 25.0 ÷ 1000 = 0.0250 mol. The {{zinc:2}} g of zinc is {{zinc:2}} ÷ 65.4 = {{znMol:3}} mol, so zinc is in excess and copper(II) sulfate is the limiting reagent.', 'n(`Cu^2+`) = 1.00 × 25.0 ÷ 1000 = 0.0250 mol。{{zinc:2}} g 的鋅是 {{zinc:2}} ÷ 65.4 = {{znMol:3}} mol，所以鋅過量，硫酸銅是限量試劑。'),
      },
    },
    {
      title: tr('Calculate the enthalpy change of reaction', '計算反應的焓變化'),
      hints: [tr('Divide the heat in kJ by the moles of `Cu^2+`.', '把以 kJ 為單位的熱量除以 `Cu^2+` 的莫耳數。'), tr('The temperature rose, so ΔH is negative.', '溫度上升，所以 ΔH 為負值。')],
      action: {
        type: 'input',
        prompt: tr('What is ΔH for `Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)`, in kJ mol⁻¹? Include the sign.', '`Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)` 的 ΔH 是多少 kJ mol⁻¹？要寫出正負號。'),
        answer: (d) => (-(25 * C_WATER * (d['Extrapolated temperature'] - d['Initial temperature'])) / 1000) / N_CU,
        tolerance: 0.02,
        unit: 'kJ mol^-1',
        solution: tr('ΔH = −q ÷ n = −5.07 kJ ÷ 0.0250 mol = −203 kJ mol⁻¹. Using the uncorrected peak (ΔT = 46.7 °C) would have given only −195 kJ mol⁻¹.', 'ΔH = −q ÷ n = −5.07 kJ ÷ 0.0250 mol = −203 kJ mol⁻¹。如果用未修正的最高溫度（ΔT = 46.7 °C），只會得到 −195 kJ mol⁻¹。'),
      },
    },
    {
      title: tr('Evaluate the result', '評估實驗結果'),
      action: {
        type: 'choose',
        prompt: tr('The accepted value is about −217 kJ mol⁻¹. The extrapolation has already allowed for heat lost to the room. What is the main error that remains?', '公認值約為 −217 kJ mol⁻¹。外推法已經修正了散失到周圍的熱。剩下的主要誤差是什麼？'),
        options: [
          tr('Heat taken in by the cup, probe and metal powders was ignored, and the solution was treated as pure water', '忽略了杯子、探針和金屬粉末吸收的熱，而且把溶液當成純水'),
          tr('Too much zinc was used', '鋅用得太多'),
          tr('The reaction was too fast to measure', '反應太快，無法測量'),
          tr('The logger was started too early', '數據記錄器太早啟動'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('An excess of zinc does not change the amount of reaction: the copper(II) sulfate is limiting.', '鋅過量不會改變反應的量：限量試劑是硫酸銅。'),
          tr('A fast reaction is an advantage: less heat escapes before it is over.', '反應快反而是優點：反應結束前散失的熱比較少。'),
          tr('The baseline before mixing is needed for the starting temperature.', '混合前的基線是求初始溫度所必需的。'),
        ],
      },
      explain: tr('q counted only 25.0 g of solution with c = 4.18 J g⁻¹ K⁻¹. In fact the cup, probe, zinc and copper were heated as well, and 1 M zinc sulfate solution does not have exactly the density and heat capacity of water. Both make q, and so the size of ΔH, too small.', 'q 只計算了 25.0 g 的溶液，並取 c = 4.18 J g⁻¹ K⁻¹。事實上杯子、探針、鋅和銅也都被加熱了，而且 1 M 硫酸鋅溶液的密度和比熱與水並不完全相同。這兩個因素都使 q 偏小，ΔH 的大小也跟著偏小。'),
    },
  ],
  wrong: [
    { if: 'add:water>cup', say: tr('Extra water would change the mass that is heated and the concentration. Use only the measured copper(II) sulfate solution.', '多加水會改變被加熱的質量和濃度。只能使用量好的硫酸銅溶液。') },
    { if: 'add:cuso4>boat', say: tr('The boat is for weighing the zinc powder. The solution goes into the polystyrene cup.', '秤量盤是用來秤鋅粉的。溶液要加到保麗龍杯裡。') },
    { if: 'drag:boat>cup', say: tr('Do not add the zinc by hand: it is tipped in during the logged run, at exactly 90 s.', '不要自己動手加鋅粉：它會在記錄過程中，於第 90 s 整倒入。') },
    { if: 'use:stirrer>cup', say: tr('The mixture is stirred during the logged run, from the moment the zinc goes in. It does not need stirring now.', '在記錄過程中，從鋅粉加入的那一刻起就會開始攪拌。現在不需要攪拌。') },
  ],
  summary: [
    tr('Zinc displaces copper: `Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)`. The blue colour fades and red-brown copper forms.', '鋅置換出銅：`Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)`。藍色褪去，並生成紅棕色的銅。'),
    tr('Log temperature before, during and after the reaction, then extrapolate the cooling line back to the time of mixing to find the corrected ΔT.', '記錄反應前、反應中和反應後的溫度，再把冷卻線外推回混合的時刻，求出修正後的 ΔT。'),
    tr('`q = mcΔT` = 25.0 × 4.18 × 48.5 = 5.07 kJ; ΔH = −q ÷ 0.0250 mol = −203 kJ mol⁻¹.', '放出的熱量 `q = mcΔT` = 25.0 × 4.18 × 48.5 = 5.07 kJ；ΔH = −q ÷ 0.0250 mol = −203 kJ mol⁻¹。'),
    tr('Use the metal in excess so that the moles of `Cu^2+` decide the amount of reaction.', '金屬要過量，讓 `Cu^2+` 的莫耳數決定反應的量。'),
    tr('The result is still less exothermic than −217 kJ mol⁻¹ because the heat capacities of the cup, probe and metals are ignored.', '由於忽略了杯子、探針和金屬的熱容量，結果的放熱量仍小於 −217 kJ mol⁻¹。'),
  ],
  // The zinc is in excess, so its exact mass changes nothing but the reading on the balance.
  model: (m) => ({ znMol: m.zinc / 65.4 }),
  cover: 7,
});
