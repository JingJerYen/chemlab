// @ts-check
// The lab screen: procedure on the left, bench and shelf in the middle, notebook on the right.
import { $, h, holdable, mount } from './dom.js';
import { Scene } from '../engine/scene.js';
import { Micro } from '../engine/micro.js';
import { Runner } from '../engine/runner.js';
import { fmtHTML, rich, zh } from '../engine/chem.js';
import { css } from '../engine/color.js';
import { hush, setMuted, sfx, unlock } from '../engine/audio.js';
import { drawGraph } from './graph.js';
import { hazardIcon, hazardName, icon, PPE_IDS, ppeIcon, ppeName, reagentIcon } from './icons.js';
import { reagentArt, toolArt } from './art.js';
import { H as BENCH_H, W as BENCH_W } from '../engine/scene.js';
import { store } from './store.js';
import { device } from './install.js';
import { FIELD_NAMES, LEVEL_NAMES } from '../registry.js';
import { tr } from '../lang.js';
import { setLive } from '../engine/live.js';

/**
 * @param {HTMLElement} root
 * @param {import('../types').Experiment} exp
 * @param {{resume?: number | import('../engine/runner.js').SavedRun | null, next?: import('../types').Experiment | null, onExit: () => void, onOpen: (id: string) => void}} opts
 *   resume: a step to begin at, or what was saved when this experiment was left
 */
