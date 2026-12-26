// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const ORGANIC = 'rgba(232,238,226,0.30)';
const FEHLING = 'rgba(30,84,204,0.86)';
const BRICK = '#b5492a';

/** @param {string} id @param {number} slot @param {string} label */
const tube = (id, slot, label) => /** @type {const} */ ({
  id, kind: 'testTube', on: 'rack', label, props: { slot, of: 8 }, state: { level: 0.12, color: ORGANIC },
});

/**
 * Particle view for tube 3. One dichromate ion takes six electrons, two from each of three ethanol molecules.
 * @param {string} caption @param {number} p @param {number} speed
 * @returns {import('../../src/types').MicroDef}
 */
const chromiumView = (caption, p, speed) => ({
  caption,
  speed,
  species: {
    ol: { label: 'EtOH', color: '#8fd0a8', r: 13 },
    cr6: { label: 'Cr2O7^2-', color: '#f07a16', r: 16 },
    cr5: { label: 'Cr(V)', color: '#b98a2c', r: 15 },
    cr4: { label: 'Cr(IV)', color: '#7f8a3c', r: 15 },
    al: { label: 'CH3CHO', color: '#ffd76e', r: 14 },
    cr3: { label: 'Cr^3+', color: '#28805c', r: 10 },
  },
  init: { ol: 14, cr6: 4 },
  rules: [
    { a: 'cr6', b: 'ol', out: ['cr5', 'al'], p },
    { a: 'cr5', b: 'ol', out: ['cr4', 'al'], p },
    { a: 'cr4', b: 'ol', out: ['cr3', 'cr3', 'al'], p },
  ],
});

