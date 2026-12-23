// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const MIX = 90; // s, the moment the zinc goes in
const RUN = 390; // s logged
const REAL = 13; // s the run takes on screen
const T_A = 210; // s, first reading used for the cooling line
const LATER = 120; // s, the wait after the logged run
const T0 = 21.0; // steady starting temperature, °C
const TX = 69.5; // cooling line extrapolated back to the time of mixing, °C
const COOL = 0.02; // cooling rate, °C per second
const TAU = 15; // time constant of the reaction, s
const C_WATER = 4.18; // J g^-1 K^-1
const N_CU = 0.025; // mol of Cu2+ in 25.0 mL of 1.00 M solution

/** Temperature the logger records at time t. */
const temp = (t) => (t <= MIX ? T0 : TX - COOL * (t - MIX) - (TX - T0) * Math.exp(-(t - MIX) / TAU));
const r1 = (v) => Math.round(v * 10) / 10;
const T_AT_A = r1(temp(T_A)); // 67.1
const T_END = r1(temp(RUN)); // 63.5
const T_PEAK = 67.7;

const CUP_X = 380;
const BALANCE_X = 600;
const FLY_X = CUP_X - BALANCE_X + 30; // the boat held over the cup
const FLY_Y = -108;
const MURK = '#3d312c'; // zinc and finely divided copper stirred through the liquid

/**
 * `during` effects that take one number along a path of [time, value] points through the run.
 * Every effect of a run lasts until the run ends and a later one takes over from an earlier one,
 * so each target is the value its straight line would reach if nothing replaced it.
 * @param {string} on
 * @param {(v: number) => Partial<import('../../src/types').ItemState>} set
 * @param {[number, number][]} points from t = 0 to t = RUN
 * @returns {import('../../src/types').Effect[]}
 */
function path(on, set, points) {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [t0, v0] = points[i];
    const [t1, v1] = points[i + 1];
    if (i === 0 && v0 === v1) continue;
    const target = v0 + ((v1 - v0) * (RUN - t0)) / (t1 - t0);
    out.push({ on, set: set(Number(target.toFixed(4))), delay: (t0 / RUN) * REAL, ease: 'linear' });
  }
  return out;
}

/** What the logger shows, time in seconds since the start of the run. */
const shown = (t) => (t <= RUN ? temp(t) : temp(RUN) - COOL * (t - RUN)).toFixed(1);

/**
 * The logger display, refreshed every few seconds. Text readings are not tweened, so each one is exact.
 * @returns {import('../../src/types').Effect[]}
 */
function readings() {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let t = MIX + 2; t < RUN; t += t < MIX + 60 ? 2 : 10) out.push({ on: 'logger', set: { reading: shown(t) }, delay: (t / RUN) * REAL });
  return out;
}

const SPECIES = {
  cu2: { label: 'Cu^2+', color: '#3f8cff', r: 11 },
  so4: { label: 'SO4^2-', color: '#f2d24b', r: 13 },
  zn: { label: 'Zn', color: '#9ea7b2', r: 12 },
  zn2: { label: 'Zn^2+', color: '#cfd8e2', r: 10 },
  cu: { label: 'Cu', color: '#c0703a', r: 12 },
};

