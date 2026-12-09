// What each kind of board offers: its name and size inputs for New Grid, and
// which tools, submodes and shapes do not apply to it. Availability follows
// Penpa, so nothing can be drawn here that Penpa could not show.

import { ONOFF_SHAPES } from './modes.js';

const family = (name, ...ends) => ends.map((e) => `${name}_${e}`);
const SIZES = ['LL', 'L', 'M', 'S', 'SS'];

// Shapes with no drawing on any non-square board.
const NOT_OFF_SQUARE = ['tri', 'arrow_fourtip', 'battleship_B+', 'battleship_G+', 'battleship_W+', 'pencils', 'slovak', 'arc',
  'darts', 'spans', 'neighbors', ...family('triright', ...SIZES), ...family('trileft', ...SIZES), ...family('bars', 'B', 'G', 'W'),
  ...family('arrow_fouredge', 'B', 'G', 'E')];
const DIGITAL_COLOURS = family('degital', 'B', 'G', 'E');
const SHIPS = family('battleship', 'B', 'G', 'W');
// Composite modes that rely on a square lattice.
const SQUARE_COMPOSITES = ['shaka', 'linedir', 'rassisillai', 'battleship', 'arrowS', 'doublemines'];
const PATHS = ['thermo', 'nobulbthermo', 'arrows', 'direction', 'squareframe'];

const SIX = { cross: 6, arrow_cross: 6, arrow_eight: 6, degital: 7, degital_f: 7, dice: 9, polyomino: 9 };
const TILING_PARTS = { ...ONOFF_SHAPES, arrow_cross: 4, degital: 7, degital_B: 0, degital_G: 0, degital_E: 0, polyhex: 0 };

const TILING = {
  sizes: ['Side'],
  tools: ['wall'],
  subs: { line: ['2', '5'], lineE: ['2', '6'], number: ['3', '9', '11'], sudoku: ['2'], special: PATHS },
  shapes: [...NOT_OFF_SQUARE, ...SHIPS, ...DIGITAL_COLOURS, 'polyhex'],
  parts: TILING_PARTS,
};
// The semi-regular tilings also lack the number layouts and shapes that need a roomy cell.
const SEMIREGULAR = {
  ...TILING,
  tools: ['wall', 'move'],
  subs: { ...TILING.subs, number: ['7', '3', '9', '4', '2', '11'] },
  shapes: [...TILING.shapes, 'frameline', 'dice', 'pills'],
};

export const BOARDS = {
  square: { label: 'Square', sizes: ['Columns', 'Rows'], tools: [], subs: {}, shapes: ['degital'], parts: ONOFF_SHAPES, square: true },
  sudoku: { label: 'Sudoku', sizes: [], tools: [], subs: {}, shapes: ['polyhex', 'degital'], parts: ONOFF_SHAPES, square: true },
  kakuro: { label: 'Kakuro', sizes: ['Columns', 'Rows'], tools: [], subs: {}, shapes: ['polyhex', 'degital'], parts: ONOFF_SHAPES, square: true },
  hex: {
    label: 'Hexagon', sizes: ['Side'], tools: [],
    subs: { line: ['2'], lineE: ['2'], number: ['11'], sudoku: ['2'] },
    shapes: [...NOT_OFF_SQUARE, 'sudokumore'],
    parts: { ...SIX, degital_B: 7, degital_G: 7, degital_E: 7, polyhex: 7 },
  },
  tri: {
    label: 'Triangle', sizes: ['Side'], tools: ['wall'],
    subs: { line: ['2'], lineE: ['2'], number: ['10', '9', '11'], sudoku: ['2'] },
    shapes: [...NOT_OFF_SQUARE, 'sudokumore', 'pills', ...SHIPS, 'kakuro', 'compass', 'polyhex', ...DIGITAL_COLOURS],
    parts: SIX,
  },
  pyramid: {
    label: 'Pyramid', sizes: ['Side'], tools: [],
    subs: { line: ['2', '5'], lineE: ['2', '6'], number: ['9', '11'], sudoku: ['2'] },
    shapes: [...NOT_OFF_SQUARE, 'sudokumore', 'polyhex', ...DIGITAL_COLOURS],
    parts: SIX,
  },
  iso: { ...TILING, label: 'Cube', subs: { ...TILING.subs, lineE: ['6'] }, parts: { ...TILING_PARTS, cross: 6, arrow_cross: 6 } },
  tetrakis_square: { ...TILING, label: 'Tetrakis square' },
  truncated_square: { ...SEMIREGULAR, label: 'Truncated square' },
  snub_square: { ...SEMIREGULAR, label: 'Snub square' },
  cairo_pentagonal: { ...SEMIREGULAR, label: 'Cairo pentagonal', tools: ['wall', 'move', 'cage'] },
  rhombitrihexagonal: { ...SEMIREGULAR, label: 'Rhombitrihexagonal' },
  deltoidal_trihexagonal: { ...SEMIREGULAR, label: 'Deltoidal trihexagonal' },
  penrose_P3: { ...TILING, label: 'Penrose', sizes: ['Side', 'Order'], tools: ['multicolor', 'wall'] },
};

/** The entry for a puzzle's board (Penpa's gridtype; square boards include sudoku and kakuro). */
export const boardOf = (gridtype) => BOARDS[gridtype] || BOARDS.square;

/** Does this board offer the tool (and, if given, the submode)? */
export function offers(board, tool, sub) {
  if (board.tools.includes(tool)) return false;
  if (sub === undefined) return true;
  if (tool === 'symbol') return !board.shapes.includes(sub);
  if (tool === 'combi') return board.square || !SQUARE_COMPOSITES.includes(sub);
  return !(board.subs[tool] || []).includes(sub);
}
