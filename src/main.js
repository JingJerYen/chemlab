// @ts-check
// Entry point: loads the catalog and routes between the catalog (#home) and a lab (#<experiment-id>).
import { LANG, applyLang, tr } from './lang.js';
import { loadExperiments } from './registry.js';
import { openHome } from './ui/home.js';
import { openLab } from './ui/lab.js';
import { h, mount } from './ui/dom.js';
import { keepOffline } from './ui/install.js';

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
const host = /** @type {any} */ (window).claude;

/** @type {import('./types').Experiment[]} */
let exps = [];
/** @type {any} */
let screen = null;
/** @type {{id: string, step: number} | null} */
let resume = null;

const currentId = () => decodeURIComponent(location.hash.replace(/^#/, ''));

function go(id) {
  if (currentId() === id) route();
  else location.hash = id;
}

function route() {
  const id = currentId();
  if (id === 'catalog') return;
  const exp = exps.find((e) => e.id === id);
  if (screen) screen.destroy();
  screen = null;
  window.scrollTo(0, 0);
  root.scrollTop = 0;
  if (exp) {
    const sameLevel = exps.filter((e) => e.level === exp.level);
    const next = sameLevel[sameLevel.indexOf(exp) + 1] || exps[exps.indexOf(exp) + 1] || null;
    const at = resume && resume.id === id && resume.step > 0 ? { step: resume.step } : undefined;
    resume = null;
    screen = openLab(root, exp, { resume: at, next, onExit: () => go('home'), onOpen: go });
    document.title = `${exp.title} · ChemLab`;
  } else {
    resume = null;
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
    resume = { id: saved.id, step: saved.step || 0 };
    if (currentId() !== saved.id) history.replaceState(null, '', `#${saved.id}`);
  }
  window.addEventListener('hashchange', route);
  route();
  host?.hot?.snapshot?.(() => {
    const id = currentId();
    const snap = screen && screen.snapshot ? screen.snapshot() : null;
    return snap ? { id, step: snap.step } : {};
  });
  // everything is loaded by now: keep a copy so that the installed app opens with no connection
  keepOffline();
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
