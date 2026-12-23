// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const YELLOW = 'rgba(246,222,60,0.62)'; // dilute chromate
const TINGE = 'rgba(232,160,64,0.80)'; // first trace of silver chromate in the yellow suspension
const BROWN = 'rgba(208,112,56,0.88)';
const BRICK = 'rgba(176,70,44,0.94)';
const CURD = '#f7f4dc'; // silver chloride seen through yellow solution

const VEQ = 18.4;

const STOPS = [
  { at: 0, color: YELLOW, turbidity: 0 },
  { at: 0.06, color: YELLOW, turbidity: 0.16 },
  { at: 0.5, color: YELLOW, turbidity: 0.36 },
  { at: 0.9, color: YELLOW, turbidity: 0.46 },
  { at: 0.985, color: YELLOW, turbidity: 0.42 },
  { at: 1.0, color: TINGE, turbidity: 0.4 },
  { at: 1.04, color: BROWN, turbidity: 0.42 },
  { at: 1.3, color: BRICK, turbidity: 0.5 },
];

export default defineExperiment({
  id: 'mohr-chloride-titration',
  title: 'Chloride by the Mohr titration',
  subtitle: 'Titrate chloride with silver nitrate until red-brown silver chromate just appears.',
  level: 'uni',
  field: 'analytical',
  topics: ['titration', 'precipitation'],
  minutes: 60,
  difficulty: 2,
  symbol: 'Ag',
  objective: 'Determine the chloride content of a saline water sample by titrating 25.00 mL portions with 0.0500 M silver nitrate, using potassium chromate as the indicator (the Mohr method).',
  theory: [
    'Silver ions precipitate chloride quantitatively as white **silver chloride** (Ksp = 1.8 × 10⁻¹⁰). In an argentometric titration the silver nitrate is the standard solution and the reaction is 1 : 1.',
    'Mohr\'s indicator is a second precipitate. Silver chromate, `Ag2CrO4`, is red-brown and has Ksp = 1.1 × 10⁻¹². Although that number is smaller, silver chromate needs a **higher** silver ion concentration to precipitate than silver chloride does, because two `Ag^+` ions are needed per formula unit and the chromate concentration is kept low (about 0.005 M). So `AgCl` forms first, and `Ag2CrO4` appears only when the chloride has been used up and `[Ag^+]` rises past about 1.5 × 10⁻⁵ M, which is almost exactly the equivalence point.',
    'The pH must lie between about 6.5 and 10. In acid, chromate is protonated to `HCrO4^-` and `Cr2O7^2-`, the chromate concentration falls and the endpoint comes late or not at all. In strong alkali, brown silver hydroxide and oxide precipitate and consume titrant.',
    'A small excess of silver is needed before the eye can see the red-brown tinge against the yellow suspension. Careful work corrects for this with an **indicator blank**: a chloride-free suspension of calcium carbonate with the same amount of chromate is titrated to the same colour (usually about 0.05 mL).',
  ],
  equations: [
    'Ag^+(aq) + Cl^-(aq) -> AgCl(s)',
    '2Ag^+(aq) + CrO4^2-(aq) -> Ag2CrO4(s)',
    '2CrO4^2-(aq) + 2H^+(aq) <=> Cr2O7^2-(aq) + H2O(l)',
  ],
  safety: [
    'Potassium chromate is toxic, a skin sensitiser and a carcinogen. Wear gloves, avoid all skin contact and do not create aerosols.',
    'Silver nitrate is corrosive to eyes and stains skin and clothing black. Wear goggles and gloves and wipe up spills at once.',
    'Silver and chromate are both very toxic to aquatic life. Nothing from this experiment goes down the sink: collect every residue and rinsing in the labelled silver waste container.',
    'Fill the burette below eye level through a funnel, then remove the funnel.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'agno3', name: 'Silver nitrate', formula: 'AgNO3', conc: '0.0500 M', color: C.water, form: 'solution', hazards: ['corrosive', 'environment'] },
    { id: 'sample', name: 'Saline water sample', formula: 'Cl^-', conc: 'unknown', color: C.water, form: 'solution' },
    { id: 'k2cro4', name: 'Potassium chromate', formula: 'K2CrO4', conc: '5 %', color: C.chromate, form: 'drops', hazards: ['toxic', 'health', 'environment'] },
    { id: 'hno3', name: 'Nitric acid', formula: 'HNO3', conc: '2 M', color: C.acid, form: 'solution', hazards: ['corrosive'] },
  ],
  tools: ['ph-paper'],
  scene: [
    { id: 'burette', kind: 'burette', x: 420, label: 'Burette' },
    { id: 'flask', kind: 'flask', x: 420, label: 'Conical flask' },
    { id: 'waste', kind: 'beaker', x: 640, scale: 0.9, label: 'Silver waste', state: { level: 0.16, color: 'rgba(214,190,120,0.45)', ppt: 0.35, pptColor: '#a79aa6' } },
  ],
  micro: {
    caption: 'Chloride ions in the sample. Spectator ions (`Na^+`, `NO3^-`, `K^+`) are left out.',
    species: {
      cl: { label: 'Cl^-', color: '#3f9a3a', r: 11 },
      ag: { label: 'Ag^+', color: '#77838f', r: 11 },
      cro: { label: 'CrO4^2-', color: '#a8840a', r: 18 },
      agcl: { label: 'AgCl', color: '#e9e9e4', r: 14 },
      ag2: { label: 'Ag2CrO4', color: '#a83a26', r: 20 },
    },
    init: {},
    rules: [
      { a: 'ag', b: 'cl', out: ['agcl'] },
      { a: 'ag', b: 'cro', also: 'ag', out: ['ag2'], p: 0.04 },
      { a: 'ag2', b: 'cl', also: 'cl', out: ['agcl', 'agcl', 'cro'] },
    ],
    sink: ['agcl', 'ag2'],
  },
  steps: [
    {
      title: 'Fill the burette with 0.0500 M silver nitrate',
      detail: 'Silver nitrate is decomposed by light, so it is kept in a brown bottle and the burette is filled just before use. Rinse the burette with a little of the solution first.',
      hints: ['The standard solution goes in the burette.'],
      action: { type: 'add', reagent: 'agno3', to: 'burette', amount: 'to 0.00 mL' },
      effects: [{ on: 'burette', set: { level: 1, color: C.water }, over: 1.6 }],
      observe: 'The burette reads 0.00 mL.',
      wrong: [{ if: 'add:sample>burette', say: 'The sample is the unknown: pipette it into the flask. The burette takes the standard silver nitrate.' }],
    },
    {
      title: 'Pipette 25.00 mL of the sample into the flask',
      action: { type: 'add', reagent: 'sample', to: 'flask', amount: '25.00 mL', mode: 'pipette' },
      effects: [{ on: 'flask', set: { level: 0.28, color: C.water }, over: 1.4 }],
      observe: 'The flask holds 25.00 mL of clear, colourless sample.',
      microAdd: { cl: 10 },
    },
    {
      title: 'Check the pH of the sample',
      detail: 'Transfer a drop to the paper on a glass rod. If the sample were acidic you would neutralise it with a pinch of sodium hydrogencarbonate; if alkaline, with a drop of dilute nitric acid.',
      hints: ['The indicator reaction only works in a narrow pH window, so check before adding anything else.'],
      action: { type: 'use', tool: 'ph-paper', on: 'flask' },
      toolColor: '#5cae3c',
      effects: [{ on: 'flask', set: { stir: 0.4 }, over: 0.3 }, { on: 'flask', set: { stir: 0 }, over: 0.6, delay: 0.5 }],
      observe: 'The paper turns green: pH about 7. No adjustment is needed.',
    },
    {
      title: 'Explain the pH limits',
      action: {
        type: 'choose',
        prompt: 'The Mohr titration only works between about pH 6.5 and 10. What goes wrong outside this range?',
        options: [
          'In acid silver chloride dissolves; in alkali chloride is oxidised',
          'In acid the chromate turns blue; in alkali it turns colourless',
          'In acid chromate is converted to `HCrO4^-` and `Cr2O7^2-`, so the endpoint comes late; in alkali brown `AgOH`/`Ag2O` precipitates',
          'The pH has no effect on the chemistry, only on the burette glass',
        ],
        answer: 2,
        feedback: [
          'Silver chloride is insoluble in dilute acid, which is why other silver methods can be run in acid.',
          'Chromate is yellow and dichromate is orange. Neither is blue or colourless.',
          null,
          'Both the indicator and the titrant take part in acid-base side reactions.',
        ],
      },
      explain: 'Less chromate means that more silver is needed before `Ag2CrO4` can form, so the titre is too high. In alkali the titrant is used up by hydroxide instead. Both errors make the chloride result too large.',
    },
    {
      title: 'Add 1 mL of potassium chromate indicator',
      detail: 'The amount matters: too much makes the yellow so strong that the endpoint is hidden, too little delays it.',
      action: { type: 'add', reagent: 'k2cro4', to: 'flask', amount: '1 mL' },
      effects: [
        { on: 'flask', set: { color: YELLOW, turbidityColor: CURD, stir: 0.7 }, over: 0.9 },
        { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.9 },
      ],
      observe: 'The solution turns clear lemon yellow.',
      safety: 'Chromate is a carcinogen: wear gloves and wipe up any drips with a damp paper towel that goes into the solid waste.',
      microAdd: { cro: 3 },
      wrong: [{ if: 'add:hno3>flask', say: 'Acid would turn the chromate into dichromate and spoil the endpoint. The sample is already neutral.' }],
    },
    {
      title: 'Predict the order of precipitation',
      action: {
        type: 'choose',
        prompt: 'The flask now holds chloride and a little chromate. Which solid forms first when silver nitrate is run in?',
        options: [
          'White `AgCl`, because it needs a lower silver ion concentration than `Ag2CrO4` does',
          'Red-brown `Ag2CrO4`, because its Ksp is smaller',
          'Both together from the first drop',
          'Neither, until all the silver nitrate has been added',
        ],
        answer: 0,
        feedback: [
          null,
          'The two Ksp values have different units and cannot be compared directly. Work out the `[Ag^+]` each solid needs.',
          'The solid that needs the lower `[Ag^+]` holds the silver concentration down until its anion is used up.',
          'Silver chloride is very insoluble, so it forms at once.',
        ],
      },
      explain: 'With `[Cl^-]` about 0.04 M, `AgCl` precipitates once `[Ag^+]` passes 5 × 10⁻⁹ M. `Ag2CrO4` needs √(1.1 × 10⁻¹² ÷ 0.005) = 1.5 × 10⁻⁵ M, three thousand times more.',
    },
    {
      title: 'Run in the first 5 mL of silver nitrate',
      detail: 'Swirl the flask continuously. Watch the place where each drop lands.',
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: { by: 'fraction', stops: STOPS },
        until: { volume: 5 },
      },
      observe: 'A white cloudiness builds up in the yellow solution. Each drop gives a red-brown flash that vanishes on swirling.',
      equation: 'Ag^+(aq) + Cl^-(aq) -> AgCl(s)',
      explain: 'Where the drop lands, silver is briefly in excess and some `Ag2CrO4` forms. On mixing, chloride takes the silver back: `Ag2CrO4(s) + 2Cl^-(aq) -> 2AgCl(s) + CrO4^2-(aq)`.',
      microAdd: { ag: 3 },
    },
    {
      title: 'Titrate to the first permanent red-brown tinge',
      detail: 'Carry on, swirling hard. Near the end the precipitate clots and the flashes fade more slowly. Add **one drop at a time** and stop at the first faint red-brown tinge that survives 30 seconds of swirling.',
      hints: ['The endpoint is a slight change of shade in the yellow suspension, not a deep red colour.'],
      action: {
        type: 'titrate', burette: 'burette', flask: 'flask',
        model: { kind: 'custom', veq: VEQ },
        indicator: { by: 'fraction', stops: STOPS },
        continued: true,
      },
      observe: 'The milky lemon-yellow suspension takes on a faint but permanent red-brown tinge.',
      equation: '2Ag^+(aq) + CrO4^2-(aq) -> Ag2CrO4(s)',
      explain: 'All the chloride has been precipitated, so the next drop raises `[Ag^+]` far enough for red-brown silver chromate to form and stay.',
      microAdd: { ag: 9 },
    },
    {
      title: 'Calculate the chloride concentration',
      action: {
        type: 'input',
        prompt: 'Silver and chloride react 1 : 1. Using your titre of 0.0500 M `AgNO3` and the 25.00 mL sample, what is the chloride concentration?',
        answer: (d) => (0.05 * d['Titre']) / 25,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: 'Moles of Ag⁺ = 0.0500 × 18.40 ÷ 1000 = 9.20 × 10⁻⁴ mol = moles of Cl⁻. Concentration = 9.20 × 10⁻⁴ ÷ 0.02500 = 0.0368 mol dm⁻³.',
      },
    },
    {
      title: 'Express the result as a mass concentration',
      action: {
        type: 'input',
        prompt: 'What is the chloride content of the sample in g dm⁻³? (Molar mass of Cl = 35.45 g mol⁻¹.)',
        answer: (d) => ((0.05 * d['Titre']) / 25) * 35.45,
        tolerance: 0.02,
        unit: 'g dm^-3',
        solution: 'Mass concentration = 0.0368 mol dm⁻³ × 35.45 g mol⁻¹ = 1.30 g dm⁻³ of chloride (titre × 0.0709).',
      },
    },
    {
      title: 'Empty the flask into the silver waste container',
      detail: 'Rinse the flask into the waste as well. Silver is recovered from this residue, and the chromate must not reach the drains.',
      hints: ['Think about what the flask contains: a heavy metal and a carcinogen.'],
      action: { type: 'pour', from: 'flask', to: 'waste' },
      effects: [
        { on: 'flask', set: { level: 0, turbidity: 0 }, over: 0.8 },
        { on: 'waste', set: { level: 0.5, color: BROWN, turbidity: 0.5, turbidityColor: '#e6d2b4' }, over: 0.9 },
        { on: 'waste', set: { turbidity: 0.12, ppt: 0.7, pptColor: '#b98f84' }, over: 2, delay: 1 },
      ],
      observe: 'The suspension goes into the waste beaker, where the solids settle.',
      explain: 'Silver chloride darkens to grey-violet in light as it slowly decomposes to silver. Collected residues are treated to recover the metal.',
    },
    {
      title: 'Judge the systematic error',
      action: {
        type: 'choose',
        prompt: 'The eye needs a small excess of silver before the red-brown tinge is visible. How does this affect the result, and how is it corrected?',
        options: [
          'The result is too low; add more chromate',
          'The result is too high; subtract an indicator blank measured on a chloride-free suspension',
          'There is no effect, because silver chromate is insoluble',
          'The result is too low; titrate in acid solution',
        ],
        answer: 1,
        feedback: [
          'An overshoot means more titrant than the chloride needed, not less.',
          null,
          'Some silver chromate must form before it can be seen, and that takes extra titrant.',
          'Acid would destroy the indicator, and the error is in the other direction.',
        ],
      },
      explain: 'The endpoint lies slightly after the equivalence point. A blank titration (typically 0.05 mL) is subtracted from every titre, or the silver nitrate is standardised against pure sodium chloride under the same conditions so that the error cancels.',
    },
  ],
  wrong: [
    { if: 'add:k2cro4>burette', say: 'The indicator goes in the flask with the chloride sample.' },
    { if: 'add:agno3>flask', say: 'Silver nitrate is the titrant. It goes in the burette and is run in under control.' },
    { if: 'add:*>waste', say: 'The waste beaker is only for silver and chromate residues from the flask.' },
    { if: 'drag:flask>waste', say: 'Not yet. Finish the titration and the calculation before you discard the contents.' },
  ],
  summary: [
    '`Ag^+` and `Cl^-` react 1 : 1 to give white `AgCl`. Red-brown `Ag2CrO4` forms only when the chloride is used up, and marks the endpoint.',
    'The order of precipitation depends on the `[Ag^+]` each solid needs, not on a direct comparison of Ksp values.',
    'Keep the pH between 6.5 and 10: acid removes chromate as dichromate, alkali precipitates silver hydroxide.',
    'The endpoint needs a slight excess of silver, so subtract an indicator blank.',
    'Silver and chromate residues are collected for treatment and never poured down the sink.',
  ],
  cover: 7,
});
