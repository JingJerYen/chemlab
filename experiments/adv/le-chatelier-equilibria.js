// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const PALE_RED = 'rgba(222,112,48,0.62)'; // dilute FeSCN2+ at equilibrium
const VIOLET = 'rgba(146,84,176,0.80)'; // pink and blue cobalt complexes together

/* ---- particle views ---- */

const FE = {
  fe: { label: 'Fe^3+', color: '#e2b04a', r: 11 },
  scn: { label: 'SCN^-', color: '#9fb4c8', r: 12 },
  cx: { label: 'FeSCN^2+', color: '#b01e1e', r: 17 },
};
const FE_RULES = [
  { a: 'fe', b: 'scn', out: ['cx'], p: 0.5 },
  { a: 'cx', out: ['fe', 'scn'], rate: 0.1 },
];

const CO = {
  co: { label: 'Co^2+', color: '#e46a93', r: 14 },
  cl: { label: 'Cl^-', color: '#7ed957', r: 10 },
  c2: { label: 'CoCl2', color: '#9a6ad0', r: 15 },
  b: { label: 'CoCl4^2-', color: '#2456d8', r: 18 },
};
/** Forward steps happen with probability p per collision, reverse steps at `back` per second. */
const coRules = (p, back) => [
  { a: 'co', b: 'cl', also: 'cl', out: ['c2'], p },
  { a: 'c2', b: 'cl', also: 'cl', out: ['b'], p },
  { a: 'b', out: ['c2', 'cl', 'cl'], rate: back },
  { a: 'c2', out: ['co', 'cl', 'cl'], rate: back },
];
/** @type {import('../../src/types').MicroDef} */
const CO_HOT = {
  caption: 'Hot: the endothermic forward change is favoured. Chloride ions replace water around cobalt and blue `CoCl4^2-` builds up.',
  species: CO,
  init: { co: 3, b: 3, cl: 16 },
  rules: coRules(1, 0.012),
  speed: 1.9,
};
/** @type {import('../../src/types').MicroDef} */
const CO_COLD = {
  caption: 'Cold: the exothermic reverse change is favoured. `CoCl4^2-` breaks up and pink hydrated `Co^2+` returns.',
  species: CO,
  init: { co: 1, b: 5, cl: 8 },
  rules: coRules(0.04, 0.3),
  speed: 0.55,
};

