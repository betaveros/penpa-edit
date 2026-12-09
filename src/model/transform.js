// Whole-board changes: rotate, mirror, and add or remove rows and columns.

import { SquareGrid, CORNER, SIDE } from '../grid/square.js';
import { MAP_PROPS, LIST_PROPS } from './puzzle.js';

/** Turn the board a quarter turn (dir = 1 clockwise, -1 anticlockwise). Marks keep their indices. */
export function rotate(puzzle, dir) {
  const g = puzzle.grid;
  if (g.rotate) { g.rotate(dir); puzzle.emit(); return; } // non-square boards turn in their own steps, canvas unchanged
  g.theta = (g.theta + dir * 90 * g.reflect[0] * g.reflect[1] + 360) % 360;
  [g.canvasx, g.canvasy] = [g.canvasy, g.canvasx];
  g.place();
  puzzle.emit();
}

/** Mirror the board left-right (axis 0) or top-bottom (axis 1). */
export function mirror(puzzle, axis) {
  const g = puzzle.grid;
  if (g.mirror) { g.mirror(axis); puzzle.emit(); return; }
  g.reflect = g.reflect.map((r, i) => (i === axis ? -r : r));
  g.place();
  puzzle.emit();
}

/**
 * Add (delta = 1) or remove (delta = -1) a row or column on one side of the board.
 * `side` is as seen on screen ('top' | 'bottom' | 'left' | 'right'); on a rotated or
 * mirrored board that is a different side of the underlying grid.
 * Marks on a removed line are kept, now outside the board, so adding the line back
 * restores them (as in Penpa). Every point is renumbered, so undo history is dropped.
 */
export function resize(puzzle, visualSide, delta) {
  if (!puzzle.grid.lattice) return false; // only boards made of rows and columns
  const old = puzzle.grid, side = boardSide(old, visualSide), horizontal = side === 'left' || side === 'right';
  const nx = old.nx + (horizontal ? delta : 0), ny = old.ny + (horizontal ? 0 : delta);
  if (nx < 1 || ny < 1 || nx > 100 || ny > 100) return false;
  const dx = side === 'left' ? delta : 0, dy = side === 'top' ? delta : 0;
  const grid = new SquareGrid({ nx, ny, size: old.size, space: old.space, theta: old.theta, reflect: old.reflect, cells: [] });

  /** Old point index → new one, or -1 if it falls off the board. */
  const move = (k) => {
    const kind = old.kind(k), c = old.cellOf(k), i = old.col(c) + dx, j = old.row(c) + dy;
    if (i < 0 || j < 0 || i >= grid.W || j >= grid.H) return -1;
    const cell = i + j * grid.W;
    return kind === CORNER ? grid.corner(cell, old.slot(k)) : kind === SIDE ? grid.side(cell, old.slot(k)) : kind * grid.N + cell;
  };
  const moveKey = (key) => {
    const tail = String(key).endsWith('E') ? 'E' : '', parts = String(key).replace(/E$/, '').split(',').map((p) => move(Number(p)));
    if (parts.some((p) => p < 0)) return null;
    return (parts.length === 2 ? Math.min(...parts) + ',' + Math.max(...parts) : String(parts[0])) + tail;
  };
  const remap = (table) => {
    for (const prop of MAP_PROPS) {
      const out = {};
      for (const [key, value] of Object.entries(table[prop])) { const k = moveKey(key); if (k !== null) out[k] = value; }
      table[prop] = out;
    }
  };
  for (const layer of Object.values(puzzle.layers)) {
    remap(layer.marks); remap(layer.color);
    for (const prop of LIST_PROPS) {
      // Drop paths that lose a point, keeping colours aligned with their paths.
      const paths = [], colors = [];
      layer.marks[prop].forEach((path, n) => {
        const moved = (path || []).map(move);
        if (!moved.length || moved.some((p) => p < 0)) return;
        paths.push(moved); colors.push(layer.color[prop][n]);
      });
      layer.marks[prop] = paths;
      layer.color[prop] = colors.some((c) => c !== undefined) ? colors : [];
    }
  }

  // Board cells: the old ones, shifted, plus the new row or column where its neighbours were board.
  const cells = new Set(old.cells.map(move).filter((c) => c >= 0 && inside(grid, c)));
  if (delta > 0) {
    const edge = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }[side];
    const fixed = side === 'top' ? 2 : side === 'bottom' ? grid.H - 3 : side === 'left' ? 2 : grid.W - 3;
    for (let t = 2; t < (horizontal ? grid.H : grid.W) - 2; t++) {
      const c = horizontal ? fixed + t * grid.W : t + fixed * grid.W;
      if (cells.has(c - edge[0] - edge[1] * grid.W)) cells.add(c);
    }
  }
  grid.cells = [...cells].sort((a, b) => a - b);
  grid.cellSet = new Set(grid.cells);
  puzzle.grid = grid;
  puzzle.resetHistory();
  puzzle.emit();
  return true;
}

const inside = (grid, c) => grid.col(c) >= 2 && grid.col(c) < grid.W - 2 && grid.row(c) >= 2 && grid.row(c) < grid.H - 2;

const NORMAL = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
/** Which side of the grid is drawn at the given side of the screen. */
function boardSide(grid, visual) {
  const [vx, vy] = NORMAL[visual], m = grid.m;
  let best = visual, score = -Infinity;
  for (const [side, [u, v]] of Object.entries(NORMAL)) {
    const dot = (m.a * u + m.b * v) * vx + (m.c * u + m.d * v) * vy;
    if (dot > score) { score = dot; best = side; }
  }
  return best;
}
