// PenpaFile ⇄ Puzzle. The only place that knows both shapes.

import { SquareGrid } from '../grid/square.js';
import { PointGrid, BOARD_TYPES } from '../grid/points.js';
import { Puzzle, Layer, emptyMarks, MAP_PROPS, LIST_PROPS } from '../model/puzzle.js';

const SQUARE_TYPES = ['square', 'sudoku', 'kakuro'];

export class UnsupportedGrid extends Error {
  constructor(type) { super(`Unknown board type "${type}".`); this.gridtype = type; }
}

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/** Old links stored free lines whole; newer data keeps them as primitive steps in line / lineE. */
function mergeFreeLines(grid, marks, colors, from, into) {
  const base = into === 'lineE' ? grid.N : 0;
  for (const key of Object.keys(marks[from] || {})) {
    if (!grid.lattice) { // no lattice to step along: keep the line whole
      if (marks[into][key] === undefined) {
        marks[into][key] = marks[from][key];
        if (colors[from] && colors[from][key]) colors[into][key] = colors[from][key];
      }
      continue;
    }
    const [a, b] = key.split(',').map(Number);
    const [x1, y1] = grid.lattice(a), [x2, y2] = grid.lattice(b);
    const dx = x2 - x1, dy = y2 - y1, n = gcd(dx, dy) || 1;
    for (let i = 0; i < n; i++) {
      const p = base + x1 + (i * dx) / n + (y1 + (i * dy) / n) * grid.W;
      const q = base + x1 + ((i + 1) * dx) / n + (y1 + ((i + 1) * dy) / n) * grid.W;
      const step = Math.min(p, q) + ',' + Math.max(p, q);
      if (marks[into][step] === undefined) {
        marks[into][step] = marks[from][key];
        if (colors[from] && colors[from][key]) colors[into][step] = colors[from][key];
      }
    }
  }
  delete marks[from];
  delete colors[from];
}

function toLayer(grid, marks, colors) {
  mergeFreeLines(grid, marks, colors, 'freeline', 'line');
  mergeFreeLines(grid, marks, colors, 'freelineE', 'lineE');
  return new Layer(marks, colors);
}

/** A link can name any size; one far past what Penpa or this editor can make would only hang the page. */
function refuseHuge(file, square) {
  const most = square ? 300 : 60, space = Array.isArray(file.space) ? file.space.map((n) => Math.abs(Number(n)) || 0) : [];
  const across = [file.nx, file.ny].map((n, i) => (n || 0) + (square ? (space[2 - 2 * i] || 0) + (space[3 - 2 * i] || 0) : 0));
  if (Math.max(...across, ...space) > most || Math.max(file.canvasx || 0, file.canvasy || 0) > 32767 || file.size > 500) throw new Error('This board is too large.');
}

/** Build a Puzzle from a decoded Penpa link. */
export function toPuzzle(file) {
  const square = SQUARE_TYPES.includes(file.gridtype);
  if (!square && !BOARD_TYPES.includes(file.gridtype)) throw new UnsupportedGrid(file.gridtype);
  refuseHuge(file, square);
  const layout = {
    nx: file.nx, ny: file.ny, size: file.size, space: file.space, theta: file.theta, reflect: file.reflect,
    canvasx: file.canvasx, canvasy: file.canvasy, centerN: file.centerN, centerN0: file.centerN0,
  };
  const grid = square
    ? new SquareGrid({ ...layout, cells: file.cells.length ? file.cells : undefined })
    : new PointGrid({ ...layout, type: file.gridtype, extra: file.sudoku, cells: file.cells });
  const puzzle = new Puzzle(grid);
  puzzle.layers.q = toLayer(grid, file.q, file.qColor);
  puzzle.layers.a = toLayer(grid, file.a, file.aColor);
  puzzle.meta = { title: file.title, author: file.author, source: file.source, rules: file.rules };
  puzzle.gridStyle = file.gridStyle.map(String);
  puzzle.customColors = file.customColors;
  puzzle.backdrop = file.backdrop;
  // Things Penpa stores that the editor carries along rather than models.
  puzzle.penpa = {
    gridtype: file.gridtype, sudoku: file.sudoku, version: file.version, solveLink: file.solveLink,
    solution: file.solution, multisolution: file.multisolution, answerSettings: file.answerSettings,
    orSettings: file.orSettings, tags: file.tags.length ? file.tags : tagsFromTitle(file.title), message: file.message,
  };
  return puzzle;
}

/** Older links have no genre tags; Penpa guesses the common ones from the title, and so do we. */
function tagsFromTitle(title) {
  const w = (title || '').toLowerCase().match(/([^\x00-\x7F]|\w)+/g) || [], at = w.indexOf('sudoku');
  if (at === 0) return ['classic'];
  if ((at === 1 || at === 2) && ['arrow', 'thermo', 'even', 'consecutive', 'killer', 'nonconsecutive'].includes(w[0])) {
    if (w[0] === 'consecutive') return [w[1] === 'pairs' ? 'consecutivepairs' : w[1] === 'clone' ? 'classic' : 'consecutive'];
    return [w[0] === 'nonconsecutive' ? 'nonconsecutive' : 'classic'];
  }
  if (w[0] === 'star' && w[1] === 'battle') return ['starbattle'];
  if (['tomtom', 'fillomino', 'pentominous', 'araf'].includes(w[0])) return [w[0]];
  if (w[0] === 'spiral' && w[1] === 'galaxies') return ['spiralgalaxies'];
  return [];
}

const copyMarks = (m) => {
  const out = emptyMarks();
  for (const k of MAP_PROPS) out[k] = m[k] || {};
  for (const k of LIST_PROPS) out[k] = m[k] || [];
  return out;
};

/** Describe a Puzzle (plus editor mode and tab list) as a PenpaFile ready for `encode`. */
export function toFile(puzzle, { mode, tabs, drawEdges }) {
  const g = puzzle.grid, p = puzzle.penpa || {};
  return {
    gridtype: p.gridtype || 'square',
    nx: g.nx, ny: g.ny, size: g.size, theta: g.theta, reflect: g.reflect,
    canvasx: g.canvasx, canvasy: g.canvasy, centerN: g.centerN, centerN0: g.centerN0,
    sudoku: p.sudoku || [0, 0, 0, 0],
    ...puzzle.meta,
    drawEdges: !!drawEdges,
    space: g.space,
    q: copyMarks(puzzle.layers.q.marks), a: copyMarks(puzzle.layers.a.marks),
    qColor: copyMarks(puzzle.layers.q.color), aColor: copyMarks(puzzle.layers.a.color),
    cells: g.cells,
    tabs: tabs || [],
    version: [3, 2, 4],
    mode,
    customColors: puzzle.customColors,
    backdrop: puzzle.backdrop,
    answerSettings: p.answerSettings, orSettings: p.orSettings, tags: p.tags, message: p.message, multisolution: p.multisolution,
  };
}
