// Buttons that show what a variation draws rather than naming it. The button is the cell (or two
// cells, with the line between them, for marks that run across cells), drawn by the board's own
// renderer; a short name is laid over its bottom edge.

import { SquareGrid } from '../grid/square.js';
import { Puzzle } from '../model/puzzle.js';
import { Renderer } from '../render/renderer.js';

const SIZE = 27; // css px per cell, lines included: 26 inside, as the other square buttons

/** tool → sub → [short name, cells wide, function that puts the example on the board, px to raise the drawing so the name has room] */
const EXAMPLES = {
  number: {
    1: ['Normal', 1, (q, g, c) => { q.number[c[0]] = ['5', 1, '1']; }, 5],
    10: ['L', 1, (q, g, c) => { q.number[c[0]] = ['ab', 1, '10']; }, 5],
    6: ['M', 1, (q, g, c) => { q.number[c[0]] = ['ab', 1, '6']; }, 4],
    5: ['S', 1, (q, g, c) => { q.number[c[0]] = ['ab', 1, '5']; }, 4],
    7: ['Cand.', 1, (q, g, c) => { q.number[c[0]] = [[1, 0, 1, 0, 1, 0, 0, 0, 0], 1, '7']; }],
    3: ['Corner', 1, (q, g, c) => { q.numberS[g.corner(c[0], 0)] = ['1', 1]; q.numberS[g.corner(c[0], 1)] = ['2', 1]; }],
    9: ['Side', 1, (q, g, c) => { q.numberS[g.side(c[0], 0)] = ['1', 1]; q.numberS[g.side(c[0], 1)] = ['2', 1]; }],
    4: ['Tapa', 1, (q, g, c) => { q.number[c[0]] = ['12', 1, '4']; }, 4],
    2: ['Arrow', 1, (q, g, c) => { q.number[c[0]] = ['3_2', 1, '2']; }, 3],
    8: ['Long', 2, (q, g, c) => { q.number[c[0]] = ['abcdef', 1, '8']; }, 4],
    11: ['Killer', 1, (q, g, c) => { q.numberS[g.corner(c[0], 0)] = ['15', 1]; }],
  },
  sudoku: {
    1: ['Normal', 1, (q, g, c) => { q.number[c[0]] = ['4', 1, '1']; }, 5],
    2: ['Corner', 1, (q, g, c) => { q.numberS[g.corner(c[0], 0)] = ['1', 1]; q.numberS[g.corner(c[0], 1)] = ['2', 1]; }],
    3: ['Centre', 1, (q, g, c) => { q.number[c[0]] = ['358', 1, '6']; }, 4],
  },
  special: {
    thermo: ['Thermo', 2, (q, g, c) => { q.thermo.push(c); }, 1],
    nobulbthermo: ['No bulb', 2, (q, g, c) => { q.nobulbthermo.push(c); }, 1],
    arrows: ['Sudoku arrow', 2, (q, g, c) => { q.arrows.push(c); }, 1],
    direction: ['Arrow', 2, (q, g, c) => { q.direction.push(c); }, 1],
    squareframe: ['Frame', 2, (q, g, c) => { q.squareframe.push(c); }, 1],
    polygon: ['Polygon', 2, (q, g, c) => { const [tl, tr, , bl] = g.vertices(c[0]); q.polygon.push([bl, tl, tr]); }],
  },
};

export function hasExample(tool, sub) { return !!EXAMPLES[tool]?.[sub]; }
export function exampleName(tool, sub) { return EXAMPLES[tool][sub][0]; }

const made = new Map();
/** A fresh canvas showing the example (canvases are cached and copied: a node can sit in one place only). */
export function exampleCanvas(tool, sub) {
  const dpr = Math.max(2, window.devicePixelRatio || 1), id = tool + '|' + sub + '|' + dpr;
  if (!made.has(id)) {
    const [, wide, fill, lift = 0] = EXAMPLES[tool][sub];
    const grid = new SquareGrid({ nx: wide, ny: 1, size: SIZE }), puzzle = new Puzzle(grid);
    puzzle.gridStyle = ['3', '2', '2']; // no lines: the button's edge is the cell's, and the line between two cells is drawn below
    const cells = Array.from({ length: wide }, (_, i) => grid.cellAt(i + 2, 2));
    fill(puzzle.layers.q.marks, grid, cells);
    const whole = document.createElement('canvas');
    new Renderer(whole).draw(puzzle, { scale: dpr, layers: ['q'] });
    // Cut out the inside of the cells: the button's own edge is their outline.
    const x = grid.x(cells[0]) - SIZE / 2 + 0.5, y = grid.y(cells[0]) - SIZE / 2 + 0.5, w = wide * SIZE - 1, h = SIZE - 1;
    const cut = document.createElement('canvas');
    cut.width = Math.round(w * dpr); cut.height = Math.round(h * dpr);
    const ctx = cut.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cut.width, cut.height);
    ctx.drawImage(whole, Math.round(x * dpr), Math.round(y * dpr), cut.width, cut.height, 0, -Math.round(lift * dpr), cut.width, cut.height);
    // Between two cells, their shared line, stopping short of the name.
    if (wide > 1) { ctx.fillStyle = '#000'; ctx.fillRect(Math.round((SIZE - 1) * dpr), 0, Math.round(dpr), Math.round((h - 10) * dpr)); }
    made.set(id, [cut, w, h]);
  }
  const [cut, w, h] = made.get(id), copy = document.createElement('canvas');
  copy.width = cut.width; copy.height = cut.height;
  copy.style.width = w + 'px'; copy.style.height = h + 'px';
  copy.getContext('2d').drawImage(cut, 0, 0);
  return copy;
}
