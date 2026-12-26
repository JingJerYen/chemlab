// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const T1 = 21.0;
const r1 = (x) => Number(x.toFixed(1));
const M_BEFORE = 187.54;
const M_AFTER = 186.9;
const M_ETHANOL = 46.0; // g mol^-1
const C_WATER = 4.18; // J g^-1 K^-1
const ETHANOL = 'rgba(214,232,244,0.38)';

const SPECIES = {
  eth: { label: 'C2H5OH', color: '#7fc8a9', r: 15 },
  o2: { label: 'O2', color: '#ff6b5e', r: 10 },
  n2: { label: 'N2', color: '#8fc7ff', r: 10 },
  co: { label: 'CO', color: '#8a8f98', r: 10 },
  co2: { label: 'CO2', color: '#c9ced6', r: 11 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};

export default defineExperiment({
  id: 'enthalpy-of-combustion',
  title: tr('Enthalpy of combustion of ethanol', '乙醇的燃燒熱'),
  subtitle: tr('Heat water with a spirit burner, weigh the fuel used and calculate ΔHc.', '用酒精燈加熱水，秤出消耗的燃料質量，算出 ΔHc。'),
  level: 'adv',
  field: 'physical',
  topics: ['thermochemistry'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Hc',
  objective: tr('Burn a weighed amount of ethanol under a known mass of water, measure the temperature rise and calculate the enthalpy change of combustion per mole of ethanol.', '在已知質量的水下方燃燒乙醇，秤出燒掉的質量，測量水溫上升了多少，算出每莫耳乙醇燃燒的焓變化。'),
  theory: [
    tr('The **standard enthalpy change of combustion**, ΔHc, is the enthalpy change when one mole of a substance burns completely in oxygen under standard conditions. For ethanol the data-book value is −1367 kJ mol⁻¹.', '**標準莫耳燃燒熱** ΔHc 是指 1 莫耳物質在標準狀態下於氧氣中完全燃燒時的焓變化。乙醇的文獻值是 −1367 kJ mol⁻¹。'),
    tr('In this simple calorimeter the flame heats a known mass of water. The heat gained by the water is `q = mcΔT`, with c = 4.18 J g⁻¹ K⁻¹. The mass of ethanol burned is found by weighing the burner before and after, and converted to moles with M = 46.0 g mol⁻¹.', '在這個簡易的卡計中，火焰加熱已知質量的水。水得到的熱量為 `q = mcΔT`，其中 c = 4.18 J g⁻¹ K⁻¹。秤量酒精燈燃燒前後的質量，就能得到燒掉的乙醇質量，再用 M = 46.0 g mol⁻¹ 換算成莫耳數。'),
    tr('ΔHc = −q ÷ moles of ethanol burned. The method assumes that all the heat from the flame goes into the water and that the ethanol burns completely. Neither is true, so the result is always much less exothermic than the data-book value.', 'ΔHc = −q ÷ 燒掉的乙醇莫耳數。這個方法假設火焰的熱全部傳給水，而且乙醇完全燃燒。這兩個假設都不成立，所以測得的放熱量總是遠小於文獻值。'),
  ],
  equations: ['C2H5OH(l) + 3O2(g) -> 2CO2(g) + 3H2O(l)'],
  safety: [
    tr('Ethanol is highly flammable. Keep the stock bottle closed and well away from any flame, and never refill a burner that is hot or alight.', '乙醇極易燃。藥品瓶要蓋緊，並遠離任何火焰；酒精燈還熱或正在燃燒時，絕對不可添加乙醇。'),
    tr('Put the flame out by replacing the cap. Never blow it out and never carry a lit burner.', '要蓋上燈罩來熄滅火焰。絕對不可用嘴吹熄，也絕對不可拿著點燃的酒精燈走動。'),
    tr('Stand the burner on a heatproof mat, tie back long hair and keep sleeves and papers clear of the flame.', '酒精燈要放在隔熱墊上；把長髮綁好，袖子和紙張都要遠離火焰。'),
    tr('The flask, clamp and water stay hot after the flame is out: let them cool before you dismantle the apparatus.', '火焰熄滅後，錐形瓶、鐵夾和水仍然很燙：要等它們冷卻後再拆卸裝置。'),
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'ethanol', name: tr('Ethanol (stock bottle)', '乙醇（藥品瓶）'), formula: 'C2H5OH', color: ETHANOL, form: 'liquid', hazards: ['flammable'] },
  ],
  tools: ['lighter', { id: 'cap', name: tr('Burner cap', '酒精燈燈罩'), icon: 'lid' }, 'stirrer'],
  scene: [
    { id: 'stand', kind: 'stand', x: 300, scale: 0.75, label: tr('Clamp stand', '鐵架'), props: { side: 'right', clampY: 283, reach: 96 } },
    { id: 'mat', kind: 'petri', x: 372, label: tr('Heatproof mat', '隔熱墊') },
    // no captions on the clamped flask and its thermometer: they would sit in the flame. `title` names them in hints.
    { id: 'can', kind: 'flask', on: 'stand', scale: 0.9, props: { title: tr('flask of water', '裝水的錐形瓶') }, state: { temp: T1 } },
    { id: 'thermo', kind: 'thermometer', in: 'can', props: { dx: 0 } },
    // the caption is switched off while the burner sits on the balance, where it would cover the display
    { id: 'burner', kind: 'spiritBurner', x: 540, props: { title: tr('spirit burner', '酒精燈') }, state: { level: 0.72, color: ETHANOL, label: tr('Spirit burner', '酒精燈') } },
    { id: 'balance', kind: 'balance', x: 700, label: tr('Balance', '天平'), state: { reading: '0.00', unit: 'g' } },
  ],
  micro: {
    caption: tr('Above the wick: ethanol vapour mixed with air. Nothing happens until the mixture is lit.', '燈芯上方：乙醇蒸氣與空氣混合。點燃之前不會發生任何反應。'),
    medium: 'gas',
    species: SPECIES,
    init: { eth: 5, o2: 14, n2: 8 },
  },
  steps: [
    {
      title: tr('Measure 100 mL of water into the clamped flask', '量取 100 mL 的水，倒入夾好的錐形瓶'),
      detail: tr('Use a measuring cylinder. 100 mL of water has a mass of 100 g.', '用量筒量取。100 mL 水的質量是 100 g。'),
      action: { type: 'add', reagent: 'water', to: 'can', amount: '100 mL', as: 'water' },
      effects: [{ on: 'can', set: { level: 0.5, color: C.water, temp: T1 }, over: 1.2 }],
      observe: tr('The clamped flask holds 100 g of water.', '夾在鐵架上的錐形瓶中有 100 g 的水。'),
      wrong: [{ if: 'add:ethanol>can', say: tr('The ethanol is the fuel and is already in the burner. The flask holds the water that will be heated.', '乙醇是燃料，已經裝在酒精燈裡了。錐形瓶裝的是要加熱的水。') }],
    },
    {
      title: tr('Record the starting temperature of the water', '記錄水的初始溫度'),
      detail: tr('Click the thermometer. Stir first and wait for a steady reading.', '點一下溫度計。要先攪拌，等讀數穩定後再讀取。'),
      action: { type: 'measure', item: 'thermo' },
      record: [{ label: tr('Initial temperature', '初始溫度'), value: T1, unit: '°C' }],
      observe: tr('Water before heating: 21.0 °C.', '加熱前的水溫：21.0 °C。'),
    },
    {
      title: tr('Put the capped spirit burner on the balance', '將蓋著燈罩的酒精燈放到天平上'),
      detail: tr('Weigh the burner with its cap on. Ethanol evaporates quickly from an open wick, and that loss would be counted as fuel burned.', '秤量時酒精燈要蓋著燈罩。燈芯露在外面時乙醇揮發得很快，揮發掉的質量會被當成燒掉的燃料。'),
      action: { type: 'place', item: 'burner', at: 'balance', how: 'on' },
      effects: [{ on: 'burner', set: { label: '' } }, { on: 'balance', set: { reading: M_BEFORE.toFixed(2) }, over: 0.3 }],
      observe: tr('The balance shows the mass of burner, cap and ethanol.', '天平顯示的是酒精燈、燈罩和乙醇的總質量。'),
    },
    {
      title: tr('Record the mass of the burner before burning', '記錄燃燒前酒精燈的質量'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of burner before', '燃燒前酒精燈的質量'), value: M_BEFORE, unit: 'g' }],
      observe: tr('Burner before: 187.54 g.', '燃燒前的酒精燈：187.54 g。'),
    },
    {
      title: tr('Stand the burner on the mat under the flask', '將酒精燈放在錐形瓶下方的隔熱墊上'),
      detail: tr('The tip of the flame should just touch the base of the flask. The bigger the gap, the more heat misses the water.', '火焰的尖端應該剛好碰到錐形瓶的底部。距離越大，沒有傳到水裡的熱就越多。'),
      action: { type: 'place', item: 'burner', at: 'mat', how: 'on' },
      effects: [{ on: 'burner', set: { label: tr('Spirit burner', '酒精燈') } }, { on: 'balance', set: { reading: '0.00' }, over: 0.3 }],
      observe: tr('The wick is a few centimetres below the base of the flask.', '燈芯在錐形瓶底部下方幾公分處。'),
    },
    {
      title: tr('Predict the result', '預測實驗結果'),
      action: {
        type: 'choose',
        prompt: tr('Some heat from the flame will warm the air and the glass instead of the water. How will your value of ΔHc compare with the data-book value of −1367 kJ mol⁻¹?', '火焰的熱有一部分會加熱空氣和玻璃，而不是水。你測得的 ΔHc 和文獻值 −1367 kJ mol⁻¹ 相比會如何？'),
        options: [
          tr('Less exothermic (a smaller negative number)', '放熱量較小（負值的絕對值較小）'),
          tr('More exothermic (a larger negative number)', '放熱量較大（負值的絕對值較大）'),
          tr('The same, because the mass of ethanol burned is measured accurately', '相同，因為燒掉的乙醇質量量得很準'),
          tr('Positive, because heat is taken in by the water', '為正值，因為水吸收了熱'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Heat that misses the water is not counted, so q comes out too small, not too large.', '沒有傳到水裡的熱不會被算進去，所以 q 是偏小，不是偏大。'),
          tr('The mass of fuel is accurate, but the heat it gives out is only partly captured.', '燃料的質量是準確的，但它放出的熱只有一部分被水吸收。'),
          tr('The water takes in heat, but ΔHc describes the reaction, which gives heat out.', '水確實吸收了熱，但 ΔHc 描述的是反應，而反應是放熱的。'),
        ],
      },
      explain: tr('Only the heat that reaches the water is measured. A smaller q for the same moles of fuel gives a less exothermic ΔHc.', '只有傳到水裡的熱才會被測量到。燃料的莫耳數相同而 q 較小，算出的 ΔHc 放熱量就較小。'),
    },
    {
      title: tr('Take off the cap and light the wick', '取下燈罩，點燃燈芯'),
      action: { type: 'use', tool: 'lighter', on: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0.85 }, over: 0.4 },
        { on: 'can', set: { frost: 0.4 }, over: 0.8, delay: 0.3 },
        { on: 'can', set: { frost: 0 }, over: 1, delay: 2 },
        { on: 'can', set: { temp: (v) => v.Ta }, over: 2.8, delay: 0.4 },
      ],
      observe: tr('A steady flame with a yellow tip plays on the base of the flask. Mist forms on the cold glass for a moment, then clears, and the temperature starts to rise.', '穩定的火焰燒著錐形瓶的底部，焰尖呈黃色。冰涼的玻璃上短暫出現一層霧氣，隨後消失，溫度開始上升。'),
      equation: 'C2H5OH(l) + 3O2(g) -> 2CO2(g) + 3H2O(l)',
      explain: tr('The mist is water, one of the products of combustion, condensing on the cold flask.', '霧氣是水，它是燃燒的產物之一，在冰涼的錐形瓶上凝結。'),
      micro: {
        caption: tr('In the flame ethanol reacts with oxygen to give `CO2` and `H2O`, by way of `CO`. Where oxygen runs short some `CO` is left: incomplete combustion.', '在火焰中，乙醇與氧氣反應，先生成 `CO`，再變成 `CO2` 和 `H2O`。氧氣不足的地方會留下一些 `CO`：這就是不完全燃燒。'),
        medium: 'gas',
        speed: 2,
        species: SPECIES,
        init: { eth: 5, o2: 14, n2: 8 },
        rules: [
          { a: 'eth', b: 'o2', also: 'o2', out: ['co', 'co', 'w', 'w', 'w'] },
          { a: 'co', b: 'co', also: 'o2', out: ['co2', 'co2'] },
        ],
        rise: ['co2', 'w'],
      },
    },
    {
      title: tr('Heat the water, stirring all the time', '加熱水，並不斷攪拌'),
      detail: tr('Stir gently with the thermometer so the whole of the water is at one temperature. Aim for a rise of about 25 °C: big enough to measure well, small enough to limit heat loss.', '用溫度計輕輕攪拌，讓水的溫度均勻。目標是讓水溫上升約 25 °C：這樣的升幅夠大，測量才準確；又不至於太大，可以減少熱的散失。'),
      action: { type: 'wait', label: tr('Heat until about 45 °C', '加熱到約 45 °C') },
      effects: [
        { on: 'can', set: { stir: 0.5 }, over: 0.4 },
        { on: 'can', set: { temp: (v) => v.Tb }, over: 3 },
        { on: 'burner', set: { level: 0.64 }, over: 3 },
        { on: 'can', set: { stir: 0 }, over: 0.5, delay: 2.8 },
      ],
      observe: tr('The temperature climbs steadily to about 45 °C. The level of ethanol in the burner has dropped a little.', '溫度穩定上升到約 45 °C。酒精燈裡乙醇的液面下降了一些。'),
      settle: 3.3,
    },
    {
      title: tr('Put the flame out with the cap', '用燈罩蓋熄火焰'),
      detail: tr('Cap the burner the moment you stop heating.', '一停止加熱，就立刻蓋上燈罩。'),
      action: { type: 'use', tool: 'cap', on: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0 }, over: 0.2 },
        { on: 'can', set: { temp: (v) => v.Tc }, over: 1.2, ease: 'out' },
      ],
      observe: tr('The flame goes out. The thermometer is still creeping up, and the base of the flask is black with soot.', '火焰熄滅。溫度計的讀數仍在緩慢上升，錐形瓶的底部被煤煙燻黑了。'),
      explain: tr('Soot is carbon: a sign that some of the ethanol did not burn completely.', '煤煙就是碳：表示有一部分乙醇沒有完全燃燒。'),
    },
    {
      title: tr('Explain the cap', '解釋燈罩的作用'),
      action: {
        type: 'choose',
        prompt: tr('Why must the cap go straight back on, and stay on while the burner is weighed again?', '為什麼必須立刻蓋回燈罩，而且再次秤量酒精燈時也要蓋著？'),
        options: [
          tr('To keep oxygen away from the ethanol so it cannot react', '隔絕氧氣，使乙醇無法反應'),
          tr('To stop the wick absorbing water from the air', '防止燈芯吸收空氣中的水分'),
          tr('To stop ethanol evaporating, which would be counted as fuel burned', '防止乙醇揮發，因為揮發掉的質量會被當成燒掉的燃料'),
          tr('To keep the burner hot until it is weighed', '讓酒精燈在秤量前保持高溫'),
        ],
        answer: 2,
        feedback: [
          tr('Ethanol does not react with air at room temperature unless it is lit.', '在室溫下，乙醇不點燃就不會與空氣反應。'),
          tr('A wick takes up a negligible mass of water in a few minutes.', '燈芯在幾分鐘內吸收的水分，質量小到可以忽略。'),
          null,
          tr('A hot object is harder to weigh accurately, not easier.', '高溫的物體更難秤得準，而不是更容易。'),
        ],
      },
      explain: tr('Ethanol is volatile. Any that evaporates makes the mass loss larger than the mass actually burned, and so makes ΔHc look even less exothermic.', '乙醇容易揮發。只要有乙醇揮發，減少的質量就會大於實際燒掉的質量，使算出的 ΔHc 放熱量顯得更小。'),
    },
    {
      title: tr('Keep stirring until the temperature stops rising', '持續攪拌，直到溫度不再上升'),
      action: { type: 'use', tool: 'stirrer', on: 'can' },
      effects: [{ on: 'can', set: { temp: (v) => v.T2 }, over: 1.3, ease: 'out' }],
      observe: tr('The reading peaks at {{T2:1}} °C and then starts to fall.', '讀數最高達到 {{T2:1}} °C，然後開始下降。'),
      explain: tr('The hot glass and the layer of water at the bottom go on passing heat to the rest of the water for a few seconds after the flame is out.', '火焰熄滅後的幾秒內，高溫的玻璃和底層的水仍會繼續把熱傳給其餘的水。'),
    },
    {
      title: tr('Record the highest temperature', '記錄最高溫度'),
      action: { type: 'measure', item: 'thermo' },
      record: [{ label: tr('Maximum temperature', '最高溫度'), value: (v) => v.T2, unit: '°C' }],
      observe: tr('Water after heating: {{T2:1}} °C.', '加熱後的水溫：{{T2:1}} °C。'),
    },
    {
      title: tr('Put the capped burner back on the balance', '將蓋著燈罩的酒精燈放回天平上'),
      action: { type: 'place', item: 'burner', at: 'balance', how: 'on' },
      effects: [{ on: 'burner', set: { label: '' } }, { on: 'balance', set: { reading: M_AFTER.toFixed(2) }, over: 0.3 }],
      observe: tr('The burner is lighter than before.', '酒精燈比之前輕了。'),
    },
    {
      title: tr('Record the mass of the burner after burning', '記錄燃燒後酒精燈的質量'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of burner after', '燃燒後酒精燈的質量'), value: M_AFTER, unit: 'g' }],
      observe: tr('Burner after: 186.90 g.', '燃燒後的酒精燈：186.90 g。'),
    },
    {
      title: tr('Calculate the heat gained by the water', '計算水吸收的熱量'),
      action: {
        type: 'input',
        prompt: tr('100 g of water was heated from your initial to your maximum temperature. With c = 4.18 J g⁻¹ K⁻¹, how much heat did the water gain, in kJ?', '100 g 的水從你記錄的初始溫度被加熱到最高溫度。取 c = 4.18 J g⁻¹ K⁻¹，水吸收了多少 kJ 的熱量？'),
        answer: (d) => (100 * C_WATER * (d['Maximum temperature'] - d['Initial temperature'])) / 1000,
        tolerance: 0.02,
        unit: 'kJ',
        solution: tr('ΔT = {{T2:1}} − 21.0 = {{dT:1}} °C. q = mcΔT = 100 × 4.18 × {{dT:1}} = {{qJ}} J = {{q:2}} kJ.', 'ΔT = {{T2:1}} − 21.0 = {{dT:1}} °C。q = mcΔT = 100 × 4.18 × {{dT:1}} = {{qJ}} J = {{q:2}} kJ。'),
      },
    },
    {
      title: tr('Calculate the moles of ethanol burned', '計算燒掉的乙醇莫耳數'),
      hints: [tr('The mass burned is the loss in mass of the burner.', '燒掉的質量就是酒精燈減少的質量。')],
      action: {
        type: 'input',
        prompt: tr('Use the two masses of the burner and M(`C2H5OH`) = 46.0 g mol⁻¹. How many moles of ethanol were burned?', '利用酒精燈前後兩次的質量和 M(`C2H5OH`) = 46.0 g mol⁻¹，算出燒掉了多少莫耳的乙醇？'),
        answer: (d) => (d['Mass of burner before'] - d['Mass of burner after']) / M_ETHANOL,
        tolerance: 0.02,
        unit: 'mol',
        solution: tr('Mass burned = 187.54 − 186.90 = 0.64 g. Moles = 0.64 ÷ 46.0 = 0.0139 mol.', '燒掉的質量 = 187.54 − 186.90 = 0.64 g。莫耳數 = 0.64 ÷ 46.0 = 0.0139 mol。'),
      },
    },
    {
      title: tr('Calculate the enthalpy change of combustion', '計算燃燒的焓變化'),
      hints: [tr('Divide the heat in kJ by the moles of ethanol.', '把以 kJ 為單位的熱量除以乙醇的莫耳數。'), tr('Combustion gives out heat, so ΔHc is negative.', '燃燒會放熱，所以 ΔHc 為負值。')],
      action: {
        type: 'input',
        prompt: tr('What is your experimental ΔHc for ethanol, in kJ mol⁻¹? Include the sign.', '你由實驗求得的乙醇 ΔHc 是多少 kJ mol⁻¹？要寫出正負號。'),
        answer: (d) => (-(100 * C_WATER * (d['Maximum temperature'] - d['Initial temperature'])) / 1000) / ((d['Mass of burner before'] - d['Mass of burner after']) / M_ETHANOL),
        tolerance: 0.025,
        unit: 'kJ mol^-1',
        solution: tr('ΔHc = −q ÷ n = −{{q:2}} kJ ÷ 0.0139 mol = {{dHc:0}} kJ mol⁻¹. That is only about {{pct:0}} % of the data-book value, −1367 kJ mol⁻¹.', 'ΔHc = −q ÷ n = −{{q:2}} kJ ÷ 0.0139 mol = {{dHc:0}} kJ mol⁻¹。這只有文獻值 −1367 kJ mol⁻¹ 的 {{pct:0}} % 左右。'),
      },
    },
    {
      title: tr('Name the main sources of error', '指出主要的誤差來源'),
      action: {
        type: 'choose',
        prompt: tr('Your value is about −750 kJ mol⁻¹ instead of −1367 kJ mol⁻¹. Which pair of errors explains most of the difference?', '你的結果約為 −750 kJ mol⁻¹，而不是 −1367 kJ mol⁻¹。哪一組誤差最能解釋這個差距？'),
        options: [
          tr('The balance and the thermometer are not precise enough', '天平和溫度計不夠精密'),
          tr('Heat lost to the surroundings, and incomplete combustion of the ethanol', '熱散失到周圍環境，以及乙醇的不完全燃燒'),
          tr('The water was not pure, and the ethanol was too cold', '水不純，而且乙醇的溫度太低'),
          tr('Too much water was used, and the flame was too hot', '水用得太多，而且火焰的溫度太高'),
        ],
        answer: 1,
        feedback: [
          tr('Their uncertainties are about 1 % or less. They cannot explain a result that is 45 % out.', '它們的不確定度大約只有 1 % 或更小，無法解釋高達 45 % 的偏差。'),
          null,
          tr('Deionised water was used, and the starting temperature of the fuel has almost no effect.', '實驗用的是去離子水，而燃料的初始溫度幾乎沒有影響。'),
          tr('More water or a hotter flame would change ΔT, but not the heat released per mole.', '水比較多或火焰溫度比較高會改變 ΔT，但不會改變每莫耳放出的熱量。'),
        ],
      },
      explain: tr('Much of the heat warms the air, the flask, the clamp and the thermometer instead of the water. The soot on the flask shows that some ethanol burned to carbon and carbon monoxide, which releases less energy than burning to `CO2`. A draught shield, a lid, a copper can and a supply of oxygen all bring the value closer to −1367 kJ mol⁻¹.', '很多熱加熱了空氣、錐形瓶、鐵夾和溫度計，而不是水。錐形瓶上的煤煙顯示有些乙醇只燃燒成碳和一氧化碳，釋出的能量比燃燒成 `CO2` 少。加裝擋風板、加蓋、改用銅罐、供應氧氣，都能讓結果更接近 −1367 kJ mol⁻¹。'),
    },
  ],
  wrong: [
    { if: 'add:ethanol>burner', say: tr('The burner is already filled. Never add ethanol near a flame or to a warm burner.', '酒精燈已經裝好乙醇了。絕對不可在火焰附近添加乙醇，也不可把乙醇加進還溫熱的酒精燈。') },
    { if: 'add:water>burner', say: tr('Water goes in the flask. The burner holds the ethanol.', '水要加到錐形瓶裡。酒精燈裝的是乙醇。') },
    { if: 'use:lighter>can', say: tr('Light the wick of the spirit burner, not the flask.', '要點燃的是酒精燈的燈芯，不是錐形瓶。') },
    { if: 'drag:burner>can', say: tr('The burner stands on the mat under the flask, or on the balance when you weigh it.', '酒精燈要放在錐形瓶下方的隔熱墊上，秤量時則放在天平上。') },
  ],
  summary: [
    tr('Heat gained by the water: `q = mcΔT` = 100 × 4.18 × {{dT:1}} = {{q:2}} kJ.', '水吸收的熱量：`q = mcΔT` = 100 × 4.18 × {{dT:1}} = {{q:2}} kJ。'),
    tr('Moles of fuel = loss in mass of the burner ÷ molar mass. ΔHc = −q ÷ moles.', '燃料的莫耳數 = 酒精燈減少的質量 ÷ 莫耳質量。ΔHc = −q ÷ 莫耳數。'),
    tr('The result (about −750 kJ mol⁻¹) is far less exothermic than −1367 kJ mol⁻¹ because of heat loss and incomplete combustion.', '由於熱的散失和不完全燃燒，實驗結果（約 −750 kJ mol⁻¹）的放熱量遠小於 −1367 kJ mol⁻¹。'),
    tr('Weigh the burner capped, keep the flame close to the flask, stir, and shield the apparatus from draughts.', '秤量酒精燈時要蓋著燈罩；火焰要靠近錐形瓶，並且要攪拌，還要替裝置擋風。'),
  ],
  // The flame gives the water the same energy however much water there is: more water than the 100 g the
  // calculation assumes means a smaller temperature rise, and a result that is even further from the data book.
  model: (m) => {
    const T2 = r1(T1 + (25 * 100) / m.water);
    const dT = r1(T2 - T1);
    const q = (100 * C_WATER * dT) / 1000;
    const dHc = -q / ((M_BEFORE - M_AFTER) / M_ETHANOL);
    return { T2, dT, Ta: r1(T1 + dT * 0.12), Tb: r1(T1 + dT * 0.944), Tc: r1(T1 + dT * 0.984), q, qJ: Math.round(q * 1000).toLocaleString('en-US').replace(',', ' '), dHc, pct: (dHc / -1367) * 100 };
  },
  result: {
    label: tr('Enthalpy of combustion of ethanol', '乙醇的燃燒熱'),
    unit: 'kJ mol^-1',
    digits: 0,
    yours: (d) => (-(100 * C_WATER * (d['Maximum temperature'] - d['Initial temperature'])) / 1000) / ((d['Mass of burner before'] - d['Mass of burner after']) / M_ETHANOL),
    ref: -751,
    causes: (v) => [
      Math.abs(v.water - 100) >= 3 && tr(`The flask really held ${v.water} mL of water, but the calculation used 100 g. The same energy shared by ${v.water > 100 ? 'more' : 'less'} water gives a ${v.water > 100 ? 'smaller' : 'larger'} temperature rise.`, `錐形瓶裡實際上有 ${v.water} mL 的水，但計算時用的是 100 g。同樣的能量由比較${v.water > 100 ? '多' : '少'}的水分攤，溫度上升得比較${v.water > 100 ? '少' : '多'}。`),
    ],
  },
  cover: 7,
});
