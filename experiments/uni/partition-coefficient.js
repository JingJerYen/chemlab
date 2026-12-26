// @ts-check
import { defineExperiment, C, tr } from '../../src/define.js';

const VIOLET = C.iodineOrganic; // iodine in cyclohexane
const AQ = 'rgba(226,188,104,0.42)'; // iodine in water: pale yellow-brown
const EMULSION = 'rgba(196,128,170,0.72)';
const PINK = 'rgba(226,150,200,0.45)'; // cyclohexane layer with most of its iodine extracted
const SPENT = 'rgba(232,236,226,0.26)'; // cyclohexane with no iodine left
const AMBER = 'rgba(204,126,34,0.84)';
const BLUE = 'rgba(30,38,112,0.93)';

const VEQ_ORG = 15.25; // mL of 0.0500 M thiosulfate for 10.0 mL of the cyclohexane layer
const VEQ_AQ = 12.3; // mL of 0.00500 M thiosulfate for 50.0 mL of the aqueous layer

const cOrg = (d) => (0.5 * 0.05 * d['Titre, organic layer']) / 10.0;
const cAq = (d) => (0.5 * 0.005 * d['Titre, aqueous layer']) / 50.0;

/** @type {import('../../src/types').MicroDef} */
const TITRATION_VIEW = {
  caption: tr('In the flask: each `I2` molecule takes two electrons from two thiosulfate ions and becomes two colourless `I^-` ions.', '錐形瓶中：每個 `I2` 分子從兩個硫代硫酸根離子取得兩個電子，變成兩個無色的 `I^-` 離子。'),
  species: {
    i2: { label: 'I2', color: '#a3522a', r: 11 },
    s: { label: 'S2O3^2-', color: '#6fb8ff', r: 13 },
    im: { label: 'I^-', color: '#d9c7f2', r: 9 },
    t: { label: 'S4O6^2-', color: '#7ed9c0', r: 15 },
  },
  init: { i2: 8, im: 6 },
  rules: [{ a: 'i2', b: 's', also: 's', out: ['t', 'im', 'im'] }],
};

