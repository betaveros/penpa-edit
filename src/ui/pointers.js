// Other people's pointers over the board, in a live room.
//
// Each is a small arrow in a colour worked out from its owner's id for the visit, with the name
// they chose (if any) beside it, laid over
// the board (not drawn into it, so pictures of the board do not have them). What arrives is a
// stranger's data: an id of plain characters, two numbers and a short name
// shown as text, and nothing else is used.

const MOST = 64; // pointers shown at once
const WHO = /^[A-Za-z0-9_-]{1,40}$/;
const RINGS = 24; // pings spreading at once
const SVG = 'http://www.w3.org/2000/svg';

/** A stranger's name for their pointer: one short line of text, shown as text. */
function label(name) {
  if (typeof name !== 'string') return '';
  return [...name.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').trim()].slice(0, 24).join('');
}
const colour = (who) => `hsl(${hue(who)} 75% 45%)`;

function hue(who) {
  let h = 0;
  for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

export class Pointers {
  /**
   * @param layer an element covering the board exactly
   * @param extent () => [width, height] of the board in the coordinates pointers are given in
   */
  constructor(layer, extent) {
    this.layer = layer;
    this.extent = extent;
    this.shown = new Map(); // who → { x, y, name, el }
    this.rings = 0;
    this.rang = new Map(); // who → when their last ping was shown
    this.due = false;
  }

  /** {who, x, y, name?}: that pointer is there now; with ping, it also calls for attention there. {who, gone}: it has left. */
  at(where) {
    const who = where && where.who;
    if (typeof who !== 'string' || !WHO.test(who)) return;
    const had = this.shown.get(who);
    if (where.gone === true || !Number.isFinite(where.x) || !Number.isFinite(where.y)) { had?.el.remove(); this.shown.delete(who); return; }
    if (!had && this.shown.size >= MOST) return;
    const one = had || { el: this.arrow(who) };
    one.x = where.x; one.y = where.y;
    const name = label(where.name);
    if (name !== one.name) { one.name = name; one.el.lastChild.textContent = name; }
    this.shown.set(who, one);
    if (where.ping === true) this.ping(who, where.x, where.y);
    // However fast they arrive, they are placed once a frame.
    if (!this.due) { this.due = true; requestAnimationFrame(() => { this.due = false; this.place(); }); }
  }

  /** A ring spreading from that spot in its owner's colour. A few at a time at most, and one per person every quarter second. */
  ping(who, x, y) {
    const [w, h] = this.extent(), now = Date.now();
    if (!WHO.test(who) || !(x >= 0 && y >= 0 && x <= w && y <= h)) return;
    if (this.rings >= RINGS || now - (this.rang.get(who) || 0) < 250) return;
    this.rang.set(who, now);
    if (this.rang.size > 4 * MOST) this.rang.clear();
    const ring = document.createElement('i');
    ring.className = 'ping';
    ring.style.left = `${(x / w) * 100}%`; ring.style.top = `${(y / h) * 100}%`;
    ring.style.color = colour(who);
    this.rings++;
    const done = () => { if (ring.isConnected) { ring.remove(); this.rings--; } };
    ring.addEventListener('animationend', done);
    setTimeout(done, 2500); // where animations do not run
    this.layer.append(ring);
  }

  place() {
    const [w, h] = this.extent();
    for (const one of this.shown.values()) {
      const inside = one.x >= 0 && one.y >= 0 && one.x <= w && one.y <= h;
      one.el.hidden = !inside;
      if (inside) { one.el.style.left = `${(one.x / w) * 100}%`; one.el.style.top = `${(one.y / h) * 100}%`; }
      if (!one.el.isConnected) this.layer.append(one.el);
    }
  }

  clear() {
    for (const one of this.shown.values()) one.el.remove();
    this.shown.clear();
  }

  arrow(who) {
    const svg = document.createElementNS(SVG, 'svg'), path = document.createElementNS(SVG, 'path');
    svg.setAttribute('viewBox', '0 0 16 16'); svg.setAttribute('width', '16'); svg.setAttribute('height', '16');
    path.setAttribute('d', 'M1.5 1.5 6 14l2.2-5 5.3-2.2z'); // its tip is the spot pointed at
    path.setAttribute('fill', colour(who));
    path.setAttribute('stroke', '#fff'); path.setAttribute('stroke-width', '1.2'); path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    const el = document.createElement('div'), name = document.createElement('span');
    el.className = 'pointer';
    name.style.background = colour(who);
    el.append(svg, name);
    return el;
  }
}
