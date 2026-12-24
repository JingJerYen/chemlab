// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const ROOM = 21.0;
const r1 = (x) => Number(x.toFixed(1));

const sp = {
  h: { label: 'H^+', color: '#ff6b5e', r: 9 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
  oh: { label: 'OH^-', color: '#5aa9ff', r: 11 },
  na: { label: 'Na^+', color: '#c9a6ff', r: 10 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
  cit: { label: 'A^3-', color: '#f2b84b', r: 14 },
  hco3: { label: 'HCO3^-', color: '#6fd0c8', r: 13 },
  co2: { label: 'CO2', color: '#c9c9d6', r: 11 },
  x: { label: 'NH4NO3', color: '#eef0f2', r: 17 },
  nh4: { label: 'NH4^+', color: '#8fc7ff', r: 11 },
  no3: { label: 'NO3^-', color: '#ffb36b', r: 12 },
  mg: { label: 'Mg', color: '#aab2bc', r: 13 },
  mg2: { label: 'Mg^2+', color: '#d7dde4', r: 10 },
  h2: { label: 'H2', color: '#ffffff', r: 8 },
};

/** The Chinese for each kind of reading. The English word stays in the data labels that answers look up. */
const KIND_ZH = { start: '起始', highest: '最高', lowest: '最低' };

/** Click a cup to read its thermometer. */
function read(cup, letter, kind, value, observe, extra = {}) {
  return {
    title: tr(`Record the ${kind} temperature in cup ${letter}`, `記錄 ${letter} 杯的${KIND_ZH[kind]}溫度`),
    action: /** @type {const} */ ({ type: 'measure', item: cup }),
    record: [{ label: tr(`${letter}: ${kind} temperature`, `${letter}：${KIND_ZH[kind]}溫度`), value, unit: '°C' }],
    observe,
    ...extra,
  };
}

export default defineExperiment({
  id: 'exothermic-endothermic',
  title: tr('Exothermic and endothermic changes', '放熱與吸熱變化'),
  subtitle: tr('Follow four changes with a thermometer and decide which give out energy and which take it in.', '用溫度計追蹤四種變化，判斷哪些放出能量、哪些吸收能量。'),
  level: 'hs',
  field: 'physical',
  topics: ['thermochemistry'],
  minutes: 40,
  difficulty: 1,
  symbol: 'Ex',
  objective: tr('Measure the temperature change in four reactions carried out in polystyrene cups, classify each as exothermic or endothermic, and calculate the energy transferred in one of them.', '測量在保麗龍杯中進行的四個反應的溫度變化，判斷它們是放熱還是吸熱，並計算其中一個反應轉移的能量。'),
  theory: [
    tr('Chemical changes transfer energy. In an **exothermic** change, energy passes from the reacting chemicals to the surroundings, so the temperature of the surroundings **rises**. In an **endothermic** change, energy is taken in from the surroundings, so their temperature **falls**.', '化學變化會伴隨能量的轉移。在**放熱**變化中，能量從反應物質傳到周圍環境，所以周圍的溫度**上升**。在**吸熱**變化中，能量從周圍環境被吸收進來，所以周圍的溫度**下降**。'),
    tr('In solution, the water is the nearest part of the surroundings, and the thermometer measures the temperature of the water. A reaction that warms the water is exothermic. One that cools the water is endothermic.', '在溶液中，水是離反應最近的周圍環境，溫度計量到的就是水的溫度。使水變熱的反應是放熱反應，使水變冷的則是吸熱反應。'),
    tr('Breaking bonds takes energy in and making bonds gives energy out. The overall change depends on which is larger.', '打斷化學鍵要吸收能量，形成化學鍵會放出能量。整體是放熱還是吸熱，取決於哪一個比較大。'),
    tr('The energy transferred to or from the solution is `q = mcΔT`, where m is the mass of solution, c is its specific heat capacity (4.18 J per gram per °C for water) and ΔT is the temperature change. A polystyrene cup is used because it is a good insulator and takes up very little energy itself.', '溶液得到或失去的能量為 `q = mcΔT`，其中 m 是溶液的質量，c 是溶液的比熱（水的比熱為每克每 °C 4.18 J），ΔT 是溫度變化。使用保麗龍杯，是因為它的隔熱效果好，本身吸收的能量也很少。'),
  ],
  equations: [
    'HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)',
    'H3C6H5O7(aq) + 3NaHCO3(s) -> Na3C6H5O7(aq) + 3CO2(g) + 3H2O(l)',
    'NH4NO3(s) -> NH4^+(aq) + NO3^-(aq)',
    'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
  ],
  safety: [
    tr('Sodium hydroxide solution is corrosive and especially dangerous to eyes: wear goggles throughout and rinse splashes off skin at once.', '氫氧化鈉溶液具腐蝕性，對眼睛特別危險：全程都要戴護目鏡，皮膚被濺到時立刻用水沖洗。'),
    tr('Hydrochloric acid and citric acid solutions are irritants.', '鹽酸和檸檬酸溶液具刺激性。'),
    tr('Ammonium nitrate is an oxidiser: keep it away from flames and from anything that burns, and replace the lid on the jar.', '硝酸銨是氧化劑：要遠離火焰和任何可燃物，取用後要把瓶蓋蓋回去。'),
    tr('Magnesium with acid gives off hydrogen, which is flammable: no naked flames nearby.', '鎂與酸反應會放出可燃的氫氣：附近不可有明火。'),
    tr('A thermometer is fragile. Stir gently and never leave it standing in an empty cup that could tip over.', '溫度計很容易破。攪拌時動作要輕，絕對不可把它立在可能翻倒的空杯子裡。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '1.0 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'naoh', name: tr('Sodium hydroxide', '氫氧化鈉'), formula: 'NaOH', conc: '1.0 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'citric', name: tr('Citric acid solution', '檸檬酸溶液'), formula: 'C6H8O7', conc: '1.0 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'bicarb', name: tr('Sodium hydrogencarbonate', '碳酸氫鈉'), formula: 'NaHCO3', color: C.white, form: 'powder' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'nh4no3', name: tr('Ammonium nitrate', '硝酸銨'), formula: 'NH4NO3', color: C.white, form: 'powder', hazards: ['oxidizer', 'irritant'] },
    { id: 'mg', name: tr('Magnesium ribbon', '鎂帶'), formula: 'Mg', color: C.magnesium, form: 'solid', hazards: ['flammable'] },
  ],
  scene: [
    { id: 'cupA', kind: 'calorimeter', x: 230, label: tr('Cup A', 'A 杯'), state: { temp: ROOM } },
    { id: 'thA', kind: 'thermometer', in: 'cupA' },
    { id: 'cupB', kind: 'calorimeter', x: 380, label: tr('Cup B', 'B 杯'), state: { temp: ROOM } },
    { id: 'thB', kind: 'thermometer', in: 'cupB' },
    { id: 'cupC', kind: 'calorimeter', x: 530, label: tr('Cup C', 'C 杯'), state: { temp: ROOM } },
    { id: 'thC', kind: 'thermometer', in: 'cupC' },
    { id: 'cupD', kind: 'calorimeter', x: 680, label: tr('Cup D', 'D 杯'), state: { temp: ROOM } },
    { id: 'thD', kind: 'thermometer', in: 'cupD' },
  ],
  micro: {
    caption: tr('Cup A: when an `H^+` ion meets an `OH^-` ion, a new bond forms and a water molecule is made. Making bonds gives out energy.', 'A 杯：`H^+` 離子遇到 `OH^-` 離子時，會形成新的化學鍵，生成一個水分子。形成化學鍵會放出能量。'),
    species: sp,
    init: {},
    rules: [{ a: 'h', b: 'oh', out: ['w'] }],
  },
  steps: [
    {
      title: tr('Measure 25 mL of hydrochloric acid into cup A', '量取 25 mL 鹽酸倒入 A 杯'),
      detail: tr('Each polystyrene cup stands in a beaker so that it cannot tip over. All the solutions have been standing in the lab, so they start at room temperature.', '每個保麗龍杯都放在燒杯裡，以免翻倒。所有溶液都已在實驗室中放置一段時間，所以起始溫度都是室溫。'),
      action: { type: 'add', reagent: 'hcl', to: 'cupA', amount: '25 mL', as: 'acidA' },
      effects: [{ on: 'cupA', set: { level: 0.3, color: C.acid }, over: 1 }],
      observe: tr('The cup holds 25 mL of colourless acid, with the thermometer bulb fully covered.', '杯中有 25 mL 無色的鹽酸，完全淹過溫度計的球部。'),
      microAdd: { h: 8, cl: 8 },
    },
    read('cupA', 'A', 'start', ROOM, tr('The acid is at 21.0 °C.', '鹽酸的溫度是 21.0 °C。'), { detail: tr('Click cup A to read its thermometer. Wait until the reading is steady and read it to the nearest 0.5 °C or better.', '點一下 A 杯，讀取溫度計。等讀數穩定後再讀，要讀到 0.5 °C 或更精確。') }),
    {
      title: tr('Explain the choice of cup', '說明為什麼選用這種杯子'),
      action: {
        type: 'choose',
        prompt: tr('Why are these reactions done in a polystyrene cup instead of a glass beaker?', '為什麼這些反應要在保麗龍杯中進行，而不用玻璃燒杯？'),
        options: [
          tr('Polystyrene does not react with acids, but glass does', '保麗龍不會與酸反應，玻璃則會'),
          tr('Polystyrene is a good insulator, so little energy is exchanged with the room', '保麗龍的隔熱效果好，所以與室內交換的能量很少'),
          tr('The reactions are faster in polystyrene', '反應在保麗龍杯中進行得比較快'),
          tr('A polystyrene cup holds more liquid', '保麗龍杯能裝比較多的液體'),
        ],
        answer: 1,
        feedback: [
          tr('Dilute acids do not attack glass. Think about where the energy can go.', '稀酸不會侵蝕玻璃。想一想能量可能跑到哪裡去。'),
          null,
          tr('The container does not change the speed of the reaction.', '容器不會改變反應的快慢。'),
          tr('The volume is not the issue. Think about energy escaping to, or entering from, the room.', '重點不在容量。想一想能量散失到室內、或從室內進入的情形。'),
        ],
      },
      explain: tr('Energy that leaks out to the room, or in from it, never shows up in the temperature change. Polystyrene keeps this small, and a lid would reduce it further.', '散失到室內或從室內進入的能量，都不會反映在溫度變化上。保麗龍能把這種誤差降到很小，加上蓋子還能再減少。'),
    },
    {
      title: tr('Add 25 mL of sodium hydroxide solution to cup A and stir', '在 A 杯中加入 25 mL 氫氧化鈉溶液並攪拌'),
      detail: tr('Pour it in all at once, stir gently with the thermometer and watch the reading.', '一次全部倒入，用溫度計輕輕攪拌，並注意讀數。'),
      action: { type: 'add', reagent: 'naoh', to: 'cupA', amount: '25 mL', as: 'alkaliA' },
      effects: [
        { on: 'cupA', set: { level: 0.6, stir: 0.6 }, over: 0.8 },
        { on: 'cupA', set: { temp: (v) => v.TA }, over: 2.6, delay: 0.3, ease: 'out' },
        { on: 'cupA', set: { stir: 0 }, over: 0.8, delay: 2.2 },
      ],
      observe: tr('Nothing changes to look at, but the thermometer climbs quickly and the cup feels warm.', '外觀看不出任何變化，但溫度計的讀數迅速上升，杯子摸起來是溫的。'),
      equation: 'H^+(aq) + OH^-(aq) -> H2O(l)',
      explain: tr('Neutralisation gives out energy, which heats the solution.', '中和反應放出能量，使溶液變熱。'),
      microAdd: { oh: 8, na: 8 },
    },
    read('cupA', 'A', 'highest', (v) => v.TA, tr('The reading peaks at {{TA:1}} °C, a rise of {{dA:1}} °C.', '讀數最高到 {{TA:1}} °C，上升了 {{dA:1}} °C。'), { detail: tr('Record the **highest** temperature the thermometer reaches.', '記錄溫度計達到的**最高**溫度。') }),
    {
      title: tr('Interpret the rise in temperature', '解釋溫度上升的原因'),
      action: {
        type: 'choose',
        prompt: tr('The solution in cup A became {{dA:1}} °C warmer. What does this tell you?', 'A 杯中的溶液溫度升高了 {{dA:1}} °C。這說明了什麼？'),
        options: [
          tr('The reaction is endothermic: it took energy in from the water', '這是吸熱反應：它從水中吸收了能量'),
          tr('The reaction made new energy that did not exist before', '反應製造出原本不存在的新能量'),
          tr('The warm room heated the cup', '溫暖的室內空氣把杯子加熱了'),
          tr('The reaction is exothermic: energy was transferred from the reacting chemicals to the water', '這是放熱反應：能量從反應物質轉移到水中'),
        ],
        answer: 3,
        feedback: [
          tr('Taking energy in from the water would make the water colder.', '從水中吸收能量會使水變冷。'),
          tr('Energy cannot be created. It was stored in the chemicals and has been transferred.', '能量不能憑空產生。它原本儲存在化學物質中，現在轉移出來了。'),
          tr('The room is at 21 °C. It cannot heat the cup to {{TA:1}} °C.', '室溫是 21 °C，不可能把杯子加熱到 {{TA:1}} °C。'),
          null,
        ],
      },
      explain: tr('The products store less energy than the reactants did. The difference has gone into the surroundings as heat.', '生成物儲存的能量比反應物少。兩者的差額以熱的形式傳到了周圍環境。'),
    },
    {
      title: tr('Measure 25 mL of citric acid solution into cup B', '量取 25 mL 檸檬酸溶液倒入 B 杯'),
      action: { type: 'add', reagent: 'citric', to: 'cupB', amount: '25 mL', as: 'citric' },
      effects: [{ on: 'cupB', set: { level: 0.3, color: C.acid }, over: 1 }],
      observe: tr('Colourless citric acid solution. The thermometer in cup B reads 21.0 °C.', '無色的檸檬酸溶液。B 杯中溫度計的讀數是 21.0 °C。'),
      record: [{ label: tr('B: start temperature', 'B：起始溫度'), value: ROOM, unit: '°C' }],
      micro: {
        caption: tr('Cup B: `H^+` ions from the citric acid react with `HCO3^-` ions to give carbon dioxide and water. The orange ions are what is left of the acid.', 'B 杯：檸檬酸提供的 `H^+` 離子與 `HCO3^-` 離子反應，生成二氧化碳和水。橙色的離子是檸檬酸剩下的部分。'),
        species: sp,
        init: { h: 9, cit: 3 },
        rules: [{ a: 'h', b: 'hco3', out: ['co2', 'w'] }],
        rise: ['co2'],
      },
    },
    {
      title: tr('Add three spatulas of sodium hydrogencarbonate to cup B', '在 B 杯中加入三刮勺碳酸氫鈉'),
      detail: tr('Add the powder a spatula at a time so that the froth does not spill over, and stir.', '粉末要一刮勺一刮勺地加，以免泡沫溢出，並加以攪拌。'),
      action: { type: 'add', reagent: 'bicarb', to: 'cupB', amount: tr('3 spatulas', '3 刮勺'), as: 'bicarb' },
      effects: [
        { on: 'cupB', set: { bubbles: 0.9, foam: 0.7, foamColor: C.white, level: 0.34 }, over: 0.5 },
        { on: 'cupB', set: { temp: (v) => v.TB }, over: 3, delay: 0.3, ease: 'out' },
        { on: 'cupB', set: { bubbles: 0, foam: 0 }, over: 1.2, delay: 2.4 },
      ],
      observe: tr('The mixture fizzes and froths vigorously. The thermometer reading **falls** and the cup feels cold.', '混合物劇烈冒泡、起泡沫。溫度計的讀數**下降**，杯子摸起來是冰的。'),
      equation: 'H^+(aq) + HCO3^-(aq) -> CO2(g) + H2O(l)',
      explain: tr('The gas is carbon dioxide. This reaction takes energy in, and the only place it can get it from is the water around it.', '產生的氣體是二氧化碳。這個反應會吸收能量，而能量唯一的來源就是周圍的水。'),
      microAdd: { hco3: 9, na: 9 },
    },
    read('cupB', 'B', 'lowest', (v) => v.TB, tr('The reading bottoms out at {{TB:1}} °C, a fall of {{dB:1}} °C.', '讀數最低到 {{TB:1}} °C，下降了 {{dB:1}} °C。'), { detail: tr('This time record the **lowest** temperature reached.', '這次要記錄達到的**最低**溫度。') }),
    {
      title: tr('Interpret the fall in temperature', '解釋溫度下降的原因'),
      action: {
        type: 'choose',
        prompt: tr('The solution in cup B became {{dB:1}} °C colder. Where has the energy gone?', 'B 杯中的溶液溫度降低了 {{dB:1}} °C。能量跑到哪裡去了？'),
        options: [
          tr('It was taken in by the reaction and is now stored in the products', '被反應吸收，現在儲存在生成物中'),
          tr('It was destroyed when the gas formed', '在氣體生成時被消滅了'),
          tr('It was carried away as cold by the carbon dioxide bubbles', '被二氧化碳氣泡以「冷」的形式帶走了'),
          tr('It was transferred to the thermometer', '轉移到溫度計上了'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Energy is never destroyed, only transferred.', '能量不會被消滅，只會轉移。'),
          tr('Cold is not something that can be carried. A fall in temperature means that energy has left the water.', '「冷」不是一種可以被帶走的東西。溫度下降表示能量離開了水。'),
          tr('The thermometer takes up almost no energy. It only reports the temperature of the solution.', '溫度計幾乎不吸收能量，它只是顯示溶液的溫度。'),
        ],
      },
      explain: tr('This is an **endothermic** reaction: the products store more energy than the reactants, and the extra came from the water. Sherbet feels cold on the tongue for the same reason.', '這是**吸熱**反應：生成物儲存的能量比反應物多，多出來的能量來自水。含檸檬酸和小蘇打的汽水粉在舌頭上感覺冰涼，也是同樣的道理。'),
    },
    {
      title: tr('Measure 25 mL of deionised water into cup C', '量取 25 mL 去離子水倒入 C 杯'),
      action: { type: 'add', reagent: 'water', to: 'cupC', amount: '25 mL', as: 'water' },
      effects: [{ on: 'cupC', set: { level: 0.3, color: C.water }, over: 1 }],
      observe: tr('The water in cup C is at 21.0 °C.', 'C 杯中水的溫度是 21.0 °C。'),
      record: [{ label: tr('C: start temperature', 'C：起始溫度'), value: ROOM, unit: '°C' }],
      micro: {
        caption: tr('Cup C: water molecules, ready to dissolve the ammonium nitrate.', 'C 杯：水分子，準備溶解硝酸銨。'),
        species: sp,
        init: { w: 16 },
      },
    },
    {
      title: tr('Add 2 g of ammonium nitrate to cup C and stir until it dissolves', '在 C 杯中加入 2 g 硝酸銨，攪拌到溶解'),
      action: { type: 'add', reagent: 'nh4no3', to: 'cupC', amount: '2 g', as: 'nitrate' },
      effects: [
        { on: 'cupC', set: { solid: 0.5, solidKind: 'granules', solidColor: C.white, stir: 0.6 }, over: 0.5 },
        { on: 'cupC', set: { temp: (v) => v.TC }, over: 3, delay: 0.3, ease: 'out' },
        { on: 'cupC', set: { solid: 0 }, over: 2.2, delay: 0.6 },
        { on: 'cupC', set: { stir: 0 }, over: 0.8, delay: 2.6 },
      ],
      observe: tr('The white crystals dissolve to a colourless solution. There is no fizzing, but the temperature falls sharply.', '白色晶體溶解成無色溶液。沒有冒泡，但溫度急遽下降。'),
      equation: 'NH4NO3(s) -> NH4^+(aq) + NO3^-(aq)',
      explain: tr('Dissolving is not a chemical reaction, yet it still transfers energy. Pulling the ions out of the crystal takes in more energy than is given out when water molecules surround them. Instant cold packs work this way.', '溶解不是化學反應，但仍會有能量轉移。把離子從晶體中拉出來所吸收的能量，比水分子包圍離子時放出的能量多。瞬間冷敷包就是利用這個原理。'),
      micro: {
        caption: tr('Cup C: water molecules pull `NH4^+` and `NO3^-` ions out of the crystal. Separating the ions takes energy in from the water.', 'C 杯：水分子把 `NH4^+` 和 `NO3^-` 離子從晶體中拉出來。分開離子需要從水中吸收能量。'),
        species: sp,
        init: { w: 16 },
        lattice: [{ species: 'x', rows: 2, cols: 4 }],
        rules: [{ a: 'w', b: 'x', out: ['nh4', 'no3', 'w'], p: 0.6 }],
      },
    },
    read('cupC', 'C', 'lowest', (v) => v.TC, tr('The reading bottoms out at {{TC:1}} °C, a fall of {{dC:1}} °C.', '讀數最低到 {{TC:1}} °C，下降了 {{dC:1}} °C。')),
    {
      title: tr('Measure 25 mL of hydrochloric acid into cup D', '量取 25 mL 鹽酸倒入 D 杯'),
      action: { type: 'add', reagent: 'hcl', to: 'cupD', amount: '25 mL', as: 'acidD' },
      effects: [{ on: 'cupD', set: { level: 0.3, color: C.acid }, over: 1 }],
      observe: tr('The acid in cup D is at 21.0 °C.', 'D 杯中鹽酸的溫度是 21.0 °C。'),
      record: [{ label: tr('D: start temperature', 'D：起始溫度'), value: ROOM, unit: '°C' }],
      micro: {
        caption: tr('Cup D: hydrochloric acid, fully ionised into `H^+` and `Cl^-`.', 'D 杯：鹽酸，完全解離成 `H^+` 與 `Cl^-`。'),
        species: sp,
        init: { h: 10, cl: 10 },
      },
    },
    {
      title: tr('Drop a 5 cm strip of magnesium ribbon into cup D', '把一段 5 cm 的鎂帶放入 D 杯'),
      detail: tr('Push the ribbon under the surface with the thermometer and stir until it has all reacted.', '用溫度計把鎂帶壓到液面下並攪拌，直到完全反應。'),
      action: { type: 'add', reagent: 'mg', to: 'cupD', amount: tr('5 cm strip', '5 cm 一段') },
      effects: [
        { on: 'cupD', set: { solid: 0.5, solidKind: 'ribbon', solidColor: C.magnesium }, over: 0.4 },
        { on: 'cupD', set: { bubbles: 0.85 }, over: 0.5, delay: 0.3 },
        { on: 'cupD', set: { temp: (v) => v.TD }, over: 3, delay: 0.4, ease: 'out' },
        { on: 'cupD', set: { solid: 0 }, over: 1.6, delay: 1.6 },
        { on: 'cupD', set: { bubbles: 0 }, over: 0.8, delay: 2.8 },
      ],
      observe: tr('The ribbon fizzes rapidly, gets smaller and disappears. The thermometer climbs steeply.', '鎂帶迅速冒泡，越來越小，最後消失。溫度計的讀數急遽上升。'),
      equation: 'Mg(s) + 2HCl(aq) -> MgCl2(aq) + H2(g)',
      explain: tr('The gas is hydrogen. A reactive metal displacing hydrogen from an acid gives out a lot of energy.', '產生的氣體是氫氣。活性大的金屬把酸中的氫置換出來時，會放出大量的能量。'),
      micro: {
        caption: tr('Cup D: each magnesium atom passes two electrons to two `H^+` ions, giving `Mg^2+` and a molecule of hydrogen gas. Energy is given out.', 'D 杯：每個鎂原子把兩個電子交給兩個 `H^+` 離子，生成 `Mg^2+` 和一個氫氣分子，並放出能量。'),
        species: sp,
        init: { h: 10, cl: 10 },
        lattice: [{ species: 'mg', rows: 1, cols: 4 }],
        rules: [{ a: 'h', b: 'mg', also: 'h', out: ['mg2', 'h2'] }],
        rise: ['h2'],
        speed: 1.3,
      },
    },
    read('cupD', 'D', 'highest', (v) => v.TD, tr('The reading peaks at {{TD:1}} °C, a rise of {{dD:1}} °C.', '讀數最高到 {{TD:1}} °C，上升了 {{dD:1}} °C。')),
    {
      title: tr('Classify the four changes', '將四種變化分類'),
      detail: tr('Look along the four thermometers and at the **Data** tab.', '看一看四支溫度計和**數據**分頁。'),
      action: {
        type: 'choose',
        prompt: tr('All four cups started at 21.0 °C. Which changes are exothermic and which are endothermic?', '四個杯子的起始溫度都是 21.0 °C。哪些變化是放熱？哪些是吸熱？'),
        options: [
          tr('A, B and D are exothermic, because they are chemical reactions. C is endothermic', 'A、B 和 D 是放熱，因為它們是化學反應；C 是吸熱'),
          tr('A and D are endothermic. B and C are exothermic', 'A 和 D 是吸熱；B 和 C 是放熱'),
          tr('A and D are exothermic. B and C are endothermic', 'A 和 D 是放熱；B 和 C 是吸熱'),
          tr('B and D are exothermic, because they give off a gas. A and C are endothermic', 'B 和 D 是放熱，因為它們會放出氣體；A 和 C 是吸熱'),
        ],
        answer: 2,
        feedback: [
          tr('Being a chemical reaction does not decide it. Look at what the temperature did in cup B.', '是不是化學反應並不能決定這一點。看看 B 杯的溫度怎麼變化。'),
          tr('It is the other way round: a rise in temperature means energy was given out.', '正好相反：溫度上升表示放出了能量。'),
          null,
          tr('Giving off a gas does not decide it either: B fizzed and got colder, D fizzed and got hotter.', '有沒有放出氣體也不能決定：B 冒泡後變冷，D 冒泡後變熱。'),
        ],
      },
      explain: tr('The temperature change of the surroundings is the only evidence that counts: it rose in A and D (exothermic) and fell in B and C (endothermic).', '周圍環境的溫度變化是唯一可靠的證據：A 和 D 溫度上升（放熱），B 和 C 溫度下降（吸熱）。'),
    },
    {
      title: tr('Calculate the energy transferred in cup A', '計算 A 杯中轉移的能量'),
      action: {
        type: 'input',
        prompt: tr('Cup A held 50 g of solution (25 mL + 25 mL). Use your two temperatures and c = 4.18 J per gram per °C. How much energy was transferred to the solution?', 'A 杯中有 50 g 溶液（25 mL + 25 mL）。利用你記錄的兩個溫度，以及 c = 4.18 J（每克每 °C），算出有多少能量轉移到溶液中？'),
        answer: (d) => 50 * 4.18 * (d['A: highest temperature'] - d['A: start temperature']),
        tolerance: 0.03,
        unit: 'J',
        solution: tr('ΔT = {{TA:1}} − 21.0 = {{dA:1}} °C. q = mcΔT = 50 × 4.18 × {{dA:1}} = {{qA:0}} J, about {{qAk:2}} kJ. This came from making 0.025 mol of water, so the reaction gives out about {{perMol:0}} kJ for every mole of water formed.', 'ΔT = {{TA:1}} − 21.0 = {{dA:1}} °C。q = mcΔT = 50 × 4.18 × {{dA:1}} = {{qA:0}} J，約 {{qAk:2}} kJ。這些能量來自生成 0.025 mol 的水，所以每生成 1 莫耳的水，反應約放出 {{perMol:0}} kJ。'),
      },
      record: [{ label: tr('A: energy transferred', 'A：轉移的能量'), value: (v) => Math.round(v.qA), unit: 'J' }],
    },
  ],
  wrong: [
    { if: 'add:naoh>*', say: tr('The sodium hydroxide goes into the hydrochloric acid in cup A.', '氫氧化鈉要加進 A 杯的鹽酸中。') },
    { if: 'add:bicarb>*', say: tr('The sodium hydrogencarbonate goes into the citric acid in cup B.', '碳酸氫鈉要加進 B 杯的檸檬酸中。') },
    { if: 'add:nh4no3>*', say: tr('The ammonium nitrate is dissolved in the water in cup C. Keep it away from the other chemicals.', '硝酸銨要溶在 C 杯的水中。不要讓它接觸其他藥品。') },
    { if: 'add:mg>*', say: tr('The magnesium ribbon goes into the hydrochloric acid in cup D.', '鎂帶要放進 D 杯的鹽酸中。') },
  ],
  summary: [
    tr('Exothermic: energy is transferred to the surroundings and the temperature **rises** (neutralisation, metal with acid).', '放熱：能量轉移到周圍環境，溫度**上升**（中和反應、金屬與酸反應）。'),
    tr('Endothermic: energy is taken in from the surroundings and the temperature **falls** (citric acid with sodium hydrogencarbonate, dissolving ammonium nitrate).', '吸熱：從周圍環境吸收能量，溫度**下降**（檸檬酸與碳酸氫鈉反應、硝酸銨溶解）。'),
    tr('Fizzing or a chemical reaction does not tell you which. Only the temperature change does.', '有沒有冒泡、是不是化學反應，都無法判斷是放熱還是吸熱。只有溫度變化才能判斷。'),
    tr('Energy transferred: `q = mcΔT`. For cup A, 50 × 4.18 × {{dA:1}} = {{qA:0}} J.', '轉移的能量：`q = mcΔT`。以 A 杯為例，50 × 4.18 × {{dA:1}} = {{qA:0}} J。'),
    tr('An insulated cup, and a lid, keep the unmeasured energy exchange with the room small.', '隔熱的杯子再加上蓋子，可以減少與室內之間沒有被測量到的能量交換。'),
  ],
  // How much went into each cup decides how far its temperature moves: the same energy shared by more
  // solution warms it less, and less reagent releases (or takes in) less energy.
  model: (m) => {
    // A: both solutions are 1.0 M, so the smaller volume decides how much water forms
    const dA = r1(((Math.min(m.acidA, m.alkaliA) / 1000) * 54340) / ((m.acidA + m.alkaliA) * 4.18));
    const dB = r1(7.5 * Math.min(1.2, m.bicarb / 3) * (25 / m.citric));
    const dC = r1(5.8 * (m.nitrate / 2) * (25 / m.water));
    const dD = r1(8.2 * (25 / m.acidD));
    const qA = 50 * 4.18 * dA;
    return { dA, dB, dC, dD, TA: r1(ROOM + dA), TB: r1(ROOM - dB), TC: r1(ROOM - dC), TD: r1(ROOM + dD), qA, qAk: qA / 1000, perMol: qA / 1000 / 0.025 };
  },
  result: {
    label: tr('Energy transferred in cup A', 'A 杯轉移的能量'),
    unit: 'J',
    digits: 0,
    yours: (d) => 50 * 4.18 * (d['A: highest temperature'] - d['A: start temperature']),
    ref: 1359,
    causes: (v) => [
      (Math.abs(v.acidA - 25) >= 1 || Math.abs(v.alkaliA - 25) >= 1) && tr(`Cup A really held ${v.acidA} mL of acid and ${v.alkaliA} mL of alkali, not 25 mL of each. Only the smaller amount can react, and the calculation still used 50 g.`, `A 杯裡實際上是 ${v.acidA} mL 的酸和 ${v.alkaliA} mL 的鹼，而不是各 25 mL。只有量較少的那一種能完全反應，而計算時用的仍是 50 g。`),
    ],
  },
  cover: 16,
});
