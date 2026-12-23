// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const BLANK = '#f1ecdf'; // the colour of the paper itself: a spot that has not been applied yet
const RED = '#d9272e';
const BLUE = '#1f6fd8';
const YELLOW = '#eab308';
const GREEN = '#2e9e4f';
const RF = { red: 0.3, yellow: 0.55, blue: 0.85 };
const FRONT = 8.0; // cm travelled by the solvent
const X = [-0.72, -0.24, 0.24, 0.72];
const WIDE = 92; // paper width in bench units, so that the four spots are well apart

/**
 * Spots on the baseline after the first `n` samples have been applied.
 * `run` gives the sheet that goes into the solvent: the green colouring is then drawn as its two dyes.
 */
function spots(n, run = false) {
  const col = (i, c) => (i < n ? c : BLANK);
  return [
    { x: X[0], color: col(0, RED), rf: RF.red, label: 'R' },
    { x: X[1], color: col(1, BLUE), rf: RF.blue, label: 'B' },
    { x: X[2], color: col(2, YELLOW), rf: RF.yellow, label: 'Y' },
    run
      ? { x: X[3], parts: [{ color: YELLOW, rf: RF.yellow }, { color: BLUE, rf: RF.blue }], label: 'G' }
      : { x: X[3], color: col(3, GREEN), rf: 0, label: 'G' },
  ];
}

const swap = (from, to) => /** @type {import('../../src/types').Effect[]} */ ([
  { on: from, set: { visible: 0 }, over: 0.35 },
  { on: to, set: { visible: 1 }, over: 0.35 },
]);

/** One step: touch a sample onto its pencil cross. */
function spot(reagent, name, letter, from, to, extra = {}) {
  return {
    title: `Spot the ${name} onto the cross labelled ${letter}`,
    action: /** @type {const} */ ({ type: 'add', reagent, to: from, amount: '1 small spot' }),
    effects: swap(from, to),
    ...extra,
  };
}

const dyes = {
  y: { label: 'Y', color: '#eab308', r: 11 },
  b: { label: 'B', color: '#1f6fd8', r: 11 },
};

