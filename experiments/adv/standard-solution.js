// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const M_R = 106.0; // molar mass of Na2CO3 in g/mol
const BOTTLE = 12.782; // empty weighing bottle, g
const AFTER = 12.826; // weighing bottle + the few grains left behind, g
const r3 = (x) => Number(x.toFixed(3));

const SPECIES = {
  u: { label: 'Na2CO3', color: '#e9e6da', r: 20 },
  na: { label: 'Na^+', color: '#c9a6ff', r: 8 },
  c: { label: 'CO3^2-', color: '#6fb8ff', r: 12 },
};

export default defineExperiment({
  id: 'standard-solution',
  title: tr('Preparing a standard solution', '配製標準溶液'),
  subtitle: tr('Weigh sodium carbonate by difference and make exactly 250.0 mL of a 0.100 M solution.', '以差重法秤取碳酸鈉，準確配製 250.0 mL 的 0.100 M 溶液。'),
  level: 'adv',
  field: 'analytical',
  topics: ['titration', 'stoichiometry'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Na',
  objective: tr('Prepare 250.0 mL of sodium carbonate solution of accurately known concentration, close to 0.100 mol dm⁻³, and calculate its exact concentration from the mass weighed out.', '配製 250.0 mL 濃度精確已知（接近 0.100 mol dm⁻³）的碳酸鈉溶液，並由秤取的質量算出它的準確濃度。'),
  theory: [
    tr('A **standard solution** has an accurately known concentration. It is made by dissolving a weighed mass of a **primary standard** and making the solution up to a fixed volume in a volumetric flask.', '**標準溶液**是濃度精確已知的溶液。配製時，先秤取一定質量的**一級標準品**並溶解，再於容量瓶中加水至固定的體積。'),
    tr('Anhydrous sodium carbonate is a good primary standard: it can be bought very pure, it is stable in air once dried, and its molar mass (106.0 g mol⁻¹) is fairly high, so weighing errors are small. Hydrated crystals are unsuitable because they lose water on standing.', '無水碳酸鈉是很好的一級標準品：它可以取得很高的純度，乾燥後在空氣中很穩定，而且莫耳質量（106.0 g mol⁻¹）相當大，秤量誤差的影響較小。含結晶水的晶體則不適用，因為放置時會失去結晶水。'),
    tr('The target mass is only a guide. What matters is that you **know** the mass that reached the flask, which is why the solid is weighed **by difference**, and that every trace of it is washed into the flask before the solution is made up to the mark. Then `c = n / V` with V = 0.2500 dm³.', '目標質量只是參考值。重要的是你要**確實知道**進到容量瓶裡的質量，所以固體要用**差重法**秤量，而且在加水至標線之前，必須把每一點固體都洗入容量瓶。之後用 `c = n / V` 計算，其中 V = 0.2500 dm³。'),
  ],
  equations: ['Na2CO3(s) -> 2Na^+(aq) + CO3^2-(aq)'],
  safety: [
    tr('Sodium carbonate is an eye irritant, as a dust and in solution: wear goggles and avoid raising dust when you transfer the solid.', '碳酸鈉的粉塵和溶液都會刺激眼睛：要戴護目鏡，轉移固體時避免揚起粉塵。'),
    tr('A volumetric flask is top-heavy. Hold the stopper in with your thumb when you invert it and keep it away from the edge of the bench.', '容量瓶頭重腳輕。倒轉時要用拇指壓住瓶塞，平時要放在遠離桌緣的地方。'),
    tr('Wipe up spilt solid or solution straight away, especially on the balance.', '固體或溶液灑出時要立刻擦乾淨，灑在天平上時更要馬上處理。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'na2co3', name: tr('Sodium carbonate, anhydrous', '無水碳酸鈉'), formula: 'Na2CO3', color: C.white, form: 'powder', hazards: ['irritant'] },
    { id: 'hydrate', name: tr('Washing soda crystals', '洗滌鹼晶體'), formula: 'Na2CO3.10H2O', color: '#eef3f6', form: 'powder', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['glass-rod', 'wash-bottle', 'dropper', 'stopper'],
  scene: [
    { id: 'balance', kind: 'balance', x: 190, label: tr('Balance (3 d.p.)', '天平（3 位小數）'), state: { reading: '0.000', unit: 'g' } },
    { id: 'bottle', kind: 'vial', x: 330, scale: 1.25, label: tr('Weighing bottle', '秤量瓶') },
    { id: 'beaker', kind: 'beaker', x: 470, label: tr('250 mL beaker', '250 mL 燒杯') },
    { id: 'vflask', kind: 'volumetric', x: 640, scale: 1.3, label: tr('250 mL flask', '250 mL 容量瓶') },
  ],
  micro: {
    caption: tr('Solid sodium carbonate: `Na^+` and `CO3^2-` ions locked in a lattice, two sodium ions for every carbonate ion.', '固態碳酸鈉：`Na^+` 與 `CO3^2-` 離子固定在晶格中，每一個碳酸根離子配兩個鈉離子。'),
    medium: 'none',
    species: SPECIES,
    init: {},
    lattice: [{ species: 'u', rows: 2, cols: 4 }],
  },
  steps: [
    {
      title: tr('Put about 2.7 g of anhydrous sodium carbonate in the weighing bottle', '在秤量瓶中放入約 2.7 g 無水碳酸鈉'),
      detail: tr('You need about 0.0250 mol, which is 0.0250 × 106.0 = 2.65 g. Aim near that figure: the exact mass is found on the balance, not by adding and removing grains.', '你需要約 0.0250 mol，也就是 0.0250 × 106.0 = 2.65 g。取量接近這個數值即可：準確的質量由天平讀出，不必一粒一粒地增減。'),
      hints: [tr('A primary standard must have a composition you can trust. Which of the two solids has a fixed, known formula?', '一級標準品的組成必須可靠。這兩種固體中，哪一種的化學式是固定且已知的？')],
      action: { type: 'add', reagent: 'na2co3', to: 'bottle', amount: tr('about 2.7 g', '約 2.7 g'), as: 'solid' },
      effects: [{ on: 'bottle', set: { solid: 0.75, solidKind: 'powder', solidColor: C.white }, over: 0.8 }],
      observe: tr('A fine white powder.', '白色的細粉末。'),
      wrong: [{ if: 'add:hydrate>bottle', say: tr('Washing soda crystals lose water of crystallisation in air, so their formula is uncertain. Use the anhydrous salt.', '洗滌鹼晶體在空氣中會失去結晶水，化學式並不確定。請使用無水碳酸鈉。') }],
    },
    {
      title: tr('Stand the weighing bottle on the balance', '把秤量瓶放到天平上'),
      detail: tr('Check that the balance reads 0.000 g first and that the pan is clean.', '先確認天平讀數為 0.000 g，而且秤盤是乾淨的。'),
      action: { type: 'place', item: 'bottle', at: 'balance', how: 'on' },
      effects: [{ on: 'balance', set: { reading: (v) => v.FULL.toFixed(3) }, over: 0.3 }],
      observe: tr('The reading settles at {{FULL:3}} g.', '讀數穩定在 {{FULL:3}} g。'),
    },
    {
      title: tr('Record the mass of the bottle and solid', '記錄秤量瓶與固體的總質量'),
      detail: tr('Click the balance to read it. Record all three decimal places.', '點一下天平讀取數值。小數點後三位都要記錄。'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of bottle + Na2CO3', '秤量瓶 + Na2CO3 的質量'), value: (v) => v.FULL, unit: 'g' }],
      observe: tr('Bottle and sodium carbonate: {{FULL:3}} g.', '秤量瓶與碳酸鈉：{{FULL:3}} g。'),
    },
    {
      title: tr('Tip the solid into the beaker', '把固體倒入燒杯'),
      detail: tr('Tip and tap, but do not scrape or rinse the bottle. A few grains always stay behind, and that does not matter.', '傾倒並輕敲瓶身，但不要刮，也不要沖洗秤量瓶。瓶中總會留下幾粒固體，這沒有關係。'),
      hints: [tr('The solid is dissolved in a beaker first, never in the volumetric flask itself.', '固體要先在燒杯中溶解，絕對不可以直接在容量瓶裡溶解。')],
      action: { type: 'pour', from: 'bottle', to: 'beaker', as: 'tip' },
      effects: [
        { on: 'balance', set: { reading: '0.000' }, over: 0.1 },
        { on: 'bottle', set: { solid: 0.04 }, over: 0.6 },
        { on: 'beaker', set: { solid: 0.32, solidKind: 'powder', solidColor: C.white }, over: 0.7 },
        { on: 'balance', set: { reading: AFTER.toFixed(3) }, over: 0.1, delay: 1.5 },
      ],
      settle: 1.8,
      observe: tr('Nearly all the powder is in the beaker. A few grains cling to the bottle, which goes back on the balance.', '粉末幾乎都進了燒杯。秤量瓶上還黏著幾粒，把它放回天平上。'),
      wrong: [{ if: 'drag:bottle>vflask', say: tr('Solid poured into the narrow neck sticks there and cannot be stirred. Dissolve it in the beaker first.', '固體倒進細窄的瓶頸會卡住，而且無法攪拌。請先在燒杯中溶解。') }],
    },
    {
      title: tr('Record the mass of the bottle after tipping', '記錄倒出固體後秤量瓶的質量'),
      action: { type: 'measure', item: 'balance' },
      record: [{ label: tr('Mass of bottle after tipping', '倒出後秤量瓶的質量'), value: AFTER, unit: 'g' }],
      observe: tr('Bottle and the grains left in it: 12.826 g.', '秤量瓶與殘留的固體：12.826 g。'),
    },
    {
      title: tr('Explain weighing by difference', '說明差重法'),
      action: {
        type: 'choose',
        prompt: tr('Why is the bottle weighed again after tipping, instead of weighing the empty bottle at the start?', '為什麼是在倒出固體後再秤一次秤量瓶，而不是一開始先秤空瓶？'),
        options: [
          tr('The balance is more accurate for small masses', '天平秤較小的質量時比較準確'),
          tr('It allows for air trapped in the powder', '可以修正粉末中夾帶的空氣'),
          tr('The difference is exactly the mass that reached the beaker, whatever stays in the bottle', '不論瓶中殘留多少，兩次讀數的差恰好就是進入燒杯的質量'),
          tr('It gives the sodium carbonate time to dry', '讓碳酸鈉有時間乾燥'),
        ],
        answer: 2,
        feedback: [
          tr('The balance has the same uncertainty for both readings.', '天平兩次讀數的不確定度是一樣的。'),
          tr('Trapped air has no measurable mass here.', '夾帶的空氣在這裡沒有可測得的質量。'),
          null,
          tr('Weighing twice does not dry the solid. Think about the grains left in the bottle.', '秤兩次並不會讓固體變乾。想一想留在瓶裡的那幾粒固體。'),
        ],
      },
      explain: tr('Mass transferred = first reading − second reading. Grains left in the bottle are in both readings, so they cancel.', '轉移的質量 = 第一次讀數 − 第二次讀數。留在瓶中的固體在兩次讀數裡都有，所以會互相抵消。'),
    },
    {
      title: tr('Calculate the mass of sodium carbonate transferred', '計算轉移的碳酸鈉質量'),
      action: {
        type: 'input',
        prompt: tr('What mass of sodium carbonate went into the beaker?', '進入燒杯的碳酸鈉質量是多少？'),
        answer: (d) => d['Mass of bottle + Na2CO3'] - d['Mass of bottle after tipping'],
        tolerance: 0.002,
        unit: 'g',
        solution: tr('Mass transferred = {{FULL:3}} − 12.826 = {{mass:3}} g.', '轉移的質量 = {{FULL:3}} − 12.826 = {{mass:3}} g。'),
      },
      record: [{ label: tr('Mass of Na2CO3 transferred', '轉移的 Na2CO3 質量'), value: (v) => v.mass, unit: 'g' }],
    },
    {
      title: tr('Add about 100 mL of deionised water to the beaker', '在燒杯中加入約 100 mL 去離子水'),
      detail: tr('Use well under half the final volume, so there is plenty of room left in the flask for the rinsings.', '用水量要遠少於最終體積的一半，容量瓶才有足夠的空間容納洗液。'),
      action: { type: 'add', reagent: 'water', to: 'beaker', amount: tr('about 100 mL', '約 100 mL') },
      effects: [
        { on: 'beaker', set: { level: 0.42, color: C.water }, over: 1.2 },
        { on: 'beaker', set: { solid: 0.2, turbidity: 0.12, turbidityColor: C.white }, over: 1.6, delay: 0.6 },
      ],
      observe: tr('The powder sinks and starts to dissolve. Some is still lying on the bottom.', '粉末下沉並開始溶解，杯底還有一些沒溶完。'),
      equation: 'Na2CO3(s) -> 2Na^+(aq) + CO3^2-(aq)',
      explain: tr('Water molecules pull the ions out of the lattice. The beaker warms slightly: dissolving the anhydrous salt is exothermic.', '水分子把離子從晶格中拉出來。燒杯會稍微變熱：無水碳酸鈉溶解時放熱。'),
      micro: {
        caption: tr('In water the lattice breaks up. Each formula unit releases two `Na^+` ions and one `CO3^2-` ion.', '在水中，晶格瓦解。每一個化學式單位釋出兩個 `Na^+` 離子和一個 `CO3^2-` 離子。'),
        species: SPECIES,
        init: {},
        lattice: [{ species: 'u', rows: 2, cols: 4 }],
        rules: [{ a: 'u', out: ['na', 'na', 'c'], rate: 0.3 }],
      },
    },
    {
      title: tr('Stir with the glass rod until all the solid has dissolved', '用玻璃棒攪拌到固體完全溶解'),
      detail: tr('Leave the rod in the beaker afterwards: solution clinging to it must reach the flask too.', '攪拌後把玻璃棒留在燒杯裡：附著在棒上的溶液也必須進到容量瓶。'),
      action: { type: 'use', tool: 'glass-rod', on: 'beaker', as: 'dissolve' },
      effects: [{ on: 'beaker', set: { solid: 0, turbidity: 0 }, over: 1.6 }],
      observe: tr('A clear, colourless solution with no solid left.', '澄清無色的溶液，沒有殘留固體。'),
      wrong: [{ if: 'drag:beaker>vflask', say: tr('Undissolved solid would be left behind or block the neck. Stir until every grain has gone.', '沒溶解的固體會留在燒杯裡，或是堵住瓶頸。請攪拌到每一粒都溶解為止。') }],
    },
    {
      title: tr('Pour the solution into the 250 mL volumetric flask', '把溶液倒入 250 mL 容量瓶'),
      detail: tr('In the lab, pour down the glass rod through a funnel in the neck of the flask so that nothing runs down the outside of the beaker.', '在實驗室裡，要在瓶口放漏斗，讓溶液沿著玻璃棒流入，才不會沿著燒杯外壁流掉。'),
      action: { type: 'pour', from: 'beaker', to: 'vflask', as: 'main' },
      effects: [
        { on: 'beaker', set: { level: 0.03 }, over: 0.9 },
        { on: 'vflask', set: { level: 0.34, color: C.water }, over: 0.9 },
      ],
      observe: tr('The flask is less than half full. A film of solution is still in the beaker.', '容量瓶還不到半滿。燒杯內壁仍附著一層溶液。'),
    },
    {
      title: tr('Rinse the beaker and rod with the wash bottle', '用洗瓶沖洗燒杯和玻璃棒'),
      detail: tr('Play the jet round the inside wall of the beaker and over the glass rod.', '讓水柱沿著燒杯內壁繞一圈，並沖過玻璃棒。'),
      hints: [tr('The film left in the beaker contains sodium carbonate that you weighed. Where must it end up?', '留在燒杯裡的那層溶液含有你秤過的碳酸鈉。它最後應該到哪裡去？')],
      action: { type: 'use', tool: 'wash-bottle', on: 'beaker' },
      effects: [{ on: 'beaker', set: { level: 0.1 }, over: 0.8 }],
      observe: tr('The rinsings collect in the beaker.', '洗液聚集在燒杯底部。'),
      wrong: [{ if: 'add:water>vflask', say: tr('Not yet. First wash the film of solution left in the beaker into the flask, or some of the weighed solid is lost.', '還不行。要先把燒杯中殘留的溶液洗入容量瓶，否則會損失一部分秤好的固體。') }],
    },
    {
      title: tr('Pour the rinsings into the flask', '把洗液倒入容量瓶'),
      detail: tr('In the lab you rinse and transfer three times, then rinse the funnel too.', '在實驗室裡要沖洗並轉移三次，最後連漏斗也要沖洗。'),
      action: { type: 'pour', from: 'beaker', to: 'vflask', as: 'wash' },
      effects: [
        { on: 'beaker', set: { level: 0 }, over: 0.8 },
        { on: 'vflask', set: { level: 0.46 }, over: 0.8 },
      ],
      observe: tr('All of the weighed sodium carbonate is now in the flask.', '秤取的碳酸鈉現在全部都在容量瓶裡了。'),
    },
    {
      title: tr('Add deionised water to about 1 cm below the mark', '加去離子水到標線下方約 1 cm 處'),
      detail: tr('Swirl the flask as it fills so the solution mixes while it is still in the bulb.', '邊加水邊搖晃容量瓶，讓溶液還在瓶腹時就先混合。'),
      action: { type: 'add', reagent: 'water', to: 'vflask', amount: tr('to 1 cm below the mark', '加至標線下 1 cm') },
      effects: [
        { on: 'vflask', set: { level: 0.9, stir: 0.6 }, over: 1.6 },
        { on: 'vflask', set: { stir: 0 }, over: 0.8, delay: 1.6 },
      ],
      observe: tr('The liquid level is in the neck, just short of the graduation mark.', '液面到了瓶頸，只差一點就到標線。'),
      micro: {
        caption: tr('Making up to 250.0 mL spreads the same ions through more water: the concentration falls to its final value.', '加水至 250.0 mL 時，同樣多的離子分散在更多的水中：濃度降到最終的數值。'),
        species: SPECIES,
        init: { na: 8, c: 4 },
      },
    },
    {
      title: tr('Judge the meniscus', '判讀彎月面'),
      action: {
        type: 'choose',
        prompt: tr('How do you know when the flask is filled exactly to the mark?', '怎樣才算剛好加到標線？'),
        options: [
          tr('The bottom of the meniscus sits on the mark, viewed with your eye level with it', '視線與標線等高時，彎月面的最低點落在標線上'),
          tr('The top edge of the meniscus touches the mark, viewed from above', '由上往下看時，彎月面的上緣碰到標線'),
          tr('The liquid reaches the stopper', '液面到達瓶塞'),
          tr('The bottom of the meniscus sits on the mark, viewed from below', '由下往上看時，彎月面的最低點落在標線上'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('The edges of the meniscus climb the glass. Use its lowest point, and do not look down on it.', '彎月面的邊緣會沿著玻璃往上爬。要看它的最低點，而且不可以俯視。'),
          tr('The mark is well below the stopper.', '標線遠低於瓶塞。'),
          tr('Looking up at the mark gives a parallax error: the level would be too high.', '仰視標線會產生視差：液面會加得太高。'),
        ],
      },
      explain: tr('Viewing at eye level removes parallax error. The mark is calibrated for the bottom of the meniscus at 20 °C.', '平視可以消除視差。標線是在 20 °C 下以彎月面最低點為準校正的。'),
    },
    {
      title: tr('Add the last drops with the dropper', '用滴管加入最後幾滴'),
      detail: tr('Go one drop at a time. If the meniscus passes the mark the solution is too dilute by an unknown amount, and the only cure is to start again.', '一次只加一滴。彎月面一旦超過標線，溶液就被稀釋了，而且不知道稀釋了多少，唯一的補救方法是重新配製。'),
      action: { type: 'use', tool: 'dropper', on: 'vflask', skill: 'mark', as: 'mark' },
      effects: [{ on: 'vflask', set: { level: 1 }, over: 0.7 }],
      observe: tr('The bottom of the meniscus rests exactly on the mark.', '彎月面的最低點恰好落在標線上。'),
      wrong: [{ if: 'add:water>vflask', say: tr('Pouring from the bottle now would overshoot the mark. Add the last drops with the dropper.', '現在直接從瓶子倒水會超過標線。最後幾滴要用滴管加。') }],
    },
    {
      title: tr('Stopper the flask and invert it ten times', '塞上瓶塞，把容量瓶上下倒轉十次'),
      detail: tr('Hold the stopper in with your thumb. Until it is mixed, the solution in the neck is almost pure water.', '用拇指壓住瓶塞。混合均勻之前，瓶頸裡的液體幾乎是純水。'),
      hints: [tr('The solution was made up to the mark without mixing. Is the concentration the same everywhere in the flask?', '溶液加到標線時並沒有混合。容量瓶裡各處的濃度都一樣嗎？')],
      action: { type: 'use', tool: 'stopper', on: 'vflask' },
      effects: [
        { on: 'vflask', set: { stopper: 1 }, over: 0.2 },
        { on: 'vflask', set: { stir: 1 }, over: 0.4, delay: 0.3 },
        { on: 'vflask', set: { stir: 0 }, over: 1, delay: 2 },
      ],
      observe: tr('The solution swirls each time the flask is inverted and ends up uniform.', '每倒轉一次，溶液就翻攪一次，最後變得均勻。'),
      explain: tr('A volumetric flask has a narrow neck, so swirling alone does not mix it. Repeated inversion does.', '容量瓶的瓶頸很細，只靠搖晃無法混合均勻，要反覆倒轉才行。'),
    },
    {
      title: tr('Calculate the concentration of the solution', '計算溶液的濃度'),
      action: {
        type: 'input',
        prompt: tr('Use your two balance readings, M(`Na2CO3`) = 106.0 g mol⁻¹ and a volume of 250.0 mL. What is the concentration of the solution?', '利用兩次天平讀數、M(`Na2CO3`) = 106.0 g mol⁻¹ 以及體積 250.0 mL，算出溶液的濃度是多少？'),
        answer: (d) => (d['Mass of bottle + Na2CO3'] - d['Mass of bottle after tipping']) / M_R / 0.25,
        tolerance: 0.01,
        unit: 'mol dm^-3',
        solution: tr('Mass = {{FULL:3}} − 12.826 = {{mass:3}} g. Moles = {{mass:3}} ÷ 106.0 = {{mol:5}} mol. Concentration = {{mol:5}} ÷ 0.2500 dm³ = {{conc:4}} mol dm⁻³.', '質量 = {{FULL:3}} − 12.826 = {{mass:3}} g。莫耳數 = {{mass:3}} ÷ 106.0 = {{mol:5}} mol。濃度 = {{mol:5}} ÷ 0.2500 dm³ = {{conc:4}} mol dm⁻³。'),
      },
      record: [{ label: tr('Concentration of Na2CO3', 'Na2CO3 的濃度'), value: (v) => Number(v.conc.toFixed(4)), unit: 'mol dm^-3' }],
    },
    {
      title: tr('Think about errors', '思考誤差'),
      action: {
        type: 'choose',
        prompt: tr('A student pours the solution into the flask but forgets to rinse the beaker. How does the true concentration compare with the calculated one?', '一位同學把溶液倒入容量瓶，卻忘了沖洗燒杯。實際濃度和計算出來的濃度相比如何？'),
        options: [
          tr('It is the same: the mass was weighed correctly', '一樣：質量秤得沒有錯'),
          tr('It is higher: less water was used', '偏高：用的水比較少'),
          tr('It cannot be predicted', '無法預測'),
          tr('It is lower: some of the weighed solid never reached the flask', '偏低：有一部分秤好的固體沒有進到容量瓶'),
        ],
        answer: 3,
        feedback: [
          tr('The weighing is right, but not all of that mass is in the flask.', '秤量沒有錯，但這些質量並沒有全部進到容量瓶。'),
          tr('The flask is still made up to the same 250.0 mL.', '容量瓶仍然是加到同樣的 250.0 mL。'),
          tr('The direction of the error is certain, even if its size is not.', '誤差的大小雖然不確定，但方向是確定的。'),
          null,
        ],
      },
      explain: tr('The calculation assumes all {{mass:3}} g is in the flask. Solution left in the beaker makes the real concentration lower than the label says.', '計算時假設 {{mass:3}} g 全部都在容量瓶中。溶液留在燒杯裡，實際濃度就會比標示的低。'),
    },
  ],
  wrong: [
    { if: 'add:na2co3>vflask', say: tr('Never put the solid straight into a volumetric flask. Weigh it in the bottle and dissolve it in the beaker first.', '絕對不可以把固體直接放進容量瓶。要先用秤量瓶秤量，再在燒杯中溶解。') },
    { if: 'add:na2co3>beaker', say: tr('Weigh the solid in the weighing bottle first, so that you know the mass by difference.', '先在秤量瓶中秤量固體，才能用差重法得知質量。') },
    { if: 'add:hydrate>*', say: tr('Washing soda crystals have an uncertain water content. A primary standard needs a known formula: use the anhydrous salt.', '洗滌鹼晶體的含水量不確定。一級標準品的化學式必須確定：請使用無水碳酸鈉。') },
    { if: 'add:water>bottle', say: tr('Keep the weighing bottle dry. The solid is dissolved in the beaker.', '秤量瓶要保持乾燥。固體是在燒杯中溶解的。') },
  ],
  summary: [
    tr('Weigh by difference: mass transferred = (bottle + solid) − (bottle after tipping).', '差重法：轉移的質量 =（秤量瓶 + 固體）−（倒出後的秤量瓶）。'),
    tr('Dissolve in a beaker, then transfer **with all the rinsings** to the volumetric flask.', '先在燒杯中溶解，再**連同所有洗液**一起轉移到容量瓶。'),
    tr('Make up to the mark dropwise, with the bottom of the meniscus on the line at eye level. Overshoot means starting again.', '逐滴加水至標線，平視時彎月面的最低點要落在標線上。超過標線就得重做。'),
    tr('Stopper and invert several times: an unmixed flask is not a standard solution.', '塞上瓶塞並倒轉數次：沒有混合均勻就不算標準溶液。'),
    tr('Concentration = (mass ÷ molar mass) ÷ volume in dm³, here {{mass:3}} ÷ 106.0 ÷ 0.2500 = {{conc:4}} mol dm⁻³.', '濃度 =（質量 ÷ 莫耳質量）÷ 體積（dm³），本實驗為 {{mass:3}} ÷ 106.0 ÷ 0.2500 = {{conc:4}} mol dm⁻³。'),
  ],
  // The balance reads whatever was really put in the bottle. What the calculation cannot see is solid or
  // solution that never reached the flask, and a meniscus that is not on the mark.
  model: (m) => {
    const FULL = r3(BOTTLE + m.solid);
    const mass = r3(FULL - AFTER);
    const mol = mass / M_R;
    // almost all of the solute crosses in the first pour, the rest with the washings
    const arrived = m.tip * m.dissolve * (0.97 * m.main + 0.03 * m.wash);
    const volume = 250 + 0.13 * m.mark; // mL: each mm of the neck holds about 0.13 mL
    return { FULL, mass, mol, conc: mol / 0.25, real: (mol * arrived) / (volume / 1000), lost: 1 - arrived };
  },
  result: {
    label: tr('Concentration of the solution', '溶液的濃度'),
    unit: 'mol dm^-3',
    digits: 4,
    yours: (d) => (d['Mass of bottle + Na2CO3'] - d['Mass of bottle after tipping']) / M_R / 0.25,
    ref: (v) => v.real,
    refLabel: tr('really in the flask', '容量瓶裡實際的濃度'),
    causes: (v) => [
      v.lost > 0.001 && tr(`About ${(v.lost * 100).toFixed(0)}% of the sodium carbonate was spilled on the way to the flask. The balance cannot know that, so the label on your flask is too high.`, `約有 ${(v.lost * 100).toFixed(0)}% 的碳酸鈉在轉移到容量瓶的途中灑掉了。天平不會知道這件事，所以你標示的濃度偏高。`),
      v.mark > 0.6 && tr(`The meniscus finished ${v.mark.toFixed(1)} mm above the mark: about ${(0.13 * v.mark).toFixed(2)} mL too much water.`, `彎月面最後高於刻度線 ${v.mark.toFixed(1)} mm：大約多加了 ${(0.13 * v.mark).toFixed(2)} mL 的水。`),
      v.mark < -0.6 && tr(`The meniscus finished ${(-v.mark).toFixed(1)} mm below the mark: about ${(-0.13 * v.mark).toFixed(2)} mL too little water.`, `彎月面最後低於刻度線 ${(-v.mark).toFixed(1)} mm：大約少加了 ${(-0.13 * v.mark).toFixed(2)} mL 的水。`),
    ],
  },
  cover: 7,
});
