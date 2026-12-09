// Square-grid geometry.
//
// Penpa addresses everything on the board by a single integer "point index",
// and those indices are what puzzle data is keyed by, so the numbering here
// has to match Penpa's exactly. The board is nx×ny cells with a 2-cell margin
// on every side: W = nx+4, H = ny+4, N = W·H. For a cell at column i, row j
// (margin included) let c = i + j·W. Then
//
//   c            cell centre                        kind CELL
//   N + c        vertex at the cell's bottom-right  kind VERTEX
//   2N + c       midpoint of the cell's bottom edge kind HEDGE
//   3N + c       midpoint of the cell's right edge  kind VEDGE
//   4N + 4c + q  corner slot q (0 TL, 1 TR, 2 BL, 3 BR)  kind CORNER
//   8N + 4c + q  side slot q   (0 top, 1 right, 2 left, 3 bottom)  kind SIDE

export const CELL = 0, VERTEX = 1, HEDGE = 2, VEDGE = 3, CORNER = 4, SIDE = 5;
export const EDGES = [HEDGE, VEDGE];

const CORNER_R = 0.25, SIDE_R = 0.3;
const ARROW_SUFFIX = { '0,-1': '_0', '-1,0': '_1', '1,0': '_2', '0,1': '_3', '-1,-1': '_4', '1,-1': '_5', '-1,1': '_6', '1,1': '_7' };
// Which point kinds each composite mode can hit.
const COMPOSITE_KINDS = {
  tents: [0, 2, 3], linex: [0, 2, 3], linedir: [0, 2, 3], yajilin: [0, 2, 3], akari: [0, 2, 3],
  edgex: [0, 1, 2, 3], edgexoi: [0, 1, 2, 3], star: [0, 1, 2, 3], mines: [0, 1, 2, 3], doublemines: [0, 1, 2, 3],
  edgesub: [0, 1],
};
// Offsets, in cells, of each point kind from its cell centre.
const OFFSETS = {
  [CELL]: [[0, 0]],
  [VERTEX]: [[0.5, 0.5]],
  [HEDGE]: [[0, 0.5]],
  [VEDGE]: [[0.5, 0]],
  [CORNER]: [[-CORNER_R, -CORNER_R], [CORNER_R, -CORNER_R], [-CORNER_R, CORNER_R], [CORNER_R, CORNER_R]],
  [SIDE]: [[0, -SIDE_R], [SIDE_R, 0], [-SIDE_R, 0], [0, SIDE_R]],
};

export class SquareGrid {
  /**
   * @param {object} o
   * @param {number} o.nx,o.ny board size in cells (margins excluded)
   * @param {number} o.size cell size in px
   * @param {number[]} [o.space] cells left blank at [top, bottom, left, right]
   * @param {number} [o.theta] rotation in degrees
   * @param {number[]} [o.reflect] [±1, ±1]
   * @param {number} [o.canvasx,o.canvasy,o.centerN] layout from a loaded file
   * @param {number[]} [o.cells] board cells from a loaded file
   */
  constructor(o) {
    this.type = 'square';
    this.nx = o.nx; this.ny = o.ny; this.size = o.size;
    this.W = o.nx + 4; this.H = o.ny + 4; this.N = this.W * this.H;
    this.space = o.space || [0, 0, 0, 0];
    this.theta = o.theta || 0;
    this.reflect = o.reflect || [1, 1];
    this.cells = o.cells || this.defaultCells();
    this.cellSet = new Set(this.cells);
    if (o.centerN != null && o.canvasx) {
      this.canvasx = o.canvasx; this.canvasy = o.canvasy; this.centerN = o.centerN;
      this.centerN0 = o.centerN0 ?? o.centerN;
    } else {
      this.autoLayout();
    }
    this.place();
    /** Point kinds by role, in the shape every grid offers (see grid/points.js). */
    this.K = { cell: [CELL], vertex: [VERTEX], edge: EDGES, corner: [CORNER], side: [SIDE] };
  }

  defaultCells() {
    const [t, b, l, r] = this.space, cells = [];
    for (let j = 2 + t; j < this.H - 2 - b; j++) for (let i = 2 + l; i < this.W - 2 - r; i++) cells.push(i + j * this.W);
    return cells;
  }