export default defineExperiment({
  id: 'partition-coefficient',
  title: tr('Partition coefficient of iodine', '碘的分配係數'),
  subtitle: tr('Share iodine between cyclohexane and water, then titrate each layer.', '讓碘分配在環己烷和水之間，再分別滴定兩層溶液。'),
  level: 'uni',
  field: 'physical',
  topics: ['equilibrium', 'separation', 'titration'],
  minutes: 120,
  difficulty: 3,
  symbol: 'Kd',
  objective: tr('Let iodine come to equilibrium between cyclohexane and water in a separating funnel, find its concentration in each layer by titration with standard sodium thiosulfate, and calculate the partition coefficient.', '在分液漏斗中讓碘在環己烷和水之間達成平衡，用硫代硫酸鈉標準溶液滴定，求出碘在兩層中的濃度，並計算分配係數。'),
  theory: [
    tr('When a solute is shaken with two immiscible solvents it distributes itself between them. At equilibrium molecules cross the interface in both directions at the same rate, and at a fixed temperature the ratio of the two concentrations is a constant, the **partition coefficient**: K_D = `[I2]`(org) ÷ `[I2]`(aq). The law holds for dilute solutions in which the solute is the same molecular species in both layers.', '把一種溶質和兩種不互溶的溶劑一起搖晃，溶質會分配在兩種溶劑中。達平衡時，分子以相同的速率雙向穿越界面；溫度固定時，兩個濃度的比值是常數，稱為**分配係數**：K_D = `[I2]`(org) ÷ `[I2]`(aq)，其中 org 代表有機層，aq 代表水層。這個定律適用於稀薄溶液，而且溶質在兩層中必須是相同的分子形式。'),
    tr('Iodine is non-polar, so it is far more soluble in cyclohexane than in water. In cyclohexane it is violet, the colour of iodine vapour; in water it is yellow-brown. Cyclohexane (density 0.78 g cm⁻³) floats on water.', '碘是非極性分子，在環己烷中的溶解度遠大於在水中。碘在環己烷中呈紫色，和碘蒸氣的顏色相同；在水中則呈黃褐色。環己烷（密度 0.78 g cm⁻³）會浮在水面上。'),
    tr('The iodine in each layer is found by titration: `I2 + 2S2O3^2- -> 2I^- + S4O6^2-`. Potassium iodide is added to the flask first. It holds iodine in the water as `I3^-`, which draws the iodine out of the cyclohexane as the titration goes on and stops it escaping as vapour. Starch is added only when the solution is pale straw, and the end point is the change from blue-black to colourless.', '兩層中的碘都用滴定來測定：`I2 + 2S2O3^2- -> 2I^- + S4O6^2-`。滴定前先在錐形瓶中加入碘化鉀，使碘以 `I3^-` 的形式留在水中；這樣可以在滴定過程中把碘從環己烷中拉出來，也能防止碘變成蒸氣逸散。等溶液變成淡黃色時才加入澱粉，滴定終點是藍黑色變成無色。'),
    tr('Because the aqueous layer is about sixty times more dilute, it needs a larger aliquot and a more dilute titrant to give a titre of sensible size.', '水層的濃度約只有有機層的六十分之一，所以要取較大的體積，並使用較稀的滴定液，滴定體積的大小才會合適。'),
  ],
  equations: [
    'I2(aq) <=> I2(org)',
    'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
    'I2(aq) + I^-(aq) <=> I3^-(aq)',
  ],
  safety: [
    tr('Cyclohexane is highly flammable and its vapour causes drowsiness: no flames, and do the shaking and separation in a fume cupboard.', '環己烷高度易燃，蒸氣會使人昏沉想睡：不可有火焰，搖晃和分液都要在抽氣櫃中進行。'),
    tr('Pressure builds up when the funnel is shaken. Vent it through the tap every few shakes, with the stem pointing away from everyone.', '搖晃分液漏斗時，內部壓力會升高。每搖幾下就要打開活栓洩壓，漏斗下端不可對著任何人。'),
    tr('Iodine is harmful and stains; dissolved in an organic solvent it passes through skin easily. Wear gloves and use a pipette filler.', '碘有害，而且會染色；溶在有機溶劑中的碘很容易穿透皮膚。要戴手套，並使用安全吸球。'),
    tr('Cyclohexane and iodine are toxic to aquatic life. All organic residues go into the non-halogenated solvent waste.', '環己烷和碘對水生生物有毒。所有有機殘液都要倒入非鹵素有機廢液桶。'),
  ],
  ppe: ['goggles', 'coat', 'gloves', 'fume-hood'],
  reagents: [
    { id: 'water', name: tr('Deionised water', '去離子水'), formula: 'H2O', color: C.water, form: 'liquid' },
    { id: 'i2c', name: tr('Iodine in cyclohexane', '碘的環己烷溶液'), formula: 'I2', conc: '0.040 M', color: VIOLET, form: 'solution', hazards: ['flammable', 'harmful', 'health', 'environment'] },
    { id: 'ki', name: tr('Potassium iodide', '碘化鉀'), formula: 'KI', conc: '10 %', color: C.water, form: 'solution' },
    { id: 'starch', name: tr('Starch indicator', '澱粉指示劑'), conc: '1 %', color: 'rgba(240,240,240,0.5)', form: 'drops' },
  ],
  tools: [
    { id: 'pip10', name: tr('10 mL pipette', '10 mL 吸量管'), icon: 'pipette' },
    { id: 'pip50', name: tr('50 mL pipette', '50 mL 吸量管'), icon: 'pipette' },
  ],
  scene: [
    { id: 'sep', kind: 'sepFunnel', x: 190, label: tr('Separating funnel', '分液漏斗'), state: { stopper: 0 } },
    { id: 'aq', kind: 'beaker', x: 190, scale: 0.8, state: { label: tr('Beaker', '燒杯') } },
    { id: 'burA', kind: 'burette', x: 440, label: tr('0.0500 M thiosulfate', '0.0500 M 硫代硫酸鈉'), state: { level: 1, color: C.water } },
    { id: 'flaskA', kind: 'flask', x: 440, label: tr('Flask A', '錐形瓶 A') },
    { id: 'burB', kind: 'burette', x: 680, label: tr('0.00500 M thiosulfate', '0.00500 M 硫代硫酸鈉'), state: { level: 1, color: C.water } },
    { id: 'flaskB', kind: 'flask', x: 680, label: tr('Flask B', '錐形瓶 B') },
  ],
  micro: {
    caption: tr('Iodine molecules cross the interface in both directions. At equilibrium the two rates are equal, with far more iodine in the cyclohexane. (The real ratio is about 60 to 1; it is drawn as 10 to 1 so that you can see both.)', '碘分子雙向穿越界面。達平衡時兩個方向的速率相等，而環己烷層（org）中的碘遠多於水層（aq）。（實際的比例約為 60 比 1；為了讓兩者都看得見，這裡畫成 10 比 1。）'),
    species: {
      org: { label: tr('I2(org)', 'I2(org)'), color: '#b04fc0', r: 12 },
      aqu: { label: 'I2(aq)', color: '#d9a441', r: 12 },
    },
    init: {},
    rules: [
      { a: 'aqu', out: ['org'], rate: 0.6 },
      { a: 'org', out: ['aqu'], rate: 0.06 },
    ],
  },
  steps: [
    {
      title: tr('Pour 150 mL of deionised water into the separating funnel', '在分液漏斗中倒入 150 mL 去離子水'),
      detail: tr('Check first that the tap is closed and turns freely. The funnel sits in a ring on the stand with a beaker underneath.', '先確認活栓已經關好，而且可以順暢轉動。分液漏斗架在鐵架的鐵環上，下方放著一個燒杯。'),
      action: { type: 'add', reagent: 'water', to: 'sep', amount: '150 mL' },
      effects: [{ on: 'sep', set: { level: 0.6, color: C.water }, over: 1.4 }],
      observe: tr('The funnel is a little over half full of water.', '分液漏斗中的水略多於半滿。'),
    },
    {
      title: tr('Add 50.0 mL of the iodine solution in cyclohexane', '加入 50.0 mL 碘的環己烷溶液'),
      detail: tr('Measure it with a pipette and filler. Leave at least a fifth of the funnel empty so that the layers can mix when you shake.', '用吸量管和安全吸球量取。分液漏斗至少要留五分之一的空間，搖晃時兩層液體才能混合。'),
      action: { type: 'add', reagent: 'i2c', to: 'sep', amount: '50.0 mL', mode: 'pipette' },
      effects: [{ on: 'sep', set: { level2: 0.2, color2: VIOLET }, over: 1.4 }],
      observe: tr('The violet solution floats on the water as a separate layer. The water below is still colourless.', '紫色溶液浮在水面上，自成一層。下方的水仍然無色。'),
      explain: tr('Cyclohexane and water do not mix, and cyclohexane is the less dense of the two.', '環己烷和水不互溶，而且環己烷的密度比水小。'),
      microAdd: { org: 22 },
    },
    {
      title: tr('Stopper the funnel, then shake and vent for five minutes', '塞上瓶塞，搖晃並洩壓，持續五分鐘'),
      detail: tr('Click the funnel. Hold the stopper in with your palm, invert the funnel and open the tap for a moment to release the pressure. Close the tap, shake, vent again, and keep going.', '點一下分液漏斗。用手掌壓住瓶塞，把分液漏斗倒轉，打開活栓一下子把氣放掉。關上活栓，搖晃，再洩壓，如此反覆進行。'),
      hints: [tr('Iodine can only cross from one solvent to the other at the interface. What makes the interface as large as possible?', '碘只能在界面上從一種溶劑進入另一種溶劑。怎樣才能讓界面盡可能大？')],
      action: { type: 'tap', item: 'sep' },
      effects: [
        { on: 'sep', set: { stopper: 1 }, over: 0.01 },
        { shake: 0.7, delay: 0.3 },
        { on: 'sep', set: { level: 0.8, level2: 0, color: EMULSION, turbidity: 0.8, turbidityColor: '#d9b8e0', stir: 1 }, over: 0.9, delay: 0.3 },
        { sfx: 'whoosh', delay: 1.4 },
        { shake: 0.6, delay: 1.8 },
        { on: 'sep', set: { stir: 0 }, over: 0.8, delay: 2.6 },
      ],
      observe: tr('The two liquids break up into a cloudy mauve emulsion. Each time the tap is opened there is a hiss of escaping vapour.', '兩種液體散成混濁的淡紫色乳濁液。每次打開活栓，都會聽到蒸氣逸出的嘶嘶聲。'),
      explain: tr('Shaking breaks the layers into tiny droplets with a huge surface area, so iodine reaches its equilibrium distribution within minutes instead of days.', '搖晃把兩層液體打散成微小的液滴，表面積大幅增加，所以碘只要幾分鐘就能達到分配平衡，而不必等上好幾天。'),
      safety: tr('Warm hands and shaking raise the vapour pressure of cyclohexane. An unvented funnel can blow its stopper out.', '手的溫度和搖晃都會使環己烷的蒸氣壓升高。分液漏斗如果不洩壓，瓶塞可能被沖開。'),
    },
    {
      title: tr('Clamp the funnel and let the layers separate', '把分液漏斗架好，靜置分層'),
      detail: tr('Put the funnel back in its ring. Do not go on until both layers are clear and the boundary between them is sharp.', '把分液漏斗放回鐵環上。要等兩層都變澄清、界面清楚分明，才能繼續下一步。'),
      action: { type: 'wait', label: tr('Wait 5 minutes', '等待 5 分鐘') },
      effects: [
        { on: 'sep', set: { level: 0.6, level2: 0.2, color: AQ, color2: VIOLET, turbidity: 0 }, over: 2.8 },
      ],
      observe: tr('Two clear layers form: a deep violet upper layer and a pale yellow-brown lower layer.', '形成兩層澄清的液體：上層是深紫色，下層是淡黃褐色。'),
      equation: 'I2(aq) <=> I2(org)',
      explain: tr('A little iodine has moved into the water. The colours are different because water molecules interact with iodine and shift its absorption, while in cyclohexane it looks like the free vapour.', '有少量的碘進入了水層。兩層的顏色不同，是因為水分子與碘有交互作用，改變了碘的吸收波長；在環己烷中，碘的顏色則和游離的碘蒸氣一樣。'),
    },
    {
      title: tr('Identify the layers', '辨認兩層液體'),
      action: {
        type: 'choose',
        prompt: tr('Which layer is the aqueous one, and how could you check?', '哪一層是水層？可以怎樣確認？'),
        options: [
          tr('The upper violet layer: iodine is most soluble in water', '上方的紫色層：碘在水中的溶解度最大'),
          tr('The lower pale layer: water is denser than cyclohexane, and a drop of water added to the funnel joins it', '下方的淺色層：水的密度比環己烷大；在分液漏斗中加一滴水，水滴會併入這一層'),
          tr('The lower pale layer: it is the smaller of the two', '下方的淺色層：因為它是兩層中體積較小的'),
          tr('It cannot be known without measuring both densities', '不測量兩者的密度就無法判斷'),
        ],
        answer: 1,
        feedback: [tr('Iodine is non-polar and much more soluble in cyclohexane. The violet layer is the organic one.', '碘是非極性分子，在環己烷中的溶解度大得多。紫色層是有機層。'), null, tr('The lower layer is the larger one here, and the volumes say nothing about which liquid it is.', '這裡下層的體積其實比較大，而且體積的大小並不能說明它是哪一種液體。'), tr('The densities are known (1.00 and 0.78 g cm⁻³), and there is a quick practical test.', '兩者的密度是已知的（1.00 和 0.78 g cm⁻³），而且有一個簡便的實驗方法可以檢驗。')],
      },
      explain: tr('Never assume which layer is which: some organic solvents, such as dichloromethane, are denser than water. Adding a drop of water and watching where it goes settles it.', '絕對不要憑想像認定哪一層是什麼：有些有機溶劑（例如二氯甲烷）的密度比水大。加一滴水，看它跑到哪一層，就能確定。'),
    },
    {
      title: tr('Take out the stopper and run off the lower layer into the beaker', '取下瓶塞，把下層液體放入燒杯'),
      detail: tr('Click the funnel. Take the stopper out first, or nothing runs, then open the tap. Close it just before the boundary reaches the tap, so that no cyclohexane goes into the beaker.', '點一下分液漏斗。先拿掉瓶塞，否則液體流不下來，再打開活栓。在界面快要到達活栓時關上，以免環己烷流入燒杯。'),
      hints: [tr('Liquid will not run out of a closed vessel: air has to get in at the top.', '密閉容器裡的液體流不出來：上方必須讓空氣進得去。')],
      action: { type: 'tap', item: 'sep' },
      effects: [
        { on: 'sep', set: { stopper: 0 }, over: 0.01 },
        { on: 'sep', set: { flow: 1 }, over: 0.2, delay: 0.3 },
        // The cyclohexane ends up in the narrow cone of the funnel, where the same volume stands much deeper.
        { on: 'sep', set: { level: 0, level2: 0.42 }, over: 2.6, delay: 0.3, ease: 'linear' },
        { on: 'aq', set: { level: 0.8, color: AQ }, over: 2.6, delay: 0.4, ease: 'linear' },
        { on: 'aq', set: { label: tr('Aqueous layer', '水層') }, over: 0.01, delay: 0.4 },
        { on: 'sep', set: { flow: 0 }, over: 0.2, delay: 2.9 },
      ],
      observe: tr('The pale yellow-brown aqueous layer runs into the beaker. The violet cyclohexane layer stays in the funnel.', '淡黃褐色的水層流入燒杯，紫色的環己烷層留在分液漏斗中。'),
      settle: 3.3,
    },
    {
      title: tr('Pipette 10.0 mL of the cyclohexane layer from the funnel into flask A', '用吸量管從分液漏斗取 10.0 mL 環己烷層放入錐形瓶 A'),
      detail: tr('Lower the pipette through the neck of the funnel and use a filler. The aliquots are taken without delay, because iodine is volatile.', '把吸量管從分液漏斗的上口伸入，並使用安全吸球。碘容易揮發，所以要盡快取樣。'),
      hints: [tr('The organic layer is concentrated, so a small aliquot is enough.', '有機層的濃度高，所以取少量就夠了。')],
      action: { type: 'use', tool: 'pip10', on: 'sep' },
      effects: [
        { on: 'sep', set: { level2: 0.37 }, over: 0.8 },
        { on: 'flaskA', set: { level: 0.07, color: VIOLET }, over: 0.8, delay: 0.9 },
      ],
      observe: tr('Flask A holds a shallow layer of violet solution.', '錐形瓶 A 的瓶底有一層淺淺的紫色溶液。'),
      wrong: [{ if: 'use:pip50>sep', say: tr('The cyclohexane layer is concentrated and there is only 50 mL of it. Use the 10 mL pipette.', '環己烷層的濃度高，而且總共只有 50 mL。請用 10 mL 吸量管。') }],
    },
    {
      title: tr('Add 10 mL of potassium iodide solution to flask A and swirl', '在錐形瓶 A 中加入 10 mL 碘化鉀溶液並搖晃'),
      detail: tr('Thiosulfate does not dissolve in cyclohexane, so the iodine has to come into the water to react.', '硫代硫酸鈉不溶於環己烷，所以碘必須進入水層才能反應。'),
      action: { type: 'add', reagent: 'ki', to: 'flaskA', amount: '10 mL' },
      effects: [
        { on: 'flaskA', set: { level: 0.15, color: C.iodine, level2: 0.07, color2: PINK, stir: 1 }, over: 1.2 },
        { on: 'flaskA', set: { stir: 0 }, over: 0.8, delay: 1.4 },
      ],
      observe: tr('The lower, aqueous layer turns deep brown and the cyclohexane floating on it fades to pink.', '下方的水層變成深褐色，浮在上面的環己烷層則褪成粉紅色。'),
      equation: 'I2(aq) + I^-(aq) <=> I3^-(aq)',
      explain: tr('Iodide ions bind iodine as brown `I3^-`, which is very soluble in water. This pulls most of the iodine out of the cyclohexane.', '碘離子與碘結合成褐色的 `I3^-`，它在水中的溶解度很大。這樣就把大部分的碘從環己烷中拉了出來。'),
      micro: TITRATION_VIEW,
    },
    {
      title: tr('Titrate flask A with 0.0500 M thiosulfate until the solution is pale straw', '用 0.0500 M 硫代硫酸鈉滴定錐形瓶 A，直到溶液呈淡黃色'),
      detail: tr('Swirl vigorously the whole time so that iodine keeps moving from the cyclohexane into the water. Stop when the brown has faded to a pale straw colour.', '全程都要用力搖晃，讓碘不斷從環己烷層進入水層。褐色褪成淡黃色（稻草色）時就停下來。'),
      hints: [tr('Starch added too early binds iodine so tightly that the end point drags. It goes in only when most of the iodine has gone.', '澱粉加得太早，會把碘結合得太牢，使終點拖延而不明顯。要等大部分的碘都反應掉了才加入。')],
      action: {
        type: 'titrate', burette: 'burA', flask: 'flaskA',
        model: { kind: 'custom', veq: VEQ_ORG },
        indicator: { by: 'fraction', stops: [{ at: 0, color: C.iodine }, { at: 0.55, color: AMBER }, { at: 0.9, color: C.iodinePale }, { at: 1, color: 'rgba(240,228,176,0.3)' }, { at: 1.2, color: C.water }] },
        until: { fraction: 0.9, label: tr('pale straw', '淡黃色') },
      },
      effects: [{ on: 'flaskA', set: { color2: 'rgba(232,190,214,0.32)' }, over: 0.6 }],
      observe: tr('The brown colour fades through amber to pale straw.', '褐色逐漸褪成琥珀色，再變成淡黃色。'),
      equation: 'I2(aq) + 2S2O3^2-(aq) -> 2I^-(aq) + S4O6^2-(aq)',
      microAdd: { s: 12 },
    },
    {
      title: tr('Add 1 mL of starch indicator to flask A', '在錐形瓶 A 中加入 1 mL 澱粉指示劑'),
      action: { type: 'add', reagent: 'starch', to: 'flaskA', amount: '1 mL' },
      effects: [{ on: 'flaskA', set: { color: C.starchIodine }, over: 0.7 }],
      observe: tr('The aqueous layer turns blue-black.', '水層變成藍黑色。'),
      explain: tr('Starch forms an intensely coloured complex with iodine and iodide, so the last trace of iodine is easy to see.', '澱粉與碘和碘離子形成顏色很深的錯合物，所以即使只剩最後一點點碘，也很容易看出來。'),
    },
    {
      title: tr('Finish the titration of flask A drop by drop', '逐滴加入，完成錐形瓶 A 的滴定'),
      detail: tr('The end point is reached when the blue-black colour has gone and stays away after shaking, and the cyclohexane layer has lost its last trace of pink.', '藍黑色消失，搖晃後也不再出現，而且環己烷層連最後一絲粉紅色都褪去時，就到達滴定終點。'),
      action: {
        type: 'titrate', burette: 'burA', flask: 'flaskA', continued: true,
        model: { kind: 'custom', veq: VEQ_ORG },
        indicator: { by: 'fraction', stops: [{ at: 0, color: C.starchIodine }, { at: 0.95, color: C.starchIodine }, { at: 0.99, color: 'rgba(70,84,160,0.7)' }, { at: 1, color: C.water }, { at: 1.3, color: C.water }] },
        recordAs: tr('Titre, organic layer', '滴定體積（有機層）'),
      },
      effects: [{ on: 'flaskA', set: { color2: SPENT }, over: 0.6 }],
      observe: tr('One drop turns the blue-black solution colourless. Both layers in the flask are now colourless.', '一滴就使藍黑色溶液變成無色。錐形瓶中的兩層現在都是無色。'),
      microAdd: { s: 4 },
    },
    {
      title: tr('Pipette 50.0 mL of the aqueous layer from the beaker into flask B', '用吸量管從燒杯取 50.0 mL 水層放入錐形瓶 B'),
      hints: [tr('This layer is very dilute. Which pipette gives a titre large enough to measure well?', '這一層的濃度很低。用哪一支吸量管，滴定體積才夠大、量得準？')],
      action: { type: 'use', tool: 'pip50', on: 'aq' },
      effects: [
        { on: 'aq', set: { level: 0.53 }, over: 0.8 },
        { on: 'flaskB', set: { level: 0.3, color: AQ }, over: 0.8, delay: 0.9 },
      ],
      observe: tr('Flask B holds 50.0 mL of the pale yellow-brown solution.', '錐形瓶 B 中有 50.0 mL 淡黃褐色溶液。'),
      wrong: [{ if: 'use:pip10>aq', say: tr('The aqueous layer is about sixty times more dilute than the organic one. Take the larger 50.0 mL aliquot.', '水層的濃度約只有有機層的六十分之一。要取較大的體積 50.0 mL。') }],
    },
    {
      title: tr('Add 10 mL of potassium iodide solution to flask B', '在錐形瓶 B 中加入 10 mL 碘化鉀溶液'),
      detail: tr('There is no cyclohexane here, but the iodide still matters: it stops iodine vapour escaping from the open flask and is needed for the starch colour.', '這裡沒有環己烷，但碘離子仍然重要：它能防止碘蒸氣從敞口的錐形瓶逸散，澱粉顯色也需要它。'),
      action: { type: 'add', reagent: 'ki', to: 'flaskB', amount: '10 mL' },
      effects: [
        { on: 'flaskB', set: { level: 0.36, color: 'rgba(228,176,84,0.5)', stir: 0.8 }, over: 0.9 },
        { on: 'flaskB', set: { stir: 0 }, over: 0.7, delay: 1 },
      ],
      observe: tr('The solution turns a slightly deeper yellow as `I3^-` forms.', '生成 `I3^-`，溶液的黃色稍微變深。'),
    },
    {
      title: tr('Add 1 mL of starch indicator to flask B', '在錐形瓶 B 中加入 1 mL 澱粉指示劑'),
      detail: tr('This solution is already paler than straw, so the starch can go in straight away.', '這份溶液的顏色本來就比淡黃色還淺，所以可以直接加入澱粉。'),
      action: { type: 'add', reagent: 'starch', to: 'flaskB', amount: '1 mL' },
      effects: [{ on: 'flaskB', set: { color: BLUE }, over: 0.7 }],
      observe: tr('The solution turns dark blue.', '溶液變成深藍色。'),
    },
    {
      title: tr('Titrate flask B with 0.00500 M thiosulfate to the end point', '用 0.00500 M 硫代硫酸鈉滴定錐形瓶 B 至終點'),
      detail: tr('The titrant is ten times more dilute than the one used for flask A. Add it dropwise near the end, until one drop removes the blue colour.', '這份滴定液的濃度是錐形瓶 A 所用的十分之一。接近終點時要逐滴加入，直到一滴使藍色消失。'),
      action: {
        type: 'titrate', burette: 'burB', flask: 'flaskB',
        model: { kind: 'custom', veq: VEQ_AQ },
        indicator: { by: 'fraction', stops: [{ at: 0, color: BLUE }, { at: 0.85, color: BLUE }, { at: 0.97, color: 'rgba(60,76,156,0.78)' }, { at: 1, color: C.water }, { at: 1.3, color: C.water }] },
        recordAs: tr('Titre, aqueous layer', '滴定體積（水層）'),
      },
      observe: tr('The blue colour disappears sharply, leaving a colourless solution.', '藍色突然消失，溶液變成無色。'),
    },
    {
      title: tr('Calculate the iodine concentration in the cyclohexane layer', '計算環己烷層中碘的濃度'),
      action: {
        type: 'input',
        prompt: tr('Use your titre for flask A: 10.0 mL of the organic layer against 0.0500 M thiosulfate. What is `[I2]` in the cyclohexane layer?', '利用錐形瓶 A 的滴定體積：10.0 mL 有機層以 0.0500 M 硫代硫酸鈉滴定。環己烷層中的 `[I2]` 是多少？'),
        answer: cOrg,
        tolerance: 0.02,
        unit: 'mol dm^-3',
        solution: tr('Moles of thiosulfate = 0.0500 × titre ÷ 1000. Each `I2` reacts with two `S2O3^2-`, so moles of iodine are half of that. `[I2]` = moles ÷ 0.0100 dm³. For a titre of 15.25 mL: 7.63 × 10⁻⁴ mol of thiosulfate, 3.81 × 10⁻⁴ mol of iodine, 0.0381 mol dm⁻³.', '硫代硫酸鈉的莫耳數 = 0.0500 × 滴定體積 ÷ 1000。每個 `I2` 與兩個 `S2O3^2-` 反應，所以碘的莫耳數是它的一半。`[I2]` = 莫耳數 ÷ 0.0100 dm³。滴定體積為 15.25 mL 時：硫代硫酸鈉 7.63 × 10⁻⁴ mol，碘 3.81 × 10⁻⁴ mol，濃度 0.0381 mol dm⁻³。'),
      },
    },
    {
      title: tr('Calculate the partition coefficient', '計算分配係數'),
      detail: tr('First find `[I2]` in the aqueous layer in the same way, from 50.0 mL and the 0.00500 M thiosulfate. Then take the ratio.', '先用同樣的方法，由 50.0 mL 和 0.00500 M 硫代硫酸鈉求出水層中的 `[I2]`，再求兩者的比值。'),
      action: {
        type: 'input',
        prompt: tr('What is K_D = `[I2]`(cyclohexane) ÷ `[I2]`(water)?', 'K_D = `[I2]`(環己烷) ÷ `[I2]`(水) 是多少？'),
        answer: (d) => cOrg(d) / cAq(d),
        tolerance: 0.03,
        solution: tr('Aqueous layer: for a titre of 12.30 mL, moles of thiosulfate = 0.00500 × 12.30 ÷ 1000 = 6.15 × 10⁻⁵, moles of iodine = 3.08 × 10⁻⁵, `[I2]` = 3.08 × 10⁻⁵ ÷ 0.0500 = 6.15 × 10⁻⁴ mol dm⁻³. K_D = 0.0381 ÷ 6.15 × 10⁻⁴ = 62. It has no units.', '水層：滴定體積為 12.30 mL 時，硫代硫酸鈉的莫耳數 = 0.00500 × 12.30 ÷ 1000 = 6.15 × 10⁻⁵，碘的莫耳數 = 3.08 × 10⁻⁵，`[I2]` = 3.08 × 10⁻⁵ ÷ 0.0500 = 6.15 × 10⁻⁴ mol dm⁻³。K_D = 0.0381 ÷ 6.15 × 10⁻⁴ = 62，沒有單位。'),
      },
    },
    {
      title: tr('Predict the result of a second experiment', '預測另一次實驗的結果'),
      action: {
        type: 'choose',
        prompt: tr('Another group repeats the experiment at the same temperature but starts with half as much iodine. What should they find?', '另一組在相同溫度下重做這個實驗，但一開始只用一半的碘。他們應該會得到什麼結果？'),
        options: [
          tr('K_D about 31, because there is half as much iodine in the cyclohexane', 'K_D 約為 31，因為環己烷中的碘只有一半'),
          tr('K_D about 124, because a smaller share of the iodine reaches the water', 'K_D 約為 124，因為進入水層的碘所占的比例變小'),
          tr('K_D about 62 again: both concentrations are halved', 'K_D 仍約為 62：兩個濃度都減半'),
          tr('No iodine at all in the water, because cyclohexane holds on to small amounts completely', '水中完全沒有碘，因為量少時環己烷會把碘全部留住'),
        ],
        answer: 2,
        feedback: [tr('The concentration in the water falls in the same proportion, so the ratio does not change.', '水層中的濃度也以相同的比例下降，所以比值不變。'), tr('The share of iodine in each layer is fixed by K_D and the volumes, not by the total amount.', '碘在兩層中所占的比例由 K_D 和兩層的體積決定，與碘的總量無關。'), null, tr('Equilibrium is dynamic: some iodine always crosses into the water, however little there is.', '平衡是動態的：不論碘有多少，總會有一些進入水層。')],
      },
      explain: tr('A partition coefficient is an equilibrium constant, so at a given temperature it does not depend on the amounts used. This is why several small extractions remove more solute than one large one: each fresh portion of solvent takes the same fraction of what is left.', '分配係數是一種平衡常數，所以在固定溫度下，它與所用的量無關。這也是為什麼用少量溶劑分多次萃取，比一次用大量溶劑萃取能移走更多溶質：每一份新的溶劑都會帶走剩餘溶質中相同比例的量。'),
    },
  ],
  wrong: [
    { if: 'add:ki>sep', say: tr('Potassium iodide in the funnel would hold iodine in the water as triiodide and change the equilibrium you want to measure. It goes into the titration flasks.', '在分液漏斗中加入碘化鉀，會使碘以三碘離子的形式留在水中，改變你要測量的平衡。碘化鉀要加在滴定用的錐形瓶裡。') },
    { if: 'add:starch>sep', say: tr('Starch is the indicator for the titrations. Nothing but water and the iodine solution goes into the funnel.', '澱粉是滴定用的指示劑。分液漏斗中只能加入水和碘溶液。') },
    { if: 'add:starch>*', say: tr('Not yet. Starch goes in near the end of a titration, when the iodine colour has faded to pale straw.', '還不到時候。澱粉要在滴定接近終點、碘的顏色褪成淡黃色時才加入。') },
    { if: 'add:*>aq', say: tr('Nothing is added to the beaker: it only collects the aqueous layer.', '燒杯中不加任何東西：它只用來接水層。') },
    { if: 'use:pip10>*', say: tr('The 10 mL pipette is for the concentrated cyclohexane layer, which is still in the funnel.', '10 mL 吸量管是用來取濃度較高的環己烷層，它還在分液漏斗裡。') },
    { if: 'use:pip50>*', say: tr('The 50 mL pipette is for the dilute aqueous layer in the beaker.', '50 mL 吸量管是用來取燒杯中濃度較低的水層。') },
  ],
  summary: [
    tr('At equilibrium the ratio of the iodine concentrations in the two layers is constant at a given temperature: K_D = `[I2]`(org) ÷ `[I2]`(aq), about 62 for cyclohexane and water.', '達平衡時，碘在兩層中的濃度比在固定溫度下是常數：K_D = `[I2]`(org) ÷ `[I2]`(aq)；環己烷和水之間約為 62。'),
    tr('Vent a separating funnel often, remove the stopper before opening the tap, and check which layer is which.', '分液漏斗要經常洩壓；打開活栓前要先取下瓶塞；並且要確認哪一層是哪一種液體。'),
    tr('Iodine is titrated with thiosulfate in a 1 : 2 ratio. Potassium iodide brings it into the water as `I3^-`; starch goes in near the end.', '碘與硫代硫酸根以 1 : 2 的比例反應。碘化鉀使碘以 `I3^-` 的形式進入水層；澱粉在接近終點時才加入。'),
    tr('Match the aliquot and the titrant to the concentration: 10.0 mL and 0.0500 M for the organic layer, 50.0 mL and 0.00500 M for the aqueous layer.', '取樣體積和滴定液要配合濃度來選擇：有機層用 10.0 mL 和 0.0500 M，水層用 50.0 mL 和 0.00500 M。'),
    tr('Because K_D is constant, repeated extraction with small portions of solvent is more efficient than one large portion.', '因為 K_D 是常數，用少量溶劑分多次萃取，比一次用大量溶劑更有效率。'),
  ],
  cover: 4,
});
