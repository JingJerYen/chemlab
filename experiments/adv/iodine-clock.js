// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

// Every mixture is 50 mL: 25 mL KI + 5 mL thiosulfate (+ starch) + peroxodisulfate and water making 20 mL.
const RUNS = [
  { n: 1, flask: 'f1', s2o8: 20, water: 0, seconds: 45, real: 5, conc: 0.04 },
  { n: 2, flask: 'f2', s2o8: 10, water: 10, seconds: 88, real: 7, conc: 0.02 },
  { n: 3, flask: 'f3', s2o8: 5, water: 15, seconds: 181, real: 9, conc: 0.01 },
];
const BASE = 0.29; // flask level with iodide, thiosulfate and starch in it

/** @type {import('../../src/types').MicroDef} */
const MICRO = {
  caption: tr(
    'Peroxodisulfate slowly turns `I^-` into `I2`. Thiosulfate turns each `I2` straight back, until none is left.',
    '過二硫酸根慢慢把 `I^-` 氧化成 `I2`。硫代硫酸根立刻把每個 `I2` 還原回去，直到硫代硫酸根用完為止。',
  ),
  species: {
    i: { label: 'I^-', color: '#c9a6ff', r: 10 },
    t: { label: 'S2O3^2-', color: '#6fb8ff', r: 13 },
    p: { label: 'S2O8^2-', color: '#ffb35a', r: 15 },
    i2: { label: 'I2', color: '#27306e', r: 13 },
    s: { label: 'SO4^2-', color: '#f2d24b', r: 11 },
  },
  init: {},
  rules: [
    { a: 'p', b: 'i', also: 'i', out: ['i2', 's', 's'], p: 0.12 },
    { a: 'i2', b: 't', also: 't', out: ['i', 'i'] },
  ],
};