  /**
   * Canvas size and centre point for a fresh board: a half-cell margin round the
   * full nx×ny area. Blank `space` cells count as area, as in Penpa.
   */
  autoLayout() {
    const turned = this.theta % 180 !== 0;
    this.canvasx = ((turned ? this.ny : this.nx) + 1) * this.size;
    this.canvasy = ((turned ? this.nx : this.ny) + 1) * this.size;
    // The centre of the board is a cell, an edge or a vertex depending on parity.
    const i = 2 + (this.nx - 1) / 2, j = 2 + (this.ny - 1) / 2;
    const fi = Math.floor(i), fj = Math.floor(j), c = fi + fj * this.W;
    const hx = i !== fi, hy = j !== fj;
    this.centerN = hx && hy ? this.N + c : hx ? 3 * this.N + c : hy ? 2 * this.N + c : c;
    this.centerN0 = this.centerN;
  }

  /** Compute the affine map from grid units to canvas px (Penpa: point_move + reflect). */
  place() {
    const s = this.size, th = (this.theta * Math.PI) / 180;
    const cos = Math.cos(th), sin = Math.sin(th);
    const cx = this.canvasx / 2 + 0.5, cy = this.canvasy / 2 + 0.5;
    const [u0, v0] = this.unit(this.centerN);
    // Translating the centre point onto the canvas centre and then rotating about
    // the canvas centre is the same as rotating about the centre point.
    const [rx, ry] = this.reflect;
    this.m = { a: cos * s * rx, b: -sin * s * rx, c: sin * s * ry, d: cos * s * ry, u0, v0, cx, cy };
    const det = this.m.a * this.m.d - this.m.b * this.m.c;
    this.inv = { a: this.m.d / det, b: -this.m.b / det, c: -this.m.c / det, d: this.m.a / det };
  }

  // ---- index arithmetic -------------------------------------------------

  kind(k) {
    const n = this.N;
    return k < 4 * n ? Math.floor(k / n) : k < 8 * n ? CORNER : SIDE;
  }
  /** The cell a point is attached to (see the numbering table above). */
  cellOf(k) {
    const n = this.N;
    return k < 4 * n ? k % n : Math.floor((k - (k < 8 * n ? 4 : 8) * n) / 4);
  }
  isCell(k) { return k >= 0 && k < this.N; }
  isVertex(k) { return this.kind(k) === VERTEX; }
  isEdge(k) { const t = this.kind(k); return t === HEDGE || t === VEDGE; }
  roleOf(k) { return ['cell', 'vertex', 'edge', 'edge', 'corner', 'side'][this.kind(k)]; }
  /** The corner slot of cell c that sits by vertex v, and the reverse. */
  cornerAt(c, v) { return this.corner(c, [0, 1, 3, 2][this.vertices(c).indexOf(v)]); }
  cornerVertex(k) { return this.vertices(this.cellOf(k))[[0, 1, 3, 2][this.slot(k)]]; }
  slot(k) { return k < 4 * this.N ? 0 : (k - 4 * this.N) % 4; }
  col(c) { return c % this.W; }
  row(c) { return Math.floor(c / this.W); }
  cellAt(i, j) { return i + j * this.W; }
  isBoard(c) { return this.cellSet.has(c); }
  /** Inside the addressable area, margins included, minus the outermost ring. */
  inRange(c) {
    const i = this.col(c), j = this.row(c);
    return i >= 1 && i < this.W - 1 && j >= 1 && j < this.H - 1 && c < this.N;
  }

