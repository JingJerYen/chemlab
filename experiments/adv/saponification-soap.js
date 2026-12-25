// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const ETHANOL = 'rgba(226,236,240,0.24)';
const EMULSION = 'rgba(240,226,160,0.5)';
const SOAP_SOLUTION = 'rgba(232,204,124,0.46)';
const SPENT_LYE = 'rgba(234,218,160,0.36)';
const CURD = '#f3ecd4';
const WASHED = '#faf7ea';
const SCUM = '#c9c9c0';

const M_OIL = 885; // glyceryl trioleate, g/mol

/**
 * Particle view of the hydrolysis: three hydroxide ions take a triglyceride apart one ester link at a time.
 * @param {string} caption @param {number} p @param {number} speed
 * @returns {import('../../src/types').MicroDef}
 */
const hydrolysis = (caption, p, speed) => ({
  caption,
  speed,
  species: {
    fat: { label: tr('fat', '油脂'), color: '#e6c154', r: 17 },
    di: { label: tr('di', '二酯'), color: '#dcc777', r: 15 },
    mono: { label: tr('mono', '單酯'), color: '#d3cf9c', r: 13 },
    gly: { label: tr('glycerol', '甘油'), color: '#8fd0a8', r: 12 },
    oh: { label: 'OH^-', color: '#7fb6ea', r: 8 },
    soap: { label: 'RCOO^-', color: '#f3ecd4', r: 12 },
  },
  init: { fat: 5, oh: 17 },
  rules: [
    { a: 'fat', b: 'oh', out: ['di', 'soap'], p },
    { a: 'di', b: 'oh', out: ['mono', 'soap'], p },
    { a: 'mono', b: 'oh', out: ['gly', 'soap'], p },
  ],
});

