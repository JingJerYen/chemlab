// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const T_ACID = 21.0;
const T_ALKALI = 21.4;
const C_WATER = 4.18; // J g^-1 K^-1
/** Heat that reaches the solution per mole of water formed, in J: the cup lets a little of the 57.1 kJ go. */
const Q_MOL = 56010;
const r1 = (x) => Number(x.toFixed(1));

export default defineExperiment({
  id: 'enthalpy-of-neutralisation',
  title: tr('Enthalpy of neutralisation', '中和熱'),
  subtitle: tr('Mix hydrochloric acid and sodium hydroxide in a polystyrene cup and find ΔH per mole of water.', '在保麗龍杯中混合鹽酸與氫氧化鈉，求出每生成 1 莫耳水的 ΔH。'),
  level: 'adv',
  field: 'physical',
  topics: ['thermochemistry', 'acids-bases'],
  minutes: 40,
  difficulty: 2,
  symbol: 'ΔH',
  objective: tr('Measure the temperature rise when 25.0 mL of 1.00 M hydrochloric acid neutralises 25.0 mL of 1.00 M sodium hydroxide, and use q = mcΔT to calculate the enthalpy change of neutralisation.', '測量 25.0 mL 的 1.00 M 鹽酸中和 25.0 mL 的 1.00 M 氫氧化鈉時上升的溫度，並用 q = mcΔT 算出中和反應的焓變化。'),
  theory: [
    tr('Neutralisation is exothermic. The **enthalpy change of neutralisation** is the enthalpy change when an acid and an alkali react to form one mole of water. For any strong acid with any strong alkali the reaction is the same, `H^+(aq) + OH^-(aq) -> H2O(l)`, so the value is nearly the same too: about −57 kJ mol⁻¹.', '中和是放熱反應。**中和熱**（中和反應的焓變化）是指酸與鹼反應生成 1 莫耳水時的焓變化。任何強酸與強鹼的反應其實都相同：`H^+(aq) + OH^-(aq) -> H2O(l)`，所以數值也幾乎相同，約為 −57 kJ mol⁻¹。'),
    tr('The reaction is carried out in a polystyrene cup, which is a good insulator and has a very small heat capacity. The heat released warms the solution, and is found from `q = mcΔT`, where m is the **total mass of solution**, c is taken as the specific heat capacity of water (4.18 J g⁻¹ K⁻¹) and ΔT is the temperature rise.', '反應在保麗龍杯中進行，因為保麗龍的隔熱效果好，熱容量又很小。放出的熱使溶液升溫，可由 `q = mcΔT` 求得，其中 m 是**溶液的總質量**，c 取水的比熱（4.18 J g⁻¹ K⁻¹），ΔT 是上升的溫度。'),
    tr('Dividing q by the moles of water formed, and adding a negative sign because the temperature rose, gives ΔH in kJ mol⁻¹. Any heat that escapes from the cup makes ΔT, and therefore the measured ΔH, too small.', '把 q 除以生成的水的莫耳數，再因為溫度上升而加上負號，就得到以 kJ mol⁻¹ 為單位的 ΔH。只要有熱從杯中散失，ΔT 就會偏小，測得的 ΔH 數值也跟著偏小。'),
  ],
  equations: ['HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)', 'H^+(aq) + OH^-(aq) -> H2O(l)'],
  safety: [
    tr('1.00 M sodium hydroxide is corrosive and especially dangerous to eyes: wear goggles, not safety spectacles.', '1.00 M 氫氧化鈉具腐蝕性，對眼睛特別危險：要戴護目鏡，不能只戴安全眼鏡。'),
    tr('1.00 M hydrochloric acid is an irritant. Rinse any splash of either solution off skin with plenty of water.', '1.00 M 鹽酸具刺激性。皮膚不論被哪一種溶液濺到，都要用大量清水沖洗。'),
    tr('A polystyrene cup tips over easily: always stand it inside a beaker.', '保麗龍杯很容易翻倒：一定要把它放在燒杯裡。'),
    tr('Stir with the stirrer, not the thermometer, which may break.', '要用攪拌棒攪拌，不要用溫度計，因為溫度計可能會斷裂。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1.00 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '1.00 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['lid', 'stirrer'],
  scene: [
    { id: 'alk', kind: 'beaker', x: 290, scale: 0.75, label: tr('Beaker for alkali', '裝鹼液的燒杯'), state: { temp: T_ALKALI } },
    { id: 'thermoB', kind: 'thermometer', in: 'alk', label: tr('Thermometer B', '溫度計 B') },
    { id: 'cup', kind: 'calorimeter', x: 480, label: tr('Polystyrene cup', '保麗龍杯'), state: { temp: T_ACID } },
    { id: 'thermoA', kind: 'thermometer', in: 'cup', label: tr('Thermometer A', '溫度計 A') },
  ],
  micro: {
    caption: tr('The particle view shows the solution in the cup. `H^+` and `OH^-` ions combine to form water; `Na^+` and `Cl^-` only look on.', '粒子示意圖顯示的是杯中的溶液。`H^+` 和 `OH^-` 離子結合成水；`Na^+` 和 `Cl^-` 只是旁觀，沒有參與反應。'),
    species: {
      h: { label: 'H^+', color: '#ff6b5e', r: 9 },
      cl: { label: 'Cl^-', color: '#7ed957', r: 13 },
      oh: { label: 'OH^-', color: '#5aa9ff', r: 11 },
      na: { label: 'Na^+', color: '#c9a6ff', r: 10 },
      w: { label: 'H2O', color: '#dfefff', r: 9 },
    },
    init: {},
    rules: [{ a: 'h', b: 'oh', out: ['w'] }],
  },
  steps: [
    {
      title: tr('Pipette 25.0 mL of hydrochloric acid into the polystyrene cup', '用吸量管取 25.0 mL 鹽酸放入保麗龍杯'),
      detail: tr('The volume must be accurate, because it fixes the number of moles that react. Use a pipette and filler, never a beaker.', '體積必須準確，因為它決定了參與反應的莫耳數。要用吸量管和安全吸球量取，絕對不可用燒杯。'),
      action: { type: 'add', reagent: 'hcl', to: 'cup', amount: '25.0 mL', mode: 'pipette', as: 'acid' },
      effects: [{ on: 'cup', set: { level: 0.3, color: C.acid, temp: T_ACID }, over: 1.2 }],
      observe: tr('The cup holds 25.0 mL of colourless acid.', '杯中有 25.0 mL 無色的酸液。'),
      microAdd: { h: 8, cl: 8 },
      wrong: [{ if: 'add:naoh>cup', say: tr('Keep the two solutions apart until both temperatures are recorded. The acid goes in the cup, the alkali in the small beaker.', '兩種溶液的溫度都記錄好之前，不可以混合。酸液放在保麗龍杯，鹼液放在小燒杯。') }],
    },
    {
      title: tr('Pipette 25.0 mL of sodium hydroxide solution into the small beaker', '用吸量管取 25.0 mL 氫氧化鈉溶液放入小燒杯'),
      detail: tr('Use a second, clean pipette. A trace of acid left in the first one would start the reaction early.', '要換一支乾淨的吸量管。第一支裡殘留的微量酸液會讓反應提前開始。'),
      action: { type: 'add', reagent: 'naoh', to: 'alk', amount: '25.0 mL', mode: 'pipette', as: 'alkali' },
      effects: [{ on: 'alk', set: { level: 0.42, color: C.base, temp: T_ALKALI }, over: 1.2 }],
      observe: tr('The beaker holds 25.0 mL of colourless alkali.', '燒杯中有 25.0 mL 無色的鹼液。'),
      wrong: [{ if: 'add:hcl>alk', say: tr('The acid is already in the cup. The small beaker is for the sodium hydroxide.', '酸液已經在保麗龍杯裡了。小燒杯是用來裝氫氧化鈉的。') }],
    },
    {
      title: tr('Record the temperature of the acid', '記錄酸液的溫度'),
      detail: tr('Click thermometer A. Wait until the reading is steady and read it to the nearest 0.1 °C with your eye level with the scale.', '點一下溫度計 A。等讀數穩定後，視線與刻度齊平，讀到最接近的 0.1 °C。'),
      action: { type: 'measure', item: 'thermoA' },
      record: [{ label: tr('Temperature of acid', '酸液的溫度'), value: T_ACID, unit: '°C' }],
      observe: tr('Acid: 21.0 °C.', '酸液：21.0 °C。'),
    },
    {
      title: tr('Record the temperature of the alkali', '記錄鹼液的溫度'),
      detail: tr('Click thermometer B. The two solutions are rarely at exactly the same temperature, so the starting temperature is taken as their mean.', '點一下溫度計 B。兩種溶液的溫度很少會完全相同，所以取兩者的平均值作為初始溫度。'),
      action: { type: 'measure', item: 'thermoB' },
      record: [{ label: tr('Temperature of alkali', '鹼液的溫度'), value: T_ALKALI, unit: '°C' }],
      observe: tr('Alkali: 21.4 °C.', '鹼液：21.4 °C。'),
    },
    {
      title: tr('Predict the temperature change', '預測溫度的變化'),
      action: {
        type: 'choose',
        prompt: tr('Bonds form when `H^+` and `OH^-` ions combine into water. What will the thermometer in the cup show when the solutions are mixed?', '`H^+` 和 `OH^-` 離子結合成水時會形成化學鍵。兩種溶液混合後，杯中的溫度計會有什麼變化？'),
        options: [
          tr('A fall in temperature, because the reaction takes in heat', '溫度下降，因為反應會吸熱'),
          tr('No change, because acid and alkali cancel out', '沒有變化，因為酸和鹼互相抵消'),
          tr('A rise in temperature, because the reaction gives out heat', '溫度上升，因為反應會放熱'),
          tr('A rise at first, then a fall below room temperature', '先上升，然後降到比室溫還低'),
        ],
        answer: 2,
        feedback: [
          tr('Making bonds releases energy. Here an O–H bond forms and none has to be broken first.', '形成化學鍵會釋出能量。這裡形成了一個 O–H 鍵，而且不需要先打斷任何鍵。'),
          tr('The pH becomes neutral, but energy is still released when the ions combine.', 'pH 會變成中性，但離子結合時仍會釋出能量。'),
          null,
          tr('The mixture can only cool back towards room temperature, never below it.', '混合液只會慢慢降回室溫，不會降到比室溫更低。'),
        ],
      },
      explain: tr('Neutralisation is exothermic: the energy released heats the solution.', '中和是放熱反應：釋出的能量使溶液升溫。'),
    },
    {
      title: tr('Pour the sodium hydroxide into the acid', '將氫氧化鈉倒入酸液中'),
      detail: tr('Add it quickly and all at once, so the reaction is over before much heat can escape.', '要迅速地一次倒完，讓反應在熱大量散失之前就完成。'),
      action: { type: 'pour', from: 'alk', to: 'cup', as: 'mix' },
      effects: [
        { on: 'alk', set: { level: 0 }, over: 0.6 },
        { on: 'cup', set: { level: 0.6, stir: 0.6 }, over: 0.6 },
        { on: 'cup', set: { temp: (v) => v.T1 }, over: 1.6, delay: 0.3, ease: 'out' },
        { on: 'cup', set: { stir: 0 }, over: 0.8, delay: 1.4 },
      ],
      observe: tr('The thermometer in the cup starts to climb at once. Nothing else is visible: the mixture stays colourless.', '杯中溫度計的讀數立刻開始上升。除此之外看不出任何變化：混合液仍然無色。'),
      equation: 'H^+(aq) + OH^-(aq) -> H2O(l)',
      explain: tr('Each `H^+` ion that meets an `OH^-` ion forms a water molecule and releases energy.', '每個 `H^+` 離子遇到 `OH^-` 離子，就結合成一個水分子，並釋出能量。'),
      microAdd: { oh: 8, na: 8 },
    },
    {
      title: tr('Fit the lid on the cup', '替保麗龍杯蓋上蓋子'),
      detail: tr('The lid has a hole for the thermometer. It cuts down heat loss by evaporation and convection from the surface.', '蓋子上有一個孔可以插溫度計。蓋上蓋子能減少液面因蒸發和對流而散失的熱。'),
      action: { type: 'use', tool: 'lid', on: 'cup' },
      effects: [{ on: 'cup', set: { lid: 1 }, over: 0.2 }, { on: 'cup', set: { temp: (v) => v.T2 }, over: 1.2, ease: 'out' }],
      observe: tr('With the lid on, the temperature is still rising.', '蓋上蓋子後，溫度仍在上升。'),
    },
    {
      title: tr('Stir the mixture gently', '輕輕攪拌混合液'),
      detail: tr('Stirring makes sure all the acid meets all the alkali and that the whole solution is at one temperature. Keep watching the thermometer.', '攪拌能讓酸和鹼完全接觸，也讓整杯溶液的溫度一致。要持續觀察溫度計。'),
      action: { type: 'use', tool: 'stirrer', on: 'cup', as: 'stir' },
      effects: [{ on: 'cup', set: { temp: (v) => v.Tmax }, over: 1.4, ease: 'out' }],
      observe: tr('The reading levels off at {{Tmax:1}} °C and then begins to creep down very slowly.', '讀數在 {{Tmax:1}} °C 停住，然後開始非常緩慢地下降。'),
      explain: tr('The highest temperature is reached when the reaction is complete. After that the cup can only lose heat.', '反應完成時達到最高溫度。之後杯中的溶液只會散失熱量。'),
    },
    {
      title: tr('Record the highest temperature reached', '記錄達到的最高溫度'),
      action: { type: 'measure', item: 'thermoA' },
      record: [{ label: tr('Maximum temperature', '最高溫度'), value: (v) => v.Tmax, unit: '°C' }],
      observe: tr('Maximum temperature: {{Tmax:1}} °C.', '最高溫度：{{Tmax:1}} °C。'),
    },
    {
      title: tr('Calculate the temperature rise', '計算上升的溫度'),
      hints: [tr('The starting temperature is the mean of the two solutions.', '初始溫度是兩種溶液溫度的平均值。')],
      action: {
        type: 'input',
        prompt: tr('Take the starting temperature as the mean of the acid and the alkali. What is the temperature rise ΔT?', '以酸液和鹼液溫度的平均值作為初始溫度。上升的溫度 ΔT 是多少？'),
        answer: (d) => d['Maximum temperature'] - (d['Temperature of acid'] + d['Temperature of alkali']) / 2,
        tolerance: 0.02,
        unit: '°C',
        solution: tr('Mean starting temperature = (21.0 + 21.4) ÷ 2 = 21.2 °C. ΔT = {{Tmax:1}} − 21.2 = {{dT:1}} °C.', '平均初始溫度 = (21.0 + 21.4) ÷ 2 = 21.2 °C。ΔT = {{Tmax:1}} − 21.2 = {{dT:1}} °C。'),
      },
      record: [{ label: tr('Temperature rise', '上升的溫度'), value: (v) => v.dT, unit: '°C' }],
    },
    {
      title: tr('Choose the mass for q = mcΔT', '選出 q = mcΔT 中要用的質量'),
      action: {
        type: 'choose',
        prompt: tr('Which mass should be used for m in `q = mcΔT`? Assume the solutions have the density of water.', '`q = mcΔT` 中的 m 應該用哪一個質量？假設溶液的密度與水相同。'),
        options: [
          tr('25.0 g, the mass of the acid', '25.0 g，酸液的質量'),
          tr('50.0 g, the total mass of solution that was heated', '50.0 g，被加熱的溶液總質量'),
          tr('0.9 g, the mass of hydrogen chloride that reacted', '0.9 g，參與反應的氯化氫的質量'),
          tr('0.45 g, the mass of water formed', '0.45 g，生成的水的質量'),
        ],
        answer: 1,
        feedback: [
          tr('The alkali is heated up too. Everything in the cup shares the heat.', '鹼液也被加熱了。杯中所有的物質都分到了熱。'),
          null,
          tr('The heat warms the whole solution, not only the reacting particles.', '熱會使整杯溶液升溫，而不只是參與反應的粒子。'),
          tr('The heat warms the whole solution, not only the new water molecules.', '熱會使整杯溶液升溫，而不只是新生成的水分子。'),
        ],
      },
      explain: tr('m is the mass of everything whose temperature rose: 25.0 mL + 25.0 mL of solution, taken as 50.0 g.', 'm 是所有溫度上升的物質的質量：25.0 mL + 25.0 mL 的溶液，視為 50.0 g。'),
    },
    {
      title: tr('Calculate the heat released', '計算放出的熱量'),
      action: {
        type: 'input',
        prompt: tr('Use m = 50.0 g, c = 4.18 J g⁻¹ K⁻¹ and your ΔT. How much heat was released, in joules?', '利用 m = 50.0 g、c = 4.18 J g⁻¹ K⁻¹ 和你的 ΔT，算出放出的熱量是多少焦耳？'),
        answer: (d) => 50 * C_WATER * d['Temperature rise'],
        tolerance: 0.02,
        unit: 'J',
        solution: tr('q = mcΔT = 50.0 × 4.18 × {{dT:1}} = {{q:0}} J ({{qkJ:2}} kJ).', 'q = mcΔT = 50.0 × 4.18 × {{dT:1}} = {{q:0}} J（{{qkJ:2}} kJ）。'),
      },
    },
    {
      title: tr('Calculate the moles of water formed', '計算生成的水的莫耳數'),
      hints: [tr('Acid and alkali react 1 : 1 and there are equal amounts of each, so neither is in excess.', '酸和鹼以 1 : 1 反應，而且兩者的量相等，所以都沒有過量。')],
      action: {
        type: 'input',
        prompt: tr('25.0 mL of 1.00 mol dm⁻³ HCl reacted with 25.0 mL of 1.00 mol dm⁻³ NaOH. How many moles of water were formed?', '25.0 mL 的 1.00 mol dm⁻³ HCl 與 25.0 mL 的 1.00 mol dm⁻³ NaOH 反應，生成了多少莫耳的水？'),
        answer: 0.025,
        tolerance: 0.02,
        unit: 'mol',
        solution: tr('n(HCl) = 1.00 × 25.0 ÷ 1000 = 0.0250 mol, and the same for NaOH. The ratio is 1 : 1 : 1, so 0.0250 mol of water forms.', 'n(HCl) = 1.00 × 25.0 ÷ 1000 = 0.0250 mol，NaOH 也相同。莫耳數比為 1 : 1 : 1，所以生成 0.0250 mol 的水。'),
      },
    },
    {
      title: tr('Calculate the enthalpy change of neutralisation', '計算中和熱'),
      hints: [tr('Divide the heat in kJ by the moles of water.', '把以 kJ 為單位的熱量除以水的莫耳數。'), tr('The temperature rose, so the reaction is exothermic and ΔH is negative.', '溫度上升，所以是放熱反應，ΔH 為負值。')],
      action: {
        type: 'input',
        prompt: tr('What is ΔH per mole of water formed, in kJ mol⁻¹? Include the sign.', '每生成 1 莫耳水的 ΔH 是多少 kJ mol⁻¹？要寫出正負號。'),
        answer: (d) => (-50 * C_WATER * d['Temperature rise']) / 1000 / 0.025,
        tolerance: 0.02,
        unit: 'kJ mol^-1',
        solution: tr('ΔH = −q ÷ n = −{{qkJ:2}} kJ ÷ 0.0250 mol = {{dH:1}} kJ mol⁻¹. The sign is negative because heat was given out.', 'ΔH = −q ÷ n = −{{qkJ:2}} kJ ÷ 0.0250 mol = {{dH:1}} kJ mol⁻¹。因為反應放熱，所以是負號。'),
      },
    },
    {
      title: tr('Evaluate the result', '評估實驗結果'),
      action: {
        type: 'choose',
        prompt: tr('Data books give −57.1 kJ mol⁻¹. Why is your value slightly less exothermic?', '文獻值是 −57.1 kJ mol⁻¹。為什麼你測得的放熱量略小一些？'),
        options: [
          tr('The acid and alkali were too dilute to react completely', '酸和鹼太稀，無法完全反應'),
          tr('Sodium chloride absorbs heat as it forms', '氯化鈉生成時會吸熱'),
          tr('The pipettes delivered too much of both solutions', '吸量管量取的兩種溶液都太多了'),
          tr('Some heat escaped, and the cup and thermometer took in heat that was not counted', '有些熱散失了，而且杯子和溫度計吸收的熱沒有算進去'),
        ],
        answer: 3,
        feedback: [
          tr('Strong acids and alkalis react completely and almost instantly at any concentration.', '不論濃度多少，強酸和強鹼都會完全反應，而且幾乎瞬間完成。'),
          tr('Sodium and chloride ions are spectators: they are in solution before and after.', '鈉離子和氯離子是旁觀離子：反應前後都留在溶液中。'),
          tr('Too much of both would give more heat and more solution, leaving ΔT about the same.', '兩種溶液都多取的話，放出的熱變多，溶液也變多，ΔT 大致不變。'),
          null,
        ],
      },
      explain: tr('Heat lost to the air, and heat used to warm the cup, lid and thermometer, is not included in `q = mcΔT`, so q is too small. Treating the solution as pure water (density and c) is a smaller approximation. A lid, a cooling-curve correction and larger volumes all reduce the error.', '散失到空氣中的熱，以及用來加熱杯子、蓋子和溫度計的熱，都沒有算進 `q = mcΔT`，所以 q 偏小。把溶液當成純水（密度和 c）也是一種近似，但影響比較小。加蓋、用冷卻曲線修正、使用較大的體積，都能減少誤差。'),
    },
  ],
  wrong: [
    { if: 'add:water>*', say: tr('Extra water would change the mass that is heated and so the temperature rise. Use only the two measured solutions.', '多加水會改變被加熱的質量，上升的溫度也會跟著改變。只能使用量好的那兩種溶液。') },
    { if: 'drag:cup>alk', say: tr('Pour the alkali into the cup, not the other way round: the reaction must take place in the insulated cup.', '要把鹼液倒入保麗龍杯，不可以反過來：反應必須在隔熱的杯子裡進行。') },
    { if: 'use:lid>alk', say: tr('The lid belongs on the polystyrene cup, where the reaction takes place.', '蓋子要蓋在進行反應的保麗龍杯上。') },
  ],
  summary: [
    tr('Heat released: `q = mcΔT`, with m the total mass of solution and c = 4.18 J g⁻¹ K⁻¹.', '放出的熱量：`q = mcΔT`，其中 m 是溶液的總質量，c = 4.18 J g⁻¹ K⁻¹。'),
    tr('ΔH = −q ÷ moles of water formed. Here −{{qkJ:2}} kJ ÷ 0.0250 mol = {{dH:0}} kJ mol⁻¹.', 'ΔH = −q ÷ 生成的水的莫耳數。本實驗為 −{{qkJ:2}} kJ ÷ 0.0250 mol = {{dH:0}} kJ mol⁻¹。'),
    tr('All strong acid and strong alkali pairs give about −57 kJ mol⁻¹, because the reaction is always `H^+ + OH^- -> H2O`.', '所有強酸與強鹼的組合都約為 −57 kJ mol⁻¹，因為反應都是 `H^+ + OH^- -> H2O`。'),
    tr('Heat loss makes the measured value less exothermic: insulate, use a lid, mix quickly and record the highest temperature.', '熱的散失會使測得的放熱量偏小：要做好隔熱、加蓋、迅速混合，並記錄最高溫度。'),
  ],
  // The pipettes fix how many moles react; how the alkali is poured decides how much of it arrives and
  // how much heat gets away before the highest temperature is read.
  model: (m) => {
    const va = m.acid;
    const vb = m.alkali * m.mix;
    const mass = va + vb;
    const t0 = (va * T_ACID + vb * T_ALKALI) / mass;
    // heat is leaving the cup all the time the alkali is going in and the mixture is being stirred
    const slow = Math.min(1.2, Math.max(0, m.mixTime - 4) * 0.12) + Math.min(0.8, Math.max(0, m.stirTime - 7) * 0.08);
    const Tmax = r1(t0 + ((Math.min(va, vb) / 1000) * Q_MOL) / (mass * C_WATER) - slow);
    const dT = r1(Tmax - (T_ACID + T_ALKALI) / 2);
    const q = 50 * C_WATER * dT;
    return { Tmax, T1: r1(t0 + (Tmax - t0) * 0.8), T2: r1(t0 + (Tmax - t0) * 0.94), dT, q, qkJ: q / 1000, dH: -q / 1000 / 0.025 };
  },
  result: {
    label: tr('Enthalpy of neutralisation', '中和熱'),
    unit: 'kJ mol^-1',
    digits: 1,
    yours: (d) => (-50 * C_WATER * d['Temperature rise']) / 1000 / 0.025,
    ref: -56.0,
    causes: (v) => [
      v.mix < 1 && tr(`About ${Math.round((1 - v.mix) * 100)}% of the alkali was splashed out as you poured, so fewer moles reacted than the 0.0250 mol the calculation assumes.`, `倒入時約有 ${Math.round((1 - v.mix) * 100)}% 的鹼液濺出，實際反應的莫耳數比計算時假設的 0.0250 mol 少。`),
      v.stirTime > 7 && tr(`Stirring took ${v.stirTime.toFixed(0)} s before the reading peaked. A cup that is not mixed promptly loses heat while the reaction finishes.`, `攪拌了 ${v.stirTime.toFixed(0)} 秒，讀數才達到最高。沒有及時混勻的話，反應完成之前熱就一直在散失。`),
      v.mixTime > 4 && tr(`The pour took ${v.mixTime.toFixed(0)} s. Heat was escaping all that time, so the highest temperature came out low.`, `倒入花了 ${v.mixTime.toFixed(0)} 秒。這段時間熱一直在散失，所以最高溫度偏低。`),
    ],
  },
  cover: 7,
});
