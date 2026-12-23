// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const MIXTURE = 'rgba(196,224,240,0.3)';
const DISTILLATE = 'rgba(206,230,244,0.3)';
const BLUE_FLAME = '#6f9bff';

const ML_PER_SECOND = 1 / 30; // a steady 2 mL of distillate per minute
const FRACTION_1 = 20; // mL collected before the receiver is changed
const TOTAL = 32; // mL collected when the heating is stopped

/** Still-head temperature (°C) after `v` mL of distillate has been collected. */
const headTemp = (v) => 78.2 + 21.6 / (1 + Math.exp(-(v - 22) / 0.9));

/** @returns {[number, number][]} */
const curve = () => {
  /** @type {[number, number][]} */
  const pts = [];
  for (let v = 0; v <= TOTAL; v += 0.5) pts.push([v, Number(headTemp(v).toFixed(1))]);
  return pts;
};

/**
 * Particle view of the liquid in the flask: molecules escape into the vapour at different rates.
 * @param {string} caption @param {number} e @param {number} w @param {number} eRate @param {number} wRate
 * @returns {import('../../src/types').MicroDef}
 */
const view = (caption, e, w, eRate, wRate) => ({
  caption,
  medium: 'none',
  speed: 1.4,
  species: {
    e: { label: 'EtOH', color: '#8fd0a8', r: 13 },
    w: { label: 'H2O', color: '#7fb6ea', r: 10 },
    ev: { label: 'EtOH', color: '#d6f2e0', r: 13 },
    wv: { label: 'H2O', color: '#d4e8fa', r: 10 },
  },
  init: { e, w },
  rules: [
    { a: 'e', out: ['ev'], rate: eRate },
    { a: 'w', out: ['wv'], rate: wRate },
  ],
  rise: ['ev', 'wv'],
});

