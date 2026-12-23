// @ts-check
import { defineExperiment, C } from '../../src/define.js';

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
  title: 'Tests for organic functional groups',
  subtitle: 'Use five test-tube reactions to tell an alkene, alcohol, aldehyde, ketone and carboxylic acid apart.',
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'qualitative-analysis'],
  minutes: 50,
  difficulty: 2,
  symbol: 'Fg',
  objective: 'Carry out the standard test-tube reactions for the C=C, alcohol, aldehyde and carboxylic acid groups on known compounds, then use the pattern of results to identify unknown compounds.',
  theory: [
    'A **functional group** reacts in the same way whatever carbon chain it is attached to, so a few quick tests can place an unknown compound in its family. **Bromine water** is decolourised by the C=C bond of an alkene (electrophilic addition); an alkane has no reaction in the dark, so the orange colour remains.',
    'Hot **acidified potassium dichromate(VI)** oxidises primary and secondary alcohols and aldehydes. The orange `Cr2O7^2-` ion is reduced to green `Cr^3+`. Tertiary alcohols, ketones and carboxylic acids are not oxidised, so the solution stays orange.',
    "Aldehydes are oxidised so easily that even mild oxidising agents work. **Tollens' reagent** contains `[Ag(NH3)2]^+`, which an aldehyde reduces to a mirror of silver metal. **Fehling's solution** contains complexed `Cu^2+`, which is reduced to a brick-red precipitate of copper(I) oxide, `Cu2O`. Ketones cannot be oxidised without breaking a C–C bond, so they give neither result.",
    'A **carboxylic acid** is acidic enough to release carbon dioxide from a carbonate. Alcohols and phenols do not, so fizzing with sodium carbonate picks out the `COOH` group.',
  ],
  equations: [
    'C6H10 + Br2 -> C6H10Br2',
    '3CH3CH2OH + Cr2O7^2- + 8H^+ -> 3CH3CHO + 2Cr^3+ + 7H2O',
    'CH3CH2CHO + 2[Ag(NH3)2]^+ + 3OH^- -> CH3CH2COO^- + 2Ag(s) + 4NH3 + 2H2O',
    'CH3CH2CHO + 2Cu^2+ + 5OH^- -> CH3CH2COO^- + Cu2O(s) + 3H2O',
    '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
  ],
  safety: [
    'Every organic liquid here is flammable: no naked flames. Warm tubes only in the water bath.',
    'Bromine water is harmful and irritant, and cyclohexene has an unpleasant, irritating vapour: work in a fume cupboard or a well-ventilated lab and keep bottles stoppered.',
    'Acidified potassium dichromate(VI) is toxic, a carcinogen and harmful to aquatic life: wear gloves and collect the residues for disposal.',
    "Tollens' reagent must be freshly made and never stored: on standing it can form explosive silver compounds. Rinse the tube with plenty of water as soon as the test is finished.",
    "Fehling's solution contains sodium hydroxide and is corrosive, especially to eyes.",
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'bromine', name: 'Bromine water', formula: 'Br2(aq)', conc: '0.01 M', color: C.bromineWater, form: 'solution', hazards: ['harmful', 'irritant'] },
    { id: 'dichromate', name: 'Acidified potassium dichromate(VI)', formula: 'K2Cr2O7 / H2SO4', conc: '0.1 M', color: C.dichromate, form: 'solution', hazards: ['toxic', 'health', 'oxidizer', 'environment'] },
    { id: 'tollens', name: "Tollens' reagent", formula: '[Ag(NH3)2]^+', color: C.water, form: 'solution', hazards: ['corrosive', 'explosive'] },
    { id: 'fehling', name: "Fehling's solution", formula: 'Cu^2+ / OH^-', color: FEHLING, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'na2co3', name: 'Sodium carbonate solution', formula: 'Na2CO3', conc: '1 M', color: C.base, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 250, props: { slots: 7 } },
    { ...tube('tA', 0, 'Cyclohexane'), state: { level: 0, level2: 0.05 } },
    { ...tube('tB', 1, 'Cyclohexene'), state: { level: 0, level2: 0.05 } },
    tube('tC', 2, 'Ethanol'),
    tube('tD', 3, 'Propanal 1'),
    tube('tE', 4, 'Propanone'),
    tube('tF', 5, 'Propanal 2'),
    tube('tG', 6, 'Ethanoic acid'),
    { id: 'bath', kind: 'waterBath', x: 560, label: 'Water bath, 60 °C', state: { temp: 60 } },
  ],
  micro: {
    caption: 'Tube 1: bromine molecules among alkane molecules. An alkane has only strong single bonds, so nothing reacts.',
    medium: 'none',
    species: {
      ane: { label: 'C6H12', color: '#8fa3b5', r: 15 },
      br: { label: 'Br2', color: '#d9792b', r: 11 },
    },
    init: { ane: 10 },
  },
  steps: [
    {
      title: 'Add 2 mL of bromine water to the cyclohexane and shake',
      detail: 'Hold the tube near the top and flick the base to mix the two layers, then let them separate. Hydrocarbons do not mix with water, so look at **both** layers.',
      hints: ['Start with the hydrocarbons. Which reagent tests for a carbon-carbon double bond?'],
      action: { type: 'add', reagent: 'bromine', to: 'tA', amount: '2 mL' },
      effects: [
        { on: 'tA', set: { level: 0.32, color: C.bromineWater }, over: 0.8 },
        { on: 'tA', set: { stir: 0.9 }, over: 0.3, delay: 0.9 },
        // the bromine moves up into the cyclohexane layer and the water below is left almost colourless
        { on: 'tA', set: { color: 'rgba(246,226,164,0.34)', color2: 'rgba(214,108,26,0.82)' }, over: 1.3, delay: 1.1 },
        { on: 'tA', set: { stir: 0 }, over: 0.6, delay: 2.3 },
      ],
      observe: 'Two layers. On shaking, the orange colour moves into the upper cyclohexane layer, but it does **not** fade.',
      explain: 'Bromine is more soluble in the non-polar hydrocarbon than in water, so it is extracted into the top layer. No reaction: an alkane only reacts with bromine in UV light.',
      microAdd: { br: 6 },
      record: [{ label: 'Cyclohexane + bromine water', value: 'stays orange' }],
    },
    {
      title: 'Add 2 mL of bromine water to the cyclohexene and shake',
      action: { type: 'add', reagent: 'bromine', to: 'tB', amount: '2 mL' },
      effects: [
        { on: 'tB', set: { level: 0.32, color: C.bromineWater }, over: 0.8 },
        { on: 'tB', set: { stir: 0.9 }, over: 0.3, delay: 0.9 },
        { on: 'tB', set: { color: C.water }, over: 1.1, delay: 1.1 },
        { on: 'tB', set: { stir: 0 }, over: 0.6, delay: 2.2 },
      ],
      observe: 'The orange colour disappears within seconds, leaving two colourless layers.',
      equation: 'C6H10 + Br2 -> C6H10Br2',
      explain: 'Bromine adds across the C=C bond to give colourless 1,2-dibromocyclohexane. Decolourising bromine water is the test for unsaturation.',
      micro: {
        caption: 'Tube 2: each `Br2` molecule that meets a C=C bond adds across it. The coloured bromine is used up.',
        medium: 'none',
        species: {
          ene: { label: 'C=C', color: '#6fb8ff', r: 14 },
          br: { label: 'Br2', color: '#d9792b', r: 11 },
          di: { label: 'CBr-CBr', color: '#c9d2da', r: 16 },
        },
        init: { ene: 12, br: 6 },
        rules: [{ a: 'ene', b: 'br', out: ['di'] }],
      },
      record: [{ label: 'Cyclohexene + bromine water', value: 'decolourised' }],
    },
    {
      title: 'Interpret the bromine water test',
      action: {
        type: 'choose',
        prompt: 'Only cyclohexene decolourised the bromine water. What type of reaction took place?',
        options: [
          'Free-radical substitution of hydrogen by bromine',
          'Electrophilic addition of bromine across the C=C bond',
          'Oxidation of the alkene to a carboxylic acid',
          'Bromine dissolving in the hydrocarbon layer',
        ],
        answer: 1,
        feedback: [
          'Substitution needs UV light and is what an alkane does, slowly. It did not happen in tube 1.',
          null,
          'Bromine water is not a strong enough oxidising agent to break the chain like that.',
          'Dissolving happened in the cyclohexane tube, and there the colour stayed.',
        ],
      },
      explain: 'The electron-rich double bond polarises `Br2` and attacks it. Both bromine atoms end up in the product, so the colour is lost.',
    },
    {
      title: 'Add 2 mL of acidified potassium dichromate(VI) to the ethanol',
      detail: 'The dichromate solution is already acidified with dilute sulfuric acid: the oxidation needs `H^+` ions.',
      hints: ['The alcohol needs an oxidising agent. Which reagent is orange?'],
      action: { type: 'add', reagent: 'dichromate', to: 'tC', amount: '2 mL' },
      effects: [{ on: 'tC', set: { level: 0.4, color: C.dichromate }, over: 0.9 }],
      observe: 'A clear orange solution. Nothing seems to happen in the cold.',
      micro: chromiumView('Tube 3, cold: orange `Cr2O7^2-` ions and ethanol molecules collide, but very few collisions have enough energy to react.', 0.004, 0.6),
    },
    {
      title: 'Stand the ethanol tube in the water bath',
      detail: 'Drag the tube into the bath. A water bath at about 60 °C is hot enough and keeps flammable vapour away from flames.',
      hints: ['The oxidation is slow in the cold. How can you warm a flammable liquid safely?'],
      action: { type: 'place', item: 'tC', at: 'bath' },
      effects: [
        { on: 'tC', set: { color: 'rgba(150,128,40,0.86)' }, over: 1.3, delay: 0.5 },
        { on: 'tC', set: { color: C.cr3 }, over: 1.5, delay: 1.8 },
      ],
      observe: 'The orange solution darkens, then turns **green**.',
      equation: '3CH3CH2OH + Cr2O7^2- + 8H^+ -> 3CH3CHO + 2Cr^3+ + 7H2O',
      explain: 'Ethanol, a primary alcohol, is oxidised to ethanal (and on to ethanoic acid if the oxidising agent is in excess). Orange `Cr2O7^2-` is reduced to green `Cr^3+`.',
      micro: chromiumView('Tube 3, hot: each `Cr2O7^2-` ion oxidises three ethanol molecules in turn, passing through unstable Cr(V) and Cr(IV) states, and ends as two green `Cr^3+` ions.', 0.6, 1.5),
      record: [{ label: 'Ethanol + hot acidified dichromate', value: 'orange to green' }],
    },
    {
      title: "Predict the result of Tollens' test",
      action: {
        type: 'choose',
        prompt: "Tollens' reagent contains `[Ag(NH3)2]^+`, a very mild oxidising agent. What do you expect when it is warmed with propanal and with propanone?",
        options: [
          'Both give a silver mirror',
          'Neither reacts',
          'Only propanone gives a silver mirror',
          'Only propanal gives a silver mirror',
        ],
        answer: 3,
        feedback: [
          'A ketone has no hydrogen on the carbonyl carbon, so it cannot be oxidised without breaking a C–C bond.',
          'One of them has a hydrogen atom on the carbonyl carbon and is oxidised very easily.',
          'It is the other way round: think about which one can form a carboxylic acid.',
          null,
        ],
      },
      explain: 'Propanal, `CH3CH2CHO`, is oxidised to propanoate. Propanone, `CH3COCH3`, resists oxidation.',
    },
    {
      title: "Add 2 mL of Tollens' reagent to the first propanal tube",
      detail: "Tollens' reagent is made just before use: add sodium hydroxide to silver nitrate, then just enough ammonia to redissolve the brown precipitate. Use a very clean tube or the silver comes out as a grey powder instead of a mirror.",
      action: { type: 'add', reagent: 'tollens', to: 'tD', amount: '2 mL' },
      effects: [{ on: 'tD', set: { level: 0.4, color: C.water }, over: 0.9 }],
      observe: 'A colourless mixture.',
      safety: "Never keep left-over Tollens' reagent. Wash it away with plenty of water straight after the test.",
    },
    {
      title: "Add 2 mL of Tollens' reagent to the propanone",
      action: { type: 'add', reagent: 'tollens', to: 'tE', amount: '2 mL' },
      effects: [{ on: 'tE', set: { level: 0.4, color: C.water }, over: 0.9 }],
      observe: 'A colourless mixture.',
    },
    {
      title: 'Warm the propanal tube in the water bath',
      detail: 'Do not shake the tube while it warms: the mirror forms on still, clean glass.',
      action: { type: 'place', item: 'tD', at: 'bath' },
      effects: [
        { on: 'tD', set: { turbidity: 0.3, turbidityColor: '#77777c' }, over: 0.9, delay: 0.5 },
        { on: 'tD', set: { mirror: 1 }, over: 2.2, delay: 0.9 },
        { on: 'tD', set: { turbidity: 0 }, over: 1, delay: 2.2 },
      ],
      observe: 'The solution darkens and a bright **silver mirror** coats the inside of the tube.',
      equation: 'CH3CH2CHO + 2[Ag(NH3)2]^+ + 3OH^- -> CH3CH2COO^- + 2Ag(s) + 4NH3 + 2H2O',
      explain: 'The aldehyde is oxidised to the propanoate ion and `Ag^+` is reduced to silver metal, which plates the glass.',
      micro: {
        caption: 'Tube 4: each aldehyde molecule reduces two silver ions to silver atoms, which settle on the glass.',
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
      record: [{ label: "Propanal + Tollens' reagent", value: 'silver mirror' }],
    },
    {
      title: 'Warm the propanone tube in the water bath',
      action: { type: 'place', item: 'tE', at: 'bath' },
      effects: [{ on: 'tE', set: { stir: 0 }, over: 1.2 }],
      settle: 1.6,
      observe: 'No change: the mixture stays colourless and no silver forms.',
      explain: 'A ketone is not oxidised by mild oxidising agents. This difference is how aldehydes and ketones are told apart.',
      record: [{ label: "Propanone + Tollens' reagent", value: 'no change' }],
    },
    {
      title: "Add 2 mL of Fehling's solution to the second propanal tube",
      detail: "Fehling's solution is mixed just before use from A (copper(II) sulfate) and B (alkaline potassium sodium tartrate). The tartrate keeps `Cu^2+` in solution in the alkali.",
      action: { type: 'add', reagent: 'fehling', to: 'tF', amount: '2 mL' },
      effects: [{ on: 'tF', set: { level: 0.4, color: FEHLING }, over: 0.9 }],
      observe: 'A clear, deep blue solution.',
    },
    {
      title: 'Warm this tube in the water bath as well',
      action: { type: 'place', item: 'tF', at: 'bath' },
      effects: [
        { on: 'tF', set: { color: 'rgba(60,128,120,0.84)', turbidity: 0.55, turbidityColor: '#9a7a34' }, over: 1.2, delay: 0.5 },
        { on: 'tF', set: { turbidityColor: BRICK, turbidity: 0.8, color: 'rgba(150,170,214,0.4)' }, over: 1, delay: 1.6 },
        { on: 'tF', set: { turbidity: 0.12, ppt: 0.42, pptColor: BRICK }, over: 1.3, delay: 2.5 },
      ],
      settle: 3.8,
      observe: 'The blue solution turns murky green, then a **brick-red precipitate** forms and settles.',
      equation: 'CH3CH2CHO + 2Cu^2+ + 5OH^- -> CH3CH2COO^- + Cu2O(s) + 3H2O',
      explain: 'The aldehyde reduces blue `Cu^2+` to copper(I), which precipitates as brick-red `Cu2O`. A ketone would leave the solution blue.',
      micro: {
        caption: 'Tube 6: the aldehyde reduces blue `Cu^2+` ions. The copper(I) formed drops out as solid `Cu2O`.',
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
      record: [{ label: "Propanal + Fehling's solution", value: 'brick-red precipitate' }],
    },
    {
      title: 'Add 2 mL of sodium carbonate solution to the ethanoic acid',
      hints: ['Which functional group is acidic enough to react with a carbonate?'],
      action: { type: 'add', reagent: 'na2co3', to: 'tG', amount: '2 mL' },
      effects: [
        { on: 'tG', set: { level: 0.4, color: C.water, bubbles: 1, foam: 0.35, foamColor: '#f4f6f8' }, over: 0.7 },
        { on: 'tG', set: { bubbles: 0.3, foam: 0.1 }, over: 1.2, delay: 2 },
        { on: 'tG', set: { bubbles: 0, foam: 0 }, over: 0.8, delay: 3.2 },
      ],
      settle: 3.6,
      observe: 'Vigorous **fizzing**: a colourless gas is given off.',
      equation: '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
      explain: 'The gas is carbon dioxide (it turns limewater milky). Of the common organic families, only carboxylic acids are strong enough acids to do this.',
      micro: {
        caption: 'Tube 7: two acid molecules give their `H^+` to one carbonate ion, which falls apart into water and `CO2` gas.',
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
      record: [{ label: 'Ethanoic acid + sodium carbonate', value: 'fizzes' }],
    },
    {
      title: 'Identify unknown X',
      detail: 'The same five tests were run on an unknown liquid, X. Its results are in the question.',
      action: {
        type: 'choose',
        prompt: 'X leaves bromine water orange, turns hot acidified dichromate green, gives no silver mirror, leaves Fehling\'s solution blue and does not fizz with sodium carbonate. Which compound could X be?',
        options: ['Butanal', 'Butanoic acid', 'Butan-2-ol', '2-Methylpropan-2-ol'],
        answer: 2,
        feedback: [
          "An aldehyde would give a silver mirror and a brick-red precipitate.",
          'A carboxylic acid would fizz with sodium carbonate, and it cannot be oxidised by dichromate.',
          null,
          'This is a tertiary alcohol: it is not oxidised, so the dichromate would stay orange.',
        ],
      },
      explain: 'X is oxidised by dichromate but is not an aldehyde, so it is a primary or secondary alcohol. Butan-2-ol is oxidised to the ketone butanone.',
      record: [{ label: 'Unknown X', value: 'butan-2-ol (an alcohol)' }],
    },
    {
      title: 'Identify unknown Y',
      action: {
        type: 'choose',
        prompt: "Y decolourises bromine water at once and fizzes with sodium carbonate, but gives no silver mirror with Tollens' reagent. Which compound fits?",
        options: ['Propenoic acid, `CH2=CHCOOH`', 'Propanoic acid, `CH3CH2COOH`', 'Prop-2-en-1-ol, `CH2=CHCH2OH`', 'Propanal, `CH3CH2CHO`'],
        answer: 0,
        feedback: [
          null,
          'It would fizz, but with no C=C bond it could not decolourise bromine water.',
          'It has the C=C bond, but an alcohol does not release carbon dioxide from a carbonate.',
          "An aldehyde would give a silver mirror, and it does not fizz with a carbonate.",
        ],
      },
      explain: 'Two positive tests mean two functional groups: a C=C bond and a `COOH` group in the same molecule.',
      record: [{ label: 'Unknown Y', value: 'propenoic acid' }],
    },
  ],
  wrong: [
    { if: 'drag:tA>bath', say: 'The bromine water test is done cold. Warming bromine only drives toxic vapour into the lab.' },
    { if: 'drag:tB>bath', say: 'The bromine water test is done cold. Warming bromine only drives toxic vapour into the lab.' },
    { if: 'drag:tG>bath', say: 'The carbonate test needs no heat: a carboxylic acid fizzes in the cold.' },
    { if: 'add:fehling>tD', say: "The first propanal tube is for Tollens' reagent. Fehling's solution goes into the second propanal tube." },
    { if: 'add:water>*', say: 'Water would only dilute the sample. Choose the reagent that tests for the functional group.' },
  ],
  summary: [
    'Alkene: decolourises bromine water by electrophilic addition. An alkane leaves it orange.',
    'Primary and secondary alcohols (and aldehydes): hot acidified dichromate(VI) turns from orange to green.',
    "Aldehyde: silver mirror with Tollens' reagent and a brick-red precipitate with Fehling's solution. Ketones give neither.",
    'Carboxylic acid: fizzes with sodium carbonate, giving off `CO2`.',
    'An unknown is identified from the whole pattern of positive and negative results, not from one test.',
  ],
  cover: 13,
});