export default defineExperiment({
  id: 'saponification-soap',
  title: tr('Making soap by saponification', '以皂化反應製作肥皂'),
  subtitle: tr('Hydrolyse a vegetable oil with hot alkali, salt out the soap and test it in soft and hard water.', '用熱鹼液水解植物油，以鹽析分離出肥皂，再分別在軟水和硬水中測試。'),
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'synthesis'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Sp',
  objective: tr('Make soap by the alkaline hydrolysis of a vegetable oil, separate it by salting out, and compare how it lathers in soft and in hard water.', '以植物油的鹼性水解製作肥皂，用鹽析法將肥皂分離出來，並比較它在軟水和硬水中的起泡情形。'),
  theory: [
    tr('Fats and oils are **triglycerides**: esters of propane-1,2,3-triol (glycerol) with three long-chain carboxylic acids, the fatty acids. Olive oil is mostly glyceryl trioleate, `C3H5(OOCC17H33)3`, and is treated as that compound here.', '油脂是**三酸甘油酯**：由 1,2,3-丙三醇（甘油）與三個長鏈羧酸（即脂肪酸）形成的酯。橄欖油的主要成分是三油酸甘油酯 `C3H5(OOCC17H33)3`，本實驗就把它當作這種化合物。'),
    tr('**Saponification** is the alkaline hydrolysis of these esters. Hot sodium hydroxide breaks all three ester links, giving glycerol and three sodium carboxylate ions for each molecule of oil. The sodium salts of fatty acids are **soap**. Unlike acid hydrolysis, the reaction goes to completion, because the carboxylate ion does not react with the alcohol to re-form the ester.', '**皂化**就是這類酯的鹼性水解。熱的氫氧化鈉會把三個酯鍵全部打斷，每個油脂分子生成一個甘油分子和三個羧酸根離子（鈉鹽）。脂肪酸的鈉鹽就是**肥皂**。與酸性水解不同，這個反應會進行完全，因為羧酸根離子不會再與醇反應變回酯。'),
    tr('Oil and aqueous alkali do not mix, so they react only where the two layers touch. Ethanol dissolves in both, and with stirring it brings the reactants together. The soap is then **salted out**: it is much less soluble in concentrated sodium chloride solution than in water, so it separates as curds, while glycerol, salt and the excess alkali stay in solution.', '油和鹼的水溶液不互溶，所以只在兩層的交界面反應。乙醇能同時溶於兩者，再加上攪拌，就能讓反應物充分接觸。反應後用**鹽析**分離肥皂：肥皂在濃氯化鈉溶液中的溶解度比在水中小得多，因此以凝塊的形式析出，甘油、食鹽和過量的鹼則留在溶液中。'),
    tr('A soap ion has an ionic head that is attracted to water and a long hydrocarbon tail that dissolves in grease, so it can lift grease into water. In **hard water**, calcium and magnesium ions form insoluble salts with soap ions. This grey **scum** wastes soap: no lather forms until all the calcium ions have been removed.', '肥皂離子有一個親水的離子性頭部，和一條能溶於油污的長碳氫鏈尾部，所以能把油污帶入水中。在**硬水**中，鈣離子和鎂離子會與肥皂離子生成不溶性的鹽。這種灰色的**皂垢**會浪費肥皂：要等所有鈣離子都被除去後，才會產生泡沫。'),
  ],
  equations: [
    'C3H5(OOCC17H33)3 + 3NaOH -> C3H5(OH)3 + 3C17H33COONa',
    '2C17H33COO^-(aq) + Ca^2+(aq) -> (C17H33COO)2Ca(s)',
  ],
  safety: [
    tr('5 M sodium hydroxide is corrosive: it causes severe skin burns and permanent eye damage, and it attacks faster when hot. Wear splash-proof goggles (not safety spectacles) and chemical-resistant gloves.', '5 M 氫氧化鈉具腐蝕性：會造成嚴重的皮膚灼傷和永久性的眼睛傷害，溫度高時侵蝕得更快。要戴防濺護目鏡（不是一般的安全眼鏡）和耐化學品手套。'),
    tr('Heat gently and keep the mixture stirred: hot, thick alkali can spit or froth over. Never look down into the beaker.', '加熱要溫和，並持續攪拌混合物：又熱又稠的鹼液可能噴濺或起泡溢出。絕對不可從燒杯正上方往下看。'),
    tr('Ethanol is highly flammable: no naked flames. Heat only with an electric hotplate.', '乙醇極易燃：嚴禁明火。只能用電加熱板加熱。'),
    tr('Alkali on the skin: flood with running water for at least 20 minutes. In the eye: irrigate at once and get medical help.', '皮膚沾到鹼液：用流動的清水沖洗至少 20 分鐘。濺入眼睛：立刻沖洗並就醫。'),
    tr('The crude soap still contains sodium hydroxide. Do not use it on your skin.', '粗製的肥皂仍含有氫氧化鈉，不可用在皮膚上。'),
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'oil', name: tr('Vegetable oil (olive)', '植物油（橄欖油）'), formula: 'C3H5(OOCC17H33)3', color: C.oil, form: 'liquid' },
    { id: 'naoh', name: tr('Sodium hydroxide solution', '氫氧化鈉溶液'), formula: 'NaOH', conc: '5 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'ethanol', name: tr('Ethanol', '乙醇'), formula: 'CH3CH2OH', color: ETHANOL, form: 'liquid', hazards: ['flammable'] },
    { id: 'nacl', name: tr('Sodium chloride solution', '氯化鈉溶液'), formula: 'NaCl', conc: tr('saturated', '飽和'), color: C.water, form: 'solution' },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['spatula', 'wash-bottle', 'lighter'],
  scene: [
    { id: 'hot', kind: 'hotplate', x: 86, scale: 0.9, label: tr('Stirrer hotplate', '加熱攪拌器') },
    { id: 'bk', kind: 'beaker', on: 'hot', scale: 0.85, state: { color2: C.oil } },
    { id: 'filt', kind: 'filtration', x: 262, label: tr('Filter funnel', '漏斗') },
    { id: 'rack', kind: 'rack', x: 440, props: { slots: 3 } },
    { id: 'tS', kind: 'boilingTube', in: 'rack', label: tr('Soft water', '軟水'), props: { slot: 0 }, state: { level: 0.3, color: C.water } },
    { id: 'tH', kind: 'boilingTube', in: 'rack', label: tr('Hard water', '硬水'), props: { slot: 2 }, state: { level: 0.3, color: C.water } },
  ],
  micro: {
    caption: tr('Vegetable oil: large triglyceride molecules (fat). Each one holds three fatty acid chains on a glycerol backbone through three ester links.', '植物油：巨大的三酸甘油酯分子（油脂）。每個分子的甘油骨架上，以三個酯鍵接著三條脂肪酸鏈。'),
    medium: 'none',
    speed: 0.6,
    species: { fat: { label: tr('fat', '油脂'), color: '#e6c154', r: 17 } },
    init: { fat: 5 },
  },
  steps: [
    {
      title: tr('Pour 5.0 mL of vegetable oil into the beaker', '將 5.0 mL 植物油倒入燒杯'),
      detail: tr('The beaker holds a magnetic stirrer bar. 5.0 mL of this oil has a mass of 4.55 g (density 0.91 g/mL).', '燒杯中已放入攪拌子。5.0 mL 這種油的質量為 4.55 g（密度 0.91 g/mL）。'),
      action: { type: 'add', reagent: 'oil', to: 'bk', amount: '5.0 mL' },
      effects: [{ on: 'bk', set: { level: 0.1, color: C.oil }, over: 1.1 }],
      observe: tr('A viscous, golden-yellow liquid.', '黏稠的金黃色液體。'),
      record: [{ label: tr('Mass of oil', '油的質量'), value: 4.55, unit: 'g' }],
    },
    {
      title: tr('Add 10 mL of 5 M sodium hydroxide solution', '加入 10 mL 的 5 M 氫氧化鈉溶液'),
      detail: tr('Pour slowly down the side of the beaker, with the bottle held low, so that nothing splashes.', '把瓶口放低，沿著燒杯內壁慢慢倒入，避免濺出。'),
      action: { type: 'add', reagent: 'naoh', to: 'bk', amount: '10 mL' },
      effects: [{ on: 'bk', set: { level: 0.22, color: C.base, level2: 0.1 }, over: 1.3 }],
      observe: tr('Two layers: the oil floats on the colourless sodium hydroxide solution. They do not mix.', '分成兩層：油浮在無色的氫氧化鈉溶液上，兩者不互溶。'),
      safety: tr('5 M sodium hydroxide is corrosive. Goggles and gloves must be on.', '5 M 氫氧化鈉具腐蝕性。一定要戴上護目鏡和手套。'),
      record: [{ label: tr('Amount of NaOH added', '加入 NaOH 的莫耳數'), value: 0.05, unit: 'mol' }],
      micro: hydrolysis(tr('Hydroxide ions are in the water layer and the fat molecules in the oil layer. They can meet only where the layers touch, so hardly any react.', '氫氧根離子在水層，油脂分子在油層。兩者只能在交界面相遇，所以幾乎不反應。'), 0.01, 0.7),
    },
    {
      title: tr('Explain why ethanol is needed', '說明為什麼需要乙醇'),
      action: {
        type: 'choose',
        prompt: tr('Heated as two separate layers, the oil and the alkali react very slowly. Ethanol is added next. What is it for?', '油和鹼液若分成兩層加熱，反應會非常慢。接下來要加入乙醇，它的作用是什麼？'),
        options: [
          tr('It is a catalyst that lowers the activation energy', '它是催化劑，能降低活化能'),
          tr('It reacts with the oil to make the soap', '它與油反應生成肥皂'),
          tr('It dissolves in both the oil and the aqueous alkali, so the reactants can mix', '它能同時溶於油和鹼的水溶液，讓反應物得以混合'),
          tr('It neutralises the excess sodium hydroxide', '它能中和過量的氫氧化鈉'),
        ],
        answer: 2,
        feedback: [
          tr('Ethanol does not change the mechanism. It helps in a simpler, physical way.', '乙醇不會改變反應機構。它是以更單純的物理方式幫上忙。'),
          tr('The soap comes from the oil and the sodium hydroxide. Ethanol is not in the equation.', '肥皂來自油和氫氧化鈉。反應式中並沒有乙醇。'),
          null,
          tr('Ethanol is not an acid. The alkali has to stay, because it is a reactant.', '乙醇不是酸。而且鹼是反應物，必須保留下來。'),
        ],
      },
      explain: tr('A reaction between two liquids that do not mix can happen only at the boundary between them. A co-solvent and stirring give the reactants a far larger area of contact.', '兩種不互溶的液體之間的反應，只能在交界面上進行。加入共溶劑並攪拌，可大幅增加反應物的接觸面積。'),
    },
    {
      title: tr('Add 10 mL of ethanol', '加入 10 mL 乙醇'),
      action: { type: 'add', reagent: 'ethanol', to: 'bk', amount: '10 mL' },
      effects: [{ on: 'bk', set: { level: 0.4, level2: 0.09, turbidity: 0.14, turbidityColor: '#efe3b0' }, over: 1.2 }],
      observe: tr('The ethanol mixes into the lower layer, which turns slightly cloudy. Most of the oil still floats on top.', '乙醇混入下層，使下層略顯混濁。大部分的油仍浮在上面。'),
      safety: tr('Ethanol is flammable: check that there are no flames nearby.', '乙醇易燃：確認附近沒有火焰。'),
    },
    {
      title: tr('Think about the hazard before you heat', '加熱前先想一想有什麼危險'),
      action: {
        type: 'choose',
        prompt: tr('During heating, a drop of the hot alkaline mixture spits onto your wrist above the glove. What should you do first?', '加熱時，一滴熱的鹼性混合液濺到你手套上方的手腕。你應該先做什麼？'),
        options: [
          tr('Dab on some dilute acid to neutralise it', '塗一些稀酸把它中和'),
          tr('Wipe it off with a paper towel and carry on', '用紙巾擦掉，然後繼續實驗'),
          tr('Wait and see: it feels soapy, not painful', '先觀察看看：只覺得滑滑的，並不痛'),
          tr('Hold the skin under running water at once, for at least 20 minutes', '立刻用流動的清水沖洗皮膚至少 20 分鐘'),
        ],
        answer: 3,
        feedback: [
          tr('Neutralisation gives out heat and adds a second corrosive chemical to the burn. Use water.', '中和會放熱，還會讓灼傷處多接觸一種腐蝕性化學品。要用水沖。'),
          tr('Wiping spreads the alkali, and what has soaked in keeps on reacting.', '擦拭會把鹼液抹開，而已經滲入皮膚的部分還會繼續反應。'),
          tr('That soapy feeling is the alkali turning the fats in your skin into soap. The lack of pain is what makes it dangerous.', '那種滑滑的感覺，是鹼正在把你皮膚中的油脂變成肥皂。不覺得痛，正是它危險的地方。'),
          null,
        ],
      },
      explain: tr('Alkali hydrolyses the fats and proteins of skin: the same reaction as in the beaker. It hurts less than acid at first, so it is often washed off too late. Eyes are at greatest risk, which is why goggles are required.', '鹼會水解皮膚中的油脂和蛋白質，和燒杯裡進行的是同一種反應。一開始它不像酸那麼痛，所以常常太晚才沖洗。眼睛受傷的風險最高，因此一定要戴護目鏡。'),
    },
    {
      title: tr('Switch on the heat and the stirrer', '打開加熱和攪拌'),
      detail: tr('Click the hotplate. Use a low heat setting: the mixture should simmer gently, not boil hard, or it will froth over and the ethanol will boil away.', '點一下加熱攪拌器。使用低溫設定：混合液應保持微沸，不可劇烈沸騰，否則會起泡溢出，乙醇也會蒸發掉。'),
      hints: [tr('The hotplate both heats and stirs.', '這台加熱攪拌器可以同時加熱和攪拌。')],
      action: { type: 'tap', item: 'hot' },
      effects: [
        { on: 'hot', set: { on: 0.7, stir: 1 }, over: 0.4 },
        { on: 'bk', set: { stir: 0.8 }, over: 0.5 },
        { on: 'bk', set: { level: 0.47, level2: 0.02, color: EMULSION, turbidity: 0.75 }, over: 1.6, delay: 0.4 },
        { on: 'bk', set: { boil: 0.14, vapor: 0.2 }, over: 1.2, delay: 1.8 },
      ],
      observe: tr('The stirrer breaks the oil into tiny droplets. The mixture becomes a cloudy, pale yellow emulsion and starts to simmer.', '攪拌把油打散成微小的油滴。混合液變成混濁的淡黃色乳濁液，並開始微沸。'),
      safety: tr('Hot alkali can spit. Keep your face away from the top of the beaker.', '熱的鹼液可能噴濺。臉部不可靠近燒杯上方。'),
      micro: hydrolysis(tr('Hot and well mixed: each `OH^-` ion that hits a fat molecule breaks one ester link and frees a soap ion, `RCOO^-`. Three hits leave glycerol.', '加熱並充分混合後：每個撞上油脂分子的 `OH^-` 離子打斷一個酯鍵，釋出一個肥皂離子 `RCOO^-`。碰撞三次後就只剩下甘油。'), 0.7, 1.8),
    },
    {
      title: tr('Simmer and stir for 20 minutes, then switch off the heat', '保持微沸並攪拌 20 分鐘，然後關閉加熱'),
      detail: tr('To check that the reaction is complete, stir one drop of the mixture into a little water in a test tube: no oily droplets should float to the surface.', '要確認反應是否完全，可取一滴混合液，在試管中與少量的水攪勻：水面不應有油滴浮起。'),
      action: { type: 'wait', label: tr('Heat for 20 minutes', '加熱 20 分鐘') },
      effects: [
        { on: 'bk', set: { level2: 0, turbidity: 0.05, color: SOAP_SOLUTION, foam: 0.07, foamColor: '#fbf8ec' }, over: 2.6 },
        { on: 'bk', set: { level: 0.42 }, over: 2.6 },
        { on: 'hot', set: { on: 0 }, over: 0.4, delay: 2.8 },
        { on: 'bk', set: { boil: 0, vapor: 0.08 }, over: 0.5, delay: 2.8 },
      ],
      observe: tr('The oily layer has gone. A clear, amber solution is left, with a little froth on top.', '油層消失了，剩下澄清的琥珀色溶液，表面有少許泡沫。'),
      equation: 'C3H5(OOCC17H33)3 + 3NaOH -> C3H5(OH)3 + 3C17H33COONa',
      explain: tr('All the oil has been hydrolysed. Glycerol and the sodium salt of the fatty acid (the soap) are both soluble in hot aqueous ethanol, so nothing separates yet.', '油已全部水解。甘油和脂肪酸的鈉鹽（肥皂）都能溶於熱的乙醇水溶液，所以還沒有東西析出。'),
    },
    {
      title: tr('Add 20 mL of saturated sodium chloride solution', '加入 20 mL 飽和氯化鈉溶液'),
      detail: tr('Keep stirring while you pour.', '倒入時要持續攪拌。'),
      hints: [tr('The soap is dissolved. Something must be added to make it come out of solution.', '肥皂還溶在溶液中。必須加入某種物質，才能讓它析出。')],
      action: { type: 'add', reagent: 'nacl', to: 'bk', amount: '20 mL' },
      effects: [
        { on: 'bk', set: { level: 0.6, color: SPENT_LYE, turbidity: 0.4, turbidityColor: CURD }, over: 1 },
        { on: 'bk', set: { foam: 0.42, foamColor: CURD, turbidity: 0.14 }, over: 1.6, delay: 0.8 },
        { on: 'hot', set: { stir: 0 }, over: 0.3, delay: 2.4 },
        { on: 'bk', set: { stir: 0 }, over: 0.5, delay: 2.4 },
      ],
      observe: tr('The solution turns milky at once. Soft, cream-white curds separate and float to the top.', '溶液立刻變得像牛奶般混濁。柔軟的米白色凝塊析出，浮到液面。'),
      equation: 'C17H33COO^-(aq) + Na^+(aq) -> C17H33COONa(s)',
      wrong: [
        { if: 'add:water>bk', say: tr('Soap dissolves in water, so water would keep it in solution. A high concentration of salt is needed to force it out.', '肥皂可溶於水，加水只會讓它繼續留在溶液中。需要高濃度的鹽才能迫使它析出。') },
        { if: 'drag:bk>filt', say: tr('The soap is still dissolved: everything would run straight through the paper. Salt it out first.', '肥皂還溶在溶液中：倒下去會全部直接流過濾紙。要先鹽析。') },
      ],
    },
    {
      title: tr('Explain the curds', '說明凝塊的成因'),
      action: {
        type: 'choose',
        prompt: tr('Why does soap separate when concentrated sodium chloride solution is added?', '加入濃氯化鈉溶液後，肥皂為什麼會析出？'),
        options: [
          tr('Salt reacts with glycerol to make more soap', '食鹽與甘油反應生成更多肥皂'),
          tr('Soap is much less soluble in concentrated salt solution, so the high `Na^+` concentration forces it out as a solid', '肥皂在濃食鹽水中的溶解度小得多，高濃度的 `Na^+` 迫使它以固體析出'),
          tr('Salt neutralises the remaining sodium hydroxide', '食鹽中和了剩餘的氫氧化鈉'),
          tr('The salt solution cools the mixture until it freezes', '食鹽水使混合液降溫到凝固'),
        ],
        answer: 1,
        feedback: [
          tr('Glycerol does not react with salt. It stays dissolved in the water.', '甘油不會與食鹽反應，它仍溶在水中。'),
          null,
          tr('Sodium chloride is neutral: it cannot neutralise an alkali.', '氯化鈉是中性的，無法中和鹼。'),
          tr('Nothing freezes. The curds are a different substance from the liquid below.', '沒有東西凝固。凝塊和下方的液體是不同的物質。'),
        ],
      },
      explain: tr('This is **salting out**. The glycerol, the salt and the excess sodium hydroxide all stay in the aqueous layer beneath the soap.', '這就是**鹽析**。甘油、食鹽和過量的氫氧化鈉都留在肥皂下方的水層中。'),
    },
    {
      title: tr('Leave the mixture to cool', '靜置混合物使其冷卻'),
      detail: tr('The curds become firmer as they cool, and a cool mixture is much safer to pour.', '凝塊冷卻後會變得比較結實，而且冷卻後的混合物傾倒起來安全得多。'),
      action: { type: 'wait', label: tr('Cool for 10 minutes', '冷卻 10 分鐘') },
      effects: [
        { on: 'bk', set: { vapor: 0 }, over: 0.6 },
        { on: 'bk', set: { foam: 0.5, turbidity: 0.03 }, over: 2.2 },
      ],
      observe: tr('A thick, cream-white crust of soap floats on a clear, pale yellow liquid.', '一層厚厚的米白色肥皂浮在澄清的淡黃色液體上。'),
      wrong: [{ if: 'drag:bk>filt', say: tr('Let it cool first. Pouring hot alkali is hazardous, and the curds are still too soft to filter well.', '先讓它冷卻。傾倒熱的鹼液很危險，而且凝塊還太軟，不容易過濾。') }],
    },
    {
      title: tr('Filter off the soap', '濾出肥皂'),
      detail: tr('Drag the beaker onto the funnel. Pour down a glass rod, a little at a time, and never fill the paper to the brim.', '把燒杯拖曳到漏斗上。沿著玻璃棒少量分次倒入，液面絕對不可高過濾紙邊緣。'),
      action: { type: 'pour', from: 'bk', to: 'filt' },
      effects: [
        { on: 'bk', set: { level: 0, foam: 0 }, over: 0.9 },
        { on: 'filt', set: { pour: 0.8, pourColor: 'rgba(243,236,212,0.8)', flow: 0.8 }, over: 0.6 },
        { on: 'filt', set: { residue: 0.7, residueColor: CURD }, over: 1.6, delay: 0.5 },
        { on: 'filt', set: { level: 0.5, color: SPENT_LYE }, over: 2.2, delay: 0.6 },
        { on: 'filt', set: { pour: 0 }, over: 1.4, delay: 1.4 },
        { on: 'filt', set: { flow: 0 }, over: 0.4, delay: 3 },
      ],
      observe: tr('Cream-white curds of soap stay on the filter paper. A pale yellow filtrate runs through.', '米白色的肥皂凝塊留在濾紙上，淡黃色的濾液流下。'),
      explain: tr('The filtrate contains the glycerol, the salt, the ethanol and the excess sodium hydroxide. It is still strongly alkaline.', '濾液中含有甘油、食鹽、乙醇和過量的氫氧化鈉，仍然是強鹼性。'),
      safety: tr('Treat the filtrate as corrosive.', '濾液要當作腐蝕性物質處理。'),
    },
    {
      title: tr('Wash the soap with a little ice-cold water', '用少量冰水洗滌肥皂'),
      detail: tr('Two small portions are enough. Too much water, or warm water, would dissolve the soap you have just made.', '少量洗兩次就夠了。水太多或用溫水，都會把剛做好的肥皂溶掉。'),
      action: { type: 'use', tool: 'wash-bottle', on: 'filt' },
      effects: [
        { on: 'filt', set: { pour: 0.3, pourColor: C.water, flow: 0.7 }, over: 0.4 },
        { on: 'filt', set: { pour: 0, residueColor: WASHED, level: 0.58 }, over: 1.5, delay: 0.5 },
        { on: 'filt', set: { flow: 0 }, over: 0.4, delay: 2.1 },
      ],
      observe: tr('The washings drain through and the soap looks whiter.', '洗液流下後，肥皂看起來更白了。'),
      explain: tr('Washing removes most of the sodium hydroxide and salt that cling to the curds.', '洗滌可除去附著在凝塊上的大部分氫氧化鈉和食鹽。'),
    },
    {
      title: tr('Put a small piece of soap into the soft water', '取一小塊肥皂放入軟水'),
      detail: tr('The tube holds 10 mL of deionised water. Use a piece about the size of a pea.', '試管中裝有 10 mL 去離子水。取大約豌豆大小的一塊。'),
      action: { type: 'use', tool: 'spatula', on: 'tS' },
      effects: [
        { on: 'filt', set: { residue: 0.6 }, over: 0.5 },
        { on: 'tS', set: { solid: 0.2, solidKind: 'chunks', solidColor: WASHED }, over: 0.6 },
      ],
      observe: tr('The piece of soap sinks slowly and begins to dissolve.', '肥皂塊慢慢下沉，並開始溶解。'),
    },
    {
      title: tr('Put a piece of the same size into the hard water', '取同樣大小的一塊放入硬水'),
      detail: tr('The hard water is 10 mL of 0.01 M calcium chloride solution. Equal amounts of soap and water make the comparison fair.', '硬水是 10 mL 的 0.01 M 氯化鈣溶液。肥皂和水的用量都相同，比較才公平。'),
      action: { type: 'use', tool: 'spatula', on: 'tH' },
      effects: [
        { on: 'filt', set: { residue: 0.5 }, over: 0.5 },
        { on: 'tH', set: { solid: 0.2, solidKind: 'chunks', solidColor: WASHED }, over: 0.6 },
      ],
      observe: tr('The soap sinks. A faint white haze forms around it.', '肥皂下沉，周圍出現淡淡的白色混濁。'),
    },
    {
      title: tr('Stopper the soft water tube and shake it for 10 seconds', '塞住軟水試管，搖動 10 秒'),
      detail: tr('Click the tube and shake it hard.', '點一下試管，用力搖晃。'),
      action: { type: 'tap', item: 'tS' },
      effects: [
        { on: 'tS', set: { stopper: 1 }, over: 0.2 },
        { on: 'tS', set: { stir: 1 }, over: 0.3, delay: 0.2 },
        { on: 'tS', set: { solid: 0, foam: 0.78, turbidity: 0.1, turbidityColor: WASHED }, over: 1.4, delay: 0.4 },
        { on: 'tS', set: { stir: 0 }, over: 0.6, delay: 1.8 },
      ],
      observe: tr('The soap dissolves and a thick, white **lather** fills the tube. It lasts for minutes.', '肥皂溶解，試管中充滿濃密的白色**泡沫**，可以維持好幾分鐘。'),
      record: [{ label: tr('Soft water', '軟水'), value: tr('thick, lasting lather', '泡沫濃密而持久') }],
    },
    {
      title: tr('Stopper the hard water tube and shake it in the same way', '塞住硬水試管，用同樣的方式搖動'),
      action: { type: 'tap', item: 'tH' },
      effects: [
        { on: 'tH', set: { stopper: 1 }, over: 0.2 },
        { on: 'tH', set: { stir: 1 }, over: 0.3, delay: 0.2 },
        { on: 'tH', set: { solid: 0, turbidity: 0.6, turbidityColor: SCUM, foam: 0.08, foamColor: SCUM }, over: 1.4, delay: 0.4 },
        { on: 'tH', set: { stir: 0 }, over: 0.6, delay: 1.8 },
      ],
      observe: tr('Almost no lather. The water turns cloudy and a grey-white **scum** floats on the surface.', '幾乎沒有泡沫。水變得混濁，表面浮著一層灰白色的**皂垢**。'),
      equation: '2C17H33COO^-(aq) + Ca^2+(aq) -> (C17H33COO)2Ca(s)',
      record: [{ label: tr('Hard water', '硬水'), value: tr('scum, almost no lather', '有皂垢，幾乎沒有泡沫') }],
      micro: {
        caption: tr('Hard water: each `Ca^2+` ion removes two soap ions from solution as insoluble scum. No lather can form until the calcium ions have gone.', '硬水：每個 `Ca^2+` 離子會帶走溶液中的兩個肥皂離子，形成不溶性的皂垢。鈣離子全部除去之前，無法產生泡沫。'),
        speed: 1.2,
        species: {
          soap: { label: 'RCOO^-', color: '#f3ecd4', r: 12 },
          ca: { label: 'Ca^2+', color: '#b9a0e0', r: 9 },
          scum: { label: tr('scum', '皂垢'), color: '#aeaea6', r: 16 },
        },
        init: { soap: 14, ca: 5 },
        rules: [{ a: 'ca', b: 'soap', also: 'soap', out: ['scum'], p: 0.8 }],
        sink: ['scum'],
      },
    },
    {
      title: tr('Identify the scum', '判斷皂垢的成分'),
      action: {
        type: 'choose',
        prompt: tr('What is the scum that forms when soap is used in hard water?', '在硬水中使用肥皂時產生的皂垢是什麼？'),
        options: [
          tr('An insoluble calcium salt of the fatty acid, formed from `Ca^2+` ions and soap ions', '`Ca^2+` 離子與肥皂離子形成的不溶性脂肪酸鈣鹽'),
          tr('Unreacted vegetable oil coming out of the soap', '從肥皂中跑出來的未反應植物油'),
          tr('Sodium chloride left over from salting out', '鹽析時殘留的氯化鈉'),
          tr('Calcium carbonate, the same solid as limescale', '碳酸鈣，與水垢是同一種固體'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Oil would form clear droplets, and it would appear in soft water too.', '油會形成透明的油滴，而且在軟水中也會出現。'),
          tr('Sodium chloride is soluble: it would simply dissolve.', '氯化鈉可溶於水，只會直接溶解。'),
          tr('Limescale forms when temporary hard water is heated. Here the solid appears only when soap is added.', '水垢是暫時硬水加熱後產生的。這裡的固體則是加入肥皂後才出現。'),
        ],
      },
      explain: tr('Soap is wasted until every calcium ion has been precipitated. Soapless detergents do not have this problem, because their calcium salts are soluble.', '在所有鈣離子都沉澱之前，肥皂都被白白消耗掉。合成清潔劑沒有這個問題，因為它們的鈣鹽可溶於水。'),
    },
    {
      title: tr('Check that the alkali was in excess', '確認鹼是過量的'),
      action: {
        type: 'input',
        prompt: tr(`You used 4.55 g of oil. Taking it as glyceryl trioleate (Mr = ${M_OIL}), how many moles of sodium hydroxide are needed to hydrolyse it completely?`, `你使用了 4.55 g 的油。把它當作三油酸甘油酯（Mr = ${M_OIL}），完全水解需要多少莫耳的氫氧化鈉？`),
        answer: (d) => (d['Mass of oil'] / M_OIL) * 3,
        tolerance: 0.03,
        unit: 'mol',
        solution: tr(`Moles of oil = 4.55 ÷ ${M_OIL} = 0.00514 mol. Each molecule has three ester links, so moles of NaOH = 3 × 0.00514 = 0.0154 mol. The 10 mL of 5 M solution held 0.050 mol, about three times what is needed: this is why the soap and the filtrate are still caustic.`, `油的莫耳數 = 4.55 ÷ ${M_OIL} = 0.00514 mol。每個分子有三個酯鍵，所以 NaOH 的莫耳數 = 3 × 0.00514 = 0.0154 mol。10 mL 的 5 M 溶液含有 0.050 mol，大約是所需量的三倍：這就是肥皂和濾液仍具腐蝕性的原因。`),
      },
    },
  ],
  wrong: [
    { if: 'use:lighter>*', say: tr('No naked flames: the beaker contains ethanol. Heat only with the electric hotplate.', '嚴禁明火：燒杯中有乙醇。只能用電加熱板加熱。') },
    { if: 'add:water>bk', say: tr('Extra water is not needed in the beaker: it only dilutes the alkali and slows the reaction.', '燒杯中不需要再加水：加水只會稀釋鹼液，使反應變慢。') },
    { if: 'add:nacl>bk', say: tr('Salt goes in only when the oil has been fully hydrolysed and the heat is off.', '要等油完全水解、並關閉加熱後，才能加入食鹽水。') },
    { if: 'use:spatula>bk', say: tr('Filter and wash the soap first. Straight from the beaker it is soaked in sodium hydroxide.', '先把肥皂過濾並洗滌。直接從燒杯取出的肥皂沾滿了氫氧化鈉。') },
  ],
  summary: [
    tr('Fats and oils are triglycerides: esters of glycerol with three fatty acids.', '油脂是三酸甘油酯：由甘油與三個脂肪酸形成的酯。'),
    tr('Saponification is alkaline hydrolysis: triglyceride + 3NaOH gives glycerol + 3 sodium carboxylate (soap). It goes to completion.', '皂化是鹼性水解：三酸甘油酯 + 3NaOH 生成甘油 + 3 羧酸鈉（肥皂）。反應會進行完全。'),
    tr('Ethanol and stirring let the oil and the aqueous alkali mix. Concentrated sodium chloride then salts the soap out.', '乙醇和攪拌讓油與鹼的水溶液得以混合。之後再用濃氯化鈉溶液把肥皂鹽析出來。'),
    tr('Soap lathers in soft water but forms an insoluble calcium salt, scum, in hard water.', '肥皂在軟水中能起泡，在硬水中則生成不溶性的鈣鹽，也就是皂垢。'),
    tr('Hot concentrated alkali is corrosive and hard to feel on the skin: goggles, gloves, gentle heating, and water at once for any splash.', '熱的濃鹼具腐蝕性，沾到皮膚時又不容易察覺：要戴護目鏡和手套、溫和加熱，一旦濺到就立刻用水沖洗。'),
  ],
  cover: 16,
});
