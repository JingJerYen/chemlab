// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const SPOT = '#d6d6d0'; // the compounds are colourless in daylight; the engine draws the spots dark under the UV lamp
const RF = { aspirin: 0.65, paracetamol: 0.4, caffeine: 0.15 };
const FRONT_MM = 60;
const mm = (rf) => Math.round(rf * FRONT_MM);

/** One step: spot a sample on its lane with its own capillary. */
function spot(tool, lane, what, label, extra = {}, dabs = 2) {
  return {
    title: tr(`Spot ${what} on lane ${lane}`, `在 ${lane} 道點上${what}`),
    detail: tr('Touch the capillary to the baseline for an instant so that the spot is no more than 2 mm across. Let it dry, then touch again once or twice.', '用毛細管在起始線上輕點一下就移開，讓斑點的直徑不超過 2 mm。等它乾了以後，再點一到兩次。'),
    action: /** @type {const} */ ({ type: 'use', tool, on: 'plate', lane, dabs }),
    effects: [{ on: 'plate', set: { label } }, { sfx: /** @type {const} */ ('drop') }],
    observe: tr('A small damp spot that dries in seconds and leaves nothing visible in daylight.', '出現一個小小的濕點，幾秒內就乾了，在日光下看不出任何痕跡。'),
    ...extra,
  };
}

