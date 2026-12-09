// Boards whose cells are not squares: hexagons, triangles, the pyramid, the
// isometric cube, the uniform tilings and Penrose rhombi.
//
// These boards have no index arithmetic worth exposing. Each is a table of
// points (cell centres, vertices, edge midpoints, corner and side slots), every
// one knowing its neighbours; the table is built by Penpa's own code (see
// legacy/grids.js) because puzzle data is keyed by its indices. PointGrid wraps
// one table in the same interface SquareGrid offers, so the renderer and the
// tools do not care which they are given.

import { BOARDS, INPUT } from '../legacy/grids.js';

export const BOARD_TYPES = ['hex', 'tri', 'pyramid', 'iso', 'truncated_square', 'tetrakis_square', 'snub_square',
  'cairo_pentagonal', 'rhombitrihexagonal', 'deltoidal_trihexagonal', 'penrose_P3'];

export class PointGrid {
  /**
   * @param {object} o
   * @param {string} o.type one of BOARD_TYPES
   * @param {number} o.nx,o.ny Penpa's two size numbers (side length; for Penrose, side and order)
   * @param {number} o.size cell size in px
   * @param {number[]} [o.space] blank rings/rows, as in Penpa's New Grid form
   * @param {number[]} [o.extra] Penrose parameters [rotational asymmetry, variation]
   * @param {number} [o.theta] @param {number[]} [o.reflect]
   * @param {number} [o.canvasx,o.canvasy,o.centerN] layout from a loaded file
   * @param {number[]} [o.cells] board cells from a loaded file
   */
  constructor(o) {
    this.type = o.type;
    this.nx = o.nx; this.ny = o.ny; this.size = o.size;
    this.space = o.space || [];
    this.extra = o.extra || [0, 0];
    this.theta = o.theta || 0;
    this.reflect = o.reflect || [1, 1];
    this.layout = o.centerN != null && o.canvasx ? { canvasx: o.canvasx, canvasy: o.canvasy, centerN: o.centerN, centerN0: o.centerN0 ?? o.centerN } : null;
    this.cells = o.cells || null;
    this.place();
    const b = this.board;
    // Point types by role. Penpa numbers them differently on every board, so ask which types the
    // tools that work on cells, vertices, edge midpoints and corner slots snap to.
    const ask = (tool, sub) => { b.mode = { qa: 'pu_q', pu_q: { edit_mode: tool, [tool]: [sub] } }; return b.type_set() || []; };
    this.K = { cell: ask('surface', ''), vertex: ask('lineE', '1'), edge: ask('lineE', '4'), corner: ask('cage', '2'), side: [] };
  }

  /**
   * Build the point table and lay it out. With a stored layout this does what Penpa's
   * loader does (build, move the stored centre point to the canvas centre, turn, mirror);
   * without one it makes a fresh board, sized to fit.
   */
  place() {
    for (let i = 0; i < 4; i++) INPUT['nb_space' + (i + 1)] = this.space[i] || 0;
    INPUT.nb_penrose1 = this.extra[0] || 0; INPUT.nb_penrose2 = this.extra[1] || 0;
    const b = (this.board = new BOARDS['Puzzle_' + this.type](this.nx, this.ny, this.size)), at = this.layout;
    b.size = this.size;
    if (at) {
      Object.assign(b, { theta: this.theta, reflect: this.reflect.slice(), canvasx: at.canvasx, canvasy: at.canvasy,
        width_c: at.canvasx / this.size, height_c: at.canvasy / this.size, center_n: at.centerN, center_n0: at.centerN0 });
      b.create_point();
      b.point_move(b.canvasx * 0.5 - b.point[b.center_n].x + 0.5, b.canvasy * 0.5 - b.point[b.center_n].y + 0.5, b.theta);
      if (b.reflect[0] === -1) b.point_reflect_LR();
      if (b.reflect[1] === -1) b.point_reflect_UD();
    } else {
      b.reset_frame();
      this.layout = { canvasx: b.canvasx, canvasy: b.canvasy, centerN: b.center_n, centerN0: b.center_n0 };
    }
    if (!this.cells) this.cells = b.centerlist.slice();
    this.canvasx = b.canvasx; this.canvasy = b.canvasy;
    this.centerN = b.center_n; this.centerN0 = b.center_n0;
    this.points = b.point;
    this.N = this.points.length;
    this.cellSet = new Set(this.cells);
  }

  /** Turn the board one step (dir = 1 clockwise); the step is 30°, 45° or 90° depending on the board. */
  rotate(dir) {
    if (dir > 0) this.board.rotate_right(); else this.board.rotate_left();
    this.theta = this.board.theta;
  }
  /** Mirror left-right (axis 0) or top-bottom (axis 1). */
  mirror(axis) {
    if (axis === 0) this.board.point_reflect_LR(); else this.board.point_reflect_UD();
    this.reflect = this.reflect.map((r, i) => (i === axis ? -r : r));
    this.board.reflect = this.reflect.slice();
  }
  /** Change the cell size, keeping the layout. */
  resize(size) {
    const k = size / this.size, at = this.layout;
    this.layout = { ...at, canvasx: Math.round(at.canvasx * k), canvasy: Math.round(at.canvasy * k) };
    this.size = size;
    this.place();
  }

