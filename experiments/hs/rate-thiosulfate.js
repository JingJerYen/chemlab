// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const SULFUR = '#f3ecc0';

/** One timed run at a given dilution. */
function run(n, thio, water, seconds, conc) {
  /** @type {import('../../src/types').Step[]} */
  const steps = [
    {
      title: tr(`Run ${n}: measure ${thio} mL of sodium thiosulfate solution into the flask`, `第 ${n} 次：量取 ${thio} mL 硫代硫酸鈉溶液倒入錐形瓶`),
      action: { type: 'add', reagent: 'thio', to: 'flask', amount: `${thio} mL` },
      effects: [{ on: 'flask', set: { level: 0.1 + thio * 0.007, color: C.water, turbidity: 0 }, over: 1 }],
    },
  ];
  if (water) {
    steps.push({
      title: tr(`Add ${water} mL of deionised water`, `加入 ${water} mL 去離子水`),
      detail: tr('The total volume stays at 50 mL, so the depth of liquid you look through is the same in every run.', '總體積維持在 50 mL，這樣每次實驗中你透視的液體深度都相同。'),
      hints: [tr('Only one thing may change between runs. What keeps the depth of solution the same?', '各次實驗之間只能改變一個因素。要怎樣讓溶液的深度保持相同？')],
      action: { type: 'add', reagent: 'water', to: 'flask', amount: `${water} mL` },
      effects: [{ on: 'flask', set: { level: 0.45 }, over: 1 }],
    });
  }
  steps.push(
    {
      title: tr('Measure 5 mL of hydrochloric acid into the small cylinder', '量取 5 mL 鹽酸倒入小量筒'),
      action: { type: 'add', reagent: 'hcl', to: 'cyl', amount: '5 mL' },
      effects: [{ on: 'cyl', set: { level: 0.5, color: C.acid }, over: 0.8 }],
    },
    {
      title: tr('Pour the acid into the flask and swirl once', '把鹽酸倒入錐形瓶，搖晃一下'),
      detail: tr('The reaction starts the instant the acid goes in, so be ready with the stopwatch.', '鹽酸一倒入，反應就立刻開始，所以要先準備好碼錶。'),
      action: { type: 'pour', from: 'cyl', to: 'flask' },
      effects: [{ on: 'cyl', set: { level: 0 }, over: 0.6 }, { on: 'flask', set: { level: 0.5, stir: 0.8 }, over: 0.4 }, { on: 'flask', set: { stir: 0 }, over: 0.8, delay: 0.5 }],
      settle: 0.6,
    },
    {
      title: tr('Time how long the cross takes to disappear', '測量十字記號消失所需的時間'),
      detail: tr('Look **down through the solution** at the cross (shown in the circle above the flask).', '**從上方透過溶液往下看**十字記號（顯示在錐形瓶上方的圓圈中）。'),
      action: {
        type: 'timing',
        prompt: tr('Stop the clock the moment you can no longer see the cross.', '一看不見十字記號，就立刻按停碼錶。'),
        seconds,
        recordAs: tr(`Time, run ${n}`, `第 ${n} 次的時間`),
        during: [{ on: 'flask', set: { turbidity: 0.93, turbidityColor: SULFUR }, over: 1, ease: 'in' }],
      },
      effects: [{ on: 'flask', set: { turbidity: 1 }, over: 0.6 }],
      observe: tr(`The solution turns cloudy pale yellow and hides the cross after about ${seconds} s.`, `溶液變成混濁的淡黃色，約 ${seconds} s 後遮住了十字記號。`),
      equation: n === 1 ? 'S2O3^2-(aq) + 2H^+(aq) -> S(s) + SO2(g) + H2O(l)' : undefined,
      explain: n === 1 ? tr('A fine suspension of solid sulfur forms. The same amount of sulfur is needed to hide the cross each time, so a shorter time means a faster reaction.', '反應生成細小的固態硫，懸浮在溶液中。每次都需要同樣多的硫才能遮住十字記號，所以時間越短，表示反應越快。') : undefined,
      record: [{ label: tr(`[S2O3^2-], run ${n}`, `第 ${n} 次的 [S2O3^2-]`), value: conc, unit: 'mol dm^-3' }],
    },
  );
  if (n < 3) {
    steps.push({
      title: tr('Empty and rinse the flask', '倒掉溶液並沖洗錐形瓶'),
      detail: tr('Click the flask. Wash it out promptly: sulfur dioxide is still being given off.', '點一下錐形瓶。要盡快沖洗乾淨：溶液仍在放出二氧化硫。'),
      action: { type: 'tap', item: 'flask' },
      effects: [{ on: 'flask', set: { level: 0, turbidity: 0 }, over: 0.7 }],
    });
  }
  return steps;
}

