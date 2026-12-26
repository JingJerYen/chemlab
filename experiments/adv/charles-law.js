// @ts-check
import { defineExperiment, tr } from '../../src/define.js';

const V0 = 50; // mL of trapped air at 0 °C
/** Volume in mL at t °C, as read from the scale (to 0.1 mL). */
const vol = (t) => Number(((V0 * (t + 273)) / 273).toFixed(1));
/** Piston height: 3 drawing units per mL, so that height is proportional to volume. */
const plunger = (t) => ((V0 * (t + 273)) / 273 * 3 - 34) / 190;

const TEMPS = [0, 20, 40, 60, 80];
const POINTS = TEMPS.map((t) => /** @type {[number, number]} */ ([t, vol(t)]));

/** @returns {import('../../src/types').MicroDef} */
const air = (t) => ({
  caption: tr(`Air at ${t} °C (${t + 273} K). The molecules move ${t > 20 ? tr('faster and hit the piston harder, so it is pushed out until the pressure inside matches the outside again', '運動得比較快，撞擊活塞的力道也比較大，所以活塞被往外推，直到內部壓力再次與外界相等') : t < 20 ? tr('more slowly and hit the piston less hard, so it sinks until the pressure inside matches the outside again', '運動得比較慢，撞擊活塞的力道也比較小，所以活塞下沉，直到內部壓力再次與外界相等') : tr('freely. Their collisions with the piston balance the pressure of the atmosphere outside', '自由運動，它們對活塞的撞擊與外界的大氣壓力互相平衡')}.`, `${t} °C（${t + 273} K）的空氣。分子${t > 20 ? tr('faster and hit the piston harder, so it is pushed out until the pressure inside matches the outside again', '運動得比較快，撞擊活塞的力道也比較大，所以活塞被往外推，直到內部壓力再次與外界相等') : t < 20 ? tr('more slowly and hit the piston less hard, so it sinks until the pressure inside matches the outside again', '運動得比較慢，撞擊活塞的力道也比較小，所以活塞下沉，直到內部壓力再次與外界相等') : tr('freely. Their collisions with the piston balance the pressure of the atmosphere outside', '自由運動，它們對活塞的撞擊與外界的大氣壓力互相平衡')}。`),
  medium: 'gas',
  species: { n: { label: 'N2', color: '#8fc7ff', r: 10 }, o: { label: 'O2', color: '#ff8f8f', r: 10 } },
  init: { n: 12, o: 3 },
  speed: 1.3 * Math.sqrt((t + 273) / 293) ** 3, // exaggerated a little so the change is visible
});

/** Change the temperature, then read the volume. */
function reading(t, note) {
  return [
    {
      title: tr(`${t < 20 ? tr('Cool', '冷卻') : tr('Heat', '加熱')} the gas to ${t} °C`, `將氣體${t < 20 ? tr('Cool', '冷卻') : tr('Heat', '加熱')}到 ${t} °C`),
      detail: t < 20
        ? tr('Turn the temperature knob. In the lab this is a bath of melting ice. Wait until the piston has stopped moving.', '轉動溫度旋鈕。在實驗室裡，這相當於使用正在熔化的冰浴。等到活塞不再移動。')
        : tr('Turn the temperature knob, then wait until the piston has stopped moving. The piston is free to slide, so the pressure of the gas stays equal to the pressure outside.', '轉動溫度旋鈕，然後等到活塞不再移動。活塞可以自由滑動，所以氣體的壓力始終與外界壓力相等。'),
      action: /** @type {const} */ ({ type: 'set', control: 'temp', value: t, tolerance: 0 }),
      settle: 1,
      observe: t < 20 ? tr(`The piston sinks as the gas contracts. The thermometer reads ${t} °C.`, `氣體收縮，活塞下沉。溫度計的讀數是 ${t} °C。`) : tr(`The piston rises as the gas expands. The thermometer reads ${t} °C.`, `氣體膨脹，活塞上升。溫度計的讀數是 ${t} °C。`),
      micro: air(t),
    },
    {
      title: tr(`Record the volume at ${t} °C`, `記錄 ${t} °C 時的體積`),
      detail: tr('Click the volume display.', '點一下顯示體積的儀表。'),
      action: /** @type {const} */ ({ type: 'measure', item: 'vol' }),
      record: [{ label: tr(`V at ${t} °C`, `${t} °C 時的 V`), value: vol(t), unit: 'mL' }],
      observe: tr(`At ${t} °C the volume is ${vol(t).toFixed(1)} mL.${note ? ` ${note}` : ''}`, `${t} °C 時的體積是 ${vol(t).toFixed(1)} mL。${note || ''}`),
    },
  ];
}

