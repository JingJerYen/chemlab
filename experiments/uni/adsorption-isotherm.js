// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const NAOH = 0.1; // mol dm^-3, standard sodium hydroxide in the burette
const V_ACID = 50; // mL of acid shaken with the charcoal
const M_CHARCOAL = 1; // g of charcoal in each flask

const SLURRY = 'rgba(26,26,30,0.82)';

/**
 * The five flasks. Two are worked by hand (`id`), the other three are class data.
 * c = equilibrium concentration from the titre; xm = mmol of acid adsorbed per gram of charcoal.
 */
const FLASKS = [
  { c0: 0.4, name: '0.400 M', aliquot: 10, titre: 36.95 },
  { c0: 0.2, name: '0.200 M', aliquot: 10, titre: 17.8, id: 'f200', acid: 'acid200', pip: 'pip10', free: 21, held: 3 },
  { c0: 0.1, name: '0.100 M', aliquot: 25, titre: 21.05, id: 'f100', acid: 'acid100', pip: 'pip25', free: 10, held: 2 },
  { c0: 0.05, name: '0.050 M', aliquot: 25, titre: 9.7 },
  { c0: 0.025, name: '0.025 M', aliquot: 25, titre: 4.3 },
].map((f) => {
  const c = (f.titre * NAOH) / f.aliquot;
  const xm = ((f.c0 - c) * V_ACID) / M_CHARCOAL;
  return { ...f, c, xm, lx: Math.log10(c), ly: Math.log10(xm) };
});
const [F400, F200, F100, F050, F025] = FLASKS;

// Least-squares line through the log-log points, as drawn on the graph.
const N = FLASKS.length;
const mean = (k) => FLASKS.reduce((t, f) => t + f[k], 0) / N;
const GRADIENT = FLASKS.reduce((t, f) => t + (f.lx - mean('lx')) * (f.ly - mean('ly')), 0) / FLASKS.reduce((t, f) => t + (f.lx - mean('lx')) ** 2, 0);
const INTERCEPT = mean('ly') - GRADIENT * mean('lx');
const lineY = (x) => INTERCEPT + GRADIENT * x;
const P1 = { x: -1.8, y: +lineY(-1.8).toFixed(2) };
const P2 = { x: -0.4, y: +lineY(-0.4).toFixed(2) };

/** Two decimal places with a true minus sign. */
const n2 = (v) => v.toFixed(2).replace('-', '−');

const titreLabel = (f) => `Titre, ${f.name} flask`;
const cOf = (f) => (d) => (d[titreLabel(f)] * NAOH) / f.aliquot;
const xmOf = (f) => (d) => ((f.c0 - cOf(f)(d)) * V_ACID) / M_CHARCOAL;

const SPECIES = {
  c: { label: 'C', color: '#596070', r: 12 },
  ha: { label: 'HA', color: '#ff9f5a', r: 10 },
  ads: { label: 'HA*', color: '#ffd58a', r: 10 },
};

/** @returns {import('../../src/types').MicroDef} */
const surface = (f, caption) => ({
  caption,
  species: SPECIES,
  init: { ha: f.free, ads: f.held },
  sink: ['ads'],
  lattice: [{ species: 'c', rows: 2, cols: 8 }],
});

/** Rock a flask from side to side, as on a mechanical shaker. */
const rock = (id) => [6, -6, 6, -6, 6, 0].map((dx, i) => /** @type {import('../../src/types').Effect} */ ({ on: id, set: { dx }, over: 0.3, delay: 0.3 + i * 0.3, ease: 'inout' }));