export default defineExperiment({
  id: 'tlc-analgesics',
  title: tr('TLC of analgesics', '止痛藥的薄層層析'),
  subtitle: tr('Identify the active ingredients of a painkiller tablet from Rf values on a silica plate.', '利用矽膠片上的 Rf 值，鑑定止痛藥錠中的有效成分。'),
  level: 'uni',
  field: 'organic',
  topics: ['separation', 'qualitative-analysis'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Rf',
  objective: tr('Run a thin-layer chromatogram of aspirin, paracetamol, caffeine and an extract of an unknown tablet, visualise the spots under ultraviolet light, calculate Rf values and identify the components of the tablet.', '對阿斯匹靈、乙醯胺酚、咖啡因和未知藥錠的萃取液進行薄層層析，在紫外光下觀察斑點，計算 Rf 值，並鑑定藥錠的成分。'),
  theory: [
    tr('In **thin-layer chromatography** (TLC) a solvent, the mobile phase, climbs a thin layer of silica gel, the stationary phase, by capillary action. Each compound in a spot is carried along by the solvent but also sticks (is **adsorbed**) to the silica surface.', '**薄層層析**（TLC）中，溶劑（移動相）靠毛細作用沿著一層薄薄的矽膠（固定相）往上爬。斑點中的每種化合物一方面被溶劑帶著走，一方面又會附著（被**吸附**）在矽膠表面。'),
    tr('Silica is covered in polar Si-OH groups. The more strongly a compound hydrogen-bonds to them, the more time it spends stuck and the shorter the distance it travels. With ethyl ethanoate as the solvent, caffeine is held most strongly and aspirin least.', '矽膠表面佈滿極性的 Si-OH 基。化合物與這些基團形成的氫鍵越強，停留在表面的時間就越長，移動的距離也就越短。以乙酸乙酯為溶劑時，咖啡因被吸附得最牢，阿斯匹靈最弱。'),
    tr('The **retardation factor** is Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the baseline. On the same plate, in the same solvent, a compound always has the same Rf, so an unknown is identified by comparing its spots with reference compounds run alongside it.', '**滯留因子**的定義是 Rf = 斑點移動的距離 ÷ 溶劑前緣移動的距離，兩者都從起始線量起。在同一片 TLC 片、同一種溶劑中，同一種化合物的 Rf 值固定不變，所以只要把未知物的斑點與同時展開的標準品比較，就能鑑定未知物。'),
    tr('These compounds are colourless, but their aromatic rings absorb ultraviolet light. The plate contains a dye that glows green at 254 nm, so each compound shows as a dark spot where it blocks the light.', '這些化合物都沒有顏色，但它們的芳香環會吸收紫外光。TLC 片含有螢光劑，在 254 nm 的光照射下會發出綠光；化合物所在的位置因為擋住了光，就顯現為暗色斑點。'),
  ],
  equations: [],
  safety: [
    tr('Ethyl ethanoate is highly flammable and its vapour irritates the eyes: keep the tank covered, work in a fume hood and have no flames nearby.', '乙酸乙酯極易燃，蒸氣會刺激眼睛：展開槽要蓋好，在抽氣櫃中操作，附近不可有火焰。'),
    tr('Ultraviolet light at 254 nm damages eyes and skin: never look into the lamp and keep hands out of the beam.', '254 nm 的紫外光會傷害眼睛和皮膚：絕對不可直視燈管，手也不要伸到光線下。'),
    tr('Capillary tubes are fragile: put used ones in the glass bin.', '毛細管易碎：用過的毛細管要丟進玻璃回收桶。'),
    tr('Never taste laboratory samples, even if they come from medicines.', '絕對不可以嚐實驗室裡的樣品，即使它來自藥品也一樣。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'ethanol', name: tr('Ethanol', '乙醇'), formula: 'C2H5OH', color: C.water, form: 'liquid', hazards: ['flammable'] },
    { id: 'eluent', name: tr('Ethyl ethanoate', '乙酸乙酯'), formula: 'CH3COOC2H5', color: C.ether, form: 'liquid', hazards: ['flammable', 'irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [
    'pencil',
    { id: 'pen', name: tr('Ballpoint pen', '原子筆'), icon: 'pencil' },
    { id: 'cap-a', name: tr('Capillary: aspirin', '毛細管：阿斯匹靈'), icon: 'capillary' },
    { id: 'cap-p', name: tr('Capillary: paracetamol', '毛細管：乙醯胺酚'), icon: 'capillary' },
    { id: 'cap-c', name: tr('Capillary: caffeine', '毛細管：咖啡因'), icon: 'capillary' },
    { id: 'cap-x', name: tr('Capillary: tablet X', '毛細管：藥錠 X'), icon: 'capillary' },
    'lid',
    'uv-lamp',
  ],
  scene: [
    { id: 'vial', kind: 'vial', x: 120, scale: 1.3, label: tr('Crushed tablet X', '磨碎的藥錠 X'), state: { solid: 0.4, solidKind: 'powder', solidColor: C.white } },
    {
      id: 'plate', kind: 'paper', x: 270, scale: 1.5, label: tr('TLC plate', 'TLC 片'), state: { ruled: 0 },
      props: {
        plate: true, uv: true,
        spots: [
          { x: -1, color: SPOT, rf: RF.aspirin, label: 'A' },
          { x: -0.34, color: SPOT, rf: RF.paracetamol, label: 'P' },
          { x: 0.34, color: SPOT, rf: RF.caffeine, label: 'C' },
          { x: 1, parts: [{ color: SPOT, rf: RF.paracetamol }, { color: SPOT, rf: RF.caffeine }], label: 'X' },
        ],
      },
    },
    { id: 'tank', kind: 'beaker', x: 470, scale: 1.6, label: tr('Developing tank', '展開槽') },
  ],
  micro: {
    caption: tr('Molecules hop between the moving solvent and the silica surface. Caffeine (Caf) spends most of its time stuck to the surface, aspirin (Asp) least, so aspirin is carried furthest.', '分子在流動的溶劑與矽膠表面之間來回跳動。咖啡因（Caf）大部分時間都附著在表面上，阿斯匹靈（Asp）附著的時間最短，所以被帶得最遠。'),
    medium: 'none',
    species: {
      asp: { label: 'Asp', color: '#ff8f6b', r: 13 },
      par: { label: 'Par', color: '#6fb8ff', r: 13 },
      caf: { label: 'Caf', color: '#b48cf0', r: 13 },
      aspS: { label: 'Asp', color: '#a8644f', r: 13 },
      parS: { label: 'Par', color: '#4f7fae', r: 13 },
      cafS: { label: 'Caf', color: '#7b62a6', r: 13 },
      si: { label: 'SiOH', color: '#e4e2d6', r: 12 },
    },
    init: { asp: 5, par: 5, caf: 5 },
    lattice: [{ species: 'si', rows: 1, cols: 9, at: 'bottom' }],
    rules: [
      { a: 'asp', out: ['aspS'], rate: 0.25 },
      { a: 'aspS', out: ['asp'], rate: 0.9 },
      { a: 'par', out: ['parS'], rate: 0.5 },
      { a: 'parS', out: ['par'], rate: 0.45 },
      { a: 'caf', out: ['cafS'], rate: 0.9 },
      { a: 'cafS', out: ['caf'], rate: 0.2 },
    ],
    sink: ['aspS', 'parS', 'cafS'],
  },
  steps: [
    {
      title: tr('Shake the crushed tablet with 2 cm³ of ethanol', '在磨碎的藥錠中加入 2 cm³ 乙醇並搖勻'),
      detail: tr('Half a tablet, ground to a powder, is enough. Stopper the vial, shake for a minute and let the solid settle.', '半顆藥錠磨成粉就夠了。塞好樣品瓶，搖晃一分鐘，再靜置讓固體沉降。'),
      hints: [tr('The active ingredients have to be in solution before they can be spotted on the plate.', '有效成分要先溶在溶液裡，才能點到 TLC 片上。')],
      action: { type: 'add', reagent: 'ethanol', to: 'vial', amount: '2 cm³' },
      effects: [
        { on: 'vial', set: { level: 0.6, color: C.water, turbidity: 0.8, turbidityColor: C.white, solid: 0.1, stir: 0.7 }, over: 1 },
        { on: 'vial', set: { turbidity: 0.08, ppt: 0.5, pptColor: C.white, solid: 0, stir: 0 }, over: 2, delay: 1.2 },
      ],
      observe: tr('A cloudy white suspension, which settles to leave a clear solution over a white residue.', '形成白色混濁的懸浮液，靜置後上層是澄清溶液，底部留下白色殘渣。'),
      explain: tr('The drugs dissolve in ethanol. The residue is binder and filler (starch, cellulose), which stays behind.', '藥物成分溶於乙醇。殘渣是黏合劑和填充劑（澱粉、纖維素），不會溶解。'),
      wrong: [{ if: 'add:water>vial', say: tr('The organic drug molecules dissolve much better in ethanol, and ethanol evaporates quickly from the plate.', '這些有機藥物分子在乙醇中溶解得好得多，而且乙醇在 TLC 片上很快就會揮發。') }],
    },
    {
      title: tr('Rule the baseline 1 cm from the bottom of the plate, in pencil', '用鉛筆在距 TLC 片底端 1 cm 處畫出起始線'),
      detail: tr('Hold the plate by its edges, press lightly so that the silica is not scratched off, and mark four lanes: A, P, C and X.', '拿 TLC 片時只碰邊緣，下筆要輕，以免刮掉矽膠，並在起始線上標出 A、P、C、X 四道。'),
      hints: [tr('The line must not dissolve in the solvent or move with it.', '這條線不能溶於溶劑，也不能跟著溶劑移動。')],
      action: { type: 'use', tool: 'pencil', on: 'plate' },
      effects: [{ on: 'plate', set: { ruled: 1, label: tr('Plate, baseline ruled', '已畫起始線') }, over: 0.6 }],
      observe: tr('A faint pencil line with four labelled lanes.', '一條淡淡的鉛筆線，上面標了四道的位置。'),
      explain: tr('Graphite is insoluble and stays where it is. Fingerprints on the silica would show up as extra spots.', '石墨不溶於溶劑，會留在原處。矽膠上若沾到指紋，會多出不該有的斑點。'),
      wrong: [{ if: 'use:pen>plate', say: tr('Ink is a mixture of dyes that would dissolve in the solvent and run up the plate with your samples.', '墨水是多種染料的混合物，會溶在溶劑裡，跟著樣品一起往上跑。') }],
    },
    spot('cap-a', 'A', tr('the aspirin reference solution', '阿斯匹靈標準品溶液'), tr('Spotted: A', '已點樣：A')),
    spot('cap-p', 'P', tr('the paracetamol reference solution', '乙醯胺酚標準品溶液'), tr('Spotted: A P', '已點樣：A P'), {
      explain: tr('Each solution has its own capillary, so that no sample is carried into another.', '每種溶液都用自己專屬的毛細管，樣品才不會互相污染。'),
    }),
    spot('cap-c', 'C', tr('the caffeine reference solution', '咖啡因標準品溶液'), tr('Spotted: A P C', '已點樣：A P C')),
    spot('cap-x', 'X', tr('the tablet X extract', '藥錠 X 的萃取液'), tr('Spotted: A P C X', '已點樣：A P C X'), {
      detail: tr('Dip the capillary into the clear liquid above the settled solid. Spot three or four times, drying in between, because the extract is dilute.', '把毛細管伸進沉降固體上方的澄清液中吸取。萃取液的濃度較低，所以要點三到四次，每次都等乾了再點。'),
      explain: tr('Small, concentrated spots give compact, well separated spots after the run. Large ones smear into each other.', '斑點又小又濃，展開後才會集中而且分得開。斑點太大就會拖尾、互相重疊。'),
    }, 3),
    {
      title: tr('Pour ethyl ethanoate into the tank to a depth of about 5 mm', '在展開槽中倒入乙酸乙酯，深度約 5 mm'),
      action: { type: 'add', reagent: 'eluent', to: 'tank', amount: '10 cm³' },
      effects: [{ on: 'tank', set: { level: 0.1, color: C.ether }, over: 1 }],
      observe: tr('A shallow layer of colourless solvent covers the bottom of the tank.', '展開槽底部有一層淺淺的無色溶劑。'),
      wrong: [{ if: 'add:water>tank', say: tr('Water is far too polar for this plate and wets silica badly. Use the organic solvent.', '水的極性對這種 TLC 片來說太大了，也不容易把矽膠潤濕。請用有機溶劑。') }],
    },
    {
      title: tr('Check the depth of the solvent', '檢查溶劑的深度'),
      action: {
        type: 'choose',
        prompt: tr('Why must the surface of the solvent be below the pencil baseline when the plate goes in?', '放入 TLC 片時，為什麼溶劑液面一定要低於鉛筆畫的起始線？'),
        options: [
          tr('So that the solvent climbs the plate more quickly', '這樣溶劑才會爬得比較快'),
          tr('So that the pencil line does not dissolve', '這樣鉛筆線才不會溶解'),
          tr('Otherwise the spots would dissolve into the pool of solvent instead of being carried up the plate', '否則斑點會直接溶進槽底的溶劑裡，而不是被溶劑帶著往上移動'),
          tr('Because the plate would float', '因為 TLC 片會浮起來'),
        ],
        answer: 2,
        feedback: [tr('The depth does not change the speed of the capillary rise.', '溶劑的深度不會改變毛細上升的速率。'), tr('Pencil does not dissolve at all. Think about the samples sitting on the line.', '鉛筆線根本不會溶解。想想看點在起始線上的樣品會怎樣。'), null, tr('A glass-backed plate does not float.', '以玻璃為底板的 TLC 片不會浮起來。')],
      },
      explain: tr('The samples must be picked up by solvent that is moving up through the silica. If they were under the surface they would simply wash off into the tank.', '樣品必須由沿著矽膠往上移動的溶劑帶走。如果樣品浸在液面下，就會直接被洗進展開槽裡。'),
    },
    {
      title: tr('Stand the plate in the tank', '把 TLC 片立在展開槽中'),
      detail: tr('Lower it in upright, with the baseline at the bottom, and lean it against the wall so that only its bottom edge dips into the solvent.', '起始線朝下，把 TLC 片直立放入，斜靠在槽壁上，只讓底端浸到溶劑。'),
      action: { type: 'place', item: 'plate', at: 'tank', how: 'in' },
      effects: [{ on: 'plate', set: { front: 0.04, label: tr('TLC plate', 'TLC 片') }, over: 0.8 }],
      observe: tr('The solvent starts to creep up the silica at once.', '溶劑立刻開始沿著矽膠往上爬。'),
    },
    {
      title: tr('Cover the tank', '蓋上展開槽'),
      hints: [tr('The air in the tank should be saturated with solvent vapour.', '展開槽內的空氣應該充滿飽和的溶劑蒸氣。')],
      action: { type: 'use', tool: 'lid', on: 'tank' },
      effects: [{ on: 'tank', set: { lid: 1 } }, { on: 'plate', set: { front: 0.1 }, over: 1.2 }, { sfx: 'click' }],
      observe: tr('The tank is closed with a watch glass.', '展開槽已用錶玻璃蓋住。'),
      explain: tr('In an open tank the solvent would evaporate from the face of the plate as it rises, so the front would be uneven and the Rf values unreliable.', '如果展開槽沒有蓋上，溶劑一邊上升一邊會從 TLC 片表面揮發，使溶劑前緣不平整，Rf 值也就不可靠。'),
    },
    {
      title: tr('Let the plate develop', '讓 TLC 片展開'),
      detail: tr('Do not move the tank. Stop when the solvent front is about 1 cm from the top of the plate.', '不要移動展開槽。溶劑前緣距 TLC 片頂端約 1 cm 時就停止。'),
      action: { type: 'wait', label: tr('Develop for 10 minutes', '展開 10 分鐘') },
      effects: [{ on: 'plate', set: { front: 0.86 }, over: 3.2, ease: 'out' }],
      observe: tr('The solvent front climbs steadily and slows down near the top. Nothing else can be seen: the compounds are colourless.', '溶劑前緣穩定上升，接近頂端時變慢。除此之外什麼也看不到：這些化合物都沒有顏色。'),
    },
    {
      title: tr('Take the plate out and mark the solvent front in pencil at once', '取出 TLC 片，立刻用鉛筆標出溶劑前緣'),
      hints: [tr('Rf needs two distances. One of them is about to disappear.', '計算 Rf 需要兩個距離，其中一個馬上就要消失了。')],
      action: { type: 'use', tool: 'pencil', on: 'plate' },
      effects: [
        { on: 'tank', set: { lid: 0 }, over: 0.2 },
        { on: 'plate', set: { dx: -200, dy: 12, marked: 1, label: tr('Front marked', '已標前緣') }, over: 0.9 },
      ],
      observe: tr('The wet region ends in a sharp line, which is marked in pencil before the solvent evaporates.', '濕潤區域的上緣是一條清楚的界線，趁溶劑還沒揮發，用鉛筆把它標出來。'),
      explain: tr('The front becomes invisible within a minute as the plate dries, and without it no Rf value can be calculated.', 'TLC 片變乾後，溶劑前緣不到一分鐘就看不見了；沒有它就算不出 Rf 值。'),
      wrong: [{ if: 'use:uv-lamp>plate', say: tr('Mark the solvent front first: it will have evaporated by the time you have finished with the lamp.', '先標出溶劑前緣：等你用完紫外燈，溶劑早就揮發了。') }],
    },
    {
      title: tr('View the dry plate under the UV lamp', '在紫外燈下觀察乾燥的 TLC 片'),
      detail: tr('Let the solvent evaporate in the fume hood, then hold the plate under the 254 nm lamp. Outline every spot in pencil and measure from the baseline to the centre of each spot.', '先讓溶劑在抽氣櫃中揮發，再把 TLC 片拿到 254 nm 紫外燈下。用鉛筆圈出每個斑點，並量出起始線到各斑點中心的距離。'),
      action: { type: 'use', tool: 'uv-lamp', on: 'plate' },
      effects: [{ on: 'plate', set: { glow: 1, label: tr('Under UV, 254 nm', '254 nm 紫外光下') }, over: 0.8 }],
      observe: tr(`The plate glows green with dark spots. Solvent front ${FRONT_MM} mm. A: ${mm(RF.aspirin)} mm. P: ${mm(RF.paracetamol)} mm. C: ${mm(RF.caffeine)} mm. X: two spots, at ${mm(RF.paracetamol)} mm and ${mm(RF.caffeine)} mm.`, `TLC 片發出綠色螢光，上面有暗色斑點。溶劑前緣：${FRONT_MM} mm。A：${mm(RF.aspirin)} mm。P：${mm(RF.paracetamol)} mm。C：${mm(RF.caffeine)} mm。X：兩個斑點，分別在 ${mm(RF.paracetamol)} mm 和 ${mm(RF.caffeine)} mm。`),
      explain: tr('Each compound absorbs the ultraviolet light, so the fluorescent dye beneath it stays dark.', '化合物會吸收紫外光，所以它底下的螢光劑不會發光，看起來是暗的。'),
      safety: tr('Do not look into the lamp, and keep your skin out of the beam.', '不可直視燈管，皮膚也不要照到紫外光。'),
      record: [
        { label: tr('Solvent front', '溶劑前緣'), value: FRONT_MM, unit: 'mm' },
        { label: tr('Aspirin spot', '阿斯匹靈斑點'), value: mm(RF.aspirin), unit: 'mm' },
        { label: tr('Paracetamol spot', '乙醯胺酚斑點'), value: mm(RF.paracetamol), unit: 'mm' },
        { label: tr('Caffeine spot', '咖啡因斑點'), value: mm(RF.caffeine), unit: 'mm' },
        { label: tr('X, upper spot', 'X 的上方斑點'), value: mm(RF.paracetamol), unit: 'mm' },
        { label: tr('X, lower spot', 'X 的下方斑點'), value: mm(RF.caffeine), unit: 'mm' },
      ],
    },
    {
      title: tr('Calculate the Rf value of aspirin', '計算阿斯匹靈的 Rf 值'),
      action: {
        type: 'input',
        prompt: tr('The aspirin spot moved 39 mm and the solvent front 60 mm from the baseline. What is the Rf value of aspirin?', '從起始線量起，阿斯匹靈斑點移動了 39 mm，溶劑前緣移動了 60 mm。阿斯匹靈的 Rf 值是多少？'),
        answer: (d) => d['Aspirin spot'] / d['Solvent front'],
        tolerance: 0.04,
        solution: tr('Rf = distance moved by the spot ÷ distance moved by the solvent front = 39 ÷ 60 = 0.65. An Rf value has no unit and is always between 0 and 1.', 'Rf = 斑點移動的距離 ÷ 溶劑前緣移動的距離 = 39 ÷ 60 = 0.65。Rf 值沒有單位，而且一定介於 0 和 1 之間。'),
      },
    },
    {
      title: tr('Calculate the Rf value of the lower spot from tablet X', '計算藥錠 X 下方斑點的 Rf 值'),
      action: {
        type: 'input',
        prompt: tr('The lower spot in lane X moved 9 mm; the solvent front moved 60 mm. What is its Rf value?', 'X 道的下方斑點移動了 9 mm，溶劑前緣移動了 60 mm。它的 Rf 值是多少？'),
        answer: (d) => d['X, lower spot'] / d['Solvent front'],
        tolerance: 0.07,
        solution: tr('Rf = 9 ÷ 60 = 0.15. In the same way the upper spot of X has Rf = 24 ÷ 60 = 0.40.', 'Rf = 9 ÷ 60 = 0.15。同樣地，X 的上方斑點 Rf = 24 ÷ 60 = 0.40。'),
      },
      record: [
        { label: tr('Rf aspirin', '阿斯匹靈的 Rf'), value: RF.aspirin },
        { label: tr('Rf paracetamol', '乙醯胺酚的 Rf'), value: RF.paracetamol },
        { label: tr('Rf caffeine', '咖啡因的 Rf'), value: RF.caffeine },
      ],
    },
    {
      title: tr('Identify the tablet', '鑑定藥錠的成分'),
      action: {
        type: 'choose',
        prompt: tr('Lane X shows spots at Rf 0.40 and 0.15. The references gave aspirin 0.65, paracetamol 0.40 and caffeine 0.15. What does tablet X contain?', 'X 道在 Rf 0.40 和 0.15 處各有一個斑點。標準品的 Rf 值分別是：阿斯匹靈 0.65、乙醯胺酚 0.40、咖啡因 0.15。藥錠 X 含有什麼成分？'),
        options: [
          tr('Aspirin only', '只有阿斯匹靈'),
          tr('Aspirin and caffeine', '阿斯匹靈和咖啡因'),
          tr('Aspirin, paracetamol and caffeine', '阿斯匹靈、乙醯胺酚和咖啡因'),
          tr('Paracetamol and caffeine', '乙醯胺酚和咖啡因'),
        ],
        answer: 3,
        feedback: [tr('There is no spot in lane X level with the aspirin reference.', 'X 道上沒有與阿斯匹靈標準品等高的斑點。'), tr('One of the X spots is level with caffeine, but nothing in lane X has run as far as aspirin.', 'X 有一個斑點與咖啡因等高，但 X 道上沒有任何斑點跑得像阿斯匹靈那麼遠。'), tr('Three components would give three spots. Lane X has two.', '三種成分會有三個斑點，但 X 道只有兩個。'), null],
      },
      explain: tr('Each spot of X lines up with one reference on the same plate. A co-spot, with X and the reference applied on top of each other, would confirm it: a single compact spot means the two are the same compound.', 'X 的每個斑點都與同一片 TLC 片上的某個標準品等高。若要進一步確認，可以做共點（co-spot）：把 X 和標準品點在同一個位置，展開後如果只出現一個集中的斑點，就表示兩者是同一種化合物。'),
    },
    {
      title: tr('Relate Rf to polarity', '找出 Rf 與極性的關係'),
      action: {
        type: 'choose',
        prompt: tr('Which compound is adsorbed most strongly by the silica in this solvent?', '在這種溶劑中，哪一種化合物被矽膠吸附得最牢？'),
        options: [
          tr('Aspirin, because it travelled furthest', '阿斯匹靈，因為它移動得最遠'),
          tr('Caffeine, because it has the smallest Rf value', '咖啡因，因為它的 Rf 值最小'),
          tr('Paracetamol, because it is in the middle', '乙醯胺酚，因為它在中間'),
          tr('All three equally: Rf depends only on the solvent', '三者一樣：Rf 只和溶劑有關'),
        ],
        answer: 1,
        feedback: [tr('Travelling furthest means spending the most time in the moving solvent, not on the silica.', '移動得最遠，表示它大部分時間都待在流動的溶劑裡，而不是在矽膠上。'), null, tr('The middle spot is held more strongly than aspirin but less strongly than one other compound.', '中間的斑點被吸附得比阿斯匹靈牢，但還有另一種化合物比它更牢。'), tr('If that were true the three compounds would not separate at all.', '如果真是這樣，這三種化合物根本分不開。')],
      },
      explain: tr('A small Rf means the compound spends most of its time bound to the polar Si-OH surface. A more polar solvent competes for those sites and raises every Rf value.', 'Rf 小，表示化合物大部分時間都吸附在極性的 Si-OH 表面上。溶劑的極性越大，越會與化合物爭奪這些吸附位置，所有的 Rf 值都會跟著變大。'),
    },
  ],
  wrong: [
    { if: 'use:pen>plate', say: tr('Never use ink on a chromatography plate: its dyes dissolve and travel with the solvent.', '層析片上絕對不能用墨水：墨水裡的染料會溶解，並跟著溶劑移動。') },
    { if: 'add:ethanol>tank', say: tr('Ethanol is for dissolving the tablet. The plate is developed in the less polar solvent.', '乙醇是用來溶解藥錠的。TLC 片要用極性較小的溶劑來展開。') },
    { if: 'add:eluent>vial', say: tr('Dissolve the tablet in ethanol. Ethyl ethanoate is the developing solvent for the tank.', '藥錠要用乙醇溶解。乙酸乙酯是倒進展開槽的展開劑。') },
    { if: 'use:lid>vial', say: tr('The lid is for the developing tank.', '蓋子是用來蓋展開槽的。') },
  ],
  summary: [
    tr('Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the baseline.', 'Rf = 斑點移動的距離 ÷ 溶劑前緣移動的距離，兩者都從起始線量起。'),
    tr('Use pencil, small spots, a solvent level below the baseline and a covered tank.', '用鉛筆畫線、斑點要小、溶劑液面要低於起始線、展開槽要加蓋。'),
    tr('On silica, more polar compounds are adsorbed more strongly and have smaller Rf values.', '在矽膠上，極性越大的化合物被吸附得越牢，Rf 值越小。'),
    tr('Colourless aromatic compounds are located as dark spots on a fluorescent plate under 254 nm light.', '無色的芳香族化合物，在 254 nm 的光照射下，會在含螢光劑的 TLC 片上顯現為暗色斑點。'),
    tr('An unknown is identified by matching its Rf values with references run on the same plate.', '把未知物的 Rf 值與同一片 TLC 片上的標準品比對，就能鑑定未知物。'),
  ],
  cover: 12,
});
