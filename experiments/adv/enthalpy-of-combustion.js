// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const T1 = 21.0;
const T2 = 46.0;
const M_BEFORE = 187.54;
const M_AFTER = 186.9;
const M_ETHANOL = 46.0; // g mol^-1
const C_WATER = 4.18; // J g^-1 K^-1
const ETHANOL = 'rgba(214,232,244,0.38)';

const SPECIES = {
  eth: { label: 'C2H5OH', color: '#7fc8a9', r: 15 },
  o2: { label: 'O2', color: '#ff6b5e', r: 10 },
  n2: { label: 'N2', color: '#8fc7ff', r: 10 },
  co: { label: 'CO', color: '#8a8f98', r: 10 },
  co2: { label: 'CO2', color: '#c9ced6', r: 11 },
  w: { label: 'H2O', color: '#dfefff', r: 8 },
};

export default defineExperiment({
  id: 'enthalpy-of-combustion',
  title: 'Enthalpy of combustion of ethanol',
  subtitle: 'Heat water with a spirit burner, weigh the fuel used and calculate ΔHc.',
  level: 'adv',
  field: 'physical',
  topics: ['thermochemistry'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Hc',
  objective: 'Burn a weighed amount of ethanol under a known mass of water, measure the temperature rise and calculate the enthalpy change of combustion per mole of ethanol.',
  theory: [
    'The **standard enthalpy change of combustion**, ΔHc, is the enthalpy change when one mole of a substance burns completely in oxygen under standard conditions. For ethanol the data-book value is −1367 kJ mol⁻¹.',
    'In this simple calorimeter the flame heats a known mass of water. The heat gained by the water is `q = mcΔT`, with c = 4.18 J g⁻¹ K⁻¹. The mass of ethanol burned is found by weighing the burner before and after, and converted to moles with M = 46.0 g mol⁻¹.',
    'ΔHc = −q ÷ moles of ethanol burned. The method assumes that all the heat from the flame goes into the water and that the ethanol burns completely. Neither is true, so the result is always much less exothermic than the data-book value.',
  ],
  equations: ['C2H5OH(l) + 3O2(g) -> 2CO2(g) + 3H2O(l)'],
  safety: [
    'Ethanol is highly flammable. Keep the stock bottle closed and well away from any flame, and never refill a burner that is hot or alight.',
    'Put the flame out by replacing the cap. Never blow it out and never carry a lit burner.',
    'Stand the burner on a heatproof mat, tie back long hair and keep sleeves and papers clear of the flame.',
    'The flask, clamp and water stay hot after the flame is out: let them cool before you dismantle the apparatus.',
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'ethanol', name: 'Ethanol (stock bottle)', formula: 'C2H5OH', color: ETHANOL, form: 'liquid', hazards: ['flammable'] },
  ],
  tools: ['lighter', { id: 'cap', name: 'Burner cap', icon: 'lid' }, 'stirrer'],
  scene: [
    { id: 'stand', kind: 'stand', x: 300, scale: 0.75, label: 'Clamp stand', props: { side: 'right', clampY: 283, reach: 96 } },
    { id: 'mat', kind: 'petri', x: 372, label: 'Heatproof mat' },
    // no captions on the clamped flask and its thermometer: they would sit in the flame. `title` names them in hints.
    { id: 'can', kind: 'flask', on: 'stand', scale: 0.9, props: { title: 'flask of water' }, state: { temp: T1 } },
    { id: 'thermo', kind: 'thermometer', in: 'can', props: { dx: 0 } },
    // the caption is switched off while the burner sits on the balance, where it would cover the display
    { id: 'burner', kind: 'spiritBurner', x: 540, props: { title: 'spirit burner' }, state: { level: 0.72, color: ETHANOL, label: 'Spirit burner' } },
    { id: 'balance', kind: 'balance', x: 700, label: 'Balance', state: { reading: '0.00', unit: 'g' } },
  ],
  micro: {
    caption: 'Above the wick: ethanol vapour mixed with air. Nothing happens until the mixture is lit.',
    medium: 'gas',
    species: SPECIES,
    init: { eth: 5, o2: 14, n2: 8 },
  },
  steps: [
    {
      title: 'Measure 100 mL of water into the clamped flask',
      detail: 'Use a measuring cylinder. 100 mL of water has a mass of 100 g.',
      action: { type: 'add', reagent: 'water', to: 'can', amount: '100 mL' },
      effects: [{ on: 'can', set: { level: 0.5, color: C.water, temp: T1 }, over: 1.2 }],
      observe: 'The clamped flask holds 100 g of water.',
      wrong: [{ if: 'add:ethanol>can', say: 'The ethanol is the fuel and is already in the burner. The flask holds the water that will be heated.' }],
    },
    {
      title: 'Record the starting temperature of the water',
      detail: 'Click the thermometer. Stir first and wait for a steady reading.',
      action: { type: 'measure', item: 'thermo' },
      record: [{ label: 'Initial temperature', value: T1, unit: '°C' }],
      observe: 'Water before heating: 21.0 °C.',
    },
    {
      title: 'Put the capped spirit burner on the balance',
      detail: 'Weigh the burner with its cap on. Ethanol evaporates quickly from an open wick, and that loss would be counted as fuel burned.',
      action: { type: 'place', item: 'burner', at: 'balance', how: 'on' },
      effects: [{ on: 'burner', set: { label: '' } }, { on: 'balance', set: { reading: M_BEFORE.toFixed(2) }, over: 0.3 }],
      observe: 'The balance shows the mass of burner, cap and ethanol.',
    },
    {
      title: 'Record the mass of the burner before burning',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of burner before', value: M_BEFORE, unit: 'g' }],
      observe: 'Burner before: 187.54 g.',
    },
    {
      title: 'Stand the burner on the mat under the flask',
      detail: 'The tip of the flame should just touch the base of the flask. The bigger the gap, the more heat misses the water.',
      action: { type: 'place', item: 'burner', at: 'mat', how: 'on' },
      effects: [{ on: 'burner', set: { label: 'Spirit burner' } }, { on: 'balance', set: { reading: '0.00' }, over: 0.3 }],
      observe: 'The wick is a few centimetres below the base of the flask.',
    },
    {
      title: 'Predict the result',
      action: {
        type: 'choose',
        prompt: 'Some heat from the flame will warm the air and the glass instead of the water. How will your value of ΔHc compare with the data-book value of −1367 kJ mol⁻¹?',
        options: [
          'Less exothermic (a smaller negative number)',
          'More exothermic (a larger negative number)',
          'The same, because the mass of ethanol burned is measured accurately',
          'Positive, because heat is taken in by the water',
        ],
        answer: 0,
        feedback: [
          null,
          'Heat that misses the water is not counted, so q comes out too small, not too large.',
          'The mass of fuel is accurate, but the heat it gives out is only partly captured.',
          'The water takes in heat, but ΔHc describes the reaction, which gives heat out.',
        ],
      },
      explain: 'Only the heat that reaches the water is measured. A smaller q for the same moles of fuel gives a less exothermic ΔHc.',
    },
    {
      title: 'Take off the cap and light the wick',
      action: { type: 'use', tool: 'lighter', on: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0.85 }, over: 0.4 },
        { on: 'can', set: { frost: 0.4 }, over: 0.8, delay: 0.3 },
        { on: 'can', set: { frost: 0 }, over: 1, delay: 2 },
        { on: 'can', set: { temp: 24.0 }, over: 2.8, delay: 0.4 },
      ],
      observe: 'A steady flame with a yellow tip plays on the base of the flask. Mist forms on the cold glass for a moment, then clears, and the temperature starts to rise.',
      equation: 'C2H5OH(l) + 3O2(g) -> 2CO2(g) + 3H2O(l)',
      explain: 'The mist is water, one of the products of combustion, condensing on the cold flask.',
      micro: {
        caption: 'In the flame ethanol reacts with oxygen to give `CO2` and `H2O`, by way of `CO`. Where oxygen runs short some `CO` is left: incomplete combustion.',
        medium: 'gas',
        speed: 2,
        species: SPECIES,
        init: { eth: 5, o2: 14, n2: 8 },
        rules: [
          { a: 'eth', b: 'o2', also: 'o2', out: ['co', 'co', 'w', 'w', 'w'] },
          { a: 'co', b: 'co', also: 'o2', out: ['co2', 'co2'] },
        ],
        rise: ['co2', 'w'],
      },
    },
    {
      title: 'Heat the water, stirring all the time',
      detail: 'Stir gently with the thermometer so the whole of the water is at one temperature. Aim for a rise of about 25 °C: big enough to measure well, small enough to limit heat loss.',
      action: { type: 'wait', label: 'Heat until about 45 °C' },
      effects: [
        { on: 'can', set: { stir: 0.5 }, over: 0.4 },
        { on: 'can', set: { temp: 44.6 }, over: 3 },
        { on: 'burner', set: { level: 0.64 }, over: 3 },
        { on: 'can', set: { stir: 0 }, over: 0.5, delay: 2.8 },
      ],
      observe: 'The temperature climbs steadily to about 45 °C. The level of ethanol in the burner has dropped a little.',
      settle: 3.3,
    },
    {
      title: 'Put the flame out with the cap',
      detail: 'Cap the burner the moment you stop heating.',
      action: { type: 'use', tool: 'cap', on: 'burner' },
      effects: [
        { on: 'burner', set: { on: 0 }, over: 0.2 },
        { on: 'can', set: { temp: 45.6 }, over: 1.2, ease: 'out' },
      ],
      observe: 'The flame goes out. The thermometer is still creeping up, and the base of the flask is black with soot.',
      explain: 'Soot is carbon: a sign that some of the ethanol did not burn completely.',
    },
    {
      title: 'Explain the cap',
      action: {
        type: 'choose',
        prompt: 'Why must the cap go straight back on, and stay on while the burner is weighed again?',
        options: [
          'To keep oxygen away from the ethanol so it cannot react',
          'To stop the wick absorbing water from the air',
          'To stop ethanol evaporating, which would be counted as fuel burned',
          'To keep the burner hot until it is weighed',
        ],
        answer: 2,
        feedback: [
          'Ethanol does not react with air at room temperature unless it is lit.',
          'A wick takes up a negligible mass of water in a few minutes.',
          null,
          'A hot object is harder to weigh accurately, not easier.',
        ],
      },
      explain: 'Ethanol is volatile. Any that evaporates makes the mass loss larger than the mass actually burned, and so makes ΔHc look even less exothermic.',
    },
    {
      title: 'Keep stirring until the temperature stops rising',
      action: { type: 'use', tool: 'stirrer', on: 'can' },
      effects: [{ on: 'can', set: { temp: T2 }, over: 1.3, ease: 'out' }],
      observe: 'The reading peaks at 46.0 °C and then starts to fall.',
      explain: 'The hot glass and the layer of water at the bottom go on passing heat to the rest of the water for a few seconds after the flame is out.',
    },
    {
      title: 'Record the highest temperature',
      action: { type: 'measure', item: 'thermo' },
      record: [{ label: 'Maximum temperature', value: T2, unit: '°C' }],
      observe: 'Water after heating: 46.0 °C.',
    },
    {
      title: 'Put the capped burner back on the balance',
      action: { type: 'place', item: 'burner', at: 'balance', how: 'on' },
      effects: [{ on: 'burner', set: { label: '' } }, { on: 'balance', set: { reading: M_AFTER.toFixed(2) }, over: 0.3 }],
      observe: 'The burner is lighter than before.',
    },
    {
      title: 'Record the mass of the burner after burning',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of burner after', value: M_AFTER, unit: 'g' }],
      observe: 'Burner after: 186.90 g.',
    },
    {
      title: 'Calculate the heat gained by the water',
      action: {
        type: 'input',
        prompt: '100 g of water was heated from your initial to your maximum temperature. With c = 4.18 J g⁻¹ K⁻¹, how much heat did the water gain, in kJ?',
        answer: (d) => (100 * C_WATER * (d['Maximum temperature'] - d['Initial temperature'])) / 1000,
        tolerance: 0.02,
        unit: 'kJ',
        solution: 'ΔT = 46.0 − 21.0 = 25.0 °C. q = mcΔT = 100 × 4.18 × 25.0 = 10 450 J = 10.45 kJ.',
      },
    },
    {
      title: 'Calculate the moles of ethanol burned',
      hints: ['The mass burned is the loss in mass of the burner.'],
      action: {
        type: 'input',
        prompt: 'Use the two masses of the burner and M(`C2H5OH`) = 46.0 g mol⁻¹. How many moles of ethanol were burned?',
        answer: (d) => (d['Mass of burner before'] - d['Mass of burner after']) / M_ETHANOL,
        tolerance: 0.02,
        unit: 'mol',
        solution: 'Mass burned = 187.54 − 186.90 = 0.64 g. Moles = 0.64 ÷ 46.0 = 0.0139 mol.',
      },
    },
    {
      title: 'Calculate the enthalpy change of combustion',
      hints: ['Divide the heat in kJ by the moles of ethanol.', 'Combustion gives out heat, so ΔHc is negative.'],
      action: {
        type: 'input',
        prompt: 'What is your experimental ΔHc for ethanol, in kJ mol⁻¹? Include the sign.',
        answer: (d) => (-(100 * C_WATER * (d['Maximum temperature'] - d['Initial temperature'])) / 1000) / ((d['Mass of burner before'] - d['Mass of burner after']) / M_ETHANOL),
        tolerance: 0.025,
        unit: 'kJ mol^-1',
        solution: 'ΔHc = −q ÷ n = −10.45 kJ ÷ 0.0139 mol = −751 kJ mol⁻¹. That is only about 55 % of the data-book value, −1367 kJ mol⁻¹.',
      },
    },
    {
      title: 'Name the main sources of error',
      action: {
        type: 'choose',
        prompt: 'Your value is about −750 kJ mol⁻¹ instead of −1367 kJ mol⁻¹. Which pair of errors explains most of the difference?',
        options: [
          'The balance and the thermometer are not precise enough',
          'Heat lost to the surroundings, and incomplete combustion of the ethanol',
          'The water was not pure, and the ethanol was too cold',
          'Too much water was used, and the flame was too hot',
        ],
        answer: 1,
        feedback: [
          'Their uncertainties are about 1 % or less. They cannot explain a result that is 45 % out.',
          null,
          'Deionised water was used, and the starting temperature of the fuel has almost no effect.',
          'More water or a hotter flame would change ΔT, but not the heat released per mole.',
        ],
      },
      explain: 'Much of the heat warms the air, the flask, the clamp and the thermometer instead of the water. The soot on the flask shows that some ethanol burned to carbon and carbon monoxide, which releases less energy than burning to `CO2`. A draught shield, a lid, a copper can and a supply of oxygen all bring the value closer to −1367 kJ mol⁻¹.',
    },
  ],
  wrong: [
    { if: 'add:ethanol>burner', say: 'The burner is already filled. Never add ethanol near a flame or to a warm burner.' },
    { if: 'add:water>burner', say: 'Water goes in the flask. The burner holds the ethanol.' },
    { if: 'use:lighter>can', say: 'Light the wick of the spirit burner, not the flask.' },
    { if: 'drag:burner>can', say: 'The burner stands on the mat under the flask, or on the balance when you weigh it.' },
  ],
  summary: [
    'Heat gained by the water: `q = mcΔT` = 100 × 4.18 × 25.0 = 10.45 kJ.',
    'Moles of fuel = loss in mass of the burner ÷ molar mass. ΔHc = −q ÷ moles.',
    'The result (about −750 kJ mol⁻¹) is far less exothermic than −1367 kJ mol⁻¹ because of heat loss and incomplete combustion.',
    'Weigh the burner capped, keep the flame close to the flask, stir, and shield the apparatus from draughts.',
  ],
  cover: 7,
});