/** Filter one flask, pipette an aliquot of the filtrate and titrate it. */
function analyse(f, first) {
  const big = f.aliquot === 25;
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: tr(`Filter the ${f.name} mixture`, `過濾 ${f.name} 的混合物`),
      detail: first
        ? tr('Pour it through a dry filter paper into a dry flask. Throw away the first 5 mL of filtrate: the paper itself adsorbs a little acid, and the first runnings are slightly too dilute.', '用乾燥的濾紙過濾到乾燥的錐形瓶中。最初的 5 mL 濾液要倒掉：濾紙本身會吸附少量的酸，所以最先流出的濾液濃度略為偏低。')
        : tr('Use a fresh, dry filter paper and a dry flask, and again discard the first few millilitres.', '換上新的乾燥濾紙和乾燥的錐形瓶，同樣把最初的幾毫升倒掉。'),
      action: { type: 'pour', from: f.id, to: 'filter' },
      effects: [
        { on: f.id, set: { level: 0, turbidity: 0, solid: 0, stopper: 0 }, over: 0.9 },
        { on: 'filter', set: { pour: 0.85, pourColor: SLURRY, flow: 1 }, over: 0.7 },
        { on: 'filter', set: { residue: 0.7, residueColor: C.carbon }, over: 1.4, delay: 0.5 },
        { on: 'filter', set: { pour: 0, level: 0.42, color: C.water }, over: 2, delay: 0.8 },
        { on: 'filter', set: { flow: 0 }, over: 0.3, delay: 2.9 },
      ],
      observe: tr('The charcoal stays on the paper as a black sludge. The filtrate is perfectly clear and colourless.', '活性碳留在濾紙上，成為黑色的泥狀物。濾液完全澄清無色。'),
      ...(first
        ? {}
        : {
            micro: surface(f, tr(`The ${f.name} flask at equilibrium. The solution holds half as many molecules as in the 0.200 M flask, but the surface has kept about two thirds as many: the more dilute the acid, the larger the share that is adsorbed.`, `達成平衡時的 ${f.name} 錐形瓶。溶液中的分子數只有 0.200 M 錐形瓶的一半，表面上留住的分子卻有大約三分之二：酸越稀，被吸附的比例越大。`)),
          }),
    },
    {
      title: tr(`Pipette ${f.aliquot.toFixed(1)} mL of the filtrate into the titration flask`, `用吸量管吸取 ${f.aliquot.toFixed(1)} mL 濾液，放入滴定瓶`),
      detail: big ? tr('This filtrate is more dilute, so take a larger sample.', '這份濾液比較稀，所以要取較多的量。') : tr('Rinse the pipette with a little of the filtrate first.', '先用少量濾液潤洗吸量管。'),
      hints: big ? [tr('A 10 mL sample of this filtrate would need less than 9 mL of alkali. Which pipette gives a titre large enough to measure well?', '這份濾液如果只取 10 mL，用掉的鹼液不到 9 mL。哪一支吸量管能讓滴定體積大到足以準確測量？')] : [tr('The sample comes from the clear filtrate under the funnel.', '要從漏斗下方澄清的濾液中取樣。')],
      action: { type: 'use', tool: f.pip, on: 'filter' },
      effects: [
        { on: 'filter', set: { level: big ? 0.2 : 0.33 }, over: 0.8 },
        { on: 'tf', set: { level: big ? 0.2 : 0.12, color: C.water }, over: 0.8, delay: 0.9 },
      ],
      observe: tr(`${f.aliquot.toFixed(1)} mL of colourless filtrate is in the titration flask.`, `滴定瓶中有 ${f.aliquot.toFixed(1)} mL 無色的濾液。`),
      wrong: [
        big
          ? { if: 'use:pip10>filter', say: tr('This filtrate is dilute: 10.0 mL would give a titre under 9 mL. Use the larger pipette.', '這份濾液很稀：取 10.0 mL 的話，滴定體積不到 9 mL。請用較大的吸量管。') }
          : { if: 'use:pip25>filter', say: tr('Use the 10.0 mL pipette here: 25.0 mL of this filtrate would need about 44 mL of alkali, almost the whole burette.', '這裡要用 10.0 mL 吸量管：取 25.0 mL 這份濾液，大約需要 44 mL 的鹼液，幾乎是整支滴定管的量。') },
      ],
    },
    {
      title: tr('Add 2 drops of phenolphthalein', '加入 2 滴酚酞'),
      action: { type: 'add', reagent: 'phph', to: 'tf', amount: tr('2 drops', '2 滴') },
      observe: tr('The solution stays colourless: phenolphthalein is colourless in acid.', '溶液仍然無色：酚酞在酸中是無色的。'),
      ...(first ? { explain: tr('A weak acid titrated with a strong base has its equivalence point above pH 7, inside the range where phenolphthalein changes colour (pH 8.2 to 10).', '用強鹼滴定弱酸時，當量點在 pH 7 以上，落在酚酞的變色範圍內（pH 8.2 到 10）。') } : {}),
    },
    {
      title: tr(`Titrate with 0.100 M sodium hydroxide to the first permanent pale pink`, '用 0.100 M 氫氧化鈉滴定到第一次出現不褪色的淡粉紅色'),
      detail: tr('Swirl all the time and slow to single drops when the pink flashes start to linger. Read the burette to 0.05 mL.', '全程都要搖晃；粉紅色開始褪得比較慢時，就改成一滴一滴地加。滴定管要讀到 0.05 mL。'),
      action: {
        type: 'titrate', burette: 'burette', flask: 'tf',
        model: { kind: 'ph', analyte: { pKas: [4.76], conc: f.c, volume: f.aliquot }, titrant: { type: 'strong-base', conc: NAOH } },
        indicator: { name: 'phenolphthalein' },
        recordAs: tr(titreLabel(f), `${f.name} 錐形瓶的滴定體積`),
      },
      observe: tr('One drop turns the whole solution a faint pink that lasts for 30 seconds.', '只加一滴，整杯溶液就變成極淡的粉紅色，並維持 30 秒不褪。'),
      equation: 'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
    },
  ];
  return steps;
}

