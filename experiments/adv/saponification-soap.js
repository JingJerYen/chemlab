// @ts-check
import { defineExperiment, C } from '../../src/define.js';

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
    fat: { label: 'fat', color: '#e6c154', r: 17 },
    di: { label: 'di', color: '#dcc777', r: 15 },
    mono: { label: 'mono', color: '#d3cf9c', r: 13 },
    gly: { label: 'glycerol', color: '#8fd0a8', r: 12 },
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
  title: 'Making soap by saponification',
  subtitle: 'Hydrolyse a vegetable oil with hot alkali, salt out the soap and test it in soft and hard water.',
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'synthesis'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Sp',
  objective: 'Make soap by the alkaline hydrolysis of a vegetable oil, separate it by salting out, and compare how it lathers in soft and in hard water.',
  theory: [
    'Fats and oils are **triglycerides**: esters of propane-1,2,3-triol (glycerol) with three long-chain carboxylic acids, the fatty acids. Olive oil is mostly glyceryl trioleate, `C3H5(OOCC17H33)3`, and is treated as that compound here.',
    '**Saponification** is the alkaline hydrolysis of these esters. Hot sodium hydroxide breaks all three ester links, giving glycerol and three sodium carboxylate ions for each molecule of oil. The sodium salts of fatty acids are **soap**. Unlike acid hydrolysis, the reaction goes to completion, because the carboxylate ion does not react with the alcohol to re-form the ester.',
    'Oil and aqueous alkali do not mix, so they react only where the two layers touch. Ethanol dissolves in both, and with stirring it brings the reactants together. The soap is then **salted out**: it is much less soluble in concentrated sodium chloride solution than in water, so it separates as curds, while glycerol, salt and the excess alkali stay in solution.',
    'A soap ion has an ionic head that is attracted to water and a long hydrocarbon tail that dissolves in grease, so it can lift grease into water. In **hard water**, calcium and magnesium ions form insoluble salts with soap ions. This grey **scum** wastes soap: no lather forms until all the calcium ions have been removed.',
  ],
  equations: [
    'C3H5(OOCC17H33)3 + 3NaOH -> C3H5(OH)3 + 3C17H33COONa',
    '2C17H33COO^-(aq) + Ca^2+(aq) -> (C17H33COO)2Ca(s)',
  ],
  safety: [
    '5 M sodium hydroxide is corrosive: it causes severe skin burns and permanent eye damage, and it attacks faster when hot. Wear splash-proof goggles (not safety spectacles) and chemical-resistant gloves.',
    'Heat gently and keep the mixture stirred: hot, thick alkali can spit or froth over. Never look down into the beaker.',
    'Ethanol is highly flammable: no naked flames. Heat only with an electric hotplate.',
    'Alkali on the skin: flood with running water for at least 20 minutes. In the eye: irrigate at once and get medical help.',
    'The crude soap still contains sodium hydroxide. Do not use it on your skin.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'oil', name: 'Vegetable oil (olive)', formula: 'C3H5(OOCC17H33)3', color: C.oil, form: 'liquid' },
    { id: 'naoh', name: 'Sodium hydroxide solution', formula: 'NaOH', conc: '5 M', color: C.base, form: 'solution', hazards: ['corrosive'] },
    { id: 'ethanol', name: 'Ethanol', formula: 'CH3CH2OH', color: ETHANOL, form: 'liquid', hazards: ['flammable'] },
    { id: 'nacl', name: 'Sodium chloride solution', formula: 'NaCl', conc: 'saturated', color: C.water, form: 'solution' },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['spatula', 'wash-bottle', 'lighter'],
  scene: [
    { id: 'hot', kind: 'hotplate', x: 86, scale: 0.9, label: 'Stirrer hotplate' },
    { id: 'bk', kind: 'beaker', on: 'hot', scale: 0.85, state: { color2: C.oil } },
    { id: 'filt', kind: 'filtration', x: 262, label: 'Filter funnel' },
    { id: 'rack', kind: 'rack', x: 440, props: { slots: 3 } },
    { id: 'tS', kind: 'boilingTube', in: 'rack', label: 'Soft water', props: { slot: 0 }, state: { level: 0.3, color: C.water } },
    { id: 'tH', kind: 'boilingTube', in: 'rack', label: 'Hard water', props: { slot: 2 }, state: { level: 0.3, color: C.water } },
  ],
  micro: {
    caption: 'Vegetable oil: large triglyceride molecules (fat). Each one holds three fatty acid chains on a glycerol backbone through three ester links.',
    medium: 'none',
    speed: 0.6,
    species: { fat: { label: 'fat', color: '#e6c154', r: 17 } },
    init: { fat: 5 },
  },
  steps: [
    {
      title: 'Pour 5.0 mL of vegetable oil into the beaker',
      detail: 'The beaker holds a magnetic stirrer bar. 5.0 mL of this oil has a mass of 4.55 g (density 0.91 g/mL).',
      action: { type: 'add', reagent: 'oil', to: 'bk', amount: '5.0 mL' },
      effects: [{ on: 'bk', set: { level: 0.1, color: C.oil }, over: 1.1 }],
      observe: 'A viscous, golden-yellow liquid.',
      record: [{ label: 'Mass of oil', value: 4.55, unit: 'g' }],
    },
    {
      title: 'Add 10 mL of 5 M sodium hydroxide solution',
      detail: 'Pour slowly down the side of the beaker, with the bottle held low, so that nothing splashes.',
      action: { type: 'add', reagent: 'naoh', to: 'bk', amount: '10 mL' },
      effects: [{ on: 'bk', set: { level: 0.22, color: C.base, level2: 0.1 }, over: 1.3 }],
      observe: 'Two layers: the oil floats on the colourless sodium hydroxide solution. They do not mix.',
      safety: '5 M sodium hydroxide is corrosive. Goggles and gloves must be on.',
      record: [{ label: 'Amount of NaOH added', value: 0.05, unit: 'mol' }],
      micro: hydrolysis('Hydroxide ions are in the water layer and the fat molecules in the oil layer. They can meet only where the layers touch, so hardly any react.', 0.01, 0.7),
    },
    {
      title: 'Explain why ethanol is needed',
      action: {
        type: 'choose',
        prompt: 'Heated as two separate layers, the oil and the alkali react very slowly. Ethanol is added next. What is it for?',
        options: [
          'It is a catalyst that lowers the activation energy',
          'It reacts with the oil to make the soap',
          'It dissolves in both the oil and the aqueous alkali, so the reactants can mix',
          'It neutralises the excess sodium hydroxide',
        ],
        answer: 2,
        feedback: [
          'Ethanol does not change the mechanism. It helps in a simpler, physical way.',
          'The soap comes from the oil and the sodium hydroxide. Ethanol is not in the equation.',
          null,
          'Ethanol is not an acid. The alkali has to stay, because it is a reactant.',
        ],
      },
      explain: 'A reaction between two liquids that do not mix can happen only at the boundary between them. A co-solvent and stirring give the reactants a far larger area of contact.',
    },
    {
      title: 'Add 10 mL of ethanol',
      action: { type: 'add', reagent: 'ethanol', to: 'bk', amount: '10 mL' },
      effects: [{ on: 'bk', set: { level: 0.4, level2: 0.09, turbidity: 0.14, turbidityColor: '#efe3b0' }, over: 1.2 }],
      observe: 'The ethanol mixes into the lower layer, which turns slightly cloudy. Most of the oil still floats on top.',
      safety: 'Ethanol is flammable: check that there are no flames nearby.',
    },
    {
      title: 'Think about the hazard before you heat',
      action: {
        type: 'choose',
        prompt: 'During heating, a drop of the hot alkaline mixture spits onto your wrist above the glove. What should you do first?',
        options: [
          'Dab on some dilute acid to neutralise it',
          'Wipe it off with a paper towel and carry on',
          'Wait and see: it feels soapy, not painful',
          'Hold the skin under running water at once, for at least 20 minutes',
        ],
        answer: 3,
        feedback: [
          'Neutralisation gives out heat and adds a second corrosive chemical to the burn. Use water.',
          'Wiping spreads the alkali, and what has soaked in keeps on reacting.',
          'That soapy feeling is the alkali turning the fats in your skin into soap. The lack of pain is what makes it dangerous.',
          null,
        ],
      },
      explain: 'Alkali hydrolyses the fats and proteins of skin: the same reaction as in the beaker. It hurts less than acid at first, so it is often washed off too late. Eyes are at greatest risk, which is why goggles are required.',
    },
    {
      title: 'Switch on the heat and the stirrer',
      detail: 'Click the hotplate. Use a low heat setting: the mixture should simmer gently, not boil hard, or it will froth over and the ethanol will boil away.',
      hints: ['The hotplate both heats and stirs.'],
      action: { type: 'tap', item: 'hot' },
      effects: [
        { on: 'hot', set: { on: 0.7, stir: 1 }, over: 0.4 },
        { on: 'bk', set: { stir: 0.8 }, over: 0.5 },
        { on: 'bk', set: { level: 0.47, level2: 0.02, color: EMULSION, turbidity: 0.75 }, over: 1.6, delay: 0.4 },
        { on: 'bk', set: { boil: 0.14, vapor: 0.2 }, over: 1.2, delay: 1.8 },
      ],
      observe: 'The stirrer breaks the oil into tiny droplets. The mixture becomes a cloudy, pale yellow emulsion and starts to simmer.',
      safety: 'Hot alkali can spit. Keep your face away from the top of the beaker.',
      micro: hydrolysis('Hot and well mixed: each `OH^-` ion that hits a fat molecule breaks one ester link and frees a soap ion, `RCOO^-`. Three hits leave glycerol.', 0.7, 1.8),
    },
    {
      title: 'Simmer and stir for 20 minutes, then switch off the heat',
      detail: 'To check that the reaction is complete, stir one drop of the mixture into a little water in a test tube: no oily droplets should float to the surface.',
      action: { type: 'wait', label: 'Heat for 20 minutes' },
      effects: [
        { on: 'bk', set: { level2: 0, turbidity: 0.05, color: SOAP_SOLUTION, foam: 0.07, foamColor: '#fbf8ec' }, over: 2.6 },
        { on: 'bk', set: { level: 0.42 }, over: 2.6 },
        { on: 'hot', set: { on: 0 }, over: 0.4, delay: 2.8 },
        { on: 'bk', set: { boil: 0, vapor: 0.08 }, over: 0.5, delay: 2.8 },
      ],
      observe: 'The oily layer has gone. A clear, amber solution is left, with a little froth on top.',
      equation: 'C3H5(OOCC17H33)3 + 3NaOH -> C3H5(OH)3 + 3C17H33COONa',
      explain: 'All the oil has been hydrolysed. Glycerol and the sodium salt of the fatty acid (the soap) are both soluble in hot aqueous ethanol, so nothing separates yet.',
    },
    {
      title: 'Add 20 mL of saturated sodium chloride solution',
      detail: 'Keep stirring while you pour.',
      hints: ['The soap is dissolved. Something must be added to make it come out of solution.'],
      action: { type: 'add', reagent: 'nacl', to: 'bk', amount: '20 mL' },
      effects: [
        { on: 'bk', set: { level: 0.6, color: SPENT_LYE, turbidity: 0.4, turbidityColor: CURD }, over: 1 },
        { on: 'bk', set: { foam: 0.42, foamColor: CURD, turbidity: 0.14 }, over: 1.6, delay: 0.8 },
        { on: 'hot', set: { stir: 0 }, over: 0.3, delay: 2.4 },
        { on: 'bk', set: { stir: 0 }, over: 0.5, delay: 2.4 },
      ],
      observe: 'The solution turns milky at once. Soft, cream-white curds separate and float to the top.',
      equation: 'C17H33COO^-(aq) + Na^+(aq) -> C17H33COONa(s)',
      wrong: [
        { if: 'add:water>bk', say: 'Soap dissolves in water, so water would keep it in solution. A high concentration of salt is needed to force it out.' },
        { if: 'drag:bk>filt', say: 'The soap is still dissolved: everything would run straight through the paper. Salt it out first.' },
      ],
    },
    {
      title: 'Explain the curds',
      action: {
        type: 'choose',
        prompt: 'Why does soap separate when concentrated sodium chloride solution is added?',
        options: [
          'Salt reacts with glycerol to make more soap',
          'Soap is much less soluble in concentrated salt solution, so the high `Na^+` concentration forces it out as a solid',
          'Salt neutralises the remaining sodium hydroxide',
          'The salt solution cools the mixture until it freezes',
        ],
        answer: 1,
        feedback: [
          'Glycerol does not react with salt. It stays dissolved in the water.',
          null,
          'Sodium chloride is neutral: it cannot neutralise an alkali.',
          'Nothing freezes. The curds are a different substance from the liquid below.',
        ],
      },
      explain: 'This is **salting out**. The glycerol, the salt and the excess sodium hydroxide all stay in the aqueous layer beneath the soap.',
    },
    {
      title: 'Leave the mixture to cool',
      detail: 'The curds become firmer as they cool, and a cool mixture is much safer to pour.',
      action: { type: 'wait', label: 'Cool for 10 minutes' },
      effects: [
        { on: 'bk', set: { vapor: 0 }, over: 0.6 },
        { on: 'bk', set: { foam: 0.5, turbidity: 0.03 }, over: 2.2 },
      ],
      observe: 'A thick, cream-white crust of soap floats on a clear, pale yellow liquid.',
      wrong: [{ if: 'drag:bk>filt', say: 'Let it cool first. Pouring hot alkali is hazardous, and the curds are still too soft to filter well.' }],
    },
    {
      title: 'Filter off the soap',
      detail: 'Drag the beaker onto the funnel. Pour down a glass rod, a little at a time, and never fill the paper to the brim.',
      action: { type: 'pour', from: 'bk', to: 'filt' },
      effects: [
        { on: 'bk', set: { level: 0, foam: 0 }, over: 0.9 },
        { on: 'filt', set: { pour: 0.8, pourColor: 'rgba(243,236,212,0.8)', flow: 0.8 }, over: 0.6 },
        { on: 'filt', set: { residue: 0.7, residueColor: CURD }, over: 1.6, delay: 0.5 },
        { on: 'filt', set: { level: 0.5, color: SPENT_LYE }, over: 2.2, delay: 0.6 },
        { on: 'filt', set: { pour: 0 }, over: 1.4, delay: 1.4 },
        { on: 'filt', set: { flow: 0 }, over: 0.4, delay: 3 },
      ],
      observe: 'Cream-white curds of soap stay on the filter paper. A pale yellow filtrate runs through.',
      explain: 'The filtrate contains the glycerol, the salt, the ethanol and the excess sodium hydroxide. It is still strongly alkaline.',
      safety: 'Treat the filtrate as corrosive.',
    },
    {
      title: 'Wash the soap with a little ice-cold water',
      detail: 'Two small portions are enough. Too much water, or warm water, would dissolve the soap you have just made.',
      action: { type: 'use', tool: 'wash-bottle', on: 'filt' },
      effects: [
        { on: 'filt', set: { pour: 0.3, pourColor: C.water, flow: 0.7 }, over: 0.4 },
        { on: 'filt', set: { pour: 0, residueColor: WASHED, level: 0.58 }, over: 1.5, delay: 0.5 },
        { on: 'filt', set: { flow: 0 }, over: 0.4, delay: 2.1 },
      ],
      observe: 'The washings drain through and the soap looks whiter.',
      explain: 'Washing removes most of the sodium hydroxide and salt that cling to the curds.',
    },
    {
      title: 'Put a small piece of soap into the soft water',
      detail: 'The tube holds 10 mL of deionised water. Use a piece about the size of a pea.',
      action: { type: 'use', tool: 'spatula', on: 'tS' },
      effects: [
        { on: 'filt', set: { residue: 0.6 }, over: 0.5 },
        { on: 'tS', set: { solid: 0.2, solidKind: 'chunks', solidColor: WASHED }, over: 0.6 },
      ],
      observe: 'The piece of soap sinks slowly and begins to dissolve.',
    },
    {
      title: 'Put a piece of the same size into the hard water',
      detail: 'The hard water is 10 mL of 0.01 M calcium chloride solution. Equal amounts of soap and water make the comparison fair.',
      action: { type: 'use', tool: 'spatula', on: 'tH' },
      effects: [
        { on: 'filt', set: { residue: 0.5 }, over: 0.5 },
        { on: 'tH', set: { solid: 0.2, solidKind: 'chunks', solidColor: WASHED }, over: 0.6 },
      ],
      observe: 'The soap sinks. A faint white haze forms around it.',
    },
    {
      title: 'Stopper the soft water tube and shake it for 10 seconds',
      detail: 'Click the tube.',
      action: { type: 'tap', item: 'tS' },
      effects: [
        { on: 'tS', set: { stopper: 1 }, over: 0.2 },
        { on: 'tS', set: { stir: 1 }, over: 0.3, delay: 0.2 },
        { on: 'tS', set: { solid: 0, foam: 0.78, turbidity: 0.1, turbidityColor: WASHED }, over: 1.4, delay: 0.4 },
        { on: 'tS', set: { stir: 0 }, over: 0.6, delay: 1.8 },
      ],
      observe: 'The soap dissolves and a thick, white **lather** fills the tube. It lasts for minutes.',
      record: [{ label: 'Soft water', value: 'thick, lasting lather' }],
    },
    {
      title: 'Stopper the hard water tube and shake it in the same way',
      action: { type: 'tap', item: 'tH' },
      effects: [
        { on: 'tH', set: { stopper: 1 }, over: 0.2 },
        { on: 'tH', set: { stir: 1 }, over: 0.3, delay: 0.2 },
        { on: 'tH', set: { solid: 0, turbidity: 0.6, turbidityColor: SCUM, foam: 0.08, foamColor: SCUM }, over: 1.4, delay: 0.4 },
        { on: 'tH', set: { stir: 0 }, over: 0.6, delay: 1.8 },
      ],
      observe: 'Almost no lather. The water turns cloudy and a grey-white **scum** floats on the surface.',
      equation: '2C17H33COO^-(aq) + Ca^2+(aq) -> (C17H33COO)2Ca(s)',
      record: [{ label: 'Hard water', value: 'scum, almost no lather' }],
      micro: {
        caption: 'Hard water: each `Ca^2+` ion removes two soap ions from solution as insoluble scum. No lather can form until the calcium ions have gone.',
        speed: 1.2,
        species: {
          soap: { label: 'RCOO^-', color: '#f3ecd4', r: 12 },
          ca: { label: 'Ca^2+', color: '#b9a0e0', r: 9 },
          scum: { label: 'scum', color: '#aeaea6', r: 16 },
        },
        init: { soap: 14, ca: 5 },
        rules: [{ a: 'ca', b: 'soap', also: 'soap', out: ['scum'], p: 0.8 }],
        sink: ['scum'],
      },
    },
    {
      title: 'Identify the scum',
      action: {
        type: 'choose',
        prompt: 'What is the scum that forms when soap is used in hard water?',
        options: [
          'An insoluble calcium salt of the fatty acid, formed from `Ca^2+` ions and soap ions',
          'Unreacted vegetable oil coming out of the soap',
          'Sodium chloride left over from salting out',
          'Calcium carbonate, the same solid as limescale',
        ],
        answer: 0,
        feedback: [
          null,
          'Oil would form clear droplets, and it would appear in soft water too.',
          'Sodium chloride is soluble: it would simply dissolve.',
          'Limescale forms when temporary hard water is heated. Here the solid appears only when soap is added.',
        ],
      },
      explain: 'Soap is wasted until every calcium ion has been precipitated. Soapless detergents do not have this problem, because their calcium salts are soluble.',
    },
    {
      title: 'Check that the alkali was in excess',
      action: {
        type: 'input',
        prompt: `You used 4.55 g of oil. Taking it as glyceryl trioleate (Mr = ${M_OIL}), how many moles of sodium hydroxide are needed to hydrolyse it completely?`,
        answer: (d) => (d['Mass of oil'] / M_OIL) * 3,
        tolerance: 0.03,
        unit: 'mol',
        solution: `Moles of oil = 4.55 ÷ ${M_OIL} = 0.00514 mol. Each molecule has three ester links, so moles of NaOH = 3 × 0.00514 = 0.0154 mol. The 10 mL of 5 M solution held 0.050 mol, about three times what is needed: this is why the soap and the filtrate are still caustic.`,
      },
    },
  ],
  wrong: [
    { if: 'use:lighter>*', say: 'No naked flames: the beaker contains ethanol. Heat only with the electric hotplate.' },
    { if: 'add:water>bk', say: 'Extra water is not needed in the beaker: it only dilutes the alkali and slows the reaction.' },
    { if: 'add:nacl>bk', say: 'Salt goes in only when the oil has been fully hydrolysed and the heat is off.' },
    { if: 'use:spatula>bk', say: 'Filter and wash the soap first. Straight from the beaker it is soaked in sodium hydroxide.' },
  ],
  summary: [
    'Fats and oils are triglycerides: esters of glycerol with three fatty acids.',
    'Saponification is alkaline hydrolysis: triglyceride + 3NaOH gives glycerol + 3 sodium carboxylate (soap). It goes to completion.',
    'Ethanol and stirring let the oil and the aqueous alkali mix. Concentrated sodium chloride then salts the soap out.',
    'Soap lathers in soft water but forms an insoluble calcium salt, scum, in hard water.',
    'Hot concentrated alkali is corrosive and hard to feel on the skin: goggles, gloves, gentle heating, and water at once for any splash.',
  ],
  cover: 16,
});
