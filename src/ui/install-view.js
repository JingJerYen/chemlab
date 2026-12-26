// @ts-check
// What the student sees of installing: a banner on a phone, and a sheet with drawn directions for the browser
// in hand. Browsers that install by themselves show their own dialog instead.
import { tr, LANG } from '../lang.js';
import { zh } from '../engine/chem.js';
import { h, mount } from './dom.js';
import { icon, LOGO } from './icons.js';
import { store } from './store.js';
import { device, install, installWay, offered, onAppChange, siteAddress, updateReady } from './install.js';

/* ------------------------------------------------------------------ drawings: the part of the screen to touch */

/** Signs as the browsers draw them, on a 24 by 24 square. */
const SIGN = {
  back: '<path d="M14.500 5.500 8 12l6.500 6.500"/>',
  next: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>',
  share: '<path d="M12 14.500V3.500M8.500 6.800 12 3.300l3.500 3.500M8.500 9.500h-2v11h11v-11h-2"/>',
  book: '<path d="M12 7c-2-1.600-4.600-2-8-1.500v12c3.400-.500 6-.100 8 1.500 2-1.600 4.600-2 8-1.500v-12c-3.400-.500-6-.100-8 1.500zM12 7v12"/>',
  tabs: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M5 16V6a2 2 0 0 1 2-2h9"/>',
  dots: '<path d="M12 5.500v.1M12 12v.1M12 18.500v.1" stroke-width="3.400"/>',
  lines: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  home: '<path d="M4.500 11.500 12 5l7.500 6.500M7 10v9h10v-9"/>',
  star: '<path d="M12 4.500l2.300 4.900 5.200.700-3.800 3.700.9 5.300-4.600-2.500-4.600 2.500.9-5.300-3.800-3.700 5.200-.700z"/>',
  plus: '<rect x="4.500" y="4.500" width="15" height="15" rx="3.500"/><path d="M12 8.500v7M8.500 12h7"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M12 7.500v6M9.500 11.300l2.500 2.500 2.500-2.500"/>',
};
const sign = (id, x, y, on = false) => `<g class="${on ? 'i-on' : 'i-sign'}" transform="translate(${x - 9} ${y - 9}) scale(.75)">${SIGN[id]}</g>`;
const ring = (x, y, r = 13) => `<circle class="i-halo" cx="${x}" cy="${y}" r="${r + 4}"/><circle class="i-ring" cx="${x}" cy="${y}" r="${r}"/>`;
const svg = (body) => `<svg class="i-art" viewBox="0 0 200 100" aria-hidden="true">${body}</svg>`;
const words = (t, x, y, size, cls = '', anchor = 'start') => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${t}</text>`;
const grey = (x, y, w, hh = 6) => `<rect class="i-grey" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${hh / 2}"/>`;

/** The browser's bar at the top or the bottom of the phone, with one sign to touch. */
function bar(at, signs, on) {
  const x0 = 34;
  const gap = signs.length > 1 ? 132 / (signs.length - 1) : 0;
  const address = (y) => `<rect class="i-field" x="32" y="${y}" width="136" height="17" rx="8.500"/>${words('jingjeryen.github.io', 100, y + 12, 9, 'i-dim', 'middle')}`;
  if (at === 'bottom') {
    return svg(`<path class="i-phone" d="M14 0v78a16 16 0 0 0 16 16h140a16 16 0 0 0 16-16V0"/>${grey(32, 6, 96)}${grey(32, 18, 120)}`
      + `<path class="i-bar" d="M15 32h170v46a15 15 0 0 1-15 15H30a15 15 0 0 1-15-15z"/>${address(37)}`
      + ring(x0 + gap * on, 74) + signs.map((s, i) => sign(s, x0 + gap * i, 74, i === on)).join(''));
  }
  // the address in the middle of the bar, signs on both sides of it
  return svg(`<path class="i-phone" d="M14 100V22A16 16 0 0 1 30 6h140a16 16 0 0 1 16 16v78"/><path class="i-bar" d="M15 58V22A15 15 0 0 1 30 7h140a15 15 0 0 1 15 15v36z"/>`
    + `<rect class="i-field" x="46" y="27" width="80" height="18" rx="9"/>${words('jingjeryen.git…', 86, 39.500, 8.500, 'i-dim', 'middle')}`
    + ring(168, 36, 12) + sign(signs[0], 31, 36) + sign(signs[1], 140, 36) + sign(signs[2], 168, 36, true)
    + grey(32, 70, 110) + grey(32, 84, 84));
}

