// @ts-check
// ChemLab as an app on the device: how it can be put there from this browser, the copy that lets it open
// whatever the connection, and newer versions of it.
import { store } from './store.js';

const nav = /** @type {any} */ (navigator);
const host = /** @type {any} */ (window).claude;

/** @type {any} the browser's own offer to install, held back until somebody asks for it */
let offer = null;
/** A newer version is on the device already, and is what opens next. */
let newer = false;
/** @type {Set<() => void>} */
const watchers = new Set();
const tell = () => { for (const f of [...watchers]) f(); };

/** Apps that show links in a browser of their own, which can install nothing. @type {[RegExp, string][]} */
const INSIDE = [
  [/\bLine\//, 'LINE'], [/Instagram/, 'Instagram'], [/Barcelona/, 'Threads'], [/Messenger|Orca-Android/, 'Messenger'],
  [/FB(AN|AV|_IAB)/, 'Facebook'], [/MicroMessenger/, 'WeChat'], [/musical_ly|Bytedance/i, 'TikTok'], [/Twitter/, 'X'], [/GSA\//, 'Google'],
];

/**
 * The device and the browser, as far as installing goes.
 * @param {string} ua
 * @param {boolean} [touchMac] an iPad calls itself a Mac, but it has a touch screen
 * @returns {{os: 'iphone' | 'ipad' | 'android' | 'computer', browser: 'safari' | 'chrome' | 'samsung' | 'firefox' | 'other', inside: string}}
 *   inside: the app this page is shown in, '?' when it does not say, '' in a real browser
 */
export function deviceOf(ua, touchMac = false) {
  const os = /iPad/.test(ua) || touchMac ? 'ipad' : /iPhone|iPod/.test(ua) ? 'iphone' : /Android/.test(ua) ? 'android' : 'computer';
  const apple = os === 'iphone' || os === 'ipad';
  const app = os === 'computer' ? undefined : INSIDE.find(([re]) => re.test(ua));
  const nameless = apple ? !/Safari\//.test(ua) : os === 'android' && /; wv\)/.test(ua);
  const browser = /SamsungBrowser/.test(ua) ? 'samsung'
    : /Firefox|FxiOS/.test(ua) ? 'firefox'
      : /CriOS/.test(ua) || (!apple && /Chrome\//.test(ua)) ? 'chrome'
        : /Version\/[\d.]+.*Safari/.test(ua) && !/EdgiOS|OPT\/|OPiOS|DuckDuckGo/.test(ua) ? 'safari' : 'other';
  return { os, browser, inside: app ? app[1] : nameless ? '?' : '' };
}

export const device = deviceOf(nav.userAgent || '', nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);

/** This is the installed app. Looked at once: later on, any page that has gone full screen looks the same. */
const asApp = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || nav.standalone === true;
// a browser and the app it installed share what they store, so the page in the browser learns of it too
if (asApp && device.os !== 'computer') store.installed = true;

/**
 * What asking to install can do here:
 *   done      nothing is left to do: this is the app, or it is known to be on the device
 *   ask       the browser has offered to, and its own dialog does it
 *   steps     by hand, from the browser's menu
 *   inside    not in this app's browser: it has to be opened in a real one first
 *   preview   not from inside another page (an artifact): the address has to be opened first
 *   computer  a phone gets the address from a code; for the computer itself see `offered()`
 * @returns {'done' | 'ask' | 'steps' | 'inside' | 'preview' | 'computer'}
 */
export function installWay() {
  if (asApp) return 'done';
  if (host) return 'preview';
  if (device.os === 'computer') return 'computer';
  if (offer) return 'ask';
  if (device.inside) return 'inside';
  return store.installed ? 'done' : 'steps';
}

export const offered = () => !!offer;
export const updateReady = () => newer;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  offer = e;
  // it is only ever offered where the app is not installed (any more)
  store.installed = false;
  tell();
});
window.addEventListener('appinstalled', () => {
  offer = null;
  if (device.os !== 'computer') store.installed = true;
  tell();
});

/** Show the browser's install dialog. @returns {Promise<boolean>} whether it was accepted */
export async function install() {
  if (!offer) return false;
  const o = offer;
  offer = null;
  o.prompt();
  const choice = await o.userChoice.catch(() => null);
  tell();
  return !!choice && choice.outcome === 'accepted';
}

/** @param {() => void} fn called when what can be done here changes: installing, or going over to a newer version */
export function onAppChange(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}

/** Where ChemLab lives, whatever this page was opened through. */
export function siteAddress() {
  const l = /** @type {HTMLLinkElement | null} */ (document.querySelector('link[rel=canonical]'));
  return l ? l.href : new URL('./', location.href).href;
}

/**
 * Keep the whole site on the device (see sw.js). Called when this page has finished loading, so a newer
 * version may take over at once: this page runs on as it is, and the next one opens with the new version.
 * Does nothing where a page cannot have a service worker (inside another page, plain http).
 */
export async function keepOnDevice() {
  if (!nav.serviceWorker || host) return;
  const sw = nav.serviceWorker;
  try {
    // (the worker of the first version that could be installed asked the network first: a page that came through
    // it is the newest already, and has nothing to go over to)
    const fromCopy = !!sw.controller && !(await caches.has('chemlab-1'));
    const reg = await sw.register('sw.js');
    // The worker that runs is stopped for the one that is ready. When a request of this page reaches it at that
    // very moment it goes on after all: so the page comes to rest first, and is asked again if need be.
    let timer = 0;
    const handOver = () => {
      clearTimeout(timer);
      if (!reg.waiting || !reg.active) return;
      reg.waiting.postMessage({ type: 'use' });
      timer = window.setTimeout(handOver, 4000);
    };
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w && w.addEventListener('statechange', () => w.state === 'installed' && handOver());
    });
    timer = window.setTimeout(handOver, 1500);
    if (fromCopy) {
      sw.addEventListener('controllerchange', () => {
        newer = true;
        tell();
      });
    }
    // the fonts are not part of the site, so the worker is told which of their files this page has used
    const keepFonts = () => {
      const urls = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => /\/\/fonts\.(googleapis|gstatic)\.com\//.test(u));
      if (reg.active) reg.active.postMessage({ type: 'fonts', urls: [...new Set(urls)] });
    };
    let asked = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') return keepFonts();
      // an app on a phone can stay open for days: look for a newer version when it is taken up again
      if (Date.now() - asked < 600000) return;
      asked = Date.now();
      reg.update().catch(() => { /* no connection */ });
    });
    // a phone that runs out of space clears away what the browser has kept, but leaves alone what an app asks it to
    // (Firefox would put the question to the student)
    if (asApp && device.browser !== 'firefox') nav.storage?.persist?.();
    await sw.ready;
    await document.fonts.ready;
    keepFonts();
  } catch { /* no service worker here: the page still works, it just needs a connection */ }
}
