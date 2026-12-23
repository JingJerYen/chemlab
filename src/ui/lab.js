// @ts-check
// The lab screen: procedure on the left, bench and shelf in the middle, particle view and notebook on the right.
import { $, h, mount } from './dom.js';
import { Scene } from '../engine/scene.js';
import { Micro } from '../engine/micro.js';
import { Runner } from '../engine/runner.js';
import { fmtHTML, rich } from '../engine/chem.js';
import { css } from '../engine/color.js';
import { setMuted, sfx, unlock } from '../engine/audio.js';
import { drawGraph } from './graph.js';
import { hazardIcon, hazardName, icon, PPE_IDS, ppeIcon, ppeName, reagentIcon, toolIcon } from './icons.js';
import { store } from './store.js';
import { FIELD_NAMES, LEVEL_NAMES } from '../registry.js';

/**
 * @param {HTMLElement} root
 * @param {import('../types').Experiment} exp
 * @param {{resume?: {step: number}, next?: import('../types').Experiment | null, onExit: () => void, onOpen: (id: string) => void}} opts
 */
export function openLab(root, exp, opts) {
  const ui = {
    mode: store.mode,
    /** @type {{kind: 'add' | 'use' | 'item', id: string} | null} */
    armed: null,
    tab: 'notebook',
    revealed: false,
    /** @type {{text: string, explicit: boolean}[]} */
    hints: [],
    graphSeen: false,
    /** @type {any} */
    toastTimer: 0,
    /** @type {any} */
    obsTimer: 0,
  };

  /* ------------------------------------------------------------ skeleton */
  const bench = /** @type {HTMLCanvasElement} */ (h('canvas.bench', { 'aria-label': 'Lab bench' }));
  const microCv = /** @type {HTMLCanvasElement} */ (h('canvas.micro-cv', { 'aria-label': 'Particle view' }));
  const graphCv = /** @type {HTMLCanvasElement} */ (h('canvas.graph-cv'));
  const el = {
    procHead: h('div.proc-head'),
    now: h('div.now'),
    coach: h('div.coach', { hidden: true }),
    benchList: h('div.bench-list', { role: 'group', 'aria-label': 'Apparatus on the bench' }),
    steps: h('ol.steps'),
    toast: h('div.toast', { role: 'status', 'aria-live': 'polite' }),
    obs: h('div.obs'),
    dock: h('div.dock'),
    shelf: h('div.shelf'),
    legend: h('div.legend'),
    caption: h('p.micro-caption'),
    tabs: h('div.tabs', { role: 'tablist' }),
    tabBody: h('div.tab-body'),
    overlay: h('div.overlay', { hidden: true }),
    score: h('span.score-pill'),
    modeBtn: h('div.seg'),
    soundBtn: h('button.icon-btn', { type: 'button' }),
  };

  const top = h('header.topbar', null,
    h('button.icon-btn.back', { type: 'button', title: 'Back to the catalog', 'aria-label': 'Back to the catalog', html: icon('back'), onclick: () => opts.onExit() }),
    h('div.crumb', null,
      h('span.tile.small', null, exp.symbol),
      h('div.crumb-text', null, h('strong', null, exp.title), h('span', null, `${LEVEL_NAMES[exp.level]} · ${FIELD_NAMES[exp.field]}`))),
    h('div.top-actions', null,
      el.score,
      el.modeBtn,
      el.soundBtn,
      h('button.icon-btn', { type: 'button', title: 'How the bench works', 'aria-label': 'How the bench works', html: icon('help'), onclick: () => showCoach() }),
      h('button.btn.ghost', { type: 'button', html: icon('restart', 16) + '<span>Restart</span>', onclick: () => restart() })));

  const main = h('main.lab', null,
    h('aside.proc', null, el.procHead, el.steps),
    h('section.stage', null,
      el.now,
      h('div.bench-wrap', null, bench, el.benchList, el.toast, el.obs, el.coach),
      el.dock,
      el.shelf),
    h('aside.side', null,
      h('section.micro', null,
        h('div.panel-title', { html: icon('atom', 15) + '<span>Particle view</span>' }),
        microCv, el.legend, el.caption),
      h('section.book', null, el.tabs, el.tabBody)));

  mount(root, top, main, el.overlay);
  root.className = 'app lab-screen';

  const scene = new Scene(bench);
  const micro = new Micro(microCv);
  /** @type {Runner} */
  let runner;

  /* ------------------------------------------------------------ boot */
  function boot(at = 0) {
    runner = new Runner(exp, scene, micro, { mode: ui.mode });
    runner
      .on('step', () => {
        ui.revealed = false;
        ui.hints = [];
        disarm();
        clearPulse();
        renderProcedure();
        renderDock();
        renderBenchList();
      })
      .on('stepdone', (entry) => {
        renderBook();
        showObservation(entry);
      })
      .on('toast', (t) => toast(t.kind, t.text))
      .on('score', renderScore)
      .on('data', () => ui.tab === 'data' && renderBook())
      .on('graph', () => {
        if (!ui.graphSeen) {
          ui.graphSeen = true;
          ui.tab = 'graph';
          renderTabs();
          renderBook();
        } else if (ui.tab === 'graph') drawGraph(graphCv, runner.graph);
      })
      .on('busy', (b) => root.classList.toggle('busy', b))
      .on('hint', (hn) => {
        ui.hints.push(hn);
        renderProcedure();
      })
      .on('pulse', (ex) => {
        clearPulse();
        if (ex.shelf) $(`[data-chip="${ex.shelf}"]`, el.shelf)?.classList.add('pulse');
      })
      .on('mistake', () => {
        bench.classList.remove('shake');
        void bench.offsetWidth;
        bench.classList.add('shake');
      })
      .on('titration', () => updateTitration())
      .on('timing', () => renderDock())
      .on('controls', () => updateControls())
      .on('attempt', () => renderDock())
      .on('done', (res) => {
        store.complete(exp.id, res.score, res.stars);
        setTimeout(() => showResults(res), 900);
      });
    scene.onAction = (a) => {
      unlock();
      if (a.type === 'tap' && ui.armed) {
        const arm = ui.armed;
        disarm();
        if (arm.kind === 'item') runner.perform(arm.id === a.item ? a : { type: 'drag', item: arm.id, to: a.item, also: a.also });
        else runner.perform(arm.kind === 'add' ? { type: 'add', reagent: arm.id, to: a.item, also: a.also } : { type: 'use', tool: arm.id, on: a.item, also: a.also });
        return;
      }
      runner.perform(a);
    };
    micro.onCounts = renderLegend;
    runner.start(at);
    scene.start();
    micro.start();
    renderShelf();
    renderScore();
    renderTabs();
    renderBook();
    renderMode();
    renderSound();
    el.caption.innerHTML = rich(exp.micro?.caption || 'Each dot is a particle. Watch what collides and what forms.');
  }

  function restart() {
    hideOverlay();
    ui.graphSeen = false;
    ui.tab = 'notebook';
    el.obs.classList.remove('show');
    boot(0);
  }

  /* ------------------------------------------------------------ top bar */
  function renderScore() {
    el.score.innerHTML = `<span>Score</span><strong>${runner.score}</strong>`;
    el.score.classList.toggle('low', runner.score < 70);
  }

  function renderMode() {
    mount(el.modeBtn,
      ...[['practice', 'Practice'], ['exam', 'Exam']].map(([m, label]) =>
        h('button', {
          type: 'button', class: ui.mode === m ? 'on' : '', 'aria-pressed': String(ui.mode === m),
          title: m === 'exam' ? 'Exam mode hides the instructions: you decide what comes next' : 'Practice mode shows every instruction',
          onclick: () => {
            ui.mode = /** @type {any} */ (m);
            store.mode = ui.mode;
            runner.mode = ui.mode;
            renderMode();
            renderProcedure();
          },
        }, label)));
  }

  function renderSound() {
    setMuted(store.muted);
    el.soundBtn.innerHTML = icon(store.muted ? 'mute' : 'sound');
    el.soundBtn.title = store.muted ? 'Sound is off' : 'Sound is on';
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
      h('div.proc-title', null, h('h2', null, 'Procedure'), h('span.count', null, doneAll ? 'Complete' : `Step ${i + 1} of ${total}`)),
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
          html: icon('bulb', 15) + `<span>${used === 0 ? 'Hint' : allShown ? 'Show me again' : 'Another hint'}</span>` + (allShown ? '' : `<em>−${used < custom ? 3 : 5}</em>`),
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
                  h('div.step-title', null, 'What comes next?'),
                  h('p.step-detail', null, 'Exam mode: carry out the next step from memory.'),
                  h('button.btn.ghost.small', { type: 'button', html: icon('eye', 14) + '<span>Show instruction</span><em>−2</em>', onclick: () => { ui.revealed = true; runner.penalise(2); renderProcedure(); renderDock(); } }))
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
    if (ui.mode === 'exam' && !doneAll && i < total - 1) items.push(h('li.step.todo.masked', null, h('span.num', null, '…'), h('div.step-main', null, h('div.step-title', null, `${total - i - 1} more steps, hidden in exam mode`))));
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
      mount(el.now, h('div.now-text', null, h('span.count', null, 'Complete'), h('strong', null, 'All steps done')));
      return;
    }
    const hidden = ui.mode === 'exam' && !ui.revealed;
    const last = ui.hints[ui.hints.length - 1];
    mount(el.now,
      h('div.now-text', null,
        h('span.count', null, `Step ${runner.index + 1} of ${exp.steps.length}`),
        h('strong', { html: hidden ? 'What comes next?' : rich(st.title) }),
        last ? h('span.now-hint', { html: rich(last.text) }) : null),
      h('button.icon-btn', { type: 'button', title: 'Hint', 'aria-label': 'Hint', html: icon('bulb', 17), onclick: () => { unlock(); runner.hint(); } }));
  }

  /* ------------------------------------------------------------ feedback */
  function toast(kind, text) {
    el.toast.className = `toast show ${kind}`;
    el.toast.innerHTML = rich(text);
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => el.toast.classList.remove('show'), kind === 'bad' ? 5200 : 4200);
  }

  function showObservation(entry) {
    if (!entry.observe && !entry.equations.length) return;
    el.obs.innerHTML =
      (entry.observe ? `<div class="obs-line">${icon('eye', 15)}<span>${rich(entry.observe)}</span></div>` : '') +
      entry.equations.map((q) => `<div class="eq">${fmtHTML(q)}</div>`).join('') +
      (entry.explain ? `<div class="obs-why">${rich(entry.explain)}</div>` : '');
    el.obs.classList.add('show');
    clearTimeout(ui.obsTimer);
    ui.obsTimer = setTimeout(() => el.obs.classList.remove('show'), 9000);
  }

  /* ------------------------------------------------------------ shelf */
  function renderShelf() {
    const chems = exp.reagents.map((r) =>
      h('button.chip', { type: 'button', dataset: { chip: r.id, kind: 'add' }, title: `${r.name}${r.conc ? ', ' + r.conc : ''}` },
        h('span.chip-icon', { html: reagentIcon(r.form, r.color) }),
        h('span.chip-text', null,
          h('strong', null, r.name),
          h('small', { html: [r.formula ? fmtHTML(r.formula) : '', r.conc || ''].filter(Boolean).join(' · ') || '&nbsp;' })),
        r.hazards && r.hazards.length ? h('span.chip-haz', { html: r.hazards.map(hazardIcon).join('') }) : null));
    const tools = [...runner.tools.values()].map((t) =>
      h('button.chip.tool', { type: 'button', dataset: { chip: t.id, kind: 'use' }, title: t.name },
        h('span.chip-icon', { html: toolIcon(t.icon) }),
        h('span.chip-text', null, h('strong', null, t.name))));
    mount(el.shelf,
      h('div.shelf-group', null, h('h3', null, 'Chemicals'), h('div.chips', null, chems.length ? chems : h('span.none', null, 'None needed'))),
      tools.length ? h('div.shelf-group', null, h('h3', null, 'Tools'), h('div.chips', null, tools)) : null);
    for (const chip of el.shelf.querySelectorAll('.chip')) bindChip(/** @type {HTMLElement} */ (chip));
  }

  /**
   * Keyboard route to the bench: one button per piece of apparatus, visible only while it has focus.
   * Choose a chemical or tool on the shelf, then an item here. Choosing glassware first picks it up
   * (choose where it goes next); choosing the same item twice operates it.
   */
  function renderBenchList() {
    const ids = [...scene.items.values()].filter((it) => it.kind.role !== 'link' && it.s.visible >= 0.5).map((it) => it.id);
    mount(el.benchList, ids.map((id) =>
      h('button', {
        type: 'button',
        onclick: () => {
          unlock();
          if (ui.armed) {
            const arm = ui.armed;
            disarm();
            if (arm.kind === 'item') runner.perform(arm.id === id ? { type: 'tap', item: id } : { type: 'drag', item: arm.id, to: id });
            else runner.perform(arm.kind === 'add' ? { type: 'add', reagent: arm.id, to: id } : { type: 'use', tool: arm.id, on: id });
          } else if (scene.item(id)?.kind.movable) {
            ui.armed = { kind: 'item', id };
            toast('info', `Holding the ${scene.nameOf(id).toLowerCase()}. Choose where it goes, or choose it again to operate it.`);
          } else runner.perform({ type: 'tap', item: id });
        },
      }, scene.nameOf(id))));
  }

  function disarm() {
    ui.armed = null;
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
    /** @type {{x: number, y: number, ghost: HTMLElement | null, moved: boolean} | null} */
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
      if (e.type === 'pointercancel') return;
      if (d.moved) {
        const [it, ...rest] = scene.itemsAtClient(e.clientX, e.clientY);
        const also = rest.map((o) => o.id);
        if (it) runner.perform(kind === 'add' ? { type: 'add', reagent: id, to: it.id, also } : { type: 'use', tool: id, on: it.id, also });
      } else toggleArm();
    };
    const toggleArm = () => {
      const was = ui.armed && ui.armed.id === id;
      disarm();
      if (was) return;
      ui.armed = { kind, id };
      chip.classList.add('armed');
      root.classList.add('arming');
      toast('info', `Now click the apparatus on the bench that should receive the ${chip.querySelector('strong')?.textContent || 'item'}.`);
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
    add: 'Drag a chemical from the shelf onto the apparatus. You can also click the bottle, then click the apparatus.',
    use: 'Drag a tool from the shelf onto the apparatus.',
    tap: 'Click a piece of apparatus on the bench to operate it.',
    measure: 'Click an instrument on the bench to take its reading.',
    pour: 'Drag one piece of glassware onto another to pour its contents in.',
    place: 'Drag a piece of apparatus onto the place it should go.',
  };

  function controlsRow() {
    const defs = exp.controls || [];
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
    if (runner.done) {
      mount(el.dock, h('p.tip', null, 'Experiment complete.'));
      return;
    }
    const st = runner.step;
    const a = st.action;
    const hidden = ui.mode === 'exam' && !ui.revealed;
    const parts = [];
    const ctr = controlsRow();
    if (ctr) parts.push(ctr);
    switch (a.type) {
      case 'wait':
        parts.push(h('div.dock-row', null,
          h('button.btn.primary', { type: 'button', html: icon('clock', 16) + `<span>${a.label}</span>`, onclick: () => { unlock(); runner.doWait(); } }),
          h('p.tip', null, 'Time-lapse: the wait is compressed to a couple of seconds.')));
        break;
      case 'choose':
        parts.push(h('div.question', null,
          h('p.q-prompt', { html: rich(a.prompt) }),
          h('div.options', null, a.options.map((o, i) =>
            h('button.btn.option', { type: 'button', html: `<b>${'ABCDEF'[i]}</b><span>${rich(o)}</span>`, onclick: (e) => { unlock(); runner.answer(i).then((ok) => { if (!ok) /** @type {HTMLElement} */ (e.currentTarget || e.target).closest('button')?.classList.add('wrong'); }); } })))));
        break;
      case 'input': {
        const input = /** @type {HTMLInputElement} */ (h('input', { type: 'text', inputmode: 'decimal', id: 'answer-input', autocomplete: 'off', placeholder: 'Your answer', 'aria-label': 'Your answer' }));
        const go = () => {
          unlock();
          const v = Number(input.value.replace(',', '.').replace(/[×x]\s*10\^?\s*(-?\d+)/i, 'e$1').replace(/\s/g, ''));
          if (input.value.trim() === '' || !Number.isFinite(v)) return toast('warn', 'Enter a number. Use e for powers of ten, for example 1.2e-3.');
          runner.submit(v);
        };
        parts.push(h('form.question', { onsubmit: (e) => { e.preventDefault(); go(); } },
          h('p.q-prompt', { html: rich(a.prompt) }),
          h('div.answer-row', null, input, a.unit ? h('span.unit', { html: fmtHTML(a.unit) }) : null,
            h('button.btn.primary', { type: 'submit' }, 'Check'),
            runner.attempts >= 2 ? h('button.btn.ghost', { type: 'button', html: '<span>Show worked solution</span><em>−8</em>', onclick: () => runner.reveal() }) : null)));
        break;
      }
      case 'set': {
        const c = (exp.controls || []).find((x) => x.id === a.control);
        parts.push(h('p.tip', null, hidden ? 'Use the sliders.' : `Use the slider: set ${c ? c.label.toLowerCase() : a.control} to ${a.value}${c && c.unit ? ' ' + c.unit : ''}.`));
        break;
      }
      case 'titrate': {
        const s = /** @type {any} */ (runner.session);
        const hold = (rate) => ({
          onpointerdown: (e) => { unlock(); e.currentTarget.setPointerCapture?.(e.pointerId); s.flow(rate); },
          onpointerup: () => s.flow(0),
          onpointercancel: () => s.flow(0),
          onpointerleave: () => s.flow(0),
          onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) s.flow(rate); },
          onkeyup: () => s.flow(0),
          onblur: () => s.flow(0),
        });
        const overshot = s.state === 'overshot';
        parts.push(h('div.titrate', null,
          h('div.readouts', null,
            h('div.readout', null, h('span', null, 'Burette reading'), h('strong', { id: 'tr-reading' }, '0.00 mL')),
            h('div.readout', null, h('span', null, 'Delivered'), h('strong', { id: 'tr-delivered' }, '0.00 mL')),
            s.y && a.meter ? h('div.readout', null, h('span', null, scene.nameOf(a.meter)), h('strong', { id: 'tr-y' }, '–')) : null),
          overshot
            ? h('div.dock-row', null,
                h('button.btn.primary', { type: 'button', onclick: () => { s.reset(); renderDock(); } }, 'Refill and repeat'),
                h('button.btn.ghost', { type: 'button', onclick: () => s.accept() }, 'Keep this result'))
            : h('div.dock-row', null,
                h('button.btn.tap', { type: 'button', title: 'Hold to run titrant in quickly', ...hold(2.6) }, 'Hold: fast'),
                h('button.btn.tap', { type: 'button', title: 'Hold to run titrant in slowly', ...hold(0.45) }, 'Hold: slow'),
                h('button.btn.tap', { type: 'button', onclick: () => { unlock(); s.drop(); } }, 'One drop'),
                h('button.btn.ghost', { type: 'button', onclick: () => s.swirl() }, 'Swirl'),
                s.mode === 'volume' ? null : h('button.btn.primary', { type: 'button', onclick: () => { s.judge(); if (s.state === 'overshot') renderDock(); } }, s.mode === 'fraction' ? 'Stop here' : 'Record endpoint'))));
        break;
      }
      case 'timing': {
        const s = /** @type {any} */ (runner.session);
        const clock = h('strong.stopwatch', { id: 'stopwatch' }, fmtClock(s.sim));
        parts.push(h('div.timing', null,
          clock,
          s.state === 'idle'
            ? h('button.btn.primary', { type: 'button', html: icon('play', 14) + `<span>${a.auto ? 'Start logging' : 'Start the stopwatch'}</span>`, onclick: () => { unlock(); s.start(); } })
            : s.state === 'running' && !a.auto
              ? h('button.btn.primary.stop', { type: 'button', html: icon('stop', 14) + '<span>Stop</span>', onclick: () => s.stop() })
              : h('span.tip', null, s.state === 'running' ? 'Logging…' : 'Recorded.'),
          h('p.tip', { html: hidden ? '' : rich(a.prompt) })));
        tickClock(s);
        break;
      }
      default:
        // in exam mode the tip must not give away what kind of step comes next
        parts.push(h('p.tip', null, ui.mode === 'exam' && !ui.revealed ? 'Exam mode: carry out the next step on the bench from memory.' : TIPS[a.type] || ''));
    }
    mount(el.dock, parts);
    if (a.type === 'titrate') updateTitration();
    if (a.type === 'input') $('#answer-input', el.dock)?.focus({ preventScroll: true });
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
      const node = $('#stopwatch', el.dock);
      if (!node || runner.session !== s) return;
      node.textContent = fmtClock(Math.max(0, s.sim));
      if (s.state === 'running') clockRaf = requestAnimationFrame(loop);
    };
    loop();
  }

  function updateTitration() {
    const s = /** @type {any} */ (runner.session);
    if (!s || s.kind !== 'titrate') return;
    const r = $('#tr-reading', el.dock);
    if (r) r.textContent = `${s.reading.toFixed(2)} mL`;
    const d = $('#tr-delivered', el.dock);
    if (d) d.textContent = `${s.v.toFixed(2)} mL`;
    const y = $('#tr-y', el.dock);
    if (y && s.y) {
      const it = scene.item(s.a.meter);
      y.textContent = `${s.y(s.v).toFixed(2)}${it && it.s.unit ? ' ' + it.s.unit : ''}`;
    }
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
  const TABS = [['notebook', 'Notebook'], ['data', 'Data'], ['graph', 'Graph'], ['theory', 'Theory']];

  function renderTabs() {
    mount(el.tabs, TABS.map(([id, label]) =>
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(ui.tab === id), class: ui.tab === id ? 'on' : '', onclick: () => { ui.tab = id; renderTabs(); renderBook(); } }, label)));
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
        : h('p.empty', null, 'Your observations and equations are written here as you work.'));
    } else if (ui.tab === 'data') {
      mount(body, runner.data.length
        ? h('table.data', null,
            h('thead', null, h('tr', null, h('th', null, 'Quantity'), h('th', null, 'Value'))),
            h('tbody', null, runner.data.map((d) => h('tr', null, h('td', { html: rich(d.label) }), h('td.num', { html: `${typeof d.value === 'number' ? d.value : rich(String(d.value))}${d.unit ? ' <span class="u">' + fmtHTML(d.unit) + '</span>' : ''}` })))))
        : h('p.empty', null, 'Measurements you take are recorded in this table.'));
    } else if (ui.tab === 'graph') {
      if (runner.graph) {
        mount(body, graphCv);
        requestAnimationFrame(() => drawGraph(graphCv, runner.graph));
      } else mount(body, h('p.empty', null, 'A graph appears here when the experiment produces plotted data.'));
    } else {
      mount(body, h('div.theory', null,
        h('h4', null, 'Aim'), h('p', { html: rich(exp.objective) }),
        h('h4', null, 'Background'), exp.theory.map((p) => h('p', { html: rich(p) })),
        exp.equations && exp.equations.length ? [h('h4', null, 'Key equations'), exp.equations.map((q) => h('div.eq', { html: fmtHTML(q) }))] : null,
        h('h4', null, 'Safety'), h('ul', null, exp.safety.map((s) => h('li', { html: rich(s) })))));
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
    };
    const tip = (ic, title, text) => h('li', null, h('span.coach-ic', { html: icon(ic, 18) }), h('div', null, h('strong', null, title), h('span', null, text)));
    mount(el.coach,
      h('div.coach-card', { role: 'dialog', 'aria-label': 'How the bench works' },
        h('h3', null, 'How the bench works'),
        h('ul', null,
          tip('drop', 'Add a chemical or use a tool', 'Drag it from the shelf onto the apparatus. Or click it, then click the apparatus.'),
          tip('hand', 'Work the apparatus', 'Click taps, burners, balances and meters. Drag glassware to move it or to pour from it.'),
          tip('bulb', 'Stuck?', 'Ask for a hint: a pink ring shows where to look. Hints cost a few marks, mistakes cost more.'),
          tip('atom', 'Watch the particles', 'The particle view shows what the atoms and ions are doing at each step.')),
        h('button.btn.primary', { type: 'button', onclick: close }, 'Got it')));
    el.coach.hidden = false;
    /** @type {HTMLElement | null} */ ($('button', el.coach))?.focus();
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
        msg.textContent = `Not ready yet. This experiment also needs: ${missing.map((m) => ppeName(m).toLowerCase()).join(', ')}.`;
        sfx('error');
        return;
      }
      hideOverlay();
      sfx('ding');
      if (!store.coached) showCoach();
    };
    const hazards = [...new Set(exp.reagents.flatMap((r) => r.hazards || []))];
    mount(el.overlay, h('div.sheet.intro', { role: 'dialog', 'aria-modal': 'true', 'aria-label': `Pre-lab briefing: ${exp.title}` },
      h('div.sheet-head', null,
        h('span.tile', null, exp.symbol),
        h('div', null, h('p.eyebrow', null, `Pre-lab briefing · ${LEVEL_NAMES[exp.level]} · about ${exp.minutes} min in a real lab`), h('h1', null, exp.title))),
      h('div.sheet-cols', null,
        h('div.sheet-col', null,
          h('h3', null, 'Aim'), h('p', { html: rich(exp.objective) }),
          h('h3', null, 'Background'), exp.theory.slice(0, 2).map((p) => h('p', { html: rich(p) })),
          exp.equations && exp.equations.length ? h('div.eq', { html: fmtHTML(exp.equations[0]) }) : null,
          h('h3', null, 'Chemicals'),
          h('ul.chem-list', null, exp.reagents.map((r) =>
            h('li', null,
              h('span.chip-icon.tiny', { html: reagentIcon(r.form, r.color) }),
              h('span', { html: `<strong>${r.name}</strong>${r.conc ? ' · ' + r.conc : ''}` }),
              h('span.chip-haz', { html: (r.hazards || []).map(hazardIcon).join('') }))))),
        h('div.sheet-col', null,
          h('h3', null, 'Safety'),
          h('ul.safety', null, exp.safety.map((s) => h('li', { html: rich(s) }))),
          hazards.length ? h('p.haz-key', { html: hazards.map((z) => `${hazardIcon(z)}<span>${hazardName(z)}</span>`).join('') }) : null,
          h('h3', null, 'Put on your protective equipment'),
          h('p.muted', null, 'Choose what this experiment needs before you go in.'),
          ppe, msg,
          h('button.btn.primary.big', { type: 'button', onclick: enter }, 'Enter the lab')))));
    el.overlay.hidden = false;
  }

  function showResults(res) {
    const next = opts.next;
    const verdict = res.stars === 3 ? 'Ready for the real bench.' : res.stars === 2 ? 'Good run. A second pass will tighten it up.' : 'Worth repeating before the real lab.';
    mount(el.overlay, h('div.sheet.results', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Results' },
      h('div.sheet-head', null,
        h('span.tile', null, exp.symbol),
        h('div', null, h('p.eyebrow', null, 'Experiment complete'), h('h1', null, exp.title))),
      h('div.sheet-cols', null,
        h('div.sheet-col', null,
          h('div.score-big', null,
            h('strong', null, String(res.score)), h('span', null, '/ 100'),
            h('div.stars', { 'aria-label': `${res.stars} of 3 stars`, html: [1, 2, 3].map((n) => `<i class="${n <= res.stars ? 'on' : ''}">${icon('star', 22)}</i>`).join('') })),
          h('p.verdict', null, verdict),
          h('dl.stats', null,
            h('div', null, h('dt', null, 'Mistakes'), h('dd', null, String(res.mistakes))),
            h('div', null, h('dt', null, 'Hints used'), h('dd', null, String(res.hints))),
            h('div', null, h('dt', null, 'Time'), h('dd', null, `${Math.floor(res.seconds / 60)}:${String(res.seconds % 60).padStart(2, '0')}`))),
          runner.data.length
            ? h('table.data', null, h('tbody', null, runner.data.map((d) => h('tr', null, h('td', { html: rich(d.label) }), h('td.num', { html: `${d.value}${d.unit ? ' <span class="u">' + fmtHTML(d.unit) + '</span>' : ''}` })))))
            : null),
        h('div.sheet-col', null,
          h('h3', null, 'What to take into the lab'),
          h('ul.takeaways', null, exp.summary.map((s) => h('li', { html: rich(s) }))),
          exp.equations && exp.equations.length ? [h('h3', null, 'Equations'), exp.equations.map((q) => h('div.eq', { html: fmtHTML(q) }))] : null,
          h('div.sheet-actions', null,
            next ? h('button.btn.primary', { type: 'button', onclick: () => opts.onOpen(next.id) }, `Next: ${next.title}`) : null,
            h('button.btn.ghost', { type: 'button', onclick: () => restart() }, 'Run it again'),
            h('button.btn.ghost', { type: 'button', onclick: () => hideOverlay() }, 'Review the bench'),
            h('button.btn.ghost', { type: 'button', onclick: () => opts.onExit() }, 'Back to the catalog'))))));
    el.overlay.hidden = false;
    renderProcedure();
    renderDock();
  }

  /* ------------------------------------------------------------ keys, resize, lifecycle */
  const onKey = (e) => {
    if (e.key === 'Escape') disarm();
  };
  document.addEventListener('keydown', onKey);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => ui.tab === 'graph' && runner && runner.graph && drawGraph(graphCv, runner.graph)) : null;
  ro && ro.observe(el.tabBody);

  boot(opts.resume ? opts.resume.step : 0);
  if (!opts.resume) showIntro();

  return {
    get runner() {
      return runner;
    },
    scene,
    snapshot: () => ({ step: runner.done ? 0 : runner.index }),
    destroy() {
      document.removeEventListener('keydown', onKey);
      ro && ro.disconnect();
      cancelAnimationFrame(clockRaf);
      clearTimeout(ui.toastTimer);
      clearTimeout(ui.obsTimer);
      if (runner.session && /** @type {any} */ (runner.session).flow) /** @type {any} */ (runner.session).flow(0);
      scene.destroy();
      micro.destroy();
    },
  };
}
