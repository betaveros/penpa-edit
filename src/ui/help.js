// Help: what each mode draws, shown by drawing it. Every figure is a tiny real
// board rendered by the normal renderer, so the pictures cannot drift from the tools.

import { SquareGrid } from '../grid/square.js';
import { Puzzle } from '../model/puzzle.js';
import { Renderer } from '../render/renderer.js';
import { cageSegments } from '../editor/tools.js';
import { el } from './toolbar.js';
import { t } from './i18n.js';

const key = (a, b) => Math.min(a, b) + ',' + Math.max(a, b);

/** [mode name, what it does, function that puts example marks on a 3×3 board] */
const MODES = [
  ['Surface', 'Colours cells. Right button paints a second colour.',
    (q, g, c) => { q.surface[c(0, 0)] = 1; q.surface[c(1, 0)] = 1; q.surface[c(1, 1)] = 2; q.surface[c(2, 2)] = 5; }],
  ['Multicolor', 'Several colours per cell: select cells, pick colours.',
    (q, g, c) => { q.surface[c(1, 1)] = [2, 5, 6]; q.surface[c(0, 1)] = [7, 9]; q.surface[c(2, 0)] = 6; }],
  ['Line', 'Lines between cell centres. Right button places a cross.',
    (q, g, c) => {
      [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 2, 1], [2, 1, 2, 2]].forEach(([a, b, x, y]) => { q.line[key(c(a, b), c(x, y))] = 3; });
      q.line[3 * g.N + c(0, 2)] = 98;
    }],
  ['Edge', 'Lines along cell borders. Right button places a cross.',
    (q, g, c) => {
      const v = (i, j) => g.N + c(i, j);
      [[0, 0, 1, 0], [1, 0, 1, 1], [0, 0, 0, 1], [1, 1, 2, 1]].forEach(([a, b, x, y]) => { q.lineE[key(v(a, b), v(x, y))] = 2; });
      q.lineE[2 * g.N + c(0, 1)] = 98;
    }],
  ['Wall', 'A bar across a cell, side to side.',
    (q, g, c) => { q.wall[key(2 * g.N + c(1, 0), 2 * g.N + c(1, 1))] = 2; q.wall[key(3 * g.N + c(0, 2), 3 * g.N + c(1, 2))] = 2; q.wall[key(2 * g.N + c(1, -1), 2 * g.N + c(1, 0))] = 2; }],
  ['Cage', 'An outline inside a group of cells.',
    (q, g, c) => { for (const k of cageSegments(g, [c(0, 0), c(1, 0), c(1, 1)]).flat()) q.cage[k] = 10; for (const k of cageSegments(g, [c(2, 2)]).flat()) q.cage[k] = 10; }],
  ['Box', 'Which cells are on the board.',
    (q, g, c) => { g.cells = g.cells.filter((x) => x !== c(2, 0) && x !== c(2, 1)); g.cellSet = new Set(g.cells); }],
  ['Move', 'Drags a number or shape to another cell.',
    (q, g, c) => { q.number[c(2, 1)] = ['5', 1, '1']; q.direction.push([c(0, 1), c(1, 1)]); }],
  ['Number/Text', 'Text in a cell: sizes, corners, sides, candidates.',
    (q, g, c) => {
      q.number[c(0, 0)] = ['5', 1, '1']; q.number[c(1, 0)] = ['12', 1, '1']; q.number[c(2, 0)] = ['ab', 1, '6'];
      q.numberS[g.corner(c(0, 1), 0)] = ['7', 1]; q.numberS[g.corner(c(0, 1), 3)] = ['9', 1];
      q.number[c(1, 1)] = [[1, 0, 1, 0, 0, 1, 0, 0, 1], 1, '7']; q.number[c(2, 2)] = ['13', 1, '4']; q.number[c(0, 2)] = ['3_2', 1, '2'];
    }],
  ['Sudoku', 'Digits in the selected cells: full size, corner, centre.',
    (q, g, c) => {
      q.number[c(0, 0)] = ['4', 1, '1']; q.number[c(2, 1)] = ['7', 9, '1']; q.number[c(1, 1)] = ['358', 9, '6'];
      q.numberS[g.corner(c(1, 0), 0)] = ['1', 9]; q.numberS[g.corner(c(1, 0), 1)] = ['2', 9]; q.numberS[g.corner(c(0, 2), 0)] = ['6', 9];
    }],
  ['Shape', 'Symbols: circles, squares, arrows, stars and more.',
    (q, g, c) => {
      q.symbol[c(0, 0)] = [1, 'circle_L', 2]; q.symbol[c(1, 1)] = [2, 'circle_L', 2]; q.symbol[c(2, 0)] = [2, 'star', 2];
      q.symbol[c(0, 2)] = [3, 'arrow_B_B', 2]; q.symbol[c(2, 2)] = [4, 'ox_B', 2]; q.symbol[c(1, 0)] = [1, 'square_M', 2];
    }],
  ['Special', 'Thermometers, arrows, frames and polygons along a path of cells.',
    (q, g, c) => { q.thermo.push([c(0, 0), c(1, 0), c(2, 0)]); q.arrows.push([c(0, 2), c(1, 2), c(2, 1)]); }],
  ['Composite', 'All the marks a puzzle type needs in one tool. Here Yajilin: shaded cell, loop, dot, cross.',
    (q, g, c) => {
      q.surface[c(0, 0)] = 1; q.symbol[c(0, 2)] = [8, 'ox_B', 1]; q.line[3 * g.N + c(0, 1)] = 98;
      [[1, 0, 2, 0], [2, 0, 2, 1], [2, 1, 2, 2], [2, 2, 1, 2], [1, 2, 1, 1], [1, 1, 1, 0]].forEach(([a, b, x, y]) => { q.line[key(c(a, b), c(x, y))] = 3; });
    }],
];

