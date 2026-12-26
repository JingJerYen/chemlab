// @ts-check
// Entry point: loads the catalog and routes between the catalog (#home) and a lab (#<experiment-id>).
import { LANG, applyLang, tr } from './lang.js';
import { loadExperiments } from './registry.js';
import { openHome } from './ui/home.js';
import { openLab } from './ui/lab.js';
import { h, mount } from './ui/dom.js';
import { keepOnDevice } from './ui/install.js';

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const host = /** @type {any} */ (window).claude;

/** @type {import('./types').Experiment[]} */
let exps = [];
/** @type {any} */
let screen = null;
/** The experiment that is about to open begins where it was left. @type {{id: string, run: import('./engine/runner.js').SavedRun} | null} */
let resume = null;

// the fonts come from another host, which may be slow or out of reach: nothing waits for them
const fonts = /** @type {HTMLLinkElement | null} */ (document.getElementById('fonts'));
if (fonts) {
  const use = () => { fonts.media = 'all'; };
  if (fonts.sheet) use();
  else fonts.addEventListener('load', use);
}

const currentId = () => decodeURIComponent(location.hash.replace(/^#/, ''));

/**
 * There is never more than one lab on the way back: going back from an experiment leads to the catalog, and
 * from the catalog out of the app.
 * @param {string} id
 * @param {import('./engine/runner.js').SavedRun | null} [run] where to carry on
 */
function go(id, run = null) {
  resume = run ? { id, run } : null;
  if (currentId() === id) return route();
  if (screen && screen.scene) {
    try {
      history.replaceState(history.state, '', `#${id}`);
      return route();
    } catch { /* not in this frame: then it is one more step back */ }
  }
  location.hash = id;
}

/** Out of the lab, the way the back button of the phone goes. */
function leave() {
  if (window === window.top && history.state && history.state.fromCatalog) history.back();
  else go('home');
}

function route() {
  const id = currentId();
  if (id === 'catalog') return;
  const exp = exps.find((e) => e.id === id);
  const fromCatalog = !!screen && !screen.scene;
  if (screen) screen.destroy();
  screen = null;
  window.scrollTo(0, 0);
  root.scrollTop = 0;
  const run = resume && resume.id === id ? resume.run : null;
  resume = null;
  if (exp) {
    if (fromCatalog) {
      try {
        history.replaceState({ fromCatalog }, '');
      } catch { /* not in this frame */ }
    }
    const sameLevel = exps.filter((e) => e.level === exp.level);
    const next = sameLevel[sameLevel.indexOf(exp) + 1] || exps[exps.indexOf(exp) + 1] || null;
    screen = openLab(root, exp, { resume: run, next, onExit: leave, onOpen: go });
    document.title = `${exp.title} · ChemLab`;
  } else {
    screen = openHome(root, exps, { onOpen: go });
    document.title = 'ChemLab';
  }
}

async function start(saved) {
  applyLang();
  try {
    exps = await loadExperiments();
  } catch (err) {
    console.error(err);
    mount(root, h('p.boot', null, tr('The experiment catalog could not be loaded. Reload the page to try again.', '無法載入實驗目錄，請重新整理頁面再試一次。')));
    return;
  }
  if (saved && saved.id) {
    if (saved.run) resume = { id: saved.id, run: saved.run };
    if (currentId() !== saved.id) history.replaceState(null, '', `#${saved.id}`);
  }
  // the catalog is redrawn when it comes back, and goes to where it was by itself
  history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', route);
  route();
  host?.hot?.snapshot?.(() => {
    const run = screen && screen.snapshot ? screen.snapshot() : null;
    return run ? { id: currentId(), run } : {};
  });
  // everything is loaded by now: keep a copy on the device, and go over to a newer one if there is one
  keepOnDevice();
  // Handle for tests and for poking at a lab from the console.
  /** @type {any} */ (window).chemlab = {
    get experiments() {
      return exps;
    },
    get screen() {
      return screen;
    },
    lang: LANG,
    go,
  };
}

if (host?.hot?.ready) host.hot.ready(start);
else start(host?.hot?.data ?? {});