  vertices(c) { const { N: n, W: w } = this; return [c + n - w - 1, c + n - w, c + n, c + n - 1]; } // TL TR BR BL
  edges(c) { const { N: n, W: w } = this; return [c + 2 * n - w, c + 2 * n, c + 3 * n - 1, c + 3 * n]; } // top bottom left right
  /** Points of the same kind one step away: four for a cell or vertex, two for an edge midpoint, four for a corner slot. */
  adjacent(k) {
    const w = this.W;
    switch (this.kind(k)) {
      case HEDGE: return [k + w, k - w];
      case VEDGE: return [k + 1, k - 1];
      case CORNER: return [[k - 4 * w + 2, k - 3, k + 1, k + 2], [k - 4 * w + 2, k - 1, k + 3, k + 2],
        [k - 2, k - 3, k + 1, k + 4 * w - 2], [k - 2, k - 1, k + 3, k + 4 * w - 2]][this.slot(k)];
      case SIDE: return [];
      default: return [k - w, k - 1, k + 1, k + w];
    }
  }
  diagonal(k) { const w = this.W; return this.kind(k) <= VERTEX ? [k - w - 1, k - w + 1, k + w - 1, k + w + 1] : []; }
  /** The cells and the edge midpoints round a vertex. */
  vertexCells(v) { const c = v - this.N, w = this.W; return [c, c + 1, c + w, c + w + 1]; }
  vertexEdges(v) { const n = this.N, w = this.W; return [v + n, v + n + 1, v + 2 * n, v + 2 * n + w]; }
  /** May marks be put here? Everything but the outermost ring of the addressable area. */
  usable(k) { return this.inRange(this.cellOf(k)); }
  /** The corner and side slots of a cell, in the order pencil marks fill them. */
  slots(c) { return [0, 1, 2, 3].map((q) => this.corner(c, q)).concat([0, 1, 2, 3].map((q) => this.side(c, q))); }
  /** Cells of the rectangle spanned by two cells. */
  rectangle(a, b) {
    const x1 = Math.min(this.col(a), this.col(b)), x2 = Math.max(this.col(a), this.col(b));
    const y1 = Math.min(this.row(a), this.row(b)), y2 = Math.max(this.row(a), this.row(b)), out = [];
    for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) out.push(this.cellAt(i, j));
    return out;
  }
  /** The cell one arrow-key step from a cell, or the same cell at the border. */
  step(cell, key) {
    const d = { ArrowUp: -this.W, ArrowDown: this.W, ArrowLeft: -1, ArrowRight: 1 }[key];
    if (!d) return cell;
    if (this.isCell(cell)) return this.inRange(cell + d) ? cell + d : cell;
    // A border or corner moves to the next point of its own kind.
    const to = cell + d;
    return this.kind(to) === this.kind(cell) && this.usable(to) ? to : cell;
  }
  /** Suffix Penpa stores for a number's arrow pointing from (x0, y0) towards (x, y), or undefined if too close. */
  arrowSuffix(x, y, x0, y0) {
    const [u, v] = this.toUnit(x, y), [cu, cv] = this.toUnit(x0, y0), du = u - cu, dv = v - cv;
    if (Math.hypot(du, dv) < 0.5) return undefined;
    const a = Math.round(Math.atan2(dv, du) / (Math.PI / 4)), sx = Math.round(Math.cos((a * Math.PI) / 4)), sy = Math.round(Math.sin((a * Math.PI) / 4));
    return ARROW_SUFFIX[sx + ',' + sy];
  }

  /** Which point kinds a tool snaps to. */
  kindsFor(tool, sub, { drawEdges = false, last = -1 } = {}) {
    const all = [CELL, VERTEX, HEDGE, VEDGE];
    switch (tool) {
      case 'symbol': case 'move': return drawEdges ? all : [CELL];
      case 'number': return sub === '3' ? [CORNER] : sub === '9' ? [SIDE] : sub === '2' || sub === '11' || !drawEdges ? [CELL] : all;
      case 'sudoku': return drawEdges ? [CELL, HEDGE, VEDGE] : [CELL]; // with Draw on edges a full-size digit can sit on a border
      case 'line': return sub === '4' ? EDGES : sub === '5' ? [CELL, HEDGE, VEDGE] : sub === '2' ? [CELL, VERTEX] : [CELL];
      case 'lineE': return sub === '4' ? EDGES : sub === '6' ? [VERTEX, HEDGE, VEDGE] : sub === '2' ? [CELL, VERTEX] : [VERTEX];
      case 'wall': return last >= 0 ? [this.kind(last)] : EDGES;
      case 'special': return sub === 'polygon' ? [VERTEX] : [CELL, VERTEX]; // corners only as dead ground: see the Special tool
      case 'cage': return sub === '2' ? [CORNER] : [CELL];
      case 'combi': return COMPOSITE_KINDS[sub] || [CELL];
      default: return [CELL];
    }
  }
  corner(c, q) { return 4 * this.N + 4 * c + q; }
  side(c, q) { return 8 * this.N + 4 * c + q; }
  /** The two vertices an edge midpoint lies between. */
  edgeEnds(e) {
    const { N: n, W: w } = this, c = e % n;
    return this.kind(e) === HEDGE ? [n + c - 1, n + c] : [n + c - w, n + c];
  }
  /** The two cells an edge separates. */
  edgeCells(e) {
    const c = e % this.N;
    return this.kind(e) === HEDGE ? [c, c + this.W] : [c, c + 1];
  }
  /** Edge midpoint between two adjacent vertices, or -1. */
  edgeBetweenVertices(v1, v2) {
    const { N: n, W: w } = this, a = Math.min(v1, v2) - n, d = Math.abs(v1 - v2);
    if (d === 1) return 2 * n + a + 1;
    if (d === w) return 3 * n + a + w;
    return -1;
  }
  /** Edge midpoint between two adjacent cells, or -1. */
  edgeBetweenCells(c1, c2) {
    const { N: n, W: w } = this, a = Math.min(c1, c2), d = Math.abs(c1 - c2);
    if (d === 1) return 3 * n + a;
    if (d === w) return 2 * n + a;
    return -1;
  }

  // ---- coordinates ------------------------------------------------------

  /** Position in grid units (cells), before rotation/reflection. */
  unit(k) {
    const c = this.cellOf(k), off = OFFSETS[this.kind(k)][this.slot(k)];
    return [this.col(c) + 0.5 + off[0], this.row(c) + 0.5 + off[1]];
  }
  /** Canvas position of a point, in px. */
  xy(k) {
    const [u, v] = this.unit(k), m = this.m;
    const du = u - m.u0, dv = v - m.v0;
    return [m.cx + m.a * du + m.b * dv, m.cy + m.c * du + m.d * dv];
  }
  fromUnit(u, v) {
    const m = this.m, du = u - m.u0, dv = v - m.v0;
    return [m.cx + m.a * du + m.b * dv, m.cy + m.c * du + m.d * dv];
  }
  x(k) { return this.xy(k)[0]; }
  y(k) { return this.xy(k)[1]; }
  toUnit(x, y) {
    const m = this.m, i = this.inv, dx = x - m.cx, dy = y - m.cy;
    return [m.u0 + i.a * dx + i.b * dy, m.v0 + i.c * dx + i.d * dy];
  }

  /**
   * Nearest point of the given kinds to a canvas position.
   * `reach` (in cells), if given, makes the `shy` kinds lose to anything else
   * unless the pointer is within that distance of them.
   */
  nearest(x, y, kinds, reach = null, shy = EDGES) {
    const [u, v] = this.toUnit(x, y);
    const ci = Math.min(this.W - 2, Math.max(1, Math.floor(u)));
    const cj = Math.min(this.H - 2, Math.max(1, Math.floor(v)));
    let best = -1, bestD = Infinity;
    // Every candidate lies in the 3×3 block of cells round the pointer.
    for (let j = cj - 1; j <= cj + 1; j++) {
      for (let i = ci - 1; i <= ci + 1; i++) {
        if (i < 0 || j < 0 || i >= this.W || j >= this.H) continue;
        const c = i + j * this.W;
        for (const kind of kinds) {
          const offs = OFFSETS[kind];
          for (let q = 0; q < offs.length; q++) {
            const d = (i + 0.5 + offs[q][0] - u) ** 2 + (j + 0.5 + offs[q][1] - v) ** 2;
            if (reach != null && d > reach * reach && shy.includes(kind)) continue;
            if (d < bestD) { bestD = d; best = kind < CORNER ? kind * this.N + c : (kind === CORNER ? 4 : 8) * this.N + 4 * c + q; }
          }
        }
      }
    }
    return best;
  }

  /** Lattice coordinates of a cell or vertex, used to split long lines into unit steps. */
  lattice(k) { const c = k % this.N; return [this.col(c), this.row(c)]; }

  /** Options needed to rebuild this grid. */
  describe() {
    const { nx, ny, size, space, theta, reflect, canvasx, canvasy, centerN, centerN0, cells } = this;
    return { nx, ny, size, space, theta, reflect, canvasx, canvasy, centerN, centerN0, cells };
  }
}
