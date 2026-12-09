// A stand-in for a canvas whose 2D context writes SVG instead of pixels.
// It covers the drawing calls the renderer makes, no more: paths, fills and strokes, dashes,
// text, translate/rotate, one level of clipping per save, and pictures.

const n = (v) => String(Math.round(v * 1000) / 1000);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Colours as SVG wants them: rgba() split into a colour and an opacity. */
function paint(kind, color) {
  const m = /^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/.exec(color);
  if (!m) return ` ${kind}="${esc(color)}"`;
  return Number(m[4]) === 0 ? ` ${kind}="none"` : ` ${kind}="rgb(${m[1]},${m[2]},${m[3]})" ${kind}-opacity="${m[4]}"`;
}

class SvgContext {
  constructor(owner) {
    this.owner = owner;
    this.out = [];
    this.defs = [];
    this.stack = [];
    this.m = [1, 0, 0, 1, 0, 0];
    this.d = '';
    this.open = 0; // clip groups opened since the last save
    this.fillStyle = '#000'; this.strokeStyle = '#000';
    this.lineWidth = 1; this.lineCap = 'butt'; this.lineJoin = 'miter'; this.lineDashOffset = 0;
    this.dash = [];
    this.font = '10px sans-serif'; this.textAlign = 'start'; this.textBaseline = 'alphabetic';
    this.measure = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  }

  // ---- state --------------------------------------------------------------