/** A menu with the line to choose, whose label may be broken over two lines. @param {string} label @param {string} id */
function menu(label, id) {
  const lines = label.split('\n');
  const y = lines.length > 1 ? [47, 60] : [54.500];
  const row = lines.length > 1 ? [32, 36] : [34, 32];
  return svg(`<rect class="i-panel" x="16" y="4" width="168" height="92" rx="12"/>${grey(32, 16, 78)}${sign('book', 164, 19)}`
    + `<rect class="i-pick" x="22" y="${row[0]}" width="156" height="${row[1]}" rx="9"/>${lines.map((t, i) => words(t, 32, y[i], lines.length > 1 ? 12 : Math.min(14, 212 / t.length), 'i-word')).join('')}${sign(id, 163, 50, true)}`
    + `${grey(32, 78, 60)}${sign('star', 164, 81)}`);
}

/** The last dialog, with ChemLab's name and the button to press. */
function confirm(ok, no, o = {}) {
  const app = (x, y) => `<svg class="i-app" x="${x}" y="${y}" width="28" height="28" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.500"/><g transform="translate(4 4) scale(.5)">${LOGO.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
  const button = (x, y) => `<rect class="i-halo" x="${x - 34}" y="${y - 15}" width="68" height="30" rx="15"/><rect class="i-ok" x="${x - 30}" y="${y - 11}" width="60" height="22" rx="11"/>${words(ok, x, y + 4.500, 12.500, 'i-okword', 'middle')}`;
  const name = (x, y) => app(x, y) + words('ChemLab', x + 38, y + 12, 13, 'i-word') + words('jingjeryen.github.io', x + 38, y + 25, 8.500, 'i-dim');
  if (o.top) {
    return svg(`<rect class="i-panel" x="12" y="3" width="176" height="94" rx="12"/>${words(no, 24, 24, 11.500, 'i-dim')}${button(150, 20)}`
      + `<path class="i-line" d="M12 40h176"/>${name(24, 45)}<path class="i-line" d="M24 77h152"/>`
      + `${words(o.toggle, 24, 90, 10.500, 'i-word')}<rect class="i-toggle" x="156" y="80.500" width="21" height="12" rx="6"/><circle class="i-knob" cx="171" cy="86.500" r="4.800"/>`);
  }
  return svg(`<rect class="i-panel" x="12" y="5" width="176" height="90" rx="14"/>${name(26, 16)}${words(no, 94, 78.500, 12, 'i-dim', 'middle')}${button(150, 74)}`);
}

/** A message in a chat, and the browser it has to be opened in. */
const leave = () => svg(`<rect class="i-panel" x="14" y="12" width="70" height="76" rx="12"/><path class="i-pick" d="M25 24h40a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H40l-9 8v-8h-6a4 4 0 0 1-4-4V28a4 4 0 0 1 4-4z"/>${grey(30, 33, 30)}${grey(38, 66, 34)}${grey(50, 76, 22)}`
  + `<path class="i-arrow" d="M94 50h18M106 43l7 7-7 7"/><rect class="i-panel" x="124" y="12" width="62" height="76" rx="12"/><g class="i-on"><circle cx="155" cy="50" r="17"/><path d="M138 50h34M155 33c-12 10-12 24 0 34M155 33c12 10 12 24 0 34"/></g>`);

/* ------------------------------------------------------------------ directions, browser by browser */

/** @returns {{art: string, say: string, more?: string}[]} */
function steps() {
  const { os, browser } = device;
  if (os === 'iphone' || os === 'ipad') {
    // Apple's iPhone User Guide, "Turn a website into an app in Safari"
    const first = os === 'iphone' && browser === 'safari'
      ? { art: bar('bottom', ['back', 'next', 'share', 'book', 'tabs'], 2), say: tr('Tap the Share button', '點「分享」按鈕'), more: tr('Not there? Tap the menu button beside the address first, then Share.', '沒看到？先點網址旁邊的選單按鈕，再點「分享」。') }
      : { art: bar('top', ['back', 'tabs', 'share'], 2), say: tr('Tap the Share button', '點「分享」按鈕'), more: tr('It is beside the address, or in the browser’s menu.', '在網址旁邊，或在瀏覽器的選單裡。') };
    return [
      first,
      { art: menu(tr('Add to Home Screen', '加入主畫面'), 'plus'), say: tr('Scroll down and tap Add to Home Screen', '往下捲，點「加入主畫面」'), more: tr('Not in the list? Tap Edit Actions at the bottom and add it.', '清單裡沒有？捲到最底，點「編輯動作」把它加進來。') },
      { art: confirm(tr('Add', '加入'), tr('Cancel', '取消'), { top: true, toggle: tr('Open as Web App', '打開為網頁 App') }), say: tr('Tap Add', '點「加入」'), more: tr('Leave Open as Web App switched on.', '「打開為網頁 App」要保持開啟。') },
    ];
  }
  if (browser === 'samsung') {
    return [
      { art: bar('bottom', ['back', 'next', 'home', 'star', 'lines'], 4), say: tr('Tap the menu at the bottom right', '點右下角的選單') },
      { art: menu(tr('Add page to', '新增頁面至'), 'plus'), say: tr('Tap Add page to, then Home screen', '點「新增頁面至」，再點「主螢幕」') },
      { art: confirm(tr('Add', '新增'), tr('Cancel', '取消')), say: tr('Tap Add', '點「新增」') },
    ];
  }
  if (browser === 'firefox') {
    return [
      { art: bar('top', ['home', 'tabs', 'dots'], 2), say: tr('Tap the three dots', '點「⋮」選單') },
      { art: menu(tr('Install', '安裝'), 'phone'), say: tr('Tap Install', '點「安裝」'), more: tr('Or Add to Home screen.', '或「加到主畫面」。') },
      { art: confirm(tr('Add', '新增'), tr('Cancel', '取消')), say: tr('Tap Add', '點「新增」'), more: tr('With Chrome it opens without the browser’s bars.', '改用 Chrome 安裝，打開時就不會有瀏覽器的工具列。') },
    ];
  }
  // Google Chrome Help, "Use web apps", Android; older versions call the line "Add to Home screen"
  return [
    { art: bar('top', ['home', 'tabs', 'dots'], 2), say: tr('Tap the three dots at the top right', '點右上角的「⋮」') },
    { art: menu(tr('Install and\ncreate shortcut', '安裝並建立捷徑'), 'phone'), say: tr('Tap Install and create shortcut', '點「安裝並建立捷徑」'), more: tr('Or Add to Home screen, in older versions.', '舊版的名稱是「加到主畫面」。') },
    { art: confirm(tr('Install', '安裝'), tr('Cancel', '取消')), say: tr('Tap Install', '點「安裝」') },
  ];
}

/* ------------------------------------------------------------------ the sheet */

const PROMISE = tr('It opens from the home screen like any other app: full screen, at once, and with no connection.', '從主畫面打開，和一般 App 一樣：全螢幕、馬上就開，沒有網路也能用。');
const appIcon = () => h('span.app-icon', { html: LOGO, 'aria-hidden': 'true' });

/** Copies the address, for pasting into another browser. */
function copyButton() {
  const b = h('button.btn.ghost', { type: 'button' }, tr('Copy the address', '複製網址'));
  b.addEventListener('click', async () => {
    const url = siteAddress();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // the clipboard is closed to this page: copy it the old way
      const f = /** @type {HTMLInputElement} */ (h('input', { value: url, readonly: true, class: 'off-screen' }));
      b.after(f);
      f.select();
      document.execCommand('copy');
      f.remove();
    }
    b.textContent = tr('Copied', '已複製');
  });
  return b;
}

const address = () => h('p.site-address', null, siteAddress().replace(/^https:\/\/|\/$/g, ''));

/** What the sheet says, for the way that is open here. */
function body(state) {
  const way = installWay();
  if (state.asked) {
    return [h('p.install-done', { html: `${icon('check', 22)}<span>${tr('ChemLab is being installed. In a few seconds it is on the home screen.', '正在安裝，幾秒後就會出現在主畫面。')}</span>` })];
  }
  if (way === 'ask') {
    return [h('button.btn.primary.big', { type: 'button', onclick: async () => { state.asked = await install(); state.draw(); } }, tr('Install', '安裝'))];
  }
  if (way === 'inside') {
    const name = device.inside === '?' ? tr('This app', '這個 App') : device.inside;
    // LINE opens an address with this mark in the phone's own browser (LINE Developers, "LINE URL scheme")
    const out = device.inside === 'LINE' ? `${siteAddress()}?lang=${LANG}&openExternalBrowser=1` : '';
    return [
      h('div.install-one', null, h('div', { html: leave() }), h('p', null,
        tr(`${name} shows this page in a browser of its own, which cannot install apps. Open it in ${device.os === 'android' ? 'Chrome' : 'Safari'} instead.`, zh`${name}用的是它自己的瀏覽器，不能安裝 App。請改用 ${device.os === 'android' ? 'Chrome' : 'Safari'} 開啟。`))),
      out
        ? h('a.btn.primary.big', { href: out }, tr('Open in the browser', '用瀏覽器開啟'))
        : h('p.muted', null, tr('Tap the menu in the corner of this screen and choose to open the page in the browser, or copy the address.', '點這個畫面角落的選單，選「在瀏覽器中開啟」；或是複製網址，貼到瀏覽器。')),
      h('div.sheet-actions', null, copyButton()), address(),
    ];
  }
  const code = h('img.qr', { src: 'icons/qr.svg', width: '148', height: '148', alt: tr('Code with the address of ChemLab', '含有 ChemLab 網址的條碼') });
  if (way === 'preview') {
    return [
      h('p', null, tr('This is a preview, and cannot be installed. Open ChemLab’s own address in the phone’s browser and press Install there.', '這裡是預覽，不能直接安裝。請用手機的瀏覽器打開 ChemLab 的網址，再點「安裝」。')),
      device.os === 'computer' ? code : null,
      h('div.sheet-actions', null, h('a.btn.primary', { href: siteAddress(), target: '_blank', rel: 'noopener' }, tr('Open ChemLab', '打開 ChemLab')), copyButton()), address(),
    ];
  }
  if (way === 'computer') {
    return [h('div.install-two', null,
      h('section', null, h('h3', null, tr('On a phone or tablet', '手機或平板')), code,
        h('p', null, tr('Point the phone’s camera at the code, open the page, and press Install there.', '用手機的相機掃描，打開網頁後點「安裝」。')), address()),
      h('section', null, h('h3', null, tr('On this computer', '這台電腦')),
        state.asked === undefined && offered()
          ? h('button.btn.primary.big', { type: 'button', onclick: async () => { await install(); state.draw(); } }, tr('Install', '安裝'))
          : null,
        h('p', null, offered()
          ? tr('ChemLab gets its own window and an icon on the desktop.', 'ChemLab 會有自己的視窗，桌面上也會有圖示。')
          : tr('In Chrome or Edge, use the install icon at the right end of the address bar. If it is not there, ChemLab is installed already.', '在 Chrome 或 Edge 裡，點網址列最右邊的安裝圖示。如果沒有這個圖示，表示已經裝過了。'))))];
  }
  return [
    h('ol.install-steps', null, steps().map((s) => h('li', null, h('div', { html: s.art }), h('div', null, h('strong', null, s.say), s.more ? h('p', null, s.more) : null)))),
    // on an iPhone the app does not share what the browser has kept, and has to fetch its own copy first
    h('p.muted', null, device.os === 'iphone' || device.os === 'ipad'
      ? tr('Then open it once from the home screen while you are online. After that it works offline too.', '裝好後，先在有網路時從主畫面打開一次，之後沒有網路也能用。')
      : tr('Installed already? Open ChemLab from the home screen.', '已經裝過了？直接從主畫面打開 ChemLab。')),
  ];
}

/** Install, or show how. Called from a click. */
export async function askInstall() {
  const phone = device.os !== 'computer';
  /** @type {any} */
  const state = { asked: undefined, draw: () => {} };
  if (installWay() === 'ask') {
    state.asked = await install();
    // turned down: nothing more to say
    if (!state.asked) return;
  }
  const inner = h('div.install-body');
  const box = /** @type {HTMLDialogElement} */ (h('dialog.sheet.install-sheet', { 'aria-label': tr('Install ChemLab', '安裝 ChemLab') },
    h('div.install-head', null, appIcon(),
      h('div', null, h('h2', null, !phone ? tr('Install ChemLab', '安裝 ChemLab') : device.os === 'ipad' ? tr('Put ChemLab on your iPad', '把 ChemLab 裝到 iPad') : tr('Put ChemLab on your phone', '把 ChemLab 裝到手機')), h('p', null, PROMISE)),
      h('button.icon-btn', { type: 'button', 'aria-label': tr('Close', '關閉'), html: icon('close'), onclick: () => box.close() })),
    inner));
  state.draw = () => mount(inner, ...body(state));
  state.draw();
  // the browser may offer to install while the directions are being read
  const stop = onAppChange(state.draw);
  box.addEventListener('close', () => {
    stop();
    box.remove();
  });
  // a click beside the sheet closes it
  box.addEventListener('click', (e) => e.target === box && box.close());
  document.body.append(box);
  box.showModal();
}

/* ------------------------------------------------------------------ on the home screen */

/** A button for the top bar. It is there wherever installing is possible, in whatever way. */
export function installButton() {
  const b = h('button.btn.ghost.install-btn', {
    type: 'button',
    html: `${icon('download', 15)}<span>${device.os === 'computer' ? tr('Install app', '安裝 App') : tr('Install', '安裝')}</span>`,
    onclick: () => askInstall(),
  });
  return b;
}

/** On a phone: what installing is good for, with the button. Goes away for good when it is waved away. */
export function installBanner() {
  const box = h('aside.app-banner.install-banner', { 'aria-label': tr('Install ChemLab', '安裝 ChemLab') }, appIcon(),
    h('div', null, h('strong', null, device.os === 'ipad' ? tr('Put ChemLab on your iPad', '把 ChemLab 裝到 iPad') : tr('Put ChemLab on your phone', '把 ChemLab 裝到手機')), h('span', null, tr('Full screen, and it works offline', '全螢幕，沒有網路也能用'))),
    h('button.btn.primary', { type: 'button', onclick: () => askInstall() }, tr('Install', '安裝')),
    h('button.icon-btn', { type: 'button', 'aria-label': tr('Not now', '先不要'), html: icon('close', 16), onclick: () => { store.first('install-banner'); show(); } }));
  const show = () => {
    box.hidden = device.os === 'computer' || installWay() === 'done' || store.knows('install-banner');
    document.documentElement.classList.toggle('has-install-banner', !box.hidden);
  };
  show();
  return { box, show };
}

/** Shown when a newer version is on the device already: pressing it goes over to that. */
export function updateBanner() {
  const box = h('aside.app-banner.update-banner', { role: 'status' },
    h('div', null, h('strong', null, tr('There is a new version of ChemLab', 'ChemLab 有新版本了'))),
    h('button.btn.primary', { type: 'button', onclick: () => location.reload() }, tr('Update', '更新')));
  const show = () => { box.hidden = !updateReady(); };
  show();
  return { box, show };
}
