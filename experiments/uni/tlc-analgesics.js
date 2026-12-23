// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const SPOT = '#d6d6d0'; // the compounds are colourless in daylight; the engine draws the spots dark under the UV lamp
const RF = { aspirin: 0.65, paracetamol: 0.4, caffeine: 0.15 };
const FRONT_MM = 60;
const mm = (rf) => Math.round(rf * FRONT_MM);

/** One step: spot a sample on its lane with its own capillary. */
function spot(tool, lane, what, label, extra = {}) {
  return {
    title: `Spot ${what} on lane ${lane}`,
    detail: 'Touch the capillary to the baseline for an instant so that the spot is no more than 2 mm across. Let it dry, then touch again once or twice.',
    action: /** @type {const} */ ({ type: 'use', tool, on: 'plate' }),
    effects: [{ on: 'plate', set: { label } }, { sfx: /** @type {const} */ ('drop') }],
    observe: 'A small damp spot that dries in seconds and leaves nothing visible in daylight.',
    ...extra,
  };
}

export default defineExperiment({
  id: 'tlc-analgesics',
  title: 'TLC of analgesics',
  subtitle: 'Identify the active ingredients of a painkiller tablet from Rf values on a silica plate.',
  level: 'uni',
  field: 'organic',
  topics: ['separation', 'qualitative-analysis'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Rf',
  objective: 'Run a thin-layer chromatogram of aspirin, paracetamol, caffeine and an extract of an unknown tablet, visualise the spots under ultraviolet light, calculate Rf values and identify the components of the tablet.',
  theory: [
    'In **thin-layer chromatography** (TLC) a solvent, the mobile phase, climbs a thin layer of silica gel, the stationary phase, by capillary action. Each compound in a spot is carried along by the solvent but also sticks (is **adsorbed**) to the silica surface.',
    'Silica is covered in polar Si-OH groups. The more strongly a compound hydrogen-bonds to them, the more time it spends stuck and the shorter the distance it travels. With ethyl ethanoate as the solvent, caffeine is held most strongly and aspirin least.',
    'The **retardation factor** is Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the baseline. On the same plate, in the same solvent, a compound always has the same Rf, so an unknown is identified by comparing its spots with reference compounds run alongside it.',
    'These compounds are colourless, but their aromatic rings absorb ultraviolet light. The plate contains a dye that glows green at 254 nm, so each compound shows as a dark spot where it blocks the light.',
  ],
  equations: [],
  safety: [
    'Ethyl ethanoate is highly flammable and its vapour irritates the eyes: keep the tank covered, work in a fume hood and have no flames nearby.',
    'Ultraviolet light at 254 nm damages eyes and skin: never look into the lamp and keep hands out of the beam.',
    'Capillary tubes are fragile: put used ones in the glass bin.',
    'Never taste laboratory samples, even if they come from medicines.',
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'ethanol', name: 'Ethanol', formula: 'C2H5OH', color: C.water, form: 'liquid', hazards: ['flammable'] },
    { id: 'eluent', name: 'Ethyl ethanoate', formula: 'CH3COOC2H5', color: C.ether, form: 'liquid', hazards: ['flammable', 'irritant'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [
    'pencil',
    { id: 'pen', name: 'Ballpoint pen', icon: 'pencil' },
    { id: 'cap-a', name: 'Capillary: aspirin', icon: 'capillary' },
    { id: 'cap-p', name: 'Capillary: paracetamol', icon: 'capillary' },
    { id: 'cap-c', name: 'Capillary: caffeine', icon: 'capillary' },
    { id: 'cap-x', name: 'Capillary: tablet X', icon: 'capillary' },
    'lid',
    'uv-lamp',
  ],
  scene: [
    { id: 'vial', kind: 'vial', x: 120, scale: 1.3, label: 'Crushed tablet X', state: { solid: 0.4, solidKind: 'powder', solidColor: C.white } },
    {
      id: 'plate', kind: 'paper', x: 270, scale: 1.5, label: 'TLC plate',
      props: {
        plate: true, uv: true,
        spots: [
          { x: -1, color: SPOT, rf: RF.aspirin, label: 'A' },
          { x: -0.34, color: SPOT, rf: RF.paracetamol, label: 'P' },
          { x: 0.34, color: SPOT, rf: RF.caffeine, label: 'C' },
          { x: 1, parts: [{ color: SPOT, rf: RF.paracetamol }, { color: SPOT, rf: RF.caffeine }], label: 'X' },
        ],
      },
    },
    { id: 'tank', kind: 'beaker', x: 470, scale: 1.6, label: 'Developing tank' },
  ],
  micro: {
    caption: 'Molecules hop between the moving solvent and the silica surface. Caffeine (Caf) spends most of its time stuck to the surface, aspirin (Asp) least, so aspirin is carried furthest.',
    medium: 'none',
    species: {
      asp: { label: 'Asp', color: '#ff8f6b', r: 13 },
      par: { label: 'Par', color: '#6fb8ff', r: 13 },
      caf: { label: 'Caf', color: '#b48cf0', r: 13 },
      aspS: { label: 'Asp', color: '#a8644f', r: 13 },
      parS: { label: 'Par', color: '#4f7fae', r: 13 },
      cafS: { label: 'Caf', color: '#7b62a6', r: 13 },
      si: { label: 'SiOH', color: '#e4e2d6', r: 12 },
    },
    init: { asp: 5, par: 5, caf: 5 },
    lattice: [{ species: 'si', rows: 1, cols: 9, at: 'bottom' }],
    rules: [
      { a: 'asp', out: ['aspS'], rate: 0.25 },
      { a: 'aspS', out: ['asp'], rate: 0.9 },
      { a: 'par', out: ['parS'], rate: 0.5 },
      { a: 'parS', out: ['par'], rate: 0.45 },
      { a: 'caf', out: ['cafS'], rate: 0.9 },
      { a: 'cafS', out: ['caf'], rate: 0.2 },
    ],
    sink: ['aspS', 'parS', 'cafS'],
  },
  steps: [
    {
      title: 'Shake the crushed tablet with 2 cm³ of ethanol',
      detail: 'Half a tablet, ground to a powder, is enough. Stopper the vial, shake for a minute and let the solid settle.',
      hints: ['The active ingredients have to be in solution before they can be spotted on the plate.'],
      action: { type: 'add', reagent: 'ethanol', to: 'vial', amount: '2 cm³' },
      effects: [
        { on: 'vial', set: { level: 0.6, color: C.water, turbidity: 0.8, turbidityColor: C.white, solid: 0.1, stir: 0.7 }, over: 1 },
        { on: 'vial', set: { turbidity: 0.08, ppt: 0.5, pptColor: C.white, solid: 0, stir: 0 }, over: 2, delay: 1.2 },
      ],
      observe: 'A cloudy white suspension, which settles to leave a clear solution over a white residue.',
      explain: 'The drugs dissolve in ethanol. The residue is binder and filler (starch, cellulose), which stays behind.',
      wrong: [{ if: 'add:water>vial', say: 'The organic drug molecules dissolve much better in ethanol, and ethanol evaporates quickly from the plate.' }],
    },
    {
      title: 'Rule the baseline 1 cm from the bottom of the plate, in pencil',
      detail: 'Hold the plate by its edges, press lightly so that the silica is not scratched off, and mark four lanes: A, P, C and X.',
      hints: ['The line must not dissolve in the solvent or move with it.'],
      action: { type: 'use', tool: 'pencil', on: 'plate' },
      effects: [{ on: 'plate', set: { label: 'Plate, baseline ruled' } }],
      observe: 'A faint pencil line with four labelled lanes.',
      explain: 'Graphite is insoluble and stays where it is. Fingerprints on the silica would show up as extra spots.',
      wrong: [{ if: 'use:pen>plate', say: 'Ink is a mixture of dyes that would dissolve in the solvent and run up the plate with your samples.' }],
    },
    spot('cap-a', 'A', 'the aspirin reference solution', 'Spotted: A'),
    spot('cap-p', 'P', 'the paracetamol reference solution', 'Spotted: A P', {
      explain: 'Each solution has its own capillary, so that no sample is carried into another.',
    }),
    spot('cap-c', 'C', 'the caffeine reference solution', 'Spotted: A P C'),
    spot('cap-x', 'X', 'the tablet X extract', 'Spotted: A P C X', {
      detail: 'Dip the capillary into the clear liquid above the settled solid. Spot three or four times, drying in between, because the extract is dilute.',
      explain: 'Small, concentrated spots give compact, well separated spots after the run. Large ones smear into each other.',
    }),
    {
      title: 'Pour ethyl ethanoate into the tank to a depth of about 5 mm',
      action: { type: 'add', reagent: 'eluent', to: 'tank', amount: '10 cm³' },
      effects: [{ on: 'tank', set: { level: 0.1, color: C.ether }, over: 1 }],
      observe: 'A shallow layer of colourless solvent covers the bottom of the tank.',
      wrong: [{ if: 'add:water>tank', say: 'Water is far too polar for this plate and wets silica badly. Use the organic solvent.' }],
    },
    {
      title: 'Check the depth of the solvent',
      action: {
        type: 'choose',
        prompt: 'Why must the surface of the solvent be below the pencil baseline when the plate goes in?',
        options: [
          'So that the solvent climbs the plate more quickly',
          'So that the pencil line does not dissolve',
          'Otherwise the spots would dissolve into the pool of solvent instead of being carried up the plate',
          'Because the plate would float',
        ],
        answer: 2,
        feedback: ['The depth does not change the speed of the capillary rise.', 'Pencil does not dissolve at all. Think about the samples sitting on the line.', null, 'A glass-backed plate does not float.'],
      },
      explain: 'The samples must be picked up by solvent that is moving up through the silica. If they were under the surface they would simply wash off into the tank.',
    },
    {
      title: 'Stand the plate in the tank',
      detail: 'Lower it in upright, with the baseline at the bottom, and lean it against the wall so that only its bottom edge dips into the solvent.',
      action: { type: 'place', item: 'plate', at: 'tank', how: 'in' },
      effects: [{ on: 'plate', set: { front: 0.04, label: 'TLC plate' }, over: 0.8 }],
      observe: 'The solvent starts to creep up the silica at once.',
    },
    {
      title: 'Cover the tank',
      hints: ['The air in the tank should be saturated with solvent vapour.'],
      action: { type: 'use', tool: 'lid', on: 'tank' },
      effects: [{ on: 'tank', set: { lid: 1 } }, { on: 'plate', set: { front: 0.1 }, over: 1.2 }, { sfx: 'click' }],
      observe: 'The tank is closed with a watch glass.',
      explain: 'In an open tank the solvent would evaporate from the face of the plate as it rises, so the front would be uneven and the Rf values unreliable.',
    },
    {
      title: 'Let the plate develop',
      detail: 'Do not move the tank. Stop when the solvent front is about 1 cm from the top of the plate.',
      action: { type: 'wait', label: 'Develop for 10 minutes' },
      effects: [{ on: 'plate', set: { front: 0.86 }, over: 3.2, ease: 'out' }],
      observe: 'The solvent front climbs steadily and slows down near the top. Nothing else can be seen: the compounds are colourless.',
    },
    {
      title: 'Take the plate out and mark the solvent front in pencil at once',
      hints: ['Rf needs two distances. One of them is about to disappear.'],
      action: { type: 'use', tool: 'pencil', on: 'plate' },
      effects: [
        { on: 'tank', set: { lid: 0 }, over: 0.2 },
        { on: 'plate', set: { dx: -200, dy: 12, label: 'Front marked' }, over: 0.9 },
      ],
      observe: 'The wet region ends in a sharp line, which is marked in pencil before the solvent evaporates.',
      explain: 'The front becomes invisible within a minute as the plate dries, and without it no Rf value can be calculated.',
      wrong: [{ if: 'use:uv-lamp>plate', say: 'Mark the solvent front first: it will have evaporated by the time you have finished with the lamp.' }],
    },
    {
      title: 'View the dry plate under the UV lamp',
      detail: 'Let the solvent evaporate in the fume hood, then hold the plate under the 254 nm lamp. Outline every spot in pencil and measure from the baseline to the centre of each spot.',
      action: { type: 'use', tool: 'uv-lamp', on: 'plate' },
      effects: [{ on: 'plate', set: { glow: 1, label: 'Under UV, 254 nm' }, over: 0.8 }],
      observe: `The plate glows green with dark spots. Solvent front ${FRONT_MM} mm. A: ${mm(RF.aspirin)} mm. P: ${mm(RF.paracetamol)} mm. C: ${mm(RF.caffeine)} mm. X: two spots, at ${mm(RF.paracetamol)} mm and ${mm(RF.caffeine)} mm.`,
      explain: 'Each compound absorbs the ultraviolet light, so the fluorescent dye beneath it stays dark.',
      safety: 'Do not look into the lamp, and keep your skin out of the beam.',
      record: [
        { label: 'Solvent front', value: FRONT_MM, unit: 'mm' },
        { label: 'Aspirin spot', value: mm(RF.aspirin), unit: 'mm' },
        { label: 'Paracetamol spot', value: mm(RF.paracetamol), unit: 'mm' },
        { label: 'Caffeine spot', value: mm(RF.caffeine), unit: 'mm' },
        { label: 'X, upper spot', value: mm(RF.paracetamol), unit: 'mm' },
        { label: 'X, lower spot', value: mm(RF.caffeine), unit: 'mm' },
      ],
    },
    {
      title: 'Calculate the Rf value of aspirin',
      action: {
        type: 'input',
        prompt: 'The aspirin spot moved 39 mm and the solvent front 60 mm from the baseline. What is the Rf value of aspirin?',
        answer: (d) => d['Aspirin spot'] / d['Solvent front'],
        tolerance: 0.04,
        solution: 'Rf = distance moved by the spot ÷ distance moved by the solvent front = 39 ÷ 60 = 0.65. An Rf value has no unit and is always between 0 and 1.',
      },
    },
    {
      title: 'Calculate the Rf value of the lower spot from tablet X',
      action: {
        type: 'input',
        prompt: 'The lower spot in lane X moved 9 mm; the solvent front moved 60 mm. What is its Rf value?',
        answer: (d) => d['X, lower spot'] / d['Solvent front'],
        tolerance: 0.07,
        solution: 'Rf = 9 ÷ 60 = 0.15. In the same way the upper spot of X has Rf = 24 ÷ 60 = 0.40.',
      },
      record: [
        { label: 'Rf aspirin', value: RF.aspirin },
        { label: 'Rf paracetamol', value: RF.paracetamol },
        { label: 'Rf caffeine', value: RF.caffeine },
      ],
    },
    {
      title: 'Identify the tablet',
      action: {
        type: 'choose',
        prompt: 'Lane X shows spots at Rf 0.40 and 0.15. The references gave aspirin 0.65, paracetamol 0.40 and caffeine 0.15. What does tablet X contain?',
        options: [
          'Aspirin only',
          'Aspirin and caffeine',
          'Aspirin, paracetamol and caffeine',
          'Paracetamol and caffeine',
        ],
        answer: 3,
        feedback: ['There is no spot in lane X level with the aspirin reference.', 'One of the X spots is level with caffeine, but nothing in lane X has run as far as aspirin.', 'Three components would give three spots. Lane X has two.', null],
      },
      explain: 'Each spot of X lines up with one reference on the same plate. A co-spot, with X and the reference applied on top of each other, would confirm it: a single compact spot means the two are the same compound.',
    },
    {
      title: 'Relate Rf to polarity',
      action: {
        type: 'choose',
        prompt: 'Which compound is adsorbed most strongly by the silica in this solvent?',
        options: [
          'Aspirin, because it travelled furthest',
          'Caffeine, because it has the smallest Rf value',
          'Paracetamol, because it is in the middle',
          'All three equally: Rf depends only on the solvent',
        ],
        answer: 1,
        feedback: ['Travelling furthest means spending the most time in the moving solvent, not on the silica.', null, 'The middle spot is held more strongly than aspirin but less strongly than one other compound.', 'If that were true the three compounds would not separate at all.'],
      },
      explain: 'A small Rf means the compound spends most of its time bound to the polar Si-OH surface. A more polar solvent competes for those sites and raises every Rf value.',
    },
  ],
  wrong: [
    { if: 'use:pen>plate', say: 'Never use ink on a chromatography plate: its dyes dissolve and travel with the solvent.' },
    { if: 'add:ethanol>tank', say: 'Ethanol is for dissolving the tablet. The plate is developed in the less polar solvent.' },
    { if: 'add:eluent>vial', say: 'Dissolve the tablet in ethanol. Ethyl ethanoate is the developing solvent for the tank.' },
    { if: 'use:lid>vial', say: 'The lid is for the developing tank.' },
  ],
  summary: [
    'Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the baseline.',
    'Use pencil, small spots, a solvent level below the baseline and a covered tank.',
    'On silica, more polar compounds are adsorbed more strongly and have smaller Rf values.',
    'Colourless aromatic compounds are located as dark spots on a fluorescent plate under 254 nm light.',
    'An unknown is identified by matching its Rf values with references run on the same plate.',
  ],
  cover: 12,
});
