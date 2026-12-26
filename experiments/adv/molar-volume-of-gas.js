// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const M_MG = 24.3; // g mol^-1
const MASS = 0.06; // g of magnesium ribbon
const V_WARM = 61; // mL on the syringe when the fizzing stops (gas still warm)
const V_FINAL = 59; // mL after cooling back to room temperature
const H2 = 'rgba(206,228,246,0.3)';

/** @type {import('../../src/types').MicroDef['species']} */
const SPECIES = {
  mg: { label: 'Mg', color: '#cbd0d6', r: 13 },
  h: { label: 'H^+', color: '#ff6b5e', r: 8 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
  mg2: { label: 'Mg^2+', color: '#c9a6ff', r: 10 },
  h2: { label: 'H2', color: '#f4f7fa', r: 9 },
};

export default defineExperiment({
  id: 'molar-volume-of-gas',
  title: tr('Molar volume of a gas', '氣體的莫耳體積'),
  subtitle: tr('Collect the hydrogen from a weighed strip of magnesium in a gas syringe and find the volume of one mole.', '用氣體針筒收集一段已秤量的鎂帶所產生的氫氣，求出一莫耳氣體的體積。'),
  level: 'adv',
  field: 'physical',
  topics: ['gases', 'stoichiometry'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Vm',
  objective: tr('React a known mass of magnesium with excess hydrochloric acid, measure the volume of hydrogen produced at room temperature and pressure, and calculate the molar volume of the gas.', '讓已知質量的鎂與過量的鹽酸反應，測量在室溫、常壓下產生的氫氣體積，算出氣體的莫耳體積。'),
  theory: [
    tr('Equal amounts of any gas occupy the same volume at the same temperature and pressure (Avogadro’s law). The volume of one mole is the **molar volume**, Vm, about 24 dm³ mol⁻¹ at room temperature and pressure.', '在相同的溫度和壓力下，等莫耳數的任何氣體都占有相同的體積（亞佛加厥定律）。一莫耳氣體的體積稱為**莫耳體積** Vm，在室溫、常壓下約為 24 dm³ mol⁻¹。'),
    tr('Magnesium reacts with hydrochloric acid in a 1 : 1 ratio with the hydrogen formed: `Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)`. If the acid is in excess, the moles of hydrogen equal the moles of magnesium weighed out.', '鎂與鹽酸反應時，鎂與生成的氫氣是 1 : 1 的比例：`Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)`。酸過量時，氫氣的莫耳數等於所秤取的鎂的莫耳數。'),
    tr('Dividing the measured gas volume by the moles of hydrogen gives Vm. The reaction is exothermic, so the gas must cool back to room temperature before the final reading is taken.', '把量到的氣體體積除以氫氣的莫耳數，就得到 Vm。這個反應會放熱，所以要等氣體冷卻回室溫，才能讀取最終讀數。'),
  ],
  equations: ['Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)', 'Mg(s) + 2H^+(aq) -> Mg^2+(aq) + H2(g)'],
  safety: [
    tr('Hydrogen is extremely flammable and forms explosive mixtures with air: no flames or sparks anywhere near the apparatus.', '氫氣極易燃，與空氣混合會形成爆炸性混合物：裝置附近絕對不可以有火焰或火花。'),
    tr('Hydrochloric acid (1.0 mol dm⁻³) is an irritant. Wear eye protection and rinse splashes off skin.', '鹽酸（1.0 mol dm⁻³）具刺激性。要戴護目鏡，皮膚被濺到時要沖洗乾淨。'),
    tr('Magnesium ribbon is flammable. Keep it away from flames and never look directly at burning magnesium.', '鎂帶是易燃物。要遠離火源，而且絕對不可以直視燃燒中的鎂。'),
    tr('Check that the syringe plunger moves freely before you start. A stuck plunger lets pressure build up and can blow the bung out.', '開始前要確認針筒的活塞能順暢滑動。活塞卡住會使壓力升高，可能把橡皮塞衝開。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1.0 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'mg', name: tr('Magnesium ribbon', '鎂帶'), formula: 'Mg', color: C.magnesium, form: 'solid', hazards: ['flammable'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['stopper', 'splint-lit'],
  scene: [
    { id: 'balance', kind: 'balance', x: 170, label: tr('Balance (3 d.p.)', '天平（3 位小數）'), state: { reading: '0.000', unit: 'g' } },
    { id: 'wg', kind: 'watchGlass', on: 'balance', scale: 0.8, state: { solidKind: 'ribbon', solidColor: C.magnesium } },
    { id: 'flask', kind: 'flask', x: 370, label: tr('Conical flask', '錐形瓶') },
    { id: 'syr', kind: 'gasSyringe', x: 590, label: tr('100 mL gas syringe', '100 mL 氣體針筒'), props: { capacity: 100 }, state: { plunger: 0, gasColor: H2 } },
    { id: 'tube', kind: 'tube', props: { from: 'flask', to: 'syr' }, state: { visible: 0 } },
  ],
  micro: {
    caption: tr('Hydrochloric acid is fully ionised: `H^+` and `Cl^-` ions in water.', '鹽酸完全解離：水中有 `H^+` 和 `Cl^-` 離子。'),
    species: SPECIES,
    init: {},
    rules: [{ a: 'h', b: 'mg', also: 'h', out: ['mg2', 'h2'] }],
    rise: ['h2'],
  },
  steps: [
    {
      title: tr('Measure 25 mL of hydrochloric acid into the conical flask', '量取 25 mL 鹽酸放入錐形瓶'),
      detail: tr('A measuring cylinder is accurate enough here: the acid is in excess, so its exact volume does not enter the calculation.', '這裡用量筒就夠準確了：酸是過量的，它的準確體積不會用在計算中。'),
      action: { type: 'add', reagent: 'hcl', to: 'flask', amount: '25 mL' },
      effects: [{ on: 'flask', set: { level: 0.32, color: C.acid }, over: 1.1 }],
      observe: tr('The flask holds 25 mL of colourless acid: 0.025 mol of HCl.', '錐形瓶中有 25 mL 無色的鹽酸：含 0.025 mol 的 HCl。'),
      microAdd: { h: 14, cl: 9 },
    },
    {
      title: tr('Plan the quantities', '規劃用量'),
      action: {
        type: 'choose',
        prompt: tr('About 0.0025 mol of magnesium will be used with 0.025 mol of HCl. Why is the acid in such large excess?', '實驗會用約 0.0025 mol 的鎂和 0.025 mol 的 HCl。為什麼酸要過量這麼多？'),
        options: [
          tr('So that every bit of the weighed magnesium reacts, and moles of `H2` = moles of Mg', '讓秤取的鎂全部反應，使 `H2` 的莫耳數 = Mg 的莫耳數'),
          tr('So that the reaction is slow enough to follow', '讓反應慢到可以觀察'),
          tr('Because excess acid dissolves the hydrogen and keeps it in the flask', '因為過量的酸能溶解氫氣，把它留在錐形瓶裡'),
          tr('So that the magnesium chloride does not crystallise', '避免氯化鎂結晶析出'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('More acid makes it faster, not slower.', '酸越多，反應越快，不會變慢。'),
          tr('Hydrogen is almost insoluble in water or acid, which is why it can be collected like this.', '氫氣幾乎不溶於水或酸，所以才能用這種方法收集。'),
          tr('Magnesium chloride is very soluble. That is not the reason.', '氯化鎂極易溶於水。這不是原因。'),
        ],
      },
      explain: tr('Magnesium is the **limiting reagent**. Its mass is the only quantity that has to be measured accurately, so it is weighed on a three-figure balance.', '鎂是**限量試劑**。它的質量是唯一需要準確測量的量，所以要用讀到小數第三位的天平秤量。'),
    },
    {
      title: tr('Weigh about 0.06 g of magnesium ribbon on the tared watch glass', '在已歸零的錶玻璃上秤取約 0.06 g 鎂帶'),
      detail: tr('The ribbon (about 6 cm) has been rubbed with emery paper until bright. The balance was zeroed with the empty watch glass on the pan.', '鎂帶（約 6 cm）已用砂紙磨到發亮。天平已在秤盤上放著空錶玻璃的狀態下歸零。'),
      hints: [tr('The mass of magnesium must be known before it goes anywhere near the acid.', '鎂在接觸酸之前，必須先知道它的質量。')],
      action: { type: 'add', reagent: 'mg', to: 'wg', amount: tr('about 0.06 g', '約 0.06 g') },
      effects: [
        { on: 'wg', set: { solid: 0.45, solidKind: 'ribbon', solidColor: C.magnesium }, over: 0.5 },
        { on: 'balance', set: { reading: MASS.toFixed(3) }, over: 0.5 },
      ],
      observe: tr('A short coil of shiny, silvery ribbon lies on the watch glass.', '錶玻璃上有一小捲閃亮的銀白色鎂帶。'),
      wrong: [{ if: 'add:mg>flask', say: tr('Weigh the ribbon first. Once it touches the acid you can no longer find its mass.', '先秤鎂帶。它一碰到酸，就無法再得知它的質量了。') }],
    },
    {
      title: tr('Record the mass of magnesium', '記錄鎂的質量'),
      detail: tr('Click the balance to read it.', '點一下天平讀取數值。'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of magnesium', '鎂的質量'), value: MASS, unit: 'g' }],
      observe: tr(`Mass of magnesium: ${MASS.toFixed(3)} g.`, `鎂的質量：${MASS.toFixed(3)} g。`),
    },
    {
      title: tr('Drop the weighed ribbon into the acid', '把秤好的鎂帶投入酸中'),
      detail: tr('Have the bung in your other hand. Gas starts to form the moment the metal touches the acid.', '另一隻手要先拿好橡皮塞。金屬一碰到酸，就開始產生氣體。'),
      action: { type: 'add', reagent: 'mg', to: 'flask', amount: tr('the weighed strip', '秤好的鎂帶') },
      effects: [
        { on: 'wg', set: { solid: 0 }, over: 0.3 },
        { on: 'balance', set: { reading: '0.000' }, over: 0.3 },
        { on: 'flask', set: { solid: 0.3, solidKind: 'ribbon', solidColor: C.magnesium, bubbles: 0.85 }, over: 0.5 },
        { sfx: 'fizz', delay: 0.3 },
      ],
      settle: 0.8,
      safety: tr('No flames: hydrogen is being released.', '嚴禁火源：正在釋出氫氣。'),
      observe: tr('The ribbon fizzes vigorously at once and darts about on the surface of the acid.', '鎂帶立刻劇烈冒泡，並在酸液表面四處竄動。'),
      equation: 'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
      micro: {
        caption: tr('Two `H^+` ions take two electrons from a magnesium atom. The atom leaves the metal as `Mg^2+`, and an `H2` molecule escapes as gas. `Cl^-` ions are spectators.', '兩個 `H^+` 離子從一個鎂原子取走兩個電子。鎂原子變成 `Mg^2+` 離開金屬，一個 `H2` 分子則以氣體逸出。`Cl^-` 是旁觀離子。'),
        species: SPECIES,
        init: { h: 14, cl: 9 },
        lattice: [{ species: 'mg', rows: 1, cols: 5 }],
        rules: [{ a: 'h', b: 'mg', also: 'h', out: ['mg2', 'h2'] }],
        rise: ['h2'],
        speed: 1.3,
      },
    },
    {
      title: tr('Push the bung and delivery tube into the flask at once', '立刻把接有導管的橡皮塞塞進錐形瓶'),
      hints: [tr('Every bubble that escapes before the flask is sealed is hydrogen you will not measure.', '錐形瓶密封之前逸出的每一個氣泡，都是你量不到的氫氣。')],
      action: { type: 'use', tool: 'stopper', on: 'flask' },
      effects: [
        { on: 'flask', set: { stopper: 1 }, over: 0.2 },
        { on: 'tube', set: { visible: 1 }, over: 0.3 },
        { on: 'syr', set: { plunger: 0.1 }, over: 1.2, delay: 0.3 },
      ],
      observe: tr('The flask is sealed and the syringe plunger starts to move out.', '錐形瓶已經密封，針筒的活塞開始向外移動。'),
      explain: tr('The hydrogen pushes an equal volume of air ahead of it into the syringe, so the syringe reading still equals the volume of gas made.', '氫氣把等體積的空氣推到前面、送進針筒，所以針筒的讀數仍然等於產生的氣體體積。'),
    },
    {
      title: tr('Follow the reaction until the plunger stops', '觀察反應，直到活塞停止移動'),
      detail: tr('Swirl the flask gently. The run ends when the syringe reading no longer changes.', '輕輕搖晃錐形瓶。針筒讀數不再變化時，這次實驗就結束了。'),
      action: {
        type: 'timing',
        prompt: tr('Watch the gas syringe until the volume stops rising.', '觀察氣體針筒，直到體積不再增加。'),
        seconds: 90,
        realSeconds: 7,
        auto: true,
        recordAs: tr('Time to finish', '反應完成時間'),
        during: [
          { on: 'syr', set: { plunger: V_WARM / 100 }, ease: 'out' },
          { on: 'flask', set: { solid: 0, bubbles: 0.05 }, ease: 'in' },
        ],
        trace: {
          title: tr('Hydrogen collected', '收集到的氫氣'),
          xLabel: tr('time / s', '時間 / s'),
          yLabel: tr('volume / mL', '體積 / mL'),
          yRange: [0, 70],
          fn: (t) => 10 + (V_WARM - 10) * (1 - Math.exp(-t / 17)),
        },
      },
      effects: [{ on: 'flask', set: { bubbles: 0, solid: 0, stir: 0 }, over: 0.5 }],
      observe: tr(`The fizzing slows and stops after about a minute and a half. All the magnesium has gone and the syringe reads ${V_WARM} mL. The flask feels warm.`, `冒泡逐漸變慢，大約一分半鐘後停止。鎂已完全消失，針筒的讀數是 ${V_WARM} mL。錐形瓶摸起來是溫的。`),
      explain: tr('The curve levels off because the limiting reagent, magnesium, is used up. Acid is still left over.', '曲線趨於水平，是因為限量試劑鎂已經用完。酸還有剩餘。'),
    },
    {
      title: tr('Let the apparatus cool to room temperature', '讓裝置冷卻到室溫'),
      detail: tr('The reaction is exothermic, so the gas in the flask is warmer than the room and takes up extra volume.', '這個反應會放熱，所以錐形瓶中的氣體比室溫高，占的體積比較大。'),
      hints: [tr('A gas expands when it is warm. Which reading belongs to room temperature?', '氣體受熱會膨脹。哪一個讀數才是室溫下的讀數？')],
      action: { type: 'wait', label: tr('Wait 5 minutes', '等待 5 分鐘') },
      effects: [{ on: 'syr', set: { plunger: V_FINAL / 100 }, over: 2 }],
      observe: tr(`As the flask cools the plunger creeps back a little and settles at ${V_FINAL} mL.`, `錐形瓶冷卻時，活塞慢慢退回一點，最後停在 ${V_FINAL} mL。`),
      explain: tr('Molar volume is quoted for a stated temperature and pressure, so the gas has to be measured at room conditions (here 20 °C and 101 kPa).', '莫耳體積必須註明溫度和壓力，所以氣體要在室內條件下測量（這裡是 20 °C、101 kPa）。'),
    },
    {
      title: tr('Record the final volume of gas', '記錄氣體的最終體積'),
      detail: tr('Click the gas syringe. Read the scale at the front edge of the plunger, to the nearest 1 mL.', '點一下氣體針筒。在活塞前緣對準的刻度讀數，讀到最接近的 1 mL。'),
      action: { type: 'measure', item: 'syr' },
      record: [{ label: tr('Final volume', '最終體積'), value: V_FINAL, unit: 'mL' }, { label: tr('Room temperature', '室溫'), value: 20, unit: '°C' }],
      observe: tr(`Final volume of hydrogen at room temperature: ${V_FINAL} mL.`, `室溫下氫氣的最終體積：${V_FINAL} mL。`),
    },
    {
      title: tr('Calculate the moles of hydrogen', '計算氫氣的莫耳數'),
      detail: tr('Ar(Mg) = 24.3. One mole of magnesium gives one mole of hydrogen.', 'Ar(Mg) = 24.3。一莫耳的鎂產生一莫耳的氫氣。'),
      action: {
        type: 'input',
        prompt: tr('How many moles of `H2` were produced? Give your answer in mol.', '產生了多少莫耳的 `H2`？答案以 mol 為單位。'),
        answer: (d) => d['Mass of magnesium'] / M_MG,
        tolerance: 0.02,
        unit: 'mol',
        solution: tr(`Moles of Mg = ${MASS.toFixed(3)} g ÷ 24.3 g mol⁻¹ = ${(MASS / M_MG).toFixed(5)} mol. The ratio Mg : H₂ is 1 : 1, so moles of H₂ = ${(MASS / M_MG).toFixed(5)} mol (2.47 × 10⁻³ mol).`, `Mg 的莫耳數 = ${MASS.toFixed(3)} g ÷ 24.3 g mol⁻¹ = ${(MASS / M_MG).toFixed(5)} mol。Mg : H₂ 的比例為 1 : 1，所以 H₂ 的莫耳數 = ${(MASS / M_MG).toFixed(5)} mol（2.47 × 10⁻³ mol）。`),
      },
    },
    {
      title: tr('Calculate the molar volume', '計算莫耳體積'),
      hints: [tr('Convert the volume to dm³ first: 1 dm³ = 1000 mL.', '先把體積換算成 dm³：1 dm³ = 1000 mL。')],
      action: {
        type: 'input',
        prompt: tr('Use your final volume and the moles of `H2` to find the molar volume at room conditions, in dm³ mol⁻¹.', '利用最終體積和 `H2` 的莫耳數，求出室內條件下的莫耳體積，以 dm³ mol⁻¹ 為單位。'),
        answer: (d) => d['Final volume'] / 1000 / (d['Mass of magnesium'] / M_MG),
        tolerance: 0.02,
        unit: 'dm^3 mol^-1',
        solution: tr(`Volume = ${V_FINAL} mL = ${(V_FINAL / 1000).toFixed(3)} dm³. Vm = ${(V_FINAL / 1000).toFixed(3)} dm³ ÷ ${(MASS / M_MG).toFixed(5)} mol = ${(V_FINAL / 1000 / (MASS / M_MG)).toFixed(1)} dm³ mol⁻¹. The accepted value at 20 °C and 101 kPa is 24.0 dm³ mol⁻¹.`, `體積 = ${V_FINAL} mL = ${(V_FINAL / 1000).toFixed(3)} dm³。Vm = ${(V_FINAL / 1000).toFixed(3)} dm³ ÷ ${(MASS / M_MG).toFixed(5)} mol = ${(V_FINAL / 1000 / (MASS / M_MG)).toFixed(1)} dm³ mol⁻¹。在 20 °C、101 kPa 下的公認值是 24.0 dm³ mol⁻¹。`),
      },
    },
    {
      title: tr('Evaluate: the main source of error', '評估：主要的誤差來源'),
      action: {
        type: 'choose',
        prompt: tr('The result is slightly below 24.0 dm³ mol⁻¹. Which feature of this method most probably caused that?', '結果略低於 24.0 dm³ mol⁻¹。這個方法的哪一點最可能造成這種結果？'),
        options: [
          tr('Reading the syringe before the gas had cooled', '氣體還沒冷卻就讀取針筒'),
          tr('Using too much acid', '酸用得太多'),
          tr('Air from the flask entering the syringe instead of hydrogen', '進入針筒的是錐形瓶中的空氣，而不是氫氣'),
          tr('Some hydrogen escaping before the bung was pushed in', '塞上橡皮塞之前有一些氫氣逸出'),
        ],
        answer: 3,
        feedback: [
          tr('Warm gas takes up more volume, which would make the answer too high. You avoided this by waiting.', '溫熱的氣體占的體積比較大，會使答案偏高。你已經用等待的方式避免了這一點。'),
          tr('Excess acid does not change the amount of hydrogen: magnesium is limiting.', '酸過量不會改變氫氣的量：鎂才是限量試劑。'),
          tr('The displaced air has the same volume as the hydrogen that pushed it out, so it causes no error.', '被推出的空氣和推動它的氫氣體積相同，所以不會造成誤差。'),
          null,
        ],
      },
      explain: tr('Gas lost in the second or two before the flask is sealed makes the volume, and so Vm, too low. An oxide coating on the ribbon has the same effect, because part of the weighed mass is then not magnesium. Holding the ribbon above the acid in a small tube and tipping it over after sealing removes the first error.', '錐形瓶密封前的一兩秒內漏掉的氣體，會使體積偏小，Vm 也跟著偏低。鎂帶表面的氧化層也有同樣的影響，因為秤到的質量有一部分不是鎂。把鎂帶放在小試管中、懸在酸液上方，密封後再把它傾倒下去，就能消除第一種誤差。'),
    },
    {
      title: tr('Evaluate: the choice of mass', '評估：質量的選擇'),
      action: {
        type: 'choose',
        prompt: tr('Why would 0.15 g of magnesium be a poor choice with this 100 mL syringe?', '使用這支 100 mL 針筒時，為什麼取 0.15 g 的鎂並不恰當？'),
        options: [
          tr('The acid would no longer be in excess', '酸不再過量'),
          tr('It would give about 150 mL of hydrogen, more than the syringe can hold', '會產生約 150 mL 的氫氣，超過針筒的容量'),
          tr('A larger mass has a larger percentage uncertainty on the balance', '質量越大，天平的百分不確定度越大'),
          tr('The reaction would be too slow to finish', '反應會慢到無法完成'),
        ],
        answer: 1,
        feedback: [
          tr('0.15 g is 0.0062 mol and needs 0.0124 mol of HCl. The flask holds 0.025 mol, so acid is still in excess.', '0.15 g 是 0.0062 mol，需要 0.0124 mol 的 HCl。錐形瓶中有 0.025 mol，所以酸仍然過量。'),
          null,
          tr('A larger mass has a smaller percentage uncertainty. That is the reason not to go much below 0.06 g.', '質量越大，百分不確定度越小。這正是質量不宜遠低於 0.06 g 的原因。'),
          tr('More magnesium surface would not slow the reaction down.', '鎂的表面積變大並不會使反應變慢。'),
        ],
      },
      explain: tr('0.15 g ÷ 24.3 g mol⁻¹ × 24 000 mL mol⁻¹ is about 148 mL. The mass is chosen to give a volume that fills most of the syringe without exceeding it: large enough to read precisely, small enough to stay on the scale.', '0.15 g ÷ 24.3 g mol⁻¹ × 24 000 mL mol⁻¹ 約為 148 mL。選擇質量時，要讓產生的氣體能填滿針筒的大部分而不超出容量：體積夠大才讀得精確，又要夠小才不會超出刻度。'),
    },
  ],
  wrong: [
    { if: 'use:splint-lit>*', say: tr('No flames near this apparatus. Hydrogen mixed with air explodes.', '這套裝置附近嚴禁火源。氫氣與空氣混合會爆炸。') },
    { if: 'use:stopper>flask', say: tr('The bung goes in immediately after the magnesium, not before.', '橡皮塞要在投入鎂之後立刻塞上，不是之前。') },
    { if: 'add:water>flask', say: tr('Water would only dilute the acid and slow the reaction. It is not needed.', '水只會稀釋酸、使反應變慢。這裡用不到水。') },
    { if: 'tap:syr', say: tr('Wait until the plunger has stopped moving and the gas has cooled before you take the reading.', '要等活塞停止移動、氣體冷卻之後，才能讀取讀數。') },
  ],
  summary: [
    tr('With acid in excess, moles of `H2` = moles of Mg = mass ÷ 24.3.', '酸過量時，`H2` 的莫耳數 = Mg 的莫耳數 = 質量 ÷ 24.3。'),
    tr('Molar volume = volume of gas (in dm³) ÷ moles of gas: about 24 dm³ mol⁻¹ at room temperature and pressure.', '莫耳體積 = 氣體體積（dm³）÷ 氣體莫耳數：在室溫、常壓下約為 24 dm³ mol⁻¹。'),
    tr('Let the gas cool to room temperature before reading the syringe, and note the temperature and pressure.', '要等氣體冷卻到室溫才讀取針筒，並記下溫度和壓力。'),
    tr('Gas lost before the flask is sealed, or oxide on the ribbon, makes the result too low.', '錐形瓶密封前漏掉的氣體，或鎂帶上的氧化物，都會使結果偏低。'),
    tr('Choose the mass so that the gas nearly fills the syringe but cannot exceed its capacity.', '選擇質量時，要讓氣體幾乎填滿針筒，但不會超過它的容量。'),
  ],
  cover: 6,
});
