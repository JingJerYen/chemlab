// @ts-check
// Minimal DOM helpers.

/**
 * Create an element.
 * @param {string} tag  'div', 'button.primary', 'span.chip.small'
 * @param {Record<string, any> | null} [attrs]  html: raw HTML, on*: listeners, dataset: object
 * @param {...any} kids
 * @returns {HTMLElement}
 */
export function h(tag, attrs, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  add(el, kids);
  return el;
}

function add(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) add(el, k);
    else el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

/** Replace the children of an element. */
export function mount(el, ...kids) {
  el.replaceChildren();
  add(el, kids);
  return el;
}

/**
 * Press-and-hold behaviour for a button (pointer, touch and keyboard).
 * @param {() => void} down
 * @param {() => void} [up]
 * @param {(by: number) => void} [step] what the arrow keys do: 1 up or right, -1 down or left
 */
export function holdable(down, up, step) {
  // a button only lets go of what it is holding itself: pressing the next button blurs this one,
  // and that must not release the new press
  let held = false;
  const press = () => {
    held = true;
    down();
  };
  const release = () => {
    if (!held) return;
    held = false;
    up && up();
  };
  const arrows = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
  return {
    onpointerdown: (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      press();
    },
    onpointerup: release,
    onpointercancel: release,
    onlostpointercapture: release,
    onkeydown: (e) => {
      if (step && arrows[e.key]) {
        e.preventDefault();
        step(arrows[e.key]);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) press();
      }
    },
    onkeyup: (e) => {
      if (e.key === ' ' || e.key === 'Enter') release();
    },
    onblur: release,
    oncontextmenu: (e) => e.preventDefault(),
  };
}

export const $ = (sel, root = /** @type {ParentNode} */ (document)) => /** @type {HTMLElement | null} */ (root.querySelector(sel));

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Read a CSS custom property from the root. */
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