/** Measure the peroxodisulfate, tip it in, time the colour change. */
function run({ n, flask, s2o8, water, seconds, real, conc }) {
  /** @type {import('../../src/types').Step[]} */
  const steps = [];
  if (water) {
    steps.push({
      title: tr(`Run ${n}: add ${water} mL of deionised water to flask ${n}`, `第 ${n} 次：在錐形瓶 ${n} 中加入 ${water} mL 去離子水`),
      detail: tr(
        `Flask ${n} already holds the same 25.0 mL of potassium iodide, 5.0 mL of sodium thiosulfate and starch as run 1. The water replaces the peroxodisulfate you are leaving out, so the total volume stays at 50 mL.`,
        `錐形瓶 ${n} 中已裝有與第 1 次相同的 25.0 mL 碘化鉀、5.0 mL 硫代硫酸鈉和澱粉。少加的過二硫酸鉀溶液用水補足，使總體積維持在 50 mL。`,
      ),
      hints: [tr('Only the peroxodisulfate concentration may change. What keeps every other concentration the same?', '只有過二硫酸根的濃度可以改變。要怎麼做，其他物質的濃度才會保持不變？')],
      action: { type: 'add', reagent: 'water', to: flask, amount: `${water} mL` },
      effects: [{ on: flask, set: { level: BASE + water * 0.0095 }, over: 0.9 }],
      micro: { ...MICRO, init: { i: 16, t: 2 } },
      observe: tr('The mixture stays colourless.', '混合液仍然無色。'),
      wrong: [{ if: 'add:water>cyl', say: tr('Put the water in the flask. The cylinder must hold only peroxodisulfate, so that the reaction starts at one clear moment.', '水要加在錐形瓶裡。量筒只能裝過二硫酸鉀溶液，這樣反應才有一個明確的起始時刻。') }],
    });
  }
  steps.push(
    {
      title: tr(
        `${water ? '' : `Run ${n}: `}${water ? 'M' : 'm'}easure ${s2o8} mL of potassium peroxodisulfate into the cylinder`,
        `${water ? '' : `第 ${n} 次：`}用量筒量取 ${s2o8} mL 過二硫酸鉀溶液`,
      ),
      detail: tr(
        'Keep the oxidising agent apart from the iodide until you are ready to time. Read the bottom of the meniscus at eye level.',
        '準備好計時之前，不要讓氧化劑和碘化鉀接觸。視線與液面等高，讀取彎月面的最低點。',
      ),
      action: { type: 'add', reagent: 'k2s2o8', to: 'cyl', amount: `${s2o8} mL` },
      effects: [{ on: 'cyl', set: { level: s2o8 * 0.04, color: C.water }, over: 0.9 }],
      observe: tr(`${s2o8} mL of colourless peroxodisulfate solution is ready in the cylinder.`, `量筒中已備好 ${s2o8} mL 無色的過二硫酸鉀溶液。`),
    },
    {
      title: tr(`Tip the peroxodisulfate into flask ${n} and swirl once`, `將過二硫酸鉀溶液倒入錐形瓶 ${n}，搖晃一下`),
      detail: tr('Add it all in one go. The reaction starts the instant the solutions meet, so the stopwatch starts now.', '一次全部倒入。兩種溶液一接觸，反應就開始，所以碼錶從這一刻起計時。'),
      action: { type: 'pour', from: 'cyl', to: flask },
      effects: [
        { on: 'cyl', set: { level: 0 }, over: 0.6 },
        { on: flask, set: { level: 0.48, stir: 0.8 }, over: 0.4 },
        { on: flask, set: { stir: 0 }, over: 0.8, delay: 0.5 },
        { sfx: 'pour' },
      ],
      settle: 0.6,
      observe: tr('The mixture is colourless. Nothing seems to happen.', '混合液無色，看起來沒有任何變化。'),
      microAdd: { p: s2o8 * 0.4 },
      wrong: RUNS.filter((r) => r.n !== n).map((r) => ({ if: `drag:cyl>${r.flask}`, say: tr(`This portion is for run ${n}: pour it into flask ${n}.`, `這一份是第 ${n} 次要用的：請倒入錐形瓶 ${n}。`) })),
    },
    {
      title: tr(`Time run ${n}: stop the clock when the blue-black colour appears`, `第 ${n} 次計時：出現藍黑色時按停碼錶`),
      detail: tr('Watch the flask against the white tile, not the stopwatch. The change is sudden and complete within a second.', '眼睛要盯著白瓷磚上的錐形瓶，不要看碼錶。顏色變化很突然，一秒內就完成。'),
      hints: [tr('There is no gradual darkening to warn you. Keep your eyes on the solution.', '顏色不會慢慢變深來提醒你，所以視線不要離開溶液。')],
      action: {
        type: 'timing',
        prompt: tr('Stop the clock the instant the mixture turns blue-black.', '混合液一變成藍黑色，就立刻按停碼錶。'),
        seconds,
        realSeconds: real,
        recordAs: tr(`Time, run ${n}`, `第 ${n} 次的時間`),
        during: [{ on: flask, set: { color: C.starchIodine }, delay: real - 0.3 }],
      },
      effects: [{ on: flask, set: { color: C.starchIodine }, over: 0.2 }],
      observe: tr(`The mixture stays colourless for about ${seconds} s, then turns dark blue-black all at once.`, `混合液維持無色約 ${seconds} s，然後瞬間變成深藍黑色。`),
      equation: n === 1 ? ['S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)', 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)'] : undefined,
      explain: n === 1
        ? tr(
            'Iodine is being made all the time, but thiosulfate turns it straight back into iodide. The moment the thiosulfate runs out, free iodine meets the starch and the colour appears.',
            '碘一直在生成，但硫代硫酸根立刻把它還原成碘離子。硫代硫酸根一用完，游離的碘遇到澱粉，顏色就出現了。',
          )
        : n === 2
          ? tr('Half the peroxodisulfate concentration, and the same amount of iodine takes about twice as long to form.', '過二硫酸根的濃度減半，生成等量的碘所需的時間約為兩倍。')
          : tr('A quarter of the starting concentration takes about four times as long.', '濃度降為最初的四分之一，所需的時間約為四倍。'),
      record: [{ label: tr(`[S2O8^2-], run ${n}`, `第 ${n} 次的 [S2O8^2-]`), value: conc, unit: 'mol dm^-3' }],
    },
  );
  return steps;
}

