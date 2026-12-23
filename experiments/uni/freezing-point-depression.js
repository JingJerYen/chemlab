// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const CYCLO = 'rgba(206,228,240,0.24)';
const FROZEN = '#eef4f8';

const LOG_S = 480; // logging time per cooling curve, s
const REAL_S = 9; // time a run takes on screen, s
const TAU = 160; // time constant for cooling towards the ice bath, s
const TF_PURE = 6.5; // °C
const TF_SOLN = 4.0; // °C, by extrapolation
const KF = 20.0; // K kg mol^-1

// Pure cyclohexane: cools from 21 °C, then holds at the freezing point while solid and liquid coexist.
const T_FREEZE1 = TAU * Math.log(21 / TF_PURE);
const pure = (t) => Math.max(TF_PURE, 21 * Math.exp(-t / TAU));

// Solution: supercools to 3.4 °C, jumps back as crystals appear, then drifts down as the liquid gets more concentrated.
const T_STAR = TAU * Math.log(20 / TF_SOLN); // where the freezing line, extended back, meets the cooling curve
const T_SUPER = TAU * Math.log(20 / 3.4);
const freezingLine = (t) => TF_SOLN - 0.0012 * (t - T_STAR);
const solution = (t) => {
  if (t < T_SUPER) return 20 * Math.exp(-t / TAU);
  const rise = 14;
  if (t < T_SUPER + rise) {
    const u = (t - T_SUPER) / rise;
    return 3.4 + (freezingLine(T_SUPER + rise) - 3.4) * u * u * (3 - 2 * u);
  }
  return freezingLine(t);
};

/**
 * `during` effects that make the thermometer in the tube follow a cooling curve through a logged run
 * (piecewise linear: each piece aims past its end point so that it is on the curve when the next one starts).
 * @param {(t: number) => number} f
 * @returns {import('../../src/types').Effect[]}
 */
function follow(f, n = 32) {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const v0 = f((i / n) * LOG_S);
    const v1 = f(((i + 1) / n) * LOG_S);
    out.push({ on: 'tube', set: { temp: v0 + (v1 - v0) * (n - i) }, delay: (i / n) * REAL_S, ease: 'linear' });
  }
  return out;
}

const SPECIES = {
  c: { label: 'C6H12', color: '#9fc4dc', r: 11 },
  x: { label: 'X', color: '#f2994a', r: 11 },
};

const massSolvent = (d) => d['Mass of tube + cyclohexane'] - d['Mass of empty tube'];
const deltaT = (d) => d['Freezing point of cyclohexane'] - d['Freezing point of solution'];

