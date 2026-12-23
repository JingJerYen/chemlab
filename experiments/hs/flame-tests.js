// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const CLEAR = 'rgba(0,0,0,0)';

/** Two steps for one salt: pick up a sample on the loop, then hold it in the flame. */
function test(dishId, salt, ion, flame, colourName, extra = {}) {
  return [
    {
      title: `Pick up a little ${salt} on the clean loop`,
      detail: 'A loop moistened with acid picks up a few crystals. You only need a trace.',
      action: /** @type {const} */ ({ type: 'use', tool: 'loop', on: dishId }),
      effects: [{ on: dishId, set: { solid: 0.42 }, over: 0.4 }],
    },
    {
      title: 'Hold the loop in the edge of the blue flame',
      hints: ['The hottest part of a roaring flame is just above the inner blue cone.'],
      action: /** @type {const} */ ({ type: 'use', tool: 'loop', on: 'burner' }),
      effects: [
        { on: 'burner', set: { flameColor: flame }, over: 0.25 },
        { on: 'burner', set: { flameColor: CLEAR }, over: 0.9, delay: 2.6 },
      ],
      settle: 3.3,
      observe: `The flame turns **${colourName}**.`,
      explain: `Heat promotes electrons in ${ion} to higher energy levels. As they fall back they emit light of characteristic wavelengths.`,
      ...extra,
    },
  ];
}