  save() {
    const { m, fillStyle, strokeStyle, lineWidth, lineCap, lineJoin, lineDashOffset, dash, font, textAlign, textBaseline, open } = this;
    this.stack.push({ m: [...m], fillStyle, strokeStyle, lineWidth, lineCap, lineJoin, lineDashOffset, dash, font, textAlign, textBaseline, open });
    this.open = 0;
  }
  restore() {
    const s = this.stack.pop();
    if (!s) return;
    for (let i = 0; i < this.open; i++) this.out.push('</g>');
    Object.assign(this, s);
  }
  setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; }
  transform(a, b, c, d, e, f) {
    const [A, B, C, D, E, F] = this.m;
    this.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  rotate(t) { const c = Math.cos(t), s = Math.sin(t); this.transform(c, s, -s, c, 0, 0); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  setLineDash(d) { this.dash = [...d]; }
  getLineDash() { return [...this.dash]; }
  measureText(t) {
    if (!this.measure) return { width: String(t).length * parseFloat(this.font) * 0.55 };
    this.measure.font = this.font;
    return this.measure.measureText(t);
  }

  // ---- paths --------------------------------------------------------------

  pt(x, y) { const [a, b, c, d, e, f] = this.m; return [a * x + c * y + e, b * x + d * y + f]; }
  add(cmd, ...xy) {
    let s = cmd;
    for (let i = 0; i < xy.length; i += 2) { const p = this.pt(xy[i], xy[i + 1]); s += `${n(p[0])} ${n(p[1])} `; this.last = [xy[i], xy[i + 1]]; }
    this.d += s;
  }
  beginPath() { this.d = ''; this.last = null; this.start = null; }
  moveTo(x, y) { this.add('M', x, y); this.start = [x, y]; }
  lineTo(x, y) { if (!this.last) return this.moveTo(x, y); this.add('L', x, y); }
  closePath() { if (this.d) { this.d += 'Z '; this.last = this.start; } }
  quadraticCurveTo(cx, cy, x, y) { if (!this.last) this.moveTo(cx, cy); this.add('Q', cx, cy, x, y); }
  bezierCurveTo(ax, ay, bx, by, x, y) { if (!this.last) this.moveTo(ax, ay); this.add('C', ax, ay, bx, by, x, y); }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  arc(x, y, r, a0, a1, anticlockwise = false) {
    const TAU = 2 * Math.PI;
    let sweep = a1 - a0;
    // The same normalisation browsers apply, so a turn from 0 to 2π is a full circle in either direction.
    if (!anticlockwise) { if (sweep >= TAU) sweep = TAU; else if (sweep < 0) sweep = TAU - ((-sweep) % TAU); }
    else if (sweep <= -TAU) sweep = -TAU; else if (sweep > 0) sweep = -(TAU - (sweep % TAU));
    const at = (t) => [x + r * Math.cos(t), y + r * Math.sin(t)];
    const first = at(a0);
    if (this.last) this.lineTo(...first); else this.moveTo(...first);
    // Pieces of at most a quarter turn, each as one cubic: exact enough and safe under any transform.
    const steps = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9)), step = sweep / steps, k = (4 / 3) * Math.tan(step / 4);
    for (let i = 0; i < steps; i++) {
      const t0 = a0 + i * step, t1 = t0 + step, [x0, y0] = at(t0), [x1, y1] = at(t1);
      this.bezierCurveTo(x0 - k * r * Math.sin(t0), y0 + k * r * Math.cos(t0), x1 + k * r * Math.sin(t1), y1 - k * r * Math.cos(t1), x1, y1);
    }
  }
  arcTo(x1, y1, x2, y2, r) {
    if (!this.last) this.moveTo(x1, y1);
    const [x0, y0] = this.last;
    const ax = x0 - x1, ay = y0 - y1, bx = x2 - x1, by = y2 - y1, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    const cross = ax * by - ay * bx;
    if (!la || !lb || !r || Math.abs(cross) < 1e-12) { this.lineTo(x1, y1); return; }
    const cos = (ax * bx + ay * by) / (la * lb), half = Math.acos(Math.max(-1, Math.min(1, cos))) / 2;
    const t = r / Math.tan(half), h = r / Math.sin(half);
    const ux = ax / la, uy = ay / la, vx = bx / lb, vy = by / lb;
    const p = [x1 + ux * t, y1 + uy * t], q = [x1 + vx * t, y1 + vy * t];
    let mx = ux + vx, my = uy + vy; const lm = Math.hypot(mx, my); mx /= lm; my /= lm;
    const cx = x1 + mx * h, cy = y1 + my * h;
    this.lineTo(...p);
    this.arc(cx, cy, r, Math.atan2(p[1] - cy, p[0] - cx), Math.atan2(q[1] - cy, q[0] - cx), cross > 0);
  }

  // ---- drawing ------------------------------------------------------------

  /** Stroke widths and dashes follow the transform's scale, which is uniform wherever the renderer uses one. */
  get k() { return Math.hypot(this.m[0], this.m[1]); }
  strokeAttrs() {
    const k = this.k;
    let s = paint('stroke', this.strokeStyle) + ` stroke-width="${n(this.lineWidth * k)}"`;
    if (this.lineCap !== 'butt') s += ` stroke-linecap="${this.lineCap}"`;
    if (this.lineJoin !== 'miter') s += ` stroke-linejoin="${this.lineJoin}"`;
    if (this.dash.length) {
      s += ` stroke-dasharray="${this.dash.map((v) => n(v * k)).join(' ')}"`;
      if (this.lineDashOffset) s += ` stroke-dashoffset="${n(this.lineDashOffset * k)}"`;
    }
    return s;
  }
  fill() { if (this.d) this.out.push(`<path d="${this.d.trim()}"${paint('fill', this.fillStyle)}/>`); }
  stroke() { if (this.d) this.out.push(`<path d="${this.d.trim()}" fill="none"${this.strokeAttrs()}/>`); }
  clip() {
    const id = 'clip' + this.defs.length;
    this.defs.push(`<clipPath id="${id}"><path d="${this.d.trim()}"/></clipPath>`);
    this.out.push(`<g clip-path="url(#${id})">`);
    this.open++;
  }
  withPath(fn) { const keep = [this.d, this.last, this.start]; fn(); [this.d, this.last, this.start] = keep; }
  fillRect(x, y, w, h) { this.withPath(() => { this.beginPath(); this.rect(x, y, w, h); this.fill(); }); }
  strokeRect(x, y, w, h) { this.withPath(() => { this.beginPath(); this.rect(x, y, w, h); this.stroke(); }); }
  clearRect() {}

  textAttrs(str, x, y, maxWidth) {
    const f = /^(.*?)([\d.]+)px\s+(.*)$/.exec(this.font) || [null, '', '10', 'sans-serif'];
    const anchor = { center: 'middle', right: 'end', end: 'end' }[this.textAlign] || 'start';
    const base = { middle: 'central', top: 'text-before-edge', hanging: 'hanging', bottom: 'text-after-edge', ideographic: 'ideographic' }[this.textBaseline];
    let s = ` font-family="${esc(f[3])}" font-size="${n(Number(f[2]))}"`;
    if (/bold/.test(f[1])) s += ' font-weight="bold"';
    if (/italic/.test(f[1])) s += ' font-style="italic"';
    if (anchor !== 'start') s += ` text-anchor="${anchor}"`;
    if (base) s += ` dominant-baseline="${base}"`;
    // Canvas squeezes text that is wider than the room it was given.
    const width = this.measureText(str).width;
    if (maxWidth !== undefined && width > maxWidth) s += ` textLength="${n(maxWidth)}" lengthAdjust="spacingAndGlyphs"`;
    const [a, b, c, d, e, g] = this.m;
    const plain = a === 1 && b === 0 && c === 0 && d === 1;
    s += plain ? ` x="${n(x + e)}" y="${n(y + g)}"` : ` x="${n(x)}" y="${n(y)}" transform="matrix(${[a, b, c, d, e, g].map(n).join(' ')})"`;
    return s;
  }
  fillText(str, x, y, maxWidth) {
    if (str === '' || str == null) return;
    this.out.push(`<text${this.textAttrs(str, x, y, maxWidth)}${paint('fill', this.fillStyle)} xml:space="preserve">${esc(str)}</text>`);
  }
  strokeText(str, x, y, maxWidth) {
    if (str === '' || str == null || /^rgba\([^)]*,\s*0(\.0+)?\s*\)$/.test(this.strokeStyle)) return;
    const k = 1; // text keeps its own transform, so the width is not pre-scaled
    this.out.push(`<text${this.textAttrs(str, x, y, maxWidth)} fill="none"${paint('stroke', this.strokeStyle)} stroke-width="${n(this.lineWidth * k)}" stroke-linejoin="${this.lineJoin}" xml:space="preserve">${esc(str)}</text>`);
  }
  drawImage(image, x, y, w, h) {
    let href = '';
    try { href = image.toDataURL ? image.toDataURL('image/png') : image.src; } catch { return; } // a picture from another site cannot be copied out
    if (!href) return;
    const [a, b, c, d, e, f] = this.m;
    this.out.push(`<image href="${esc(href)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none" transform="matrix(${[a, b, c, d, e, f].map(n).join(' ')})"/>`);
  }
}

/** Give this to Renderer in place of a canvas; after draw(), toString() is the SVG document. */
export class SvgCanvas {
  constructor() { this.width = 0; this.height = 0; this.style = {}; this.ctx = new SvgContext(this); }
  getContext() { return this.ctx; }
  toString() {
    const c = this.ctx;
    while (c.stack.length) c.restore();
    const defs = c.defs.length ? `<defs>${c.defs.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" stroke-miterlimit="10">${defs}\n${c.out.join('\n')}\n</svg>`;
  }
}