export default defineExperiment({
  id: 'enthalpy-displacement-reaction',
  title: 'Enthalpy change of a displacement reaction',
  subtitle: 'Log the temperature as zinc displaces copper, and correct for heat loss with a cooling curve.',
  level: 'adv',
  field: 'physical',
  topics: ['thermochemistry', 'redox'],
  minutes: 50,
  difficulty: 3,
  symbol: 'Zn',
  objective: 'Find the enthalpy change for the reaction of zinc with copper(II) sulfate solution from a temperature against time graph, extrapolating the cooling line back to the time of mixing.',
  theory: [
    'Zinc is more reactive than copper, so it **displaces** copper from a solution of its ions. Zinc atoms are oxidised to `Zn^2+` and `Cu^2+` ions are reduced to copper metal. The reaction is strongly exothermic.',
    'The reaction takes a minute or more to finish, and all that time the hot mixture is losing heat to the room. The highest temperature actually reached is therefore lower than it would be if the reaction were instantaneous.',
    'To correct for this, the temperature is logged before, during and after the reaction. Once the reaction is over the mixture cools at a steady rate. Extending this **cooling line** back to the moment of mixing gives the temperature the mixture would have reached with no heat loss, and so a corrected ΔT.',
    'Then `q = mcΔT` for the 25.0 g of solution, and ΔH = −q ÷ moles of `Cu^2+`. Zinc is used in excess so that all the copper ions react.',
  ],
  equations: ['Zn(s) + CuSO4(aq) -> ZnSO4(aq) + Cu(s)', 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)'],
  safety: [
    '1.00 M copper(II) sulfate is harmful if swallowed, can cause serious eye damage and is toxic to aquatic life: wear goggles and collect the residues, do not pour them down the sink.',
    'Zinc powder is flammable: keep it away from flames and do not raise a dust cloud.',
    'The mixture reaches about 70 °C. Stand the polystyrene cup in a beaker so that it cannot tip over.',
    'Wash your hands after the practical.',
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'cuso4', name: 'Copper(II) sulfate', formula: 'CuSO4', conc: '1.00 M', color: C.cuso4, form: 'solution', hazards: ['harmful', 'corrosive', 'environment'] },
    { id: 'zn', name: 'Zinc powder', formula: 'Zn', color: C.zinc, form: 'powder', hazards: ['flammable', 'environment'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: ['lid', 'stirrer'],
  scene: [
    { id: 'logger', kind: 'meter', x: 160, label: 'Data logger', props: { title: 'Temperature', probe: 'cup' }, state: { reading: T0.toFixed(1), unit: '°C' } },
    { id: 'cup', kind: 'calorimeter', x: CUP_X, scale: 1.15, label: 'Polystyrene cup', state: { temp: T0 } },
    { id: 'balance', kind: 'balance', x: BALANCE_X, label: 'Balance, weighing boat', state: { reading: '0.00', unit: 'g' } },
    { id: 'boat', kind: 'watchGlass', on: 'balance', props: { title: 'weighing boat' } },
  ],
  micro: {
    caption: 'The particle view shows the solution in the cup.',
    species: SPECIES,
    init: {},
  },
  steps: [
    {
      title: 'Pipette 25.0 mL of copper(II) sulfate solution into the cup',
      detail: 'The volume fixes the moles of `Cu^2+` and the mass that is heated, so it must be measured accurately.',
      action: { type: 'add', reagent: 'cuso4', to: 'cup', amount: '25.0 mL', mode: 'pipette' },
      effects: [
        { on: 'cup', set: { level: 0.34, color: C.cuso4, temp: T0 }, over: 1.2 },
        // colours and kinds used later in the logged run, set while nothing of them is visible
        { on: 'cup', set: { solidKind: 'powder', solidColor: C.zinc, coatColor: C.copper, turbidityColor: MURK }, over: 0.1 },
      ],
      observe: 'The cup holds 25.0 mL of clear blue solution.',
      explain: '25.0 mL of 1.00 mol dm⁻³ solution contains 0.0250 mol of `Cu^2+` ions.',
      microAdd: { cu2: 10, so4: 10 },
    },
    {
      title: 'Weigh out about 3 g of zinc powder',
      detail: 'The balance has been tared with the weighing boat on it. 0.0250 mol of `Cu^2+` needs 0.0250 × 65.4 = 1.6 g of zinc, so 3 g is a clear excess.',
      action: { type: 'add', reagent: 'zn', to: 'boat', amount: 'about 3 g' },
      effects: [
        { on: 'boat', set: { solid: 0.55, solidKind: 'powder', solidColor: C.zinc }, over: 0.7 },
        { on: 'balance', set: { reading: '3.02' }, over: 0.7 },
      ],
      observe: 'A heap of fine grey powder.',
      wrong: [{ if: 'add:zn>cup', say: 'Not yet. The zinc goes in at a known time once the logger is running, so weigh it out into the boat first.' }],
    },
    {
      title: 'Record the mass of zinc',
      detail: 'Click the balance.',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of zinc', value: 3.02, unit: 'g' }],
      observe: 'Zinc powder: 3.02 g, about twice the amount needed.',
    },
    {
      title: 'Fit the lid, with the temperature probe through it',
      detail: 'The lid cuts down heat loss from the surface. It will be lifted only for the second it takes to add the zinc.',
      action: { type: 'use', tool: 'lid', on: 'cup' },
      effects: [{ on: 'cup', set: { lid: 1 }, over: 0.2 }],
      observe: 'The cup is covered and the tip of the temperature probe sits in the solution.',
    },
    {
      title: 'Check the starting temperature',
      detail: 'Click the data logger. The reading must be steady before you start, or the baseline of the graph will slope.',
      action: { type: 'measure', item: 'logger' },
      record: [{ label: 'Initial temperature', value: T0, unit: '°C' }],
      observe: 'The solution is steady at 21.0 °C.',
    },
    {
      title: 'Predict what you will see',
      action: {
        type: 'choose',
        prompt: 'What do you expect when the zinc is stirred into the copper(II) sulfate solution?',
        options: [
          'The temperature falls and the solution turns a deeper blue',
          'Bubbles of hydrogen form and the zinc dissolves, leaving a blue solution',
          'Nothing: zinc is less reactive than copper',
          'The temperature rises, the blue colour fades and a red-brown solid forms',
        ],
        answer: 3,
        feedback: [
          'A deeper blue would mean more `Cu^2+` ions. The reaction removes them.',
          'Hydrogen would need an acid. Here zinc reacts with copper ions.',
          'Zinc is above copper in the reactivity series, so it does displace it.',
          null,
        ],
      },
      explain: 'Blue `Cu^2+(aq)` is replaced by colourless `Zn^2+(aq)`, copper metal is deposited and energy is released.',
    },
    {
      title: 'Start the data logger and add the zinc at exactly 90 s',
      detail: 'The logger records the temperature for 6.5 minutes. For the first 90 s nothing is added, which gives the baseline. The zinc is then tipped in and the mixture is stirred until the end.',
      action: {
        type: 'timing',
        prompt: 'Logging the temperature. The zinc goes in at 90 s: watch the cup, the logger and the trace.',
        seconds: RUN,
        realSeconds: REAL,
        auto: true,
        recordAs: 'Time logged',
        during: [
          ...readings(),
          // the boat is carried over, tipped at 90 s and put back; the lid is off only while it is there
          ...path('boat', (v) => ({ dx: v }), [[0, 0], [68, 0], [84, FLY_X], [95, FLY_X], [111, -3], [RUN, 0]]),
          ...path('boat', (v) => ({ dy: v }), [[0, 0], [68, 0], [84, FLY_Y], [95, FLY_Y], [111, -2], [RUN, 0]]),
          ...path('cup', (v) => ({ lid: v }), [[0, 1], [78, 1], [81, 0], [97, 0], [100, 1], [RUN, 1]]),
          { on: 'balance', set: { reading: '-1.86' }, delay: (69 / RUN) * REAL }, // tared with the boat on: minus the mass of the boat
          { on: 'balance', set: { reading: '0.00' }, delay: (111 / RUN) * REAL },
          ...path('boat', (v) => ({ solid: v }), [[0, 0.55], [86, 0.55], [92, 0], [RUN, 0]]),
          { sfx: 'pour', delay: (86 / RUN) * REAL },
          ...path('cup', (v) => ({ solid: v }), [[0, 0], [87, 0], [94, 0.5], [RUN, 0.5]]),
          ...path('cup', (v) => ({ stir: v }), [[0, 0], [MIX, 0], [102, 0.7], [RUN, 0.7]]),
          ...path('cup', (v) => ({ turbidity: v }), [[0, 0], [MIX, 0], [108, 0.72], [RUN, 0.72]]),
          ...path('cup', (v) => ({ coat: v }), [[0, 0], [94, 0], [170, 1], [RUN, 1]]),
          { on: 'cup', set: { color: 'rgba(170,200,222,0.26)' }, delay: (MIX / RUN) * REAL, ease: 'out' },
          { on: 'cup', set: { temp: T_END }, delay: (MIX / RUN) * REAL, ease: 'out' },
        ],
        trace: { title: 'Temperature against time', xLabel: 'time / s', yLabel: 'temperature / °C', fn: temp, yRange: [15, 80], color: '#1f7fd1' },
      },
      effects: [{ on: 'logger', set: { reading: shown(RUN) } }, { on: 'boat', set: { dx: 0, dy: 0 }, over: 0.1 }, { on: 'cup', set: { stir: 0 }, over: 0.6 }],
      observe: 'The trace is flat at 21.0 °C for 90 s. When the zinc goes in the mixture turns dark and the temperature shoots up, peaking at 67.7 °C about 75 s later. After that it falls slowly and steadily.',
      equation: 'Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)',
      explain: 'The rise is the reaction. The steady fall afterwards is the hot mixture losing heat to the room, which it was also doing while the reaction was still going on.',
      record: [
        { label: 'Time of mixing', value: MIX, unit: 's' },
        { label: 'Highest temperature reached', value: T_PEAK, unit: '°C' },
        { label: 'Temperature at 210 s', value: T_AT_A, unit: '°C' },
        { label: 'Temperature at 390 s', value: T_END, unit: '°C' },
      ],
      micro: {
        caption: 'Each `Cu^2+` ion that reaches the zinc takes two electrons from a zinc atom: copper is deposited and `Zn^2+` goes into solution. Some zinc is left over.',
        species: SPECIES,
        speed: 2.5,
        init: { cu2: 10, so4: 10 },
        lattice: [{ species: 'zn', rows: 2, cols: 7 }],
        rules: [{ a: 'cu2', b: 'zn', out: ['cu', 'zn2'] }],
        sink: ['cu'],
      },
    },
    {
      title: 'Stop stirring and let the solid settle',
      action: { type: 'wait', label: 'Wait 2 minutes' },
      effects: [
        { on: 'cup', set: { turbidity: 0.04, color: C.water }, over: 2.4 },
        { on: 'cup', set: { temp: Number(shown(RUN + LATER)) }, over: 2.6 },
        { on: 'logger', set: { reading: shown(RUN + LATER / 3) }, delay: 0.8 },
        { on: 'logger', set: { reading: shown(RUN + (2 * LATER) / 3) }, delay: 1.6 },
        { on: 'logger', set: { reading: shown(RUN + LATER) }, delay: 2.4 },
      ],
      observe: 'The liquid clears. It is now colourless, and a red-brown sludge of copper covers the unreacted grey zinc at the bottom of the cup.',
      explain: 'No blue colour is left, so all the `Cu^2+` ions have reacted: zinc was in excess. The colourless solution is zinc sulfate.',
      settle: 2.8,
    },
    {
      title: 'Decide how to find ΔT',
      action: {
        type: 'choose',
        prompt: 'The highest reading was 67.7 °C. Why is the cooling line extrapolated back to 90 s instead of simply using that reading?',
        options: [
          'The probe reads too high while the mixture is being stirred',
          'The mixture was already losing heat while the reaction was still going on',
          'The reaction carries on for several minutes after the peak',
          'The first 90 s of readings have to be ignored',
        ],
        answer: 1,
        feedback: [
          'Stirring makes the reading more reliable, not less.',
          null,
          'After the peak the temperature only falls: the reaction is over and the cup is just cooling.',
          'The first 90 s give the starting temperature, which is needed.',
        ],
      },
      explain: 'By the time the peak is reached some heat has already escaped. The extrapolated line shows the temperature the mixture would have reached if all the heat had been released at the instant of mixing.',
      graph: {
        title: 'Temperature against time',
        xLabel: 'time / s',
        yLabel: 'temperature / °C',
        xRange: [0, RUN],
        yRange: [15, 95],
        series: [
          { name: 'Logged', color: '#1f7fd1', mode: 'line', points: Array.from({ length: RUN / 3 + 1 }, (_, i) => /** @type {[number, number]} */ ([i * 3, temp(i * 3)])) },
          { name: 'Cooling line', color: '#d81b78', mode: 'points', fit: true, points: [[T_A, T_AT_A], [RUN, T_END]] },
          { name: 'Mixing', color: '#7d8a96', mode: 'both', points: [[MIX, T0], [MIX, TX]] },
        ],
      },
    },
    {
      title: 'Extrapolate the cooling line',
      detail: 'The **Graph** tab now shows the cooling line (dashed) through the readings at 210 s and 390 s, extended back to the time of mixing.',
      hints: ['Find the gradient of the cooling line from the two readings.', 'The time of mixing is 120 s before the 210 s reading, so add 120 s worth of cooling to that reading.'],
      action: {
        type: 'input',
        prompt: 'Use the temperatures at 210 s and 390 s to extend the cooling line back to 90 s. What temperature does it give at the time of mixing, in °C?',
        answer: (d) => d['Temperature at 210 s'] + ((d['Temperature at 210 s'] - d['Temperature at 390 s']) / (RUN - T_A)) * (T_A - d['Time of mixing']),
        tolerance: 0.008,
        unit: '°C',
        solution: 'Cooling rate = (67.1 − 63.5) ÷ (390 − 210) = 0.020 °C per second. Going back 120 s from the 210 s reading to 90 s: 67.1 + 0.020 × 120 = 69.5 °C.',
      },
      record: [{ label: 'Extrapolated temperature', value: TX, unit: '°C' }],
    },
    {
      title: 'Calculate the heat released',
      hints: ['ΔT is the extrapolated temperature minus the starting temperature.', 'Only the 25.0 g of solution is counted in m.'],
      action: {
        type: 'input',
        prompt: 'Use the corrected ΔT, m = 25.0 g of solution and c = 4.18 J g⁻¹ K⁻¹. How much heat was released, in kJ?',
        answer: (d) => (25 * C_WATER * (d['Extrapolated temperature'] - d['Initial temperature'])) / 1000,
        tolerance: 0.02,
        unit: 'kJ',
        solution: 'ΔT = 69.5 − 21.0 = 48.5 °C. q = mcΔT = 25.0 × 4.18 × 48.5 = 5068 J = 5.07 kJ.',
      },
    },
    {
      title: 'Calculate the moles that reacted',
      hints: ['Zinc was in excess, so the amount of reaction is set by the other reactant.'],
      action: {
        type: 'input',
        prompt: 'Zinc was in excess. How many moles of `Cu^2+` reacted, from 25.0 mL of 1.00 mol dm⁻³ copper(II) sulfate?',
        answer: N_CU,
        tolerance: 0.02,
        unit: 'mol',
        solution: 'n(`Cu^2+`) = 1.00 × 25.0 ÷ 1000 = 0.0250 mol. The 3.02 g of zinc is 3.02 ÷ 65.4 = 0.046 mol, so zinc is in excess and copper(II) sulfate is the limiting reagent.',
      },
    },
    {
      title: 'Calculate the enthalpy change of reaction',
      hints: ['Divide the heat in kJ by the moles of `Cu^2+`.', 'The temperature rose, so ΔH is negative.'],
      action: {
        type: 'input',
        prompt: 'What is ΔH for `Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)`, in kJ mol⁻¹? Include the sign.',
        answer: (d) => (-(25 * C_WATER * (d['Extrapolated temperature'] - d['Initial temperature'])) / 1000) / N_CU,
        tolerance: 0.02,
        unit: 'kJ mol^-1',
        solution: 'ΔH = −q ÷ n = −5.07 kJ ÷ 0.0250 mol = −203 kJ mol⁻¹. Using the uncorrected peak (ΔT = 46.7 °C) would have given only −195 kJ mol⁻¹.',
      },
    },
    {
      title: 'Evaluate the result',
      action: {
        type: 'choose',
        prompt: 'The accepted value is about −217 kJ mol⁻¹. The extrapolation has already allowed for heat lost to the room. What is the main error that remains?',
        options: [
          'Heat taken in by the cup, probe and metal powders was ignored, and the solution was treated as pure water',
          'Too much zinc was used',
          'The reaction was too fast to measure',
          'The logger was started too early',
        ],
        answer: 0,
        feedback: [
          null,
          'An excess of zinc does not change the amount of reaction: the copper(II) sulfate is limiting.',
          'A fast reaction is an advantage: less heat escapes before it is over.',
          'The baseline before mixing is needed for the starting temperature.',
        ],
      },
      explain: 'q counted only 25.0 g of solution with c = 4.18 J g⁻¹ K⁻¹. In fact the cup, probe, zinc and copper were heated as well, and 1 M zinc sulfate solution does not have exactly the density and heat capacity of water. Both make q, and so the size of ΔH, too small.',
    },
  ],
  wrong: [
    { if: 'add:water>cup', say: 'Extra water would change the mass that is heated and the concentration. Use only the measured copper(II) sulfate solution.' },
    { if: 'add:cuso4>boat', say: 'The boat is for weighing the zinc powder. The solution goes into the polystyrene cup.' },
    { if: 'drag:boat>cup', say: 'Do not add the zinc by hand: it is tipped in during the logged run, at exactly 90 s.' },
    { if: 'use:stirrer>cup', say: 'The mixture is stirred during the logged run, from the moment the zinc goes in. It does not need stirring now.' },
  ],
  summary: [
    'Zinc displaces copper: `Zn(s) + Cu^2+(aq) -> Zn^2+(aq) + Cu(s)`. The blue colour fades and red-brown copper forms.',
    'Log temperature before, during and after the reaction, then extrapolate the cooling line back to the time of mixing to find the corrected ΔT.',
    '`q = mcΔT` = 25.0 × 4.18 × 48.5 = 5.07 kJ; ΔH = −q ÷ 0.0250 mol = −203 kJ mol⁻¹.',
    'Use the metal in excess so that the moles of `Cu^2+` decide the amount of reaction.',
    'The result is still less exothermic than −217 kJ mol⁻¹ because the heat capacities of the cup, probe and metals are ignored.',
  ],
  cover: 7,
});
