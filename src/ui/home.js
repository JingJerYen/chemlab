// @ts-check
// Catalog: a live bench in the hero, then every experiment as a filterable grid.
import { LANG, setLang, tr } from '../lang.js';
import { h, mount } from './dom.js';
import { Scene } from '../engine/scene.js';
import { Runner } from '../engine/runner.js';
import { C, zh } from '../engine/chem.js';
import { icon, LOGO } from './icons.js';
import { store } from './store.js';
import { device, installWay, onAppChange } from './install.js';
import { installBanner, installButton, updateBanner } from './install-view.js';
import { FIELD_NAMES, LEVEL_LONG, LEVEL_NAMES } from '../registry.js';

/** Draw an experiment's bench, part-way through, into a small canvas. */
function renderThumb(canvas, exp) {
  const sc = new Scene(canvas, { interactive: false, headroom: 26 });
  sc.showLabels = false;
  try {
    const r = new Runner(exp, sc, null);
    const at = Math.min(exp.steps.length - 1, exp.cover ?? Math.round(exp.steps.length * 0.6));
    r.start(at);
    // the whole bench, without the grips and the close-up that are for working on it
    sc.live = [];
    sc.focusOn(null);
    sc.draw();
  } catch (err) {
    console.error(`Thumbnail failed for ${exp.id}`, err);
  }
  sc.destroy();
}

/** A looping demo for the hero: flame colours, a titration endpoint, a precipitate and some fizz. */
function heroScene(canvas) {
  const sc = new Scene(canvas, { interactive: false, headroom: 30 });
  sc.showLabels = false;
  sc.load([
    { id: 'burette', kind: 'burette', x: 190, state: { level: 0.82, color: C.water } },
    { id: 'flask', kind: 'flask', x: 190, state: { level: 0.42, color: C.water } },
    { id: 'burner', kind: 'burner', x: 420, state: { on: 1, air: 1 } },
    { id: 'beaker', kind: 'beaker', x: 590, state: { level: 0.6, color: C.acid, solid: 0.6, solidKind: 'ribbon', solidColor: C.magnesium, bubbles: 0.8 } },
    { id: 'rack', kind: 'rack', x: 820, props: { slots: 4 } },
    { id: 't1', kind: 'testTube', on: 'rack', state: { level: 0.55, color: C.cuso4 } },
    { id: 't2', kind: 'testTube', on: 'rack', state: { level: 0.55, color: C.water } },
    { id: 't3', kind: 'testTube', on: 'rack', state: { level: 0.55, color: C.dichromate } },
    { id: 't4', kind: 'testTube', on: 'rack', state: { level: 0.55, color: C.kmno4 } },
  ]);
  const flames = [C.flameLi, C.flameNa, C.flameK, C.flameCu, C.flameSr, C.flameBa, ''];
  let n = 0;
  const cycle = () => {
    const k = n++ % 4;
    sc.set('burner', { flameColor: flames[n % flames.length] || 'rgba(0,0,0,0)' }, 0.6);
    if (k === 0) {
      sc.set('burette', { flow: 0.3, level: 0.6 }, 2.4);
      sc.set('flask', { color: C.phph, level: 0.5 }, 0.5, 2.2);
      sc.set('burette', { flow: 0 }, 0, 2.5);
      sc.set('t2', { turbidity: 0.9, pptColor: C.pbI2 }, 1.2);
      sc.set('t2', { turbidity: 0.15, ppt: 0.7 }, 3, 1.6);
    } else if (k === 2) {
      sc.set('flask', { color: C.water, level: 0.42 }, 1.2);
      sc.set('burette', { level: 0.82 }, 1.2);
      sc.set('t2', { ppt: 0, turbidity: 0 }, 1);
      sc.set('t1', { color: C.cuAmmine }, 1.5);
    } else if (k === 3) {
      sc.set('t1', { color: C.cuso4 }, 1.5);
    }
  };
  cycle();
  const timer = setInterval(cycle, 2600);
  sc.start();
  return () => {
    clearInterval(timer);
    sc.destroy();
  };
}

/** What was being looked at, for coming back from an experiment. */
const f = { level: 'all', field: 'all', q: '', y: 0 };

/**
 * @param {HTMLElement} root
 * @param {import('../types').Experiment[]} exps
 * @param {{onOpen: (id: string, run?: import('../engine/runner.js').SavedRun | null) => void}} opts
 */
