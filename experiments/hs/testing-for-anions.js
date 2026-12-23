// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const NA = { label: 'Na^+', color: '#b9a6e8', r: 9 };
const NO3 = { label: 'NO3^-', color: '#8fd0a0', r: 12 };
const AG = { label: 'Ag^+', color: '#aeb8c4', r: 10 };

/**
 * Particle view for a halide ion meeting silver ions.
 * @returns {import('../../src/types').MicroDef}
 */
function halideView(ion, ionColor, ppt, pptColor, caption) {
  return {
    caption,
    species: {
      x: { label: ion, color: ionColor, r: 12 },
      ag: AG,
      na: NA,
      no3: NO3,
      p: { label: ppt, color: pptColor, r: 15 },
    },
    init: { x: 8, na: 8, ag: 8, no3: 8 },
    rules: [{ a: 'ag', b: 'x', out: ['p'] }],
    sink: ['p'],
  };
}

/** One halide tube: add acidified silver nitrate and watch the precipitate. */
function halide(tube, name, ion, ionColor, formula, pptColor, colourName, extra = {}) {
  return {
    title: `Add acidified silver nitrate to the ${name} tube`,
    action: /** @type {const} */ ({ type: 'add', reagent: 'agno3', to: tube, amount: '10 drops' }),
    effects: [
      { on: tube, set: { level: 0.58, turbidity: 0.95, turbidityColor: pptColor }, over: 0.7 },
      { on: tube, set: { turbidity: 0.62, ppt: 0.8, pptColor }, over: 2.2, delay: 1 },
    ],
    observe: `A **${colourName}** precipitate forms at once.`,
    equation: `Ag^+(aq) + ${ion}(aq) -> ${formula}(s)`,
    micro: halideView(ion, ionColor, formula, pptColor, `\`Ag^+\` ions and \`${ion}\` ions join to make insoluble ${formula}. \`Na^+\` and \`NO3^-\` are spectators.`),
    ...extra,
  };
}