export default defineExperiment({
  id: 'le-chatelier-equilibria',
  title: "Le Chatelier's principle",
  subtitle: 'Shift three coloured equilibria by changing concentration and temperature, predicting each move first.',
  level: 'adv',
  field: 'physical',
  topics: ['equilibrium'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Le',
  objective: "Use colour changes in three equilibrium mixtures to test Le Chatelier's principle: iron(III) thiocyanate and chromate/dichromate for changes in concentration, and the cobalt(II) chloride equilibrium for changes in temperature.",
  theory: [
    'In a **dynamic equilibrium** the forward and reverse reactions go on at equal rates, so the concentrations stay constant. **Le Chatelier\'s principle** says that if a system at equilibrium is disturbed, the position of equilibrium shifts in the direction that opposes the change.',
    'Adding a reactant shifts the equilibrium towards the products; removing a reactant shifts it back. In `Fe^3+ + SCN^- <=> FeSCN^2+` the product is blood red, and in `2CrO4^2- + 2H^+ <=> Cr2O7^2- + H2O` yellow chromate becomes orange dichromate, so every shift can be seen.',
    'Raising the temperature favours the **endothermic** direction. In `[Co(H2O)6]^2+ + 4Cl^- <=> [CoCl4]^2- + 6H2O` the pink complex is on the left and the blue one on the right, so the colour at different temperatures shows which direction takes in heat.',
  ],
  equations: [
    'Fe^3+(aq) + SCN^-(aq) <=> FeSCN^2+(aq)',
    '2CrO4^2-(aq) + 2H^+(aq) <=> Cr2O7^2-(aq) + H2O(l)',
    '[Co(H2O)6]^2+(aq) + 4Cl^-(aq) <=> [CoCl4]^2-(aq) + 6H2O(l)',
  ],
  safety: [
    'Potassium chromate and the dichromate formed from it contain chromium(VI): carcinogenic, skin sensitisers and very toxic to aquatic life. Wear gloves, avoid all skin contact and put the waste in the labelled container, never down the sink.',
    'The cobalt(II) chloride mixture is made up in concentrated hydrochloric acid, so it is corrosive; cobalt compounds are sensitisers and suspected carcinogens. Wear gloves and keep the mouth of the tube pointing away from people while it is heated.',
    'Sodium hydroxide (1 M) is corrosive and dilute sulfuric acid is an irritant. Potassium thiocyanate is harmful and must never be mixed with concentrated acids.',
    'Water at 80 °C scalds: lift the tube in and out with a holder.',
  ],
  ppe: ['goggles', 'coat', 'gloves'],
  reagents: [
    { id: 'fe3', name: 'Iron(III) nitrate', formula: 'Fe(NO3)3', conc: '0.1 M', color: 'rgba(226,186,84,0.55)', form: 'drops', hazards: ['irritant'] },
    { id: 'kscn', name: 'Potassium thiocyanate', formula: 'KSCN', conc: '0.1 M', color: C.water, form: 'drops', hazards: ['harmful'] },
    { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', conc: '1 M', color: C.base, form: 'drops', hazards: ['corrosive'] },
    { id: 'h2so4', name: 'Sulfuric acid, dilute', formula: 'H2SO4', conc: '1 M', color: C.acid, form: 'drops', hazards: ['irritant'] },
    { id: 'k2cro4', name: 'Potassium chromate', formula: 'K2CrO4', conc: '0.1 M', color: C.chromate, form: 'solution', hazards: ['health', 'irritant', 'environment'] },
    { id: 'cocl', name: 'Cobalt(II) chloride in HCl', formula: 'CoCl2', conc: 'in conc. HCl', color: VIOLET, form: 'solution', hazards: ['corrosive', 'health', 'environment'] },
  ],
  scene: [
    { id: 'rack', kind: 'rack', x: 235, props: { slots: 5 } },
    { id: 'fa', kind: 'testTube', on: 'rack', label: 'Tube A', state: { level: 0.42, color: PALE_RED } },
    { id: 'fb', kind: 'testTube', on: 'rack', label: 'Tube B', state: { level: 0.42, color: PALE_RED } },
    { id: 'fc', kind: 'testTube', on: 'rack', label: 'Tube C', state: { level: 0.42, color: PALE_RED } },
    { id: 'cr', kind: 'testTube', on: 'rack', label: 'Tube D' },
    { id: 'co', kind: 'testTube', on: 'rack', label: 'Tube E' },
    { id: 'hot', kind: 'waterBath', x: 475, scale: 0.85, label: 'Hot water bath', state: { temp: 80, vapor: 0.22 } },
    { id: 'ice', kind: 'iceBath', x: 695, scale: 0.85, label: 'Ice bath' },
  ],
  micro: {
    caption: 'Tubes A to C: `Fe^3+` and `SCN^-` keep joining to form red `FeSCN^2+`, and the complex keeps breaking up again. The numbers hold steady.',
    species: FE,
    init: { fe: 5, scn: 5, cx: 2 },
    rules: FE_RULES,
  },
  steps: [
    {
      title: 'Predict: more iron(III) ions',
      action: {
        type: 'choose',
        prompt: 'Tubes A, B and C hold the same pale orange-red equilibrium mixture, `Fe^3+ + SCN^- <=> FeSCN^2+`. What will happen in tube A when a few drops of iron(III) nitrate are added?',
        options: [
          'The colour fades, because the mixture is diluted',
          'Nothing: the system is already at equilibrium',
          'The red deepens: the equilibrium shifts to the right, using up some of the added `Fe^3+`',
          'It turns yellow, the colour of `Fe^3+`',
        ],
        answer: 2,
        feedback: [
          'A few drops hardly dilute it. Think about what the system does with extra reactant.',
          'Adding a reactant disturbs the equilibrium, and the system responds.',
          null,
          'The pale yellow of `Fe^3+` is swamped by the intense red of the complex.',
        ],
      },
      explain: 'The system opposes the increase in `[Fe^3+]` by converting some of it, with `SCN^-`, into more of the red complex.',
    },
    {
      title: 'Add 5 drops of iron(III) nitrate to tube A',
      action: { type: 'add', reagent: 'fe3', to: 'fa', amount: '5 drops' },
      effects: [
        { on: 'fa', set: { level: 0.47, color: C.feSCN, stir: 0.6 }, over: 1.2 },
        { on: 'fa', set: { stir: 0 }, over: 0.6, delay: 1.2 },
      ],
      observe: 'The pale orange-red solution darkens to blood red.',
      equation: 'Fe^3+(aq) + SCN^-(aq) <=> FeSCN^2+(aq)',
      explain: 'More `FeSCN^2+` has formed: the position of equilibrium has moved to the right.',
      microAdd: { fe: 8 },
    },
    {
      title: 'Add 5 drops of potassium thiocyanate to tube B',
      detail: 'The other reactant should have the same effect. Compare tube B with untouched tube C.',
      action: { type: 'add', reagent: 'kscn', to: 'fb', amount: '5 drops' },
      effects: [
        { on: 'fb', set: { level: 0.47, color: C.feSCN, stir: 0.6 }, over: 1.2 },
        { on: 'fb', set: { stir: 0 }, over: 0.6, delay: 1.2 },
      ],
      observe: 'Tube B also turns blood red, although the solution added was colourless.',
      explain: 'Raising `[SCN^-]` shifts the equilibrium to the right just as raising `[Fe^3+]` did.',
      micro: {
        caption: 'Tube B: with extra `SCN^-` around, each `Fe^3+` is more likely to meet one, so more red `FeSCN^2+` forms.',
        species: FE,
        init: { fe: 5, scn: 13, cx: 2 },
        rules: FE_RULES,
      },
    },
    {
      title: 'Predict: removing iron(III) ions',
      action: {
        type: 'choose',
        prompt: 'Sodium hydroxide removes `Fe^3+` from solution as insoluble iron(III) hydroxide. What will happen to the colour of tube C?',
        options: [
          'The red fades: the equilibrium shifts to the left, replacing some of the `Fe^3+` that was removed',
          'The red deepens: hydroxide is one of the products',
          'The red deepens: removing a reactant speeds up the forward reaction',
          'No change: sodium hydroxide is not in the equation',
        ],
        answer: 0,
        feedback: [
          null,
          'Hydroxide does not appear in the equilibrium. It acts by removing `Fe^3+`.',
          'Lowering a reactant concentration slows the forward reaction, so the reverse reaction wins for a while.',
          'It is not in the equation, but it changes the concentration of something that is.',
        ],
      },
      explain: 'Taking away a reactant makes the complex break up to replace it, so the colour of the complex fades.',
    },
    {
      title: 'Add 5 drops of sodium hydroxide to tube C',
      action: { type: 'add', reagent: 'naoh', to: 'fc', amount: '5 drops' },
      effects: [
        { on: 'fc', set: { level: 0.47, color: 'rgba(238,224,176,0.32)', turbidity: 0.7, turbidityColor: C.feOH3 }, over: 1.2 },
        { on: 'fc', set: { turbidity: 0.22, ppt: 0.5, pptColor: C.feOH3 }, over: 2.2, delay: 1.2 },
      ],
      observe: 'The red colour disappears. Rust-brown flecks of a jelly-like precipitate form and slowly sink, and the liquid around them is almost colourless.',
      equation: 'Fe^3+(aq) + 3OH^-(aq) -> Fe(OH)3(s)',
      explain: 'As `Fe^3+` is locked away in solid iron(III) hydroxide, `FeSCN^2+` dissociates to replace it, until hardly any of the red complex is left.',
      micro: {
        caption: 'Tube C: `OH^-` ions carry `Fe^3+` off as solid `Fe(OH)3`. The red complex breaks up to replace the lost `Fe^3+`, and that is removed too.',
        species: {
          ...FE,
          oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
          feoh: { label: 'FeOH^2+', color: '#d08a3c', r: 15 },
          hyd: { label: 'Fe(OH)3', color: '#a2542c', r: 17 },
        },
        init: { fe: 3, scn: 3, cx: 3, oh: 18 },
        rules: [
          { a: 'fe', b: 'scn', out: ['cx'], p: 0.3 },
          { a: 'cx', out: ['fe', 'scn'], rate: 0.25 },
          { a: 'fe', b: 'oh', out: ['feoh'] },
          { a: 'feoh', b: 'oh', also: 'oh', out: ['hyd'] },
        ],
        sink: ['hyd'],
      },
    },
    {
      title: 'Pour 2 mL of potassium chromate solution into tube D',
      detail: 'A second equilibrium: `2CrO4^2- + 2H^+ <=> Cr2O7^2- + H2O`. In neutral solution it lies far to the left.',
      action: { type: 'add', reagent: 'k2cro4', to: 'cr', amount: '2 mL' },
      effects: [{ on: 'cr', set: { level: 0.4, color: C.chromate }, over: 1 }],
      observe: 'A bright yellow solution: chromate ions, `CrO4^2-`.',
      safety: 'Chromium(VI) compounds are carcinogenic. Wear gloves and do not spill any on the bench or your skin.',
      micro: {
        caption: 'Tube D: yellow chromate ions. Adding `H^+` turns them, two at a time, into orange dichromate; `OH^-` reverses the change. (Water is not shown.)',
        species: {
          cro: { label: 'CrO4^2-', color: '#f2cf1d', r: 15 },
          h: { label: 'H^+', color: '#ff6b5e', r: 8 },
          hcr: { label: 'HCrO4^-', color: '#f0a030', r: 15 },
          di: { label: 'Cr2O7^2-', color: '#ee7a16', r: 19 },
          oh: { label: 'OH^-', color: '#5aa9ff', r: 10 },
        },
        init: { cro: 10 },
        rules: [
          { a: 'cro', b: 'h', out: ['hcr'] },
          { a: 'hcr', b: 'hcr', out: ['di'] },
          { a: 'di', b: 'oh', also: 'oh', out: ['cro', 'cro'] },
          { a: 'hcr', b: 'oh', out: ['cro'] },
          { a: 'h', b: 'oh', out: [] },
        ],
      },
    },
    {
      title: 'Add 10 drops of dilute sulfuric acid to tube D',
      hints: ['`H^+` is a reactant on the left-hand side of this equilibrium.'],
      action: { type: 'add', reagent: 'h2so4', to: 'cr', amount: '10 drops' },
      effects: [
        { on: 'cr', set: { level: 0.47, color: C.dichromate, stir: 0.6 }, over: 1.2 },
        { on: 'cr', set: { stir: 0 }, over: 0.6, delay: 1.2 },
      ],
      observe: 'The yellow solution turns orange.',
      equation: '2CrO4^2-(aq) + 2H^+(aq) <=> Cr2O7^2-(aq) + H2O(l)',
      explain: 'Raising `[H^+]` shifts the equilibrium to the right: yellow chromate is converted into orange dichromate.',
      microAdd: { h: 10 },
    },
    {
      title: 'Predict: adding alkali',
      action: {
        type: 'choose',
        prompt: 'Sodium hydroxide will now be added to the orange solution. `OH^-` ions react with `H^+`. What will you see?',
        options: [
          'It stays orange: the change cannot be undone',
          'It turns green as chromium(III) forms',
          'An orange precipitate forms',
          'It turns yellow again: removing `H^+` shifts the equilibrium back to the left',
        ],
        answer: 3,
        feedback: [
          'This is an equilibrium, so it can be pushed either way.',
          'Green chromium(III) needs a reducing agent. Nothing is being reduced here.',
          'Sodium and potassium chromates and dichromates are all soluble.',
          null,
        ],
      },
      explain: 'Hydroxide ions remove `H^+` as water. The system replaces some `H^+` by turning dichromate back into chromate.',
    },
    {
      title: 'Add 15 drops of sodium hydroxide to tube D',
      action: { type: 'add', reagent: 'naoh', to: 'cr', amount: '15 drops' },
      effects: [
        { on: 'cr', set: { level: 0.56, color: C.chromate, stir: 0.6 }, over: 1.3 },
        { on: 'cr', set: { stir: 0 }, over: 0.6, delay: 1.3 },
      ],
      observe: 'The orange solution turns back to yellow.',
      equation: 'Cr2O7^2-(aq) + 2OH^-(aq) -> 2CrO4^2-(aq) + H2O(l)',
      explain: 'The colour can be switched back and forth as often as you like: nothing is used up, the position of equilibrium simply moves.',
      microAdd: { oh: 12 },
    },
    {
      title: 'Pour 3 mL of the cobalt(II) chloride mixture into tube E',
      detail: 'The mixture contains pink `[Co(H2O)6]^2+` and blue `[CoCl4]^2-` in equilibrium. At room temperature there is enough of each for the solution to look violet.',
      action: { type: 'add', reagent: 'cocl', to: 'co', amount: '3 mL' },
      effects: [{ on: 'co', set: { level: 0.45, color: VIOLET }, over: 1 }],
      observe: 'A violet solution: a blend of the pink and the blue complex.',
      equation: '[Co(H2O)6]^2+(aq) + 4Cl^-(aq) <=> [CoCl4]^2-(aq) + 6H2O(l)',
      safety: 'This mixture contains concentrated hydrochloric acid. Wear gloves and wipe up any drips at once.',
      micro: {
        caption: 'Tube E at room temperature: pink hydrated `Co^2+` and blue `CoCl4^2-` are both present, swapping water and chloride back and forth.',
        species: CO,
        init: { co: 3, b: 3, cl: 16 },
        rules: coRules(0.3, 0.06),
      },
    },
    {
      title: 'Stand tube E in the hot water bath',
      action: { type: 'place', item: 'co', at: 'hot', how: 'in' },
      effects: [{ on: 'co', set: { color: C.coCl4, temp: 80 }, over: 3 }],
      observe: 'As the tube warms up, the violet solution turns deep blue.',
      explain: 'Heating has shifted the equilibrium towards `[CoCl4]^2-`.',
      micro: CO_HOT,
    },
    {
      title: 'Interpret the colour change and predict the effect of cooling',
      action: {
        type: 'choose',
        prompt: 'Heating moved the equilibrium towards blue `[CoCl4]^2-`. What does that show, and what will happen in ice?',
        options: [
          'The forward reaction is exothermic; in ice the solution stays blue',
          'The forward reaction is endothermic; in ice the solution turns pink',
          'The forward reaction is exothermic; in ice the solution turns pink',
          'Temperature only changes the rate; in ice the solution stays blue',
        ],
        answer: 1,
        feedback: [
          'A rise in temperature favours the direction that absorbs heat.',
          null,
          'The prediction is right, but heating favours the endothermic direction, and heating gave blue.',
          'Temperature changes the equilibrium constant as well as the rates.',
        ],
      },
      explain: 'Heating favours the endothermic direction, so pink to blue takes in heat (ΔH is positive). Cooling favours the exothermic reverse change, blue to pink.',
    },
    {
      title: 'Move tube E into the ice bath',
      action: { type: 'place', item: 'co', at: 'ice', how: 'in' },
      effects: [{ on: 'co', set: { color: C.co, temp: 2, frost: 0.3 }, over: 3 }],
      observe: 'The blue solution passes through violet and turns pink.',
      explain: 'At low temperature the equilibrium lies on the side of `[Co(H2O)6]^2+`.',
      micro: CO_COLD,
    },
    {
      title: 'Return tube E to the hot water bath',
      detail: 'A change in position of equilibrium is reversible. Check that the blue colour comes back.',
      action: { type: 'place', item: 'co', at: 'hot', how: 'in' },
      effects: [{ on: 'co', set: { color: C.coCl4, temp: 80, frost: 0 }, over: 3 }],
      observe: 'The pink solution turns blue again.',
      explain: 'The same tube can be cycled between pink and blue indefinitely: only the position of equilibrium changes.',
      micro: { ...CO_HOT, init: { co: 5, b: 1, cl: 24 } },
    },
  ],
  wrong: [
    { if: 'add:naoh>fa', say: 'Tube A is for extra iron(III) ions. Sodium hydroxide goes into tube C, and later into tube D.' },
    { if: 'add:naoh>fb', say: 'Tube B is for extra thiocyanate ions. Sodium hydroxide goes into tube C, and later into tube D.' },
    { if: 'add:h2so4>co', say: 'Tube E is for the cobalt(II) chloride mixture. The acid is used to shift the chromate equilibrium in tube D.' },
    { if: 'drag:cr>*', say: 'Tube D stays in the rack: the chromate equilibrium is shifted with acid and alkali, not by temperature.' },
    { if: 'drag:co>rack', say: 'Tube E goes into one of the baths.' },
  ],
  summary: [
    'A system at equilibrium responds to a disturbance by shifting in the direction that opposes it.',
    'Adding `Fe^3+` or `SCN^-` deepens the red of `FeSCN^2+`; removing `Fe^3+` with `OH^-` makes it fade.',
    'Acid turns yellow chromate into orange dichromate; alkali reverses the change.',
    'Heating favours the endothermic direction: the cobalt mixture is blue when hot and pink when cold, so pink to blue is endothermic.',
    'Concentration changes shift the position of equilibrium without changing K. A temperature change alters K itself.',
  ],
  cover: 10,
});
