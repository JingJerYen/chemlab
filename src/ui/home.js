// @ts-check
// Catalog: a live bench in the hero, then every experiment as a filterable grid.
import { LANG, setLang, tr } from '../lang.js';
import { h, mount } from './dom.js';
import { Scene } from '../engine/scene.js';
import { Runner } from '../engine/runner.js';
import { C } from '../engine/chem.js';
import { icon, LOGO } from './icons.js';
import { store } from './store.js';
import { FIELD_NAMES, LEVEL_LONG, LEVEL_NAMES } from '../registry.js';

/** Draw an experiment's bench, part-way through, into a small canvas. */
function renderThumb(canvas, exp) {
  const sc = new Scene(canvas, { interactive: false, headroom: 26 });
  sc.showLabels = false;
  try {
    const r = new Runner(exp, sc, null);
    const at = Math.min(exp.steps.length - 1, exp.cover ?? Math.round(exp.steps.length * 0.6));
    r.start(at);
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

/**
 * @param {HTMLElement} root
 * @param {import('../types').Experiment[]} exps
 * @param {{onOpen: (id: string) => void}} opts
 */
export function openHome(root, exps, opts) {
  const f = { level: 'all', field: 'all', q: '' };
  const heroCv = /** @type {HTMLCanvasElement} */ (h('canvas.hero-bench', { 'aria-label': 'Animated lab bench' }));
  const grid = h('div.grid');
  const count = h('p.count', { role: 'status' });
  const levelSeg = h('div.seg.wide', { role: 'group', 'aria-label': 'Level' });
  const fieldRow = h('div.filter-chips', { role: 'group', 'aria-label': 'Field' });
  const search = /** @type {HTMLInputElement} */ (h('input', { type: 'search', id: 'search', placeholder: 'Search: titration, flame, esters…', 'aria-label': 'Search experiments', oninput: () => { f.q = search.value.trim().toLowerCase(); renderGrid(); } }));
  const featured = exps.find((e) => e.id === 'acid-base-titration') || exps[0];
  const doneCount = exps.filter((e) => store.done[e.id]).length;

  const hero = h('section.hero', null,
    h('div.hero-text', null,
      h('p.eyebrow', null, `${exps.length} experiments · high school to university`),
      h('h1', null, 'Run the experiment before you touch the glassware.'),
      h('p.lede', null, 'ChemLab is a practice bench for school and university chemistry. Pour, heat, titrate and filter in the browser, watch what the particles are doing, and ask for a hint whenever you are stuck.'),
      h('div.hero-actions', null,
        featured ? h('button.btn.primary.big', { type: 'button', onclick: () => opts.onOpen(featured.id) }, `Start with ${featured.title.toLowerCase()}`) : null,
        h('a.btn.ghost.big', { href: '#catalog', onclick: (e) => { e.preventDefault(); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); } }, 'Browse the catalog')),
      h('ul.hero-points', null,
        h('li', { html: `${icon('drop', 16)}<span>Real observations: colours, gases, precipitates, flames</span>` }),
        h('li', { html: `${icon('atom', 16)}<span>A particle view of every reaction</span>` }),
        h('li', { html: `${icon('bulb', 16)}<span>Step-by-step hints, safety checks and worked answers</span>` }))),
    h('div.hero-stage', null, heroCv));

  const head = h('header.topbar.home-bar', null,
    h('a.brand', { href: '#home', html: `${LOGO}<span>ChemLab</span>` }),
    h('div.top-actions', null,
      doneCount ? h('span.done-count', null, tr(`${doneCount} of ${exps.length} completed`, `已完成 ${doneCount}／${exps.length}`)) : null,
      // the button names the language it switches to, in that language
      h('button.btn.ghost.lang-btn', { type: 'button', lang: LANG === 'zh' ? 'en' : 'zh-Hant', title: LANG === 'zh' ? 'Switch to English' : '切換為中文', onclick: () => setLang(LANG === 'zh' ? 'en' : 'zh') },
        LANG === 'zh' ? 'English' : '中文')));

  const catalog = h('section.catalog', { id: 'catalog' },
    h('div.catalog-head', null, h('h2', null, 'Experiments'), count),
    h('div.filters', null, levelSeg, h('label.search', { for: 'search', html: icon('search', 16) }, search)),
    fieldRow,
    grid);

  const foot = h('footer.foot', null,
    h('p', null, 'A simulation is practice, not a substitute for supervised lab work. Always follow your institution’s risk assessment and your instructor.'));

  mount(root, head, h('main.home', null, hero, catalog), foot);
  root.className = 'app home-screen';

  function renderFilters() {
    mount(levelSeg, ...[['all', 'All levels'], ...Object.entries(LEVEL_LONG)].map(([id, label]) =>
      h('button', { type: 'button', class: f.level === id ? 'on' : '', 'aria-pressed': String(f.level === id), onclick: () => { f.level = id; renderFilters(); renderGrid(); } }, label)));
    mount(fieldRow, ...[['all', 'All fields'], ...Object.entries(FIELD_NAMES)].map(([id, label]) => {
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
      (!f.q || [e.title, e.subtitle, e.topics.join(' '), e.field, e.objective].join(' ').toLowerCase().includes(f.q)));
    count.textContent = list.length === exps.length ? `${exps.length} experiments` : `${list.length} of ${exps.length} experiments`;
    let lastLevel = '';
    mount(grid, list.length ? list.flatMap((e) => {
      const cv = /** @type {any} */ (h('canvas', { 'aria-hidden': 'true' }));
      cv._exp = e;
      const done = store.done[e.id];
      const card = h('a.card', { href: `#${e.id}`, 'aria-label': `${e.title}. ${e.subtitle}` },
        h('div.thumb', null, cv, h('span.tile', null, e.symbol),
          done ? h('span.badge', { title: `Best score ${done.score}`, html: `${icon('star', 13).repeat(done.stars)}<b>${done.score}</b>` }) : null),
        h('div.card-body', null,
          h('h3', null, e.title),
          h('p', null, e.subtitle),
          h('div.meta', null,
            h('span.lvl', { class: e.level }, LEVEL_NAMES[e.level]),
            h('span', null, FIELD_NAMES[e.field]),
            h('span', null, `${e.minutes} min`),
            h('span.diff', { title: `Difficulty ${e.difficulty} of 3`, 'aria-label': `Difficulty ${e.difficulty} of 3` }, '●'.repeat(e.difficulty) + '○'.repeat(3 - e.difficulty)))));
      if (io) io.observe(cv);
      else requestAnimationFrame(() => renderThumb(cv, e));
      // a heading at the start of each level when several levels are listed together
      if (f.level === 'all' && e.level !== lastLevel) {
        lastLevel = e.level;
        const n = list.filter((x) => x.level === e.level).length;
        return [h('h3.grid-head', null, LEVEL_LONG[e.level], h('small', null, `${n} experiment${n === 1 ? '' : 's'}`)), card];
      }
      return [card];
    }) : h('p.empty', null, 'No experiment matches those filters. Clear the search or pick another level.'));
  }

  renderFilters();
  renderGrid();
  const stopHero = heroScene(heroCv);

  return {
    snapshot: () => null,
    destroy() {
      stopHero();
      io && io.disconnect();
    },
  };
}
