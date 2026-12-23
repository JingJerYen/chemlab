// @ts-check
import { defineExperiment, C } from '../../src/define.js';

const CYCLO = 'rgba(206,228,240,0.24)';
const FROZEN = '#eef4f8';

const LOG_S = 480; // logging time per cooling curve, s
const REAL_S = 9; // time a run takes on screen, s
const TAU = 160; // time constant for cooling towards the ice bath, s
const TF_PURE = 6.5; // °C
const TF_SOLN = 4.0; // °C, by extrapolation
const KF = 20.0; // K kg mol^-1

// Pure cyclohexane: cools from 21 °C, then holds at the freezing point while solid and liquid coexist.
const T_FREEZE1 = TAU * Math.log(21 / TF_PURE);
const pure = (t) => Math.max(TF_PURE, 21 * Math.exp(-t / TAU));

// Solution: supercools to 3.4 °C, jumps back as crystals appear, then drifts down as the liquid gets more concentrated.
const T_STAR = TAU * Math.log(20 / TF_SOLN); // where the freezing line, extended back, meets the cooling curve
const T_SUPER = TAU * Math.log(20 / 3.4);
const freezingLine = (t) => TF_SOLN - 0.0012 * (t - T_STAR);
const solution = (t) => {
  if (t < T_SUPER) return 20 * Math.exp(-t / TAU);
  const rise = 14;
  if (t < T_SUPER + rise) {
    const u = (t - T_SUPER) / rise;
    return 3.4 + (freezingLine(T_SUPER + rise) - 3.4) * u * u * (3 - 2 * u);
  }
  return freezingLine(t);
};

/**
 * `during` effects that make the thermometer in the tube follow a cooling curve through a logged run
 * (piecewise linear: each piece aims past its end point so that it is on the curve when the next one starts).
 * @param {(t: number) => number} f
 * @returns {import('../../src/types').Effect[]}
 */