export function openHome(root, exps, opts) {
  const heroCv = /** @type {HTMLCanvasElement} */ (h('canvas.hero-bench', { 'aria-label': tr('Animated lab bench', '實驗桌動畫') }));
  const grid = h('div.grid');
  const count = h('p.count', { role: 'status' });
  const levelSeg = h('div.seg.wide', { role: 'group', 'aria-label': tr('Level', '程度') });
  const fieldRow = h('div.filter-chips', { role: 'group', 'aria-label': tr('Field', '領域') });
  const search = /** @type {HTMLInputElement} */ (h('input', { type: 'search', id: 'search', value: f.q, placeholder: tr('Search: titration, flame, esters…', '搜尋：滴定、焰色、酯…'), 'aria-label': tr('Search experiments', '搜尋實驗'), oninput: () => { f.q = search.value.trim().toLowerCase(); renderGrid(); } }));
  const featured = exps.find((e) => e.id === 'acid-base-titration') || exps[0];
  const doneCount = exps.filter((e) => store.done[e.id]).length;
  /** The experiment that was left last, if it can be taken up again. */
  const left = store.left.map((id) => exps.find((e) => e.id === id)).filter((e) => e && store.leftAt(e))[0];
  const at = left ? store.leftAt(left) : null;
  // an app opens on what one comes to do; what it is for has been read before it was installed
  const asApp = installWay() === 'done' && device.os !== 'computer';

  const hero = h('section.hero', null,
    h('div.hero-text', null,
      h('p.eyebrow', null, tr(`${exps.length} experiments · high school to university`, `${exps.length} 個實驗 · 從高中到大學`)),
      h('h1', null, tr('Run the experiment before you touch the glassware.', '動手拿器材之前，先把實驗做一遍。')),
      h('p.lede', null, tr('ChemLab is a practice bench for school and university chemistry. Pour, heat, titrate and filter in the browser, watch what the particles are doing, and ask for a hint whenever you are stuck.', 'ChemLab 是給高中與大學化學課用的練習實驗桌。在瀏覽器裡倒溶液、加熱、滴定、過濾，看看粒子正在發生什麼變化；卡住的時候，隨時可以要提示。')),
      h('div.hero-actions', null,
        left && at
          ? h('button.btn.primary.big.carry-btn', { type: 'button', onclick: () => opts.onOpen(left.id, at) }, h('span', null, tr(`Carry on: ${left.title}`, `接著做：${left.title}`)), h('small', null, tr(`step ${at.step + 1} of ${at.of}`, `第 ${at.step + 1} 步，共 ${at.of} 步`)))
          : featured ? h('button.btn.primary.big', { type: 'button', onclick: () => opts.onOpen(featured.id) }, tr(`Start with ${featured.title.toLowerCase()}`, zh`從${featured.title}開始`)) : null,
        h('a.btn.ghost.big', { href: '#catalog', onclick: (e) => { e.preventDefault(); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); } }, tr('Browse the catalog', '瀏覽實驗目錄'))),
      h('ul.hero-points', null,
        h('li', { html: `${icon('drop', 16)}<span>${tr('Real observations: colours, gases, precipitates, flames', '真實的實驗現象：顏色、氣體、沉澱、火焰')}</span>` }),
        h('li', { html: `${icon('atom', 16)}<span>${tr('A particle view of every reaction', '每個反應都能從粒子的角度來看')}</span>` }),
        h('li', { html: `${icon('bulb', 16)}<span>${tr('Step-by-step hints, safety checks and worked answers', '逐步提示、安全檢查與計算詳解')}</span>` }))),
    h('div.hero-stage', null, heroCv));

  const installBtn = installButton();
  const banner = installBanner();
  const update = updateBanner();
  const showApp = () => {
    installBtn.hidden = installWay() === 'done';
    banner.show();
    update.show();
  };
  showApp();
  const stopApp = onAppChange(showApp);

  const head = h('header.topbar.home-bar', null,
    h('a.brand', { href: '#home', html: `${LOGO}<span>ChemLab</span>` }),
    h('div.top-actions', null,
      doneCount ? h('span.done-count', null, tr(`${doneCount} of ${exps.length} completed`, `已完成 ${doneCount}／${exps.length}`)) : null,
      installBtn,
      // the button names the language it switches to, in that language
      h('button.btn.ghost.lang-btn', { type: 'button', lang: LANG === 'zh' ? 'en' : 'zh-Hant', title: LANG === 'zh' ? 'Switch to English' : '切換為中文', onclick: () => setLang(LANG === 'zh' ? 'en' : 'zh') },
        LANG === 'zh' ? 'English' : '中文')));

  const catalog = h('section.catalog', { id: 'catalog' },
    asApp && left && at ? h('div.carry-on', null, h('span.tile.small', null, left.symbol),
      h('div', null, h('strong', null, left.title), h('span', null, tr(`You stopped at step ${at.step + 1} of ${at.of}`, `你上次做到第 ${at.step + 1} 步，共 ${at.of} 步`))),
      h('button.btn.primary.carry-btn', { type: 'button', onclick: () => opts.onOpen(left.id, at) }, tr('Carry on', '接著做'))) : null,
    h('div.catalog-head', null, h('h2', null, tr('Experiments', '實驗目錄')), count),
    h('div.filters', null, levelSeg, h('label.search', { for: 'search', html: icon('search', 16) }, search)),
    fieldRow,
    grid);

  const foot = h('footer.foot', null,
    h('p', null, tr('A simulation is practice, not a substitute for supervised lab work. Always follow your institution’s risk assessment and your instructor.', '模擬實驗只是練習，不能取代有老師指導的實際實驗。務必遵守學校的風險評估與老師的指示。')));

  mount(root, head, update.box, banner.box, h('main.home', null, asApp ? null : hero, catalog), foot);
  root.className = `app home-screen${asApp ? ' as-app' : ''}`;

  function renderFilters() {
    mount(levelSeg, ...[['all', tr('All levels', '所有程度')], ...Object.entries(LEVEL_LONG)].map(([id, label]) =>
      h('button', { type: 'button', class: f.level === id ? 'on' : '', 'aria-pressed': String(f.level === id), title: label, onclick: () => { f.level = id; renderFilters(); renderGrid(); } },
        // what follows in brackets has no room on a phone
        label.replace(/\s*[（(].*$/, ''), h('span.long', null, (/\s*[（(].*$/.exec(label) || [''])[0]))));
    mount(fieldRow, ...[['all', tr('All fields', '所有領域')], ...Object.entries(FIELD_NAMES)].map(([id, label]) => {
      const n = id === 'all' ? exps.length : exps.filter((e) => e.field === id).length;
      return n ? h('button.fchip', { type: 'button', class: f.field === id ? 'on' : '', 'aria-pressed': String(f.field === id), onclick: () => { f.field = id; renderFilters(); renderGrid(); } }, label, h('small', null, String(n))) : null;
    }));
  }

  /** @type {IntersectionObserver | null} */
  let io = null;

  function renderGrid() {
    io && io.disconnect();
    io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          for (const en of entries) {
            if (!en.isIntersecting) continue;
            const cv = /** @type {any} */ (en.target);
            io && io.unobserve(cv);
            renderThumb(cv, cv._exp);
          }
        }, { rootMargin: '300px' })
      : null;
    const list = exps.filter((e) =>
      (f.level === 'all' || e.level === f.level) &&
      (f.field === 'all' || e.field === f.field) &&
      (!f.q || [e.title, e.subtitle, e.topics.join(' '), e.field, FIELD_NAMES[e.field], LEVEL_NAMES[e.level], e.objective].join(' ').toLowerCase().includes(f.q)));
    count.textContent = list.length === exps.length ? tr(`${exps.length} experiments`, `共 ${exps.length} 個實驗`) : tr(`${list.length} of ${exps.length} experiments`, `符合 ${list.length} 個，共 ${exps.length} 個實驗`);
    let lastLevel = '';
    mount(grid, list.length ? list.flatMap((e) => {
      const cv = /** @type {any} */ (h('canvas', { 'aria-hidden': 'true' }));
      cv._exp = e;
      const done = store.done[e.id];
      const run = store.leftAt(e);
      const card = h('a.card', { href: `#${e.id}`, 'aria-label': tr(`${e.title}. ${e.subtitle}`, `${e.title}：${e.subtitle}`) },
        h('div.thumb', null, cv, h('span.tile', null, e.symbol),
          done ? h('span.badge', { title: tr(`Best score ${done.score}`, `最高分 ${done.score}`), html: `${icon('star', 13).repeat(done.stars)}<b>${done.score}</b>` }) : null,
          run ? h('span.badge.under-way', null, tr(`Step ${run.step + 1} of ${run.of}`, `做到第 ${run.step + 1} 步`)) : null),
        h('div.card-body', null,
          h('h3', null, e.title),
          h('p', null, e.subtitle),
          h('div.meta', null,
            h('span.lvl', { class: e.level }, LEVEL_NAMES[e.level]),
            h('span', null, FIELD_NAMES[e.field]),
            h('span', null, tr(`${e.minutes} min`, `${e.minutes} 分鐘`)),
            h('span.diff', { title: tr(`Difficulty ${e.difficulty} of 3`, `難度 ${e.difficulty}（最高 3）`), 'aria-label': tr(`Difficulty ${e.difficulty} of 3`, `難度 ${e.difficulty}（最高 3）`) }, '●'.repeat(e.difficulty) + '○'.repeat(3 - e.difficulty)))));
      if (io) io.observe(cv);
      else requestAnimationFrame(() => renderThumb(cv, e));
      // a heading at the start of each level when several levels are listed together
      if (f.level === 'all' && e.level !== lastLevel) {
        lastLevel = e.level;
        const n = list.filter((x) => x.level === e.level).length;
        return [h('h3.grid-head', null, LEVEL_LONG[e.level], h('small', null, tr(`${n} experiment${n === 1 ? '' : 's'}`, `${n} 個實驗`))), card];
      }
      return [card];
    }) : h('p.empty', null, tr('No experiment matches those filters. Clear the search or pick another level.', '沒有符合這些條件的實驗。請清除搜尋文字，或改選其他程度。')));
  }

  renderFilters();
  renderGrid();
  const stopHero = asApp ? () => {} : heroScene(heroCv);
  window.scrollTo(0, f.y);

  return {
    snapshot: () => null,
    destroy() {
      f.y = window.scrollY;
      stopHero();
      io && io.disconnect();
      stopApp();
    },
  };
}
