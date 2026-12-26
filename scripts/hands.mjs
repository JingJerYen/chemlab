// Real presses and drags on whatever can be taken hold of on the bench (`scene.grips`), with a mouse or with
// fingers. Shared by the browser tests: they work the apparatus the way a student does, on the drawing itself.

/**
 * @param {import('playwright').Page} page
 * @param {import('playwright').BrowserContext} ctx
 * @param {boolean} [phone] fingers instead of a mouse
 */
export async function hands(page, ctx, phone = false) {
  const cdp = phone ? await ctx.newCDPSession(page) : null;
  /** Fingers on the glass (a mouse has only one). @type {Map<number, {x: number, y: number}>} */
  const fingers = new Map();
  /** @param {'touchStart' | 'touchMove' | 'touchEnd'} type */
  const touch = (type) => /** @type {any} */ (cdp).send('Input.dispatchTouchEvent', { type, touchPoints: [...fingers].map(([id, p]) => ({ id, x: p.x, y: p.y })) });

  /**
   * The camera glides to what is being worked, and what is held travels there too: wait until both have arrived.
   * @param {string} [id] a grip that has to have come to rest as well
   */
  const still = (id = '') => page.evaluate((id) => new Promise((done) => {
    const sc = /** @type {any} */ (window).chemlab.screen.scene;
    const now = () => {
      const q = id && sc.grips.find((/** @type {any} */ g) => g.id === id);
      const at = q && q.at();
      return [...sc.view, ...(at ? [at.x, at.y] : [])];
    };
    let last = now();
    let n = 0;
    const t0 = performance.now();
    const look = () => {
      const v = now();
      n = v.length === last.length && v.every((x, i) => Math.abs(x - last[i]) < 0.3) ? n + 1 : 0;
      last = v;
      if (n >= 8 || performance.now() - t0 > 4000) done(null);
      else requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }), id);

  /** What can be taken hold of right now. @returns {Promise<string[]>} */
  const grips = () => page.evaluate(() => /** @type {any} */ (window).chemlab.screen.scene.grips.map((/** @type {any} */ q) => q.id));

  /** Where a grip is on the screen. @param {string} id @returns {Promise<{x: number, y: number}>} */
  const where = async (id) => {
    await still(id);
    const p = await page.evaluate((id) => {
      const sc = /** @type {any} */ (window).chemlab.screen.scene;
      const q = sc.grips.find((/** @type {any} */ g) => g.id === id);
      if (!q) return null;
      const at = q.at();
      return sc.toClient(at.x, at.y);
    }, id);
    if (!p) throw new Error(`nothing called "${id}" to take hold of (there is: ${(await grips()).join(', ') || 'nothing'})`);
    return p;
  };

  /**
   * Centre of a piece of apparatus on the screen. When a step is over the camera stays close to it for a moment:
   * wait until what is looked for (and what it is going to be dragged to) is in the picture.
   * @param {string} id
   * @param {string} [other]
   * @returns {Promise<{x: number, y: number}>}
   */
  const item = async (id, other = id) => {
    await page.waitForFunction((ids) => {
      const sc = /** @type {any} */ (window).chemlab.screen.scene;
      return !sc.focus || ids.every((/** @type {string} */ it) => sc.focus.includes(it));
    }, [id, other], { timeout: 3000 }).catch(() => {});
    await still();
    return page.evaluate((id) => {
      const sc = /** @type {any} */ (window).chemlab.screen.scene;
      const b = sc.bbox(sc.item(id));
      return sc.toClient((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
    }, id);
  };

  /** Put a finger (or the mouse) down at a point. */
  const down = async (/** @type {{x: number, y: number}} */ p, finger = 1) => {
    fingers.set(finger, { x: p.x, y: p.y });
    if (cdp) return void (await touch('touchStart'));
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
  };
  const move = async (/** @type {number} */ x, /** @type {number} */ y, finger = 1, steps = 1) => {
    const p = /** @type {{x: number, y: number}} */ (fingers.get(finger));
    if (!cdp) {
      p.x = x;
      p.y = y;
      return void (await page.mouse.move(x, y, { steps }));
    }
    const { x: x0, y: y0 } = p;
    for (let i = 1; i <= steps; i++) {
      p.x = x0 + ((x - x0) * i) / steps;
      p.y = y0 + ((y - y0) * i) / steps;
      await touch('touchMove');
    }
  };
  const up = async (finger = 1) => {
    fingers.delete(finger);
    // (a finger that is missing from the next event has been lifted; "end" lifts all of them)
    if (cdp) await touch(fingers.size ? 'touchMove' : 'touchEnd');
    else await page.mouse.up();
  };

  /** Wait for something to be true in the page. */
  const when = (/** @type {any} */ fn, /** @type {any} */ arg = undefined, timeout = 20000) => page.waitForFunction(fn, arg, { timeout, polling: 20 });

  /**
   * Take hold of something and keep it until the page says to let go.
   * @param {string} id
   * @param {any} until runs in the page
   * @param {{away?: number, arg?: any, finger?: number}} [o] away: how far the finger is dragged off it (CSS px)
   */
  const hold = async (id, until, o = {}) => {
    const p = await where(id);
    await down(p, o.finger);
    if (o.away) await move(p.x + o.away, p.y, o.finger, 4);
    await when(until, o.arg);
    await up(o.finger);
  };

  /** A short touch. @param {string} id @param {number} [finger] */
  const tap = async (id, finger) => {
    await down(await where(id), finger);
    await page.waitForTimeout(30);
    await up(finger);
  };

  /**
   * What the question panel says about the last answer, as it is seen: the colours of the option or of the field and
   * of the verdict, and whether the verdict is on the screen.
   */
  const verdict = () => page.evaluate(() => {
    const said = document.querySelector('.dock .said');
    const at = document.querySelector('.dock .btn.option.wrong, .dock .btn.option.right') || document.querySelector('.dock .answer-box input');
    const all = [...document.querySelectorAll('.dock .btn.option.right')];
    const hue = (/** @type {string} */ c) => { const [r, g, b] = (c.match(/[\d.]+/g) || []).map(Number); return r > g * 1.4 && r > b * 2.2 ? 'red' : g > r * 1.25 && g > b * 1.1 ? 'green' : 'none'; };
    const r = said?.getBoundingClientRect();
    return {
      text: said?.textContent || '',
      said: said ? hue(getComputedStyle(said.querySelector('.said-head') || said).backgroundColor) : 'none',
      answer: at ? hue(getComputedStyle(all[0] || at).borderTopColor) : 'none',
      seen: !!r && r.top >= 0 && Math.min(r.bottom, r.top + 42) <= innerHeight && r.right <= innerWidth,
      again: at instanceof HTMLButtonElement && !at.disabled,
    };
  });

  /** A button at the corner of the bench. @param {string} id */
  const pad = async (id) => {
    const b = page.locator(`.bench-pads [data-pad="${id}"]`);
    if (phone) await b.tap();
    else await b.click();
  };

  /**
   * Go round and round with something in the hand.
   * @param {string} id
   * @param {number} turns per second
   * @param {any} until runs in the page
   */
  const circle = async (id, turns, until, arg = undefined, r = 34) => {
    const c = await where(id);
    await down(c);
    const t0 = Date.now();
    for (let i = 0; ; i++) {
      const t = (Date.now() - t0) / 1000;
      await move(c.x + Math.sin(t * 2 * Math.PI * turns) * r, c.y + (1 - Math.cos(t * 2 * Math.PI * turns)) * r * 0.7);
      if (i % 5 === 4 && (await page.evaluate(until, arg))) break;
      if (t > 30) throw new Error('going round and round did not get there');
    }
    await up();
  };

  /**
   * Shake something up and down (or from side to side) for as long as it takes.
   * @param {string} id
   * @param {any} until runs in the page
   * @param {{far?: number, hz?: number, side?: boolean, arg?: any, finger?: number}} [o] far: how far the hand goes (CSS px)
   */
  const rattle = async (id, until, o = {}) => {
    const c = await where(id);
    await down(c, o.finger);
    const t0 = Date.now();
    for (let i = 0; ; i++) {
      const a = Math.sin(((Date.now() - t0) / 1000) * 2 * Math.PI * (o.hz ?? 2.2)) * (o.far ?? 45);
      await move(o.side ? c.x + a : c.x, o.side ? c.y : c.y + a, o.finger);
      if (i % 4 === 3 && (await page.evaluate(until, o.arg))) break;
      if (Date.now() - t0 > 30000) throw new Error('shaking it did not get there');
      await page.waitForTimeout(8);
    }
    await up(o.finger);
  };

  /**
   * Carry a tool by its grip until its tip is where it is wanted, and keep hold of it (let go with `up`).
   * @param {string} id
   * @param {any} way runs in the page: where the tip is and where it should be, on the bench
   */
  const carry = async (id, way) => {
    if (!fingers.has(1)) await down(await where(id));
    const at = await page.evaluate(way);
    const d = await page.evaluate(({ from, to }) => {
      const sc = /** @type {any} */ (window).chemlab.screen.scene;
      const a = sc.toClient(from.x, from.y);
      const b = sc.toClient(to.x, to.y);
      return { x: b.x - a.x, y: b.y - a.y };
    }, at);
    const p = /** @type {{x: number, y: number}} */ (fingers.get(1));
    await move(p.x + d.x, p.y + d.y, 1, 10);
  };

  /** To and fro, sideways. @param {string} id @param {number} n strokes @param {number} [finger] */
  const shake = async (id, n, finger) => {
    const p = await where(id);
    await down(p, finger);
    for (let i = 0; i < n; i++) await move(p.x + (i % 2 ? -26 : 26), p.y, finger, 3);
    await up(finger);
  };

  /**
   * Turn a knob (or pull a handle) until it reads what it should.
   * @param {string} id
   * @param {() => number} read runs in the page: what it stands at, 0–1
   * @param {number} want 0–1
   * @param {{slide?: boolean, tol?: number}} [o] slide: a handle that is pulled up and down
   */
  const turn = async (id, read, want, o = {}) => {
    const p = await where(id);
    await down(p);
    let off = 0;
    for (let i = 0; i < 60; i++) {
      const d = want - (await page.evaluate(read));
      if (Math.abs(d) <= (o.tol ?? 0.012)) break;
      off += d * (o.slide ? 110 : 160);
      await move(o.slide ? p.x : p.x + off, o.slide ? p.y - off : p.y, 1, 2);
      await page.waitForTimeout(16);
    }
    await up();
  };

  return { still, grips, where, item, down, move, up, when, hold, tap, pad, verdict, circle, rattle, carry, shake, turn };
}

/**
 * Run independent parts of a test side by side: each opens its own page, and most of the time is spent waiting
 * for liquids to run. What a part has to say is printed in one piece when it ends.
 * @param {{name: string, run: (say: (line: string) => void) => Promise<void>}[]} parts
 * @param {number} [jobs]
 */
export async function sideBySide(parts, jobs = 3) {
  const queue = parts.slice();
  let broken = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, parts.length) }, async () => {
    while (queue.length) {
      const part = /** @type {(typeof parts)[number]} */ (queue.shift());
      /** @type {string[]} */
      const lines = [];
      const t0 = Date.now();
      try {
        await part.run((line) => lines.push(line));
      } catch (e) {
        broken++;
        lines.push(`FAIL ${part.name}: ${String(/** @type {any} */ (e).message || e).split('\n')[0]}`);
      }
      console.log(`${lines.join('\n')}\n     (${part.name}: ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
  }));
  return broken;
}