export default defineExperiment({
  id: 'fractional-distillation',
  title: tr('Fractional distillation', '分餾'),
  subtitle: tr('Separate ethanol from water with a fractionating column and follow the still-head temperature.', '用分餾管分離乙醇和水，並追蹤蒸餾頭的溫度變化。'),
  level: 'adv',
  field: 'organic',
  topics: ['separation'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Fd',
  objective: tr('Separate a mixture of ethanol and water by fractional distillation, use the still-head temperature to decide when to change the receiver, and test the fractions to show which is rich in ethanol.', '用分餾法分離乙醇和水的混合液，根據蒸餾頭溫度判斷何時更換接收瓶，並檢驗各餾分，找出哪一個富含乙醇。'),
  theory: [
    tr('Ethanol (boiling point 78 °C) and water (100 °C) mix completely, so they cannot be separated by filtering or with a separating funnel. Their boiling points are different, so they can be separated by **distillation**: the vapour above the boiling mixture is always richer in the more volatile ethanol than the liquid is.', '乙醇（沸點 78 °C）和水（100 °C）可以完全互溶，所以無法用過濾或分液漏斗分離。但兩者的沸點不同，可以用**蒸餾**分離：混合液沸騰時，上方蒸氣中較易揮發的乙醇所占的比例，一定比液體中的高。'),
    tr('With boiling points only 22 °C apart, one simple distillation gives a poor separation. A **fractionating column**, packed with glass beads, sits between the flask and the still head. Rising vapour condenses on the cooler beads and is boiled again by the hotter vapour following it. Each of these cycles enriches the vapour in ethanol, so the column does the work of many distillations in a row.', '兩者的沸點只相差 22 °C，只做一次簡單蒸餾的分離效果很差。因此在燒瓶和蒸餾頭之間裝上一支填有玻璃珠的**分餾管**。上升的蒸氣在溫度較低的玻璃珠上凝結，又被後面較熱的蒸氣加熱而再度汽化。每經過一次這樣的循環，蒸氣中乙醇的比例就提高一些，所以一支分餾管相當於連續做了許多次蒸餾。'),
    tr('The thermometer bulb sits level with the side arm, where it reads the boiling point of the vapour about to enter the condenser. While nearly pure ethanol is coming over it stays close to 78 °C. When the ethanol is almost used up it climbs towards 100 °C: the signal to change the receiver. Ethanol and water form an azeotrope, so the best possible distillate is about 96 % ethanol.', '溫度計的球部要與支管口齊高，這樣量到的才是即將進入冷凝管的蒸氣的沸點。餾出的幾乎是純乙醇時，溫度會維持在 78 °C 附近。乙醇快要蒸完時，溫度會朝 100 °C 上升：這就是該更換接收瓶的訊號。乙醇和水會形成共沸物，所以餾出液中乙醇的含量最高只能到約 96 %。'),
  ],
  equations: ['C2H5OH(l) <=> C2H5OH(g)', 'C2H5OH + 3O2 -> 2CO2 + 3H2O'],
  safety: [
    tr('Ethanol and its vapour are highly flammable. Heat with an electric mantle only, and keep all flames away while the apparatus is running.', '乙醇及其蒸氣極易燃。只能用電加熱包加熱；裝置運作期間，附近不可有任何火焰。'),
    tr('Clamp the flask and column securely. Never heat a sealed apparatus: the receiver adapter must be open to the air.', '燒瓶和分餾管都要用鐵夾牢牢固定。絕對不可加熱密閉的裝置：接引管必須與大氣相通。'),
    tr('Add anti-bumping granules before heating, and never distil to dryness.', '加熱前先加入沸石，而且絕對不可蒸乾。'),
    tr('Test the fractions only after the mantle is off, using 1 mL on a watch glass on a heatproof mat well away from the receiver. Tie back long hair.', '加熱包關掉之後才能檢驗餾分：取 1 mL 放在錶玻璃上，錶玻璃置於隔熱墊上，並且要遠離接收瓶。長髮要紮起來。'),
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'mixture', name: tr('Ethanol and water mixture', '乙醇與水的混合液'), formula: 'C2H5OH / H2O', conc: tr('unknown', '濃度未知'), color: MIXTURE, form: 'liquid', hazards: ['flammable'] },
    { id: 'granules', name: tr('Anti-bumping granules', '沸石'), color: '#e6e1d6', form: 'solid' },
  ],
  tools: [{ id: 'teat', name: tr('Teat pipette', '滴管'), icon: 'dropper' }, 'splint-lit', 'splint-glow'],
  scene: [
    { id: 'f1', kind: 'flask', x: 44, scale: 0.68, label: tr('Fraction 1', '餾分 1'), state: { visible: 0, level: 0.5, color: DISTILLATE } },
    { id: 'wgA', kind: 'watchGlass', x: 140, scale: 0.85, label: tr('Watch glass A', '錶玻璃 A') },
    { id: 'wgB', kind: 'watchGlass', x: 250, scale: 0.85, label: tr('Watch glass B', '錶玻璃 B') },
    { id: 'stand', kind: 'stand', x: 329, scale: 0.85, props: { side: 'right', clampY: 205 } },
    { id: 'still', kind: 'distillation', x: 550, label: tr('Fractional distillation', '分餾裝置'), props: { column: true }, state: { level: 0, temp: 21 } },
  ],
  micro: view(tr('In the cold mixture, ethanol and water molecules are evenly mixed. Few have enough energy to escape.', '在冷的混合液中，乙醇分子和水分子均勻混合。只有極少數分子有足夠的能量逸出。'), 12, 18, 0.004, 0.001),
  steps: [
    {
      title: tr('Pour 50.0 mL of the ethanol and water mixture into the flask', '將 50.0 mL 乙醇與水的混合液倒入燒瓶'),
      detail: tr('The flask should be no more than about half full, to leave room for boiling.', '燒瓶內的液體不可超過約半滿，要留下沸騰的空間。'),
      action: { type: 'add', reagent: 'mixture', to: 'still', amount: '50.0 mL' },
      effects: [{ on: 'still', set: { level: 0.6, color: MIXTURE }, over: 1.2 }],
      observe: tr('A colourless liquid. It looks like a single substance.', '無色液體，看起來像是單一物質。'),
      record: [{ label: tr('Volume of mixture', '混合液的體積'), value: 50, unit: 'mL' }],
    },
    {
      title: tr('Add a few anti-bumping granules', '加入幾粒沸石'),
      detail: tr('They give vapour bubbles a place to form, so the mixture boils smoothly instead of superheating and then erupting up the column.', '沸石讓蒸氣泡有地方生成，混合液才能平穩地沸騰，不會先過熱、再突然暴沸而衝上分餾管。'),
      action: { type: 'add', reagent: 'granules', to: 'still', amount: tr('3 or 4', '3 或 4 粒') },
      effects: [{ on: 'still', set: { solid: 0.14, solidKind: 'granules', solidColor: '#e6e1d6' }, over: 0.6 }],
      observe: tr('The granules sink to the bottom of the flask.', '沸石沉到燒瓶底部。'),
    },
    {
      title: tr('Predict what distils first', '預測什麼會先餾出'),
      action: {
        type: 'choose',
        prompt: tr('Ethanol boils at 78 °C and water at 100 °C. When the mixture is heated under a fractionating column, what comes over first, and at what still-head temperature?', '乙醇的沸點是 78 °C，水是 100 °C。在裝有分餾管的裝置中加熱混合液時，什麼會先餾出？這時蒸餾頭的溫度是多少？'),
        options: [
          tr('Water, at 100 °C, because there is more of it', '水，溫度為 100 °C，因為水的量比較多'),
          tr('An ethanol-rich liquid, at about 78 °C', '富含乙醇的液體，溫度約 78 °C'),
          tr('Both together, at a steady 89 °C', '兩者一起餾出，溫度穩定在 89 °C'),
          tr('Nothing until 100 °C, then both at once', '100 °C 以前什麼都沒有，之後兩者同時餾出'),
        ],
        answer: 1,
        feedback: [
          tr('The amount does not decide it. The more volatile liquid, with the lower boiling point, reaches the top of the column first.', '這不是由量的多寡決定的。沸點較低、較易揮發的液體會先到達分餾管的頂端。'),
          null,
          tr('That would be the result if the column did no separating at all.', '如果分餾管完全沒有分離效果，才會是這種結果。'),
          tr('The mixture starts to boil well below 100 °C.', '混合液在遠低於 100 °C 時就開始沸騰了。'),
        ],
      },
      explain: tr('Ethanol has weaker intermolecular forces than water, so its molecules escape into the vapour more easily.', '乙醇的分子間作用力比水弱，所以乙醇分子比較容易逸出、進入蒸氣中。'),
    },
    {
      title: tr('Turn on the condenser water and the heating mantle', '打開冷凝水和加熱包'),
      detail: tr('Click the apparatus. Water goes into the condenser jacket at the **bottom** and out at the top. Heat gently, so that the column has time to work and distillate falls at about one drop per second.', '點一下裝置。冷凝水要從冷凝管外套管的**下方**進入、上方流出。加熱要溫和，讓分餾管有足夠的時間發揮作用，餾出液以大約每秒一滴的速率滴下。'),
      action: { type: 'tap', item: 'still' },
      effects: [
        { on: 'still', set: { on: 0.7 }, over: 0.4 },
        { on: 'still', set: { boil: 0.55 }, over: 1.2, delay: 0.5 },
        { on: 'still', set: { temp: 78.2 }, over: 2, delay: 0.8 },
        { on: 'still', set: { flow: 0.5, receiverColor: DISTILLATE }, over: 0.5, delay: 2.8 },
      ],
      observe: tr('The reading climbs to 78 °C, then drops begin to fall.', '溫度讀數升到 78 °C，接著開始有液滴滴下。'),
      micro: view(tr('In the boiling mixture, ethanol molecules escape into the vapour far more often than water molecules, so the vapour is richer in ethanol than the liquid.', '在沸騰的混合液中，乙醇分子逸出成為蒸氣的機會遠高於水分子，所以蒸氣中乙醇的比例比液體中高。'), 12, 18, 0.35, 0.03),
    },
    {
      title: tr('Log the still-head temperature while the first fraction collects', '收集第一個餾分時，記錄蒸餾頭的溫度'),
      detail: tr('A temperature probe in the still head is connected to a data logger. Open the **Graph** tab to watch the trace.', '蒸餾頭上的溫度探針連接到數據記錄器。打開**圖表**分頁可以觀察溫度曲線。'),
      action: {
        type: 'timing',
        auto: true,
        prompt: tr('The logger records the still-head temperature while distillate collects at 2 mL per minute.', '餾出液以每分鐘 2 mL 的速率收集，數據記錄器同時記錄蒸餾頭的溫度。'),
        seconds: FRACTION_1 / ML_PER_SECOND,
        realSeconds: 9,
        recordAs: tr('Time to collect fraction 1', '收集餾分 1 的時間'),
        during: [
          { on: 'still', set: { receiverLevel: 0.5, level: 0.42 }, over: 1, ease: 'linear' },
          { on: 'still', set: { temp: Number(headTemp(FRACTION_1).toFixed(1)) }, over: 1, delay: 7.4, ease: 'in' },
        ],
        trace: {
          title: tr('Still-head temperature, fraction 1', '蒸餾頭溫度（餾分 1）'),
          xLabel: tr('Time / s (1 mL collects every 30 s)', '時間 / s（每 30 s 收集 1 mL）'),
          yLabel: tr('Temperature / °C', '溫度 / °C'),
          yRange: [70, 105],
          fn: (t) => headTemp(t * ML_PER_SECOND),
        },
      },
      observe: tr('Steady at 78 °C for 20 mL, then the reading starts to rise.', '收集前 20 mL 時溫度穩定在 78 °C，之後讀數開始上升。'),
      explain: tr('A constant boiling point means one substance is distilling: here nearly pure ethanol.', '沸點固定不變，表示餾出的是單一物質：這裡是幾乎純的乙醇。'),
      record: [
        { label: tr('Volume of fraction 1', '餾分 1 的體積'), value: FRACTION_1, unit: 'mL' },
        { label: tr('Boiling range, fraction 1', '餾分 1 的沸點範圍'), value: tr('78 to 80 °C', '78～80 °C') },
      ],
    },
    {
      title: tr('Decide what to do next', '決定下一步該怎麼做'),
      action: {
        type: 'choose',
        prompt: tr('After 20 mL the still-head temperature has started to climb above 80 °C. What should you do?', '收集 20 mL 之後，蒸餾頭的溫度開始升到 80 °C 以上。你應該怎麼做？'),
        options: [
          tr('Turn the mantle up to finish more quickly', '把加熱包開大，早點蒸完'),
          tr('Nothing: carry on collecting in the same flask', '什麼都不用做：繼續用同一個接收瓶收集'),
          tr('Change the receiver, because the distillate now contains more and more water', '更換接收瓶，因為餾出液中的水越來越多'),
          tr('Add more anti-bumping granules to the hot flask', '在熱的燒瓶中再加一些沸石'),
        ],
        answer: 2,
        feedback: [
          tr('Fast heating floods the column and pushes mixed vapour straight through: the separation gets worse.', '加熱太快會使分餾管積液，並把未分離的混合蒸氣直接推過去：分離效果反而變差。'),
          tr('Then the water that is about to come over would dilute the ethanol you have just separated.', '這樣一來，接下來餾出的水會把你剛分離出來的乙醇稀釋。'),
          null,
          tr('Never add granules to a hot liquid: it can boil over violently.', '絕對不可在熱的液體中加入沸石：液體可能會劇烈暴沸而噴出。'),
        ],
      },
      explain: tr('Each fraction is the liquid collected over one temperature range. A new range means a new receiver.', '每個餾分是在某一段溫度範圍內收集到的液體。溫度範圍改變，就要換一個新的接收瓶。'),
    },
    {
      title: tr('Change the receiver', '更換接收瓶'),
      detail: tr('Click the apparatus. The full flask is swapped for a clean one without stopping the distillation.', '點一下裝置。不必停止蒸餾，直接把裝了餾出液的接收瓶換成乾淨的。'),
      action: { type: 'tap', item: 'still' },
      effects: [
        { on: 'still', set: { receiverLevel: 0 }, over: 0.4 },
        { on: 'f1', set: { visible: 1 }, over: 0.6, delay: 0.2 },
      ],
      observe: tr('Fraction 1, 20 mL of colourless liquid, is set aside. A clean receiver is in place.', '餾分 1（20 mL 無色液體）放在一旁，並換上乾淨的接收瓶。'),
    },
    {
      title: tr('Collect a second fraction, then switch off', '收集第二個餾分，然後關閉加熱'),
      detail: tr('Stop while there is still liquid in the flask. The logger keeps running; the complete trace is replotted against the volume collected.', '燒瓶中還有液體時就要停止。數據記錄器持續記錄；完整的曲線會改以收集到的體積為橫軸重新繪出。'),
      action: { type: 'wait', label: tr('Distil for 6 more minutes', '再蒸餾 6 分鐘') },
      effects: [
        { on: 'still', set: { temp: 99.8 }, over: 1.4 },
        { on: 'still', set: { receiverLevel: 0.3, level: 0.3, boil: 0.7 }, over: 2.4 },
        { on: 'still', set: { flow: 0, boil: 0, on: 0 }, over: 0.6, delay: 2.6 },
      ],
      observe: tr('The reading rises quickly to 100 °C and stays there while another 12 mL collects.', '讀數迅速升到 100 °C 並維持不變，期間又收集到 12 mL。'),
      explain: tr('The steep rise between the two plateaus is the short changeover from ethanol to water. A good column makes it steep.', '兩段平台之間的陡升，就是從乙醇轉換到水的短暫過渡。分餾管的效果越好，這一段越陡。'),
      safety: tr('Never distil to dryness: an empty flask on a hot mantle can crack.', '絕對不可蒸乾：空燒瓶留在高溫的加熱包上可能會破裂。'),
      graph: {
        title: tr('Still-head temperature against volume collected', '蒸餾頭溫度與收集體積的關係'),
        xLabel: tr('Volume of distillate / mL', '餾出液體積 / mL'),
        yLabel: tr('Temperature / °C', '溫度 / °C'),
        xRange: [0, TOTAL],
        yRange: [70, 105],
        series: [{ name: tr('Logger trace', '記錄器曲線'), points: curve(), mode: 'line' }],
      },
      record: [
        { label: tr('Volume of fraction 2', '餾分 2 的體積'), value: TOTAL - FRACTION_1, unit: 'mL' },
        { label: tr('Boiling range, fraction 2', '餾分 2 的沸點範圍'), value: tr('80 to 100 °C', '80～100 °C') },
      ],
      micro: view(tr('Later: almost all the ethanol has left. The liquid in the flask is now nearly pure water, which boils at 100 °C.', '後段：乙醇幾乎全部離開了。燒瓶中的液體現在幾乎是純水，在 100 °C 沸騰。'), 1, 18, 0.35, 0.25),
    },
    {
      title: tr('Pour about 1 mL of fraction 1 onto watch glass A', '將約 1 mL 餾分 1 倒在錶玻璃 A 上'),
      detail: tr('Carry the fractions to a heatproof mat away from the apparatus before testing them.', '檢驗前，先把餾分拿到遠離裝置的隔熱墊上。'),
      action: { type: 'pour', from: 'f1', to: 'wgA' },
      effects: [
        { on: 'f1', set: { level: 0.46 }, over: 0.6 },
        { on: 'wgA', set: { level: 0.5, color: DISTILLATE }, over: 0.6 },
      ],
      observe: tr('A small pool of colourless liquid with a sharp, spirit-like smell.', '一小灘無色液體，有刺鼻的酒精味。'),
    },
    {
      title: tr('Put about 1 mL of fraction 2 onto watch glass B', '取約 1 mL 餾分 2 放在錶玻璃 B 上'),
      detail: tr('Use the teat pipette to take it from the receiver.', '用滴管從接收瓶中吸取。'),
      action: { type: 'use', tool: 'teat', on: 'wgB' },
      effects: [
        { on: 'still', set: { receiverLevel: 0.27 }, over: 0.5 },
        { on: 'wgB', set: { level: 0.5, color: DISTILLATE }, over: 0.5 },
      ],
      observe: tr('A small pool of colourless liquid with almost no smell.', '一小灘無色液體，幾乎沒有氣味。'),
    },
    {
      title: tr('Hold a lighted splint to fraction 1', '將點燃的木條靠近餾分 1'),
      action: { type: 'use', tool: 'splint-lit', on: 'wgA' },
      effects: [
        { on: 'wgA', set: { fire: 0.8, fireColor: BLUE_FLAME }, over: 0.5 },
        { on: 'wgA', set: { level: 0.3 }, over: 2.4, delay: 0.4 },
      ],
      observe: tr('It catches fire at once and burns with a pale **blue flame**.', '液體立刻著火，燃燒時發出淡淡的**藍色火焰**。'),
      equation: 'C2H5OH + 3O2 -> 2CO2 + 3H2O',
      explain: tr('Fraction 1 is nearly pure ethanol, which is flammable and burns cleanly.', '餾分 1 幾乎是純乙醇；乙醇易燃，而且燃燒完全、不冒黑煙。'),
      record: [{ label: tr('Fraction 1 + lighted splint', '餾分 1 + 點燃的木條'), value: tr('burns, blue flame', '燃燒，藍色火焰') }],
      wrong: [{ if: 'use:splint-glow>*', say: tr('A glowing splint is the test for oxygen. To see whether a liquid is flammable you need a flame.', '餘燼木條是用來檢驗氧氣的。要知道液體是否可燃，需要用火焰。') }],
    },
    {
      title: tr('Hold a lighted splint to fraction 2', '將點燃的木條靠近餾分 2'),
      action: { type: 'use', tool: 'splint-lit', on: 'wgB' },
      effects: [
        { on: 'wgA', set: { fire: 0, level: 0.06 }, over: 1.2 },
        { on: 'wgB', set: { vapor: 0.12 }, over: 0.6 },
        { on: 'wgB', set: { vapor: 0 }, over: 0.8, delay: 1 },
      ],
      observe: tr('It does **not** catch fire. The splint only warms the liquid. On watch glass A the flame dies away as the last of the ethanol burns.', '液體**沒有**著火，木條只是把它稍微加熱。錶玻璃 A 上的乙醇燒完後，火焰也逐漸熄滅。'),
      explain: tr('Fraction 2 is mostly water, with too little ethanol to burn.', '餾分 2 大部分是水，乙醇太少，無法燃燒。'),
      record: [{ label: tr('Fraction 2 + lighted splint', '餾分 2 + 點燃的木條'), value: tr('does not burn', '不燃燒') }],
    },
    {
      title: tr('Explain what the column does', '說明分餾管的作用'),
      action: {
        type: 'choose',
        prompt: tr('Without the fractionating column, the first distillate would contain much more water. Why does the column improve the separation?', '如果沒有分餾管，最先餾出的液體會含有更多的水。為什麼分餾管能提高分離效果？'),
        options: [
          tr('It cools the vapour so that nothing can reach the condenser', '它使蒸氣冷卻，讓任何物質都到不了冷凝管'),
          tr('The glass beads absorb the water chemically', '玻璃珠以化學作用吸收水'),
          tr('It makes the mixture boil at a lower temperature', '它使混合液在較低的溫度沸騰'),
          tr('Vapour condenses and re-boils many times on the beads, and each cycle leaves it richer in ethanol', '蒸氣在玻璃珠上反覆凝結、再汽化許多次，每循環一次，乙醇的比例就更高'),
        ],
        answer: 3,
        feedback: [
          tr('Vapour does reach the condenser: that is how the distillate forms. The column only makes it work its way up.', '蒸氣確實會到達冷凝管，餾出液就是這樣來的。分餾管只是讓蒸氣必須一步一步往上走。'),
          tr('Glass is inert. The separation is physical, not chemical.', '玻璃是惰性的。這種分離是物理變化，不是化學變化。'),
          tr('The boiling point of the liquid in the flask is not changed by what is above it.', '燒瓶中液體的沸點不會因為上方裝了什麼而改變。'),
          null,
        ],
      },
      explain: tr('The column has a temperature gradient: hottest at the bottom, about 78 °C at the top. Water condenses and runs back; ethanol carries on up.', '分餾管內有溫度梯度：底部最熱，頂端約 78 °C。水凝結後流回燒瓶，乙醇則繼續上升。'),
    },
    {
      title: tr('Estimate the composition of the mixture', '估算混合液的組成'),
      action: {
        type: 'input',
        prompt: tr('The 50.0 mL sample gave 20.0 mL of fraction 1. Taking fraction 1 as 95 % ethanol by volume, and assuming that all the ethanol was collected in it, estimate the percentage of ethanol by volume in the original mixture.', '50.0 mL 的樣品得到 20.0 mL 的餾分 1。假設餾分 1 中乙醇的體積百分率為 95 %，而且所有的乙醇都收集在餾分 1 中，請估算原混合液中乙醇的體積百分率。'),
        answer: (d) => ((d['Volume of fraction 1'] * 0.95) / d['Volume of mixture']) * 100,
        tolerance: 0.03,
        unit: '%',
        solution: tr('Volume of ethanol = 20.0 × 0.95 = 19.0 mL. Percentage = 19.0 ÷ 50.0 × 100 = 38 %. It is an estimate: a little ethanol is left in the column and in fraction 2.', '乙醇的體積 = 20.0 × 0.95 = 19.0 mL。百分率 = 19.0 ÷ 50.0 × 100 = 38 %。這只是估計值：還有少量乙醇留在分餾管和餾分 2 中。'),
      },
    },
  ],
  wrong: [
    { if: 'use:splint-lit>still', say: tr('Never bring a flame near the apparatus: the receiver holds flammable ethanol. Test small samples on the watch glasses.', '絕對不可讓火焰靠近裝置：接收瓶中裝有易燃的乙醇。請取少量樣品在錶玻璃上檢驗。') },
    { if: 'use:splint-lit>f1', say: tr('Never light a flask of ethanol. Pour about 1 mL onto a watch glass and test that.', '絕對不可點燃整瓶乙醇。倒出約 1 mL 到錶玻璃上再檢驗。') },
    { if: 'use:splint-glow>*', say: tr('A glowing splint is the test for oxygen. It is not needed here.', '餘燼木條是用來檢驗氧氣的，這裡用不到。') },
    { if: 'add:granules>still', say: tr('The granules are already in. Never add more to a hot liquid.', '沸石已經加過了。絕對不可在熱的液體中再加沸石。') },
  ],
  summary: [
    tr('Miscible liquids with different boiling points are separated by distillation: the more volatile one distils first.', '沸點不同的互溶液體可用蒸餾分離：較易揮發的先餾出。'),
    tr('A fractionating column gives repeated condensation and re-boiling, so the vapour that reaches the top is much richer in ethanol.', '分餾管使蒸氣反覆凝結、再汽化，所以到達頂端的蒸氣中乙醇的比例高得多。'),
    tr('The still-head thermometer shows what is distilling: steady near 78 °C for ethanol, then a steep rise to 100 °C for water. Change the receiver when it rises.', '蒸餾頭的溫度計可顯示正在餾出的是什麼：穩定在 78 °C 附近時是乙醇，之後陡升到 100 °C 則是水。溫度上升時就要更換接收瓶。'),
    tr('The first fraction burns with a blue flame; the later, watery fraction does not.', '第一個餾分能燃燒並產生藍色火焰；後面含水較多的餾分則不能燃燒。'),
    tr('Heat gently with an electric mantle, use anti-bumping granules, and never distil to dryness.', '用電加熱包溫和加熱，加入沸石，而且絕對不可蒸乾。'),
  ],
  cover: 11,
});