const KEYS = [
  ['Left / right button', 'Draw / place the second mark'],
  ['Right-click a Surface colour', 'Make it the right-button colour'],
  ['Tab, Enter', 'Next in the Tab list (Shift: previous)'],
  ['1 … 9, 0', 'Pick a style; Number, Sudoku: type; Shape: pick a variant'],
  ['Z X C', 'Sudoku: full size, corner, centre'],
  ['V', 'Surface'],
  ['Shift + digit, Ctrl + digit', 'Sudoku: corner mark, centre mark'],
  ['Double-click', 'Sudoku, Multicolor: select cells with the same digit or colours'],
  ['Middle button (live room)', 'Ping: a ring where you point'],
  ['Alt + drag', 'A rectangle of cells (Surface, Sudoku, Multicolor)'],
  ['Ctrl + C, Ctrl + X, Ctrl + V', 'Copy, cut, paste selected cells (also to and from Penpa)'],
  ['Ctrl + Z, Ctrl + Y', 'Undo, redo (one drag is one step)'],
  ['F2, F3', 'Problem layer, Solution layer'],
  ['Esc', 'Clear the selection'],
];

// Paragraphs under the figures; *stars* mark the names of controls.
const NOTES = [
  '*Problem* and *Solution* are separate layers with separate undo. A solving link includes only the Problem.',
  'The tabs pick the mode. Below them are its variations, styles and options. *Tab/↵* keeps the combinations you switch between, and *Tools* folds everything else away.',
  '*Grid* makes boards, including hexagons, triangles, bricks, cube faces, tilings and Penrose rhombi. It also resizes, turns and flips the board, and puts a picture under or over it for tracing.',
  '*Export* makes a picture or SVG, and links for editing, solving (with or without an answer check), contests (no undo, no answer check) and replaying a solve.',
  'A *Composite* mode is a table of which button places which marks where. *Customize* edits it.',
  '*Load* takes Penpa links and puzz.link addresses.',
];

function figure([name, text, fill]) {
  const grid = new SquareGrid({ nx: 3, ny: 3, size: 30 }), puzzle = new Puzzle(grid);
  fill(puzzle.layers.q.marks, grid, (i, j) => grid.cellAt(i + 2, j + 2));
  const canvas = document.createElement('canvas');
  new Renderer(canvas).draw(puzzle, { scale: Math.max(2, window.devicePixelRatio || 1), layers: ['q'] });
  return el('figure', {}, canvas, el('figcaption', {}, el('strong', {}, name), ' ', text));
}

/** Fill the help dialog; called once, when it is first opened. */
export function buildHelp(root) {
  // What this is, with its debt: the sentence is translated whole, the two links slotted into it.
  const links = [el('a', { href: 'https://swaroopg92.github.io/penpa-edit/', target: '_blank', rel: 'noopener' }, 'Penpa+'),
    el('a', { href: 'https://github.com/swaroopg92/penpa-edit/blob/master/CREDITS.md', target: '_blank', rel: 'noopener' }, t('swaroopg92 and contributors'))];
  const about = t('Pencil puzzle editor based on {0} by {1}').split(/\{(\d)\}/).map((part, n) => (n % 2 ? links[Number(part)] : part));
  root.replaceChildren(
    el('p', {}, ...about),
    el('div', { className: 'help-modes' }, ...MODES.map(figure)),
    ...NOTES.map((note) => el('p', {}, ...t(note).split('*').map((part, n) => (n % 2 ? el('strong', {}, part) : part)))),
    el('dl', { className: 'help-keys' }, ...KEYS.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])),
  );
}