export default defineExperiment({
  id: 'charles-law',
  title: tr("Charles's law", '查理定律'),
  subtitle: tr('Warm and cool a trapped sample of air at constant pressure and find where its volume would reach zero.', '在定壓下加熱和冷卻一份密閉的空氣，找出體積會在什麼溫度變成零。'),
  level: 'adv',
  field: 'physical',
  topics: ['gases'],
  minutes: 35,
  difficulty: 2,
  symbol: 'VT',
  objective: tr('Measure the volume of a fixed mass of air at several temperatures and constant pressure, extrapolate the graph to zero volume to estimate absolute zero, and test whether V/T is constant when T is in kelvin.', '在定壓下測量一定質量的空氣在不同溫度時的體積，把圖線外推到體積為零來估計絕對零度，並檢驗 T 以克耳文為單位時 V/T 是否為定值。'),
  theory: [
    tr('Heating a gas makes its molecules move faster. If the container can expand, as under a freely sliding piston, the gas pushes the piston out until the pressure inside again equals the pressure outside. Pressure stays constant; volume increases.', '加熱氣體會使分子運動得更快。如果容器可以膨脹，例如氣體裝在可自由滑動的活塞下方，氣體就會把活塞往外推，直到內部壓力再次等於外界壓力。壓力維持不變，體積增加。'),
    tr("**Charles's law**: for a fixed amount of gas at constant pressure, the volume is directly proportional to the temperature measured in **kelvin**, `V/T = constant`.", '**查理定律**：定量的氣體在定壓下，體積與以**克耳文**為單位的溫度成正比，`V/T = constant`（V/T 為定值）。'),
    tr('Plotted against the Celsius temperature, V is a straight line that does not pass through the origin. Extended backwards it reaches V = 0 at about −273 °C. This is **absolute zero**, the zero of the kelvin scale: T / K = t / °C + 273.', '以 V 對攝氏溫度作圖，會得到一條不通過原點的直線。把直線往回延伸，會在約 −273 °C 時到達 V = 0。這就是**絕對零度**，也是克耳文溫標的零點：T / K = t / °C + 273。'),
  ],
  safety: [
    tr('The heater and hot water reach 100 °C: do not touch the cylinder while it is hot, and beware of scalds.', '加熱器和熱水的溫度可達 100 °C：氣缸還熱的時候不可觸摸，並小心燙傷。'),
    tr('Never heat a gas in a sealed, rigid container. Check that the piston moves freely before you start.', '絕對不可在密封的硬質容器中加熱氣體。開始前要確認活塞能自由移動。'),
    tr('Wear eye protection whenever glass apparatus is heated.', '只要加熱玻璃器材，就必須戴護目鏡。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [],
  scene: [
    { id: 'piston', kind: 'piston', x: 360, label: tr('Trapped air', '密閉的空氣'), props: { n: 24 }, state: { plunger: plunger(20), temp: 20 } },
    { id: 'thermo', kind: 'meter', x: 550, label: tr('Thermometer', '溫度計'), props: { title: tr('Temperature', '溫度') }, state: { reading: '20', unit: '°C' } },
    { id: 'vol', kind: 'meter', x: 700, label: tr('Volume scale', '體積刻度'), props: { title: tr('Volume', '體積') }, state: { reading: vol(20).toFixed(1), unit: 'mL' } },
  ],
  controls: [
    {
      id: 'temp', label: tr('Temperature', '溫度'), min: 0, max: 100, step: 5, value: 20, unit: '°C', on: 'piston', with: ['thermo', 'vol'],
      apply: (t, api) => {
        api.set('piston', { plunger: plunger(t), temp: t, on: t > 25 ? (t - 25) / 75 : 0 }, 0.7);
        api.set('thermo', { reading: t.toFixed(0) });
        api.set('vol', { reading: vol(t).toFixed(1) });
      },
    },
  ],
  micro: air(20),
  steps: [
    {
      title: tr('Record the volume at room temperature, 20 °C', '記錄室溫 20 °C 時的體積'),
      detail: tr('Click the volume display. Read volumes only when the piston is at rest.', '點一下顯示體積的儀表。活塞靜止時才能讀取體積。'),
      action: { type: 'measure', item: 'vol' },
      record: [{ label: tr('V at 20 °C', '20 °C 時的 V'), value: vol(20), unit: 'mL' }],
      observe: tr(`At 20 °C the trapped air occupies ${vol(20).toFixed(1)} mL.`, `20 °C 時，密閉空氣的體積是 ${vol(20).toFixed(1)} mL。`),
    },
    {
      title: tr('Predict the effect of heating', '預測加熱的影響'),
      action: {
        type: 'choose',
        prompt: tr('The piston can slide freely. What will happen when the gas is heated from 20 °C to 40 °C?', '活塞可以自由滑動。把氣體從 20 °C 加熱到 40 °C 時會發生什麼變化？'),
        options: [
          tr('The pressure doubles and the volume stays the same', '壓力變成兩倍，體積不變'),
          tr('The volume doubles, because the temperature has doubled', '體積變成兩倍，因為溫度變成兩倍'),
          tr('Nothing: a gas only expands when more gas is added', '沒有變化：只有加入更多氣體時，氣體才會膨脹'),
          tr('The volume rises by a few per cent, and the pressure stays the same', '體積增加百分之幾，壓力不變'),
        ],
        answer: 3,
        feedback: [
          tr('The pressure could only rise if the piston were fixed. Here it moves until the pressures balance again.', '只有活塞固定不動時，壓力才會升高。這裡活塞會移動，直到內外壓力再次平衡。'),
          tr('40 is twice 20 only on the Celsius scale, whose zero is arbitrary. Think about how far 20 °C is above the lowest possible temperature.', '只有在攝氏溫標上 40 才是 20 的兩倍，而攝氏溫標的零點是人為訂定的。想一想 20 °C 比可能的最低溫度高出多少。'),
          tr('Faster molecules push the piston outwards even though their number is unchanged.', '即使分子的數目不變，運動較快的分子也會把活塞往外推。'),
          null,
        ],
      },
      explain: tr('From 293 K to 313 K is an increase of about 7 %, so the volume should grow by about 7 %. The readings will show whether that is right.', '從 293 K 到 313 K 大約增加了 7 %，所以體積應該也增加約 7 %。接下來的讀數會告訴你這是否正確。'),
    },
    ...reading(40, tr('An increase of 3.6 mL, about 7 %.', '增加了 3.6 mL，約 7 %。')),
    ...reading(60),
    ...reading(80),
    ...reading(0, tr('Each 20 °C step has changed the volume by the same amount, about 3.7 mL.', '每改變 20 °C，體積的變化量都相同，約 3.7 mL。')),
    {
      title: tr('Extrapolate to zero volume', '外推到體積為零'),
      detail: tr('Open the **Graph** tab after you answer: V is plotted against temperature in °C and the best-fit line is extended back to the temperature axis.', '作答後打開**圖表**分頁：圖中以 V 對攝氏溫度（°C）作圖，並把最適直線往回延伸到溫度軸。'),
      hints: [tr('Gradient = change in V ÷ change in temperature. Starting from V at 0 °C, how many degrees must the line fall to reach V = 0?', '斜率 = V 的變化量 ÷ 溫度的變化量。從 0 °C 時的 V 開始，直線要下降多少度才會到達 V = 0？')],
      action: {
        type: 'input',
        prompt: tr('Use your readings at 0 °C and 80 °C to find the gradient of the line. At what temperature, in °C, would the volume reach zero?', '利用 0 °C 和 80 °C 的讀數求出直線的斜率。體積會在幾 °C 時變成零？'),
        answer: (d) => -d['V at 0 °C'] / ((d['V at 80 °C'] - d['V at 0 °C']) / 80),
        tolerance: 0.02,
        unit: '°C',
        solution: tr(`Gradient = (${vol(80).toFixed(1)} − ${vol(0).toFixed(1)}) mL ÷ 80 °C = ${((vol(80) - vol(0)) / 80).toFixed(3)} mL °C⁻¹. The line is V = ${vol(0).toFixed(1)} + ${((vol(80) - vol(0)) / 80).toFixed(3)} t, so V = 0 when t = −${vol(0).toFixed(1)} ÷ ${((vol(80) - vol(0)) / 80).toFixed(3)} = −${Math.round(vol(0) / ((vol(80) - vol(0)) / 80))} °C. The accepted value of absolute zero is −273.15 °C.`, `斜率 = (${vol(80).toFixed(1)} − ${vol(0).toFixed(1)}) mL ÷ 80 °C = ${((vol(80) - vol(0)) / 80).toFixed(3)} mL °C⁻¹。直線方程式為 V = ${vol(0).toFixed(1)} + ${((vol(80) - vol(0)) / 80).toFixed(3)} t，所以 V = 0 時，t = −${vol(0).toFixed(1)} ÷ ${((vol(80) - vol(0)) / 80).toFixed(3)} = −${Math.round(vol(0) / ((vol(80) - vol(0)) / 80))} °C。絕對零度的公認值是 −273.15 °C。`),
      },
      graph: {
        title: tr('Volume against temperature', '體積對溫度的關係圖'),
        xLabel: tr('temperature / °C', '溫度 / °C'),
        yLabel: 'V / mL',
        xRange: [-300, 100],
        yRange: [0, 80],
        series: [{ points: POINTS, mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Test V/T with the temperature in kelvin', '用克耳文溫度檢驗 V/T'),
      detail: 'T / K = t / °C + 273.',
      action: {
        type: 'input',
        prompt: tr('Calculate V/T for your reading at 20 °C, with T in kelvin. Give the answer in mL K⁻¹.', '用 20 °C 的讀數計算 V/T，T 以克耳文為單位。答案以 mL K⁻¹ 表示。'),
        answer: (d) => d['V at 20 °C'] / 293,
        tolerance: 0.02,
        unit: 'mL K^-1',
        solution: tr(`T = 20 + 273 = 293 K. V/T = ${vol(20).toFixed(1)} mL ÷ 293 K = ${(vol(20) / 293).toFixed(3)} mL K⁻¹. The other readings give ${TEMPS.filter((t) => t !== 20).map((t) => (vol(t) / (t + 273)).toFixed(3)).join(', ')} mL K⁻¹.`, `T = 20 + 273 = 293 K。V/T = ${vol(20).toFixed(1)} mL ÷ 293 K = ${(vol(20) / 293).toFixed(3)} mL K⁻¹。其他讀數算出的結果是 ${TEMPS.filter((t) => t !== 20).map((t) => (vol(t) / (t + 273)).toFixed(3)).join(', ')} mL K⁻¹。`),
      },
    },
    {
      title: tr('Interpret the constant ratio', '解讀比值為定值的意義'),
      action: {
        type: 'choose',
        prompt: tr('V/T comes to 0.183 mL K⁻¹ at every temperature, but V/t with t in °C does not (it is 2.7 at 20 °C and 0.81 at 80 °C). What does this show?', '每個溫度下的 V/T 都是 0.183 mL K⁻¹，但以 °C 表示 t 時，V/t 並不是定值（20 °C 時是 2.7，80 °C 時是 0.81）。這說明了什麼？'),
        options: [
          tr('Volume is directly proportional to the kelvin temperature, at constant pressure', '在定壓下，體積與克耳文溫度成正比'),
          tr('Volume is directly proportional to the Celsius temperature', '體積與攝氏溫度成正比'),
          tr('Volume is inversely proportional to temperature', '體積與溫度成反比'),
          tr('The amount of gas in the cylinder changed during the experiment', '實驗過程中，氣缸內氣體的量改變了'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('A proportional quantity gives a constant ratio. V/t in °C is not constant, and at 0 °C the gas clearly still has a volume.', '成正比的兩個量，比值會是定值。以 °C 計算的 V/t 並不是定值，而且 0 °C 時氣體顯然仍有體積。'),
          tr('The volume went up as the temperature went up.', '溫度升高時，體積是增加的。'),
          tr('The gas was sealed in by the piston throughout, so the amount was fixed.', '氣體自始至終都被活塞封住，所以量是固定的。'),
        ],
      },
      explain: tr("This is Charles's law: `V/T = constant` for a fixed amount of gas at constant pressure, with T in kelvin. Proportionality needs a scale whose zero is a true zero.", '這就是查理定律：定量的氣體在定壓下，`V/T = constant`（V/T 為定值），其中 T 以克耳文為單位。要成正比，溫標的零點必須是真正的零。'),
    },
    {
      title: tr('Predict the volume at 100 °C', '預測 100 °C 時的體積'),
      hints: [tr('V₁/T₁ = V₂/T₂, with both temperatures in kelvin.', 'V₁/T₁ = V₂/T₂，兩個溫度都要以克耳文為單位。')],
      action: {
        type: 'input',
        prompt: tr('Use your reading at 20 °C (293 K) to predict the volume of the gas at 100 °C (373 K).', '利用 20 °C（293 K）的讀數，預測氣體在 100 °C（373 K）時的體積。'),
        answer: (d) => (d['V at 20 °C'] * 373) / 293,
        tolerance: 0.015,
        unit: 'mL',
        solution: `V₂ = V₁ × T₂ ÷ T₁ = ${vol(20).toFixed(1)} mL × 373 K ÷ 293 K = ${((vol(20) * 373) / 293).toFixed(1)} mL.`,
      },
    },
    ...reading(100, tr('The prediction from V/T = constant was 68.4 mL: agreement to within the precision of the scale.', '由 V/T = 定值預測的體積是 68.4 mL：在刻度的精密度範圍內，兩者相符。')),
    {
      title: tr('Explain the expansion', '解釋氣體的膨脹'),
      action: {
        type: 'choose',
        prompt: tr('In terms of molecules, why does the gas expand when it is heated at constant pressure?', '從分子的觀點來看，為什麼氣體在定壓下加熱會膨脹？'),
        options: [
          tr('The molecules themselves get bigger', '分子本身變大了'),
          tr('More molecules are formed at higher temperature', '溫度較高時會產生更多分子'),
          tr('The molecules move faster and strike the piston harder and more often, pushing it out until the pressure matches the outside again', '分子運動得更快，撞擊活塞的力道更大、次數更多，把活塞往外推，直到壓力再次與外界相等'),
          tr('The molecules repel each other more strongly when hot', '溫度高時，分子間的排斥力變強'),
        ],
        answer: 2,
        feedback: [
          tr('The size of a molecule does not change. Only the space between molecules does.', '分子的大小不會改變，改變的只是分子之間的距離。'),
          tr('The piston seals in a fixed number of molecules.', '活塞封住的分子數目是固定的。'),
          null,
          tr('In an ideal gas the forces between molecules are negligible at any temperature.', '在理想氣體中，不論溫度高低，分子間的作用力都可以忽略。'),
        ],
      },
      explain: tr('Average kinetic energy is proportional to the kelvin temperature. In the larger volume the faster molecules hit the piston less often, which brings the pressure back to its original value.', '分子的平均動能與克耳文溫度成正比。體積變大後，運動較快的分子撞擊活塞的次數減少，使壓力回到原來的數值。'),
    },
  ],
  wrong: [
    { if: 'tap:vol', say: tr('Change the temperature with the knob first, then let the piston settle before you take the next reading.', '先用旋鈕改變溫度，等活塞靜止後再讀取下一個讀數。') },
  ],
  summary: [
    tr('At constant pressure a fixed amount of gas expands by the same volume for every degree of warming.', '在定壓下，定量的氣體每升高 1 度，膨脹的體積都相同。'),
    tr('V against temperature in °C is a straight line that reaches V = 0 at about −273 °C: absolute zero.', '以 V 對攝氏溫度（°C）作圖是一條直線，在約 −273 °C 時到達 V = 0：這就是絕對零度。'),
    tr("Charles's law: `V/T = constant` when T is in kelvin (T / K = t / °C + 273).", '查理定律：T 以克耳文為單位時，`V/T = constant`（V/T 為定值；T / K = t / °C + 273）。'),
    tr('Always convert to kelvin before using `V1/T1 = V2/T2`: doubling the Celsius temperature does not double the volume.', '使用 `V1/T1 = V2/T2` 之前，一定要先換算成克耳文：攝氏溫度變成兩倍，體積並不會變成兩倍。'),
  ],
  cover: 8,
});