export default defineExperiment({
  id: 'iodine-clock',
  title: tr('Iodine clock: order of reaction', '碘鐘反應：反應級數'),
  subtitle: tr(
    'Time the sudden blue-black of peroxodisulfate and iodide at three concentrations and find the order.',
    '在三種濃度下，測量過二硫酸根與碘離子的混合液突然變成藍黑色所需的時間，求出反應級數。',
  ),
  level: 'adv',
  field: 'physical',
  topics: ['kinetics', 'redox'],
  minutes: 50,
  difficulty: 2,
  symbol: 'Ic',
  objective: tr(
    'Use the iodine clock method to measure the initial rate of the reaction between peroxodisulfate and iodide ions at three peroxodisulfate concentrations, and deduce the order of reaction with respect to peroxodisulfate.',
    '利用碘鐘法，在三種過二硫酸根濃度下測量過二硫酸根與碘離子反應的初速率，並推導出反應對過二硫酸根的級數。',
  ),
  theory: [
    tr(
      'Peroxodisulfate ions oxidise iodide ions to iodine quite slowly: `S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)`. On its own the mixture would turn brown gradually, with no sharp moment to time.',
      '過二硫酸根離子把碘離子氧化成碘的反應相當慢：`S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)`。如果只有這個反應，混合液會慢慢變成棕色，沒有明確的時刻可以計時。',
    ),
    tr(
      'A **clock reaction** adds a small, fixed amount of sodium thiosulfate and some starch. Thiosulfate reduces iodine back to iodide almost instantly, so no iodine survives while any thiosulfate is left. When it runs out, the next trace of iodine forms the **blue-black starch complex**.',
      '**時鐘反應**的做法是另外加入少量、定量的硫代硫酸鈉和一些澱粉。硫代硫酸根幾乎瞬間就把碘還原回碘離子，所以只要還有硫代硫酸根，溶液中就不會有碘。等它用完，接著生成的微量碘就會與澱粉形成**藍黑色的錯合物**。',
    ),
    tr(
      'The same amount of iodine has therefore been made in every run when the colour appears, and only a few per cent of the reactants have been used. The time t measures the **initial rate**: rate is proportional to 1/t.',
      '因此，每一次實驗在顏色出現時，生成的碘量都相同，而且反應物只消耗了百分之幾。時間 t 反映的就是**初速率**：速率與 1/t 成正比。',
    ),
    tr(
      'Changing one concentration while everything else is held constant (total volume, iodide, thiosulfate, temperature) shows the **order** with respect to that reactant. If rate doubles when the concentration doubles, the order is 1.',
      '只改變一種物質的濃度，其他條件（總體積、碘離子、硫代硫酸根、溫度）都保持不變，就能看出反應對該反應物的**級數**。如果濃度加倍時速率也加倍，級數就是 1。',
    ),
  ],
  equations: [
    'S2O8^2-(aq) + 2I^-(aq) -> 2SO4^2-(aq) + I2(aq)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
  ],
  safety: [
    tr(
      'Potassium peroxodisulfate is an oxidiser, is harmful if swallowed and can irritate the skin, eyes and airways. It may cause sensitisation: avoid skin contact and wipe up spills.',
      '過二硫酸鉀是氧化劑，吞食有害，並會刺激皮膚、眼睛和呼吸道。它可能引起過敏：避免接觸皮膚，濺出的溶液要擦拭乾淨。',
    ),
    tr('Wear eye protection throughout and wash your hands at the end.', '全程配戴護目鏡，實驗結束後要洗手。'),
    tr('Iodine stains skin and clothing. Rinse the flasks promptly when you finish.', '碘會使皮膚和衣物染色。實驗結束後要儘快沖洗錐形瓶。'),
  ],
  ppe: ['goggles', 'coat'],
  reagents: [
    { id: 'ki', name: tr('Potassium iodide', '碘化鉀'), formula: 'KI', conc: '0.20 M', color: C.water, form: 'solution' },
    { id: 'thio', name: tr('Sodium thiosulfate', '硫代硫酸鈉'), formula: 'Na2S2O3', conc: '0.010 M', color: C.water, form: 'solution' },
    { id: 'starch', name: tr('Starch solution', '澱粉溶液'), conc: '1 %', color: 'rgba(236,238,236,0.45)', form: 'drops' },
    { id: 'k2s2o8', name: tr('Potassium peroxodisulfate', '過二硫酸鉀'), formula: 'K2S2O8', conc: '0.10 M', color: C.water, form: 'solution', hazards: ['oxidizer', 'harmful'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'f1', kind: 'flask', x: 290, scale: 0.86, label: tr('Flask 1', '錐形瓶 1') },
    { id: 'f2', kind: 'flask', x: 430, scale: 0.86, label: tr('Flask 2', '錐形瓶 2'), state: { level: BASE, color: C.water } },
    { id: 'f3', kind: 'flask', x: 570, scale: 0.86, label: tr('Flask 3', '錐形瓶 3'), state: { level: BASE, color: C.water } },
    { id: 'cyl', kind: 'cylinder', x: 700, scale: 0.8, label: tr('25 mL cylinder', '25 mL 量筒') },
  ],
  micro: MICRO,
  steps: [
    {
      title: tr('Run 1: pipette 25.0 mL of potassium iodide solution into flask 1', '第 1 次：用吸量管取 25.0 mL 碘化鉀溶液放入錐形瓶 1'),
      detail: tr('The iodide is in large excess in every run, so its concentration hardly changes while you time.', '每一次實驗中碘離子都大幅過量，所以計時期間它的濃度幾乎不變。'),
      action: { type: 'add', reagent: 'ki', to: 'f1', amount: '25.0 mL', mode: 'pipette' },
      effects: [{ on: 'f1', set: { level: 0.24, color: C.water }, over: 1.2 }],
      observe: tr('Colourless potassium iodide solution in flask 1.', '錐形瓶 1 中有無色的碘化鉀溶液。'),
      microAdd: { i: 16 },
    },
    {
      title: tr('Pipette 5.0 mL of sodium thiosulfate solution into flask 1', '用吸量管取 5.0 mL 硫代硫酸鈉溶液放入錐形瓶 1'),
      detail: tr(
        'This small volume sets how much iodine must form before the colour appears, so it has to be measured accurately and be the same in every run.',
        '這一小份溶液決定了顏色出現之前必須生成多少碘，所以要準確量取，而且每一次都要相同。',
      ),
      hints: [tr('One reagent acts as the "timer": it mops up the first iodine that forms.', '有一種試劑扮演「計時器」的角色：它會把最先生成的碘消耗掉。')],
      action: { type: 'add', reagent: 'thio', to: 'f1', amount: '5.0 mL', mode: 'pipette' },
      effects: [{ on: 'f1', set: { level: 0.285 }, over: 1 }],
      observe: tr('Still colourless.', '仍然無色。'),
      microAdd: { t: 2 },
    },
    {
      title: tr('Add 10 drops of starch solution to flask 1', '在錐形瓶 1 中加入 10 滴澱粉溶液'),
      detail: tr('Starch is the indicator. It gives an intense blue-black colour with even a trace of free iodine.', '澱粉是指示劑。只要有微量的游離碘，它就會呈現很深的藍黑色。'),
      action: { type: 'add', reagent: 'starch', to: 'f1', amount: tr('10 drops', '10 滴') },
      effects: [
        { on: 'f1', set: { level: BASE, stir: 0.6 }, over: 0.4 },
        { on: 'f1', set: { stir: 0 }, over: 0.8, delay: 0.6 },
      ],
      observe: tr('The mixture is colourless. Flasks 2 and 3 already contain exactly the same mixture.', '混合液無色。錐形瓶 2 和 3 中已裝有完全相同的混合液。'),
    },
    {
      title: tr('Predict what you will see', '預測你會看到什麼'),
      action: {
        type: 'choose',
        prompt: tr(
          'Peroxodisulfate makes iodine slowly, and the thiosulfate removes iodine very quickly. What should happen when the peroxodisulfate goes in?',
          '過二硫酸根生成碘的速率很慢，而硫代硫酸根消耗碘的速率非常快。加入過二硫酸鉀溶液後，應該會發生什麼事？',
        ),
        options: [
          tr('The mixture turns blue-black at once', '混合液立刻變成藍黑色'),
          tr('It darkens gradually from pale blue to blue-black', '顏色由淡藍色逐漸加深成藍黑色'),
          tr('It stays colourless for a while, then turns blue-black suddenly', '先維持無色一段時間，然後突然變成藍黑色'),
          tr('It turns brown, then slowly fades to colourless', '先變成棕色，再慢慢褪成無色'),
        ],
        answer: 2,
        feedback: [
          tr('Any iodine that forms is removed by thiosulfate straight away, so there is nothing for the starch to detect at first.', '生成的碘會立刻被硫代硫酸根消耗掉，所以一開始澱粉偵測不到任何碘。'),
          tr('While thiosulfate is present there is no free iodine at all, so there is no pale stage.', '只要還有硫代硫酸根，就完全沒有游離的碘，所以不會有顏色較淡的階段。'),
          null,
          tr('Iodine is not present at the start, and the starch would make it blue-black, not brown.', '一開始並沒有碘；而且有澱粉在，碘會呈藍黑色，不是棕色。'),
        ],
      },
      explain: tr(
        'No free iodine can build up until every thiosulfate ion has reacted. Then the colour appears within a second: a built-in stopwatch signal.',
        '在所有硫代硫酸根離子都反應完之前，游離的碘無法累積。一旦用完，顏色在一秒內就出現：這就是內建的計時訊號。',
      ),
    },
    ...run(RUNS[0]),
    ...run(RUNS[1]),
    ...run(RUNS[2]),
    {
      title: tr('Work out the relative rate for run 1', '算出第 1 次的相對速率'),
      detail: tr('The same amount of iodine formed in each run before the colour appeared.', '每一次實驗在顏色出現之前，生成的碘量都相同。'),
      action: {
        type: 'input',
        prompt: tr('Rate is proportional to 1 ÷ t. What is 1/t for run 1, in s⁻¹?', '速率與 1 ÷ t 成正比。第 1 次的 1/t 是多少（單位為 s⁻¹）？'),
        answer: (d) => 1 / d['Time, run 1'],
        tolerance: 0.05,
        unit: 's^-1',
        solution: tr(
          '1/t = 1 ÷ 45 s = 0.022 s⁻¹ for a time of 45 s. Runs 2 and 3 give about 0.011 and 0.0055 s⁻¹.',
          '時間為 45 s 時，1/t = 1 ÷ 45 s = 0.022 s⁻¹。第 2 次和第 3 次約為 0.011 和 0.0055 s⁻¹。',
        ),
      },
      graph: {
        title: tr('Rate against peroxodisulfate concentration', '速率與過二硫酸根濃度的關係'),
        xLabel: tr('[S₂O₈²⁻] / mol dm⁻³', '[S₂O₈²⁻] / mol dm⁻³'),
        yLabel: '1/t / s⁻¹',
        xRange: [0, 0.05],
        yRange: [0, 0.03],
        series: [{ points: RUNS.map((r) => /** @type {[number, number]} */ ([r.conc, 1 / r.seconds])), mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Deduce the order of reaction', '推導反應級數'),
      detail: tr('Open the **Graph** tab: 1/t is plotted against the peroxodisulfate concentration in the mixture.', '打開**圖表**分頁：圖中是 1/t 對混合液中過二硫酸根濃度所作的圖。'),
      action: {
        type: 'choose',
        prompt: tr(
          'The points lie on a straight line through the origin, and halving the concentration doubled the time. What is the order with respect to `S2O8^2-`?',
          '各點落在一條通過原點的直線上，而且濃度減半時，時間變為兩倍。反應對 `S2O8^2-` 的級數是多少？',
        ),
        options: [tr('Zero order', '零級'), tr('First order', '一級'), tr('Second order', '二級'), tr('It cannot be found from these runs', '無法由這幾次實驗求出')],
        answer: 1,
        feedback: [
          tr('Zero order would mean the same time in every run and a horizontal line.', '如果是零級，每一次的時間都會相同，圖形會是一條水平線。'),
          null,
          tr('For second order, halving the concentration would make the time four times longer and the graph would curve upwards.', '如果是二級，濃度減半時時間會變為四倍，圖形會是向上彎的曲線。'),
          tr('Only the peroxodisulfate concentration changed, so these runs isolate its effect.', '這幾次實驗只改變了過二硫酸根的濃度，所以正好能單獨看出它的影響。'),
        ],
      },
      explain: tr(
        'Rate is directly proportional to `[S2O8^2-]`: first order. Repeating the method with the iodide varied shows first order in `I^-` too, so rate = k`[S2O8^2-][I^-]`.',
        '速率與 `[S2O8^2-]` 成正比：一級。改變碘離子的濃度重複同樣的方法，可知對 `I^-` 也是一級，所以速率 = k`[S2O8^2-][I^-]`。',
      ),
    },
    {
      title: tr('Explain the design of the clock', '解釋時鐘反應的設計'),
      action: {
        type: 'choose',
        prompt: tr('Why must exactly the same volume of thiosulfate be used in every run?', '為什麼每一次實驗都必須使用完全相同體積的硫代硫酸鈉溶液？'),
        options: [
          tr('So that the same amount of iodine has formed when the colour appears, making 1/t a fair measure of rate', '這樣顏色出現時生成的碘量才會相同，1/t 才能公平地代表速率'),
          tr('Because thiosulfate is a catalyst and its concentration changes the rate constant', '因為硫代硫酸根是催化劑，它的濃度會改變速率常數'),
          tr('To keep the solution neutral', '為了讓溶液保持中性'),
          tr('So that the blue-black colour is equally dark each time', '為了讓每一次的藍黑色一樣深'),
        ],
        answer: 0,
        feedback: [
          null,
          tr('Thiosulfate is a reactant that is used up, not a catalyst. It reacts with iodine, not with peroxodisulfate.', '硫代硫酸根是會被消耗的反應物，不是催化劑。它是與碘反應，不是與過二硫酸根反應。'),
          tr('The pH is not what is being controlled here.', '這裡要控制的並不是 pH。'),
          tr('The depth of colour depends on the starch and the iodine formed afterwards, and it is not what is measured.', '顏色的深淺取決於澱粉和之後生成的碘，而且它並不是要測量的量。'),
        ],
      },
      explain: tr(
        'Each run is timed over the same small change in concentration (the iodine equivalent to 5.0 mL of thiosulfate), so rate = fixed amount ÷ t. More thiosulfate would simply make every time longer.',
        '每一次計時所對應的濃度變化都相同而且很小（相當於 5.0 mL 硫代硫酸鈉溶液所能消耗的碘量），所以速率 = 固定的量 ÷ t。硫代硫酸鈉加得更多，只會讓每一次的時間都變長。',
      ),
    },
  ],
  wrong: [
    { if: 'add:k2s2o8>f1', say: tr('Measure the peroxodisulfate into the cylinder first. Then it can all go in at one moment, as you start the clock.', '先把過二硫酸鉀溶液量取到量筒裡，這樣才能在開始計時的那一刻一次全部倒入。') },
    { if: 'add:k2s2o8>f2', say: tr('Measure the peroxodisulfate into the cylinder first. Then it can all go in at one moment, as you start the clock.', '先把過二硫酸鉀溶液量取到量筒裡，這樣才能在開始計時的那一刻一次全部倒入。') },
    { if: 'add:k2s2o8>f3', say: tr('Measure the peroxodisulfate into the cylinder first. Then it can all go in at one moment, as you start the clock.', '先把過二硫酸鉀溶液量取到量筒裡，這樣才能在開始計時的那一刻一次全部倒入。') },
    { if: 'add:ki>cyl', say: tr('The iodide goes in the flask with the thiosulfate and starch. The cylinder is for the peroxodisulfate.', '碘化鉀要和硫代硫酸鈉、澱粉一起放在錐形瓶裡。量筒是用來裝過二硫酸鉀溶液的。') },
    { if: 'add:starch>cyl', say: tr('Starch belongs in the flask with the iodide and thiosulfate.', '澱粉要和碘化鉀、硫代硫酸鈉一起放在錐形瓶裡。') },
    { if: 'add:thio>cyl', say: tr('Thiosulfate must be in the flask before the reaction starts, or iodine will show at once.', '反應開始之前，硫代硫酸鈉就必須在錐形瓶裡，否則碘的顏色會立刻出現。') },
  ],
  summary: [
    tr(
      'In a clock reaction a fixed, small amount of thiosulfate delays the colour: the time t is how long a fixed amount of iodine takes to form.',
      '時鐘反應中，少量而固定的硫代硫酸根會延後顏色出現的時間：時間 t 就是生成固定量的碘所需的時間。',
    ),
    tr(
      'Initial rate is proportional to 1/t, provided the thiosulfate, total volume and temperature are the same in every run.',
      '只要每一次實驗的硫代硫酸根用量、總體積和溫度都相同，初速率就與 1/t 成正比。',
    ),
    tr('Diluting with water to a constant total volume changes one concentration and nothing else.', '加水稀釋到固定的總體積，就能只改變一種物質的濃度，其他都不變。'),
    tr('1/t against `[S2O8^2-]` is a straight line through the origin: the reaction is **first order** in peroxodisulfate.', '1/t 對 `[S2O8^2-]` 作圖是一條通過原點的直線：反應對過二硫酸根是**一級**。'),
  ],
  cover: 11,
});