export default defineExperiment({
  id: 'paper-chromatography',
  title: 'Paper chromatography',
  subtitle: 'Separate food dyes on paper, measure Rf values and find out what a green colouring contains.',
  level: 'hs',
  field: 'analytical',
  topics: ['separation'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Rf',
  objective: 'Run a paper chromatogram of three known food dyes and a green food colouring, calculate Rf values and identify the dyes in the green colouring.',
  theory: [
    '**Chromatography** separates the substances in a mixture of dissolved dyes. A spot of the mixture is put near the bottom of a strip of paper, and a solvent is allowed to soak up through it.',
    'The paper is the **stationary phase** and the solvent is the **mobile phase**. Each dye is constantly swapping between sticking to the paper and dissolving in the moving solvent. A dye that is very soluble and only weakly attracted to the paper is carried a long way. A dye that clings to the paper lags behind.',
    'For a given paper and solvent, each substance moves a fixed fraction of the distance the solvent moves. This fraction is its **Rf value**: distance moved by the spot ÷ distance moved by the solvent front. A pure substance gives one spot. Two samples that give spots with the same Rf and colour contain the same dye.',
  ],
  safety: [
    'Food dyes stain skin and clothes: wear a lab coat and wipe up spills at once.',
    'Wear eye protection when you handle the dyes and the solvent.',
    'Capillary tubes are fragile glass. Do not press hard, and put used tubes in the glass bin.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'red', name: 'Red dye R', color: 'rgba(217,39,46,0.92)', form: 'drops' },
    { id: 'blue', name: 'Blue dye B', color: 'rgba(31,111,216,0.92)', form: 'drops' },
    { id: 'yellow', name: 'Yellow dye Y', color: 'rgba(234,179,8,0.92)', form: 'drops' },
    { id: 'green', name: 'Green colouring G', color: 'rgba(46,158,79,0.92)', form: 'drops' },
    { id: 'water', name: 'Water (solvent)', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['pencil', { id: 'pen', name: 'Ballpoint pen', icon: 'pencil' }],
  scene: [
    { id: 'tank', kind: 'beaker', x: 330, scale: 1.3, label: 'Beaker' },
    { id: 'p0', kind: 'paper', x: 540, label: 'Chromatography paper', props: { width: WIDE } },
    { id: 'p1', kind: 'paper', x: 540, label: 'Chromatography paper', props: { width: WIDE, spots: spots(0) }, state: { visible: 0 } },
    { id: 'p2', kind: 'paper', x: 540, label: 'Chromatography paper', props: { width: WIDE, spots: spots(1) }, state: { visible: 0 } },
    { id: 'p3', kind: 'paper', x: 540, label: 'Chromatography paper', props: { width: WIDE, spots: spots(2) }, state: { visible: 0 } },
    { id: 'p4', kind: 'paper', x: 540, label: 'Chromatography paper', props: { width: WIDE, spots: spots(3) }, state: { visible: 0 } },
    { id: 'p5', kind: 'paper', x: 540, label: 'Chromatography paper', props: { width: WIDE, spots: spots(4) }, state: { visible: 0 } },
    { id: 'paper', kind: 'paper', in: 'tank', props: { width: WIDE, spots: spots(4, true) }, state: { visible: 0, front: 0 } },
    { id: 'gram', kind: 'paper', x: 540, label: 'Chromatogram', props: { width: WIDE, spots: spots(4, true) }, state: { visible: 0, front: 0.8 } },
  ],
  micro: {
    caption: 'The green spot is a mixture: two different kinds of dye particle, here called Y and B, sitting together on the paper.',
    medium: 'none',
    species: dyes,
    init: { y: 8, b: 8 },
    sink: ['y', 'b'],
    speed: 0.5,
  },
  steps: [
    {
      title: 'Rule the baseline in pencil and label four crosses R, B, Y and G',
      detail: 'The line goes about 2 cm from the bottom edge. Handle the paper by its edges only: grease from fingers spoils the run.',
      hints: ['The line must still be exactly where you drew it after the solvent has washed over it.'],
      action: { type: 'use', tool: 'pencil', on: 'p0' },
      effects: swap('p0', 'p1'),
      observe: 'A pencil baseline with four evenly spaced, labelled starting points.',
      wrong: [{ if: 'use:pen>*', say: 'Pen ink is itself a mixture of dyes. It would dissolve in the solvent and travel up the paper with your samples. Graphite does not dissolve.' }],
    },
    {
      title: 'Explain the choice of pencil',
      action: {
        type: 'choose',
        prompt: 'Why must the baseline be drawn in pencil and not in ink?',
        options: [
          'Pencil is easier to rub out if you make a mistake',
          'Ink would react chemically with the food dyes',
          'Graphite is insoluble, so the line stays put. Ink would dissolve and run with the samples',
          'Pencil lines are thinner than ink lines',
        ],
        answer: 2,
        feedback: [
          'That is not the reason. The line has to survive being soaked in solvent.',
          'There is no reaction. The problem is that ink dissolves.',
          null,
          'Thickness is not the point. Think about what the solvent does to ink.',
        ],
      },
      explain: 'Ink is a mixture of soluble dyes, so an ink line would separate into coloured streaks and confuse the chromatogram.',
    },
    spot('red', 'red dye', 'R', 'p1', 'p2', {
      detail: 'Dip a clean capillary tube in the dye and touch it briefly on the cross. Keep the spot **small**, about 2 mm across.',
      observe: 'A small red spot on the baseline.',
      explain: 'A small, concentrated spot gives sharp, separate spots later. A large one gives smeared streaks that overlap.',
    }),
    spot('blue', 'blue dye', 'B', 'p2', 'p3', {
      detail: 'Use a fresh capillary tube for each sample so that the dyes are not mixed.',
      observe: 'A small blue spot next to the red one.',
    }),
    spot('yellow', 'yellow dye', 'Y', 'p3', 'p4', { observe: 'A small yellow spot on the third cross.' }),
    spot('green', 'green food colouring', 'G', 'p4', 'p5', {
      detail: 'This is the sample you are investigating. Let all four spots dry before the paper goes near the solvent.',
      observe: 'A small green spot on the fourth cross. All four samples start from the same line.',
    }),
    {
      title: 'Pour water into the beaker to a depth of 1 cm',
      detail: 'Food dyes are soluble in water, so water can be the solvent.',
      hints: ['The solvent has to be shallow. Compare its depth with the height of the baseline.'],
      action: { type: 'add', reagent: 'water', to: 'tank', amount: '1 cm depth' },
      effects: [{ on: 'tank', set: { level: 0.08, color: C.water }, over: 1 }],
      observe: 'A shallow layer of water covers the bottom of the beaker.',
    },
    {
      title: 'Check the solvent level',
      action: {
        type: 'choose',
        prompt: 'When the paper stands in the beaker, where must the surface of the solvent be?',
        options: [
          'Below the baseline, so the spots are not washed off into the beaker',
          'Exactly level with the baseline',
          'Above the baseline, so the spots are properly wetted',
          'It does not matter, as long as the paper touches the solvent',
        ],
        answer: 0,
        feedback: [
          null,
          'Any solvent touching the spots dissolves them into the pool at the bottom.',
          'The dyes would dissolve straight into the solvent in the beaker instead of travelling up the paper.',
          'It matters a great deal: think about where the dyes would go if the spots were under the surface.',
        ],
      },
      explain: 'The solvent must reach the spots by soaking **up** through the paper, carrying the dyes with it.',
    },
    {
      title: 'Stand the paper in the beaker',
      detail: 'Hang the paper from a splint laid across the rim so that it dips into the water without touching the sides of the beaker.',
      action: { type: 'place', item: 'p5', at: 'tank', how: 'in' },
      observe: 'The bottom edge of the paper is in the water. The baseline and the spots are above the surface.',
      wrong: [{ if: 'add:water>p5', say: 'Do not wet the spots directly. The solvent must soak up from the bottom edge.' }],
    },
    {
      title: 'Let the solvent rise up the paper',
      detail: 'Do not move the beaker while the chromatogram runs.',
      action: { type: 'wait', label: 'Wait 15 minutes' },
      effects: [
        { on: 'p5', set: { visible: 0 }, over: 0.15 },
        { on: 'paper', set: { visible: 1 }, over: 0.15 },
        { on: 'paper', set: { front: 0.8 }, over: 3.3, delay: 0.1, ease: 'out' },
      ],
      observe: 'The solvent front creeps up the paper. Red moves a little, yellow further, blue furthest. The green spot splits into **two** spots, one yellow and one blue.',
      explain: 'Each dye is carried at its own speed, so the dyes in a mixture are pulled apart.',
      micro: {
        caption: 'In the wet paper: Y particles are strongly attracted to the paper fibres and spend most of their time stuck (bottom). B particles stay dissolved in the moving solvent, so they are carried further.',
        species: dyes,
        init: { y: 8, b: 8 },
        sink: ['y'],
        speed: 1.2,
      },
    },
    {
      title: 'Take the paper out and mark the solvent front in pencil',
      detail: 'Remove the paper before the solvent reaches the top edge, and mark the front straight away: it becomes invisible as the paper dries.',
      hints: ['To work out an Rf value you need two distances. One of them will vanish when the paper dries.'],
      action: { type: 'use', tool: 'pencil', on: 'paper' },
      effects: swap('paper', 'gram'),
      observe: 'The finished chromatogram, with the solvent front marked as a line near the top.',
      wrong: [{ if: 'use:pen>*', say: 'Use the pencil again. Ink would run on the wet paper.' }],
    },
    {
      title: 'Measure the chromatogram with a ruler',
      detail: 'Click the chromatogram. Every distance is measured from the baseline, to the **centre** of a spot or to the solvent front.',
      action: { type: 'measure', item: 'gram' },
      record: [
        { label: 'Distance moved by solvent front', value: FRONT, unit: 'cm' },
        { label: 'Distance moved by red spot', value: 2.4, unit: 'cm' },
        { label: 'Distance moved by yellow spot', value: 4.4, unit: 'cm' },
        { label: 'Distance moved by blue spot', value: 6.8, unit: 'cm' },
        { label: 'Spots from G', value: '4.4 cm and 6.8 cm' },
      ],
      observe: 'Solvent front 8.0 cm. Red 2.4 cm, yellow 4.4 cm, blue 6.8 cm. The green colouring gave two spots, at 4.4 cm and 6.8 cm.',
    },
    {
      title: 'Calculate the Rf value of the yellow dye',
      action: {
        type: 'input',
        prompt: 'The yellow spot moved 4.4 cm and the solvent front moved 8.0 cm. What is the Rf value of the yellow dye?',
        answer: (d) => d['Distance moved by yellow spot'] / d['Distance moved by solvent front'],
        tolerance: 0.02,
        solution: 'Rf = distance moved by spot ÷ distance moved by solvent front = 4.4 ÷ 8.0 = 0.55. An Rf value has no units and is always less than 1.',
      },
      record: [{ label: 'Rf of yellow dye', value: 0.55 }],
    },
    {
      title: 'Calculate the Rf value of the blue dye',
      action: {
        type: 'input',
        prompt: 'The blue spot moved 6.8 cm. What is the Rf value of the blue dye?',
        answer: (d) => d['Distance moved by blue spot'] / d['Distance moved by solvent front'],
        tolerance: 0.02,
        solution: 'Rf = 6.8 ÷ 8.0 = 0.85.',
      },
      record: [{ label: 'Rf of blue dye', value: 0.85 }, { label: 'Rf of red dye', value: 0.3 }],
    },
    {
      title: 'Identify the dyes in the green colouring',
      action: {
        type: 'choose',
        prompt: 'The green colouring gave a yellow spot with Rf 0.55 and a blue spot with Rf 0.85. What does it contain?',
        options: [
          'A single green dye',
          'The red dye and the blue dye',
          'All three dyes',
          'The yellow dye and the blue dye',
        ],
        answer: 3,
        feedback: [
          'A single pure dye gives a single spot. The green colouring gave two.',
          'No spot from G lines up with the red dye at Rf 0.30.',
          'Only two spots appeared, and neither matches the red dye.',
          null,
        ],
      },
      explain: 'Its two spots match the yellow and blue reference dyes in both colour and Rf value, so the green colouring is a **mixture** of those two dyes.',
    },
    {
      title: 'Explain why the dyes travel different distances',
      action: {
        type: 'choose',
        prompt: 'Why did the blue dye travel further up the paper than the red dye?',
        options: [
          'The blue dye was spotted nearer to the solvent',
          'The blue dye is more soluble in the solvent and less strongly attracted to the paper',
          'Blue dye particles are lighter, so they float higher',
          'More blue dye was put on the paper',
        ],
        answer: 1,
        feedback: [
          'All four spots started on the same baseline.',
          null,
          'The dyes are not floating. They are carried along by the solvent as it moves through the paper.',
          'The amount of dye changes the size of the spot, not its Rf value.',
        ],
      },
      explain: 'How far a substance moves depends on the balance between its solubility in the mobile phase and its attraction to the stationary phase. A different solvent would give different Rf values.',
    },
  ],
  wrong: [
    { if: 'add:red>tank', say: 'The dyes are spotted onto the pencil line on the paper, not put into the solvent.' },
    { if: 'add:blue>tank', say: 'The dyes are spotted onto the pencil line on the paper, not put into the solvent.' },
    { if: 'add:yellow>tank', say: 'The dyes are spotted onto the pencil line on the paper, not put into the solvent.' },
    { if: 'add:green>tank', say: 'The dyes are spotted onto the pencil line on the paper, not put into the solvent.' },
    { if: 'use:pen>*', say: 'Never use ink on a chromatogram: it dissolves and runs. Use the pencil.' },
    { if: 'drag:p*>tank', say: 'The paper is not ready for the solvent yet. Finish the baseline, the four spots and the solvent first.' },
  ],
  summary: [
    'Chromatography separates dissolved substances because each is shared differently between the moving solvent and the paper.',
    'Draw the baseline in pencil, keep the spots small, and keep the solvent level **below** the baseline.',
    'Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the baseline.',
    'A pure substance gives one spot. Spots with the same colour and Rf in the same solvent are the same substance: the green colouring is yellow dye plus blue dye.',
  ],
  cover: 10,
});