function follow(f, n = 32) {
  /** @type {import('../../src/types').Effect[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const v0 = f((i / n) * LOG_S);
    const v1 = f(((i + 1) / n) * LOG_S);
    out.push({ on: 'tube', set: { temp: v0 + (v1 - v0) * (n - i) }, delay: (i / n) * REAL_S, ease: 'linear' });
  }
  return out;
}

const SPECIES = {
  c: { label: 'C6H12', color: '#9fc4dc', r: 11 },
  x: { label: 'X', color: '#f2994a', r: 11 },
};

const massSolvent = (d) => d['Mass of tube + cyclohexane'] - d['Mass of empty tube'];
const deltaT = (d) => d['Freezing point of cyclohexane'] - d['Freezing point of solution'];

export default defineExperiment({
  id: 'freezing-point-depression',
  title: 'Molar mass by freezing-point depression',
  subtitle: 'Record cooling curves of cyclohexane with and without an unknown solute.',
  level: 'uni',
  field: 'physical',
  topics: ['equilibrium', 'thermochemistry'],
  minutes: 100,
  difficulty: 3,
  symbol: 'Tf',
  objective: 'Measure the freezing point of pure cyclohexane and of a solution of a weighed amount of an unknown solute from their cooling curves, and use the depression to find the molar mass of the solute.',
  theory: [
    'A dissolved solute lowers the chemical potential of the liquid solvent but not that of the pure solid, so the two only come into equilibrium at a lower temperature. For a dilute solution the **freezing-point depression** is ΔT = K_f × m, where m is the **molality** (moles of solute per kilogram of solvent). It is a colligative property: it counts solute particles and does not depend on what they are.',
    'The cryoscopic constant depends only on the solvent: K_f = RT_f²M ÷ Δ_fusH. Cyclohexane freezes at 6.5 °C and has an unusually small enthalpy of fusion, which gives it K_f = 20.0 K kg mol⁻¹, more than ten times that of water. A quarter of a gram of solute gives a depression you can read on an ordinary thermometer.',
    'A **cooling curve** shows the freezing point as a halt: while solid and liquid coexist, the heat lost to the bath is supplied by the enthalpy of fusion and the temperature stays constant. A solution usually supercools first and then, as pure solvent freezes out, the remaining liquid becomes more concentrated, so the halt slopes gently downwards. Its freezing point is found by extending the sloping line back to meet the cooling curve of the liquid.',
  ],
  equations: ['C6H12(l) <=> C6H12(s)'],
  safety: [
    'Cyclohexane is highly flammable and its vapour causes drowsiness: no flames or hot plates nearby, keep the tube stoppered when you can and work in a fume cupboard.',
    'Cyclohexane is very toxic to aquatic life. Pour all residues into the non-halogenated solvent waste, never down the sink.',
    'Treat the unknown solid as harmful: wear gloves and do not raise dust.',
    'Stir gently with the wire stirrer. A thermometer used as a stirring rod breaks easily.',
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'cyclohexane', name: 'Cyclohexane', formula: 'C6H12', color: CYCLO, form: 'liquid', hazards: ['flammable', 'irritant', 'health', 'environment'] },
    { id: 'water', name: 'Deionised water', formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  tools: [{ id: 'probe', name: 'Thermometer and stirrer', icon: 'thermometer' }, 'stirrer'],
  scene: [
    { id: 'balance', kind: 'balance', x: 170, label: 'Balance', state: { reading: '31.42', unit: 'g' } },
    { id: 'holder', kind: 'beaker', on: 'balance', scale: 0.78 },
    // Captioned from state once it is in a bath: on the balance the caption would cover the pan.
    { id: 'tube', kind: 'boilingTube', in: 'holder' },
    { id: 'thermo', kind: 'thermometer', in: 'tube', state: { visible: 0 } },
    { id: 'vial', kind: 'vial', x: 318, label: 'Unknown X, 0.250 g', state: { solid: 0.5, solidKind: 'powder', solidColor: C.white } },
    { id: 'ice', kind: 'iceBath', x: 480, label: 'Ice-water bath' },
    { id: 'warm', kind: 'beaker', x: 690, scale: 0.9, label: 'Warm water, 30 °C', state: { level: 0.6, color: C.water, temp: 30 } },
  ],
  micro: {
    caption: 'Liquid cyclohexane: the molecules touch but move past one another freely.',
    medium: 'none',
    species: SPECIES,
    init: { c: 26 },
  },
  steps: [
    {
      title: 'Record the mass of the clean, dry boiling tube',
      detail: 'The tube stands in a beaker that has already been tared. Click the balance to read it.',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of empty tube', value: 31.42, unit: 'g' }],
      observe: 'Empty tube: 31.42 g.',
    },
    {
      title: 'Pipette 20.0 mL of cyclohexane into the tube',
      detail: 'The tube must be completely dry: water does not dissolve in cyclohexane and would freeze separately. The mass of solvent comes from the balance, not from the pipette, because molality is defined per kilogram.',
      action: { type: 'add', reagent: 'cyclohexane', to: 'tube', amount: '20.0 mL', mode: 'pipette' },
      effects: [
        { on: 'tube', set: { level: 0.46, color: CYCLO }, over: 1.2 },
        { on: 'balance', set: { reading: '47.02' }, over: 0.01, delay: 1.2 },
      ],
      observe: 'A colourless, mobile liquid with a faint petrol-like smell. The balance reading rises.',
    },
    {
      title: 'Record the mass of tube and cyclohexane',
      action: { type: 'measure', item: 'balance' },
      record: [{ label: 'Mass of tube + cyclohexane', value: 47.02, unit: 'g' }],
      observe: 'Tube and cyclohexane: 47.02 g, so the tube holds 15.60 g of solvent.',
    },
    {
      title: 'Fit the thermometer and wire stirrer',
      detail: 'The bulb should sit in the middle of the liquid, clear of the glass. The stirrer is a wire loop that moves up and down around the thermometer.',
      action: { type: 'use', tool: 'probe', on: 'tube' },
      effects: [{ on: 'thermo', set: { visible: 1 }, over: 0.5, delay: 0.6 }],
      observe: 'The thermometer reads room temperature, 21.0 °C.',
    },
    {
      title: 'Stand the tube in the ice-water bath',
      detail: 'In careful work the tube sits inside a wider, empty tube. This air jacket slows the cooling and keeps the temperature even throughout the liquid.',
      action: { type: 'place', item: 'tube', at: 'ice', how: 'in' },
      effects: [{ on: 'balance', set: { reading: '0.00' }, over: 0.01 }, { on: 'tube', set: { label: 'Boiling tube' }, over: 0.01 }, { on: 'tube', set: { stir: 0.5 }, over: 0.5 }],
      observe: 'The cyclohexane is below the water line and starts to cool.',
      settle: 0.5,
      wrong: [{ if: 'drag:tube>warm', say: 'The warm water is for melting the solvent between the two runs. Cool the tube first.' }],
    },
    {
      title: 'Log the cooling curve of pure cyclohexane',
      detail: 'Press **Start** and keep stirring. The logger records the temperature every second for 8 minutes.',
      action: {
        type: 'timing', auto: true,
        prompt: 'Logging the temperature of pure cyclohexane for 480 s. Keep stirring.',
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: 'Logging time, pure solvent',
        during: [
          ...follow(pure),
          { on: 'tube', set: { solid: 0.9, solidKind: 'crystals', solidColor: FROZEN, ppt: 1, pptColor: FROZEN, turbidity: 0.6, turbidityColor: FROZEN }, delay: (T_FREEZE1 / LOG_S) * REAL_S, ease: 'linear' },
          { on: 'tube', set: { frost: 0.5 }, ease: 'out' },
        ],
        trace: { title: 'Cooling curves', xLabel: 'time / s', yLabel: 'temperature / °C', name: 'Pure cyclohexane', color: '#5ab0ff', fn: pure, yRange: [0, 22] },
      },
      effects: [{ on: 'tube', set: { stir: 0 }, over: 0.5 }],
      observe: 'The temperature falls smoothly to 6.5 °C and then stays there. White, waxy crystals grow from the wall of the tube.',
      equation: 'C6H12(l) <=> C6H12(s)',
      record: [{ label: 'Freezing point of cyclohexane', value: TF_PURE, unit: '°C' }],
      micro: {
        caption: 'At 6.5 °C molecules join the crystal exactly as fast as others leave it: solid and liquid are in equilibrium.',
        medium: 'none',
        speed: 0.6,
        species: SPECIES,
        init: { c: 9 },
        lattice: [{ species: 'c', rows: 3, cols: 7 }],
      },
    },
    {
      title: 'Explain the halt in the cooling curve',
      detail: 'Look at the **Graph** tab. The ice bath is at 0 °C the whole time, so the tube never stops losing heat.',
      action: {
        type: 'choose',
        prompt: 'Why does the temperature stay at 6.5 °C although the tube is still losing heat to the bath?',
        options: [
          'The thermometer cannot read below the freezing point',
          'Freezing releases the enthalpy of fusion, which replaces the heat lost',
          'The solid insulates the liquid from the bath',
          'Stirring warms the liquid as fast as the bath cools it',
        ],
        answer: 1,
        feedback: ['The thermometer works well below 6.5 °C, as the second run will show.', null, 'A layer of solid slows the heat flow a little, but it cannot stop it or hold the temperature exactly constant.', 'The work done by gentle stirring is far too small to balance an ice bath.'],
      },
      explain: 'While both phases are present, every joule removed freezes a little more liquid instead of cooling it. The temperature cannot fall until all the liquid has gone, which is why a halt marks the freezing point so clearly.',
    },
    {
      title: 'Move the tube to the warm water to melt the solid',
      detail: 'The solute will only dissolve in liquid cyclohexane, so the frozen solvent has to melt completely first.',
      action: { type: 'place', item: 'tube', at: 'warm', how: 'in' },
      effects: [
        { on: 'tube', set: { solid: 0, ppt: 0, turbidity: 0, frost: 0 }, over: 2.4, delay: 0.3 },
        { on: 'tube', set: { temp: 20 }, over: 2.8, delay: 0.3 },
      ],
      observe: 'The crystals shrink and vanish, and the temperature climbs back towards 20 °C.',
      micro: {
        caption: 'All liquid again. Next the solute goes in.',
        medium: 'none',
        species: SPECIES,
        init: { c: 26 },
      },
    },
    {
      title: 'Tip all of the weighed unknown X into the tube',
      detail: 'The vial holds 0.250 g of X, weighed by difference on an analytical balance. Tap the vial so that every crystal goes into the liquid and none sticks to the wall above it.',
      hints: ['The depression depends on the amount of solute per kilogram of solvent, so every milligram of the weighed sample has to end up in the liquid.'],
      action: { type: 'pour', from: 'vial', to: 'tube' },
      effects: [
        { on: 'vial', set: { solid: 0 }, over: 0.5 },
        { on: 'tube', set: { solid: 0.22, solidKind: 'powder', solidColor: C.white }, over: 0.6 },
      ],
      observe: 'White flaky crystals sink through the cyclohexane.',
      record: [{ label: 'Mass of solute X', value: 0.25, unit: 'g' }],
      microAdd: { x: 5 },
    },
    {
      title: 'Stir until the solute has dissolved completely',
      action: { type: 'use', tool: 'stirrer', on: 'tube' },
      effects: [{ on: 'tube', set: { solid: 0 }, over: 1.6 }],
      observe: 'The crystals dissolve to give a clear, colourless solution.',
      explain: 'X is a non-polar molecular solid, so it dissolves readily in a non-polar solvent. It does not ionise or associate, so each formula unit counts as one particle.',
    },
    {
      title: 'Return the tube to the ice-water bath',
      action: { type: 'place', item: 'tube', at: 'ice', how: 'in' },
      effects: [{ on: 'tube', set: { stir: 0.5 }, over: 0.5 }],
      observe: 'The solution starts to cool from 20 °C.',
      settle: 0.5,
    },
    {
      title: 'Log the cooling curve of the solution',
      detail: 'Press **Start** and stir steadily. Watch what the temperature does just before the first crystals appear.',
      action: {
        type: 'timing', auto: true,
        prompt: 'Logging the temperature of the solution for 480 s. Keep stirring.',
        seconds: LOG_S, realSeconds: REAL_S,
        recordAs: 'Logging time, solution',
        during: [
          ...follow(solution),
          { on: 'tube', set: { solid: 0.65, solidKind: 'crystals', solidColor: FROZEN, ppt: 0.7, pptColor: FROZEN, turbidity: 0.5, turbidityColor: FROZEN }, delay: (T_SUPER / LOG_S) * REAL_S, ease: 'linear' },
          { on: 'tube', set: { frost: 0.5 }, ease: 'out' },
        ],
        trace: { title: 'Cooling curves', xLabel: 'time / s', yLabel: 'temperature / °C', name: 'Solution of X', color: '#f2994a', fn: solution, append: true, yRange: [0, 22] },
      },
      effects: [{ on: 'tube', set: { stir: 0 }, over: 0.5 }],
      observe: 'The solution cools past 4 °C with no solid, dips to 3.4 °C, then jumps back to just under 4.0 °C as crystals appear. After that the temperature drifts slowly downwards.',
      explain: 'The dip is **supercooling**: the liquid needs a seed before it can crystallise. Once crystals form, the enthalpy of fusion warms the mixture back up to the equilibrium temperature.',
      micro: {
        caption: 'Only cyclohexane joins the crystal. The solute stays in the liquid, which becomes more concentrated as freezing goes on.',
        medium: 'none',
        speed: 0.6,
        species: SPECIES,
        init: { c: 12, x: 5 },
        lattice: [{ species: 'c', rows: 2, cols: 7 }],
      },
    },
    {
      title: 'Read the freezing point of the solution from the curve',
      detail: 'The Graph tab shows both cooling curves. After the dip the solution does not give a flat halt but a line that slopes gently down.',
      action: {
        type: 'choose',
        prompt: 'Which temperature should you take as the freezing point of the solution you made up?',
        options: [
          'The lowest point of the supercooling dip, 3.4 °C',
          'The temperature at the end of the run, about 3.7 °C',
          'The mean of the dip and the end of the run',
          'The sloping line extended back to meet the liquid cooling curve, 4.0 °C',
        ],
        answer: 3,
        feedback: ['A supercooled liquid is not at equilibrium with the solid, so the dip is below the true freezing point.', 'By the end of the run a lot of solvent has frozen out and the remaining solution is more concentrated than the one you weighed out.', 'Neither of those two temperatures belongs to the solution at its original concentration.', null],
      },
      explain: 'Extending the line back to the cooling curve gives the temperature at which the first crystal would have formed without supercooling, when the solution still had the molality you prepared.',
      record: [{ label: 'Freezing point of solution', value: TF_SOLN, unit: '°C' }],
    },
    {
      title: 'Calculate the freezing-point depression',
      action: {
        type: 'input',
        prompt: 'Pure cyclohexane froze at 6.5 °C and the solution at 4.0 °C. What is ΔT?',
        answer: deltaT,
        tolerance: 0.02,
        unit: 'K',
        solution: 'ΔT = 6.5 − 4.0 = 2.5 K. A temperature difference has the same size in kelvin and in degrees Celsius.',
      },
    },
    {
      title: 'Calculate the molality of the solution',
      action: {
        type: 'input',
        prompt: 'Use ΔT = K_f × m with K_f = 20.0 K kg mol⁻¹. What is the molality of X?',
        answer: (d) => deltaT(d) / KF,
        tolerance: 0.02,
        unit: 'mol kg^-1',
        solution: 'm = ΔT ÷ K_f = 2.5 ÷ 20.0 = 0.125 mol kg⁻¹.',
      },
    },
    {
      title: 'Calculate the molar mass of X',
      detail: 'Find the mass of cyclohexane from your two balance readings, then the moles of X in that mass of solvent.',
      action: {
        type: 'input',
        prompt: '0.250 g of X was dissolved in the cyclohexane you weighed (47.02 g − 31.42 g). What is the molar mass of X?',
        answer: (d) => d['Mass of solute X'] / ((deltaT(d) / KF) * (massSolvent(d) / 1000)),
        tolerance: 0.02,
        unit: 'g mol^-1',
        solution: 'Mass of solvent = 47.02 − 31.42 = 15.60 g = 0.01560 kg. Moles of X = 0.125 mol kg⁻¹ × 0.01560 kg = 1.95 × 10⁻³ mol. M = 0.250 g ÷ 1.95 × 10⁻³ mol = 128 g mol⁻¹.',
      },
    },
    {
      title: 'Identify the unknown and judge the result',
      action: {
        type: 'choose',
        prompt: 'X is one of these non-polar solids. Each temperature was read to ±0.1 °C, which makes ΔT (and so M) uncertain by about 6 %. Which is X?',
        options: ['Naphthalene, `C10H8` (128 g mol⁻¹)', 'Biphenyl, `C12H10` (154 g mol⁻¹)', 'Anthracene, `C14H10` (178 g mol⁻¹)', 'Pyrene, `C16H10` (202 g mol⁻¹)'],
        answer: 0,
        feedback: [null, 'Biphenyl would have given a depression of only 2.1 K, well outside the uncertainty.', 'Anthracene would have given a depression of 1.8 K.', 'Pyrene would have given a depression of only 1.6 K.'],
      },
      explain: 'A molar mass of 128 ± 8 g mol⁻¹ fits naphthalene and rules out the others. The temperature difference dominates the uncertainty, which is why precise cryoscopy uses a thermometer that reads to 0.01 K.',
    },
  ],
  wrong: [
    { if: 'add:water>*', say: 'Keep water out of the tube. It does not mix with cyclohexane and would freeze as a separate phase at 0 °C.' },
    { if: 'add:cyclohexane>ice', say: 'The cyclohexane goes into the weighed boiling tube, not into the bath.' },
    { if: 'drag:vial>*', say: 'The solute goes into the boiling tube, once, after the pure solvent has been measured and the solid has melted again.' },
    { if: 'use:probe>*', say: 'The thermometer and stirrer belong in the boiling tube, and they are fitted only after the tube and solvent have been weighed.' },
  ],
  summary: [
    'ΔT = K_f × m: the depression of the freezing point depends on the molality of solute particles, not on their identity.',
    'A cooling curve halts at the freezing point because the enthalpy of fusion replaces the heat lost to the bath.',
    'Solutions supercool and then give a sloping halt. Extend the sloping line back to the cooling curve to find the freezing point.',
    'M = mass of solute ÷ (molality × mass of solvent in kg). Here 0.250 g in 15.60 g of cyclohexane gave 128 g mol⁻¹: naphthalene.',
    'Cyclohexane has a large K_f (20.0 K kg mol⁻¹), so small amounts of solute give easily measured depressions.',
  ],
  cover: 6,
});
