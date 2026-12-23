// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const VMAX = 72; // mL of CO2 from 0.30 g of calcium carbonate at room conditions
const RUN = 360; // seconds logged in each run
const REAL = 9; // seconds the run takes on screen
const T_CHIPS = 300; // time for the chips to finish reacting
const T_POWDER = 75; // time for the powder to finish reacting

/** Gas volume for a solid that is used up after T seconds: fast at first, levelling off at VMAX. */
const curve = (T) => (t) => (t >= T ? VMAX : VMAX * (1 - (1 - t / T) ** 2));
const chips = curve(T_CHIPS);
const powder = curve(T_POWDER);

/**
 * `during` effects that make one number follow fn(t) through a timed run.
 * Every effect of a run lasts until the run ends and a later one takes over from an earlier one,
 * so each target is the value its straight line would reach if nothing replaced it.
 * @param {string} on
 * @param {(v: number) => Partial<import('../../src/types').ItemState>} set
 * @param {(t: number) => number} fn
 * @param {number[]} times knots in simulated seconds, from 0 to RUN
 * @returns {import('../../src/types').Effect[]}
 */
function follow(on, set, fn, times) {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < times.length - 1; i++) {
    const t0 = times[i];
    const t1 = times[i + 1];
    const target = fn(t0) + ((fn(t1) - fn(t0)) * (RUN - t0)) / (t1 - t0);
    out.push({ on, set: set(Number(target.toFixed(4))), delay: (t0 / RUN) * REAL, ease: 'linear' });
  }
  return out;
}

const knots = (T) => [0, 0.15, 0.35, 0.6, 0.8, 1].map((f) => f * T).concat(RUN);
/** Plunger position (0..1). It arrives a shade low when the reaction ends and creeps up to the final volume. */
const plunger = (T) => (t) => ((t < T ? 0.98 : 0.98 + (0.02 * (t - T)) / (RUN - T)) * curve(T)(t)) / 100;
/** A quantity that falls from v0 as the solid is used up (power 1: bubbling, power 2: amount of solid) and is gone at the end of the run. */
const fade = (T, v0, power) => (t) => v0 * (t < T ? 0.05 + 0.95 * (1 - t / T) ** power : (0.05 * (RUN - t)) / (RUN - T));

const SPECIES = {
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 10 },
  caco3: { label: 'CaCO3', color: '#e8e6e0', r: 15 },
  ca: { label: 'Ca^2+', color: '#c9a6ff', r: 10 },
  co2: { label: 'CO2', color: '#aab4c0', r: 11 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};
const RULES = [{ a: 'h', b: 'caco3', also: 'h', out: ['ca', 'co2', 'w'] }];

/** @type {import('../../src/types').Step[]} */
const measureAcid = [
  {
    title: tr('Measure 40 mL of hydrochloric acid into the measuring cylinder', '用量筒量取 40 mL 鹽酸'),
    detail: tr('Read the bottom of the meniscus at eye level. The acid is in large excess, so the calcium carbonate decides how much gas is made.', '視線與液面齊平，讀取彎月面的最低點。鹽酸大幅過量，所以產生多少氣體由碳酸鈣決定。'),
    action: { type: 'add', reagent: 'hcl', to: 'cyl', amount: '40 mL' },
    effects: [{ on: 'cyl', set: { level: 0.4, color: C.acid }, over: 0.9 }],
    observe: tr('The cylinder holds 40 mL of colourless acid.', '量筒中有 40 mL 無色的鹽酸。'),
  },
  {
    title: tr('Pour the acid into the conical flask', '把鹽酸倒入錐形瓶'),
    action: { type: 'pour', from: 'cyl', to: 'flask' },
    effects: [{ on: 'cyl', set: { level: 0 }, over: 0.7 }, { on: 'flask', set: { level: 0.3, color: C.acid }, over: 0.8 }],
    observe: tr('The flask holds 40 mL of acid, ready for the solid.', '錐形瓶中有 40 mL 鹽酸，可以加入固體了。'),
    settle: 0.9,
  },
];