  // ---- what a point is ---------------------------------------------------

  /** Penpa's point type: a small integer whose meaning is per board; see K and roleOf. */
  kind(k) { return this.points[k] ? this.points[k].type : -1; }
  isCell(k) { return this.K.cell.includes(this.kind(k)); }
  isVertex(k) { return this.K.vertex.includes(this.kind(k)); }
  isEdge(k) { return this.K.edge.includes(this.kind(k)); }
  isBoard(c) { return this.cellSet.has(c); }
  /** May marks be put here? Inside the canvas and not on the table's outer ring. */
  usable(k) { return !!this.points[k] && this.points[k].use === 1; }
  inRange(k) { return this.usable(k); }

  // ---- neighbours --------------------------------------------------------

  vertices(c) { return this.points[c].surround; }
  edges(c) { return this.points[c].neighbor; }
  adjacent(k) { return this.points[k].adjacent; }
  diagonal(k) { return this.points[k].adjacent_dia || []; }
  /** The two vertices an edge midpoint lies between. */
  edgeEnds(e) { return this.points[e].edge_to_vertex; }
  /** The cells an edge separates. */
  edgeCells(e) { return this.points[e].neighbor; }
  /** The cell a corner slot belongs to. */
  cellOf(k) { const p = this.points[k]; return this.isCell(k) ? k : p.neighbor && p.neighbor.length ? p.neighbor[0] : k; }
  /** The corner slot of cell c that sits by vertex v. */
  cornerAt(c, v) { return (this.board.corner_table[c] || [])[v]; }
  cornerVertex(k) { return this.points[k].surround[0]; }
  /** The cells and the edge midpoints round a vertex. */
  vertexCells(v) { return this.points[v].neighbor; }
  vertexEdges(v) { return this.points[v].edge_to_vertex; }
  /** No corner-and-side pencil marks on these boards. */
  slots() { return []; }

  /** The neighbour an arrow key leads to: the adjacent point lying most nearly that way on screen. */
  step(k, key) {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key], p = this.points[k];
    if (!d || !p) return k;
    let best = k, bestCos = 0.4; // nothing more than about 65° off counts
    for (const n of p.adjacent) {
      const q = this.points[n];
      if (!q || q.use !== 1) continue;
      // Of two neighbours equally far off the key's direction, take the one anticlockwise of it, so that
      // the opposite key leads back (on hexagons Up is up-left and Down is down-right, as in Penpa).
      const dx = q.x - p.x, dy = q.y - p.y, r = Math.hypot(dx, dy), cos = (dx * d[0] + dy * d[1]) / r + 1e-3 * ((dx * d[1] - dy * d[0]) / r);
      if (cos > bestCos) { bestCos = cos; best = n; }
    }
    return best;
  }
  /** Suffix Penpa stores for a number's arrow pointing from (x0, y0) towards (x, y), or undefined if too close. */
  arrowSuffix(x, y, x0, y0) {
    if ((x - x0) ** 2 + (y - y0) ** 2 < (0.3 * this.size) ** 2) return undefined;
    const a = this.board.direction_arrow8(x, y, x0, y0);
    return a === undefined ? undefined : '_' + a;
  }

  /** Which face of the cube a cell is on: 'top', 'left' or 'right' (isometric board only). */
  cubeSide(c) { return this.board.find_cube_side(c); }

  // ---- coordinates -------------------------------------------------------

  xy(k) { const p = this.points[k]; return [p.x, p.y]; }
  x(k) { return this.points[k].x; }
  y(k) { return this.points[k].y; }

  /**
   * Nearest point of the given kinds to a canvas position.
   * `reach` (in cells), if given, makes the `shy` kinds lose to anything else
   * unless the pointer is within that distance of them.
   */
  nearest(x, y, kinds, reach = null, shy = this.K.edge) {
    const pts = this.points, far = reach == null ? Infinity : (reach * this.size) ** 2;
    let best = -1, bestD = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!p || !kinds.includes(p.type)) continue;
      const d = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (d >= bestD || (d > far && shy.includes(p.type))) continue;
      bestD = d; best = i;
    }
    // On the tilings Penpa second-guesses some hits (a point only counts within a set radius of the pointer).
    if (best >= 0 && this.board.recalculate_num) best = this.board.recalculate_num(x, y, best);
    return best;
  }

  /** Which point kinds a tool snaps to (Penpa: type_set). */
  kindsFor(tool, sub, { drawEdges = false, last = -1 } = {}) {
    const b = this.board;
    b.mode = { qa: 'pu_q', pu_q: { edit_mode: tool, [tool]: [sub] } };
    b.draw_edges = drawEdges;
    b.drawing = last >= 0; b.last = last;
    return b.type_set() || this.K.cell;
  }

  /** Options needed to rebuild this grid. */
  describe() {
    const { type, nx, ny, size, space, extra, theta, reflect, canvasx, canvasy, centerN, centerN0, cells } = this;
    return { type, nx, ny, size, space, extra, theta, reflect, canvasx, canvasy, centerN, centerN0, cells };
  }
}