export function openLab(root, exp, opts) {
  const ui = {
    mode: store.mode,
    /** @type {{kind: 'add' | 'use' | 'item', id: string, load?: string} | null} what is in the hand, and what that holds */
    armed: null,
    /** the thing on a shelf that the next move is about */
    next: '',
    /** @type {{tool: string, reagent: string} | null} a pipette being filled at the bench */
    drawing: null,
    /** @type {HTMLElement | null} the picked-up thing that follows a mouse */
    follow: null,
    tab: 'notebook',
    revealed: false,
    /**
     * What came of the last answer: right (true), wrong (false), shown on request (null), or not an answer at all
     * (undefined). `i` is the option it is about, or the number.
     * `stay`: how long it is there to be read, in seconds.
     * @type {{ok: boolean | null | undefined, i: any, text?: string, cost?: number, stay?: number} | null}
     */
    verdict: null,
    /** Options that turned out to be wrong. @type {Set<number>} */
    tried: new Set(),
    /** The number in the answer field, and whether it has been changed since it was marked wrong. */
    typed: '',
    retyped: false,
    /** @type {{text: string, explicit: boolean}[]} */
    hints: [],
    graphSeen: false,
    /** The briefing is over: from here on there is something to lose. */
    entered: false,
    /** The camera has closed in on where what is in the hand goes. */
    aimed: false,
    /** It is being dragged there right now: the picture must not move under the finger. */
    carried: false,
    /** @type {any} */
    toastTimer: 0,
    /** @type {any} */
    obsTimer: 0,
  };

  /* ------------------------------------------------------------ skeleton */
  const bench = /** @type {HTMLCanvasElement} */ (h('canvas.bench', { 'aria-label': tr('Lab bench', '實驗桌') }));
  const microCv = /** @type {HTMLCanvasElement} */ (h('canvas.micro-cv', { 'aria-label': tr('Particle view', '粒子示意圖') }));
  const graphCv = /** @type {HTMLCanvasElement} */ (h('canvas.graph-cv'));
  const el = {
    procHead: h('div.proc-head'),
    now: h('div.now'),
    coach: h('div.coach', { hidden: true }),
    benchList: h('div.bench-list', { role: 'group', 'aria-label': tr('Apparatus on the bench', '實驗桌上的器材') }),
    steps: h('ol.steps'),
    toast: h('div.toast', { role: 'status', 'aria-live': 'polite' }),
    obs: h('div.obs', { 'data-empty': tr('What you observe will appear here.', '觀察到的現象會顯示在這裡。') }),
    dock: h('div.dock'),
    shelf: h('div.bench-row'),
    railChem: h('div.rail.rail-chem', { role: 'group', 'aria-label': tr('Reagent shelf', '試劑架') }),
    railTool: h('div.rail.rail-tool', { role: 'group', 'aria-label': tr('Tool rack', '工具架') }),
    hand: h('div.inhand', { hidden: true }),
    guide: h('div.guide', { hidden: true, 'aria-live': 'polite' }),
    pads: h('div.bench-pads'),
    legend: h('div.legend'),
    caption: h('p.micro-caption'),
    tabs: h('div.tabs', { role: 'tablist' }),
    tabBody: h('div.tab-body'),
    overlay: h('div.overlay', { hidden: true }),
    score: h('span.score-pill'),
    modeBtn: h('div.seg'),
    soundBtn: h('button.icon-btn', { type: 'button' }),
    handBtn: h('button.icon-btn.hand', { type: 'button' }),
  };

  const top = h('header.topbar', null,
    h('button.icon-btn.back', { type: 'button', title: tr('Back to the catalog', '返回實驗目錄'), 'aria-label': tr('Back to the catalog', '返回實驗目錄'), html: icon('back'), onclick: () => opts.onExit() }),
    h('div.crumb', null,
      h('span.tile.small', null, exp.symbol),
      h('div.crumb-text', null, h('strong', null, exp.title), h('span', null, `${LEVEL_NAMES[exp.level]} · ${FIELD_NAMES[exp.field]}`))),
    h('div.top-actions', null,
      h('button.btn.ghost.drawer-btn', { type: 'button', onclick: () => drawer('proc') }, tr('Steps', '步驟')),
      h('button.btn.ghost.drawer-btn', { type: 'button', onclick: () => drawer('side') }, tr('Notes', '筆記')),
      el.score,
      el.modeBtn,
      el.handBtn,
      el.soundBtn,
      h('button.icon-btn', { type: 'button', title: tr('How the bench works', '實驗桌操作說明'), 'aria-label': tr('How the bench works', '實驗桌操作說明'), html: icon('help'), onclick: () => showCoach() }),
      h('button.btn.ghost', { type: 'button', html: icon('restart', 16) + `<span>${tr('Restart', '重新開始')}</span>`, onclick: () => restart() })));

  const main = h('main.lab', null,
    h('aside.proc', null, el.procHead, el.steps),
    h('section.stage', null,
      el.now,
      h('div.bench-zone', null, mount(el.shelf, el.railChem, h('div.bench-wrap', null, bench, el.benchList, el.obs, el.hand, el.guide, el.pads, el.toast, el.coach), el.railTool)),
      el.dock),
    h('aside.side', null,
      h('section.book', null, el.tabs, el.tabBody)));
  const particles = h('div.micro', null, microCv, el.legend, el.caption);

  /* On a phone the bench is worked in landscape; held upright, the screen only asks to be turned. */
  const rotate = h('div.rotate', null,
    h('div.rotate-art', { html: '<svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true"><rect x="18" y="24" width="50" height="92" rx="8" fill="none" stroke="#5d7083" stroke-width="3" stroke-dasharray="6 6"/><rect x="46" y="82" width="92" height="50" rx="8" fill="#1d2b36" stroke="#e7eef2" stroke-width="3"/><path d="M84 30a44 44 0 0 1 40 36" fill="none" stroke="#ff8fc4" stroke-width="3" stroke-linecap="round"/><path d="M116 58l8 9 8-10" fill="none" stroke="#ff8fc4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' }),
    h('h2', null, tr('Turn your phone sideways', '請把手機轉成橫向')),
    h('p', null, tr('The bench needs the width of the screen for the apparatus, the reagents and the controls. Your progress is kept.', '實驗桌需要橫向的空間，才能把器材、試劑和操作按鈕放在同一個畫面裡。進度不會消失。')),
    // an iPhone does not let a page turn the screen; what keeps it from turning is a switch of its own
    device.os === 'iphone'
      ? h('p.rotate-lock', { html: `<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="M5.200 6.300A9 9 0 1 1 3 12M5.200 2.800v3.700h3.700"/><rect x="8.300" y="11" width="7.400" height="5.600" rx="1.300" fill="currentColor" stroke="none"/><path d="M9.900 11V9.700a2.100 2.100 0 0 1 4.200 0V11"/></svg><span>${tr('Nothing happens when you turn it? Open Control Centre and switch off the orientation lock.', '轉了沒反應？打開控制中心，關掉「直向鎖定」。')}</span>` })
      : h('button.btn.primary', { type: 'button', onclick: () => goLandscape() }, tr('Go full screen, sideways', '全螢幕並轉成橫向')),
    h('button.btn.ghost', { type: 'button', onclick: () => opts.onExit() }, tr('Back to the catalog', '返回實驗目錄')));

  mount(root, top, main, el.overlay, rotate);
  root.className = 'app lab-screen';

  /**
   * On a phone, going into the lab takes the whole screen: the browser's bars and the system's status bar
   * go away, and where the browser allows it the screen is held sideways. Needs the tap it is called from.
   */
  function phoneFull() {
    const de = document.documentElement;
    const phone = matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) <= 600;
    const app = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    if (!phone || app || document.fullscreenElement || !de.requestFullscreen) return;
    de.requestFullscreen({ navigationUI: 'hide' }).then(() => /** @type {any} */ (window.screen.orientation).lock('landscape')).catch(() => { /* not allowed here: the lab works in the browser's own frame */ });
  }

  /** Show, at each end of a shelf, whether there is more of it to scroll to. */
  function railEdges(rail) {
    const box = /** @type {HTMLElement | null} */ (rail.querySelector('.rail-items'));
    if (!box) return;
    const row = el.shelf.classList.contains('strips');
    const at = row ? box.scrollLeft : box.scrollTop;
    const room = row ? box.scrollWidth - box.clientWidth : box.scrollHeight - box.clientHeight;
    rail.classList.toggle('more-before', at > 4);
    rail.classList.toggle('more-after', at < room - 4);
  }

  /** Bring a thing on a shelf into view without moving anything else. */
  function reveal(chip) {
    const box = /** @type {HTMLElement | null} */ (chip && chip.parentElement);
    if (!chip || !box) return;
    const c = chip.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (c.top < b.top) box.scrollTop -= b.top - c.top + 4;
    else if (c.bottom > b.bottom) box.scrollTop += c.bottom - b.bottom + 4;
    if (c.left < b.left) box.scrollLeft -= b.left - c.left + 4;
    else if (c.right > b.right) box.scrollLeft += c.right - b.right + 4;
  }

  /** Where the browser allows it (not on an iPhone), go full screen and hold the screen sideways. */
  async function goLandscape() {
    try {
      await document.documentElement.requestFullscreen();
      await /** @type {any} */ (screen.orientation).lock('landscape');
    } catch {
      toast('info', tr('This browser cannot turn the screen for you. Turn the phone by hand.', '這個瀏覽器不能替你轉動畫面，請直接把手機轉成橫向。'));
    }
  }

  /** Android's back gesture (or Esc) closes what lies over the bench, before it leaves the lab. @type {any} */
  let onBack = null;
  /** @param {(() => void) | null} close */
  function closesWithBack(close) {
    if (onBack) onBack.destroy();
    onBack = null;
    const Watcher = /** @type {any} */ (window).CloseWatcher;
    if (!close || !Watcher) return;
    onBack = new Watcher();
    onBack.onclose = () => {
      onBack = null;
      close();
    };
  }

  /** The step list and the notebook slide in over the bench when the screen is too small to keep them open. */
  function drawer(name) {
    const on = !!name && !root.classList.contains(`show-${name}`);
    const was = root.classList.contains('show-proc') || root.classList.contains('show-side');
    root.classList.remove('show-proc', 'show-side');
    if (on) root.classList.add(`show-${name}`);
    if (on || was) closesWithBack(on ? () => drawer('') : null);
    if (on && name === 'side') requestAnimationFrame(() => ui.tab === 'graph' && runner && runner.graph && drawGraph(graphCv, runner.graph));
    watchParticles();
  }
  bench.addEventListener('pointerdown', () => drawer(''));

  const micro = new Micro(microCv);

  /* On a short, wide screen the current step is shown in the top bar. */
  const compact = matchMedia('(orientation: landscape) and (max-height: 540px), (orientation: landscape) and (max-width: 960px)');
  const stage = /** @type {HTMLElement} */ (main.querySelector('.stage'));
  const placeNow = () => {
    if (compact.matches) top.insertBefore(el.now, top.querySelector('.top-actions'));
    else stage.prepend(el.now);
    drawer('');
  };
  placeNow();
  compact.addEventListener('change', placeNow);

  const scene = new Scene(bench);
  // a short screen gives less of itself to the air above the apparatus, and more to the apparatus
  const roomy = () => {
    scene.headroom = compact.matches ? 84 : 118;
    scene.resize();
  };
  roomy();
  compact.addEventListener('change', roomy);
  // whatever is worked by hand on the bench is the first touch that sound may start from
  scene.onTouch = unlock;
  /** @type {Runner} */
  let runner;

  /** The particles only move while somebody is looking at them. */
  function watchParticles() {
    if (ui.tab === 'particles' && (!compact.matches || root.classList.contains('show-side'))) micro.start();
    else micro.stop();
  }

  /* ------------------------------------------------------------ boot */
  /** What has been done stays on the device: a phone closes an app whenever it needs the room. */
  function keep() {
    if (ui.entered && runner.index > 0 && !runner.done) store.leave(exp.id, runner.save());
  }

  /** @param {number | import('../engine/runner.js').SavedRun} [at] */
  function boot(at = 0) {
    runner = new Runner(exp, scene, micro, { mode: ui.mode, handsOn: store.handsOn });
    // buttons left from an earlier run belong to things that are gone
    benchKey = padKey = '-';
    // texts on this screen that quote a measurement follow what this run really measured
    setLive(() => runner.values);
    runner
      .on('step', () => {
        ui.revealed = false;
        ui.verdict = null;
        ui.tried.clear();
        ui.typed = '';
        ui.retyped = false;
        ui.drawing = null;
        ui.hints = [];
        ui.aimed = false;
        disarm();
        clearPulse();
        renderProcedure();
        renderDock();
        renderPads();
        renderBenchList();
        // the hands are on the burette and the flask: nothing on the shelves is wanted
        root.classList.toggle('skilling', !!runner.session && runner.session.kind === 'titrate');
        if (runner.session && runner.session.kind === 'titrate') explain(runner.session);
        keep();
      })
      .on('stepdone', (entry) => {
        renderBook();
        showObservation(entry);
      })
      .on('toast', (t) => toast(t.kind, t.text))
      .on('score', () => {
        renderScore();
        keep();
      })
      .on('data', () => ui.tab === 'data' && renderBook())
      .on('graph', () => {
        if (!ui.graphSeen) {
          ui.graphSeen = true;
          ui.tab = 'graph';
          renderTabs();
          renderBook();
        } else if (ui.tab === 'graph') drawGraph(graphCv, runner.graph);
      })
      .on('busy', (b) => {
        root.classList.toggle('busy', b);
        // from here on the camera follows the work
        if (b) ui.aimed = false;
        renderGuide();
        renderPads();
      })
      .on('hint', (hn) => {
        ui.hints.push(hn);
        renderProcedure();
        keep();
      })
      .on('pulse', (ex) => {
        clearPulse();
        if (ex.shelf) $(`[data-chip="${ex.shelf}"]`, el.shelf)?.classList.add('pulse');
        if (ex.via) $(`[data-chip="${ex.via}"]`, el.shelf)?.classList.add('pulse');
        // what the hint points at may be further along the shelf
        reveal($(`[data-chip="${ex.via || ex.shelf}"]`, el.shelf));
      })
      .on('mistake', () => {
        bench.classList.remove('shake');
        void bench.offsetWidth;
        bench.classList.add('shake');
      })
      .on('skillopen', (s) => {
        ui.aimed = false;
        disarm();
        clearPulse();
        root.classList.add('skilling');
        // what the last step showed has been read by now, and lies over what is being worked
        el.obs.classList.remove('show');
        renderDock();
        renderPads();
        renderBenchList();
        explain(s);
      })
      .on('skill', () => renderPads())
      .on('skillclose', () => {
        root.classList.remove('skilling');
        renderDock();
        renderPads();
        renderBenchList();
      })
      .on('drawn', (sk) => {
        // the pipette comes out of the beaker full, and is in the hand again
        const d = ui.drawing;
        ui.drawing = null;
        if (!d) return;
        const tool = runner.tools.get(d.tool);
        const r = runner.reagents.get(d.reagent);
        ui.armed = { kind: 'use', id: d.tool, load: d.reagent };
        $(`[data-chip="${d.tool}"]`, el.shelf)?.classList.add('armed');
        root.classList.add('arming');
        showHand();
        renderGuide();
        const to = scene.nameOf(/** @type {any} */ (sk.a).to);
        if (tool && r) setTimeout(() => toast('info', tr(`The ${tool.name.toLowerCase()} holds the ${r.name}. Now click the ${to.toLowerCase()} to run it in.`, zh`${tool.name}吸好${r.name}了。現在點${to}，把它放進去。`)), 1400);
      })
      .on('titration', () => {
        renderPads();
        renderBenchList();
      })
      .on('timing', () => renderPads())
      .on('controls', () => updateControls())
      .on('attempt', (e) => {
        if (runner.step.action.type === 'choose') ui.tried.add(e.wrong);
        ui.retyped = false;
        ui.verdict = { ok: false, i: e.wrong, text: e.text, cost: e.cost };
        renderDock();
        showVerdict();
      })
      .on('answered', (e) => {
        ui.verdict = { ok: 'right' in e ? true : null, i: 'right' in e ? e.right : e.shown, text: e.text, stay: e.stay };
        // what the last step showed is over, and would lie over the next one
        el.obs.classList.remove('show');
        renderDock();
        showVerdict();
        /** @type {HTMLElement | null} */ ($('.go-on', el.dock))?.focus({ preventScroll: true });
      })
      .on('done', (res) => {
        store.complete(exp.id, res.score, res.stars);
        setTimeout(() => {
          showResults(res);
          renderDock();
        }, 900);
      });
    scene.onAction = (a) => {
      unlock();
      if (a.type === 'tap' && ui.armed) {
        const arm = ui.armed;
        disarm();
        if (arm.kind === 'item') runner.perform(arm.id === a.item ? a : { type: 'drag', item: arm.id, to: a.item, also: a.also });
        else if (arm.kind === 'add') deliver(arm.id, a.item, 'bottle', a.also);
        else if (arm.load) deliver(arm.load, a.item, runner.tools.get(arm.id)?.icon || '', a.also);
        else runner.perform({ type: 'use', tool: arm.id, on: a.item, also: a.also });
        return;
      }
      runner.perform(a);
    };
    micro.onCounts = renderLegend;
    scene.ambient = true;
    runner.start(at);
    scene.start();
    watchParticles();
    renderShelf();
    renderScore();
    renderTabs();
    renderBook();
    renderMode();
    renderSound();
    renderHand();
    el.caption.innerHTML = rich(exp.micro?.caption || tr('Each dot is a particle. Watch what collides and what forms.', '每個圓點代表一個粒子。觀察哪些粒子互相碰撞，又生成了什麼。'));
  }

  /** @param {number | import('../engine/runner.js').SavedRun} [at] */
  function restart(at = 0) {
    hideOverlay();
    endSession();
    root.classList.remove('skilling');
    ui.graphSeen = false;
    ui.tab = 'notebook';
    el.obs.classList.remove('show');
    el.obs.innerHTML = '';
    boot(at);
  }

  /** Take the experiment up where it was left. */
  function carryOn(run) {
    ui.entered = true;
    unlock();
    restart(run);
    sfx('ding');
    if (!store.coached) showCoach();
  }

  /* ------------------------------------------------------------ top bar */
  function renderScore() {
    el.score.innerHTML = `<span>${tr('Score', '分數')}</span><strong>${runner.score}</strong>`;
    el.score.classList.toggle('low', runner.score < 70);
  }

  function renderMode() {
    mount(el.modeBtn,
      ...[['practice', tr('Practice', '練習')], ['exam', tr('Exam', '測驗')]].map(([m, label]) =>
        h('button', {
          type: 'button', class: ui.mode === m ? 'on' : '', 'aria-pressed': String(ui.mode === m),
          title: m === 'exam' ? tr('Exam mode hides the instructions: you decide what comes next', '測驗模式會隱藏步驟說明：下一步該做什麼，由你自己決定') : tr('Practice mode shows every instruction', '練習模式會顯示每一步的說明'),
          onclick: () => {
            ui.mode = /** @type {any} */ (m);
            store.mode = ui.mode;
            runner.mode = ui.mode;
            renderMode();
            renderProcedure();
            renderDock(); // its tip names the kind of step, which exam mode must hide
            renderPads();
          },
        }, label)));
  }

  /** Stop whatever the student is holding (leaving, restarting). */
  function endSession() {
    const s = /** @type {any} */ (runner && runner.session);
    if (s && s.close) s.close();
    hush();
  }

  function renderHand() {
    const on = store.handsOn;
    el.handBtn.innerHTML = icon('hand');
    el.handBtn.classList.toggle('on', on);
    el.handBtn.title = on
      ? tr('Hands-on: you pour, drop, weigh and heat yourself, and it is graded. Click for one-click steps.', '實作模式：倒液、滴加、秤量和加熱都由你親手控制，並且計入評分。點一下改成一鍵完成。')
      : tr('Guided: each step is done with one click. Click to do the handling yourself.', '引導模式：每個步驟點一下就完成。點一下改成親手操作。');
    el.handBtn.setAttribute('aria-label', el.handBtn.title);
    el.handBtn.setAttribute('aria-pressed', String(on));
    el.handBtn.onclick = () => {
      store.handsOn = !store.handsOn;
      runner.handsOn = store.handsOn;
      renderHand();
      toast('info', store.handsOn
        ? tr('Hands-on technique is on: from the next step you control the pouring, dropping, weighing and heating.', '實作模式已開啟：從下一步開始，倒液、滴加、秤量和加熱都由你控制。')
        : tr('Hands-on technique is off: each step is done with one click.', '實作模式已關閉：每個步驟點一下就完成。'));
    };
  }

  function renderSound() {
    setMuted(store.muted);
    el.soundBtn.innerHTML = icon(store.muted ? 'mute' : 'sound');
    el.soundBtn.title = store.muted ? tr('Sound is off', '音效已關閉') : tr('Sound is on', '音效已開啟');
    el.soundBtn.setAttribute('aria-label', el.soundBtn.title);
    el.soundBtn.onclick = () => {
      store.muted = !store.muted;
      renderSound();
      if (!store.muted) {
        unlock();
        sfx('ding');
      }
    };
  }

  /* ------------------------------------------------------------ procedure */
  function chipFor(a) {
    if (a.type === 'add' && a.amount) return a.amount;
    return '';
  }

  function renderProcedure() {
    const steps = exp.steps;
    const i = runner.index;
    const total = steps.length;
    const doneAll = runner.done;
    mount(el.procHead,
      h('div.proc-title', null, h('h2', null, tr('Procedure', '實驗步驟')), h('span.count', null, doneAll ? tr('Complete', '已完成') : tr(`Step ${i + 1} of ${total}`, `第 ${i + 1} 步，共 ${total} 步`))),
      h('div.progress', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(doneAll ? total : i) },
        h('i', { style: { width: `${((doneAll ? total : i) / total) * 100}%` } })));
    const items = [];
    steps.forEach((st, n) => {
      if (n < i || doneAll) {
        const entry = runner.log.find((e) => e.index === n);
        items.push(h('li.step.done', null,
          h('span.num', { html: icon('check', 13) }),
          h('div.step-main', null,
            h('div.step-title', { html: rich(st.title) }),
            entry && entry.observe ? h('div.step-obs', { html: rich(entry.observe) }) : null)));
      } else if (n === i) {
        const hidden = ui.mode === 'exam' && !ui.revealed;
        const a = st.action;
        const custom = (st.hints || []).length;
        const used = ui.hints.length;
        const allShown = used > custom;
        const hintBtn = h('button.btn.hint', {
          type: 'button',
          html: icon('bulb', 15) + `<span>${used === 0 ? tr('Hint', '提示') : allShown ? tr('Show me again', '再看一次') : tr('Another hint', '再給一個提示')}</span>` + (allShown ? '' : `<em>−${used < custom ? 3 : 5}</em>`),
          onclick: () => {
            unlock();
            runner.hint();
          },
        });
        items.push(h('li.step.current', { 'aria-current': 'step' },
          h('span.num', null, String(n + 1)),
          h('div.step-main', null,
            hidden
              ? h('div.exam-box', null,
                  h('div.step-title', null, tr('What comes next?', '下一步是什麼？')),
                  h('p.step-detail', null, tr('Exam mode: carry out the next step from memory.', '測驗模式：憑記憶做出下一個步驟。')),
                  h('button.btn.ghost.small', { type: 'button', html: icon('eye', 14) + `<span>${tr('Show instruction', '顯示步驟說明')}</span><em>−2</em>`, onclick: () => { ui.revealed = true; runner.penalise(2); renderProcedure(); renderDock(); renderPads(); } }))
              : [
                  h('div.step-title', { html: rich(st.title) }),
                  chipFor(a) ? h('span.amount', null, chipFor(a)) : null,
                  st.detail ? h('p.step-detail', { html: rich(st.detail) }) : null,
                  st.safety ? h('p.step-safety', { html: icon('warn', 14) + `<span>${rich(st.safety)}</span>` }) : null,
                ],
            ui.hints.map((hn) => h('p.hint-text', { class: hn.explicit ? 'explicit' : '', html: icon('bulb', 14) + `<span>${rich(hn.text)}</span>` })),
            hintBtn)));
      } else if (ui.mode !== 'exam') {
        items.push(h('li.step.todo', null, h('span.num', null, String(n + 1)), h('div.step-main', null, h('div.step-title', { html: rich(st.title) }))));
      }
    });
    if (ui.mode === 'exam' && !doneAll && i < total - 1) items.push(h('li.step.todo.masked', null, h('span.num', null, '…'), h('div.step-main', null, h('div.step-title', null, tr(`${total - i - 1} more steps, hidden in exam mode`, `還有 ${total - i - 1} 個步驟，測驗模式下不顯示`)))));
    mount(el.steps, items);
    renderNow();
    const cur = $('.step.current', el.steps);
    if (cur) {
      const box = el.steps;
      const topOff = cur.offsetTop - box.offsetTop;
      if (topOff < box.scrollTop || topOff + cur.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: Math.max(0, topOff - 60), behavior: 'smooth' });
    }
  }

  // Compact "what to do now" strip, shown above the bench on narrow screens where the
  // procedure list sits below the fold.
  function renderNow() {
    const st = exp.steps[runner.index];
    if (runner.done || !st) {
      mount(el.now, h('div.now-text', null, h('span.count', null, tr('Complete', '已完成')), h('strong', null, tr('All steps done', '所有步驟都完成了'))));
      return;
    }
    const hidden = ui.mode === 'exam' && !ui.revealed;
    const last = ui.hints[ui.hints.length - 1];
    mount(el.now,
      h('div.now-text', null,
        h('span.count', null, tr(`Step ${runner.index + 1} of ${exp.steps.length}`, `第 ${runner.index + 1} 步，共 ${exp.steps.length} 步`)),
        h('strong', { html: hidden ? tr('What comes next?', '下一步是什麼？') : rich(st.title) }),
        last ? h('span.now-hint', { html: rich(last.text) }) : null),
      h('button.icon-btn', { type: 'button', title: tr('Hint', '提示'), 'aria-label': tr('Hint', '提示'), html: icon('bulb', 17), onclick: () => { unlock(); runner.hint(); } }));
  }

  /* ------------------------------------------------------------ feedback */
  // the next touch on the bench clears what the last one said, so that nothing lies over what is wanted next
  el.toast.parentElement?.addEventListener('pointerdown', () => {
    el.toast.classList.remove('show');
    el.obs.classList.remove('show');
    // back to the bench: the verdict on the last answer has been read
    if (runner?.proceed) runner.proceed();
  }, true);

  function toast(kind, text, ms = kind === 'bad' ? 2600 : 2000) {
    // a knob is worked at the foot of the picture: what is said goes to the top then
    const low = !!runner && !!runner.session && runner.session.kind === 'heat';
    el.toast.className = `toast show ${kind}${low ? ' high' : ''}`;
    el.toast.innerHTML = rich(text);
    clearTimeout(ui.toastTimer);
    // short: it lies over the bottom of the bench, where the next thing to pick up often is
    ui.toastTimer = setTimeout(() => el.toast.classList.remove('show'), ms);
  }

  /**
   * How something is worked stands under the bench. A phone has no room for that: there it is said once for
   * each kind of operation, over the bench, until the bench is touched. (The hint button says it again.)
   * @param {any} s a skill or a titration
   */
  function explain(s) {
    const kind = [s.kind, s.how, s.pipette && 'pipette', s.lower && 'tap', s.drops && 'drops'].filter(Boolean).join('-');
    if (!s.benchTip || !compact.matches || !store.first(kind)) return;
    toast('info', s.benchTip, 7000);
  }

  function showObservation(entry) {
    if (!entry.observe && !entry.equations.length) return;
    el.obs.innerHTML =
      (entry.observe ? `<div class="obs-line">${icon('eye', 15)}<span>${rich(entry.observe)}</span></div>` : '') +
      entry.equations.map((q) => `<div class="eq">${fmtHTML(q)}</div>`).join('') +
      // (the reason for an answer has just been read beside the question)
      (entry.explain && !ui.verdict ? `<div class="obs-why">${rich(entry.explain)}</div>` : '');
    el.obs.classList.add('show');
    el.obs.scrollTop = 0;
    clearTimeout(ui.obsTimer);
    ui.obsTimer = setTimeout(() => el.obs.classList.remove('show'), 9000);
  }

  /* ------------------------------------------------------------ shelf */
  /** The shelves are narrow on a phone: a long name may be broken there, where a chemist would. @param {string} name */
  const breakable = (name) => name.replace(/(phenol|thymol|hydrogen|dichloro)(?=phthalein|carbonate|methane)/gi, '$1\u00AD').replace(/([a-z]{5})(?=\([IVX]+\))/g, '$1\u200B');

  /** The reagents and tools stand beside the bench as things to pick up, not as a list to choose from. */
  function renderShelf() {
    const chems = exp.reagents.map((r) =>
      h('button.chip', { type: 'button', dataset: { chip: r.id, kind: 'add' }, title: [r.name, r.formula, r.conc].filter(Boolean).join(tr(', ', '，')) },
        h('span.chip-art', { html: reagentArt(r) }),
        h('span.chip-text', null,
          h('strong', null, breakable(r.name)),
          r.conc ? h('small', null, r.conc) : null),
        r.hazards && r.hazards.length ? h('span.chip-haz', { html: r.hazards.slice(0, 2).map(hazardIcon).join('') }) : null));
    const tools = [...runner.tools.values()].map((t) =>
      h('button.chip.tool', { type: 'button', dataset: { chip: t.id, kind: 'use' }, title: t.name },
        h('span.chip-art', { html: toolArt(t.icon) }),
        h('span.chip-text', null, h('strong', null, t.name))));
    mount(el.railChem, h('h3', null, tr('Reagents', '試劑架')), h('div.rail-items', null, chems));
    mount(el.railTool, h('h3', null, tr('Tools', '工具架')), h('div.rail-items', null, tools));
    el.railChem.hidden = !chems.length;
    el.railTool.hidden = !tools.length;
    for (const chip of el.shelf.querySelectorAll('.chip')) bindChip(/** @type {HTMLElement} */ (chip));
    for (const rail of [el.railChem, el.railTool]) rail.querySelector('.rail-items')?.addEventListener('scroll', () => railEdges(rail), { passive: true });
    fitRails();
  }

  /**
   * The shelf and the rack stand at the sides of a wide bench, in one or two columns, and run along the top
   * and bottom of a tall one: whichever leaves the apparatus larger.
   */
  function fitRails() {
    const rails = [el.railChem, el.railTool].filter((r) => !r.hidden && r.offsetParent && r.querySelector('.rail-items'));
    // a page that scrolls gives the bench no height to weigh against: the shelf and the rack run across
    if (!compact.matches && matchMedia('(max-width: 860px)').matches) return void (el.shelf.classList.add('strips'), scene.resize());
    const W = el.shelf.clientWidth;
    const H = el.shelf.clientHeight;
    if (rails.length && W && H) {
      for (const rail of rails) rail.style.removeProperty('--slot-w');
      const cs = getComputedStyle(rails[0]);
      const sw = parseFloat(cs.getPropertyValue('--slot-w')) || 94;
      const sh = parseFloat(cs.getPropertyValue('--slot-h')) || 116;
      const count = (rail) => rail.querySelector('.rail-items')?.childElementCount || 0;
      const head = (rail) => /** @type {HTMLElement} */ (rail.firstElementChild).offsetHeight || 26;
      // beside the bench each is one narrow column that scrolls: the bench keeps the width
      const cols = (_rail) => 1;
      const beside = Math.min((W - rails.reduce((a, r) => a + cols(r) * sw + 8, 0)) / BENCH_W, H / BENCH_H);
      const along = Math.min(W / BENCH_W, (H - rails.length * (sh + 6)) / BENCH_H);
      // (the shelves stay where they are while the panel grows and shrinks with what came of an answer)
      const strips = ui.verdict ? el.shelf.classList.contains('strips') : along > beside * 1.05;
      el.shelf.classList.toggle('strips', strips);
      for (const rail of rails) {
        const box = /** @type {HTMLElement} */ (rail.querySelector('.rail-items'));
        box.style.gridTemplateColumns = strips ? '' : `repeat(${cols(rail)}, var(--slot-w))`;
        // along the top or bottom, a long row of things closes up until all of it shows
        if (strips) rail.style.setProperty('--slot-w', `${Math.max(56, Math.min(sw, Math.floor((W - 40) / Math.max(1, count(rail)))))}px`);
      }
    }
    scene.resize();
    if (ui.next) reveal($(`[data-chip="${ui.next}"]`, el.shelf));
    for (const rail of [el.railChem, el.railTool]) railEdges(rail);
  }

  /**
   * Keyboard route to the bench: one button for everything that can be taken hold of (held with the space
   * bar, turned with the arrow keys) and one per piece of apparatus, visible only while they have focus.
   * Choose a chemical or tool on the shelf, then an item here. Choosing glassware first picks it up
   * (choose where it goes next); choosing the same item twice operates it.
   */
  function renderBenchList() {
    const busy = !!(runner.session && runner.session.skill);
    const ids = busy ? [] : [...scene.items.values()].filter((it) => it.kind.role !== 'link' && it.s.visible >= 0.5).map((it) => it.id);
    const grips = scene.grips;
    const key = [...grips.map((q) => q.id), '', ...ids].join('|') + runner.index;
    if (key === benchKey) return;
    benchKey = key;
    mount(el.benchList,
      grips.map((q) => {
        const press = () => {
          unlock();
          if (q.key) q.key();
          else q.press();
        };
        return h('button.grip', { type: 'button', ...holdable(press, () => !q.key && q.release && q.release(), q.nudge ? (by) => q.nudge && q.nudge(by) : undefined) }, q.name);
      }),
      ids.map((id) =>
        h('button', {
          type: 'button',
          onclick: () => {
            unlock();
            if (ui.armed) {
              const arm = ui.armed;
              disarm();
              if (arm.kind === 'item') runner.perform(arm.id === id ? { type: 'tap', item: id } : { type: 'drag', item: arm.id, to: id });
              else if (arm.kind === 'add') deliver(arm.id, id, 'bottle');
              else if (arm.load) deliver(arm.load, id, runner.tools.get(arm.id)?.icon || '');
              else runner.perform({ type: 'use', tool: arm.id, on: id });
            } else if (scene.item(id)?.kind.movable) {
              ui.armed = { kind: 'item', id };
              toast('info', tr(`Holding the ${scene.nameOf(id).toLowerCase()}. Choose where it goes, or choose it again to operate it.`, zh`已拿起${scene.nameOf(id)}。選擇要把它放到哪裡，或再選一次來操作它。`));
            } else runner.perform({ type: 'tap', item: id });
          },
        }, scene.nameOf(id))));
  }
  let benchKey = '';

  /* ------------------------------------------------------------ the corner of the bench */
  /** What is decided rather than done by hand: a result to record, a wait to start, the stopwatch. */
  function renderPads() {
    /** @type {{id: string, label: string, run: () => void, primary?: boolean}[]} */
    let list = [];
    const s = /** @type {any} */ (runner.session);
    const a = /** @type {any} */ (runner.done || !runner.step ? {} : runner.step.action);
    const timing = !runner.done && s && s.kind === 'timing' ? s : null;
    if (runner.done) list = [];
    else if (s && s.pads) list = s.pads;
    else if (a.type === 'wait' && !runner.busy) list = [{ id: 'wait', label: a.label, run: () => runner.doWait(), primary: true }];
    const hidden = ui.mode === 'exam' && !ui.revealed;
    const key = timing ? `watch:${timing.state}:${runner.index}:${hidden}` : list.map((p) => `${p.id}:${p.label}`).join('|');
    if (key === padKey) return;
    padKey = key;
    if (timing) {
      const { state } = timing;
      const auto = !!a.auto;
      const label = state === 'idle' ? (auto ? tr('Start logging', '開始記錄') : tr('Start', '開始')) : state === 'done' ? tr('Recorded', '已記錄') : auto ? tr('Logging…', '記錄中…') : tr('Stop', '停止');
      mount(el.pads,
        hidden ? null : h('p.pad-note', { html: rich(a.prompt) }),
        h(`button.watch.${state}`, {
          type: 'button', disabled: state === 'done' || (state === 'running' && auto),
          // the moment counts: it goes on touch, not when the finger lifts
          ...holdable(() => {
            unlock();
            if (state === 'idle') timing.start();
            else timing.stop();
          }),
        }, h('strong', { id: 'stopwatch' }, fmtClock(timing.sim)), h('span', null, label)));
      tickClock(timing);
      return;
    }
    mount(el.pads, list.map((p) => h(`button.pad${p.primary ? '.primary' : ''}`, {
      type: 'button', dataset: { pad: p.id }, html: (p.id === 'wait' ? icon(runner.swirls ? 'hand' : 'clock', 18) : '') + `<span>${rich(p.label)}</span>`,
      onclick: () => {
        unlock();
        p.run();
      },
    })));
  }
  let padKey = '';

  /**
   * Put a reagent into a piece of apparatus with whatever it was taken in. The right reagent in the right
   * place by the wrong means is stopped here, and told why; everything else is the runner's to judge.
   * @param {string} reagent
   * @param {string} to
   * @param {string} used 'bottle', or the icon of the tool that carried it
   * @param {string[]} [also]
   */
  function deliver(reagent, to, used, also) {
    const a = /** @type {any} */ (!runner.done && exp.steps[runner.index] ? exp.steps[runner.index].action : null);
    if (a && a.type === 'add' && a.reagent === reagent && a.to === to && !runner.busy) {
      const need = runner.viaOf(a);
      if (need !== used) {
        const r = runner.reagents.get(reagent);
        const t = runner.carrierOf(a);
        const name = r ? r.name : reagent;
        const tool = t ? t.name : '';
        const mine = [...runner.tools.values()].find((x) => x.icon === used)?.name || '';
        sfx('click');
        toast('warn', need === 'bottle'
          ? tr(`This much goes in straight from the bottle. Put the ${mine.toLowerCase()} back and take the bottle itself.`, zh`這個量要直接從瓶子倒進去。把${mine}放回去，直接拿試劑瓶。`)
          : used === 'bottle'
            ? tr(`Not straight from the stock bottle. Take the ${tool.toLowerCase()} from the rack, click the ${name} bottle to take some, then add it.`, zh`不要拿整瓶直接倒。先從工具架拿${tool}，點${name}的瓶子取用，再加進去。`)
            : tr(`The ${mine.toLowerCase()} is the wrong tool for this amount. Use the ${tool.toLowerCase()}.`, zh`這個量不適合用${mine}，改用${tool}。`));
        return;
      }
    }
    runner.perform({ type: 'add', reagent, to, also });
  }

  /** Fill the tool in the hand from a bottle on the shelf. */
  function load(tool, reagentId, chip) {
    const arm = ui.armed;
    const r = runner.reagents.get(reagentId);
    if (!arm || !r) return;
    if (arm.load) {
      const had = runner.reagents.get(arm.load);
      return void toast('warn', arm.load === reagentId
        ? tr(`The ${tool.name.toLowerCase()} is already full. Click the apparatus it goes into.`, zh`${tool.name}已經取好了。點一下要加入的器材。`)
        : tr(`The ${tool.name.toLowerCase()} still has ${had ? had.name : 'something'} in it. Dipping it in another bottle would contaminate the stock: use it or put it back first.`, zh`${tool.name}裡還有${had ? had.name : '別的藥品'}，再伸進另一瓶會污染整瓶試劑。先用掉或放回去。`));
    }
    const wet = r.form !== 'powder' && r.form !== 'solid';
    if ((runner.carries(tool) === 'wet') !== wet) {
      return void toast('warn', wet
        ? tr(`A ${tool.name.toLowerCase()} cannot pick up a liquid.`, zh`${tool.name}不能用來取液體。`)
        : tr(`A ${tool.name.toLowerCase()} cannot pick up a solid.`, zh`${tool.name}不能用來取固體。`));
    }
    // a pipette is filled to its mark at a beaker of the stock, by hand, before it goes anywhere
    const drawing = tool.icon === 'pipette' ? runner.draw(reagentId) : false;
    if (drawing === 'open') {
      ui.drawing = { tool: tool.id, reagent: reagentId };
      toast('info', tr(`A little ${r.name} is poured out into a clean beaker on the bench. Draw it up to the mark there.`, zh`先把一些${r.name}倒進桌上的乾淨小燒杯。吸量管從那裡吸到刻度線。`));
      return;
    }
    arm.load = reagentId;
    sfx(wet ? 'drop' : 'click');
    const dip = h('span.dip', { html: toolArt(tool.icon) });
    chip.append(dip);
    setTimeout(() => dip.remove(), 720);
    showHand();
    renderGuide();
    toast('info', tr(`${r.name} is in the ${tool.name.toLowerCase()}. Now click the apparatus it goes into.`, zh`${tool.name}取了${r.name}。現在點一下要加入的器材。`));
  }

  /** What is in the hand, and what is in that. */
  function showHand() {
    const arm = ui.armed;
    if (!arm) return;
    const tool = arm.kind === 'use' ? runner.tools.get(arm.id) : null;
    const r = runner.reagents.get(arm.kind === 'add' ? arm.id : arm.load || '');
    const art = tool ? toolArt(tool.icon, arm.load && r ? r.color : undefined) : r ? reagentArt(r) : '';
    const name = tool ? (arm.load && r ? `${tool.name} · ${r.name}` : tool.name) : r ? r.name : '';
    mount(el.hand,
      h('span.hand-art', { html: art }),
      h('span.hand-text', null, h('small', null, tr('In hand', '手上')), h('strong', null, name)),
      h('button', { type: 'button', title: tr('Put it back', '放回去'), 'aria-label': tr('Put it back', '放回去'), onclick: () => disarm() }, '×'));
    el.hand.hidden = false;
    if (ui.follow) mount(ui.follow, h('span.chip-art', { html: art }));
  }

  /**
   * With the right thing in the hand, the camera closes in on where it goes, so that there is something to aim
   * at on a small screen. Putting it back shows the whole bench again.
   * @param {boolean} on
   */
  function aim(on) {
    if (on === ui.aimed || ui.carried) return;
    ui.aimed = on;
    runner.look(on ? runner.itemsOf(runner.step, true) : null);
  }

  /** Under the bench picture: the moves that make up adding a reagent, and which one comes next. */
  function renderGuide() {
    const a = /** @type {any} */ (runner && !runner.done && exp.steps[runner.index] ? exp.steps[runner.index].action : null);
    const told = !!a && !(ui.mode === 'exam' && !ui.revealed) && !runner.session && !runner.busy;
    const show = told && a.type === 'add';
    el.guide.hidden = !show;
    ui.next = '';
    if (runner && !show) aim(told && a.type === 'use' && !!ui.armed && ui.armed.kind === 'use' && ui.armed.id === a.tool);
    // over the bench on a phone, where there is nothing else; with the advice under the bench otherwise
    const wrap = /** @type {HTMLElement} */ (el.toast.parentElement);
    if (compact.matches) {
      if (el.guide.parentElement !== wrap) wrap.insertBefore(el.guide, el.toast);
    } else if (el.dock.firstElementChild !== el.guide) el.dock.prepend(el.guide);
    if (!show) return;
    const t = runner.carrierOf(a);
    const r = runner.reagents.get(a.reagent);
    const rn = r ? r.name : a.reagent;
    const to = scene.nameOf(a.to);
    const arm = ui.armed;
    const at = t
      ? (arm && arm.kind === 'use' && arm.id === t.id ? (arm.load === a.reagent ? 2 : 1) : 0)
      : (arm && arm.kind === 'add' && arm.id === a.reagent ? 1 : 0);
    const parts = t
      ? [tr(`Take the ${t.name.toLowerCase()}`, zh`拿${t.name}`),
        t.icon === 'pipette' && runner.handsOn ? tr(`Click the ${rn} bottle and draw up to the mark`, zh`點${rn}的瓶子，吸到刻度線`) : tr(`Click the ${rn} bottle`, zh`點${rn}的瓶子`),
        tr(`Click the ${to.toLowerCase()}`, zh`點${to}`)]
      : [tr(`Take the ${rn} bottle`, zh`拿${rn}的瓶子`), tr(`Click the ${to.toLowerCase()}`, zh`點${to}`)];
    mount(el.guide, parts.map((p, i) => h('span', { class: i < at ? 'done' : i === at ? 'on' : '' }, h('b', null, String(i + 1)), p)));
    aim(at === parts.length - 1);
    // the thing the next move is about is scrolled into view on its shelf
    const next = t ? (at === 0 ? t.id : at === 1 ? a.reagent : '') : at === 0 ? a.reagent : '';
    ui.next = next;
    if (next) reveal($(`[data-chip="${next}"]`, el.shelf));
  }

  function disarm() {
    ui.armed = null;
    renderGuide();
    el.hand.hidden = true;
    if (ui.follow) ui.follow.remove();
    ui.follow = null;
    scene.dropHover = null;
    for (const c of el.shelf.querySelectorAll('.chip.armed')) c.classList.remove('armed');
    root.classList.remove('arming');
  }

  function clearPulse() {
    for (const c of el.shelf.querySelectorAll('.chip.pulse')) c.classList.remove('pulse');
  }

  /** Shelf chips can be dragged onto the bench, or clicked and then applied with a click on the bench. */
  function bindChip(chip) {
    const kind = /** @type {'add' | 'use'} */ (chip.dataset.kind);
    const id = /** @type {string} */ (chip.dataset.chip);
    /** @type {{x: number, y: number, ghost: HTMLElement | null, moved: boolean, load?: string | null} | null} */
    let drag = null;
    chip.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      unlock();
      drag = { x: e.clientX, y: e.clientY, ghost: null, moved: false };
      try { chip.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    });
    chip.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) {
        drag.moved = true;
        drag.load = ui.armed && ui.armed.kind === 'use' && ui.armed.id === id ? ui.armed.load || null : null;
        ui.carried = true;
        disarm();
        drag.ghost = /** @type {HTMLElement} */ (chip.cloneNode(true));
        drag.ghost.classList.add('ghost');
        drag.ghost.classList.remove('pulse');
        document.body.append(drag.ghost);
        chip.classList.add('dragging');
      }
      if (drag.ghost) {
        drag.ghost.style.transform = `translate(${e.clientX - 26}px, ${e.clientY - 30}px)`;
        const it = runner.busy ? null : scene.itemAtClient(e.clientX, e.clientY);
        scene.dropHover = it ? it.id : null;
      }
    });
    const end = (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      try { chip.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      chip.classList.remove('dragging');
      scene.dropHover = null;
      if (d.ghost) d.ghost.remove();
      // what it was dropped on, before the picture is free to move again
      const [it, ...rest] = d.moved ? scene.itemsAtClient(e.clientX, e.clientY) : [];
      ui.carried = false;
      renderGuide();
      if (e.type === 'pointercancel') return;
      if (d.moved) {
        const also = rest.map((o) => o.id);
        const tool = kind === 'use' ? runner.tools.get(id) : null;
        const bottle = /** @type {HTMLElement | null} */ (!it && runner.carries(tool) ? document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-kind="add"]') : null);
        if (bottle) {
          // dropped on a bottle: it is in the hand, and full
          toggleArm();
          load(tool, bottle.dataset.chip || '', bottle);
        } else if (it && kind === 'add') deliver(id, it.id, 'bottle', also);
        else if (it && d.load && tool) deliver(d.load, it.id, tool.icon, also);
        else if (it) runner.perform({ type: 'use', tool: id, on: it.id, also });
      } else toggleArm(e);
    };
    /** @param {PointerEvent} [e] */
    const toggleArm = (e) => {
      const held = ui.armed && ui.armed.kind === 'use' ? runner.tools.get(ui.armed.id) : null;
      // with a dropper, a pipette, a cylinder or a spatula in the hand, a bottle is where it gets filled
      if (kind === 'add' && held && runner.carries(held)) return void load(held, id, chip);
      const was = ui.armed && ui.armed.id === id;
      disarm();
      if (was) return;
      ui.armed = { kind, id };
      chip.classList.add('armed');
      root.classList.add('arming');
      const name = chip.querySelector('strong')?.textContent;
      if (e && e.pointerType === 'mouse') {
        // with a mouse the thing itself travels with the pointer until it is used or put back
        ui.follow = h('div.chip.ghost');
        ui.follow.style.transform = `translate(${e.clientX - 24}px, ${e.clientY - 36}px)`;
        document.body.append(ui.follow);
      }
      showHand();
      renderGuide();
      const tool = kind === 'use' ? runner.tools.get(id) : null;
      toast('info', runner.carries(tool)
        ? tr(`Holding the ${(name || 'tool').toLowerCase()}. Click a bottle on the shelf to take some, or click apparatus to use it as it is.`, zh`拿著${name || '這件工具'}。點試劑架上的瓶子取用藥品；也可以直接點器材使用。`)
        : tr(
          `Now click the apparatus on the bench that should receive the ${name || 'item'}.`,
          kind === 'add' ? zh`現在點一下實驗桌上要加入${name || '這種藥品'}的器材。` : zh`現在點一下實驗桌上要使用${name || '這件工具'}的器材。`,
        ));
    };
    chip.addEventListener('pointerup', end);
    chip.addEventListener('pointercancel', end);
    // keyboard activation (Enter or Space) raises a click with no pointer events before it
    chip.addEventListener('click', (e) => {
      if (e.detail === 0) {
        unlock();
        toggleArm();
      }
    });
  }

  /* ------------------------------------------------------------ dock */
  const TIPS = {
    add: tr('Take what the reagent is measured with from the rack (dropper, pipette, measuring cylinder or spatula), click the bottle to take some, then click the apparatus it goes into.', '先從工具架拿取用的工具（滴管、吸量管、量筒或刮勺），點試劑瓶取用，再點要加入的器材。'),
    use: tr('Drag a tool from the shelf onto the apparatus.', '把工具從架上拖到器材上。'),
    tap: tr('Click a piece of apparatus on the bench to operate it.', '點一下實驗桌上的器材來操作它。'),
    measure: tr('Click an instrument on the bench to take its reading.', '點一下實驗桌上的儀器，讀取讀數。'),
    pour: tr('Drag one piece of glassware onto another to pour its contents in.', '把一件玻璃器材拖到另一件上，把裡面的東西倒進去。'),
    place: tr('Drag a piece of apparatus onto the place it should go.', '把器材拖到它該放的位置。'),
    wait: tr('Press the clock at the corner of the bench. The wait is compressed to a couple of seconds.', '按實驗桌角落的時鐘。等待的時間會壓縮成幾秒鐘。'),
    swirl: tr('Click the flask on the bench and swirl it by hand.', '點一下實驗桌上的錐形瓶，親手搖晃它。'),
    set: tr('Turn the knob or move the handle on the apparatus itself.', '直接轉動器材上的旋鈕，或拉動它的把手。'),
    timing: tr('Press the stopwatch at the corner of the bench to start it, and again to stop it.', '按實驗桌角落的碼錶開始計時，再按一次停止。'),
  };

  /** Right or wrong, and why, next to what was answered. */
  function verdictLine() {
    const v = /** @type {NonNullable<typeof ui.verdict>} */ (ui.verdict);
    const kind = v.ok ? 'right' : v.ok === false ? 'wrong' : v.ok === null ? 'shown' : 'note';
    const word = v.ok ? tr('Correct!', '答對了！') : v.ok === false ? tr('Not right.', '答錯了。') : v.ok === null ? tr('This is the answer.', '這是正確答案。') : '';
    if (v.ok || v.ok === null) {
      return h(`div.said.${kind}`, null,
        h('div.said-head', null, h('strong', { role: 'alert' }, word),
          v.text ? h('button.go-on', { type: 'button', html: `<span>${tr('Continue', '繼續')}</span>`, style: { animationDuration: `${v.stay}s` }, onclick: (e) => { e.currentTarget.disabled = true; runner.proceed?.(); } }) : null),
        v.text ? h('p', { html: rich(v.text) }) : null);
    }
    return h(`p.said.${kind}`, { role: 'alert', html: `${word ? `<strong>${word}</strong> ` : ''}${v.cost ? `<em>−${v.cost}</em> ` : ''}${v.text ? rich(v.text) : ''}` });
  }

  /** On a phone the question can be longer than the panel: what came of the answer has to be in sight, and the keys too. */
  function showVerdict() {
    if ($('.keypad', el.dock)) el.dock.scrollTop = el.dock.scrollHeight;
    $('.said', el.dock)?.scrollIntoView({ block: 'nearest' });
  }

  /**
   * Number keys for an answer, so that a phone does not have to bring up its own keyboard.
   * @param {HTMLInputElement} input
   */
  function keypad(input) {
    const press = (k) => {
      unlock();
      // like on a calculator: a digit after a result begins a new number, while the delete key goes on with the old one
      const fresh = ui.verdict?.ok === false && !ui.retyped && /^[\d.]$/.test(k);
      let v = fresh ? '' : input.value;
      const e = v.search(/e/i);
      const part = e < 0 ? v : v.slice(e + 1); // the part being typed: the number, or its power of ten
      if (k === 'back') v = v.slice(0, -1);
      else if (k === 'clear') v = '';
      else if (k === '.') { if (e < 0 && !v.includes('.')) v += /\d$/.test(v) ? '.' : '0.'; }
      else if (k === '-') v = part.startsWith('-') ? v.slice(0, v.length - part.length) + part.slice(1) : v.slice(0, v.length - part.length) + '-' + part;
      else if (k === 'e') { if (e < 0 && /\d/.test(v)) v += 'e'; }
      else if (v.length < 14) v += k;
      input.value = v;
      input.dispatchEvent(new Event('input'));
    };
    const key = (k, label, cls = '', name = '') => h(`button.key${cls}`, { type: 'button', 'aria-label': name || label, html: label, onclick: () => press(k) });
    return h('div.keypad', { role: 'group', 'aria-label': tr('Number keys', '數字鍵') },
      ...'12345'.split('').map((d) => key(d, d)),
      ...'67890'.split('').map((d) => key(d, d)),
      key('.', '.'),
      key('-', '±', '', tr('Change sign', '正負號')),
      key('e', '×10<sup>n</sup>', '.small', tr('Times ten to the power', '乘以 10 的次方')),
      key('back', '⌫', '.glyph', tr('Delete', '刪除')),
      key('clear', tr('Clear', '清除'), '.small'));
  }

  /** Sliders, for what has no knob of its own on the bench. */
  function controlsRow() {
    const defs = (exp.controls || []).filter((c) => !c.on);
    if (!defs.length) return null;
    return h('div.controls', null, defs.map((c) => {
      const out = h('output', { for: `ctl-${c.id}` }, `${runner.controls[c.id]}${c.unit ? ' ' + c.unit : ''}`);
      const input = /** @type {HTMLInputElement} */ (h('input', {
        type: 'range', id: `ctl-${c.id}`, min: c.min, max: c.max, step: c.step, value: runner.controls[c.id],
        oninput: () => {
          out.textContent = `${input.value}${c.unit ? ' ' + c.unit : ''}`;
          runner.setControl(c.id, Number(input.value), false);
        },
        onchange: () => runner.setControl(c.id, Number(input.value), true),
      }));
      return h('label.control', { for: `ctl-${c.id}` }, h('span', null, c.label), input, out);
    }));
  }

  function updateControls() {
    for (const c of exp.controls || []) {
      const input = /** @type {HTMLInputElement | null} */ ($(`#ctl-${c.id}`, el.dock));
      if (input && document.activeElement !== input) {
        input.value = String(runner.controls[c.id]);
        const out = input.parentElement?.querySelector('output');
        if (out) out.textContent = `${runner.controls[c.id]}${c.unit ? ' ' + c.unit : ''}`;
      }
    }
  }

  function renderDock() {
    fillDock();
    renderGuide();
    // more than a line of advice: on a small screen the controls take the place of the shelf and the rack
    const big = !!el.dock.querySelector('button, input, select, canvas, .skill');
    el.dock.classList.toggle('big', big);
    root.classList.toggle('dock-big', big);
    fitRails();
  }

  function fillDock() {
    if (runner.done) {
      mount(el.dock, h('p.tip', null, tr('Experiment complete.', '實驗完成。')));
      return;
    }
    const st = runner.step;
    const a = st.action;
    const hidden = ui.mode === 'exam' && !ui.revealed;
    if (runner.session && runner.session.benchTip) {
      // worked by hand on the drawing: no panel, the bench keeps its room
      mount(el.dock, h('p.tip', null, runner.session.benchTip));
      return;
    }
    const parts = [];
    const ctr = controlsRow();
    if (ctr) parts.push(ctr);
    switch (a.type) {
      case 'choose': {
        const { ok, i: said } = ui.verdict || {};
        const over = !!ui.verdict && ok !== false;
        parts.push(h('div.question', null,
          h('p.q-prompt', { html: rich(a.prompt) }),
          h('div.options', null, a.options.map((o, i) => {
            const wrong = ui.tried.has(i);
            const right = over && i === said;
            // what matters now is the answer and the reason
            if (over && !right) return null;
            const mark = wrong ? icon('close', 14) : right ? icon('check', 14) : 'ABCDEF'[i];
            return h('div.answer', null,
              h(`button.btn.option${wrong ? '.wrong' : right ? (ok ? '.right' : '.shown') : ''}`, {
                type: 'button', disabled: wrong || over, html: `<b>${mark}</b><span>${rich(o)}</span>`,
                onclick: () => { unlock(); runner.answer(i); },
              }),
              said === i ? verdictLine() : null);
          }))));
        break;
      }
      case 'input': {
        // on a touch screen the system keyboard would cover half the bench: a small keypad in the page does instead
        const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
        const { ok, i: said } = ui.verdict || {};
        const over = !!ui.verdict && ok !== false && ok !== undefined;
        const mark = ok === true ? '.right' : ok === null ? '.shown' : ok === false && !ui.retyped ? '.wrong' : '';
        const input = /** @type {HTMLInputElement} */ (h('input', { type: 'text', inputmode: touch ? 'none' : 'decimal', id: 'answer-input', autocomplete: 'off', placeholder: tr('Your answer', '你的答案'), 'aria-label': tr('Your answer', '你的答案'), value: ui.typed }));
        const box = h(`span.answer-box${mark}`, null, input, h('i', { html: ok === false ? icon('close', 16) : icon('check', 16) }));
        if (ok === null) input.value = String(Number(Number(said).toPrecision(4)));
        if (touch || over) input.readOnly = true;
        // what was wrong is no longer marked once it is being changed; the advice stays
        input.addEventListener('input', () => {
          ui.typed = input.value;
          ui.retyped = true;
          box.classList.remove('wrong');
          $('.said', el.dock)?.classList.replace('wrong', 'note');
        });
        const go = () => {
          unlock();
          if (over || runner.busy) return;
          const v = Number(input.value.replace(',', '.').replace(/[×x]\s*10\^?\s*(-?\d+)/i, 'e$1').replace(/\s/g, ''));
          ui.typed = input.value;
          if (input.value.trim() === '' || !Number.isFinite(v)) {
            ui.verdict = { ok: undefined, i: null, text: tr('Enter a number. Use e for powers of ten, for example 1.2e-3.', '請輸入數字。10 的次方用 e 表示，例如 1.2e-3。') };
            renderDock();
            return showVerdict();
          }
          runner.submit(v);
        };
        parts.push(h('form.question', { onsubmit: (e) => { e.preventDefault(); go(); } },
          h('p.q-prompt', { html: rich(a.prompt) }),
          h('div.answer-row', null, box, a.unit ? h('span.unit', { html: fmtHTML(a.unit) }) : null,
            over ? null : h('button.btn.primary', { type: 'submit' }, tr('Check', '檢查答案')),
            runner.attempts >= 2 && !over ? h('button.btn.ghost', { type: 'button', html: `<span>${tr('Show worked solution', '顯示詳解')}</span><em>−8</em>`, onclick: () => runner.reveal() }) : null),
          ui.verdict ? verdictLine() : null,
          touch && !over ? keypad(input) : null));
        break;
      }
      default:
        // in exam mode the tip must not give away what kind of step comes next
        parts.push(h('p.tip', null, ui.mode === 'exam' && !ui.revealed ? tr('Exam mode: carry out the next step on the bench from memory.', '測驗模式：憑記憶在實驗桌上做出下一個步驟。') : runner.swirls ? TIPS.swirl : TIPS[a.type] || ''));
    }
    mount(el.dock, parts);
    if (a.type === 'input') {
      const input = /** @type {HTMLInputElement | null} */ ($('#answer-input', el.dock));
      input?.focus({ preventScroll: true });
      // typing replaces a number that was wrong
      if (ui.typed && input && !input.readOnly) input.select();
    }
  }

  const fmtClock = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec - m * 60;
    return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`;
  };

  let clockRaf = 0;
  function tickClock(s) {
    cancelAnimationFrame(clockRaf);
    const loop = () => {
      const node = $('#stopwatch', el.pads);
      if (!node || runner.session !== s) return;
      node.textContent = fmtClock(Math.max(0, s.sim));
      if (s.state === 'running') clockRaf = requestAnimationFrame(loop);
    };
    loop();
  }

  /* ------------------------------------------------------------ particle view legend */
  function renderLegend(counts) {
    const def = micro.def;
    if (!def) {
      mount(el.legend);
      return;
    }
    mount(el.legend, Object.entries(def.species).filter(([k]) => counts[k]).map(([k, sp]) =>
      h('span.sp', null, h('i', { style: { background: css(sp.color) } }), h('span', { html: fmtHTML(sp.label) }), h('b', null, String(counts[k])))));
    if (def.caption) el.caption.innerHTML = rich(def.caption);
  }

  /* ------------------------------------------------------------ notebook */
  const TABS = [['notebook', tr('Notebook', '筆記')], ['data', tr('Data', '數據')], ['graph', tr('Graph', '圖表')], ['theory', tr('Theory', '原理')]];
  // what the particles are doing is there for whoever wants to look, and out of the way otherwise
  const hasParticles = !!exp.micro || exp.steps.some((st) => st.micro);
  if (hasParticles) TABS.push(['particles', tr('Particles', '粒子')]);

  function renderTabs() {
    mount(el.tabs, TABS.map(([id, label]) =>
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(ui.tab === id), class: ui.tab === id ? 'on' : '', onclick: () => { ui.tab = id; renderTabs(); renderBook(); } }, label)));
    watchParticles();
  }

  function renderBook() {
    const body = el.tabBody;
    if (ui.tab === 'notebook') {
      const log = runner.log;
      mount(body, log.length
        ? h('ol.log', null, log.slice().reverse().map((e) =>
            h('li', null,
              h('div.log-title', null, h('span', null, String(e.index + 1)), h('strong', { html: rich(e.title) })),
              e.observe ? h('p.log-obs', { html: rich(e.observe) }) : null,
              e.equations.map((q) => h('div.eq', { html: fmtHTML(q) })),
              e.explain ? h('p.log-why', { html: rich(e.explain) }) : null,
              e.note ? h('p.log-note', null, e.note) : null)))
        : h('p.empty', null, tr('Your observations and equations are written here as you work.', '做實驗時，你觀察到的現象和方程式會記在這裡。')));
    } else if (ui.tab === 'data') {
      mount(body, runner.data.length
        ? h('table.data', null,
            h('thead', null, h('tr', null, h('th', null, tr('Quantity', '項目')), h('th', null, tr('Value', '數值')))),
            h('tbody', null, runner.data.map((d) => h('tr', null, h('td', { html: rich(d.label) }), h('td.num', { html: `${typeof d.value === 'number' ? d.value : rich(String(d.value))}${d.unit ? ' <span class="u">' + fmtHTML(d.unit) + '</span>' : ''}` })))))
        : h('p.empty', null, tr('Measurements you take are recorded in this table.', '你量到的數據會記錄在這張表裡。')));
    } else if (ui.tab === 'graph') {
      if (runner.graph) {
        mount(body, graphCv);
        requestAnimationFrame(() => drawGraph(graphCv, runner.graph));
      } else mount(body, h('p.empty', null, tr('A graph appears here when the experiment produces plotted data.', '實驗得到可以作圖的數據時，圖表會顯示在這裡。')));
    } else if (ui.tab === 'particles') {
      if (particles.parentElement !== body) mount(body, particles);
    } else {
      mount(body, h('div.theory', null,
        h('h4', null, tr('Aim', '實驗目的')), h('p', { html: rich(exp.objective) }),
        h('h4', null, tr('Background', '背景知識')), exp.theory.map((p) => h('p', { html: rich(p) })),
        exp.equations && exp.equations.length ? [h('h4', null, tr('Key equations', '重要方程式')), exp.equations.map((q) => h('div.eq', { html: fmtHTML(q) }))] : null,
        h('h4', null, tr('Safety', '安全注意事項')), h('ul', null, exp.safety.map((s) => h('li', { html: rich(s) })))));
    }
  }

  /* ------------------------------------------------------------ overlays */
  function hideOverlay() {
    el.overlay.hidden = true;
    mount(el.overlay);
  }

  /** A short, dismissible guide to the gestures; shown on a student's first visit and from the ? button. */
  function showCoach() {
    const close = () => {
      el.coach.hidden = true;
      store.coached = true;
      closesWithBack(null);
    };
    const tip = (ic, title, text) => h('li', null, h('span.coach-ic', { html: icon(ic, 18) }), h('div', null, h('strong', null, title), h('span', null, text)));
    mount(el.coach,
      h('div.coach-card', { role: 'dialog', 'aria-label': tr('How the bench works', '實驗桌操作說明') },
        h('h3', null, tr('How the bench works', '實驗桌操作說明')),
        h('ul', null,
          tip('drop', tr('Add a chemical or use a tool', '加入藥品或使用工具'), tr('Drag it from the shelf onto the apparatus. Or click it, then click the apparatus.', '把它從架上拖到器材上。也可以先點它，再點器材。')),
          tip('hand', tr('Work the apparatus', '操作器材'), tr('Click taps, burners, balances and meters. Drag glassware to move it or to pour from it.', '活栓、本生燈、天平和儀表，點一下就能操作。玻璃器材可以拖曳：移到別處，或把裡面的東西倒出來。')),
          tip('star', tr('Your hands do the work', '親手操作'), tr('A bottle, a dropper, a burette tap, a gas knob: press, hold, drag or turn it right on the picture. It is graded: pour too fast and it splashes, add too much and the sample is spoiled. The hand button at the top switches this off.', '瓶子、滴管、滴定管活栓、瓦斯旋鈕，都直接在畫面上按、按住、拖曳或轉動。操作會計入評分：倒太快會濺出來，加太多樣品就報廢。頂端的手形按鈕可以關閉這個模式。')),
          tip('eye', tr('Look closer', '看近一點'), tr('The view closes in on whatever you are working on. Spread two fingers (or turn the wheel) to zoom in yourself, drag the empty bench to move around, and double-tap it to see everything again.', '操作哪個器材，畫面就會拉近到那裡。也可以自己用兩指張開（或轉動滑鼠滾輪）放大，拖曳空白處移動畫面，在空白處點兩下回到全景。')),
          tip('bulb', tr('Stuck?', '卡住了嗎？'), tr('Ask for a hint: a pink ring shows where to look. Hints cost a few marks, mistakes cost more.', '可以要提示：粉紅色的框線會標出該看的地方。用提示會扣幾分，做錯扣得更多。')),
          hasParticles ? tip('atom', tr('See the particles', '看看粒子'), tr('Open the Particles tab in the notebook to see what the atoms and ions are doing in the current step.', '打開筆記本裡的「粒子」分頁，可以看到目前這個步驟中，原子和離子發生了什麼變化。')) : null),
        h('button.btn.primary', { type: 'button', onclick: close }, tr('Got it', '知道了'))));
    drawer('');
    el.coach.hidden = false;
    closesWithBack(close);
    // (the button is at the end of the card: focusing it must not scroll the beginning out of sight)
    /** @type {HTMLElement | null} */ ($('button', el.coach))?.focus({ preventScroll: true });
  }

  function showIntro() {
    const required = new Set(exp.ppe || ['goggles', 'coat']);
    const chosen = new Set();
    const msg = h('p.ppe-msg', { role: 'status' });
    const ppe = h('div.ppe', null, PPE_IDS.map((id) =>
      h('button.ppe-item', {
        type: 'button', 'aria-pressed': 'false', html: ppeIcon(id) + `<span>${ppeName(id)}</span>`,
        onclick: (e) => {
          const b = /** @type {HTMLElement} */ (e.currentTarget);
          if (chosen.has(id)) chosen.delete(id);
          else chosen.add(id);
          b.setAttribute('aria-pressed', String(chosen.has(id)));
          b.classList.toggle('on', chosen.has(id));
          msg.textContent = '';
        },
      })));
    const enter = () => {
      unlock();
      const missing = [...required].filter((p) => !chosen.has(p));
      if (missing.length) {
        msg.textContent = tr(`Not ready yet. This experiment also needs: ${missing.map((m) => ppeName(m).toLowerCase()).join(', ')}.`, `還不能進實驗室。這個實驗還需要：${missing.map((m) => ppeName(m)).join('、')}。`);
        sfx('error');
        return;
      }
      hideOverlay();
      ui.entered = true;
      sfx('ding');
      if (!store.coached) showCoach();
    };
    const left = store.leftAt(exp);
    const hazards = [...new Set(exp.reagents.flatMap((r) => r.hazards || []))];
    mount(el.overlay, h('div.sheet.intro', { role: 'dialog', 'aria-modal': 'true', 'aria-label': tr(`Pre-lab briefing: ${exp.title}`, `實驗前說明：${exp.title}`) },
      h('div.sheet-head', null,
        h('span.tile', null, exp.symbol),
        h('div', null, h('p.eyebrow', null, tr(`Pre-lab briefing · ${LEVEL_NAMES[exp.level]} · about ${exp.minutes} min in a real lab`, `實驗前說明 · ${LEVEL_NAMES[exp.level]} · 實作約 ${exp.minutes} 分鐘`)), h('h1', null, exp.title))),
      left ? h('div.carry-on', null,
        h('div', null,
          h('strong', null, tr(`You stopped at step ${left.step + 1} of ${left.of}`, `你上次做到第 ${left.step + 1} 步，共 ${left.of} 步`)),
          h('span', null, tr('The bench, your notes and your score are as you left them.', '實驗桌、筆記和分數都保留著。'))),
        h('button.btn.carry-btn', { type: 'button', onclick: () => { phoneFull(); carryOn(left); } }, tr('Carry on', '接著做'))) : null,
      h('div.sheet-cols', null,
        h('div.sheet-col', null,
          h('h3', null, tr('Aim', '實驗目的')), h('p', { html: rich(exp.objective) }),
          h('h3', null, tr('Background', '背景知識')), exp.theory.slice(0, 2).map((p) => h('p', { html: rich(p) })),
          exp.equations && exp.equations.length ? h('div.eq', { html: fmtHTML(exp.equations[0]) }) : null,
          h('h3', null, tr('Chemicals', '藥品')),
          h('ul.chem-list', null, exp.reagents.map((r) =>
            h('li', null,
              h('span.chip-icon.tiny', { html: reagentIcon(r.form, r.color) }),
              h('span', { html: `<strong>${r.name}</strong>${r.conc ? ' · ' + r.conc : ''}` }),
              h('span.chip-haz', { html: (r.hazards || []).map(hazardIcon).join('') }))))),
        h('div.sheet-col', null,
          h('h3', null, tr('Safety', '安全注意事項')),
          h('ul.safety', null, exp.safety.map((s) => h('li', { html: rich(s) }))),
          hazards.length ? h('p.haz-key', { html: hazards.map((z) => `${hazardIcon(z)}<span>${hazardName(z)}</span>`).join('') }) : null,
          h('h3', null, tr('Put on your protective equipment', '穿戴防護裝備')),
          h('p.muted', null, tr('Choose what this experiment needs before you go in.', '進實驗室之前，先選出這個實驗需要的裝備。')),
          ppe, msg,
          h('button.btn.primary.big', { type: 'button', onclick: () => { phoneFull(); enter(); } }, tr('Enter the lab', '進入實驗室'))))));
    el.overlay.hidden = false;
  }

  /** How the hands-on operations went: the slips are listed, the clean ones only counted. */
  function techniqueReport() {
    const all = runner.technique;
    if (!all.length) return null;
    // an operation that had to be repeated appears once per attempt; the last attempt of each step is its result
    const steps = new Set(all.map((t) => t.step));
    const clean = [...steps].filter((i) => all.filter((t) => t.step === i).every((t) => t.grade === 'great')).length;
    const slips = all.filter((t) => t.grade !== 'great');
    return h('div.technique', null,
      h('h3', null, tr('Your technique', '你的操作技巧')),
      h('p.tech-sum', null, tr(`${clean} of ${steps.size} hands-on operations were spot on.`, `${steps.size} 次親手操作中，有 ${clean} 次完全到位。`)),
      slips.length
        ? h('ul.tech-list', null, slips.map((t) => h('li', { class: t.grade }, h('strong', { html: rich(t.title) }), h('span', null, t.target ? tr(`${t.actual} (target: ${t.target})`, `${t.actual}（目標：${t.target}）`) : t.actual))))
        : null);
  }

  /** What the student's own handling did to the number the experiment is about. */
  function outcomeReport() {
    if (!runner.outcomes.length) return null;
    const signed = (d, digits) => `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(digits)}`;
    return h('div.technique.outcome', null,
      h('h3', null, tr('What your technique did to the result', '你的操作對結果的影響')),
      runner.outcomes.map((o) => {
        const u = o.unit ? ` <span class="u">${fmtHTML(o.unit)}</span>` : '';
        const d = o.yours - o.ref;
        // judged on the figures as they are shown, so two equal numbers are never called different
        const same = o.yours.toFixed(o.digits) === o.ref.toFixed(o.digits);
        const pct = o.ref ? Math.abs(d / o.ref) * 100 : 0;
        const how = same
          ? tr('no measurable difference', '沒有可測得的差別')
          : tr(`${pct.toFixed(1)}% too ${Math.abs(o.yours) > Math.abs(o.ref) ? 'large' : 'small'}`, `${Math.abs(o.yours) > Math.abs(o.ref) ? '偏大' : '偏小'} ${pct.toFixed(1)}%`);
        return h('div.outcome-row', { class: same ? 'great' : pct < 1 ? 'ok' : 'bad' },
          h('strong', { html: rich(o.label) }),
          h('p', { html: `${tr('Yours', '你的')}: <b>${o.yours.toFixed(o.digits).replace('-', '−')}</b>${u} · ${rich(o.refLabel || tr('with clean technique', '操作完全到位時'))}: <b>${o.ref.toFixed(o.digits).replace('-', '−')}</b>${u} <em>${how}</em>` }),
          o.parts && o.parts.length ? h('ul.tech-list', null, o.parts.map((p) => h('li', null, h('span', null, `${signed(p.d, o.digits)} ${o.unit}: ${p.label}`)))) : null,
          o.causes && o.causes.length ? h('ul.tech-list', null, o.causes.map((c) => h('li', null, h('span', { html: rich(c) })))) : null);
      }));
  }

  function showResults(res) {
    const next = opts.next;
    const verdict = res.stars === 3
      ? tr('Ready for the real bench.', '可以上真正的實驗桌了。')
      : res.stars === 2
        ? tr('Good run. A second pass will tighten it up.', '做得不錯。再練一次會更熟練。')
        : tr('Worth repeating before the real lab.', '進實驗室之前，值得再練一次。');
    mount(el.overlay, h('div.sheet.results', { role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('Results', '實驗結果') },
      h('div.sheet-head', null,
        h('span.tile', null, exp.symbol),
        h('div', null, h('p.eyebrow', null, tr('Experiment complete', '實驗完成')), h('h1', null, exp.title))),
      h('div.sheet-cols', null,
        h('div.sheet-col', null,
          h('div.score-big', null,
            h('strong', null, String(res.score)), h('span', null, '/ 100'),
            h('div.stars', { 'aria-label': tr(`${res.stars} of 3 stars`, `${res.stars} 顆星（最高 3 顆）`), html: [1, 2, 3].map((n) => `<i class="${n <= res.stars ? 'on' : ''}">${icon('star', 22)}</i>`).join('') })),
          h('p.verdict', null, verdict),
          h('dl.stats', null,
            h('div', null, h('dt', null, tr('Mistakes', '錯誤次數')), h('dd', null, String(res.mistakes))),
            h('div', null, h('dt', null, tr('Hints used', '提示次數')), h('dd', null, String(res.hints))),
            h('div', null, h('dt', null, tr('Time', '時間')), h('dd', null, `${Math.floor(res.seconds / 60)}:${String(res.seconds % 60).padStart(2, '0')}`))),
          techniqueReport(),
          outcomeReport(),
          runner.data.length
            ? h('table.data', null, h('tbody', null, runner.data.map((d) => h('tr', null, h('td', { html: rich(d.label) }), h('td.num', { html: `${d.value}${d.unit ? ' <span class="u">' + fmtHTML(d.unit) + '</span>' : ''}` })))))
            : null),
        h('div.sheet-col', null,
          h('h3', null, tr('What to take into the lab', '帶進實驗室的重點')),
          h('ul.takeaways', null, exp.summary.map((s) => h('li', { html: rich(s) }))),
          exp.equations && exp.equations.length ? [h('h3', null, tr('Equations', '方程式')), exp.equations.map((q) => h('div.eq', { html: fmtHTML(q) }))] : null,
          h('div.sheet-actions', null,
            next ? h('button.btn.primary', { type: 'button', onclick: () => opts.onOpen(next.id) }, tr(`Next: ${next.title}`, `下一個：${next.title}`)) : null,
            h('button.btn.ghost', { type: 'button', onclick: () => restart() }, tr('Run it again', '再做一次')),
            h('button.btn.ghost', { type: 'button', onclick: () => hideOverlay() }, tr('Review the bench', '回去看實驗桌')),
            h('button.btn.ghost', { type: 'button', onclick: () => opts.onExit() }, tr('Back to the catalog', '返回實驗目錄')))))));
    el.overlay.hidden = false;
    renderProcedure();
    renderDock();
  }

  /* ------------------------------------------------------------ keys, resize, lifecycle */
  const onFollow = (e) => {
    if (!ui.follow && ui.armed && ui.armed.kind !== 'item' && e.pointerType === 'mouse' && !el.hand.hidden) {
      ui.follow = h('div.chip.ghost');
      document.body.append(ui.follow);
      showHand();
    }
    if (!ui.follow) return;
    ui.follow.style.transform = `translate(${e.clientX - 24}px, ${e.clientY - 36}px)`;
    const it = runner.busy ? null : scene.itemAtClient(e.clientX, e.clientY);
    scene.dropHover = it && e.target === bench ? it.id : null;
  };
  document.addEventListener('pointermove', onFollow);
  const onKey = (e) => {
    if (e.key === 'Escape') disarm();
    // S swirls the flask during a titration, so that one hand can stay on the tap
    const s = /** @type {any} */ (runner && runner.session);
    const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if (s && s.kind === 'titrate' && !typing && (e.key === 's' || e.key === 'S') && !e.repeat) {
      unlock();
      s.swirl();
    }
  };
  document.addEventListener('keydown', onKey);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => ui.tab === 'graph' && runner && runner.graph && drawGraph(graphCv, runner.graph)) : null;
  ro && ro.observe(el.tabBody);
  const roRail = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fitRails()) : null;
  roRail && roRail.observe(el.shelf);

  if (opts.resume) {
    // called from the button that says so, so the screen may be turned from here
    phoneFull();
    carryOn(opts.resume);
  } else {
    boot(0);
    showIntro();
  }

  return {
    get runner() {
      return runner;
    },
    scene,
    snapshot: () => (runner.done || !runner.index ? null : runner.save()),
    destroy() {
      closesWithBack(null);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointermove', onFollow);
      compact.removeEventListener('change', placeNow);
      compact.removeEventListener('change', roomy);
      if (ui.follow) ui.follow.remove();
      roRail && roRail.disconnect();
      ro && ro.disconnect();
      cancelAnimationFrame(clockRaf);
      clearTimeout(ui.toastTimer);
      clearTimeout(ui.obsTimer);
      endSession();
      scene.destroy();
      micro.destroy();
    },
  };
}
