// New boards: plain square, sudoku (with box lines), kakuro (with its clue row and column)
// and the boards whose cells are not squares.

import { SquareGrid } from '../grid/square.js';
import { PointGrid, BOARD_TYPES } from '../grid/points.js';
import { Puzzle } from './puzzle.js';

const BOX = { 9: [3, 3], 8: [4, 2], 6: [3, 2], 4: [2, 2] }; // sudoku size → box [width, height]

/**
 * @param o.type 'square' | 'sudoku' | 'kakuro' | one of grid/points.js BOARD_TYPES
 * @param o.side,o.blank,o.order,o.seed  non-square boards: side length, blank rings round the edge, and Penrose's two numbers
 * @param o.nx,o.ny,o.size   board size in cells and cell size in px (sudoku takes its size from o.sudoku.n)
 * @param o.gridStyle        [lines '1' solid '2' dotted '3' none, dots '1' on '2' off, frame '1' thick '2' as lines]
 * @param o.sudoku           {n, diagonal, antidiagonal, outside} — outside leaves a ring of clue cells
 */
export function createBoard(o) {
  if (BOARD_TYPES.includes(o.type)) {
    const penrose = o.type === 'penrose_P3', extra = penrose ? [0, o.seed ?? 0.1] : [0, 0];
    const grid = new PointGrid({ type: o.type, nx: o.side, ny: penrose ? o.order ?? 5 : o.side, size: o.size, space: [o.blank || 0, 0, 0, 0], extra });
    const puzzle = new Puzzle(grid);
    if (o.gridStyle) puzzle.gridStyle = o.gridStyle.slice();
    puzzle.penpa = { gridtype: o.type, sudoku: [...extra, 0, 0], version: [3, 2, 4], tags: [] };
    return puzzle;
  }
  let { nx, ny } = o, space = [0, 0, 0, 0];
  const s = o.sudoku || {}, n = BOX[s.n] ? s.n : 9;
  if (o.type === 'sudoku') { nx = ny = n + (s.outside ? 2 : 0); if (s.outside) space = [1, 1, 1, 1]; }
  const grid = new SquareGrid({ nx, ny, size: o.size, space });
  const puzzle = new Puzzle(grid);
  if (o.gridStyle) puzzle.gridStyle = o.gridStyle.slice();
  puzzle.penpa = { gridtype: o.type, sudoku: [0, 0, 0, 0], version: [3, 2, 4], tags: o.type === 'sudoku' ? ['classic'] : [] };
  const q = puzzle.layers.q.marks, { N, W } = grid;
  // Vertex at lattice corner (x, y), counting cell edges from the top-left of the margin.
  const vertex = (x, y) => N + (x - 1) + (y - 1) * W;
  const edge = (a, b, style) => { q.lineE[Math.min(a, b) + ',' + Math.max(a, b)] = style; };

  if (o.type === 'sudoku') {
    const [bw, bh] = BOX[n], x0 = 2 + space[2], y0 = 2 + space[0];
    for (let x = x0 + bw; x < x0 + n; x += bw) for (let y = y0; y < y0 + n; y++) edge(vertex(x, y), vertex(x, y + 1), 2);
    for (let y = y0 + bh; y < y0 + n; y += bh) for (let x = x0; x < x0 + n; x++) edge(vertex(x, y), vertex(x + 1, y), 2);
    for (let i = 0; i < n; i++) {
      if (s.diagonal) edge(vertex(x0 + i, y0 + i), vertex(x0 + i + 1, y0 + i + 1), 12);
      if (s.antidiagonal) edge(vertex(x0 + n - i, y0 + i), vertex(x0 + n - i - 1, y0 + i + 1), 12);
    }
    puzzle.penpa.sudoku = [s.diagonal ? 1 : 0, s.outside ? 1 : 0, 0, s.antidiagonal ? 1 : 0];
  }
  if (o.type === 'kakuro') {
    for (let i = 0; i < nx; i++) q.symbol[grid.cellAt(i + 2, 2)] = [i ? 1 : 2, 'kakuro', 2];
    for (let j = 1; j < ny; j++) q.symbol[grid.cellAt(2, j + 2)] = [1, 'kakuro', 2];
  }
  return puzzle;
}

/** Change how an existing board is drawn: cell size and grid style. Marks are untouched. */
export function restyle(puzzle, { size, gridStyle }) {
  const g = puzzle.grid;
  if (size && size !== g.size && g.resize) g.resize(size);
  else if (size && size !== g.size) {
    g.canvasx = Math.round((g.canvasx / g.size) * size); g.canvasy = Math.round((g.canvasy / g.size) * size);
    g.size = size;
    g.place();
  }
  if (gridStyle) puzzle.gridStyle.splice(0, 3, ...gridStyle); // in place: the editor's mode record shares this array
  puzzle.emit();
}
