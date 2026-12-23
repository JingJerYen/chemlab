// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const MIXTURE = 'rgba(196,224,240,0.3)';
const DISTILLATE = 'rgba(206,230,244,0.3)';
const BLUE_FLAME = '#6f9bff';

const ML_PER_SECOND = 1 / 30; // a steady 2 mL of distillate per minute
const FRACTION_1 = 20; // mL collected before the receiver is changed
const TOTAL = 32; // mL collected when the heating is stopped

/** Still-head temperature (°C) after `v` mL of distillate has been collected. */
const headTemp = (v) => 78.2 + 21.6 / (1 + Math.exp(-(v - 22) / 0.9));

/** @returns {[number, number][]} */
const curve = () => {
  /** @type {[number, number][]} */
  const pts = [];
  for (let v = 0; v <= TOTAL; v += 0.5) pts.push([v, Number(headTemp(v).toFixed(1))]);
  return pts;
};

/**
 * Particle view of the liquid in the flask: molecules escape into the vapour at different rates.
 * @param {string} caption @param {number} e @param {number} w @param {number} eRate @param {number} wRate
 * @returns {import('../../src/types').MicroDef}
 */
const view = (caption, e, w, eRate, wRate) => ({
  caption,
  medium: 'none',
  speed: 1.4,
  species: {
    e: { label: 'EtOH', color: '#8fd0a8', r: 13 },
    w: { label: 'H2O', color: '#7fb6ea', r: 10 },
    ev: { label: 'EtOH', color: '#d6f2e0', r: 13 },
    wv: { label: 'H2O', color: '#d4e8fa', r: 10 },
  },
  init: { e, w },
  rules: [
    { a: 'e', out: ['ev'], rate: eRate },
    { a: 'w', out: ['wv'], rate: wRate },
  ],
  rise: ['ev', 'wv'],
});

