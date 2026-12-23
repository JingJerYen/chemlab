// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const FOAM = '#f4f6f8';

/**
 * Particle view of the esterification equilibrium. Forward and reverse chances are in the ratio 4 : 1, as Kc is about 4.
 * @param {string} caption @param {number} rate @param {number} speed @param {boolean} catalyst
 * @returns {import('../../src/types').MicroDef}
 */
const equilibrium = (caption, rate, speed, catalyst) => ({
  caption,
  speed,
  medium: 'none',
  species: {
    ol: { label: 'EtOH', color: '#8fd0a8', r: 13 },
    ac: { label: 'CH3COOH', color: '#ff8d7a', r: 16 },
    es: { label: 'ester', color: '#ffd76e', r: 17 },
    w: { label: 'H2O', color: '#bfe2ff', r: 9 },
    h: { label: 'H^+', color: '#ff5a4a', r: 7 },
  },
  init: { ol: 10, ac: 10, h: catalyst ? 4 : 0 },
  rules: [
    { a: 'ac', b: 'ol', out: ['es', 'w'], p: 0.8 * rate },
    { a: 'es', b: 'w', out: ['ac', 'ol'], p: 0.2 * rate },
  ],
});

export default defineExperiment({
  id: 'ester-preparation',
  title: 'Preparing an ester',
  subtitle: 'Warm ethanol and ethanoic acid with an acid catalyst, then pick out ethyl ethanoate by its layer and smell.',
  level: 'adv',
  field: 'organic',
  topics: ['organic-reactions', 'equilibrium'],
  minutes: 35,
  difficulty: 2,
  symbol: 'Es',
  objective: 'Make a small sample of ethyl ethanoate from ethanol and ethanoic acid, compare the result with and without concentrated sulfuric acid, and explain the roles of the catalyst and of the equilibrium.',
  theory: [
    'A carboxylic acid and an alcohol react to form an **ester** and water. The reaction is called esterification, or condensation, because a small molecule (water) is lost as the two join. Ethanoic acid and ethanol give **ethyl ethanoate**: the alcohol supplies the first part of the name and the acid the second.',
    'The reaction is slow and **reversible**. For ethanol and ethanoic acid `Kc` is about 4, so equal amounts of the two reactants reach equilibrium with only about two thirds converted to ester.',
    'A few drops of concentrated sulfuric acid act as a **catalyst**: `H^+` ions protonate the acid group and make it far easier for the alcohol to attack. A catalyst speeds up the forward and reverse reactions equally, so it brings the mixture to equilibrium sooner but does not change `Kc`. Concentrated sulfuric acid also binds some of the water formed, which helps the yield a little.',
    'Small esters are volatile liquids with sweet, fruity smells. They do not mix well with water and are less dense, so the ester floats as an oily layer when the mixture is poured into sodium carbonate solution. The carbonate neutralises the left-over acids, whose sharp smell would otherwise mask the ester.',
  ],
  equations: [
    'CH3COOH + CH3CH2OH <=> CH3COOCH2CH3 + H2O',
    '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
    'H2SO4(aq) + Na2CO3(aq) -> Na2SO4(aq) + H2O(l) + CO2(g)',
  ],
  safety: [
    'Concentrated sulfuric acid is highly corrosive: add it one drop at a time, wear gloves and goggles, and flood any splash on skin with water at once.',
    'Glacial ethanoic acid is corrosive and flammable, with a choking vapour. Keep the bottle stoppered and work in a well-ventilated lab.',
    'Ethanol and ethyl ethanoate are highly flammable: heat only with hot water from a kettle or an electric bath, with no flames in the room.',
    'Smell the product by wafting the vapour towards your nose with your hand. Never sniff directly from the beaker.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'ethanol', name: 'Ethanol', formula: 'CH3CH2OH', color: 'rgba(226,236,240,0.24)', form: 'liquid', hazards: ['flammable'] },
    { id: 'acid', name: 'Glacial ethanoic acid', formula: 'CH3COOH', color: 'rgba(220,232,240,0.26)', form: 'liquid', hazards: ['corrosive', 'flammable'] },
    { id: 'h2so4', name: 'Concentrated sulfuric acid', formula: 'H2SO4', conc: '18 M', color: 'rgba(226,226,210,0.4)', form: 'drops', hazards: ['corrosive'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 96, props: { slots: 3 } },
    { id: 'tA', kind: 'boilingTube', on: 'rack', label: 'Tube A', props: { slot: 0, of: 3 } },
    { id: 'tB', kind: 'boilingTube', on: 'rack', label: 'B: no catalyst', props: { slot: 2, of: 3 }, state: { level: 0.28, color: C.water } },
    { id: 'bath', kind: 'waterBath', x: 286, scale: 0.85, label: 'Water bath, 70 °C', state: { temp: 70 } },
    { id: 'bkA', kind: 'beaker', x: 450, scale: 0.72, label: 'Na2CO3(aq) A', state: { level: 0.45, color: C.base } },
    { id: 'bkB', kind: 'beaker', x: 542, scale: 0.72, label: 'Na2CO3(aq) B', state: { level: 0.45, color: C.base } },
  ],
  micro: {
    caption: 'Tube A: the reactant molecules, before any catalyst is added.',
    medium: 'none',
    speed: 0.7,
    species: {
      ol: { label: 'EtOH', color: '#8fd0a8', r: 13 },
      ac: { label: 'CH3COOH', color: '#ff8d7a', r: 16 },
    },
    init: {},
  },
  steps: [
    {
      title: 'Put 2 mL of ethanol into boiling tube A',
      detail: 'Tube B already holds 2 mL of ethanol and 2 mL of ethanoic acid. It is the control and will get no catalyst.',
      action: { type: 'add', reagent: 'ethanol', to: 'tA', amount: '2 mL' },
      effects: [{ on: 'tA', set: { level: 0.14, color: C.water }, over: 0.8 }],
      observe: 'A colourless liquid.',
      microAdd: { ol: 10 },
    },
    {
      title: 'Add 2 mL of glacial ethanoic acid to tube A',
      detail: '"Glacial" means pure, water-free ethanoic acid. Water is a product of the reaction, so the less there is at the start the better.',
      action: { type: 'add', reagent: 'acid', to: 'tA', amount: '2 mL' },
      effects: [{ on: 'tA', set: { level: 0.28 }, over: 0.8 }],
      observe: 'The two liquids mix completely. The tube smells sharply of vinegar.',
      safety: 'Glacial ethanoic acid burns skin and its vapour stings the eyes and nose.',
      microAdd: { ac: 10 },
    },
    {
      title: 'Add 5 drops of concentrated sulfuric acid to tube A and swirl',
      detail: 'Add the acid drop by drop down the side of the tube. Mixing gives out heat.',
      hints: ['The reaction between an acid and an alcohol is very slow on its own. What speeds it up?'],
      action: { type: 'add', reagent: 'h2so4', to: 'tA', amount: '5 drops' },
      effects: [
        { on: 'tA', set: { level: 0.3, stir: 0.8, vapor: 0.2 }, over: 0.5 },
        { on: 'tA', set: { stir: 0, vapor: 0 }, over: 1, delay: 1.2 },
      ],
      observe: 'The mixture stays colourless and the tube becomes warm.',
      explain: 'Sulfuric acid supplies `H^+` ions, the catalyst. Its reaction with the traces of water present is exothermic.',
      safety: 'Concentrated sulfuric acid causes severe burns. Wipe the bottle and replace its cap straight away.',
      micro: equilibrium('Tube A, cold: `H^+` ions from the catalyst are present, but at room temperature few collisions between acid and alcohol succeed.', 0.03, 0.7, true),
      wrong: [{ if: 'add:h2so4>tB', say: 'Tube B is the control: it must have exactly the same contents as A except for the catalyst.' }],
    },
    {
      title: 'Stand tube A in the hot water bath',
      detail: 'Drag the tube into the bath. Hot water is the safe way to heat flammable liquids.',
      action: { type: 'place', item: 'tA', at: 'bath' },
      effects: [{ on: 'tA', set: { vapor: 0.1 }, over: 1.2, delay: 0.5 }],
      observe: 'Tube A stands in water at about 70 °C.',
    },
    {
      title: 'Stand tube B in the water bath as well',
      detail: 'For a fair comparison both tubes must be at the same temperature for the same time.',
      action: { type: 'place', item: 'tB', at: 'bath' },
      effects: [{ on: 'tB', set: { vapor: 0.1 }, over: 1.2, delay: 0.5 }],
      observe: 'Both tubes are warming side by side.',
    },
    {
      title: 'Leave both tubes in the bath for 10 minutes',
      action: { type: 'wait', label: 'Warm for 10 minutes' },
      effects: [
        { on: 'tA', set: { stir: 0.5 }, over: 0.8 },
        { on: 'tB', set: { stir: 0.5 }, over: 0.8 },
        { on: 'tA', set: { stir: 0, vapor: 0.06 }, over: 1, delay: 1.4 },
        { on: 'tB', set: { stir: 0, vapor: 0.06 }, over: 1, delay: 1.4 },
      ],
      observe: 'Both mixtures are still colourless. By eye, nothing has changed.',
      explain: 'Reactants and products are all colourless liquids that mix, so the ester stays hidden until the mixture is poured into water.',
      micro: equilibrium('Tube A, hot with catalyst: ester and water form, and some turn back into acid and alcohol. The mixture settles at about two thirds ester.', 1, 1.6, true),
    },
    {
      title: 'Predict what happens when tube A is poured into sodium carbonate solution',
      action: {
        type: 'choose',
        prompt: 'Tube A now contains ester, water, unreacted ethanol and ethanoic acid, and sulfuric acid. What will you see when it is poured into sodium carbonate solution?',
        options: [
          'A white precipitate of the ester',
          'Nothing: everything dissolves',
          'Fizzing, then an oily layer floating on the surface',
          'An oily layer that sinks to the bottom',
        ],
        answer: 2,
        feedback: [
          'Ethyl ethanoate is a liquid at room temperature, not a solid.',
          'The acids react with the carbonate, and the ester does not mix well with water.',
          null,
          'Ethyl ethanoate has a density of 0.90 g/mL, lower than that of water.',
        ],
      },
      explain: 'The acids are neutralised and give carbon dioxide. Ethanol dissolves. The ester is left as a separate, less dense layer.',
    },
    {
      title: 'Pour tube A into beaker A',
      detail: 'Pour slowly: the froth can climb out of the beaker.',
      action: { type: 'pour', from: 'tA', to: 'bkA' },
      effects: [
        { on: 'tA', set: { level: 0, vapor: 0 }, over: 0.6 },
        { on: 'bkA', set: { level: 0.56, bubbles: 1, foam: 0.5, foamColor: FOAM }, over: 0.6 },
        { on: 'bkA', set: { bubbles: 0.25, foam: 0.15, level2: 0.07 }, over: 1.4, delay: 1.6 },
        { on: 'bkA', set: { bubbles: 0, foam: 0 }, over: 0.7, delay: 3 },
      ],
      settle: 3.6,
      observe: 'The mixture fizzes. When it settles, a thin **oily layer** floats on the solution.',
      equation: '2CH3COOH(aq) + Na2CO3(aq) -> 2CH3COONa(aq) + H2O(l) + CO2(g)',
      explain: 'Sodium carbonate removes the ethanoic and sulfuric acids as soluble salts. Ethyl ethanoate is only slightly soluble in the salty solution, so it separates.',
      micro: {
        caption: 'In beaker A: carbonate ions take `H^+` from the left-over acid and release `CO2`. Ester molecules do not react and gather into their own layer.',
        species: {
          es: { label: 'ester', color: '#ffd76e', r: 17 },
          ac: { label: 'CH3COOH', color: '#ff8d7a', r: 16 },
          co3: { label: 'CO3^2-', color: '#9ec7ff', r: 14 },
          a: { label: 'CH3COO^-', color: '#ffc2b5', r: 16 },
          co2: { label: 'CO2', color: '#dfe6ec', r: 11 },
        },
        init: { es: 7, ac: 4, co3: 6 },
        rules: [{ a: 'co3', b: 'ac', also: 'ac', out: ['a', 'a', 'co2'], p: 0.7 }],
        rise: ['co2'],
      },
      record: [{ label: 'Tube A (catalyst)', value: 'fizzes, oily layer' }],
    },
    {
      title: 'Waft the vapour from beaker A towards your nose',
      detail: 'Click the beaker. Keep your face well back and fan a little of the vapour towards you with your hand.',
      action: { type: 'tap', item: 'bkA' },
      effects: [
        { on: 'bkA', set: { vapor: 0.35 }, over: 0.6 },
        { on: 'bkA', set: { vapor: 0 }, over: 1.2, delay: 1.4 },
      ],
      observe: 'A sweet, fruity smell, like pear drops or nail-varnish remover. The vinegar smell has gone.',
      explain: 'The smell is ethyl ethanoate. Sodium ethanoate, the salt formed from the left-over acid, is ionic and has no smell.',
      record: [{ label: 'Smell, beaker A', value: 'sweet, fruity' }],
    },
    {
      title: 'Pour tube B, the control, into beaker B',
      action: { type: 'pour', from: 'tB', to: 'bkB' },
      effects: [
        { on: 'tB', set: { level: 0, vapor: 0 }, over: 0.6 },
        { on: 'bkB', set: { level: 0.56, bubbles: 1, foam: 0.8, foamColor: FOAM }, over: 0.6 },
        { on: 'bkB', set: { bubbles: 0.3, foam: 0.2 }, over: 1.4, delay: 1.8 },
        { on: 'bkB', set: { bubbles: 0, foam: 0 }, over: 0.7, delay: 3.1 },
      ],
      settle: 3.7,
      observe: 'Even more fizzing than before, but **no oily layer** forms and there is hardly any fruity smell.',
      explain: 'Nearly all the ethanoic acid in tube B was still there to react with the carbonate. Almost no ester had formed.',
      record: [{ label: 'Tube B (no catalyst)', value: 'fizzes, no layer' }],
    },
    {
      title: 'Explain the difference between the tubes',
      action: {
        type: 'choose',
        prompt: 'Tubes A and B held the same reactants at the same temperature for the same time. Why did B give almost no ester?',
        options: [
          'Without the acid catalyst the reaction is far too slow to get near equilibrium in ten minutes',
          'Without sulfuric acid the equilibrium constant is close to zero',
          'Sulfuric acid is a reactant that ends up in the ester',
          'Tube B needed a higher temperature to reach its activation energy',
        ],
        answer: 0,
        feedback: [
          null,
          'A catalyst does not change the equilibrium constant. Given months, tube B would reach the same position.',
          'The ester is `CH3COOCH2CH3`: it contains no sulfur. The `H^+` is regenerated.',
          'Both tubes were at 70 °C. The catalyst gives a different route with a lower activation energy.',
        ],
      },
      explain: 'The catalyst changes how fast equilibrium is reached, not where it lies.',
    },
    {
      title: 'Improve the yield',
      action: {
        type: 'choose',
        prompt: 'Even with a catalyst, tube A reached equilibrium with only about two thirds of the acid converted. Which change would give a higher yield of ester from the same amount of ethanoic acid?',
        options: [
          'Adding twice as much catalyst',
          'Adding some water at the start',
          'Using a lower temperature for longer',
          'Using a large excess of ethanol',
        ],
        answer: 3,
        feedback: [
          'More catalyst means equilibrium is reached sooner, but its position does not move.',
          'Water is a product. Adding it pushes the equilibrium back towards the reactants.',
          'The enthalpy change is close to zero, so temperature hardly shifts this equilibrium. It would only slow the reaction.',
          null,
        ],
      },
      explain: 'Raising the concentration of one reactant shifts the equilibrium towards the products (Le Chatelier). In industry the ester or the water is also distilled off as it forms.',
    },
    {
      title: 'Name another ester',
      action: {
        type: 'choose',
        prompt: 'Which ester forms when propanoic acid is warmed with methanol and an acid catalyst?',
        options: [
          'Propyl methanoate, `HCOOCH2CH2CH3`',
          'Methyl propanoate, `CH3CH2COOCH3`',
          'Methyl ethanoate, `CH3COOCH3`',
          'Ethyl propanoate, `CH3CH2COOCH2CH3`',
        ],
        answer: 1,
        feedback: [
          'That would need methanoic acid and propan-1-ol: the two parts are the wrong way round.',
          null,
          'The acid has three carbon atoms, so the second word is propanoate.',
          'The alcohol is methanol, with one carbon atom, so the first word is methyl.',
        ],
      },
      explain: 'The alkyl group of the **alcohol** comes first; the **acid** gives the -oate ending.',
    },
    {
      title: 'Calculate the equilibrium constant',
      action: {
        type: 'input',
        prompt: 'In a sealed flask, 1.00 mol of ethanol and 1.00 mol of ethanoic acid reach equilibrium with 0.67 mol of ethyl ethanoate present. Calculate `Kc` for the esterification.',
        answer: (0.67 * 0.67) / (0.33 * 0.33),
        tolerance: 0.05,
        solution: 'At equilibrium: ester 0.67 mol, water 0.67 mol, ethanol 0.33 mol, ethanoic acid 0.33 mol. The volume cancels because there are two moles on each side. Kc = (0.67 × 0.67) ÷ (0.33 × 0.33) = 4.1, with no units.',
      },
      explain: '`Kc` is about 4 whether or not a catalyst is present.',
    },
  ],
  wrong: [
    { if: 'drag:tA>bkA', say: 'Not yet. The mixture needs its catalyst and ten minutes in the hot water bath first.' },
    { if: 'drag:tA>bkB', say: 'Keep the two experiments apart: tube A goes into beaker A.' },
    { if: 'drag:tB>bkA', say: 'Keep the two experiments apart: tube B goes into beaker B.' },
    { if: 'add:water>*', say: 'Water is a product of this equilibrium. Adding it would push the reaction backwards.' },
  ],
  summary: [
    'Carboxylic acid + alcohol ⇌ ester + water: a slow, reversible condensation reaction.',
    'Concentrated sulfuric acid is the catalyst. It shortens the time to reach equilibrium but does not change `Kc`.',
    'Pouring the mixture into sodium carbonate solution removes the acids (fizzing) and leaves the ester as a floating, fruity-smelling layer.',
    'Yield is raised by using an excess of one reactant or by removing a product.',
    'Ester names: alkyl group from the alcohol, then -oate from the acid.',
  ],
  cover: 8,
});