export default defineExperiment({
  id: 'testing-for-anions',
  title: 'Testing for carbonate, sulfate and halide ions',
  subtitle: 'Use dilute acid, barium chloride and silver nitrate to identify negative ions, then an unknown salt.',
  level: 'hs',
  field: 'analytical',
  topics: ['qualitative-analysis', 'precipitation'],
  minutes: 40,
  difficulty: 2,
  symbol: 'Ag',
  objective: 'Carry out the standard tests for carbonate, sulfate, chloride, bromide and iodide ions on known salts, then use the same tests to identify the negative ion in an unknown salt X.',
  theory: [
    '**Carbonates** react with dilute acid to give carbon dioxide: you see fizzing, and the gas turns limewater milky.',
    '**Sulfate** ions give a white precipitate of barium sulfate with barium chloride solution. The sample is first acidified with dilute hydrochloric acid, which destroys any carbonate ions: barium carbonate is also white and insoluble, and would give a false positive.',
    '**Halide** ions give precipitates with silver nitrate solution acidified with dilute nitric acid: silver chloride is white, silver bromide is cream and silver iodide is yellow. Again the acid removes carbonate, which would otherwise precipitate as silver carbonate.',
    'The acid used must not contain the ion being tested for. That is why hydrochloric acid is used before barium chloride, but nitric acid before silver nitrate.',
  ],
  equations: [
    'CO3^2-(aq) + 2H^+(aq) -> CO2(g) + H2O(l)',
    'Ba^2+(aq) + SO4^2-(aq) -> BaSO4(s)',
    'Ag^+(aq) + Cl^-(aq) -> AgCl(s)',
    'Ag^+(aq) + Br^-(aq) -> AgBr(s)',
    'Ag^+(aq) + I^-(aq) -> AgI(s)',
  ],
  safety: [
    'Barium chloride solution is harmful if swallowed: wash your hands after the practical.',
    'Silver nitrate solution is an irritant and stains skin and clothes black: wear gloves and wipe up spills at once.',
    'Dilute acids are irritants: wear eye protection and rinse splashes off skin.',
    'Collect barium and silver residues in the waste container. Do not pour them down the sink.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
    { id: 'bacl2', name: 'Barium chloride', formula: 'BaCl2', conc: '0.1 M', color: C.water, form: 'drops', hazards: ['harmful'] },
    { id: 'agno3', name: 'Acidified silver nitrate', formula: 'AgNO3 + HNO3', conc: '0.05 M', color: C.water, form: 'drops', hazards: ['irritant', 'environment'] },
    { id: 'h2so4', name: 'Sulfuric acid', formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
  ],
  tools: [{ id: 'bung', name: 'Bung and delivery tube', icon: 'stopper' }],
  scene: [
    { id: 'carb', kind: 'flask', x: 170, scale: 0.72, label: 'Sodium carbonate', state: { solid: 0.3, solidKind: 'powder', solidColor: C.white } },
    { id: 'lime', kind: 'beaker', x: 300, scale: 0.6, label: 'Limewater', state: { level: 0.6, color: C.water } },
    { id: 'dt', kind: 'tube', props: { from: 'carb', to: 'lime' }, state: { visible: 0 } },
    { id: 'rack', kind: 'rack', x: 580, props: { slots: 6 } },
    { id: 'tS', kind: 'testTube', on: 'rack', label: 'sulfate tube', state: { label: 'SO₄²⁻', level: 0.46, color: C.water } },
    { id: 'tCl', kind: 'testTube', on: 'rack', label: 'chloride tube', state: { label: 'Cl⁻', level: 0.46, color: C.water } },
    { id: 'tBr', kind: 'testTube', on: 'rack', label: 'bromide tube', state: { label: 'Br⁻', level: 0.46, color: C.water } },
    { id: 'tI', kind: 'testTube', on: 'rack', label: 'iodide tube', state: { label: 'I⁻', level: 0.46, color: C.water } },
    { id: 'tX1', kind: 'testTube', on: 'rack', label: 'tube X1', state: { label: 'X1', level: 0.46, color: C.water } },
    { id: 'tX2', kind: 'testTube', on: 'rack', label: 'tube X2', state: { label: 'X2', level: 0.46, color: C.water } },
  ],
  micro: {
    caption: 'Sodium carbonate: `CO3^2-` ions with `Na^+` ions. Acid will bring `H^+` ions.',
    species: {
      co3: { label: 'CO3^2-', color: '#d9c88a', r: 14 },
      na: NA,
      h: { label: 'H^+', color: '#ff6b5e', r: 8 },
      cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
      co2: { label: 'CO2', color: '#c9ced6', r: 11 },
      w: { label: 'H2O', color: '#dfefff', r: 8 },
    },
    init: { co3: 6, na: 12 },
    rules: [{ a: 'co3', b: 'h', also: 'h', out: ['co2', 'w'] }],
    rise: ['co2'],
  },
  steps: [
    {
      title: 'Add dilute hydrochloric acid to the sodium carbonate',
      detail: 'Have the bung and delivery tube ready: the gas comes off straight away.',
      action: { type: 'add', reagent: 'hcl', to: 'carb', amount: '10 mL', mode: 'pour' },
      effects: [
        { on: 'carb', set: { level: 0.3, color: C.acid }, over: 0.7 },
        { on: 'carb', set: { bubbles: 0.9, foam: 0.3, solid: 0.14 }, over: 0.8, delay: 0.3 },
      ],
      observe: 'Vigorous **fizzing**: a colourless gas is given off and the white solid starts to disappear.',
      equation: 'CO3^2-(aq) + 2H^+(aq) -> CO2(g) + H2O(l)',
      explain: 'Fizzing with dilute acid suggests a carbonate. The gas still has to be identified.',
      microAdd: { h: 12, cl: 12 },
    },
    {
      title: 'Fit the bung and delivery tube so the gas bubbles through limewater',
      hints: ['Fizzing only shows that a gas is made. Limewater identifies which gas it is.'],
      action: { type: 'use', tool: 'bung', on: 'carb' },
      effects: [
        { on: 'carb', set: { stopper: 1, foam: 0.1 }, over: 0.3 },
        { on: 'dt', set: { visible: 1 }, over: 0.4 },
        { on: 'lime', set: { bubbles: 0.6 }, over: 0.5, delay: 0.5 },
        { on: 'lime', set: { turbidity: 0.9, turbidityColor: C.caCO3 }, over: 2.2, delay: 0.9 },
        { on: 'carb', set: { bubbles: 0.3, solid: 0.04, foam: 0 }, over: 1.2, delay: 2.6 },
        { on: 'lime', set: { bubbles: 0.2 }, over: 1, delay: 2.8 },
      ],
      observe: 'Bubbles pass through the limewater and it turns **milky white**.',
      equation: 'Ca(OH)2(aq) + CO2(g) -> CaCO3(s) + H2O(l)',
      explain: 'Carbon dioxide turns limewater milky because a fine white suspension of calcium carbonate forms.',
    },
    {
      title: 'Interpret the carbonate test',
      action: {
        type: 'choose',
        prompt: 'A solid fizzes with dilute acid and the gas turns limewater milky. What does this show?',
        options: [
          'The gas is hydrogen, so the solid is a metal',
          'The gas is oxygen, so the solid is an oxide',
          'The gas is carbon dioxide, so the solid is a carbonate',
          'The gas is chlorine, so the solid is a chloride',
        ],
        answer: 2,
        feedback: [
          'Hydrogen has no effect on limewater. It is tested with a burning splint.',
          'Oxygen has no effect on limewater. It relights a glowing splint.',
          null,
          'Dilute acid does not release chlorine from a chloride, and chlorine does not turn limewater milky.',
        ],
      },
      explain: 'Acid + carbonate → salt + water + carbon dioxide.',
    },
    {
      title: 'Acidify the sulfate tube with dilute hydrochloric acid',
      detail: 'A few drops are enough. Watch for any fizzing as the acid goes in.',
      hints: ['The acid you choose must not contain the ion you are testing for.'],
      action: { type: 'add', reagent: 'hcl', to: 'tS', amount: '5 drops' },
      effects: [
        { on: 'tS', set: { level: 0.52 }, over: 0.6 },
        { on: 'carb', set: { bubbles: 0 }, over: 1 },
        { on: 'lime', set: { bubbles: 0, turbidity: 0.6, ppt: 0.15, pptColor: C.caCO3 }, over: 1.5 },
      ],
      observe: 'No fizzing and no other change, so the sample contains no carbonate.',
      wrong: [{ if: 'add:bacl2>tS', say: 'Acidify first. Without acid, a carbonate would also give a white precipitate with barium chloride.' }],
    },
    {
      title: 'Add barium chloride solution to the sulfate tube',
      action: { type: 'add', reagent: 'bacl2', to: 'tS', amount: '5 drops' },
      effects: [
        { on: 'tS', set: { level: 0.58, turbidity: 1, turbidityColor: C.baSO4 }, over: 0.6 },
        { on: 'tS', set: { turbidity: 0.7, ppt: 0.85, pptColor: C.baSO4 }, over: 2.4, delay: 1 },
      ],
      observe: 'A dense **white** precipitate forms at once.',
      equation: 'Ba^2+(aq) + SO4^2-(aq) -> BaSO4(s)',
      explain: 'Barium sulfate is one of the least soluble salts known. `Na^+` and `Cl^-` stay in solution.',
      micro: {
        caption: '`Ba^2+` ions meet `SO4^2-` ions and lock together as insoluble barium sulfate. `Na^+` and `Cl^-` are spectators.',
        species: {
          so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
          ba: { label: 'Ba^2+', color: '#7fc8c0', r: 12 },
          na: NA,
          cl: { label: 'Cl^-', color: '#7ed957', r: 12 },
          p: { label: 'BaSO4', color: C.baSO4, r: 16 },
        },
        init: { so4: 7, na: 10, ba: 7, cl: 10 },
        rules: [{ a: 'ba', b: 'so4', out: ['p'] }],
        sink: ['p'],
      },
    },
    {
      title: 'Explain why the acid was added first',
      action: {
        type: 'choose',
        prompt: 'Why is the sample acidified with hydrochloric acid before barium chloride is added?',
        options: [
          'To make the precipitate form faster',
          'To turn the sulfate ions into sulfuric acid',
          'To dissolve the barium sulfate',
          'To remove carbonate ions, which would also give a white precipitate',
        ],
        answer: 3,
        feedback: [
          'The precipitate forms instantly anyway.',
          'The sulfate ions are unchanged by the acid.',
          'Barium sulfate does not dissolve in dilute acid. That is exactly what makes the test reliable.',
          null,
        ],
      },
      explain: 'Barium carbonate is white and insoluble too, but it cannot form in acid. Sulfuric acid cannot be used because it would add sulfate ions.',
    },
    halide('tCl', 'chloride', 'Cl^-', '#7ed957', 'AgCl', C.agCl, 'white', {
      detail: 'The silver nitrate has already been acidified with dilute nitric acid.',
      explain: 'Silver chloride is white. It slowly turns grey-purple in daylight.',
    }),
    halide('tBr', 'bromide', 'Br^-', '#e8a66a', 'AgBr', C.agBr, 'cream', {
      explain: 'Silver bromide is cream: off-white with a hint of yellow. Compare it with the tube next to it.',
    }),
    halide('tI', 'iodide', 'I^-', '#c9a0e0', 'AgI', C.agI, 'pale yellow', {
      explain: 'Silver iodide is yellow. Hold the three tubes side by side against a white background to compare the colours.',
    }),
    {
      title: 'Test X for carbonate: add dilute hydrochloric acid to tube X1',
      detail: 'Salt X has been dissolved in water and divided between tubes X1 and X2, so that each test starts with a fresh portion.',
      action: { type: 'add', reagent: 'hcl', to: 'tX1', amount: '5 drops' },
      effects: [{ on: 'tX1', set: { level: 0.52 }, over: 0.6 }],
      observe: 'No fizzing. X is not a carbonate.',
    },
    {
      title: 'Test X for sulfate: add barium chloride to tube X1',
      action: { type: 'add', reagent: 'bacl2', to: 'tX1', amount: '5 drops' },
      effects: [{ on: 'tX1', set: { level: 0.58 }, over: 0.6 }],
      observe: 'The solution stays clear and colourless. X is not a sulfate.',
      explain: 'A negative result is still a result: it rules an ion out.',
    },
    {
      title: 'Test X for halides: add acidified silver nitrate to tube X2',
      hints: ['Tube X1 now contains chloride ions from the reagents you added. Which portion is still untouched?'],
      action: { type: 'add', reagent: 'agno3', to: 'tX2', amount: '10 drops' },
      effects: [
        { on: 'tX2', set: { level: 0.58, turbidity: 0.95, turbidityColor: C.agBr }, over: 0.7 },
        { on: 'tX2', set: { turbidity: 0.62, ppt: 0.8, pptColor: C.agBr }, over: 2.2, delay: 1 },
      ],
      observe: 'A **cream** precipitate forms. It matches the third halide tube, not the white or the yellow one.',
      micro: halideView('X^-', '#d0d6de', 'AgX', C.agBr, 'The unknown negative ions join `Ag^+` ions to give a cream solid. Which halide is it?'),
      wrong: [{ if: 'add:agno3>tX1', say: 'Tube X1 now contains chloride ions from the hydrochloric acid and barium chloride, so it would give a white precipitate whatever X is. Use the fresh portion in X2.' }],
    },
    {
      title: 'Identify the negative ion in salt X',
      action: {
        type: 'choose',
        prompt: 'X: no fizzing with acid, no precipitate with barium chloride, a cream precipitate with acidified silver nitrate. Which ion does X contain?',
        options: ['Chloride, `Cl^-`', 'Bromide, `Br^-`', 'Sulfate, `SO4^2-`', 'Carbonate, `CO3^2-`'],
        answer: 1,
        feedback: [
          'Silver chloride is pure white. This precipitate was cream.',
          null,
          'A sulfate would have given a white precipitate with barium chloride.',
          'A carbonate would have fizzed with the acid.',
        ],
      },
      explain: 'Cream silver bromide shows that X is a bromide. A flame test would identify the metal ion.',
      record: [
        { label: 'Carbonate + acid', value: 'fizzing, limewater milky' },
        { label: 'Sulfate + HCl + BaCl2', value: 'white ppt' },
        { label: 'Chloride + AgNO3', value: 'white ppt' },
        { label: 'Bromide + AgNO3', value: 'cream ppt' },
        { label: 'Iodide + AgNO3', value: 'yellow ppt' },
        { label: 'X', value: 'cream ppt with AgNO3 only' },
      ],
    },
    {
      title: 'Choose the right acid',
      action: {
        type: 'choose',
        prompt: 'Silver nitrate is acidified with dilute nitric acid. Why would hydrochloric acid be the wrong choice?',
        options: [
          'It adds chloride ions, so every sample would give a white precipitate',
          'It is too weak to react with carbonates',
          'It would dissolve the silver halide precipitates',
          'It would turn the solution yellow',
        ],
        answer: 0,
        feedback: [
          null,
          'Hydrochloric acid is a strong acid and reacts readily with carbonates.',
          'Silver halides do not dissolve in dilute acids.',
          'Dilute hydrochloric acid is colourless.',
        ],
      },
      explain: 'The acid must never contain the ion you are testing for: nitric acid before silver nitrate, hydrochloric acid before barium chloride.',
    },
  ],
  wrong: [
    { if: 'add:h2so4>*', say: 'Sulfuric acid contains sulfate ions, so it would give a white precipitate with barium chloride whatever the sample is. Acidify with hydrochloric acid.' },
    { if: 'add:bacl2>tCl', say: 'Barium chloride tests for sulfate. For a halide use acidified silver nitrate.' },
    { if: 'add:agno3>tS', say: 'Silver nitrate tests for halides. This tube is for the sulfate test with barium chloride.' },
    { if: 'add:agno3>carb', say: 'The carbonate test only needs dilute acid and limewater.' },
    { if: 'use:bung>*', say: 'The bung and delivery tube fit the conical flask.' },
  ],
  summary: [
    'Carbonate: fizzes with dilute acid, and the gas (carbon dioxide) turns limewater milky.',
    'Sulfate: white precipitate of barium sulfate with barium chloride, after acidifying with hydrochloric acid.',
    'Halides with acidified silver nitrate: chloride white, bromide cream, iodide yellow.',
    'Acidify first to remove carbonate, and never with an acid that contains the ion you are testing for.',
    'Use a fresh portion of the unknown for each test, and record negative results too.',
  ],
  cover: 8,
});