export default defineExperiment({
  id: 'fractional-distillation',
  title: 'Fractional distillation',
  subtitle: 'Separate ethanol from water with a fractionating column and follow the still-head temperature.',
  level: 'adv',
  field: 'organic',
  topics: ['separation'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Fd',
  objective: 'Separate a mixture of ethanol and water by fractional distillation, use the still-head temperature to decide when to change the receiver, and test the fractions to show which is rich in ethanol.',
  theory: [
    'Ethanol (boiling point 78 °C) and water (100 °C) mix completely, so they cannot be separated by filtering or with a separating funnel. Their boiling points are different, so they can be separated by **distillation**: the vapour above the boiling mixture is always richer in the more volatile ethanol than the liquid is.',
    'With boiling points only 22 °C apart, one simple distillation gives a poor separation. A **fractionating column**, packed with glass beads, sits between the flask and the still head. Rising vapour condenses on the cooler beads and is boiled again by the hotter vapour following it. Each of these cycles enriches the vapour in ethanol, so the column does the work of many distillations in a row.',
    'The thermometer bulb sits level with the side arm, where it reads the boiling point of the vapour about to enter the condenser. While nearly pure ethanol is coming over it stays close to 78 °C. When the ethanol is almost used up it climbs towards 100 °C: the signal to change the receiver. Ethanol and water form an azeotrope, so the best possible distillate is about 96 % ethanol.',
  ],
  equations: ['C2H5OH(l) <=> C2H5OH(g)', 'C2H5OH + 3O2 -> 2CO2 + 3H2O'],
  safety: [
    'Ethanol and its vapour are highly flammable. Heat with an electric mantle only, and keep all flames away while the apparatus is running.',
    'Clamp the flask and column securely. Never heat a sealed apparatus: the receiver adapter must be open to the air.',
    'Add anti-bumping granules before heating, and never distil to dryness.',
    'Test the fractions only after the mantle is off, using 1 mL on a watch glass on a heatproof mat well away from the receiver. Tie back long hair.',
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [
    { id: 'mixture', name: 'Ethanol and water mixture', formula: 'C2H5OH / H2O', conc: 'unknown', color: MIXTURE, form: 'liquid', hazards: ['flammable'] },
    { id: 'granules', name: 'Anti-bumping granules', color: '#e6e1d6', form: 'solid' },
  ],
  tools: [{ id: 'teat', name: 'Teat pipette', icon: 'dropper' }, 'splint-lit', 'splint-glow'],
  scene: [
    { id: 'f1', kind: 'flask', x: 44, scale: 0.68, label: 'Fraction 1', state: { visible: 0, level: 0.5, color: DISTILLATE } },
    { id: 'wgA', kind: 'watchGlass', x: 140, scale: 0.85, label: 'Watch glass A' },
    { id: 'wgB', kind: 'watchGlass', x: 250, scale: 0.85, label: 'Watch glass B' },
    { id: 'stand', kind: 'stand', x: 329, scale: 0.85, props: { side: 'right', clampY: 205 } },
    { id: 'still', kind: 'distillation', x: 550, label: 'Fractional distillation', props: { column: true }, state: { level: 0, temp: 21 } },
  ],
  micro: view('In the cold mixture, ethanol and water molecules are evenly mixed. Few have enough energy to escape.', 12, 18, 0.004, 0.001),
  steps: [
    {
      title: 'Pour 50.0 mL of the ethanol and water mixture into the flask',
      detail: 'The flask should be no more than about half full, to leave room for boiling.',
      action: { type: 'add', reagent: 'mixture', to: 'still', amount: '50.0 mL' },
      effects: [{ on: 'still', set: { level: 0.6, color: MIXTURE }, over: 1.2 }],
      observe: 'A colourless liquid. It looks like a single substance.',
      record: [{ label: 'Volume of mixture', value: 50, unit: 'mL' }],
    },
    {
      title: 'Add a few anti-bumping granules',
      detail: 'They give vapour bubbles a place to form, so the mixture boils smoothly instead of superheating and then erupting up the column.',
      action: { type: 'add', reagent: 'granules', to: 'still', amount: '3 or 4' },
      effects: [{ on: 'still', set: { solid: 0.14, solidKind: 'granules', solidColor: '#e6e1d6' }, over: 0.6 }],
      observe: 'The granules sink to the bottom of the flask.',
    },
    {
      title: 'Predict what distils first',
      action: {
        type: 'choose',
        prompt: 'Ethanol boils at 78 °C and water at 100 °C. When the mixture is heated under a fractionating column, what comes over first, and at what still-head temperature?',
        options: [
          'Water, at 100 °C, because there is more of it',
          'An ethanol-rich liquid, at about 78 °C',
          'Both together, at a steady 89 °C',
          'Nothing until 100 °C, then both at once',
        ],
        answer: 1,
        feedback: [
          'The amount does not decide it. The more volatile liquid, with the lower boiling point, reaches the top of the column first.',
          null,
          'That would be the result if the column did no separating at all.',
          'The mixture starts to boil well below 100 °C.',
        ],
      },
      explain: 'Ethanol has weaker intermolecular forces than water, so its molecules escape into the vapour more easily.',
    },
    {
      title: 'Turn on the condenser water and the heating mantle',
      detail: 'Click the apparatus. Water goes into the condenser jacket at the **bottom** and out at the top. Heat gently, so that the column has time to work and distillate falls at about one drop per second.',
      action: { type: 'tap', item: 'still' },
      effects: [
        { on: 'still', set: { on: 0.7 }, over: 0.4 },
        { on: 'still', set: { boil: 0.55 }, over: 1.2, delay: 0.5 },
        { on: 'still', set: { temp: 78.2 }, over: 2, delay: 0.8 },
        { on: 'still', set: { flow: 0.5, receiverColor: DISTILLATE }, over: 0.5, delay: 2.8 },
      ],
      observe: 'The reading climbs to 78 °C, then drops begin to fall.',
      micro: view('In the boiling mixture, ethanol molecules escape into the vapour far more often than water molecules, so the vapour is richer in ethanol than the liquid.', 12, 18, 0.35, 0.03),
    },
    {
      title: 'Log the still-head temperature while the first fraction collects',
      detail: 'A temperature probe in the still head is connected to a data logger. Open the **Graph** tab to watch the trace.',
      action: {
        type: 'timing',
        auto: true,
        prompt: 'The logger records the still-head temperature while distillate collects at 2 mL per minute.',
        seconds: FRACTION_1 / ML_PER_SECOND,
        realSeconds: 9,
        recordAs: 'Time to collect fraction 1',
        during: [
          { on: 'still', set: { receiverLevel: 0.5, level: 0.42 }, over: 1, ease: 'linear' },
          { on: 'still', set: { temp: Number(headTemp(FRACTION_1).toFixed(1)) }, over: 1, delay: 7.4, ease: 'in' },
        ],
        trace: {
          title: 'Still-head temperature, fraction 1',
          xLabel: 'Time / s (1 mL collects every 30 s)',
          yLabel: 'Temperature / °C',
          yRange: [70, 105],
          fn: (t) => headTemp(t * ML_PER_SECOND),
        },
      },
      observe: 'Steady at 78 °C for 20 mL, then the reading starts to rise.',
      explain: 'A constant boiling point means one substance is distilling: here nearly pure ethanol.',
      record: [
        { label: 'Volume of fraction 1', value: FRACTION_1, unit: 'mL' },
        { label: 'Boiling range, fraction 1', value: '78 to 80 °C' },
      ],
    },
    {
      title: 'Decide what to do next',
      action: {
        type: 'choose',
        prompt: 'After 20 mL the still-head temperature has started to climb above 80 °C. What should you do?',
        options: [
          'Turn the mantle up to finish more quickly',
          'Nothing: carry on collecting in the same flask',
          'Change the receiver, because the distillate now contains more and more water',
          'Add more anti-bumping granules to the hot flask',
        ],
        answer: 2,
        feedback: [
          'Fast heating floods the column and pushes mixed vapour straight through: the separation gets worse.',
          'Then the water that is about to come over would dilute the ethanol you have just separated.',
          null,
          'Never add granules to a hot liquid: it can boil over violently.',
        ],
      },
      explain: 'Each fraction is the liquid collected over one temperature range. A new range means a new receiver.',
    },
    {
      title: 'Change the receiver',
      detail: 'Click the apparatus. The full flask is swapped for a clean one without stopping the distillation.',
      action: { type: 'tap', item: 'still' },
      effects: [
        { on: 'still', set: { receiverLevel: 0 }, over: 0.4 },
        { on: 'f1', set: { visible: 1 }, over: 0.6, delay: 0.2 },
      ],
      observe: 'Fraction 1, 20 mL of colourless liquid, is set aside. A clean receiver is in place.',
    },
    {
      title: 'Collect a second fraction, then switch off',
      detail: 'Stop while there is still liquid in the flask. The logger keeps running; the complete trace is replotted against the volume collected.',
      action: { type: 'wait', label: 'Distil for 6 more minutes' },
      effects: [
        { on: 'still', set: { temp: 99.8 }, over: 1.4 },
        { on: 'still', set: { receiverLevel: 0.3, level: 0.3, boil: 0.7 }, over: 2.4 },
        { on: 'still', set: { flow: 0, boil: 0, on: 0 }, over: 0.6, delay: 2.6 },
      ],
      observe: 'The reading rises quickly to 100 °C and stays there while another 12 mL collects.',
      explain: 'The steep rise between the two plateaus is the short changeover from ethanol to water. A good column makes it steep.',
      safety: 'Never distil to dryness: an empty flask on a hot mantle can crack.',
      graph: {
        title: 'Still-head temperature against volume collected',
        xLabel: 'Volume of distillate / mL',
        yLabel: 'Temperature / °C',
        xRange: [0, TOTAL],
        yRange: [70, 105],
        series: [{ name: 'Logger trace', points: curve(), mode: 'line' }],
      },
      record: [
        { label: 'Volume of fraction 2', value: TOTAL - FRACTION_1, unit: 'mL' },
        { label: 'Boiling range, fraction 2', value: '80 to 100 °C' },
      ],
      micro: view('Later: almost all the ethanol has left. The liquid in the flask is now nearly pure water, which boils at 100 °C.', 1, 18, 0.35, 0.25),
    },
    {
      title: 'Pour about 1 mL of fraction 1 onto watch glass A',
      detail: 'Carry the fractions to a heatproof mat away from the apparatus before testing them.',
      action: { type: 'pour', from: 'f1', to: 'wgA' },
      effects: [
        { on: 'f1', set: { level: 0.46 }, over: 0.6 },
        { on: 'wgA', set: { level: 0.5, color: DISTILLATE }, over: 0.6 },
      ],
      observe: 'A small pool of colourless liquid with a sharp, spirit-like smell.',
    },
    {
      title: 'Put about 1 mL of fraction 2 onto watch glass B',
      detail: 'Use the teat pipette to take it from the receiver.',
      action: { type: 'use', tool: 'teat', on: 'wgB' },
      effects: [
        { on: 'still', set: { receiverLevel: 0.27 }, over: 0.5 },
        { on: 'wgB', set: { level: 0.5, color: DISTILLATE }, over: 0.5 },
      ],
      observe: 'A small pool of colourless liquid with almost no smell.',
    },
    {
      title: 'Hold a lighted splint to fraction 1',
      action: { type: 'use', tool: 'splint-lit', on: 'wgA' },
      effects: [
        { on: 'wgA', set: { fire: 0.8, fireColor: BLUE_FLAME }, over: 0.5 },
        { on: 'wgA', set: { level: 0.3 }, over: 2.4, delay: 0.4 },
      ],
      observe: 'It catches fire at once and burns with a pale **blue flame**.',
      equation: 'C2H5OH + 3O2 -> 2CO2 + 3H2O',
      explain: 'Fraction 1 is nearly pure ethanol, which is flammable and burns cleanly.',
      record: [{ label: 'Fraction 1 + lighted splint', value: 'burns, blue flame' }],
      wrong: [{ if: 'use:splint-glow>*', say: 'A glowing splint is the test for oxygen. To see whether a liquid is flammable you need a flame.' }],
    },
    {
      title: 'Hold a lighted splint to fraction 2',
      action: { type: 'use', tool: 'splint-lit', on: 'wgB' },
      effects: [
        { on: 'wgA', set: { fire: 0, level: 0.06 }, over: 1.2 },
        { on: 'wgB', set: { vapor: 0.12 }, over: 0.6 },
        { on: 'wgB', set: { vapor: 0 }, over: 0.8, delay: 1 },
      ],
      observe: 'It does **not** catch fire. The splint only warms the liquid. On watch glass A the flame dies away as the last of the ethanol burns.',
      explain: 'Fraction 2 is mostly water, with too little ethanol to burn.',
      record: [{ label: 'Fraction 2 + lighted splint', value: 'does not burn' }],
    },
    {
      title: 'Explain what the column does',
      action: {
        type: 'choose',
        prompt: 'Without the fractionating column, the first distillate would contain much more water. Why does the column improve the separation?',
        options: [
          'It cools the vapour so that nothing can reach the condenser',
          'The glass beads absorb the water chemically',
          'It makes the mixture boil at a lower temperature',
          'Vapour condenses and re-boils many times on the beads, and each cycle leaves it richer in ethanol',
        ],
        answer: 3,
        feedback: [
          'Vapour does reach the condenser: that is how the distillate forms. The column only makes it work its way up.',
          'Glass is inert. The separation is physical, not chemical.',
          'The boiling point of the liquid in the flask is not changed by what is above it.',
          null,
        ],
      },
      explain: 'The column has a temperature gradient: hottest at the bottom, about 78 °C at the top. Water condenses and runs back; ethanol carries on up.',
    },
    {
      title: 'Estimate the composition of the mixture',
      action: {
        type: 'input',
        prompt: 'The 50.0 mL sample gave 20.0 mL of fraction 1. Taking fraction 1 as 95 % ethanol by volume, and assuming that all the ethanol was collected in it, estimate the percentage of ethanol by volume in the original mixture.',
        answer: (d) => ((d['Volume of fraction 1'] * 0.95) / d['Volume of mixture']) * 100,
        tolerance: 0.03,
        unit: '%',
        solution: 'Volume of ethanol = 20.0 × 0.95 = 19.0 mL. Percentage = 19.0 ÷ 50.0 × 100 = 38 %. It is an estimate: a little ethanol is left in the column and in fraction 2.',
      },
    },
  ],
  wrong: [
    { if: 'use:splint-lit>still', say: 'Never bring a flame near the apparatus: the receiver holds flammable ethanol. Test small samples on the watch glasses.' },
    { if: 'use:splint-lit>f1', say: 'Never light a flask of ethanol. Pour about 1 mL onto a watch glass and test that.' },
    { if: 'use:splint-glow>*', say: 'A glowing splint is the test for oxygen. It is not needed here.' },
    { if: 'add:granules>still', say: 'The granules are already in. Never add more to a hot liquid.' },
  ],
  summary: [
    'Miscible liquids with different boiling points are separated by distillation: the more volatile one distils first.',
    'A fractionating column gives repeated condensation and re-boiling, so the vapour that reaches the top is much richer in ethanol.',
    'The still-head thermometer shows what is distilling: steady near 78 °C for ethanol, then a steep rise to 100 °C for water. Change the receiver when it rises.',
    'The first fraction burns with a blue flame; the later, watery fraction does not.',
    'Heat gently with an electric mantle, use anti-bumping granules, and never distil to dryness.',
  ],
  cover: 11,
});
