// @ts-check
import { defineExperiment } from '../../src/define.js';

const V0 = 50; // mL of trapped air at 0 °C
/** Volume in mL at t °C, as read from the scale (to 0.1 mL). */
const vol = (t) => Number(((V0 * (t + 273)) / 273).toFixed(1));
/** Piston height: 3 drawing units per mL, so that height is proportional to volume. */
const plunger = (t) => ((V0 * (t + 273)) / 273 * 3 - 34) / 190;

const TEMPS = [0, 20, 40, 60, 80];
const POINTS = TEMPS.map((t) => /** @type {[number, number]} */ ([t, vol(t)]));

/** @returns {import('../../src/types').MicroDef} */
const air = (t) => ({
  caption: `Air at ${t} °C (${t + 273} K). The molecules move ${t > 20 ? 'faster and hit the piston harder, so it is pushed out until the pressure inside matches the outside again' : t < 20 ? 'more slowly and hit the piston less hard, so it sinks until the pressure inside matches the outside again' : 'freely. Their collisions with the piston balance the pressure of the atmosphere outside'}.`,
  medium: 'gas',
  species: { n: { label: 'N2', color: '#8fc7ff', r: 10 }, o: { label: 'O2', color: '#ff8f8f', r: 10 } },
  init: { n: 12, o: 3 },
  speed: 1.3 * Math.sqrt((t + 273) / 293) ** 3, // exaggerated a little so the change is visible
});

/** Change the temperature, then read the volume. */
function reading(t, note) {
  return [
    {
      title: `${t < 20 ? 'Cool' : 'Heat'} the gas to ${t} °C`,
      detail: t < 20
        ? 'Move the temperature slider. In the lab this is a bath of melting ice. Wait until the piston has stopped moving.'
        : 'Move the temperature slider, then wait until the piston has stopped moving. The piston is free to slide, so the pressure of the gas stays equal to the pressure outside.',
      action: /** @type {const} */ ({ type: 'set', control: 'temp', value: t, tolerance: 0 }),
      settle: 1,
      observe: t < 20 ? `The piston sinks as the gas contracts. The thermometer reads ${t} °C.` : `The piston rises as the gas expands. The thermometer reads ${t} °C.`,
      micro: air(t),
    },
    {
      title: `Record the volume at ${t} °C`,
      detail: 'Click the volume display.',
      action: /** @type {const} */ ({ type: 'measure', item: 'vol' }),
      record: [{ label: `V at ${t} °C`, value: vol(t), unit: 'mL' }],
      observe: `At ${t} °C the volume is ${vol(t).toFixed(1)} mL.${note ? ` ${note}` : ''}`,
    },
  ];
}