export default defineExperiment({
  id: 'freezing-point-depression',
  title: tr('Molar mass by freezing-point depression', '利用凝固點下降測定莫耳質量'),
  subtitle: tr('Record cooling curves of cyclohexane with and without an unknown solute.', '分別記錄純環己烷和溶有未知溶質的環己烷的冷卻曲線。'),
  level: 'uni',
  field: 'physical',
  topics: ['equilibrium', 'thermochemistry'],
  minutes: 100,
  difficulty: 3,
  symbol: 'Tf',
  objective: tr('Measure the freezing point of pure cyclohexane and of a solution of a weighed amount of an unknown solute from their cooling curves, and use the depression to find the molar mass of the solute.', '由冷卻曲線測出純環己烷的凝固點，以及溶有已知質量未知溶質的溶液的凝固點，再利用凝固點下降的度數求出溶質的莫耳質量。'),
  theory: [
    tr('A dissolved solute lowers the chemical potential of the liquid solvent but not that of the pure solid, so the two only come into equilibrium at a lower temperature. For a dilute solution the **freezing-point depression** is ΔT = K_f × m, where m is the **molality** (moles of solute per kilogram of solvent). It is a colligative property: it counts solute particles and does not depend on what they are.', '溶質溶入後，液態溶劑的化學勢降低，純固體的化學勢卻不變，所以兩者要到更低的溫度才能達成平衡。稀薄溶液的**凝固點下降**為 ΔT = K_f × m，其中 m 是**重量莫耳濃度**（每公斤溶劑中溶質的莫耳數）。這是一種依數性質：只與溶質粒子的數目有關，與粒子的種類無關。'),
    tr('The cryoscopic constant depends only on the solvent: K_f = RT_f²M ÷ Δ_fusH. Cyclohexane freezes at 6.5 °C and has an unusually small enthalpy of fusion, which gives it K_f = 20.0 K kg mol⁻¹, more than ten times that of water. A quarter of a gram of solute gives a depression you can read on an ordinary thermometer.', '凝固點下降常數只取決於溶劑：K_f = RT_f²M ÷ Δ_fusH。環己烷的凝固點是 6.5 °C，熔化焓特別小，所以 K_f 高達 20.0 K kg mol⁻¹，是水的十倍以上。只要四分之一克的溶質，凝固點下降的度數就足以用普通溫度計讀出。'),
    tr('A **cooling curve** shows the freezing point as a halt: while solid and liquid coexist, the heat lost to the bath is supplied by the enthalpy of fusion and the temperature stays constant. A solution usually supercools first and then, as pure solvent freezes out, the remaining liquid becomes more concentrated, so the halt slopes gently downwards. Its freezing point is found by extending the sloping line back to meet the cooling curve of the liquid.', '在**冷卻曲線**上，凝固點是一段平台：固體與液體共存時，散失到冰浴的熱由熔化焓補充，溫度保持不變。溶液通常會先過冷；之後純溶劑逐漸凝固析出，剩下的液體越來越濃，所以平台會緩緩向下傾斜。把這條斜線往回延伸，與液體的冷卻曲線相交，交點的溫度就是溶液的凝固點。'),
  ],
  equations: ['C6H12(l) <=> C6H12(s)'],
  safety: [
    tr('Cyclohexane is highly flammable and its vapour causes drowsiness: no flames or hot plates nearby, keep the tube stoppered when you can and work in a fume cupboard.', '環己烷高度易燃，蒸氣會使人昏沉想睡：附近不可有火焰或加熱板，試管盡量塞上塞子，並在抽氣櫃中操作。'),
    tr('Cyclohexane is very toxic to aquatic life. Pour all residues into the non-halogenated solvent waste, never down the sink.', '環己烷對水生生物毒性很強。所有殘液都要倒入非鹵素有機廢液桶，絕對不可倒入水槽。'),
    tr('Treat the unknown solid as harmful: wear gloves and do not raise dust.', '未知固體要當作有害物質處理：戴手套，不要揚起粉塵。'),
    tr('Stir gently with the wire stirrer. A thermometer used as a stirring rod breaks easily.', '用金屬環攪拌器輕輕攪拌。拿溫度計當攪拌棒很容易折斷。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'cyclohexane', name: tr('Cyclohexane', '環己烷'), formula: 'C6H12', color: CYCLO, form: 'liquid', hazards: ['flammable', 'irritant', 'health', 'environment'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [{ id: 'probe', name: tr('Thermometer and stirrer', '溫度計與攪拌器'), icon: 'thermometer' }, 'stirrer'],
  scene: [
    { id: 'balance', kind: 'balance', x: 170, label: tr('Balance', '天平'), state: { reading: '31.42', unit: 'g' } },
    { id: 'holder', kind: 'beaker', on: 'balance', scale: 0.78 },
    // Captioned from state once it is in a bath: on the balance the caption would cover the pan.
    { id: 'tube', kind: 'boilingTube', in: 'holder' },
    { id: 'thermo', kind: 'thermometer', in: 'tube', state: { visible: 0 } },
    { id: 'vial', kind: 'vial', x: 318, label: tr('Unknown X, 0.250 g', '未知物 X，0.250 g'), state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'ice', kind: 'iceBath', x: 480, label: tr('Ice-water bath', '冰水浴') },
    { id: 'warm', kind: 'beaker', x: 690, scale: 0.9, label: tr('Warm water, 30 °C', '溫水，30 °C'), state: { level: 0.6, color: C.water, temp: 30 } },
  ],
  micro: {
    caption: tr('Liquid cyclohexane: the molecules touch but move past one another freely.', '液態環己烷：分子彼此接觸，但可以自由地相互滑動。'),
    medium: 'none',
    species: SPECIES,
    init: { c: 26 },
  },
  steps: [
    {
      title: tr('Record the mass of the clean, dry boiling tube', '記錄乾淨且乾燥的大試管的質量'),
      detail: tr('The tube stands in a beaker that has already been tared. Click the balance to read it.', '試管立在一個已經扣重歸零的燒杯中。點一下天平讀取數值。'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of empty tube', '空試管的質量'), value: 31.42, unit: 'g' }],
      observe: tr('Empty tube: 31.42 g.', '空試管：31.42 g。'),
    },
    {
      title: tr('Pipette 20.0 mL of cyclohexane into the tube', '用吸量管取 20.0 mL 環己烷放入試管'),
      detail: tr('The tube must be completely dry: water does not dissolve in cyclohexane and would freeze separately. The mass of solvent comes from the balance, not from the pipette, because molality is defined per kilogram.', '試管必須完全乾燥：水不溶於環己烷，會另外結冰。溶劑的質量要以天平的讀數為準，而不是吸量管的體積，因為重量莫耳濃度是以每公斤溶劑來定義的。'),
      action: { type: 'add', reagent: 'cyclohexane', to: 'tube', amount: '20.0 mL', mode: 'pipette' },
      effects: [
        { on: 'tube', set: { level: 0.46, color: CYCLO }, over: 1.2 },
        { on: 'balance', set: { reading: '47.02' }, over: 0.01, delay: 1.2 },
      ],
      observe: tr('A colourless, mobile liquid with a faint petrol-like smell. The balance reading rises.', '無色、流動性好的液體，帶有淡淡的汽油味。天平的讀數上升。'),
    },
    {
      title: tr('Record the mass of tube and cyclohexane', '記錄試管和環己烷的質量'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of tube + cyclohexane', '試管 + 環己烷的質量'), value: 47.02, unit: 'g' }],
      observe: tr('Tube and cyclohexane: 47.02 g, so the tube holds 15.60 g of solvent.', '試管和環己烷：47.02 g，所以試管中有 15.60 g 溶劑。'),
    },
    {
      title: tr('Fit the thermometer and wire stirrer', '裝上溫度計和金屬環攪拌器'),
      detail: tr('The bulb should sit in the middle of the liquid, clear of the glass. The stirrer is a wire loop that moves up and down around the thermometer.', '溫度計的球部要位於液體中央，不可碰到玻璃。攪拌器是一個套在溫度計外、上下移動的金屬環。'),
      action: { type: 'use', tool: 'probe', on: 'tube' },
      effects: [{ on: 'thermo', set: { visible: 1 }, over: 0.5, delay: 0.6 }],
      observe: tr('The thermometer reads room temperature, 21.0 °C.', '溫度計的讀數是室溫 21.0 °C。'),
    },
    {
      title: tr('Stand the tube in the ice-water bath', '把試管放入冰水浴'),
      detail: tr('In careful work the tube sits inside a wider, empty tube. This air jacket slows the cooling and keeps the temperature even throughout the liquid.', '要求精確時，會把試管套在一支較粗的空試管裡。這層空氣夾層可以減緩冷卻，使整個液體的溫度均勻。'),
      action: { type: 'place', item: 'tube', at: 'ice', how: 'in' },
      effects: [{ on: 'balance', set: { reading: '0.00' }, over: 0.01 }, { on: 'tube', set: { label: tr('Boiling tube', '大試管') }, over: 0.01 }, { on: 'tube', set: { stir: 0.5 }, over: 0.5 }],
      observe: tr('The cyclohexane is below the water line and starts to cool.', '環己烷的液面低於冰水的水面，開始冷卻。'),
      settle: 0.5,
      wrong: [{ if: 'drag:tube>warm', say: tr('The warm water is for melting the solvent between the two runs. Cool the tube first.', '溫水是兩次測量之間用來熔化溶劑的。先把試管冷卻。') }],
    },
    {
      title: tr('Log the cooling curve of pure cyclohexane', '記錄純環己烷的冷卻曲線'),
      detail: tr('Press **Start** and keep stirring. The logger records the temperature every second for 8 minutes.', '按下**開始記錄**，並持續攪拌。數據記錄器每秒記錄一次溫度，共 8 分鐘。'),
      action: {
        type: 'timing', auto: true,
        prompt: tr('Logging the temperature of pure cyclohexane for 480 s. Keep stirring.', '記錄純環己烷的溫度，共 480 s。請持續攪拌。'),
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: tr('Logging time, pure solvent', '記錄時間（純溶劑）'),
        during: [
          ...follow(pure),
          { on: 'tube', set: { solid: 0.9, solidKind: 'crystals', solidColor: FROZEN, ppt: 1, pptColor: FROZEN, turbidity: 0.6, turbidityColor: FROZEN }, delay: (T_FREEZE1 / LOG_S) * REAL_S, ease: 'linear' },
          { on: 'tube', set: { frost: 0.5 }, ease: 'out' },
        ],
        trace: { title: tr('Cooling curves', '冷卻曲線'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('temperature / °C', '溫度 / °C'), name: tr('Pure cyclohexane', '純環己烷'), color: '#5ab0ff', fn: pure, yRange: [0, 22] },
      },
      effects: [{ on: 'tube', set: { stir: 0 }, over: 0.5 }],
      observe: tr('The temperature falls smoothly to 6.5 °C and then stays there. White, waxy crystals grow from the wall of the tube.', '溫度平穩地降到 6.5 °C，然後停在那裡。白色蠟狀的晶體從試管壁長出來。'),
      equation: 'C6H12(l) <=> C6H12(s)',
      record: [{ label: tr('Freezing point of cyclohexane', '環己烷的凝固點'), value: TF_PURE, unit: '°C' }],
      micro: {
        caption: tr('At 6.5 °C molecules join the crystal exactly as fast as others leave it: solid and liquid are in equilibrium.', '在 6.5 °C 時，分子加入晶體的速率恰好等於離開晶體的速率：固體與液體達成平衡。'),
        medium: 'none',
        speed: 0.6,
        species: SPECIES,
        init: { c: 9 },
        lattice: [{ species: 'c', rows: 3, cols: 7 }],
      },
    },
    {
      title: tr('Explain the halt in the cooling curve', '解釋冷卻曲線上的平台'),
      detail: tr('Look at the **Graph** tab. The ice bath is at 0 °C the whole time, so the tube never stops losing heat.', '看看**圖表**分頁。冰浴一直維持在 0 °C，所以試管始終在散熱。'),
      action: {
        type: 'choose',
        prompt: tr('Why does the temperature stay at 6.5 °C although the tube is still losing heat to the bath?', '試管仍然不斷向冰浴散熱，為什麼溫度卻停在 6.5 °C？'),
        options: [
          tr('The thermometer cannot read below the freezing point', '溫度計無法讀出低於凝固點的溫度'),
          tr('Freezing releases the enthalpy of fusion, which replaces the heat lost', '凝固時放出熔化焓，補充了散失的熱'),
          tr('The solid insulates the liquid from the bath', '固體把液體和冰浴隔絕開來'),
          tr('Stirring warms the liquid as fast as the bath cools it', '攪拌使液體升溫的速率，剛好等於冰浴使它降溫的速率'),
        ],
        answer: 1,
        feedback: [tr('The thermometer works well below 6.5 °C, as the second run will show.', '溫度計在 6.5 °C 以下照樣能用，第二次測量時就會看到。'), null, tr('A layer of solid slows the heat flow a little, but it cannot stop it or hold the temperature exactly constant.', '一層固體會稍微減緩熱的傳遞，但無法完全阻斷，也不可能讓溫度恰好保持不變。'), tr('The work done by gentle stirring is far too small to balance an ice bath.', '輕輕攪拌所做的功太小，遠遠不足以抵銷冰浴的冷卻。')],
      },
      explain: tr('While both phases are present, every joule removed freezes a little more liquid instead of cooling it. The temperature cannot fall until all the liquid has gone, which is why a halt marks the freezing point so clearly.', '兩相共存時，每移走一焦耳的熱，就有一點液體凝固，而不是使液體降溫。要等液體全部凝固，溫度才會繼續下降，所以平台能清楚地標示出凝固點。'),
    },
    {
      title: tr('Move the tube to the warm water to melt the solid', '把試管移到溫水中，使固體熔化'),
      detail: tr('The solute will only dissolve in liquid cyclohexane, so the frozen solvent has to melt completely first.', '溶質只能溶在液態的環己烷中，所以凝固的溶劑必須先完全熔化。'),
      action: { type: 'place', item: 'tube', at: 'warm', how: 'in' },
      effects: [
        { on: 'tube', set: { solid: 0, ppt: 0, turbidity: 0, frost: 0 }, over: 2.4, delay: 0.3 },
        { on: 'tube', set: { temp: 20 }, over: 2.8, delay: 0.3 },
      ],
      observe: tr('The crystals shrink and vanish, and the temperature climbs back towards 20 °C.', '晶體逐漸縮小、消失，溫度回升到接近 20 °C。'),
      micro: {
        caption: tr('All liquid again. Next the solute goes in.', '又全部變回液體。接下來要加入溶質。'),
        medium: 'none',
        species: SPECIES,
        init: { c: 26 },
      },
    },
    {
      title: tr('Tip all of the weighed unknown X into the tube', '把秤好的未知物 X 全部倒入試管'),
      detail: tr('The vial holds 0.250 g of X, weighed by difference on an analytical balance. Tap the vial so that every crystal goes into the liquid and none sticks to the wall above it.', '樣品瓶中有 0.250 g 的 X，是用分析天平以差重法秤取的。輕敲樣品瓶，讓每一粒晶體都落入液體中，不要黏在液面上方的管壁上。'),
      hints: [tr('The depression depends on the amount of solute per kilogram of solvent, so every milligram of the weighed sample has to end up in the liquid.', '凝固點下降的度數取決於每公斤溶劑中溶質的量，所以秤好的樣品，每一毫克都必須進到液體裡。')],
      action: { type: 'pour', from: 'vial', to: 'tube' },
      effects: [
        { on: 'vial', set: { solid: 0 }, over: 0.5 },
        { on: 'tube', set: { solid: 0.22, solidKind: 'powder', solidColor: C.white }, over: 0.6 },
      ],
      observe: tr('White flaky crystals sink through the cyclohexane.', '白色片狀晶體在環己烷中下沉。'),
      record: [{ label: tr('Mass of solute X', '溶質 X 的質量'), value: 0.25, unit: 'g' }],
      microAdd: { x: 5 },
    },
    {
      title: tr('Stir until the solute has dissolved completely', '攪拌至溶質完全溶解'),
      action: { type: 'use', tool: 'stirrer', on: 'tube' },
      effects: [{ on: 'tube', set: { solid: 0 }, over: 1.6 }],
      observe: tr('The crystals dissolve to give a clear, colourless solution.', '晶體溶解，得到澄清無色的溶液。'),
      explain: tr('X is a non-polar molecular solid, so it dissolves readily in a non-polar solvent. It does not ionise or associate, so each formula unit counts as one particle.', 'X 是非極性的分子固體，所以容易溶於非極性溶劑。它不會解離，也不會締合，所以每個分子都算作一個粒子。'),
    },
    {
      title: tr('Return the tube to the ice-water bath', '把試管放回冰水浴'),
      action: { type: 'place', item: 'tube', at: 'ice', how: 'in' },
      effects: [{ on: 'tube', set: { stir: 0.5 }, over: 0.5 }],
      observe: tr('The solution starts to cool from 20 °C.', '溶液從 20 °C 開始冷卻。'),
      settle: 0.5,
    },
    {
      title: tr('Log the cooling curve of the solution', '記錄溶液的冷卻曲線'),
      detail: tr('Press **Start** and stir steadily. Watch what the temperature does just before the first crystals appear.', '按下**開始記錄**，並穩定地攪拌。注意第一批晶體出現之前，溫度有什麼變化。'),
      action: {
        type: 'timing', auto: true,
        prompt: tr('Logging the temperature of the solution for 480 s. Keep stirring.', '記錄溶液的溫度，共 480 s。請持續攪拌。'),
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: tr('Logging time, solution', '記錄時間（溶液）'),
        during: [
          ...follow(solution),
          { on: 'tube', set: { solid: 0.65, solidKind: 'crystals', solidColor: FROZEN, ppt: 0.7, pptColor: FROZEN, turbidity: 0.5, turbidityColor: FROZEN }, delay: (T_SUPER / LOG_S) * REAL_S, ease: 'linear' },
          { on: 'tube', set: { frost: 0.5 }, ease: 'out' },
        ],
        trace: { title: tr('Cooling curves', '冷卻曲線'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('temperature / °C', '溫度 / °C'), name: tr('Solution of X', 'X 的溶液'), color: '#f2994a', fn: solution, append: true, yRange: [0, 22] },
      },
      effects: [{ on: 'tube', set: { stir: 0 }, over: 0.5 }],
      observe: tr('The solution cools past 4 °C with no solid, dips to 3.4 °C, then jumps back to just under 4.0 °C as crystals appear. After that the temperature drifts slowly downwards.', '溶液降到 4 °C 以下仍沒有固體出現，一直降到 3.4 °C；晶體出現時，溫度又突然回升到略低於 4.0 °C。之後溫度緩緩下降。'),
      explain: tr('The dip is **supercooling**: the liquid needs a seed before it can crystallise. Once crystals form, the enthalpy of fusion warms the mixture back up to the equilibrium temperature.', '這個凹陷就是**過冷**：液體需要晶種才能開始結晶。晶體一旦形成，放出的熔化焓就使混合物回升到平衡溫度。'),
      micro: {
        caption: tr('Only cyclohexane joins the crystal. The solute stays in the liquid, which becomes more concentrated as freezing goes on.', '只有環己烷會進入晶體。溶質留在液體中，所以隨著凝固的進行，液體越來越濃。'),
        medium: 'none',
        speed: 0.6,
        species: SPECIES,
        init: { c: 12, x: 5 },
        lattice: [{ species: 'c', rows: 2, cols: 7 }],
      },
    },
    {
      title: tr('Read the freezing point of the solution from the curve', '從曲線讀出溶液的凝固點'),
      detail: tr('The Graph tab shows both cooling curves. After the dip the solution does not give a flat halt but a line that slopes gently down.', '圖表分頁顯示兩條冷卻曲線。過冷的凹陷之後，溶液並沒有出現水平的平台，而是一條緩緩向下傾斜的線。'),
      action: {
        type: 'choose',
        prompt: tr('Which temperature should you take as the freezing point of the solution you made up?', '你配製的這份溶液，凝固點應該取哪一個溫度？'),
        options: [
          tr('The lowest point of the supercooling dip, 3.4 °C', '過冷凹陷的最低點，3.4 °C'),
          tr('The temperature at the end of the run, about 3.7 °C', '記錄結束時的溫度，約 3.7 °C'),
          tr('The mean of the dip and the end of the run', '凹陷最低點與記錄結束時溫度的平均值'),
          tr('The sloping line extended back to meet the liquid cooling curve, 4.0 °C', '把斜線往回延伸，與液體冷卻曲線的交點，4.0 °C'),
        ],
        answer: 3,
        feedback: [tr('A supercooled liquid is not at equilibrium with the solid, so the dip is below the true freezing point.', '過冷的液體並未與固體達成平衡，所以凹陷處的溫度低於真正的凝固點。'), tr('By the end of the run a lot of solvent has frozen out and the remaining solution is more concentrated than the one you weighed out.', '記錄結束時，已有許多溶劑凝固析出，剩下的溶液比你原先配製的更濃。'), tr('Neither of those two temperatures belongs to the solution at its original concentration.', '這兩個溫度都不是原始濃度的溶液所對應的溫度。'), null],
      },
      explain: tr('Extending the line back to the cooling curve gives the temperature at which the first crystal would have formed without supercooling, when the solution still had the molality you prepared.', '把斜線往回延伸到冷卻曲線，得到的是沒有過冷時第一顆晶體應該出現的溫度；那時溶液的重量莫耳濃度還是你配製時的值。'),
      record: [{ label: tr('Freezing point of solution', '溶液的凝固點'), value: TF_SOLN, unit: '°C' }],
    },
    {
      title: tr('Calculate the freezing-point depression', '計算凝固點下降的度數'),
      action: {
        type: 'input',
        prompt: tr('Pure cyclohexane froze at 6.5 °C and the solution at 4.0 °C. What is ΔT?', '純環己烷在 6.5 °C 凝固，溶液在 4.0 °C 凝固。ΔT 是多少？'),
        answer: deltaT,
        tolerance: 0.02,
        unit: 'K',
        solution: tr('ΔT = 6.5 − 4.0 = 2.5 K. A temperature difference has the same size in kelvin and in degrees Celsius.', 'ΔT = 6.5 − 4.0 = 2.5 K。溫度差以克耳文和攝氏度表示時，數值相同。'),
      },
    },
    {
      title: tr('Calculate the molality of the solution', '計算溶液的重量莫耳濃度'),
      action: {
        type: 'input',
        prompt: tr('Use ΔT = K_f × m with K_f = 20.0 K kg mol⁻¹. What is the molality of X?', '利用 ΔT = K_f × m，K_f = 20.0 K kg mol⁻¹。X 的重量莫耳濃度是多少？'),
        answer: (d) => deltaT(d) / KF,
        tolerance: 0.02,
        unit: 'mol kg^-1',
        solution: tr('m = ΔT ÷ K_f = 2.5 ÷ 20.0 = 0.125 mol kg⁻¹.', '重量莫耳濃度 m = ΔT ÷ K_f = 2.5 ÷ 20.0 = 0.125 mol kg⁻¹。'),
      },
    },
    {
      title: tr('Calculate the molar mass of X', '計算 X 的莫耳質量'),
      detail: tr('Find the mass of cyclohexane from your two balance readings, then the moles of X in that mass of solvent.', '先由兩次天平讀數求出環己烷的質量，再算出這些溶劑中 X 的莫耳數。'),
      action: {
        type: 'input',
        prompt: tr('0.250 g of X was dissolved in the cyclohexane you weighed (47.02 g − 31.42 g). What is the molar mass of X?', '0.250 g 的 X 溶在你秤得的環己烷中（47.02 g − 31.42 g）。X 的莫耳質量是多少？'),
        answer: (d) => d['Mass of solute X'] / ((deltaT(d) / KF) * (massSolvent(d) / 1000)),
        tolerance: 0.02,
        unit: 'g mol^-1',
        solution: tr('Mass of solvent = 47.02 − 31.42 = 15.60 g = 0.01560 kg. Moles of X = 0.125 mol kg⁻¹ × 0.01560 kg = 1.95 × 10⁻³ mol. M = 0.250 g ÷ 1.95 × 10⁻³ mol = 128 g mol⁻¹.', '溶劑的質量 = 47.02 − 31.42 = 15.60 g = 0.01560 kg。X 的莫耳數 = 0.125 mol kg⁻¹ × 0.01560 kg = 1.95 × 10⁻³ mol。M = 0.250 g ÷ 1.95 × 10⁻³ mol = 128 g mol⁻¹。'),
      },
    },
    {
      title: tr('Identify the unknown and judge the result', '鑑定未知物並評估結果'),
      action: {
        type: 'choose',
        prompt: tr('X is one of these non-polar solids. Each temperature was read to ±0.1 °C, which makes ΔT (and so M) uncertain by about 6 %. Which is X?', 'X 是下列非極性固體之一。每個溫度的讀數準確到 ±0.1 °C，所以 ΔT（以及 M）約有 6 % 的不確定度。X 是哪一種？'),
        options: [tr('Naphthalene, `C10H8` (128 g mol⁻¹)', '萘，`C10H8`（128 g mol⁻¹）'), tr('Biphenyl, `C12H10` (154 g mol⁻¹)', '聯苯，`C12H10`（154 g mol⁻¹）'), tr('Anthracene, `C14H10` (178 g mol⁻¹)', '蒽，`C14H10`（178 g mol⁻¹）'), tr('Pyrene, `C16H10` (202 g mol⁻¹)', '芘，`C16H10`（202 g mol⁻¹）')],
        answer: 0,
        feedback: [null, tr('Biphenyl would have given a depression of only 2.1 K, well outside the uncertainty.', '如果是聯苯，凝固點只會下降 2.1 K，遠遠超出不確定度的範圍。'), tr('Anthracene would have given a depression of 1.8 K.', '如果是蒽，凝固點會下降 1.8 K。'), tr('Pyrene would have given a depression of only 1.6 K.', '如果是芘，凝固點只會下降 1.6 K。')],
      },
      explain: tr('A molar mass of 128 ± 8 g mol⁻¹ fits naphthalene and rules out the others. The temperature difference dominates the uncertainty, which is why precise cryoscopy uses a thermometer that reads to 0.01 K.', '莫耳質量 128 ± 8 g mol⁻¹ 與萘相符，並排除了其他三種。不確定度主要來自溫度差，所以精密的凝固點下降測定要使用能讀到 0.01 K 的溫度計。'),
    },
  ],
  wrong: [
    { if: 'add:water>*', say: tr('Keep water out of the tube. It does not mix with cyclohexane and would freeze as a separate phase at 0 °C.', '不要讓水進入試管。水與環己烷不互溶，會在 0 °C 另外凝固成獨立的一相。') },
    { if: 'add:cyclohexane>ice', say: tr('The cyclohexane goes into the weighed boiling tube, not into the bath.', '環己烷要加到秤過的大試管裡，不是加到冰浴裡。') },
    { if: 'drag:vial>*', say: tr('The solute goes into the boiling tube, once, after the pure solvent has been measured and the solid has melted again.', '溶質只加一次，要等純溶劑測量完畢、固體重新熔化之後，才加入大試管。') },
    { if: 'use:probe>*', say: tr('The thermometer and stirrer belong in the boiling tube, and they are fitted only after the tube and solvent have been weighed.', '溫度計和攪拌器要裝在大試管中，而且要等試管和溶劑都秤過之後才裝上。') },
  ],
  summary: [
    tr('ΔT = K_f × m: the depression of the freezing point depends on the molality of solute particles, not on their identity.', 'ΔT = K_f × m：凝固點下降的度數取決於溶質粒子的重量莫耳濃度，與粒子的種類無關。'),
    tr('A cooling curve halts at the freezing point because the enthalpy of fusion replaces the heat lost to the bath.', '冷卻曲線在凝固點出現平台，是因為熔化焓補充了散失到冰浴的熱。'),
    tr('Solutions supercool and then give a sloping halt. Extend the sloping line back to the cooling curve to find the freezing point.', '溶液會先過冷，之後出現傾斜的平台。把斜線往回延伸到冷卻曲線，就能求出凝固點。'),
    tr('M = mass of solute ÷ (molality × mass of solvent in kg). Here 0.250 g in 15.60 g of cyclohexane gave 128 g mol⁻¹: naphthalene.', 'M = 溶質的質量 ÷（重量莫耳濃度 × 溶劑的質量，以 kg 計）。本實驗中，0.250 g 溶質溶於 15.60 g 環己烷，求得 128 g mol⁻¹：是萘。'),
    tr('Cyclohexane has a large K_f (20.0 K kg mol⁻¹), so small amounts of solute give easily measured depressions.', '環己烷的 K_f 很大（20.0 K kg mol⁻¹），所以少量的溶質就能造成容易測量的凝固點下降。'),
  ],
  cover: 6,
});