export default defineExperiment({
  id: 'adsorption-isotherm',
  title: tr('Adsorption isotherm', '吸附等溫線'),
  subtitle: tr('Measure how much ethanoic acid sticks to activated charcoal and test the Freundlich equation.', '測量活性碳能吸附多少乙酸，並驗證 Freundlich 方程式。'),
  level: 'uni',
  field: 'physical',
  topics: ['equilibrium', 'titration'],
  minutes: 120,
  difficulty: 3,
  symbol: 'x/m',
  objective: tr('Shake ethanoic acid solutions of different concentrations with 1.00 g of activated charcoal, find the equilibrium concentration of each by titration, and plot log(x/m) against log c to find the constants of the Freundlich isotherm.', '把不同濃度的乙酸溶液分別與 1.00 g 活性碳一起振盪，用滴定求出各自的平衡濃度，再以 log(x/m) 對 log c 作圖，求出 Freundlich 等溫線的常數。'),
  theory: [
    tr('**Adsorption** is the build-up of molecules on a surface. Activated charcoal is riddled with fine pores and has an internal surface of around 1000 m² per gram, so it takes up measurable amounts of ethanoic acid from water. The molecules are held by weak intermolecular forces (physisorption) and the process is reversible: at equilibrium, molecules land on the surface and leave it at the same rate.', '**吸附**是指分子在表面上聚集。活性碳內部布滿細小的孔隙，每克的內表面積約 1000 m²，所以能從水中吸附可以測得出來的乙酸。分子是靠微弱的分子間作用力附著在表面上（物理吸附），這個過程是可逆的：達成平衡時，分子附著到表面和離開表面的速率相等。'),
    tr('The amount adsorbed is found by difference. If 50.0 mL of acid falls from concentration c₀ to c, the amount removed is x = (c₀ − c) × 50.0 mmol (with c in mol dm⁻³). Dividing by the mass of charcoal m gives x/m, the amount adsorbed per gram.', '吸附量是用差值求出的。如果 50.0 mL 酸的濃度從 c₀ 降到 c，被移走的量就是 x = (c₀ − c) × 50.0 mmol（c 的單位是 mol dm⁻³）。除以活性碳的質量 m，就得到 x/m，也就是每克活性碳的吸附量。'),
    tr('A plot of x/m against the equilibrium concentration c at constant temperature is an **adsorption isotherm**. For many solutions it fits the empirical **Freundlich equation**, x/m = k c^(1/n), with 1/n between 0 and 1. Taking logarithms gives log(x/m) = log k + (1/n) log c: a straight line of gradient 1/n and intercept log k.', '在定溫下，以 x/m 對平衡濃度 c 作圖，所得的曲線就是**吸附等溫線**。許多溶液的數據符合經驗式 **Freundlich 方程式**：x/m = k c^(1/n)，其中 1/n 介於 0 和 1 之間。取對數後得到 log(x/m) = log k + (1/n) log c：這是一條直線，斜率為 1/n，截距為 log k。'),
    tr('Because 1/n is less than 1 the isotherm curves over: doubling the concentration less than doubles the amount adsorbed, since the best sites on the surface fill first. The Freundlich equation does not predict a final saturation of the surface; the Langmuir isotherm, which assumes a single layer on identical sites, does.', '因為 1/n 小於 1，等溫線會逐漸變平：濃度加倍時，吸附量增加不到一倍，因為表面上最好的位置會先被占滿。Freundlich 方程式並不預測表面最後會達到飽和；Langmuir 等溫線假設相同的位置上只吸附單一分子層，才會預測飽和。'),
  ],
  equations: [
    'CH3COOH(aq) <=> CH3COOH(ads)',
    'CH3COOH(aq) + NaOH(aq) -> CH3COONa(aq) + H2O(l)',
  ],
  safety: [
    tr('Ethanoic acid at these concentrations and 0.100 M sodium hydroxide can irritate the eyes and skin. Wear goggles and rinse splashes away with water.', '這些濃度的乙酸和 0.100 M 氫氧化鈉會刺激眼睛和皮膚。要戴護目鏡，被濺到時用水沖洗。'),
    tr('Activated charcoal is a fine dust that spreads easily and should not be breathed in. Transfer it gently and wipe up spills with a damp cloth.', '活性碳是容易飛散的細粉，不可吸入。轉移時動作要輕，灑出來的粉末用濕布擦掉。'),
    tr('Phenolphthalein indicator is dissolved in ethanol, which is flammable. Keep the bottle away from flames.', '酚酞指示劑是溶在乙醇中的，而乙醇易燃。瓶子要遠離火焰。'),
    tr('Fill the burette below eye level, using a small funnel, and remove the funnel before titrating.', '裝填滴定管時，管口要低於眼睛的高度，並使用小漏斗；滴定前要把漏斗取下。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'acid200', name: tr('Ethanoic acid', '乙酸'), formula: 'CH3COOH', conc: '0.200 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'acid100', name: tr('Ethanoic acid', '乙酸'), formula: 'CH3COOH', conc: '0.100 M', color: C.acid, form: 'solution' },
    { id: 'phph', name: tr('Phenolphthalein', '酚酞'), color: 'rgba(240,240,240,0.5)', form: 'drops', hazards: ['flammable'] },
    { id: 'mo', name: tr('Methyl orange', '甲基橙'), color: 'rgba(240,150,40,0.7)', form: 'drops' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [
    { id: 'pip10', name: tr('10.0 mL pipette', '10.0 mL 吸量管'), icon: 'pipette' },
    { id: 'pip25', name: tr('25.0 mL pipette', '25.0 mL 吸量管'), icon: 'pipette' },
  ],
  scene: [
    { id: 'f200', kind: 'flask', x: 110, scale: 0.85, label: tr('0.200 M flask', '0.200 M 錐形瓶'), state: { solid: 0.3, solidKind: 'powder', solidColor: C.carbon } },
    { id: 'f100', kind: 'flask', x: 250, scale: 0.85, label: tr('0.100 M flask', '0.100 M 錐形瓶'), state: { solid: 0.3, solidKind: 'powder', solidColor: C.carbon } },
    { id: 'filter', kind: 'filtration', x: 420, label: tr('Filter', '過濾') },
    { id: 'burette', kind: 'burette', x: 630, label: '0.100 M NaOH', state: { level: 1, color: C.base } },
    { id: 'tf', kind: 'flask', x: 630, label: tr('Titration flask', '滴定瓶') },
  ],
  micro: {
    caption: tr('The surface of a charcoal pore: a sheet of carbon atoms with nothing on it yet.', '活性碳孔隙的表面：一層碳原子，上面還沒有任何分子。'),
    species: SPECIES,
    init: {},
    lattice: [{ species: 'c', rows: 2, cols: 8 }],
  },
  steps: [
    {
      title: tr('Pipette 50.0 mL of 0.200 M ethanoic acid into the first flask', '用吸量管吸取 50.0 mL 0.200 M 乙酸，放入第一個錐形瓶'),
      detail: tr('Each flask already holds 1.00 g of activated charcoal, weighed to 0.01 g. The volume and concentration of the acid must be known exactly, because the amount adsorbed is found from a small difference.', '每個錐形瓶中都已裝有 1.00 g 活性碳，質量秤到 0.01 g。酸的體積和濃度都必須準確知道，因為吸附量是由很小的差值求出的。'),
      action: { type: 'add', reagent: 'acid200', to: 'f200', amount: '50.0 mL', mode: 'pipette' },
      effects: [
        { on: 'f200', set: { level: 0.42, color: 'rgba(60,60,66,0.5)', turbidity: 0.6, turbidityColor: C.carbon }, over: 1.2 },
      ],
      observe: tr('The charcoal swirls up into the liquid and turns it black. A few bubbles of air escape from the pores.', '活性碳被沖起來，在液體中翻騰，把液體染成黑色。孔隙中冒出幾個空氣泡。'),
      micro: {
        caption: tr('Before shaking: ethanoic acid molecules (HA) are all in solution. Water molecules are not shown.', '振盪之前：乙酸分子（HA）全都在溶液中。圖中沒有畫出水分子。'),
        species: SPECIES,
        init: { ha: 24 },
        lattice: [{ species: 'c', rows: 2, cols: 8 }],
      },
    },
    {
      title: tr('Pipette 50.0 mL of 0.100 M ethanoic acid into the second flask', '用吸量管吸取 50.0 mL 0.100 M 乙酸，放入第二個錐形瓶'),
      detail: tr('Three more flasks, with 0.400 M, 0.050 M and 0.025 M acid, are being run by the group at the next bench.', '另外三瓶裝的是 0.400 M、0.050 M 和 0.025 M 的酸，由隔壁實驗桌的小組負責。'),
      action: { type: 'add', reagent: 'acid100', to: 'f100', amount: '50.0 mL', mode: 'pipette' },
      effects: [
        { on: 'f100', set: { level: 0.42, color: 'rgba(60,60,66,0.5)', turbidity: 0.6, turbidityColor: C.carbon }, over: 1.2 },
      ],
      observe: tr('A second black suspension. Both flasks hold the same mass of charcoal and the same volume of liquid.', '第二瓶黑色的懸浮液。兩個錐形瓶中活性碳的質量相同，液體的體積也相同。'),
    },
    {
      title: tr('Predict how the amount adsorbed depends on concentration', '預測吸附量與濃度的關係'),
      action: {
        type: 'choose',
        prompt: tr('The first flask holds acid at twice the concentration of the second. How will the amounts of acid adsorbed by the 1.00 g of charcoal compare?', '第一個錐形瓶中酸的濃度是第二個的兩倍。這兩瓶中，1.00 g 活性碳吸附的酸量相比會如何？'),
        options: [
          tr('The same in both: a gram of charcoal has a fixed capacity', '兩瓶相同：一克活性碳的吸附容量是固定的'),
          tr('Exactly twice as much in the first flask', '第一瓶剛好是兩倍'),
          tr('More in the first flask, but less than twice as much', '第一瓶較多，但不到兩倍'),
          tr('Less in the first flask: concentrated acid blocks the pores', '第一瓶較少：濃的酸會堵住孔隙'),
        ],
        answer: 2,
        feedback: [tr('The surface is far from full at these concentrations, so the amount held still depends on how often molecules arrive.', '在這些濃度下，表面離占滿還很遠，所以吸附量仍然取決於分子抵達表面的頻率。'), tr('That would be true if every site on the surface were equally good and almost all were empty. A real charcoal surface is not like that.', '如果表面上每個位置都一樣好，而且幾乎全是空的，才會是這樣。真實的活性碳表面並非如此。'), null, tr('More molecules in solution means more landing on the surface, not fewer.', '溶液中的分子越多，落到表面上的分子就越多，而不是越少。')],
      },
      explain: tr('A higher concentration pushes the equilibrium `CH3COOH(aq) <=> CH3COOH(ads)` towards the surface. But the most strongly binding sites fill first, so each further increase in concentration adds less.', '濃度較高時，平衡 `CH3COOH(aq) <=> CH3COOH(ads)` 向表面一方移動。但是結合力最強的位置會先被占滿，所以濃度每再增加一些，所增加的吸附量就越來越少。'),
    },
    {
      title: tr('Stopper both flasks and shake them for 30 minutes at 25 °C', '把兩個錐形瓶塞上塞子，在 25 °C 下振盪 30 分鐘'),
      detail: tr('A mechanical shaker in a thermostat bath is best. All the flasks must be at the same temperature: adsorption is exothermic, so less is adsorbed when it is warmer. That is why the result is called an isotherm.', '最好用放在恆溫槽中的振盪器。所有錐形瓶的溫度必須相同：吸附是放熱的，所以溫度較高時吸附量較少。這就是結果稱為「等溫線」的原因。'),
      action: { type: 'wait', label: tr('Shake for 30 minutes', '振盪 30 分鐘') },
      effects: [
        { on: 'f200', set: { stopper: 1 }, over: 0.2 },
        { on: 'f100', set: { stopper: 1 }, over: 0.2 },
        { on: 'f200', set: { turbidity: 1, solid: 0.12, color: SLURRY, stir: 1 }, over: 1.2, delay: 0.3 },
        { on: 'f100', set: { turbidity: 1, solid: 0.12, color: SLURRY, stir: 1 }, over: 1.2, delay: 0.3 },
        { on: 'f200', set: { stir: 0 }, over: 0.8, delay: 2.2 },
        { on: 'f100', set: { stir: 0 }, over: 0.8, delay: 2.2 },
        ...rock('f200'),
        ...rock('f100'),
      ],
      observe: tr('The charcoal is spread evenly through each flask as an inky black suspension.', '活性碳均勻分散在每個錐形瓶中，成為墨黑色的懸浮液。'),
      explain: tr('Shaking brings fresh solution to the charcoal until adsorption and desorption balance. After that the concentration of acid left in solution no longer changes.', '振盪使新的溶液不斷接觸活性碳，直到吸附和脫附達成平衡。之後留在溶液中的酸濃度就不再改變。'),
      micro: surface(F200, tr('At equilibrium in the 0.200 M flask. Some molecules (HA*) are held on the carbon surface; most are still in solution. Molecules keep landing and leaving at equal rates.', '0.200 M 錐形瓶達成平衡時。有些分子（HA*）附著在碳的表面上，大部分仍在溶液中。分子不斷以相同的速率附著和離開。')),
    },
    ...analyse(F200, true),
    {
      title: tr('Rinse the titration flask and set up for the second filtrate', '沖洗滴定瓶，準備處理第二份濾液'),
      detail: tr('Click the titration flask. Empty it and rinse it with deionised water (a wet titration flask does no harm). Fit a fresh, dry filter paper over a clean, dry receiver, and refill the burette to the zero mark.', '點一下滴定瓶。把它倒空並用去離子水沖洗（滴定瓶是濕的沒有關係）。在乾淨、乾燥的承接瓶上換一張新的乾燥濾紙，並把滴定管重新裝到零刻度。'),
      action: { type: 'tap', item: 'tf' },
      effects: [
        { on: 'tf', set: { level: 0, color: C.water }, over: 0.8 },
        { on: 'filter', set: { level: 0, residue: 0 }, over: 0.8 },
        { on: 'burette', set: { level: 1 }, over: 1, delay: 0.5 },
      ],
      observe: tr('The titration flask and the filter are clean, and the burette reads 0.00 mL again.', '滴定瓶和過濾裝置都已清洗乾淨，滴定管的讀數回到 0.00 mL。'),
    },
    ...analyse(F100, false),
    {
      title: tr('Calculate the equilibrium concentration in the 0.200 M flask', '計算 0.200 M 錐形瓶中的平衡濃度'),
      action: {
        type: 'input',
        prompt: tr('Use your titre for the 0.200 M flask: 10.0 mL of filtrate against 0.100 M NaOH. What concentration of ethanoic acid, c, was left in solution?', '利用 0.200 M 錐形瓶的滴定體積：10.0 mL 濾液用 0.100 M NaOH 滴定。留在溶液中的乙酸濃度 c 是多少？'),
        answer: cOf(F200),
        tolerance: 0.01,
        unit: 'mol dm^-3',
        solution: tr(`The acid and alkali react 1 : 1, so c × 10.0 = 0.100 × titre. For a titre of ${F200.titre.toFixed(2)} mL, c = 0.100 × ${F200.titre.toFixed(2)} ÷ 10.0 = ${F200.c.toFixed(4)} mol dm⁻³.`, `酸和鹼以 1 : 1 反應，所以 c × 10.0 = 0.100 × 滴定體積。滴定體積為 ${F200.titre.toFixed(2)} mL 時，c = 0.100 × ${F200.titre.toFixed(2)} ÷ 10.0 = ${F200.c.toFixed(4)} mol dm⁻³。`),
      },
    },
    {
      title: tr('Calculate x/m for the 0.200 M flask', '計算 0.200 M 錐形瓶的 x/m'),
      detail: tr('x is the amount of acid that left the solution; m is the mass of charcoal, 1.00 g.', 'x 是離開溶液的酸量；m 是活性碳的質量，1.00 g。'),
      action: {
        type: 'input',
        prompt: tr('The concentration fell from 0.200 mol dm⁻³ to c in 50.0 mL of solution. How many millimoles of acid were adsorbed per gram of charcoal?', '50.0 mL 溶液的濃度從 0.200 mol dm⁻³ 降到 c。每克活性碳吸附了多少毫莫耳的酸？'),
        answer: xmOf(F200),
        tolerance: 0.04,
        unit: 'mmol g^-1',
        solution: tr(`x = (0.200 − ${F200.c.toFixed(4)}) × 50.0 = ${(F200.c0 - F200.c).toFixed(4)} × 50.0 = ${F200.xm.toFixed(2)} mmol, on 1.00 g of charcoal, so x/m = ${F200.xm.toFixed(2)} mmol g⁻¹. Only about ${(((F200.c0 - F200.c) / F200.c0) * 100).toFixed(0)} % of the acid was adsorbed, which is why both concentrations must be known accurately.`, `x = (0.200 − ${F200.c.toFixed(4)}) × 50.0 = ${(F200.c0 - F200.c).toFixed(4)} × 50.0 = ${F200.xm.toFixed(2)} mmol，吸附在 1.00 g 活性碳上，所以 x/m = ${F200.xm.toFixed(2)} mmol g⁻¹。只有大約 ${(((F200.c0 - F200.c) / F200.c0) * 100).toFixed(0)} % 的酸被吸附，所以兩個濃度都必須準確知道。`),
      },
      explain: tr(`Worked the same way, your 0.100 M flask (25.0 mL of filtrate, ${F100.titre.toFixed(2)} mL of alkali) gives c = ${F100.c.toFixed(4)} mol dm⁻³ and x/m = ${F100.xm.toFixed(2)} mmol g⁻¹. The other three flasks are in the Data tab, and the Graph tab shows log(x/m) against log c for all five.`, `用同樣的方法，你的 0.100 M 錐形瓶（25.0 mL 濾液，${F100.titre.toFixed(2)} mL 鹼液）得到 c = ${F100.c.toFixed(4)} mol dm⁻³，x/m = ${F100.xm.toFixed(2)} mmol g⁻¹。另外三瓶的結果在**數據**分頁，**圖表**分頁則顯示全部五瓶的 log(x/m) 對 log c 作圖。`),
      record: [
        ...[F400, F050, F025].flatMap((f) => [
          { label: tr(`c, ${f.name} flask (class data)`, `c，${f.name} 錐形瓶（班級數據）`), value: +f.c.toFixed(4), unit: 'mol dm^-3' },
          { label: tr(`x/m, ${f.name} flask (class data)`, `x/m，${f.name} 錐形瓶（班級數據）`), value: +f.xm.toFixed(2), unit: 'mmol g^-1' },
        ]),
      ],
      graph: {
        title: tr('Freundlich plot', 'Freundlich 作圖'),
        xLabel: tr('log₁₀(c / mol dm⁻³)', 'log₁₀(c / mol dm⁻³)'),
        yLabel: tr('log₁₀(x/m)', 'log₁₀(x/m)'),
        xRange: [-2, -0.2],
        yRange: [-0.5, 0.3],
        series: [{ points: FLASKS.map((f) => /** @type {[number, number]} */ ([+f.lx.toFixed(3), +f.ly.toFixed(3)])), mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Interpret the graph', '解讀圖形'),
      action: {
        type: 'choose',
        prompt: tr('The five points of log(x/m) against log c lie close to a straight line. What does that show?', 'log(x/m) 對 log c 作圖的五個點都很接近一條直線。這說明了什麼？'),
        options: [
          tr('The amount adsorbed is directly proportional to the concentration', '吸附量與濃度成正比'),
          tr('The results fit the Freundlich equation, x/m = k c^(1/n)', '結果符合 Freundlich 方程式 x/m = k c^(1/n)'),
          tr('The charcoal surface is saturated with acid', '活性碳的表面已被酸占滿而達到飽和'),
          tr('Adsorption does not depend on concentration', '吸附量與濃度無關'),
        ],
        answer: 1,
        feedback: [tr('Direct proportion would also give a straight log-log line, but with a gradient of exactly 1. Look at how steep this one is.', '成正比時，雙對數圖也是一條直線，但斜率剛好是 1。看看這條線有多陡。'), null, tr('If the surface were saturated, x/m would stop rising and the line would be flat.', '如果表面已經飽和，x/m 就不會再增加，圖線會是水平的。'), tr('Then x/m would be the same in every flask and the line would be horizontal.', '那樣的話，每個錐形瓶的 x/m 都相同，圖線會是水平的。')],
      },
      explain: tr('Taking logs of x/m = k c^(1/n) gives log(x/m) = log k + (1/n) log c, the equation of a straight line. The scatter is largest at the dilute end, where the titres are small.', '對 x/m = k c^(1/n) 取對數，得到 log(x/m) = log k + (1/n) log c，這是直線的方程式。濃度低的一端滴定體積小，所以數據點最分散。'),
    },
    {
      title: tr('Find 1/n from the gradient', '由斜率求出 1/n'),
      action: {
        type: 'input',
        prompt: tr(`The fitted line passes through (${n2(P1.x)}, ${n2(P1.y)}) and (${n2(P2.x)}, ${n2(P2.y)}). What is its gradient, 1/n?`, `最適直線通過 (${n2(P1.x)}, ${n2(P1.y)}) 和 (${n2(P2.x)}, ${n2(P2.y)})。它的斜率 1/n 是多少？`),
        answer: (P2.y - P1.y) / (P2.x - P1.x),
        tolerance: 0.05,
        solution: tr(`Gradient = (${n2(P2.y)} − (${n2(P1.y)})) ÷ (${n2(P2.x)} − (${n2(P1.x)})) = ${n2(P2.y - P1.y)} ÷ ${n2(P2.x - P1.x)} = ${n2((P2.y - P1.y) / (P2.x - P1.x))}, so 1/n = ${n2(GRADIENT)} and n = ${(1 / GRADIENT).toFixed(1)}. The intercept at log c = 0 is ${n2(INTERCEPT)}, so k = 10^${n2(INTERCEPT)} = ${Math.pow(10, INTERCEPT).toFixed(1)} mmol g⁻¹ (with c in mol dm⁻³).`, `斜率 = (${n2(P2.y)} − (${n2(P1.y)})) ÷ (${n2(P2.x)} − (${n2(P1.x)})) = ${n2(P2.y - P1.y)} ÷ ${n2(P2.x - P1.x)} = ${n2((P2.y - P1.y) / (P2.x - P1.x))}，所以 1/n = ${n2(GRADIENT)}，n = ${(1 / GRADIENT).toFixed(1)}。log c = 0 處的截距為 ${n2(INTERCEPT)}，所以 k = 10^${n2(INTERCEPT)} = ${Math.pow(10, INTERCEPT).toFixed(1)} mmol g⁻¹（c 的單位是 mol dm⁻³）。`),
      },
    },
    {
      title: tr('Explain what 1/n means', '解釋 1/n 的意義'),
      action: {
        type: 'choose',
        prompt: tr('1/n is well below 1. What does that mean for the fraction of the acid that charcoal removes from solution?', '1/n 遠小於 1。就活性碳從溶液中移除的酸所占的比例來說，這代表什麼？'),
        options: [
          tr('The same fraction is removed whatever the concentration', '不論濃度多少，移除的比例都相同'),
          tr('A larger fraction is removed from concentrated solutions', '濃溶液中被移除的比例較大'),
          tr('No acid at all is removed below a threshold concentration', '濃度低於某個門檻時，完全不會移除任何酸'),
          tr('A larger fraction is removed from dilute solutions', '稀溶液中被移除的比例較大'),
        ],
        answer: 3,
        feedback: [tr('That would need x/m to be proportional to c, a gradient of 1.', '那樣的話 x/m 要與 c 成正比，也就是斜率為 1。'), tr('Compare the two flasks you ran: which lost the bigger share of its acid?', '比較你做的那兩瓶：哪一瓶失去的酸所占的比例較大？'), tr('The Freundlich equation has no threshold: x/m falls smoothly towards zero with c.', 'Freundlich 方程式中沒有門檻：x/m 隨著 c 平滑地趨近於零。'), null],
      },
      explain: tr(`In your flasks, ${(((F200.c0 - F200.c) / F200.c0) * 100).toFixed(0)} % of the acid was adsorbed from the 0.200 M solution but ${(((F100.c0 - F100.c) / F100.c0) * 100).toFixed(0)} % from the 0.100 M solution, and the class found ${(((F025.c0 - F025.c) / F025.c0) * 100).toFixed(0)} % at 0.025 M. This is why charcoal filters are so good at stripping traces of organic impurities from water and air.`, `在你的兩瓶中，0.200 M 溶液有 ${(((F200.c0 - F200.c) / F200.c0) * 100).toFixed(0)} % 的酸被吸附，0.100 M 溶液則有 ${(((F100.c0 - F100.c) / F100.c0) * 100).toFixed(0)} %；班上其他組在 0.025 M 時測得 ${(((F025.c0 - F025.c) / F025.c0) * 100).toFixed(0)} %。這就是活性碳濾材很擅長除去水和空氣中微量有機雜質的原因。`),
    },
  ],
  wrong: [
    { if: 'add:mo>*', say: tr('Methyl orange changes colour at about pH 4, long before a weak acid has been neutralised. Which indicator changes above pH 8?', '甲基橙大約在 pH 4 變色，這時弱酸離完全中和還很遠。哪一種指示劑在 pH 8 以上才變色？') },
    { if: 'add:water>*', say: tr('Extra water would change the concentration and volume of the acid, and with them the amount adsorbed. Add only the pipetted acid.', '多加水會改變酸的濃度和體積，吸附量也會跟著改變。只加入用吸量管量取的酸。') },
    { if: 'add:acid*>*', say: tr('Each flask gets one 50.0 mL portion of its own acid: 0.200 M in the first flask, 0.100 M in the second.', '每個錐形瓶只加一份 50.0 mL 自己的酸：第一瓶加 0.200 M，第二瓶加 0.100 M。') },
    { if: 'use:pip*>f200', say: tr('The suspension cannot be titrated with charcoal in it: the black solid hides the end point and keeps hold of its acid. Filter first, then pipette the clear filtrate.', '懸浮液中還有活性碳時不能滴定：黑色固體會遮住終點，而且仍吸附著酸。要先過濾，再用吸量管吸取澄清的濾液。') },
    { if: 'use:pip*>f100', say: tr('The suspension cannot be titrated with charcoal in it: the black solid hides the end point and keeps hold of its acid. Filter first, then pipette the clear filtrate.', '懸浮液中還有活性碳時不能滴定：黑色固體會遮住終點，而且仍吸附著酸。要先過濾，再用吸量管吸取澄清的濾液。') },
  ],
  summary: [
    tr('The amount adsorbed is found by difference: x = (c₀ − c) × V, with c measured by titrating the filtrate. Divide by the mass of charcoal to get x/m.', '吸附量是用差值求出的：x = (c₀ − c) × V，其中 c 由滴定濾液測得。除以活性碳的質量就得到 x/m。'),
    tr('The data fit the Freundlich isotherm x/m = k c^(1/n): log(x/m) against log c is a straight line of gradient 1/n and intercept log k.', '數據符合 Freundlich 等溫線 x/m = k c^(1/n)：log(x/m) 對 log c 作圖是一條直線，斜率為 1/n，截距為 log k。'),
    tr(`Here 1/n was about ${GRADIENT.toFixed(2)}: doubling the concentration raises the amount adsorbed by a factor of only 2^${GRADIENT.toFixed(2)}, about ${Math.pow(2, GRADIENT).toFixed(1)}.`, `本實驗的 1/n 約為 ${GRADIENT.toFixed(2)}：濃度加倍時，吸附量只增為 2^${GRADIENT.toFixed(2)} 倍，約 ${Math.pow(2, GRADIENT).toFixed(1)} 倍。`),
    tr('Charcoal removes a larger fraction of the solute from dilute solutions, which makes it an effective purifier.', '活性碳從稀溶液中移除溶質的比例較大，因此是很有效的淨化材料。'),
    tr('Keep the temperature constant, use dry filter paper and flasks, and discard the first runnings of filtrate.', '溫度要保持固定，使用乾燥的濾紙和錐形瓶，並倒掉最初流出的濾液。'),
  ],
  cover: 5,
});
