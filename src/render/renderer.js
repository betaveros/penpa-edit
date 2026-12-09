// Draws a Puzzle onto a canvas. Reads the model; never writes it.

import { Color, Styles, SURFACE, text, arrow } from './style.js';
import { Glyphs } from './glyphs.js';
import { BOARD_GLYPHS } from './board_glyphs.js';
import './emoji.js';
import { profileOf } from './profile.js';

const ROTATE = { UR: -1 / 4, U: -1 / 2, UL: -3 / 4, L: 1, DL: 3 / 4, D: 1 / 2, DR: 1 / 4 };
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const QUAD = {
  1: [[0, 0]],
  2: [[-0.1, 0], [0.1, 0]],
  3: [[-0.1, -0.1], [0.1, -0.1], [0, 0.15]],
  4: [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.15], [0.1, 0.15]],
};
const CIRCLE_BG = { 5: 7, 6: 1, 7: 2, 11: 11 }; // number style → shape style of its backing disc
const NUMBER_DISC = { 1: 0.42, 2: 0.42, 5: 0.17, 6: 0.25, 10: 0.36, 7: 0.42 };

const INSET_BY_LENGTH = ['truncated_square', 'snub_square', 'rhombitrihexagonal'];
const split = (key) => key.split(',').map(Number);
/** Keys may carry a trailing "E" (written by Penpa's edge-overwrite mode). */
const pointOf = (key) => (typeof key === 'string' && key.endsWith('E') ? Number(key.slice(0, -1)) : Number(key));

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  /**
   * @param puzzle Puzzle
   * @param o.scale       device pixels per canvas px
   * @param o.layers      which layers to draw: ['q'] or ['q','a']
   * @param o.overlay     transient editor state (cursor, selection, previews); optional
   * @param o.version     Penpa version of the loaded file, for format quirks
   * @param o.settings    {outlineText, normalBottom}
   * @param o.backdrop    {canvas, x, y, width, height, foreground}: a picture under or over the board; optional
   */
  draw(puzzle, o) {
    const g = (this.g = puzzle.grid), ctx = this.ctx, scale = o.scale || 1;
    this.puzzle = puzzle;
    this.S = g.size;
    this.P = profileOf(g);
    this.custom = puzzle.customColors;
    this.settings = o.settings || {};
    this.style = new Styles(g.size, { outlineText: this.settings.outlineText });
    this.glyphs = new (BOARD_GLYPHS[g.type] || Glyphs)({ size: g.size, theta: g.theta, reflect: g.reflect, version: o.version || [9, 9, 9] }, this.style);
    this.glyphs.point = g.points; // some boards shift a glyph by the shape of the cell it sits in

    const w = Math.floor(g.canvasx * scale), h = Math.floor(g.canvasy * scale);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.canvas.style.width = g.canvasx + 'px';
    this.canvas.style.height = g.canvasy + 'px';
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.base = [scale, 0, 0, scale, 0, 0];
    this.skipped = 0;
    ctx.lineJoin = 'miter'; // some glyphs leave another join behind
    ctx.fillStyle = Color.WHITE;
    ctx.fillRect(0, 0, g.canvasx, g.canvasy);

    const layers = o.layers.map((id) => puzzle.layers[id]);
    const overlay = o.overlay || {};
    this.wrong = overlay.conflictValues || null; // per cell, digits that can no longer go there: pencil marks of them are drawn red
    const each = (fn) => { for (const layer of layers) fn.call(this, layer); };
    const frame = this.frameLines();
    const erased = puzzle.layers.q.marks.deletelineE;

    const passes = {
      frameBold: () => this.frame(frame, erased, true),
      frame: () => this.frame(frame, erased, false),
      surfaces: () => { each((l) => this.surfaces(l, overlay.surfacePreview)); if (overlay.surfacePreview) this.surfacePreview(overlay.surfacePreview); },
      conflicts: () => { for (const c of overlay.conflicts || []) { this.style.surface(ctx, 100); this.fillCell(c); } },
      symbols1: () => each((l) => this.symbols(l, 1)),
      symbols2: () => each((l) => this.symbols(l, 2)),
      squareframes: () => each(this.squareframes),
      thermos: () => { each((l) => this.thermos(l, 'thermo', true)); each((l) => this.thermos(l, 'nobulbthermo', false)); },
      sumArrows: () => each(this.sumArrows),
      walls: () => each(this.walls),
      directions: () => each(this.directions),
      polygons: () => each(this.polygons),
      lines: () => each(this.lines),
      lattice: () => this.lattice(),
      selection: () => { if (overlay.selection) this.selection(overlay.selection); },
      numberDiscs: () => each(this.numberDiscs),
      cages: () => each(this.cages),
      numbers: () => each(this.numbers),
    };
    const picture = o.backdrop;
    const drawPicture = () => ctx.drawImage(picture.canvas, picture.x, picture.y, picture.width, picture.height);
    if (picture && !picture.foreground) drawPicture();
    for (const pass of this.P.order) passes[pass]();
    if (picture && picture.foreground) drawPicture();
    if (overlay.cursor) this.cursor(overlay.cursor);
    if (overlay.freeEnds) this.freeEnds(overlay.freeEnds, overlay.freeColor);
  }

  // ---- helpers ----------------------------------------------------------

  tint(layer, prop, key) { return this.custom ? layer.color[prop][key] : undefined; }
  /**
   * A mark that cannot be drawn (a value of the wrong shape, from a damaged link or a live room)
   * is left out and the rest of the board is drawn as usual.
   */
  skip(err) {
    const { ctx } = this;
    for (let i = 0; i < 16; i++) ctx.restore(); // whatever the mark left saved: rotations, clips
    ctx.setTransform(...this.base);
    ctx.setLineDash([]); ctx.lineJoin = 'miter';
    if (!this.skipped++) console.warn('a mark could not be drawn:', err);
  }
  /** The same for the list marks: wraps a forEach callback. */
  each(fn) { return (...args) => { try { fn(...args); } catch (err) { this.skip(err); } }; }

  path(points, close) {
    const { ctx, g } = this;
    ctx.beginPath();
    points.forEach((p, i) => { const [x, y] = g.xy(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    if (close) ctx.closePath();
  }
  segment(x1, y1, x2, y2) { const c = this.ctx; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  disc(x, y, r) { const c = this.ctx; c.beginPath(); c.arc(x, y, r * this.S, 0, Math.PI * 2, false); c.fill(); c.stroke(); }
  /** Unit steps (-1, 0, 1 per axis, in canvas space) from point a towards point b. */
  heading(a, b) {
    const [ax, ay] = this.g.xy(a), [bx, by] = this.g.xy(b), e = 1e-6;
    return [Math.abs(bx - ax) < e ? 0 : Math.sign(bx - ax), Math.abs(by - ay) < e ? 0 : Math.sign(by - ay)];
  }

  // ---- board ------------------------------------------------------------

  /** Grid lines of the board: an edge shared by two board cells is inner, otherwise frame. */
  frameLines() {
    const g = this.g, [lines, , outer] = this.puzzle.gridStyle;
    const inner = lines === '2' ? 11 : lines === '3' ? 0 : 1, edge = outer === '2' ? inner : 2;
    const frame = new Map();
    for (const c of g.cells) {
      const v = g.vertices(c);
      for (let i = 0; i < v.length; i++) {
        const a = v[i], b = v[(i + 1) % v.length], key = Math.min(a, b) + ',' + Math.max(a, b);
        frame.set(key, frame.has(key) ? inner : edge);
      }
    }
    return frame;
  }
  frame(frame, erased, boldOnly) {
    for (const [key, type] of frame) {
      if (!type || erased[key] || (boldOnly && type !== 2)) continue;
      this.style.line(this.ctx, type);
      this.path(split(key));
      this.ctx.stroke();
    }
  }
  lattice() {
    if (this.puzzle.gridStyle[1] !== '1') return;
    const { ctx, g } = this, seen = new Set();
    ctx.fillStyle = Color.BLACK;
    for (const c of g.cells) {
      let vs = g.vertices(c);
      if (this.P.latticeSkips) {
        // The pyramid's bricks have six vertices; the two mid-side ones are dotted only where a brick meets them.
        const has = (i) => g.cellSet.has(vs[i]);
        vs = [vs[0], vs[2], vs[3], vs[5], ...(has(0) || has(1) ? [vs[1]] : []), ...(has(4) || has(5) ? [vs[4]] : [])];
      }
      for (const v of vs) {
        if (seen.has(v)) continue;
        seen.add(v);
        const [x, y] = g.xy(v);
        ctx.beginPath(); ctx.arc(x, y, this.P.latticeDot, 0, 2 * Math.PI, true); ctx.fill();
      }
    }
  }

  // ---- surfaces ---------------------------------------------------------

  fillCell(c) { this.path(this.g.vertices(c), true); this.ctx.fill(); this.ctx.stroke(); }
  surfaces(layer, preview) {
    const { ctx, g } = this, hide = preview && preview.erase ? new Set(preview.cells) : null;
    for (const key of Object.keys(layer.marks.surface)) { try {
      const c = Number(key), value = layer.marks.surface[key];
      if (!g.isCell(c) || (hide && hide.has(c))) continue; // stray keys on non-cells have no area
      if (Array.isArray(value)) { this.wedges(c, value, layer.color.surface[key]); continue; }
      this.style.surface(ctx, value);
      const tint = this.tint(layer, 'surface', key);
      if (tint) ctx.fillStyle = ctx.strokeStyle = tint;
      this.fillCell(c);
    } catch (err) { this.skip(err); } }
  }
  surfacePreview(p) {
    if (p.erase) return;
    this.style.surface(this.ctx, p.style);
    if (p.color) this.ctx.fillStyle = this.ctx.strokeStyle = p.color;
    for (const c of p.cells) this.fillCell(c);
  }
  /** Multicolour cell: one wedge per colour, clipped to the cell. */
  wedges(c, styles, tints = []) {
    if (!styles.length) return;
    const { ctx, g } = this;
    let colors = styles.map((s, i) => tints[i] || SURFACE[s]);
    while (colors.length < 3) colors = colors.flatMap((x) => [x, x]); // too few wedges would not cover the cell
    const [x, y] = g.xy(c), n = colors.length;
    const ray = (i) => { const a = (i * 2 * Math.PI) / n - 1.2; return [x + Math.cos(a) * 2 * this.S, y + Math.sin(a) * 2 * this.S]; };
    ctx.save();
    this.path(g.vertices(c));
    ctx.clip();
    ctx.setLineDash([]); ctx.lineWidth = 0.5; ctx.lineCap = 'square';
    colors.forEach((color, i) => {
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(...ray(i)); ctx.lineTo(...ray(i + 1)); ctx.closePath();
      ctx.fill(); ctx.stroke();
    });
    ctx.restore();
  }

  // ---- symbols ----------------------------------------------------------

  symbols(layer, depth) {
    for (const key of Object.keys(layer.marks.symbol)) { try {
      const [value, name, d] = layer.marks.symbol[key];
      if (d !== depth) continue;
      const [x, y] = this.g.xy(pointOf(key));
      try {
        this.glyphs.draw(this.ctx, x, y, value, name, this.tint(layer, 'symbol', key), pointOf(key));
      } catch (e) {
        if (!this.P.guardGlyphs) console.warn(e); // a shape this board cannot draw (Penpa has the same gaps)
      }
    } catch (err) { this.skip(err); } }
  }

  // ---- paths: frames, thermometers, arrows ------------------------------

  squareframes(layer) {
    const { ctx } = this;
    layer.marks.squareframe.forEach(this.each((cells, i) => {
      if (!cells || !cells[0]) return;
      ctx.setLineDash([]); ctx.lineCap = 'square';
      ctx.strokeStyle = this.tint(layer, 'squareframe', i) || Color.GREY_LIGHT;
      ctx.lineWidth = this.S * this.P.frameWidth;
      this.path(cells); ctx.stroke();
    }));
  }

  /** Does `end` lie on another path of the same family (after that path's first cell)? */
  meets(layer, families, index, end) {
    for (const prop of families) {
      const list = layer.marks[prop] || [];
      for (let k = 0; k < list.length; k++) {
        if (k === index || !list[k]) continue; // Penpa compares indices across both lists; kept for fidelity
        for (let m = 1; m < list[k].length; m++) if (list[k][m] === end) return true;
      }
    }
    return false;
  }

  thermos(layer, prop, bulb) {
    const { ctx, g, S } = this;
    (layer.marks[prop] || []).forEach(this.each((cells, i) => {
      if (!cells || !cells[0]) return;
      const color = this.tint(layer, prop, i) || Color.GREY_LIGHT;
      ctx.setLineDash([]);
      if (bulb) {
        ctx.strokeStyle = Color.TRANSPARENTBLACK; ctx.fillStyle = color;
        const [x, y] = g.xy(cells[0]);
        this.disc(x, y, this.P.thermo[0]);
      }
      ctx.lineCap = 'square'; ctx.strokeStyle = color; ctx.lineWidth = S * this.P.thermo[1];
      this.path(cells.slice(0, -1));
      if (cells.length > 1) {
        const last = cells[cells.length - 1];
        let [x, y] = g.xy(last);
        if (this.P.squareFeatures && this.meets(layer, ['thermo', 'nobulbthermo'], i, last)) {
          // Stop short of a thermometer this one runs into.
          const [sx, sy] = this.heading(cells[cells.length - 2], last), r = (sx && sy ? 0.316 : 0.44) * S;
          x -= sx * r; y -= sy * r;
        }
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }));
  }

  arrowHead(x1, y1, x2, y2, size) {
    const { ctx, S } = this;
    ctx.lineJoin = 'bevel';
    ctx.beginPath();
    arrow(ctx, x1, y1, x2, y2, [-0.00001, 0, -size * S, size * S]);
    ctx.stroke();
    ctx.lineJoin = 'miter';
  }

  sumArrows(layer) {
    const { ctx, g } = this;
    (layer.marks.arrows || []).forEach(this.each((cells, i) => {
      if (!cells || !cells[0]) return;
      const color = this.tint(layer, 'arrows', i) || Color.GREY_DARK_LIGHT;
      ctx.setLineDash([]); ctx.lineCap = 'square'; ctx.strokeStyle = color; ctx.lineWidth = 3;
      this.path(cells.slice(0, -1)); ctx.stroke();
      const j = cells.length - 1;
      if (!j) return;
      const [x1, y1] = g.xy(cells[j - 1]), [x2, y2] = g.xy(cells[j]);
      // On square boards the head overshoots the last cell's centre, or stops short of an arrow it runs into.
      const f = !this.P.squareFeatures ? 0 : this.meets(layer, ['arrows', 'direction'], i, cells[j]) ? -0.1 : 0.2;
      this.arrowHead(x1, y1, x2 + (x2 - x1) * f, y2 + (y2 - y1) * f, this.P.sumArrow[0]);
      ctx.setLineDash([]); ctx.strokeStyle = color; ctx.fillStyle = Color.WHITE; ctx.lineWidth = 3;
      this.disc(...g.xy(cells[0]), this.P.sumArrow[1]);
    }));
  }

  /** Is the start of a direction arrow covered by a sum-box symbol? */
  startsAtSumBox(layer, start) {
    const W = this.g.W;
    if (!W) return false; // sum boxes exist on square boards only
    const reach = { 1: [0, 1], 2: [0, W], 3: [0, 1, 2], 4: [0, W, 2 * W], 5: [0] };
    for (const key of Object.keys(layer.marks.symbol)) { try {
      const [value, name] = layer.marks.symbol[key];
      if (name !== 'sudokumore' || !reach[value]) continue;
      if (reach[value].some((d) => start - d === parseInt(key, 10))) return true;
    } catch (err) { this.skip(err); } }
    return false;
  }

  directions(layer) {
    const { ctx, g, S } = this;
    (layer.marks.direction || []).forEach(this.each((cells, i) => {
      if (!cells || !cells[0]) return;
      ctx.setLineDash([]); ctx.lineCap = 'square'; ctx.lineWidth = 3;
      ctx.strokeStyle = this.tint(layer, 'direction', i) || Color.GREY_DARK_LIGHT;
      let [x0, y0] = g.xy(cells[0]);
      if (this.P.squareFeatures && cells.length > 1 && this.startsAtSumBox(layer, cells[0])) {
        const [sx, sy] = this.heading(cells[0], cells[1]), r = (sx && sy ? 0.3 : 0.4) * S;
        x0 += sx * r; y0 += sy * r;
      }
      ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let j = 1; j < cells.length - 1; j++) ctx.lineTo(...g.xy(cells[j]));
      ctx.stroke();
      const j = cells.length - 1;
      if (!j) return;
      const [x1, y1] = g.xy(cells[j - 1]);
      let [x2, y2] = g.xy(cells[j]);
      if (this.P.squareFeatures && this.meets(layer, ['arrows', 'direction'], i, cells[j])) {
        const [sx, sy] = this.heading(cells[j - 1], cells[j]);
        x2 -= sx * 0.1 * S; y2 -= sy * 0.1 * S;
      }
      this.arrowHead(x1, y1, x2, y2, this.P.directionHead);
    }));
  }

  polygons(layer) {
    const { ctx } = this;
    (layer.marks.polygon || []).forEach(this.each((points, i) => {
      if (!points || points[0] == null) return;
      ctx.setLineDash([]); ctx.lineCap = 'square'; ctx.lineWidth = 1;
      ctx.strokeStyle = ctx.fillStyle = this.tint(layer, 'polygon', i) || Color.BLACK;
      this.path(points); ctx.stroke(); ctx.fill();
    }));
  }

  // ---- lines ------------------------------------------------------------

  cross(point, tint) {
    const { ctx, g, S } = this, [x, y] = g.xy(point), d = 0.2 * S * Math.SQRT1_2;
    this.style.line(ctx, 98);
    if (tint) ctx.strokeStyle = tint;
    this.segment(x + d, y + d, x - d, y - d);
    this.segment(x - d, y + d, x + d, y - d);
  }
  /** Two parallel strokes either side of a→b. */
  doubleLine(x1, y1, x2, y2) {
    const r = 0.15 * this.S, dx = x1 - x2, dy = y1 - y2, d = Math.hypot(dx, dy), ox = (r / d) * dy, oy = (r / d) * dx;
    this.segment(x1 - ox, y1 + oy, x2 - ox, y2 + oy);
    this.segment(x1 + ox, y1 - oy, x2 + ox, y2 - oy);
  }
  lines(layer) {
    const { ctx, g } = this;
    for (const prop of ['line', 'lineE']) {
      const marks = layer.marks[prop];
      for (const key of Object.keys(marks)) { try {
        const type = marks[key], tint = this.tint(layer, prop, key);
        if (type === 98) { this.cross(Number(key), tint); continue; }
        this.style.line(ctx, type);
        if (tint) ctx.strokeStyle = tint;
        const [a, b] = split(key), [x1, y1] = g.xy(a), [x2, y2] = g.xy(b);
        if (type === 30) { this.doubleLine(x1, y1, x2, y2); continue; }
        // On the cube a line between two faces bends at the edge they share.
        const bend = prop === 'line' && this.P.bendLines ? g.edges(a).filter((e) => g.edges(b).includes(e)).pop() : undefined;
        if (prop === 'line' && type === 40) { // short stub
          if (bend !== undefined) {
            const r = 0.6, [mx, my] = g.xy(bend);
            ctx.beginPath(); ctx.moveTo(r * x1 + (1 - r) * mx, r * y1 + (1 - r) * my); ctx.lineTo(mx, my);
            ctx.lineTo((1 - r) * mx + r * x2, (1 - r) * my + r * y2); ctx.stroke();
            continue;
          }
          const r = 0.8;
          this.segment(r * x1 + (1 - r) * x2, r * y1 + (1 - r) * y2, (1 - r) * x1 + r * x2, (1 - r) * y1 + r * y2);
          continue;
        }
        if (bend !== undefined && g.adjacent(b).includes(a)) {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(...g.xy(bend)); ctx.lineTo(x2, y2); ctx.stroke();
          continue;
        }
        if (prop === 'line') {
          // A line that ends on an edge midpoint gets a flat end there.
          const flat = this.P.flatEnds, mid = flat.includes(g.kind(a)) ? [x2, y2] : flat.includes(g.kind(b)) ? [x1, y1] : null;
          if (mid) { this.segment(mid[0], mid[1], (x1 + x2) / 2, (y1 + y2) / 2); ctx.lineCap = 'butt'; }
        }
        this.segment(x1, y1, x2, y2);
      } catch (err) { this.skip(err); } }
    }
  }
  walls(layer) {
    const { ctx } = this;
    for (const key of Object.keys(layer.marks.wall)) { try {
      this.style.line(ctx, layer.marks.wall[key]);
      const tint = this.tint(layer, 'wall', key);
      if (tint) ctx.strokeStyle = tint;
      ctx.lineCap = 'butt';
      this.path(split(key)); ctx.stroke();
    } catch (err) { this.skip(err); } }
  }

  /** Where a cage corner slot is drawn: pulled out towards the cell's vertex. */
  cagePoint(slot) {
    const g = this.g, r = 0.17, [cx, cy] = g.xy(g.cellOf(slot)), [vx, vy] = g.xy(g.cornerVertex(slot));
    if (!INSET_BY_LENGTH.includes(g.type)) return [r * cx + (1 - r) * vx, r * cy + (1 - r) * vy];
    // Boards with very unequal cells: a fixed distance in from the vertex instead of a fraction.
    const d = Math.hypot(vx - cx, vy - cy), k = (0.5 * r * this.S) / d;
    return [vx - k * (vx - cx), vy - k * (vy - cy)];
  }
  cages(layer) {
    const { ctx, g } = this;
    for (const key of Object.keys(layer.marks.cage)) { try {
      const [a, b] = split(key), type = layer.marks.cage[key], tint = this.tint(layer, 'cage', key);
      const sameCell = g.cellOf(a) === g.cellOf(b);
      // Segments that cross between cells use the +100 variant (tighter dashes).
      this.style.line(ctx, sameCell ? type : type + 100, tint);
      if (tint) ctx.strokeStyle = tint;
      const [x1, y1] = this.cagePoint(a), [x2, y2] = this.cagePoint(b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      // Drawn as two halves so the dash pattern is symmetric about the middle.
      if (sameCell) { this.segment(mx, my, x1, y1); this.segment(mx, my, x2, y2); }
      else { this.segment(x1, y1, mx, my); this.segment(x2, y2, mx, my); }
    } catch (err) { this.skip(err); } }
  }

  // ---- numbers ----------------------------------------------------------

  numberDiscs(layer) {
    const { ctx, g } = this;
    for (const key of Object.keys(layer.marks.number)) { try {
      const [, style, sub] = layer.marks.number[key], bg = CIRCLE_BG[style];
      if (!bg) continue;
      const p = pointOf(key);
      let r = NUMBER_DISC[sub];
      if (sub === '4') r = this.isQuad(p, style) ? 0.31 : 0.44;
      if (!r) continue;
      this.style.circle(ctx, bg);
      this.disc(...g.xy(p), r);
    } catch (err) { this.skip(err); } }
  }
  isQuad(point, style) {
    return this.g.isVertex(point) && [5, 6, 7, 11].includes(style) && this.glyphs.version_ge(3, 1, 2);
  }
  withRotation(dir, x, y, fn) {
    if (!dir || ROTATE[dir] === undefined) return fn();
    const ctx = this.ctx;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ROTATE[dir] * Math.PI); ctx.translate(-x, -y);
    fn();
    ctx.restore();
  }

  /** The backing disc of a circled number style. */
  numberDisc(type, x, y, r) {
    if (!CIRCLE_BG[type]) return;
    this.style.circle(this.ctx, CIRCLE_BG[type]);
    this.disc(x, y, r);
  }

  numbers(layer) {
    const { ctx, g, S, style } = this, N = this.P.numbers, sq = this.P.squareFeatures;
    for (const key of Object.keys(layer.marks.number)) { try {
      const [value, type, sub, dir] = layer.marks.number[key], p = pointOf(key), [x, y] = g.xy(p);
      const drop = sq && LOWER.indexOf(value) !== -1 ? 0 : 1; // square boards: a lone lowercase letter sits on the centre line
      const disc = (r) => { if (!sq) this.numberDisc(type, x, y, r); }; // square boards draw these in an earlier pass
      this.withRotation(sq ? dir : null, x, y, () => {
        switch (sub) {
          case '1': {
            const [r, f, dy] = N.plain;
            disc(r);
            style.font(ctx, f * S, type);
            text(ctx, value, x, y + (sq && this.settings.normalBottom ? 0.16 : dy) * drop * S, S * N.width);
            break;
          }
          case '2': disc(N.arrow.disc ?? N.plain[0]); this.numberWithArrow(value, type, x, y); break;
          case '4': disc(N.tapaDisc); this.tapa([...String(value)], type, p, x, y); break;
          case '5': case '6': case '10': {
            const [r, f, dy] = sub === '5' ? N.small : sub === '6' ? N.medium : N.big;
            disc(r);
            if (sq && !value) break;
            style.font(ctx, f * S, type);
            const lines = sub === '5' && N.stackSmall ? String(value).split('\\n') : [value];
            if (lines.length > 1) { this.stacked(lines, p, x, y + dy * S); break; }
            const width = S * (sq && sub !== '10' ? 0.9 : N.width);
            if (this.wrong && this.wrong[p]) this.markedText(String(value), this.wrong[p], x, y + dy * drop * S, width, f * S, type);
            else text(ctx, value, x, y + dy * drop * S, width);
            break;
          }
          case '7': disc(N.candidates.disc); this.candidates(value, type, x, y, this.wrong && this.wrong[p]); break;
          case '8': this.longText(String(value), type, x, y); break;
        }
      });
    } catch (err) { this.skip(err); } }
    const slot = N.slot;
    for (const key of Object.keys(layer.marks.numberS)) { try {
      const [raw, type, dir] = layer.marks.numberS[key], [x, y] = g.xy(Number(key)), value = String(raw);
      if (type === 5 && slot.square5) { style.circle(ctx, 7); this.glyphs.draw_polygon(ctx, x, y, 0.27, 4, 45); }
      else if (type === 5 || type === 6 || type === 7 || (sq && type === 11)) this.numberDisc(type, x, y, slot.disc);
      this.withRotation(sq ? dir : null, x, y, () => {
        style.font(ctx, slot.font * S, type);
        if (slot.leftIfLong && value.length > 2) { ctx.textAlign = 'left'; text(ctx, value, x - 0.15 * S, y + 0.03 * S); return; }
        ctx.textAlign = 'center';
        const wrong = this.wrong && this.wrong[g.cellOf(Number(key))];
        if (wrong && wrong.includes(parseInt(value, 10))) ctx.fillStyle = Color.RED;
        text(ctx, value, x, y + 0.03 * S, slot.width ? S * slot.width : undefined);
      });
    } catch (err) { this.skip(err); } }
  }

  /** Centre pencil marks drawn digit by digit, so that the ones in `wrong` can be red. */
  markedText(value, wrong, x, y, maxWidth, size, type) {
    const { ctx, style } = this;
    let width = ctx.measureText(value).width;
    if (width > maxWidth) { style.font(ctx, (maxWidth / width) * size, type); width = maxWidth; } // shrink to fit, as squeezing would
    ctx.textAlign = 'left';
    let dx = -width / 2;
    for (const ch of value) {
      const fill = ctx.fillStyle, n = parseInt(ch, 10);
      if (wrong.includes(Number.isNaN(n) ? ch : n)) ctx.fillStyle = Color.RED;
      text(ctx, ch, x + dx, y, maxWidth);
      dx += ctx.measureText(ch).width;
      ctx.fillStyle = fill;
    }
    ctx.textAlign = 'center';
  }

  /** Cube faces: lines of a small number step along the face's slant. */
  stacked(lines, point, x, y) {
    const S = this.S, [dx, dy] = { top: [0, 0.3], left: [0.23, 0.4], right: [0.25, 0.15] }[this.g.cubeSide(point)];
    lines.forEach((line, j) => { if (line) text(this.ctx, line, x + j * dx * 0.8 * S, y + j * dy * 0.8 * S, S * 0.8); });
  }

  numberWithArrow(value, type, x, y) {
    const { ctx, g, S, style } = this, N = this.P.numbers, A = N.arrow;
    style.font(ctx, A.font * S, type);
    let dir = A.names[String(value).slice(-2)];
    if (dir !== undefined) {
      dir = (dir - g.theta + 360) % 360;
      if (g.reflect[0] === -1) dir = (180 - dir + 360) % 360;
      if (g.reflect[1] === -1) dir = (360 - dir + 360) % 360;
    }
    const lay = A.layouts[dir];
    if (!lay) {
      style.font(ctx, N.plain[1] * S, type);
      text(ctx, value, x, y + N.plain[2] * S, S * N.width);
      return;
    }
    text(ctx, String(value).slice(0, -2), x + lay[0] * S, y + lay[1] * S, S * (A.width[dir] ?? A.width.other));
    ctx.beginPath();
    arrow(ctx, x + lay[2][0] * S, y + lay[2][1] * S, x + lay[3][0] * S, y + lay[3][1] * S, [0, 1, -A.head * S, 1, -A.head * S, 3]);
    ctx.stroke(); ctx.fill();
  }

  tapa(values, type, point, x, y) {
    const { ctx, S, style } = this, N = this.P.numbers;
    if (this.P.squareFeatures && this.isQuad(point, type)) {
      const spots = QUAD[values.length];
      if (!spots) return;
      style.font(ctx, 0.31 * S, type);
      values.forEach((v, i) => text(ctx, v, x + spots[i][0] * S, y + spots[i][1] * S, S * 0.6));
      return;
    }
    const lay = N.tapa[values.length];
    if (!lay) return;
    style.font(ctx, lay[0] * S, type);
    values.forEach((v, i) => text(ctx, v, x + lay[1][i][0] * S, y + lay[1][i][1] * S, S * 0.8));
  }

  /** 3×3 candidate grid; a single candidate is shown full size. */
  candidates(flags, type, x, y, wrong) {
    const { ctx, S, style } = this, C = this.P.numbers.candidates, on = [];
    for (let j = 0; j < 9; j++) if (flags[j] === 1) on.push(j);
    if (on.length === 1) {
      style.font(ctx, C.one * S, type);
      text(ctx, String(on[0] + 1), x, y + 0.06 * S, S * 0.8);
      return;
    }
    style.font(ctx, C.font * S, type);
    for (const j of on) {
      const fill = ctx.fillStyle;
      if (wrong && wrong.includes(j + 1)) ctx.fillStyle = Color.RED;
      text(ctx, String(j + 1), x + ((j % 3) - 1) * C.gap * S, y + ((((j / 3) | 0) - 1) * C.gap + C.drop) * S);
      ctx.fillStyle = fill;
    }
  }

  longText(value, type, x, y) {
    const { ctx, S, style } = this, f = this.P.numbers.long;
    for (const line of value.split('\n')) {
      style.font(ctx, f * S, type);
      if (type === 5) {
        style.circle(ctx, 7);
        ctx.fillRect(x - 0.2 * S, y - 0.25 * S, ctx.measureText(line).width, f * S);
        style.font(ctx, f * S, type);
      }
      ctx.textAlign = 'left';
      text(ctx, line, x - 0.2 * S, y);
      y += S * f;
    }
  }

  // ---- editor overlays --------------------------------------------------

  cursor({ point, color }) {
    const { ctx, g } = this;
    this.style.line(ctx, 99);
    if (color) ctx.strokeStyle = color;
    ctx.fillStyle = Color.TRANSPARENTBLACK;
    if (g.isCell(point)) { this.path(g.vertices(point), true); ctx.stroke(); }
    else this.glyphs.draw_polygon(ctx, ...g.xy(point), 0.2, 4, 45);
  }
  selection(points) {
    const { ctx, g, S } = this;
    ctx.shadowBlur = 10; ctx.shadowColor = Color.ORANGE_TRANSPARENT;
    this.style.line(ctx, 101);
    const r = (S / 2 - 3.7) / (S / 2);
    for (const p of points) {
      const [x, y] = g.xy(p);
      if (!g.isCell(p)) { ctx.fillStyle = Color.TRANSPARENTBLACK; ctx.lineWidth = 2; this.disc(x, y, 0.15); continue; }
      ctx.beginPath();
      g.vertices(p).forEach((v, i) => {
        const [vx, vy] = g.xy(v), px = x * (1 - r) + vx * r, py = y * (1 - r) + vy * r;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      });
      ctx.closePath(); ctx.stroke();
    }
    ctx.shadowBlur = 0; ctx.shadowColor = Color.TRANSPARENTBLACK;
  }
  /** End markers (and preview) for a free line or polygon being placed. */
  freeEnds(ends, color) {
    const { ctx, g } = this;
    ctx.setLineDash([]); ctx.fillStyle = Color.TRANSPARENTBLACK; ctx.strokeStyle = color || Color.BLUE_LIGHT; ctx.lineWidth = 4;
    const live = ends.filter((p) => p != null && p !== -1);
    for (const p of live) this.disc(...g.xy(p), 0.3);
    if (live.length === 2) { this.path(live); ctx.stroke(); }
  }
}