export default defineExperiment({
  id: 'rate-marble-chips',
  title: tr('Rate of reaction: marble chips and acid', '反應速率：大理石碎塊與酸'),
  subtitle: tr('Collect carbon dioxide in a gas syringe and see how surface area changes the rate.', '用氣體針筒收集二氧化碳，觀察表面積如何改變反應速率。'),
  level: 'hs',
  field: 'physical',
  topics: ['kinetics', 'gases'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Ca',
  objective: tr('Follow the reaction of calcium carbonate with hydrochloric acid by logging the volume of carbon dioxide, first with large marble chips and then with the same mass of powder, and explain the difference in rate.', '記錄二氧化碳的體積，追蹤碳酸鈣與鹽酸的反應：先用大塊的大理石碎塊，再用相同質量的粉末，並解釋反應速率的差異。'),
  theory: [
    tr('Marble is calcium carbonate. It reacts with hydrochloric acid to give calcium chloride, water and **carbon dioxide**. Collecting the gas in a syringe and plotting volume against time shows how fast the reaction is going: the steeper the curve, the faster the rate.', '大理石的成分是碳酸鈣。它與鹽酸反應生成氯化鈣、水和**二氧化碳**。用針筒收集氣體，並把體積對時間作圖，就能看出反應進行得多快：曲線越陡，反應速率越大。'),
    tr('The reaction only happens where acid particles can reach the solid, at its **surface**. Breaking a lump into powder exposes the inside of the lump, so the same mass has a much larger surface area.', '反應只發生在酸的粒子碰得到固體的地方，也就是固體的**表面**。把塊狀固體磨成粉末，原本在內部的部分就會露出來，所以相同質量的固體表面積大得多。'),
    tr('Collision theory: a larger surface area means more collisions between `H^+` ions and the solid every second, so more successful collisions per second and a faster rate. The amount of product is not changed, because the amounts of reactants are the same.', '碰撞學說：表面積越大，`H^+` 離子與固體每秒的碰撞次數越多，每秒的有效碰撞也越多，反應速率就越大。生成物的量不會改變，因為反應物的量相同。'),
    tr('The gradient of a volume against time graph is the rate. A **tangent** drawn at one point gives the rate at that moment; total volume ÷ total time gives the mean rate.', '體積對時間關係圖的斜率就是反應速率。在某一點畫出的**切線**代表那一瞬間的反應速率；總體積 ÷ 總時間則是平均速率。'),
  ],
  equations: ['CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)', 'CaCO3(s) + 2H^+(aq) -> Ca^2+(aq) + H2O(l) + CO2(g)'],
  safety: [
    tr('Dilute hydrochloric acid is an irritant: wear eye protection and rinse splashes off skin with water.', '稀鹽酸具刺激性：要戴護目鏡，皮膚被濺到時用水沖洗。'),
    tr('The mixture fizzes and can spit acid spray, so keep your face away from the flask mouth when adding the solid.', '混合物會冒泡，可能噴出酸霧，所以加入固體時，臉要遠離錐形瓶口。'),
    tr('Use no more than 0.30 g of calcium carbonate: more gas than the syringe holds would push the plunger out. Clamp the syringe level so the plunger cannot fall and break.', '碳酸鈣的用量不可超過 0.30 g：氣體若超過針筒的容量，會把活塞推出來。針筒要水平夾好，以免活塞掉落摔破。'),
    tr('Calcium carbonate powder is a dust: transfer it gently.', '碳酸鈣粉末容易飛揚：移取時動作要輕。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1.0 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'chips', name: tr('Marble chips, large', '大理石碎塊（大塊）'), formula: 'CaCO3', color: C.marble, form: 'solid' },
    { id: 'powder', name: tr('Calcium carbonate powder', '碳酸鈣粉末'), formula: 'CaCO3', color: C.caCO3, form: 'powder' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['stopper', 'stirrer'],
  scene: [
    { id: 'cyl', kind: 'cylinder', x: 170, scale: 0.85, label: tr('100 mL cylinder', '100 mL 量筒') },
    { id: 'flask', kind: 'flask', x: 330, label: tr('Conical flask', '錐形瓶') },
    { id: 'syringe', kind: 'gasSyringe', x: 570, label: tr('Gas syringe', '氣體針筒'), props: { capacity: 100 }, state: { gasColor: '#dfeaf2' } },
    { id: 'tube', kind: 'tube', props: { from: 'flask', to: 'syringe' }, state: { visible: 0 } },
  ],
  micro: {
    caption: tr('Dilute hydrochloric acid: `H^+` and `Cl^-` ions moving freely in water.', '稀鹽酸：`H^+` 和 `Cl^-` 離子在水中自由移動。'),
    species: SPECIES,
    init: { h: 14, cl: 14 },
  },
  steps: [
    ...measureAcid,
    {
      title: tr('Add 0.30 g of large marble chips to the acid', '把 0.30 g 大塊的大理石碎塊加入鹽酸中'),
      detail: tr('Have the bung in your other hand. Gas starts to form the moment the chips touch the acid.', '另一隻手先拿好瓶塞。碎塊一碰到鹽酸，就開始產生氣體。'),
      hints: [tr('The first run uses the lumps, the form with the smaller surface area.', '第一次實驗使用塊狀固體，也就是表面積較小的形態。')],
      action: { type: 'add', reagent: 'chips', to: 'flask', amount: '0.30 g' },
      effects: [
        { on: 'flask', set: { solid: 0.34, solidKind: 'chunks', solidColor: C.marble }, over: 0.5 },
        { on: 'flask', set: { bubbles: 0.5 }, over: 0.8, delay: 0.4 },
      ],
      observe: tr('Streams of small bubbles rise steadily from the surface of each chip.', '每個碎塊的表面都穩定地冒出一串串小氣泡。'),
      equation: 'CaCO3(s) + 2HCl(aq) -> CaCl2(aq) + H2O(l) + CO2(g)',
      explain: tr('Only the outside of each chip is in contact with the acid, so the reaction is limited to that surface.', '每個碎塊只有外表與鹽酸接觸，所以反應只在表面進行。'),
      micro: {
        caption: tr('A chip is a block of calcium carbonate. `H^+` ions can only collide with the particles on its outside.', '一個碎塊就是一整塊碳酸鈣。`H^+` 離子只能撞到外層的粒子。'),
        species: SPECIES,
        init: { h: 18, cl: 18 },
        lattice: [{ species: 'caco3', rows: 2, cols: 4 }],
        rules: RULES,
        rise: ['co2'],
      },
      wrong: [{ if: 'add:powder>flask', say: tr('Keep the powder for the second run. Start with the large chips.', '粉末要留到第二次實驗再用。先從大塊的碎塊開始。') }],
    },
    {
      title: tr('Fit the bung and delivery tube at once', '立刻塞上瓶塞和導管'),
      detail: tr('Push the bung in firmly within a second or two. Any gas made before the flask is sealed escapes and is not measured.', '在一兩秒內把瓶塞塞緊。錐形瓶密封前產生的氣體會逸散，無法被測量到。'),
      action: { type: 'use', tool: 'stopper', on: 'flask' },
      effects: [{ on: 'flask', set: { stopper: 1 }, over: 0.2 }, { on: 'tube', set: { visible: 1 }, over: 0.4 }],
      observe: tr('The flask is now connected to the gas syringe, which reads 0 mL.', '錐形瓶現在已經接上氣體針筒，針筒的讀數是 0 mL。'),
      settle: 0.6,
    },
    {
      title: tr('Log the volume of gas for 6 minutes', '記錄氣體體積 6 分鐘'),
      detail: tr('The data logger reads the syringe continuously. Watch the bubbles in the flask and the shape of the curve in the **Graph** tab.', '數據記錄器會持續讀取針筒的體積。觀察錐形瓶中的氣泡，以及**圖表**分頁中曲線的形狀。'),
      action: {
        type: 'timing',
        prompt: tr('Logging the syringe volume. Notice how the bubbling slows as the curve flattens.', '正在記錄針筒的體積。注意曲線變平緩時，冒泡也跟著變慢。'),
        seconds: RUN,
        realSeconds: REAL,
        auto: true,
        recordAs: tr('Time logged, chips', '碎塊的記錄時間'),
        during: [
          ...follow('syringe', (v) => ({ plunger: v }), plunger(T_CHIPS), knots(T_CHIPS)),
          ...follow('flask', (v) => ({ bubbles: v }), fade(T_CHIPS, 0.5, 1), [0, T_CHIPS, RUN]),
          ...follow('flask', (v) => ({ solid: v }), fade(T_CHIPS, 0.34, 2), knots(T_CHIPS)),
        ],
        trace: { title: tr('Volume of carbon dioxide', '二氧化碳的體積'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('volume of CO₂ / mL', 'CO₂ 的體積 / mL'), name: tr('Large chips', '大塊碎塊'), color: '#1f7fd1', fn: chips, yRange: [0, 100] },
      },
      effects: [{ on: 'flask', set: { bubbles: 0, solid: 0 }, over: 0.4 }],
      observe: tr('The plunger moves out quickly at first, then more and more slowly. The chips shrink and vanish, the bubbling stops and the syringe stays at 72 mL after about 300 s.', '活塞一開始向外移動得很快，之後越來越慢。碎塊越來越小，最後消失，冒泡停止，約 300 s 後針筒停在 72 mL。'),
      explain: tr('The rate falls as the chips get smaller, because there is less surface left to react. The reaction stops when all the calcium carbonate has been used up: the acid is in excess.', '碎塊變小後，剩下能反應的表面變少，所以反應速率下降。碳酸鈣全部用完時反應就停止：鹽酸是過量的。'),
      record: [
        { label: tr('Final volume, chips', '碎塊的最終體積'), value: VMAX, unit: 'mL' },
        { label: tr('Time to finish, chips', '碎塊的反應完成時間'), value: T_CHIPS, unit: 's' },
      ],
    },
    {
      title: tr('Predict the curve for powder', '預測粉末的曲線'),
      action: {
        type: 'choose',
        prompt: tr('The second run uses the same mass of calcium carbonate as a powder, with the same acid. How will its curve compare?', '第二次實驗使用相同質量的碳酸鈣粉末和相同的鹽酸。它的曲線會有什麼不同？'),
        options: [
          tr('Steeper at the start and a larger final volume', '一開始比較陡，最終體積也比較大'),
          tr('The same gradient but a larger final volume', '斜率相同，但最終體積比較大'),
          tr('Steeper at the start, levelling off at the same final volume', '一開始比較陡，最後在相同的最終體積變平'),
          tr('Less steep at the start, levelling off at the same final volume', '一開始比較平緩，最後在相同的最終體積變平'),
        ],
        answer: 2,
        feedback: [
          tr('More surface makes the gas faster, not more of it. What decides the total amount of gas?', '表面積變大會使氣體產生得更快，而不是更多。氣體的總量是由什麼決定的？'),
          tr('The amount of calcium carbonate has not changed, so the amount of gas cannot change either.', '碳酸鈣的量沒有改變，所以氣體的量也不會改變。'),
          null,
          tr('Powder has more surface area than lumps, not less.', '粉末的表面積比塊狀固體大，不是比較小。'),
        ],
      },
      explain: tr('Surface area changes how fast the product forms. The amount of product depends only on the amount of the limiting reactant, 0.30 g of calcium carbonate in both runs.', '表面積改變的是生成物產生的快慢。生成物的量只取決於限量試劑的量，兩次實驗都是 0.30 g 碳酸鈣。'),
    },
    {
      title: tr('Empty and rinse the flask, and push the plunger back to zero', '倒掉溶液並沖洗錐形瓶，再把活塞推回零'),
      detail: tr('Click the flask. Everything except the form of the solid must be the same in the second run: same acid, same volume, same mass, same temperature.', '點一下錐形瓶。第二次實驗除了固體的形態以外，其他條件都必須相同：相同的鹽酸、相同的體積、相同的質量、相同的溫度。'),
      action: { type: 'tap', item: 'flask' },
      effects: [
        { on: 'tube', set: { visible: 0 }, over: 0.3 },
        { on: 'flask', set: { stopper: 0, level: 0, solid: 0, bubbles: 0 }, over: 0.7 },
        { on: 'syringe', set: { plunger: 0 }, over: 0.9, delay: 0.2 },
      ],
      observe: tr('The flask is clean and the syringe reads 0 mL again.', '錐形瓶已經洗乾淨，針筒的讀數又回到 0 mL。'),
      micro: {
        caption: tr('Fresh hydrochloric acid for the second run: the same number of `H^+` ions as before.', '第二次實驗用的新鮮鹽酸：`H^+` 離子的數目和上次相同。'),
        species: SPECIES,
        init: { h: 14, cl: 14 },
      },
    },
    ...measureAcid,
    {
      title: tr('Add 0.30 g of calcium carbonate powder to the acid', '把 0.30 g 碳酸鈣粉末加入鹽酸中'),
      detail: tr('Tip the powder in all at once from the weighing boat and be ready with the bung: this run starts much faster.', '把秤量盤中的粉末一次全部倒入，並準備好瓶塞：這次反應一開始就快得多。'),
      hints: [tr('Same mass, same substance, but now in the form with the larger surface area.', '質量相同、物質相同，但這次是表面積較大的形態。')],
      action: { type: 'add', reagent: 'powder', to: 'flask', amount: '0.30 g' },
      effects: [
        { on: 'flask', set: { solid: 0.2, solidKind: 'powder', solidColor: C.caCO3, turbidity: 0.55, turbidityColor: C.caCO3 }, over: 0.4 },
        { on: 'flask', set: { bubbles: 1, foam: 0.3, foamColor: '#f4f4f0' }, over: 0.5, delay: 0.2 },
      ],
      observe: tr('The acid turns milky and froths at once: bubbles form all through the liquid.', '鹽酸立刻變成乳白色並冒出泡沫：整個液體中都有氣泡生成。'),
      explain: tr('Every grain of powder is surrounded by acid, so far more calcium carbonate is exposed than on the surface of a few chips.', '每一粒粉末都被鹽酸包圍，所以露出來的碳酸鈣比幾個碎塊的表面多得多。'),
      micro: {
        caption: tr('The same amount of calcium carbonate as a powder: every particle is exposed, so `H^+` ions hit it far more often.', '等量的碳酸鈣粉末：每個粒子都露在外面，所以 `H^+` 離子撞到它的次數多得多。'),
        species: SPECIES,
        init: { h: 18, cl: 18, caco3: 8 },
        rules: RULES,
        rise: ['co2'],
      },
      wrong: [{ if: 'add:chips>flask', say: tr('You have already tested the chips. This run needs the same mass as a powder.', '碎塊你已經測過了。這次實驗需要相同質量的粉末。') }],
    },
    {
      title: tr('Fit the bung and delivery tube at once', '立刻塞上瓶塞和導管'),
      action: { type: 'use', tool: 'stopper', on: 'flask' },
      effects: [{ on: 'flask', set: { stopper: 1 }, over: 0.2 }, { on: 'tube', set: { visible: 1 }, over: 0.4 }],
      observe: tr('The flask is sealed and connected to the syringe.', '錐形瓶已經密封，並接上針筒。'),
      settle: 0.6,
    },
    {
      title: tr('Log the volume of gas for 6 minutes again', '再記錄氣體體積 6 分鐘'),
      detail: tr('The new curve is drawn on the same axes as the first, so you can compare them directly.', '新的曲線和第一條畫在同一組座標軸上，可以直接比較。'),
      action: {
        type: 'timing',
        prompt: tr('Logging the syringe volume for the powder. Compare the new curve with the first one as it grows.', '正在記錄粉末實驗的針筒體積。新的曲線畫出來時，把它和第一條比較看看。'),
        seconds: RUN,
        realSeconds: REAL,
        auto: true,
        recordAs: tr('Time logged, powder', '粉末的記錄時間'),
        during: [
          ...follow('syringe', (v) => ({ plunger: v }), plunger(T_POWDER), knots(T_POWDER)),
          ...follow('flask', (v) => ({ bubbles: v }), fade(T_POWDER, 1, 1), [0, T_POWDER, RUN]),
          ...follow('flask', (v) => ({ foam: v }), fade(T_POWDER, 0.3, 1), [0, T_POWDER, RUN]),
          ...follow('flask', (v) => ({ turbidity: v }), fade(T_POWDER, 0.55, 2), knots(T_POWDER)),
          ...follow('flask', (v) => ({ solid: v }), fade(T_POWDER, 0.2, 2), knots(T_POWDER)),
        ],
        trace: { title: tr('Volume of carbon dioxide', '二氧化碳的體積'), xLabel: tr('time / s', '時間 / s'), yLabel: tr('volume of CO₂ / mL', 'CO₂ 的體積 / mL'), name: tr('Powder', '粉末'), color: '#d81b78', fn: powder, yRange: [0, 100], append: true },
      },
      effects: [{ on: 'flask', set: { bubbles: 0, foam: 0, turbidity: 0, solid: 0 }, over: 0.4 }],
      observe: tr('The plunger shoots out, the liquid clears and the syringe stops at 72 mL after only about 75 s, then stays there.', '活塞迅速向外衝，液體變澄清，只過了約 75 s，針筒就停在 72 mL，之後不再變化。'),
      explain: tr('The powder gives the same 72 mL of gas, four times sooner.', '粉末同樣產生 72 mL 的氣體，但所需的時間只有四分之一。'),
      record: [
        { label: tr('Final volume, powder', '粉末的最終體積'), value: VMAX, unit: 'mL' },
        { label: tr('Time to finish, powder', '粉末的反應完成時間'), value: T_POWDER, unit: 's' },
      ],
      graph: {
        title: tr('Volume of carbon dioxide', '二氧化碳的體積'),
        xLabel: tr('time / s', '時間 / s'),
        yLabel: tr('volume of CO₂ / mL', 'CO₂ 的體積 / mL'),
        xRange: [0, RUN],
        yRange: [0, 100],
        series: [
          { name: tr('Large chips', '大塊碎塊'), color: '#1f7fd1', mode: 'line', points: Array.from({ length: 61 }, (_, i) => /** @type {[number, number]} */ ([i * 6, chips(i * 6)])) },
          { name: tr('Powder', '粉末'), color: '#d81b78', mode: 'line', points: Array.from({ length: 61 }, (_, i) => /** @type {[number, number]} */ ([i * 6, powder(i * 6)])) },
          { name: tr('Tangent', '切線'), color: '#7d8a96', mode: 'points', fit: true, points: [[0, 0], [100, 48]] },
        ],
      },
    },
    {
      title: tr('Compare the two curves', '比較兩條曲線'),
      detail: tr('Open the **Graph** tab. Both runs are on the same axes.', '打開**圖表**分頁。兩次實驗畫在同一組座標軸上。'),
      action: {
        type: 'choose',
        prompt: tr('Both curves level off at 72 mL. Why is the final volume the same?', '兩條曲線都在 72 mL 變平。為什麼最終體積相同？'),
        options: [
          tr('Both runs used the same amount of calcium carbonate, and it was all used up', '兩次實驗使用等量的碳酸鈣，而且都完全用完了'),
          tr('The syringe was full, so no more gas could enter', '針筒滿了，氣體無法再進入'),
          tr('The acid ran out at the same moment in both runs', '兩次實驗中鹽酸在同一時刻用完'),
          tr('Powder and chips always react at the same rate in the end', '粉末和碎塊到最後的反應速率一定相同'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The syringe holds 100 mL and stopped at 72 mL, so it was not full.', '針筒的容量是 100 mL，卻停在 72 mL，所以並沒有滿。'),
          tr('40 mL of 1.0 M acid is far more than 0.30 g of calcium carbonate needs. Which reactant ran out?', '40 mL 的 1.0 M 鹽酸遠超過 0.30 g 碳酸鈣所需的量。是哪一種反應物用完了？'),
          tr('A flat curve means the rate is zero: the reaction has finished.', '曲線變平表示反應速率為零：反應已經結束。'),
        ],
      },
      explain: tr('0.30 g of `CaCO3` is 0.0030 mol and gives 0.0030 mol of `CO2`, about 72 mL at room conditions, whatever the size of the pieces.', '0.30 g 的 `CaCO3` 是 0.0030 mol，會產生 0.0030 mol 的 `CO2`，在室溫常壓下約 72 mL，與固體顆粒的大小無關。'),
    },
    {
      title: tr('Work out the mean rate for the chips', '算出碎塊的平均速率'),
      action: {
        type: 'input',
        prompt: tr('Mean rate = total volume of gas ÷ time taken to finish. What was the mean rate for the large chips, in mL per second?', '平均速率 = 氣體總體積 ÷ 反應完成所需的時間。大塊碎塊的平均速率是每秒多少 mL？'),
        answer: (d) => d['Final volume, chips'] / d['Time to finish, chips'],
        tolerance: 0.03,
        unit: 'mL s^-1',
        solution: tr('Mean rate = 72 mL ÷ 300 s = 0.24 mL s⁻¹. For the powder it is 72 ÷ 75 = 0.96 mL s⁻¹, four times as large.', '平均速率 = 72 mL ÷ 300 s = 0.24 mL s⁻¹。粉末的是 72 ÷ 75 = 0.96 mL s⁻¹，是碎塊的四倍。'),
      },
    },
    {
      title: tr('Read the initial rate from the graph', '從圖表讀出初速率'),
      detail: tr('The grey dashed line in the **Graph** tab is the tangent to the chips curve at t = 0. The rate at that moment is the gradient of the tangent.', '**圖表**分頁中的灰色虛線，是碎塊曲線在 t = 0 的切線。那一瞬間的反應速率就是切線的斜率。'),
      hints: [tr('Gradient = change in volume ÷ change in time, using two points that lie on the tangent.', '斜率 = 體積的變化 ÷ 時間的變化，用切線上的兩個點來計算。')],
      action: {
        type: 'input',
        prompt: tr('The tangent to the chips curve at t = 0 passes through (0 s, 0 mL) and (100 s, 48 mL). What is the initial rate, in mL per second?', '碎塊曲線在 t = 0 的切線通過 (0 s, 0 mL) 和 (100 s, 48 mL)。初速率是每秒多少 mL？'),
        answer: 0.48,
        tolerance: 0.03,
        unit: 'mL s^-1',
        solution: tr('Gradient = (48 − 0) mL ÷ (100 − 0) s = 0.48 mL s⁻¹. That is twice the mean rate, because the reaction is fastest at the start and slows as the solid is used up.', '斜率 = (48 − 0) mL ÷ (100 − 0) s = 0.48 mL s⁻¹。這是平均速率的兩倍，因為反應在一開始最快，隨著固體用掉而變慢。'),
      },
    },
    {
      title: tr('Explain the effect of surface area', '解釋表面積的影響'),
      action: {
        type: 'choose',
        prompt: tr('Why did the powder react faster than the chips?', '為什麼粉末反應得比碎塊快？'),
        options: [
          tr('The particles in a powder have more energy than those in a lump', '粉末中的粒子比塊狀固體中的粒子能量高'),
          tr('Powder contains more calcium carbonate than the same mass of chips', '相同質量下，粉末所含的碳酸鈣比碎塊多'),
          tr('The acid is more concentrated around a powder', '粉末周圍的鹽酸濃度比較高'),
          tr('More of the solid is exposed, so acid particles collide with it more often', '固體露出來的部分較多，所以酸的粒子與它碰撞得更頻繁'),
        ],
        answer: 3,
        feedback: [
          tr('Grinding does not heat the solid. The energy of the collisions is the same: think about how many there are.', '研磨不會使固體變熱。碰撞的能量是一樣的：想一想碰撞的次數。'),
          tr('The mass was 0.30 g in both runs, and the final volume of gas was the same.', '兩次實驗的質量都是 0.30 g，氣體的最終體積也相同。'),
          tr('The same acid was used. Something about the solid changed.', '兩次用的是相同的鹽酸。改變的是固體的某個性質。'),
          null,
        ],
      },
      explain: tr('A larger surface area gives more frequent collisions between `H^+` ions and calcium carbonate, so more successful collisions each second. The energy of each collision and the amount of product are unchanged.', '表面積越大，`H^+` 離子與碳酸鈣的碰撞越頻繁，每秒的有效碰撞也越多。每次碰撞的能量和生成物的量都沒有改變。'),
    },
  ],
  wrong: [
    { if: 'add:hcl>flask', say: tr('Measure the acid in the cylinder first, so that both runs get exactly 40 mL.', '先用量筒量取鹽酸，這樣兩次實驗才都剛好是 40 mL。') },
    { if: 'add:water>*', say: tr('Water would dilute the acid and change the rate. Only the form of the solid may differ between the runs.', '水會稀釋鹽酸，使反應速率改變。兩次實驗之間只能有固體的形態不同。') },
    { if: 'add:*>cyl', say: tr('The measuring cylinder is only for the acid. The solid goes into the flask.', '量筒只用來量鹽酸。固體要加進錐形瓶。') },
    { if: 'use:stirrer>flask', say: tr('Do not stir or swirl: it would speed up one run and not the other, and the test would no longer be fair.', '不要攪拌或搖晃：這會使其中一次實驗變快，另一次卻沒有，實驗就不公平了。') },
  ],
  summary: [
    tr('The gradient of a volume against time graph is the rate: steep at the start, zero when the reaction has finished.', '體積對時間關係圖的斜率就是反應速率：一開始很陡，反應結束時為零。'),
    tr('Powder has a larger surface area than lumps of the same mass, so collisions are more frequent and the rate is higher.', '相同質量下，粉末的表面積比塊狀固體大，所以碰撞更頻繁，反應速率更大。'),
    tr('Surface area changes the rate, not the amount of product: both runs gave 72 mL because the same mass of `CaCO3` was used up.', '表面積改變的是反應速率，不是生成物的量：兩次實驗都得到 72 mL，因為用掉的 `CaCO3` 質量相同。'),
    tr('Mean rate = total change ÷ time; the rate at one moment is the gradient of a tangent to the curve.', '平均速率 = 總變化量 ÷ 時間；某一瞬間的反應速率是曲線切線的斜率。'),
  ],
  cover: 10,
});