export default defineExperiment({
  id: 'rate-thiosulfate',
  title: tr('Rate of reaction: the disappearing cross', '反應速率：消失的十字記號'),
  subtitle: tr('Time sodium thiosulfate and acid at three concentrations and find how rate depends on concentration.', '測量三種濃度的硫代硫酸鈉與酸反應的時間，找出反應速率與濃度的關係。'),
  level: 'hs',
  field: 'physical',
  topics: ['kinetics'],
  minutes: 45,
  difficulty: 2,
  symbol: 'Rt',
  objective: tr('Investigate how the concentration of sodium thiosulfate affects the rate of its reaction with hydrochloric acid.', '探討硫代硫酸鈉的濃度如何影響它與鹽酸的反應速率。'),
  theory: [
    tr('Sodium thiosulfate reacts with acid to give a precipitate of **sulfur**, which slowly turns the solution cloudy. The time for a cross under the flask to disappear measures how long a fixed amount of sulfur takes to form.', '硫代硫酸鈉與酸反應會產生**硫**的沉澱，使溶液慢慢變混濁。錐形瓶下方的十字記號消失所需的時間，代表生成固定量的硫需要多久。'),
    tr('Because the same amount of product is needed each time, **rate is proportional to 1/time**.', '因為每次需要生成的產物量相同，所以**反應速率與 1/時間 成正比**。'),
    tr('Collision theory: at higher concentration there are more particles in the same volume, so successful collisions happen more often.', '碰撞學說：濃度較高時，相同體積內的粒子較多，所以有效碰撞發生得更頻繁。'),
  ],
  equations: ['Na2S2O3(aq) + 2HCl(aq) -> 2NaCl(aq) + S(s) + SO2(g) + H2O(l)'],
  safety: [
    tr('Sulfur dioxide is released: it is toxic and can trigger asthma. Work in a well-ventilated lab and rinse flasks promptly.', '反應會放出二氧化硫：它有毒，並可能誘發氣喘。要在通風良好的實驗室進行，並盡快沖洗錐形瓶。'),
    tr('Dilute hydrochloric acid is an irritant: wear goggles.', '稀鹽酸具刺激性：要戴護目鏡。'),
  ],
  reagents: [
    { id: 'thio', name: tr('Sodium thiosulfate', '硫代硫酸鈉'), formula: 'Na2S2O3', conc: '0.25 M', color: C.water, form: 'solution' },
    { id: 'hcl', name: tr('Hydrochloric acid', '鹽酸'), formula: 'HCl', conc: '2 M', color: C.acid, form: 'solution', hazards: ['irritant'] },
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
  ],
  scene: [
    { id: 'flask', kind: 'flask', x: 440, label: tr('Flask on a cross', '十字上的錐形瓶') },
    { id: 'view', kind: 'topView', x: 440, y: 190, label: tr('Looking down', '俯視圖'), props: { of: 'flask' } },
    { id: 'cyl', kind: 'cylinder', x: 640, scale: 0.7, label: tr('10 mL cylinder', '10 mL 量筒') },
  ],
  micro: {
    caption: tr('Thiosulfate ions meet `H^+` ions. Each successful collision frees a sulfur atom, and sulfur atoms clump into the solid that clouds the solution.', '硫代硫酸根離子與 `H^+` 離子相遇。每次有效碰撞都會釋出一個硫原子，硫原子再聚集成固體，使溶液變混濁。'),
    species: {
      t: { label: 'S2O3^2-', color: '#6fb8ff', r: 14 },
      h: { label: 'H^+', color: '#ff6b5e', r: 8 },
      s: { label: 'S', color: '#f4d83a', r: 10 },
      g: { label: 'SO2', color: '#c9c9d6', r: 11 },
    },
    init: { t: 10, h: 0 },
    rules: [{ a: 't', b: 'h', also: 'h', out: ['s', 'g'], p: 0.5 }],
    sink: ['s'],
    rise: ['g'],
  },
  steps: [
    ...run(1, 50, 0, 24, 0.25),
    ...run(2, 30, 20, 40, 0.15),
    ...run(3, 10, 40, 120, 0.05),
    {
      title: tr('Work out the rate for run 1', '算出第 1 次的反應速率'),
      action: {
        type: 'input',
        prompt: tr('Rate can be taken as 1 ÷ time. What is the rate for run 1, in s⁻¹?', '反應速率可用 1 ÷ 時間來表示。第 1 次的反應速率是多少 s⁻¹？'),
        answer: (d) => 1 / d['Time, run 1'],
        tolerance: 0.06,
        unit: 's^-1',
        solution: tr('Rate = 1 ÷ t. For a time of 24 s, rate = 1 ÷ 24 = 0.042 s⁻¹.', '反應速率 = 1 ÷ t。時間為 24 s 時，反應速率 = 1 ÷ 24 = 0.042 s⁻¹。'),
      },
      graph: {
        title: tr('Rate against concentration', '反應速率與濃度的關係'),
        xLabel: tr('[S₂O₃²⁻] / mol dm⁻³', '[S₂O₃²⁻] / mol dm⁻³'),
        yLabel: '1/t / s⁻¹',
        xRange: [0, 0.3],
        yRange: [0, 0.05],
        series: [{ points: [[0.05, 1 / 120], [0.15, 1 / 40], [0.25, 1 / 24]], mode: 'points', fit: true }],
      },
    },
    {
      title: tr('Interpret the graph', '解讀圖表'),
      detail: tr('Open the **Graph** tab: 1/t is plotted against the thiosulfate concentration.', '打開**圖表**分頁：圖中是 1/t 對硫代硫酸鈉濃度的關係圖。'),
      action: {
        type: 'choose',
        prompt: tr('The points lie on a straight line through the origin. What does that tell you?', '各點落在一條通過原點的直線上。這說明了什麼？'),
        options: [
          tr('Rate is directly proportional to the thiosulfate concentration', '反應速率與硫代硫酸鈉的濃度成正比'),
          tr('Rate does not depend on the thiosulfate concentration', '反應速率與硫代硫酸鈉的濃度無關'),
          tr('Rate is proportional to the square of the concentration', '反應速率與濃度的平方成正比'),
          tr('The reaction stops at low concentration', '濃度低時反應會停止'),
        ],
        answer: 0,
        feedback: [null, tr('Then the line would be horizontal.', '那樣的話，直線會是水平的。'), tr('Then the graph would curve upwards.', '那樣的話，圖形會向上彎曲。'), tr('The dilute run was slow, but it still went to completion.', '濃度低的那次雖然慢，但反應仍然進行到底。')],
      },
      explain: tr('Doubling the concentration doubles the rate: the reaction is first order with respect to thiosulfate.', '濃度加倍，反應速率也加倍：這個反應對硫代硫酸根是一級反應。'),
    },
  ],
  wrong: [
    { if: 'add:hcl>flask', say: tr('Measure the acid into the small cylinder first, so you can add it all at once and start timing.', '先把鹽酸量到小量筒中，這樣才能一次全部倒入並開始計時。') },
    { if: 'add:water>cyl', say: tr('The water goes into the flask to dilute the thiosulfate.', '水要加進錐形瓶，用來稀釋硫代硫酸鈉。') },
  ],
  summary: [
    tr('Rate ∝ 1/time when the same amount of product is formed each run.', '每次生成的產物量相同時，反應速率 ∝ 1/時間。'),
    tr('Keep total volume, acid volume, temperature and the cross the same: only one variable changes.', '總體積、鹽酸體積、溫度和十字記號都要保持相同：只改變一個變因。'),
    tr('Higher concentration means more frequent collisions, so a faster reaction.', '濃度越高，碰撞越頻繁，所以反應越快。'),
    tr('A straight line through the origin for rate against concentration means first order.', '反應速率對濃度作圖得到通過原點的直線，表示是一級反應。'),
  ],
  cover: 4,
});