export default defineExperiment({
  id: 'organic-functional-group-tests',
  title: tr('Tests for organic functional groups', '有機官能基的檢驗'),
  subtitle: tr('Use five test-tube reactions to tell an alkene, alcohol, aldehyde, ketone and carboxylic acid apart.', '用五種試管反應，分辨烯、醇、醛、酮和羧酸。'),
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'qualitative-analysis'],
  minutes: 50,
  difficulty: 2,
  symbol: 'Fg',
  objective: tr('Carry out the standard test-tube reactions for the C=C, alcohol, aldehyde and carboxylic acid groups on known compounds, then use the pattern of results to identify unknown compounds.', '對已知化合物進行 C=C、醇、醛和羧酸等官能基的標準試管檢驗，再利用各項結果的組合鑑定未知化合物。'),
  theory: [
    tr('A **functional group** reacts in the same way whatever carbon chain it is attached to, so a few quick tests can place an unknown compound in its family. **Bromine water** is decolourised by the C=C bond of an alkene (electrophilic addition); an alkane has no reaction in the dark, so the orange colour remains.', '**官能基**不論接在什麼樣的碳鏈上，反應方式都相同，所以只要幾個快速的檢驗，就能判斷未知化合物屬於哪一類。**溴水**會被烯的 C=C 鍵褪色（親電子加成）；烷在暗處不反應，所以仍維持橙色。'),
    tr('Hot **acidified potassium dichromate(VI)** oxidises primary and secondary alcohols and aldehydes. The orange `Cr2O7^2-` ion is reduced to green `Cr^3+`. Tertiary alcohols, ketones and carboxylic acids are not oxidised, so the solution stays orange.', '熱的**酸性二鉻酸鉀**能氧化一級醇、二級醇和醛。橙色的 `Cr2O7^2-` 離子被還原成綠色的 `Cr^3+`。三級醇、酮和羧酸不會被氧化，所以溶液仍為橙色。'),
    tr("Aldehydes are oxidised so easily that even mild oxidising agents work. **Tollens' reagent** contains `[Ag(NH3)2]^+`, which an aldehyde reduces to a mirror of silver metal. **Fehling's solution** contains complexed `Cu^2+`, which is reduced to a brick-red precipitate of copper(I) oxide, `Cu2O`. Ketones cannot be oxidised without breaking a C–C bond, so they give neither result.", '醛非常容易被氧化，連溫和的氧化劑都能氧化它。**多侖試劑**含有 `[Ag(NH3)2]^+`，醛會把它還原成金屬銀，形成銀鏡。**斐林試劑**含有錯合的 `Cu^2+`，會被還原成磚紅色的氧化亞銅 `Cu2O` 沉澱。酮必須斷開 C–C 鍵才能被氧化，所以兩種結果都不會出現。'),
    tr('A **carboxylic acid** is acidic enough to release carbon dioxide from a carbonate. Alcohols and phenols do not, so fizzing with sodium carbonate picks out the `COOH` group.', '**羧酸**的酸性夠強，能使碳酸鹽放出二氧化碳。醇和酚則不能，所以與碳酸鈉反應會冒泡，就表示有 `COOH` 基。'),
  ],
  equations: [
    'C6H10 + Br2 -> C6H10Br2',
    '3CH3CH2OH + Cr2O7^2- + 8H^+ -> 3CH3CHO + 2Cr^3+ + 7H2O',
    'CH3CH2CHO + 2[Ag(NH3)2]^+ + 3OH^- -> CH3CH2COO^- + 2Ag(s) + 4NH3 + 2H2O',
    'CH3CH2CHO + 2Cu^2+ + 5OH^- -> CH3CH2COO^- + Cu2O(s) + 3H2O',
    '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
  ],
  safety: [
    tr('Every organic liquid here is flammable: no naked flames. Warm tubes only in the water bath.', '這裡所有的有機液體都易燃：不可有明火。試管只能在水浴中加熱。'),
    tr('Bromine water is harmful and irritant, and cyclohexene has an unpleasant, irritating vapour: work in a fume cupboard or a well-ventilated lab and keep bottles stoppered.', '溴水有害且具刺激性，環己烯的蒸氣有難聞的刺激性氣味：要在抽氣櫃或通風良好的實驗室操作，瓶子要蓋好。'),
    tr('Acidified potassium dichromate(VI) is toxic, a carcinogen and harmful to aquatic life: wear gloves and collect the residues for disposal.', '酸性二鉻酸鉀有毒、會致癌，並對水生生物有害：戴手套，殘餘物要收集起來統一處理。'),
    tr("Tollens' reagent must be freshly made and never stored: on standing it can form explosive silver compounds. Rinse the tube with plenty of water as soon as the test is finished.", '多侖試劑必須現配現用，絕對不可存放：放置後可能生成具爆炸性的銀化合物。檢驗一結束，就立刻用大量的水沖洗試管。'),
    tr("Fehling's solution contains sodium hydroxide and is corrosive, especially to eyes.", '斐林試劑含有氫氧化鈉，具腐蝕性，對眼睛特別危險。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'bromine', name: tr('Bromine water', '溴水'), formula: 'Br2(aq)', conc: '0.01 M', color: C.bromineWater, form: 'solution', hazards: ['harmful', 'irritant'] },
    { id: 'dichromate', name: tr('Acidified potassium dichromate(VI)', '酸性二鉻酸鉀'), formula: 'K2Cr2O7 / H2SO4', conc: '0.1 M', color: C.dichromate, form: 'solution', hazards: ['toxic', 'health', 'oxidizer', 'environment'] },
    { id: 'tollens', name: tr("Tollens' reagent", '多侖試劑'), formula: '[Ag(NH3)2]^+', color: C.water, form: 'solution', hazards: ['corrosive', 'explosive'] },
    { id: 'fehling', name: tr("Fehling's solution", '斐林試劑'), formula: 'Cu^2+ / OH^-', color: FEHLING, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'na2co3', name: tr('Sodium carbonate solution', '碳酸鈉溶液'), formula: 'Na2CO3', conc: '1 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 250, props: { slots: 7 } },
    { ...tube('tA', 0, tr('Cyclohexane', '環己烷')), state: { level: 0, level2: 0.05 } },
    { ...tube('tB', 1, tr('Cyclohexene', '環己烯')), state: { level: 0, level2: 0.05 } },
    tube('tC', 2, tr('Ethanol', '乙醇')),
    tube('tD', 3, tr('Propanal 1', '丙醛 1')),
    tube('tE', 4, tr('Propanone', '丙酮')),
    tube('tF', 5, tr('Propanal 2', '丙醛 2')),
    tube('tG', 6, tr('Ethanoic acid', '乙酸')),
    { id: 'bath', kind: 'waterBath', x: 560, label: tr('Water bath, 60 °C', '60 °C 水浴'), state: { temp: 60 } },
  ],
  micro: {
    caption: tr('Tube 1: bromine molecules among alkane molecules. An alkane has only strong single bonds, so nothing reacts.', '試管 1：溴分子散布在烷分子之間。烷只有很強的單鍵，所以不發生反應。'),
    medium: 'none',
    species: {
      ane: { label: 'C6H12', color: '#8fa3b5', r: 15 },
      br: { label: 'Br2', color: '#d9792b', r: 11 },
    },
    init: { ane: 10 },
  },
  steps: [
    {
      title: tr('Add 2 mL of bromine water to the cyclohexane and shake', '在環己烷中加入 2 mL 溴水並搖晃'),
      detail: tr('Hold the tube near the top and flick the base to mix the two layers, then let them separate. Hydrocarbons do not mix with water, so look at **both** layers.', '握住試管上端，用手指輕彈試管底部使兩層混合，再靜置讓它們分層。烴不溶於水，所以**兩層**都要觀察。'),
      hints: [tr('Start with the hydrocarbons. Which reagent tests for a carbon-carbon double bond?', '先從烴開始。哪一種試劑可以檢驗碳–碳雙鍵？')],
      action: { type: 'add', reagent: 'bromine', to: 'tA', amount: '2 mL' },
      effects: [
        { on: 'tA', set: { level: 0.32, color: C.bromineWater }, over: 0.8 },
        { on: 'tA', set: { stir: 0.9 }, over: 0.3, delay: 0.9 },
        // the bromine moves up into the cyclohexane layer and the water below is left almost colourless
        { on: 'tA', set: { color: 'rgba(246,226,164,0.34)', color2: 'rgba(214,108,26,0.82)' }, over: 1.3, delay: 1.1 },
        { on: 'tA', set: { stir: 0 }, over: 0.6, delay: 2.3 },
      ],
      observe: tr('Two layers. On shaking, the orange colour moves into the upper cyclohexane layer, but it does **not** fade.', '分成兩層。搖晃後，橙色移到上層的環己烷中，但**沒有**褪色。'),
      explain: tr('Bromine is more soluble in the non-polar hydrocarbon than in water, so it is extracted into the top layer. No reaction: an alkane only reacts with bromine in UV light.', '溴在非極性的烴中比在水中更易溶，所以被萃取到上層。沒有反應：烷只有在紫外光照射下才會與溴反應。'),
      microAdd: { br: 6 },
      record: [{ label: tr('Cyclohexane + bromine water', '環己烷 + 溴水'), value: tr('stays orange', '仍為橙色') }],
    },
    {
      title: tr('Add 2 mL of bromine water to the cyclohexene and shake', '在環己烯中加入 2 mL 溴水並搖晃'),
      action: { type: 'add', reagent: 'bromine', to: 'tB', amount: '2 mL' },
      effects: [
        { on: 'tB', set: { level: 0.32, color: C.bromineWater }, over: 0.8 },
        { on: 'tB', set: { stir: 0.9 }, over: 0.3, delay: 0.9 },
        { on: 'tB', set: { color: C.water }, over: 1.1, delay: 1.1 },
        { on: 'tB', set: { stir: 0 }, over: 0.6, delay: 2.2 },
      ],
      observe: tr('The orange colour disappears within seconds, leaving two colourless layers.', '橙色在幾秒內消失，剩下兩層無色的液體。'),
      equation: 'C6H10 + Br2 -> C6H10Br2',
      explain: tr('Bromine adds across the C=C bond to give colourless 1,2-dibromocyclohexane. Decolourising bromine water is the test for unsaturation.', '溴加成到 C=C 鍵上，生成無色的 1,2-二溴環己烷。使溴水褪色，是檢驗不飽和鍵的方法。'),
      micro: {
        caption: tr('Tube 2: each `Br2` molecule that meets a C=C bond adds across it. The coloured bromine is used up.', '試管 2：每個 `Br2` 分子遇到 C=C 鍵，就加成上去。有顏色的溴被消耗掉了。'),
        medium: 'none',
        species: {
          ene: { label: 'C=C', color: '#6fb8ff', r: 14 },
          br: { label: 'Br2', color: '#d9792b', r: 11 },
          di: { label: 'CBr-CBr', color: '#c9d2da', r: 16 },
        },
        init: { ene: 12, br: 6 },
        rules: [{ a: 'ene', b: 'br', out: ['di'] }],
      },
      record: [{ label: tr('Cyclohexene + bromine water', '環己烯 + 溴水'), value: tr('decolourised', '褪色') }],
    },
    {
      title: tr('Interpret the bromine water test', '解釋溴水檢驗的結果'),
      action: {
        type: 'choose',
        prompt: tr('Only cyclohexene decolourised the bromine water. What type of reaction took place?', '只有環己烯使溴水褪色。發生的是哪一類反應？'),
        options: [
          tr('Free-radical substitution of hydrogen by bromine', '溴以自由基取代的方式取代氫'),
          tr('Electrophilic addition of bromine across the C=C bond', '溴對 C=C 鍵進行親電子加成'),
          tr('Oxidation of the alkene to a carboxylic acid', '烯被氧化成羧酸'),
          tr('Bromine dissolving in the hydrocarbon layer', '溴溶解在烴層中'),
        ],
        answer: 1,
        feedback: [
          tr('Substitution needs UV light and is what an alkane does, slowly. It did not happen in tube 1.', '取代反應需要紫外光，那是烷的反應，而且很慢。試管 1 中並沒有發生。'),
          null,
          tr('Bromine water is not a strong enough oxidising agent to break the chain like that.', '溴水的氧化力不夠強，無法那樣斷開碳鏈。'),
          tr('Dissolving happened in the cyclohexane tube, and there the colour stayed.', '溶解的情形發生在環己烷那支試管，而那裡的顏色並沒有消失。'),
        ],
      },
      explain: tr('The electron-rich double bond polarises `Br2` and attacks it. Both bromine atoms end up in the product, so the colour is lost.', '電子密度高的雙鍵使 `Br2` 極化，並攻擊它。兩個溴原子最後都留在產物中，所以顏色消失。'),
    },
    {
      title: tr('Add 2 mL of acidified potassium dichromate(VI) to the ethanol', '在乙醇中加入 2 mL 酸性二鉻酸鉀'),
      detail: tr('The dichromate solution is already acidified with dilute sulfuric acid: the oxidation needs `H^+` ions.', '二鉻酸鉀溶液已經用稀硫酸酸化：這個氧化反應需要 `H^+` 離子。'),
      hints: [tr('The alcohol needs an oxidising agent. Which reagent is orange?', '醇需要氧化劑。哪一種試劑是橙色的？')],
      action: { type: 'add', reagent: 'dichromate', to: 'tC', amount: '2 mL' },
      effects: [{ on: 'tC', set: { level: 0.4, color: C.dichromate }, over: 0.9 }],
      observe: tr('A clear orange solution. Nothing seems to happen in the cold.', '澄清的橙色溶液。未加熱時看起來沒有任何變化。'),
      micro: chromiumView(tr('Tube 3, cold: orange `Cr2O7^2-` ions and ethanol molecules collide, but very few collisions have enough energy to react.', '試管 3，未加熱：橙色的 `Cr2O7^2-` 離子與乙醇分子互相碰撞，但只有極少數碰撞有足夠的能量發生反應。'), 0.004, 0.6),
    },
    {
      title: tr('Stand the ethanol tube in the water bath', '將乙醇試管放入水浴中'),
      detail: tr('Drag the tube into the bath. A water bath at about 60 °C is hot enough and keeps flammable vapour away from flames.', '把試管拖曳到水浴中。約 60 °C 的水浴已經夠熱，又能讓易燃的蒸氣遠離火焰。'),
      hints: [tr('The oxidation is slow in the cold. How can you warm a flammable liquid safely?', '這個氧化反應在不加熱時很慢。要怎樣安全地加熱易燃液體？')],
      action: { type: 'place', item: 'tC', at: 'bath' },
      effects: [
        { on: 'tC', set: { color: 'rgba(150,128,40,0.86)' }, over: 1.3, delay: 0.5 },
        { on: 'tC', set: { color: C.cr3 }, over: 1.5, delay: 1.8 },
      ],
      observe: tr('The orange solution darkens, then turns **green**.', '橙色溶液顏色變深，然後變成**綠色**。'),
      equation: '3CH3CH2OH + Cr2O7^2- + 8H^+ -> 3CH3CHO + 2Cr^3+ + 7H2O',
      explain: tr('Ethanol, a primary alcohol, is oxidised to ethanal (and on to ethanoic acid if the oxidising agent is in excess). Orange `Cr2O7^2-` is reduced to green `Cr^3+`.', '乙醇是一級醇，被氧化成乙醛（如果氧化劑過量，會繼續氧化成乙酸）。橙色的 `Cr2O7^2-` 被還原成綠色的 `Cr^3+`。'),
      micro: chromiumView(tr('Tube 3, hot: each `Cr2O7^2-` ion oxidises three ethanol molecules in turn, passing through unstable Cr(V) and Cr(IV) states, and ends as two green `Cr^3+` ions.', '試管 3，加熱：每個 `Cr2O7^2-` 離子依序氧化三個乙醇分子，中間經過不穩定的 Cr(V) 和 Cr(IV)，最後變成兩個綠色的 `Cr^3+` 離子。'), 0.6, 1.5),
      record: [{ label: tr('Ethanol + hot acidified dichromate', '乙醇 + 熱的酸性二鉻酸鉀'), value: tr('orange to green', '由橙色變綠色') }],
    },
    {
      title: tr("Predict the result of Tollens' test", '預測多侖試驗的結果'),
      action: {
        type: 'choose',
        prompt: tr("Tollens' reagent contains `[Ag(NH3)2]^+`, a very mild oxidising agent. What do you expect when it is warmed with propanal and with propanone?", '多侖試劑含有 `[Ag(NH3)2]^+`，是非常溫和的氧化劑。它分別與丙醛、丙酮一起加熱時，你預期會有什麼結果？'),
        options: [
          tr('Both give a silver mirror', '兩者都產生銀鏡'),
          tr('Neither reacts', '兩者都不反應'),
          tr('Only propanone gives a silver mirror', '只有丙酮產生銀鏡'),
          tr('Only propanal gives a silver mirror', '只有丙醛產生銀鏡'),
        ],
        answer: 3,
        feedback: [
          tr('A ketone has no hydrogen on the carbonyl carbon, so it cannot be oxidised without breaking a C–C bond.', '酮的羰基碳上沒有氫，必須斷開 C–C 鍵才能被氧化。'),
          tr('One of them has a hydrogen atom on the carbonyl carbon and is oxidised very easily.', '其中一種的羰基碳上有氫原子，非常容易被氧化。'),
          tr('It is the other way round: think about which one can form a carboxylic acid.', '正好相反：想想看哪一種能生成羧酸。'),
          null,
        ],
      },
      explain: tr('Propanal, `CH3CH2CHO`, is oxidised to propanoate. Propanone, `CH3COCH3`, resists oxidation.', '丙醛 `CH3CH2CHO` 被氧化成丙酸根。丙酮 `CH3COCH3` 則不易被氧化。'),
    },
    {
      title: tr("Add 2 mL of Tollens' reagent to the first propanal tube", '在第一支丙醛試管中加入 2 mL 多侖試劑'),
      detail: tr("Tollens' reagent is made just before use: add sodium hydroxide to silver nitrate, then just enough ammonia to redissolve the brown precipitate. Use a very clean tube or the silver comes out as a grey powder instead of a mirror.", '多侖試劑要在使用前才配製：在硝酸銀中加入氫氧化鈉，再加入剛好足以使棕色沉澱重新溶解的氨水。試管必須非常乾淨，否則銀會以灰色粉末析出，而不是形成銀鏡。'),
      action: { type: 'add', reagent: 'tollens', to: 'tD', amount: '2 mL' },
      effects: [{ on: 'tD', set: { level: 0.4, color: C.water }, over: 0.9 }],
      observe: tr('A colourless mixture.', '無色的混合液。'),
      safety: tr("Never keep left-over Tollens' reagent. Wash it away with plenty of water straight after the test.", '絕對不可保留用剩的多侖試劑。檢驗後立刻用大量的水沖掉。'),
    },
    {
      title: tr("Add 2 mL of Tollens' reagent to the propanone", '在丙酮中加入 2 mL 多侖試劑'),
      action: { type: 'add', reagent: 'tollens', to: 'tE', amount: '2 mL' },
      effects: [{ on: 'tE', set: { level: 0.4, color: C.water }, over: 0.9 }],
      observe: tr('A colourless mixture.', '無色的混合液。'),
    },
    {
      title: tr('Warm the propanal tube in the water bath', '將丙醛試管放入水浴中加熱'),
      detail: tr('Do not shake the tube while it warms: the mirror forms on still, clean glass.', '加熱時不要搖晃試管：銀鏡要在靜止、乾淨的玻璃上才能形成。'),
      action: { type: 'place', item: 'tD', at: 'bath' },
      effects: [
        { on: 'tD', set: { turbidity: 0.3, turbidityColor: '#77777c' }, over: 0.9, delay: 0.5 },
        { on: 'tD', set: { mirror: 1 }, over: 2.2, delay: 0.9 },
        { on: 'tD', set: { turbidity: 0 }, over: 1, delay: 2.2 },
      ],
      observe: tr('The solution darkens and a bright **silver mirror** coats the inside of the tube.', '溶液顏色變深，試管內壁鍍上一層光亮的**銀鏡**。'),
      equation: 'CH3CH2CHO + 2[Ag(NH3)2]^+ + 3OH^- -> CH3CH2COO^- + 2Ag(s) + 4NH3 + 2H2O',
      explain: tr('The aldehyde is oxidised to the propanoate ion and `Ag^+` is reduced to silver metal, which plates the glass.', '醛被氧化成丙酸根離子，`Ag^+` 被還原成金屬銀，鍍在玻璃上。'),
      micro: {
        caption: tr('Tube 4: each aldehyde molecule reduces two silver ions to silver atoms, which settle on the glass.', '試管 4：每個醛分子把兩個銀離子還原成銀原子，銀原子沉積在玻璃上。'),
        species: {
          ald: { label: 'RCHO', color: '#ffd76e', r: 14 },
          agi: { label: 'Ag^+', color: '#9fb4c8', r: 10 },
          acid: { label: 'RCOO^-', color: '#ff9d8a', r: 15 },
          ag: { label: 'Ag', color: '#d8dce2', r: 9 },
        },
        init: { ald: 7, agi: 12 },
        rules: [{ a: 'ald', b: 'agi', also: 'agi', out: ['acid', 'ag', 'ag'], p: 0.6 }],
        sink: ['ag'],
      },
      record: [{ label: tr("Propanal + Tollens' reagent", '丙醛 + 多侖試劑'), value: tr('silver mirror', '銀鏡') }],
    },
    {
      title: tr('Warm the propanone tube in the water bath', '將丙酮試管放入水浴中加熱'),
      action: { type: 'place', item: 'tE', at: 'bath' },
      effects: [{ on: 'tE', set: { stir: 0 }, over: 1.2 }],
      settle: 1.6,
      observe: tr('No change: the mixture stays colourless and no silver forms.', '沒有變化：混合液仍然無色，也沒有銀生成。'),
      explain: tr('A ketone is not oxidised by mild oxidising agents. This difference is how aldehydes and ketones are told apart.', '酮不會被溫和的氧化劑氧化。醛和酮就是靠這項差異來區分。'),
      record: [{ label: tr("Propanone + Tollens' reagent", '丙酮 + 多侖試劑'), value: tr('no change', '無變化') }],
    },
    {
      title: tr("Add 2 mL of Fehling's solution to the second propanal tube", '在第二支丙醛試管中加入 2 mL 斐林試劑'),
      detail: tr("Fehling's solution is mixed just before use from A (copper(II) sulfate) and B (alkaline potassium sodium tartrate). The tartrate keeps `Cu^2+` in solution in the alkali.", '斐林試劑要在使用前才由 A 液（硫酸銅）和 B 液（鹼性的酒石酸鉀鈉）混合而成。酒石酸根能讓 `Cu^2+` 在鹼性溶液中保持溶解。'),
      action: { type: 'add', reagent: 'fehling', to: 'tF', amount: '2 mL' },
      effects: [{ on: 'tF', set: { level: 0.4, color: FEHLING }, over: 0.9 }],
      observe: tr('A clear, deep blue solution.', '澄清的深藍色溶液。'),
    },
    {
      title: tr('Warm this tube in the water bath as well', '把這支試管也放入水浴中加熱'),
      action: { type: 'place', item: 'tF', at: 'bath' },
      effects: [
        { on: 'tF', set: { color: 'rgba(60,128,120,0.84)', turbidity: 0.55, turbidityColor: '#9a7a34' }, over: 1.2, delay: 0.5 },
        { on: 'tF', set: { turbidityColor: BRICK, turbidity: 0.8, color: 'rgba(150,170,214,0.4)' }, over: 1, delay: 1.6 },
        { on: 'tF', set: { turbidity: 0.12, ppt: 0.42, pptColor: BRICK }, over: 1.3, delay: 2.5 },
      ],
      settle: 3.8,
      observe: tr('The blue solution turns murky green, then a **brick-red precipitate** forms and settles.', '藍色溶液變成混濁的綠色，接著生成**磚紅色沉澱**並沉降下來。'),
      equation: 'CH3CH2CHO + 2Cu^2+ + 5OH^- -> CH3CH2COO^- + Cu2O(s) + 3H2O',
      explain: tr('The aldehyde reduces blue `Cu^2+` to copper(I), which precipitates as brick-red `Cu2O`. A ketone would leave the solution blue.', '醛把藍色的 `Cu^2+` 還原成銅(I)，以磚紅色的 `Cu2O` 沉澱出來。如果是酮，溶液會維持藍色。'),
      micro: {
        caption: tr('Tube 6: the aldehyde reduces blue `Cu^2+` ions. The copper(I) formed drops out as solid `Cu2O`.', '試管 6：醛還原藍色的 `Cu^2+` 離子。生成的銅(I) 以固體 `Cu2O` 析出。'),
        species: {
          ald: { label: 'RCHO', color: '#ffd76e', r: 14 },
          cu: { label: 'Cu^2+', color: '#3f8cff', r: 10 },
          acid: { label: 'RCOO^-', color: '#ff9d8a', r: 15 },
          cu2o: { label: 'Cu2O', color: BRICK, r: 13 },
        },
        init: { ald: 7, cu: 12 },
        rules: [{ a: 'ald', b: 'cu', also: 'cu', out: ['acid', 'cu2o'], p: 0.6 }],
        sink: ['cu2o'],
      },
      record: [{ label: tr("Propanal + Fehling's solution", '丙醛 + 斐林試劑'), value: tr('brick-red precipitate', '磚紅色沉澱') }],
    },
    {
      title: tr('Add 2 mL of sodium carbonate solution to the ethanoic acid', '在乙酸中加入 2 mL 碳酸鈉溶液'),
      hints: [tr('Which functional group is acidic enough to react with a carbonate?', '哪一種官能基的酸性夠強，能與碳酸鹽反應？')],
      action: { type: 'add', reagent: 'na2co3', to: 'tG', amount: '2 mL' },
      effects: [
        { on: 'tG', set: { level: 0.4, color: C.water, bubbles: 1, foam: 0.35, foamColor: '#f4f6f8' }, over: 0.7 },
        { on: 'tG', set: { bubbles: 0.3, foam: 0.1 }, over: 1.2, delay: 2 },
        { on: 'tG', set: { bubbles: 0, foam: 0 }, over: 0.8, delay: 3.2 },
      ],
      settle: 3.6,
      observe: tr('Vigorous **fizzing**: a colourless gas is given off.', '劇烈**冒泡**：放出無色的氣體。'),
      equation: '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
      explain: tr('The gas is carbon dioxide (it turns limewater milky). Of the common organic families, only carboxylic acids are strong enough acids to do this.', '這種氣體是二氧化碳（它會使澄清石灰水變混濁）。常見的有機化合物中，只有羧酸的酸性強到能發生這個反應。'),
      micro: {
        caption: tr('Tube 7: two acid molecules give their `H^+` to one carbonate ion, which falls apart into water and `CO2` gas.', '試管 7：兩個酸分子把 `H^+` 給了一個碳酸根離子，碳酸根離子分解成水和 `CO2` 氣體。'),
        species: {
          ha: { label: 'RCOOH', color: '#ff8d7a', r: 15 },
          co3: { label: 'CO3^2-', color: '#9ec7ff', r: 14 },
          a: { label: 'RCOO^-', color: '#ffc2b5', r: 14 },
          co2: { label: 'CO2', color: '#dfe6ec', r: 11 },
        },
        init: { ha: 12, co3: 6 },
        rules: [{ a: 'co3', b: 'ha', also: 'ha', out: ['a', 'a', 'co2'], p: 0.7 }],
        rise: ['co2'],
      },
      record: [{ label: tr('Ethanoic acid + sodium carbonate', '乙酸 + 碳酸鈉'), value: tr('fizzes', '冒泡') }],
    },
    {
      title: tr('Identify unknown X', '鑑定未知物 X'),
      detail: tr('The same five tests were run on an unknown liquid, X. Its results are in the question.', '未知液體 X 也做了同樣的五項檢驗。結果列在題目中。'),
      action: {
        type: 'choose',
        prompt: tr('X leaves bromine water orange, turns hot acidified dichromate green, gives no silver mirror, leaves Fehling\'s solution blue and does not fizz with sodium carbonate. Which compound could X be?', 'X 不使溴水褪色（仍為橙色），使熱的酸性二鉻酸鉀變綠，不產生銀鏡，斐林試劑仍為藍色，與碳酸鈉也不冒泡。X 可能是哪一種化合物？'),
        options: [tr('Butanal', '丁醛'), tr('Butanoic acid', '丁酸'), tr('Butan-2-ol', '2-丁醇'), tr('2-Methylpropan-2-ol', '2-甲基-2-丙醇')],
        answer: 2,
        feedback: [
          tr("An aldehyde would give a silver mirror and a brick-red precipitate.", '醛會產生銀鏡和磚紅色沉澱。'),
          tr('A carboxylic acid would fizz with sodium carbonate, and it cannot be oxidised by dichromate.', '羧酸會與碳酸鈉反應而冒泡，而且不能被二鉻酸鉀氧化。'),
          null,
          tr('This is a tertiary alcohol: it is not oxidised, so the dichromate would stay orange.', '這是三級醇：它不會被氧化，所以二鉻酸鉀會維持橙色。'),
        ],
      },
      explain: tr('X is oxidised by dichromate but is not an aldehyde, so it is a primary or secondary alcohol. Butan-2-ol is oxidised to the ketone butanone.', 'X 能被二鉻酸鉀氧化，但不是醛，所以是一級醇或二級醇。2-丁醇會被氧化成酮：丁酮。'),
      record: [{ label: tr('Unknown X', '未知物 X'), value: tr('butan-2-ol (an alcohol)', '2-丁醇（醇類）') }],
    },
    {
      title: tr('Identify unknown Y', '鑑定未知物 Y'),
      action: {
        type: 'choose',
        prompt: tr("Y decolourises bromine water at once and fizzes with sodium carbonate, but gives no silver mirror with Tollens' reagent. Which compound fits?", 'Y 立刻使溴水褪色，與碳酸鈉反應會冒泡，但與多侖試劑不產生銀鏡。哪一種化合物符合？'),
        options: [tr('Propenoic acid, `CH2=CHCOOH`', '丙烯酸 `CH2=CHCOOH`'), tr('Propanoic acid, `CH3CH2COOH`', '丙酸 `CH3CH2COOH`'), tr('Prop-2-en-1-ol, `CH2=CHCH2OH`', '2-丙烯-1-醇 `CH2=CHCH2OH`'), tr('Propanal, `CH3CH2CHO`', '丙醛 `CH3CH2CHO`')],
        answer: 0,
        feedback: [
          null,
          tr('It would fizz, but with no C=C bond it could not decolourise bromine water.', '它會冒泡，但沒有 C=C 鍵，無法使溴水褪色。'),
          tr('It has the C=C bond, but an alcohol does not release carbon dioxide from a carbonate.', '它有 C=C 鍵，但醇無法使碳酸鹽放出二氧化碳。'),
          tr("An aldehyde would give a silver mirror, and it does not fizz with a carbonate.", '醛會產生銀鏡，而且與碳酸鹽不會冒泡。'),
        ],
      },
      explain: tr('Two positive tests mean two functional groups: a C=C bond and a `COOH` group in the same molecule.', '兩項檢驗呈正反應，表示有兩種官能基：同一個分子中同時有 C=C 鍵和 `COOH` 基。'),
      record: [{ label: tr('Unknown Y', '未知物 Y'), value: tr('propenoic acid', '丙烯酸') }],
    },
  ],
  wrong: [
    { if: 'drag:tA>bath', say: tr('The bromine water test is done cold. Warming bromine only drives toxic vapour into the lab.', '溴水檢驗在室溫下進行，不需加熱。加熱溴只會把有毒的蒸氣趕到實驗室裡。') },
    { if: 'drag:tB>bath', say: tr('The bromine water test is done cold. Warming bromine only drives toxic vapour into the lab.', '溴水檢驗在室溫下進行，不需加熱。加熱溴只會把有毒的蒸氣趕到實驗室裡。') },
    { if: 'drag:tG>bath', say: tr('The carbonate test needs no heat: a carboxylic acid fizzes in the cold.', '碳酸鹽檢驗不需要加熱：羧酸不加熱就會冒泡。') },
    { if: 'add:fehling>tD', say: tr("The first propanal tube is for Tollens' reagent. Fehling's solution goes into the second propanal tube.", '第一支丙醛試管是用來做多侖試劑的。斐林試劑要加在第二支丙醛試管。') },
    { if: 'add:water>*', say: tr('Water would only dilute the sample. Choose the reagent that tests for the functional group.', '水只會稀釋樣品。請選擇能檢驗官能基的試劑。') },
  ],
  summary: [
    tr('Alkene: decolourises bromine water by electrophilic addition. An alkane leaves it orange.', '烯：經親電子加成使溴水褪色。烷則讓溴水維持橙色。'),
    tr('Primary and secondary alcohols (and aldehydes): hot acidified dichromate(VI) turns from orange to green.', '一級醇和二級醇（以及醛）：熱的酸性二鉻酸鉀由橙色變成綠色。'),
    tr("Aldehyde: silver mirror with Tollens' reagent and a brick-red precipitate with Fehling's solution. Ketones give neither.", '醛：與多侖試劑產生銀鏡，與斐林試劑產生磚紅色沉澱。酮兩者都不會產生。'),
    tr('Carboxylic acid: fizzes with sodium carbonate, giving off `CO2`.', '羧酸：與碳酸鈉反應冒泡，放出 `CO2`。'),
    tr('An unknown is identified from the whole pattern of positive and negative results, not from one test.', '鑑定未知物要看全部正、負結果的組合，而不是只靠單一檢驗。'),
  ],
  cover: 13,
});