export default defineExperiment({
  id: 'charles-law',
  title: "Charles's law",
  subtitle: 'Warm and cool a trapped sample of air at constant pressure and find where its volume would reach zero.',
  level: 'adv',
  field: 'physical',
  topics: ['gases'],
  minutes: 35,
  difficulty: 2,
  symbol: 'VT',
  objective: 'Measure the volume of a fixed mass of air at several temperatures and constant pressure, extrapolate the graph to zero volume to estimate absolute zero, and test whether V/T is constant when T is in kelvin.',
  theory: [
    'Heating a gas makes its molecules move faster. If the container can expand, as under a freely sliding piston, the gas pushes the piston out until the pressure inside again equals the pressure outside. Pressure stays constant; volume increases.',
    "**Charles's law**: for a fixed amount of gas at constant pressure, the volume is directly proportional to the temperature measured in **kelvin**, `V/T = constant`.",
    'Plotted against the Celsius temperature, V is a straight line that does not pass through the origin. Extended backwards it reaches V = 0 at about −273 °C. This is **absolute zero**, the zero of the kelvin scale: T / K = t / °C + 273.',
  ],
  safety: [
    'The heater and hot water reach 100 °C: do not touch the cylinder while it is hot, and beware of scalds.',
    'Never heat a gas in a sealed, rigid container. Check that the piston moves freely before you start.',
    'Wear eye protection whenever glass apparatus is heated.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [],
  scene: [
    { id: 'piston', kind: 'piston', x: 360, label: 'Trapped air', props: { n: 24 }, state: { plunger: plunger(20), temp: 20 } },
    { id: 'thermo', kind: 'meter', x: 550, label: 'Thermometer', props: { title: 'Temperature' }, state: { reading: '20', unit: '°C' } },
    { id: 'vol', kind: 'meter', x: 700, label: 'Volume scale', props: { title: 'Volume' }, state: { reading: vol(20).toFixed(1), unit: 'mL' } },
  ],
  controls: [
    {
      id: 'temp', label: 'Temperature', min: 0, max: 100, step: 5, value: 20, unit: '°C',
      apply: (t, api) => {
        api.set('piston', { plunger: plunger(t), temp: t, on: t > 25 ? (t - 25) / 75 : 0 }, 0.7);
        api.set('thermo', { reading: t.toFixed(0) });
        api.set('vol', { reading: vol(t).toFixed(1) });
      },
    },
  ],
  micro: air(20),
  steps: [
    {
      title: 'Record the volume at room temperature, 20 °C',
      detail: 'Click the volume display. Read volumes only when the piston is at rest.',
      action: { type: 'measure', item: 'vol' },
      record: [{ label: 'V at 20 °C', value: vol(20), unit: 'mL' }],
      observe: `At 20 °C the trapped air occupies ${vol(20).toFixed(1)} mL.`,
    },
    {
      title: 'Predict the effect of heating',
      action: {
        type: 'choose',
        prompt: 'The piston can slide freely. What will happen when the gas is heated from 20 °C to 40 °C?',
        options: [
          'The pressure doubles and the volume stays the same',
          'The volume doubles, because the temperature has doubled',
          'Nothing: a gas only expands when more gas is added',
          'The volume rises by a few per cent, and the pressure stays the same',
        ],
        answer: 3,
        feedback: [
          'The pressure could only rise if the piston were fixed. Here it moves until the pressures balance again.',
          '40 is twice 20 only on the Celsius scale, whose zero is arbitrary. Think about how far 20 °C is above the lowest possible temperature.',
          'Faster molecules push the piston outwards even though their number is unchanged.',
          null,
        ],
      },
      explain: 'From 293 K to 313 K is an increase of about 7 %, so the volume should grow by about 7 %. The readings will show whether that is right.',
    },
    ...reading(40, 'An increase of 3.6 mL, about 7 %.'),
    ...reading(60),
    ...reading(80),
    ...reading(0, 'Each 20 °C step has changed the volume by the same amount, about 3.7 mL.'),
    {
      title: 'Extrapolate to zero volume',
      detail: 'Open the **Graph** tab after you answer: V is plotted against temperature in °C and the best-fit line is extended back to the temperature axis.',
      hints: ['Gradient = change in V ÷ change in temperature. Starting from V at 0 °C, how many degrees must the line fall to reach V = 0?'],
      action: {
        type: 'input',
        prompt: 'Use your readings at 0 °C and 80 °C to find the gradient of the line. At what temperature, in °C, would the volume reach zero?',
        answer: (d) => -d['V at 0 °C'] / ((d['V at 80 °C'] - d['V at 0 °C']) / 80),
        tolerance: 0.02,
        unit: '°C',
        solution: `Gradient = (${vol(80).toFixed(1)} − ${vol(0).toFixed(1)}) mL ÷ 80 °C = ${((vol(80) - vol(0)) / 80).toFixed(3)} mL °C⁻¹. The line is V = ${vol(0).toFixed(1)} + ${((vol(80) - vol(0)) / 80).toFixed(3)} t, so V = 0 when t = −${vol(0).toFixed(1)} ÷ ${((vol(80) - vol(0)) / 80).toFixed(3)} = −${Math.round(vol(0) / ((vol(80) - vol(0)) / 80))} °C. The accepted value of absolute zero is −273.15 °C.`,
      },
      graph: {
        title: 'Volume against temperature',
        xLabel: 'temperature / °C',
        yLabel: 'V / mL',
        xRange: [-300, 100],
        yRange: [0, 80],
        series: [{ points: POINTS, mode: 'points', fit: true }],
      },
    },
    {
      title: 'Test V/T with the temperature in kelvin',
      detail: 'T / K = t / °C + 273.',
      action: {
        type: 'input',
        prompt: 'Calculate V/T for your reading at 20 °C, with T in kelvin. Give the answer in mL K⁻¹.',
        answer: (d) => d['V at 20 °C'] / 293,
        tolerance: 0.02,
        unit: 'mL K^-1',
        solution: `T = 20 + 273 = 293 K. V/T = ${vol(20).toFixed(1)} mL ÷ 293 K = ${(vol(20) / 293).toFixed(3)} mL K⁻¹. The other readings give ${TEMPS.filter((t) => t !== 20).map((t) => (vol(t) / (t + 273)).toFixed(3)).join(', ')} mL K⁻¹.`,
      },
    },
    {
      title: 'Interpret the constant ratio',
      action: {
        type: 'choose',
        prompt: 'V/T comes to 0.183 mL K⁻¹ at every temperature, but V/t with t in °C does not (it is 2.7 at 20 °C and 0.81 at 80 °C). What does this show?',
        options: [
          'Volume is directly proportional to the kelvin temperature, at constant pressure',
          'Volume is directly proportional to the Celsius temperature',
          'Volume is inversely proportional to temperature',
          'The amount of gas in the cylinder changed during the experiment',
        ],
        answer: 0,
        feedback: [
          null,
          'A proportional quantity gives a constant ratio. V/t in °C is not constant, and at 0 °C the gas clearly still has a volume.',
          'The volume went up as the temperature went up.',
          'The gas was sealed in by the piston throughout, so the amount was fixed.',
        ],
      },
      explain: "This is Charles's law: `V/T = constant` for a fixed amount of gas at constant pressure, with T in kelvin. Proportionality needs a scale whose zero is a true zero.",
    },
    {
      title: 'Predict the volume at 100 °C',
      hints: ['V₁/T₁ = V₂/T₂, with both temperatures in kelvin.'],
      action: {
        type: 'input',
        prompt: 'Use your reading at 20 °C (293 K) to predict the volume of the gas at 100 °C (373 K).',
        answer: (d) => (d['V at 20 °C'] * 373) / 293,
        tolerance: 0.015,
        unit: 'mL',
        solution: `V₂ = V₁ × T₂ ÷ T₁ = ${vol(20).toFixed(1)} mL × 373 K ÷ 293 K = ${((vol(20) * 373) / 293).toFixed(1)} mL.`,
      },
    },
    ...reading(100, 'The prediction from V/T = constant was 68.4 mL: agreement to within the precision of the scale.'),
    {
      title: 'Explain the expansion',
      action: {
        type: 'choose',
        prompt: 'In terms of molecules, why does the gas expand when it is heated at constant pressure?',
        options: [
          'The molecules themselves get bigger',
          'More molecules are formed at higher temperature',
          'The molecules move faster and strike the piston harder and more often, pushing it out until the pressure matches the outside again',
          'The molecules repel each other more strongly when hot',
        ],
        answer: 2,
        feedback: [
          'The size of a molecule does not change. Only the space between molecules does.',
          'The piston seals in a fixed number of molecules.',
          null,
          'In an ideal gas the forces between molecules are negligible at any temperature.',
        ],
      },
      explain: 'Average kinetic energy is proportional to the kelvin temperature. In the larger volume the faster molecules hit the piston less often, which brings the pressure back to its original value.',
    },
  ],
  wrong: [
    { if: 'tap:vol', say: 'Change the temperature with the slider first, then let the piston settle before you take the next reading.' },
  ],
  summary: [
    'At constant pressure a fixed amount of gas expands by the same volume for every degree of warming.',
    'V against temperature in °C is a straight line that reaches V = 0 at about −273 °C: absolute zero.',
    "Charles's law: `V/T = constant` when T is in kelvin (T / K = t / °C + 273).",
    'Always convert to kelvin before using `V1/T1 = V2/T2`: doubling the Celsius temperature does not double the volume.',
  ],
  cover: 8,
});