export default defineExperiment({
  id: 'flame-tests',
  title: 'Flame tests',
  subtitle: 'Identify metal ions from the colour they give a Bunsen flame.',
  level: 'hs',
  field: 'inorganic',
  topics: ['qualitative-analysis', 'metals'],
  minutes: 30,
  difficulty: 1,
  symbol: 'Fl',
  objective: 'Record the flame colours of lithium, sodium, potassium and copper compounds, then use them to identify the metal ion in an unknown salt.',
  theory: [
    'When a metal compound is heated strongly, electrons in the metal ions absorb energy and jump to higher energy levels. They fall back almost at once, giving out the energy difference as **light**.',
    'The gaps between energy levels are different for every element, so each metal emits its own set of wavelengths: an **emission spectrum**. Our eyes see the mixture as a single characteristic colour.',
    'A nichrome or platinum loop is used because it does not colour the flame itself. It must be cleaned in acid between samples, because a trace of sodium is enough to hide other colours.',
  ],
  safety: [
    'Tie back long hair and loose clothing before lighting the burner.',
    'Concentrated hydrochloric acid is corrosive: keep it in a small beaker and do not lean over it.',
    'The loop stays hot after it leaves the flame. Rest it on the heatproof mat, never on the bench.',
    'Copper and barium compounds are harmful: wash your hands at the end.',
  ],
  ppe: ['goggles', 'coat', 'tie-hair'],
  reagents: [],
  tools: ['loop', 'lighter'],
  scene: [
    { id: 'acid', kind: 'beaker', x: 110, scale: 0.62, label: 'Conc. HCl', state: { level: 0.5, color: C.acid } },
    { id: 'burner', kind: 'burner', x: 270, label: 'Bunsen burner', state: { air: 0 } },
    { id: 'li', kind: 'watchGlass', x: 430, label: 'Lithium chloride', state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'na', kind: 'watchGlass', x: 550, label: 'Sodium chloride', props: { labelRow: 1 }, state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'k', kind: 'watchGlass', x: 670, label: 'Potassium chloride', state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'cu', kind: 'watchGlass', x: 790, label: 'Copper(II) chloride', props: { labelRow: 1 }, state: { solid: 0.5, solidKind: 'powder', solidColor: '#4fae9a' } },
    { id: 'x', kind: 'watchGlass', x: 910, label: 'Unknown X', state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
  ],
  micro: {
    caption: 'In the flame: hot metal atoms. An excited atom (bright) drops back and gives out light.',
    medium: 'gas',
    speed: 1.8,
    species: {
      m: { label: 'M', color: '#8fa3b5', r: 11 },
      mx: { label: 'M*', color: '#ffe36e', r: 12 },
    },
    init: { m: 10 },
    rules: [
      { a: 'm', out: ['mx'], rate: 0.25 },
      { a: 'mx', out: ['m'], rate: 1.2 },
    ],
  },
  steps: [
    {
      title: 'Light the Bunsen burner',
      detail: 'Always light a burner with the air hole **closed**: the yellow safety flame is easy to see.',
      action: { type: 'use', tool: 'lighter', on: 'burner' },
      effects: [{ on: 'burner', set: { on: 1 }, over: 0.4 }],
      observe: 'A tall, luminous yellow flame.',
      explain: 'With the air hole closed the gas burns incompletely; glowing soot particles make the flame yellow.',
    },
    {
      title: 'Open the air hole to get a blue flame',
      detail: 'Click the burner to turn its collar.',
      hints: ['A yellow flame would mask the colours you are looking for, and it is not hot enough.'],
      action: { type: 'tap', item: 'burner' },
      effects: [{ on: 'burner', set: { air: 1 }, over: 0.5 }],
      observe: 'The flame shortens and turns blue, with a pale inner cone.',
      explain: 'More air means complete combustion: a hotter, almost colourless flame that will not hide the test colours.',
    },
    {
      title: 'Clean the loop in concentrated hydrochloric acid',
      detail: 'Dip the loop in the acid. Metal chlorides are volatile, so residues burn off easily.',
      action: { type: 'use', tool: 'loop', on: 'acid' },
      observe: 'The loop comes out wet with acid.',
    },
    {
      title: 'Check that the loop is clean in the flame',
      action: { type: 'use', tool: 'loop', on: 'burner' },
      observe: 'No colour: the loop is clean.',
      explain: 'If the flame had flashed yellow, you would dip and heat again until it stayed blue.',
    },
    ...test('li', 'lithium chloride', '`Li^+`', C.flameLi, 'crimson red'),
    ...test('na', 'sodium chloride', '`Na^+`', C.flameNa, 'intense yellow-orange', {
      explain: 'Sodium emits almost all its visible light at 589 nm. The colour is so strong and lasting that traces of sodium contaminate other tests.',
    }),
    ...test('k', 'potassium chloride', '`K^+`', C.flameK, 'lilac'),
    ...test('cu', 'copper(II) chloride', '`Cu^2+`', C.flameCu, 'blue-green'),
    ...test('x', 'unknown salt X', 'the metal ion', C.flameCa, 'brick red (orange-red)', { explain: 'Compare this colour with the ones you have already recorded.' }),
    {
      title: 'Identify the metal ion in salt X',
      action: {
        type: 'choose',
        prompt: 'Salt X gave a brick-red (orange-red) flame. Which ion does it contain?',
        options: ['Calcium, `Ca^2+`', 'Lithium, `Li^+`', 'Sodium, `Na^+`', 'Barium, `Ba^2+`'],
        answer: 0,
        feedback: [null, 'Lithium is a deeper crimson, with no orange in it.', 'Sodium is a strong yellow-orange with no red.', 'Barium gives a pale apple green.'],
      },
      explain: 'Calcium compounds give a brick-red flame. Lithium (crimson) and strontium (scarlet) are redder; viewing through a spectroscope separates them with certainty.',
      record: [
        { label: 'Li^+', value: 'crimson' },
        { label: 'Na^+', value: 'yellow-orange' },
        { label: 'K^+', value: 'lilac' },
        { label: 'Cu^2+', value: 'blue-green' },
        { label: 'Ca^2+ (salt X)', value: 'brick red' },
      ],
    },
  ],
  wrong: [
    { if: 'use:lighter>*', say: 'The lighter is only for the Bunsen burner.' },
    { if: 'use:loop>burner', say: 'There is nothing new on the loop. Pick up a sample first.' },
  ],
  summary: [
    'Light the burner on the yellow safety flame, then open the air hole: test colours need the hot blue flame.',
    'Li crimson · Na yellow-orange · K lilac · Ca brick red · Cu blue-green.',
    'Clean the loop in acid between samples: sodium contamination hides everything else.',
    'Flame colours come from electrons falling between energy levels, the basis of atomic emission spectroscopy.',
  ],
  cover: 6,
});
