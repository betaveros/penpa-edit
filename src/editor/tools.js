// The tools. Each is a plain object of handlers that receive the Editor:
//
//   down(ed, hit) / move(ed, hit) / up(ed, hit)   one press-drag-release; ed.gesture is scratch space
//   hover(ed, hit)   pointer moving with no button down
//   cancel(ed)       gesture abandoned
//   key(ed, event)   return true if used
//   cursor(ed)       point to outline, if the tool has a typing cursor
//   typed            true if the tool consumes character keys
//
// `hit` is {x, y, button: 0|2, ctrl, shift, touch}. A gesture is one undo step
// (the Editor opens and commits it), so handlers just call puzzle.set().
//
// One convention holds across the drawing tools: the left button draws with the
// selected style and the right button places the tool's secondary mark (second
// colour for Surface, a cross for Line and Edge).

import { TOOL, SEGMENTS, SEGMENT, SEGMENT_AT, isDigital } from './modes.js';
import { composite } from './composite.js';

// Tools never do arithmetic on point indices: they ask the grid what is near the
// pointer (`ed.snap`), what neighbours what, and which kinds of point there are
// (`grid.K`), so the same code drives every board.

const keyOf = (a, b) => Math.min(a, b) + ',' + Math.max(a, b);
const DIGITS = '1234567890';

/** Stroke intent shared along a drag: decided by the first thing touched. */
function toggle(ed, prop, key, value, puzzle = ed.puzzle) {
  const g = ed.gesture, same = JSON.stringify(puzzle.get(prop, key)) === JSON.stringify(value);
  if (g.intent === undefined) g.intent = same ? 'erase' : 'draw';
  if (g.intent === 'erase') { if (same) puzzle.delete(prop, key); }
  else puzzle.set(prop, key, value, ed.customColorFor(prop, value));
}

/** Right button in Line/Edge: cross marks on edge midpoints, dragged like a brush. */
function crossBrush(prop) {
  return (ed, hit) => {
    // Only edges the pointer is clearly on, so that dragging across a vertex does not mark its neighbours.
    const K = ed.grid.K, e = ed.grid.nearest(hit.x, hit.y, [...K.cell, ...K.edge], 0.3);
    if (e < 0 || ed.grid.isCell(e) || e === ed.gesture.last) return;
    ed.gesture.last = e;
    toggle(ed, prop, e, 98);
  };
}

// ---- Surface -----------------------------------------------------------------

const surface = {
  down(ed, hit) {
    const g = ed.gesture, c = ed.snap(hit);
    if (!ed.grid.usable(c)) return;
    const now = ed.puzzle.get('surface', c), first = ed.style, second = ed.settings.secondColor;
    if (hit.button === 2) g.paint = now === second ? 0 : second;
    else if (hit.touch && [1, 8, 3, 4].includes(first)) g.paint = now === first ? second : now === second ? 0 : first; // one finger: cycle
    else g.paint = now === first ? 0 : first;
    g.last = -1;
    if (hit.alt && ed.grid.rectangle) g.corner = c; // Alt: fill the rectangle on release
    this.move(ed, hit);
  },
  move(ed, hit) {
    const g = ed.gesture, c = ed.snap(hit);
    if (g.paint === undefined || c === g.last || !ed.grid.usable(c)) return;
    g.last = c;
    if (g.corner != null) {
      g.cells = ed.grid.rectangle(g.corner, c);
      ed.preview = { surfacePreview: { cells: g.cells, style: g.paint, erase: !g.paint, color: ed.customColorFor('surface') } };
      return;
    }
    if (g.paint) ed.puzzle.set('surface', c, g.paint, ed.customColorFor('surface')); else ed.puzzle.delete('surface', c);
  },
  up(ed) {
    const g = ed.gesture;
    for (const c of g.cells || []) { if (g.paint) ed.puzzle.set('surface', c, g.paint, ed.customColorFor('surface')); else ed.puzzle.delete('surface', c); }
    ed.preview = {};
    if (g.last > 0) ed.cursor = g.last;
  },
  cancel(ed) { ed.preview = {}; },
  key(ed, e) {
    // Z X C jump back to Sudoku entry, as in Penpa.
    const sub = { z: '1', x: '2', c: '3' }[e.key.toLowerCase()];
    if (sub && !e.ctrlKey && !e.metaKey && ed.settings.shortcuts !== false) { ed.setTool('sudoku', sub); return true; }
    return false;
  },
};

// ---- Lines between cell centres / vertices -------------------------------------

/** Config for the two line tools: which marks they write and what counts as a step. */
const LINE = { prop: 'line', node: 'cell', half: '5', cross: 'line' };
const EDGE = { prop: 'lineE', node: 'vertex', half: '6', cross: 'lineE' };

function lineTool(cfg) {
  const brush = crossBrush(cfg.cross);
  const isNode = (ed, p) => (cfg.node === 'cell' ? ed.grid.isCell(p) : ed.grid.isVertex(p));
  const nodes = (ed) => ed.grid.K[cfg.node];
  /** Is a→b one step in the current submode? */
  const step = (ed, a, b) => {
    const g = ed.grid;
    if (ed.sub === cfg.half) { // between a node and an edge midpoint on it
      const [n, e] = isNode(ed, a) ? [a, b] : [b, a];
      if (!isNode(ed, n) || isNode(ed, e)) return false;
      return cfg.node === 'cell' ? g.edges(n).includes(e) : g.edgeEnds(e).includes(n);
    }
    // Asked of the point being entered, as Penpa does: a few boards' neighbour lists are one-sided.
    return g.adjacent(b).includes(a) || (ed.sub === '2' && g.diagonal(b).includes(a));
  };
  const target = (ed) => (cfg.prop === 'lineE' && ed.sub === '5' ? 'deletelineE' : cfg.prop);

  return {
    down(ed, hit) {
      const g = ed.gesture;
      if (ed.sub === '4') { toggle(ed, cfg.cross, ed.snap(hit), 98); g.brush = true; return; }
      if (hit.button === 2) { g.brush = true; brush(ed, hit); return; }
      if (ed.sub === '3') { g.from = ed.grid.nearest(hit.x, hit.y, nodes(ed)); ed.preview = { freeEnds: [g.from, g.from] }; return; }
      g.last = ed.snap(hit);
    },
    move(ed, hit) {
      const g = ed.gesture;
      if (g.brush) { if (ed.sub !== '4') brush(ed, hit); return; }
      if (ed.sub === '3') { ed.preview = { freeEnds: [g.from, ed.grid.nearest(hit.x, hit.y, nodes(ed))] }; return; }
      const p = ed.snap(hit);
      // Diagonal mode also snaps to the other kind so that cutting a corner does not count as two orthogonal steps.
      if (p < 0 || p === g.last || (ed.sub === '2' && !isNode(ed, p))) return;
      if (g.last >= 0 && isNode(ed, g.last) + isNode(ed, p) >= 1 && step(ed, g.last, p)) this.segment(ed, g.last, p);
      g.last = p;
    },
    up(ed, hit) {
      const g = ed.gesture;
      if (ed.sub === '3' && !g.brush && g.from >= 0) {
        const to = ed.grid.nearest(hit.x, hit.y, nodes(ed));
        if (to !== g.from) for (const [a, b] of unitSteps(ed.grid, g.from, to)) this.segment(ed, a, b);
      }
      ed.preview = {};
    },
    hover(ed, hit) { if (ed.sub === '3') { const p = ed.grid.nearest(hit.x, hit.y, nodes(ed)); ed.preview = { freeEnds: [p, -1] }; } },
    cancel(ed) { ed.preview = {}; },
    segment(ed, a, b) {
      const prop = target(ed);
      if (prop === 'deletelineE') { if (ed.layerId === 'q') toggle(ed, prop, keyOf(a, b), 1); } // grid lines belong to the problem
      else toggle(ed, prop, keyOf(a, b), ed.style);
    },
  };
}

/** Split a→b (cells or vertices) into its primitive lattice steps. */
function unitSteps(grid, a, b) {
  if (!grid.lattice) return [[a, b]]; // no lattice to step along: one straight line
  const base = a - (a % grid.N), [x1, y1] = grid.lattice(a), [x2, y2] = grid.lattice(b);
  const gcd = (m, n) => (n ? gcd(n, m % n) : Math.abs(m));
  const dx = x2 - x1, dy = y2 - y1, n = gcd(dx, dy) || 1, at = (i) => base + x1 + (i * dx) / n + (y1 + (i * dy) / n) * grid.W;
  return Array.from({ length: n }, (_, i) => [at(i), at(i + 1)]);
}

// ---- Wall ------------------------------------------------------------------

const wall = {
  down(ed, hit) { ed.gesture.last = ed.snap(hit); },
  move(ed, hit) {
    const g = ed.gesture, grid = ed.grid;
    if (g.last < 0) return;
    const p = ed.snap(hit, { last: g.last }); // only midpoints of the kind the stroke began on
    if (p === g.last) return;
    if (grid.adjacent(p).includes(g.last)) toggle(ed, 'wall', keyOf(g.last, p), ed.style);
    g.last = p;
  },
};

// ---- Cage ------------------------------------------------------------------

/** Cage segments (corner-slot pairs) that outline a set of cells: [outline, links between cells]. */
export function cageSegments(grid, cells) {
  const inside = new Set(cells), outline = [], links = [];
  // A vertex is enclosed when every cell round it is in the cage.
  const enclosed = (v) => grid.vertexCells(v).filter((c) => inside.has(c)).length === grid.vertexEdges(v).length;
  const seen = new Set();
  for (const c of cells) for (const e of grid.edges(c)) {
    if (seen.has(e)) continue;
    seen.add(e);
    const [a, b] = grid.edgeCells(e), [v1, v2] = grid.edgeEnds(e);
    if (inside.has(a) !== inside.has(b)) { const own = inside.has(a) ? a : b; outline.push(keyOf(grid.cornerAt(own, v1), grid.cornerAt(own, v2))); }
    else for (const v of [v1, v2]) if (!enclosed(v)) links.push(keyOf(grid.cornerAt(a, v), grid.cornerAt(b, v)));
  }
  return [outline, links];
}

/** Cells of the cage containing `cell`, or null if it is not caged. */
function cageAround(ed, cell) {
  const grid = ed.grid, cage = ed.puzzle.marks.cage, found = new Set([cell]), queue = [cell];
  while (queue.length) {
    const c = queue.pop();
    for (const e of grid.edges(c)) {
      const [v1, v2] = grid.edgeEnds(e), [a, b] = grid.edgeCells(e), next = a === c ? b : a;
      // An outline runs along this edge on one side or the other.
      if ([c, next].some((x) => x !== undefined && cage[keyOf(grid.cornerAt(x, v1), grid.cornerAt(x, v2))] !== undefined)) continue;
      if (next === undefined || !grid.usable(next)) return null; // leaked out: nothing encloses this cell
      if (!found.has(next)) { found.add(next); queue.push(next); }
    }
  }
  return [...found];
}

const cage = {
  down(ed, hit) {
    const g = ed.gesture;
    if (ed.sub === '2') { g.last = ed.snap(hit); return; }
    g.cells = [];
    ed.selection = [];
    this.move(ed, hit);
  },
  move(ed, hit) {
    const g = ed.gesture, grid = ed.grid;
    if (ed.sub === '2') {
      const p = ed.snap(hit);
      if (p === g.last || p < 0) return;
      if (grid.adjacent(p).includes(g.last)) toggle(ed, 'cage', keyOf(g.last, p), ed.style);
      g.last = p;
      return;
    }
    const c = ed.snap(hit);
    if (!g.cells || !grid.isBoard(c) || g.cells.includes(c)) return;
    g.cells.push(c);
    ed.selection = g.cells.slice();
  },
  up(ed) {
    const g = ed.gesture, p = ed.puzzle;
    ed.selection = [];
    if (ed.sub === '2' || !g.cells?.length) return;
    const existing = g.cells.length === 1 ? cageAround(ed, g.cells[0]) : null;
    if (existing) {
      // A click inside a cage restyles it, or removes it if it already has this style.
      const segs = cageSegments(ed.grid, existing).flat(), same = segs.every((k) => p.get('cage', k) === ed.style);
      for (const k of segs) if (same) p.delete('cage', k); else p.set('cage', k, ed.style, ed.customColorFor('cage'));
      return;
    }
    // Cages do not overlap: a new one replaces those it runs into. Drawing a cage exactly over itself removes it.
    const met = [];
    for (const c of g.cells) { const old = cageAround(ed, c); if (old && !met.some((m) => m.includes(old[0]))) met.push(old); }
    for (const old of met) for (const k of cageSegments(ed.grid, old).flat()) p.delete('cage', k);
    if (met.length === 1 && met[0].length === g.cells.length && met[0].every((c) => g.cells.includes(c))) return;
    for (const k of cageSegments(ed.grid, g.cells).flat()) p.set('cage', k, ed.style, ed.customColorFor('cage'));
  },
  cancel(ed) { ed.selection = []; },
};

// ---- Box (which cells are part of the board) -----------------------------------

const board = {
  down(ed, hit) {
    const c = ed.snap(hit);
    ed.gesture.add = !ed.grid.isBoard(c);
    this.move(ed, hit);
  },
  move(ed, hit) {
    const g = ed.gesture, grid = ed.grid, c = ed.snap(hit);
    if (c === g.last || !grid.usable(c) || grid.isBoard(c) === g.add) return;
    g.last = c;
    if (!g.before) g.before = grid.cells.slice();
    if (g.add) grid.cellSet.add(c); else grid.cellSet.delete(c);
    grid.cells = [...grid.cellSet].sort((a, b) => a - b);
  },
  up(ed) {
    const g = ed.gesture, grid = ed.grid, p = ed.puzzle;
    if (!g.before) return;
    const before = g.before, after = grid.cells.slice();
    const put = (cells) => () => { grid.cells = cells.slice(); grid.cellSet = new Set(cells); };
    p.recordCustom(put(before), put(after));
  },
  cancel(ed) { this.up(ed); },
};

// ---- Move: drag a number or shape to another place --------------------------------

const move = {
  props: (ed) => ({ 1: ['number', 'symbol'], 2: ['number'], 3: ['symbol'] }[ed.sub] || ['number', 'symbol']),
  cursor: (ed) => ed.cursor,
  down(ed, hit) {
    const g = ed.gesture, at = ed.snap(hit);
    g.carry = this.props(ed).filter((prop) => ed.puzzle.has(prop, at));
    if (g.carry.length) { g.last = at; ed.cursor = at; }
  },
  move(ed, hit) {
    const g = ed.gesture, p = ed.puzzle, at = ed.snap(hit);
    if (g.last == null || at === g.last || at < 0 || !ed.grid.usable(at)) return;
    ed.cursor = at;
    if (g.carry.some((prop) => p.has(prop, at))) return; // occupied: wait until the pointer leaves it
    // Passing over something of a kind not yet carried picks it up too, as in Penpa.
    for (const prop of this.props(ed)) if (!g.carry.includes(prop) && p.has(prop, at)) g.carry.push(prop);
    for (const prop of g.carry) {
      if (!p.has(prop, g.last)) continue;
      p.set(prop, at, p.get(prop, g.last), p.layer.color[prop][g.last]);
      p.delete(prop, g.last);
    }
    g.last = at;
  },
};

// ---- Number ------------------------------------------------------------------

const usesSlot = (ed) => ed.sub === '3' || ed.sub === '9';

/** Extra element Penpa appends to a number for rotated text ('U', 'DL', …); none when upright. */
const turned = (ed) => { const o = ed.state.number[2]; return o && o !== 'R' ? [o] : []; };

/** Toggle digit `key` in an on/off list of n flags (candidates, multi-part shapes). */
function flip(n, key, data) {
  const out = Array.isArray(data) && data.length === n ? data.slice() : new Array(n).fill(0);
  const i = DIGITS.slice(0, n).indexOf(key);
  if (i >= 0) out[i] = out[i] ? 0 : 1;
  return out;
}

const number = {
  typed: true,
  wantsEnter: (ed) => ed.sub === '8',
  cursor(ed) { return usesSlot(ed) ? ed.cursorS : ed.cursor; },
  down(ed, hit) {
    const p = ed.snap(hit);
    if (p < 0 || !ed.grid.usable(p)) return;
    if (usesSlot(ed)) ed.cursorS = p; else ed.cursor = p;
    ed.gesture.at = p;
    ed.gesture.from = [hit.x, hit.y];
  },
  move(ed, hit) {
    // Arrow submode: drag out of the cell to point its number.
    const g = ed.gesture;
    if (ed.sub !== '2' || g.at == null) return;
    const suffix = ed.grid.arrowSuffix(hit.x, hit.y, ...(ed.grid.unit ? ed.grid.xy(g.at) : g.from)), old = ed.puzzle.get('number', g.at);
    const base = old && old[2] !== '7' ? String(old[0]).replace(/_\d$/, '') : '';
    if (suffix) ed.puzzle.set('number', g.at, [base + suffix, ed.style, '2']);
  },
  key(ed, e) {
    const p = ed.puzzle, k = e.key;
    if (e.ctrlKey || e.metaKey) return false;
    if (k.startsWith('Arrow')) { this.arrow(ed, k); return true; }
    const slot = usesSlot(ed), prop = slot ? 'numberS' : 'number';
    let at = slot ? ed.cursorS : ed.cursor;
    if (ed.sub === '11') at = ed.grid.corner(ed.cursor, 0);
    const where = ed.sub === '11' ? 'numberS' : prop;
    if (k === 'Delete' || (k === ' ' && !e.shiftKey)) { p.delete(where, at); return true; }
    if (k === 'Backspace') {
      const old = p.get(where, at);
      if (!old) return true;
      const text = typeof old[0] === 'string' ? old[0].replace(/_\d$/, '') : '', rest = [...text].slice(0, -1).join('');
      const suffix = ed.sub === '2' && typeof old[0] === 'string' ? (old[0].match(/_\d$/) || [''])[0] : '';
      if (!rest && !suffix) p.delete(where, at); else p.set(where, at, [rest + suffix, ...old.slice(1)]);
      return true;
    }
    const ch = k === 'Enter' && ed.sub === '8' ? '\n' : k === ' ' ? ' ' : k;
    if ([...ch].length !== 1) return false;
    this.type(ed, at, ch);
    return true;
  },
  /** Add one character at the cursor, by the rules of the current submode. */
  type(ed, at, ch) {
    const p = ed.puzzle, sub = ed.sub, style = ed.style, old = p.get('number', at);
    const text = (ok) => (old && ok(old[2]) && typeof old[0] === 'string' ? old[0] : '');
    const isDigit = DIGITS.includes(ch);
    switch (sub) {
      case '1': {
        // A second digit after 1-9 makes a two-digit number; anything else replaces.
        const n = old && old[2] !== '7' ? parseInt(old[0], 10) : NaN;
        p.set('number', at, [isDigit && n >= 1 && n <= 9 ? String(n) + ch : ch, style, sub, ...turned(ed)]);
        break;
      }
      case '2': {
        const con = text((m) => m !== '7'), tail = con.slice(-2, -1) === '_' ? con.slice(-2) : '';
        const n = parseInt(tail ? con.slice(0, -2) : con, 10);
        p.set('number', at, [(isDigit && n >= 1 && n <= 9 ? String(n) + ch : ch) + tail, style, sub, ...turned(ed)]);
        break;
      }
      case '3': case '9': {
        const s = p.get('numberS', at);
        p.set('numberS', at, [(s ? s[0] : '') + ch, style, ...turned(ed)]);
        break;
      }
      case '11': {
        const s = p.get('numberS', at);
        p.set('numberS', at, [(s ? ' ' + s[0] : '') + ch, style, ...turned(ed)]); // Penpa pads each addition; kept so sums sit the same
        break;
      }
      case '4': {
        const con = text((m) => m !== '2' && m !== '7'), c = ch === '.' ? ' ' : ch;
        if ([...con].length <= 3) p.set('number', at, [con + c, style, sub, ...turned(ed)]);
        break;
      }
      case '5': case '6': case '10': case '8': {
        const con = text((m) => m !== '2' && m !== '7');
        if (con.length < (sub === '8' ? 1000 : 10)) p.set('number', at, [con + ch, style, sub, ...turned(ed)]);
        break;
      }
      case '7':
        if (isDigit && ch !== '0') p.set('number', at, [flip(9, ch, old && old[2] === '7' ? old[0] : null), style, sub, ...turned(ed)]);
        break;
    }
  },
  arrow(ed, key) {
    const g = ed.grid;
    if (!usesSlot(ed)) { ed.cursor = g.step(ed.cursor, key); return; }
    // Slots: take half a cell's step and snap to the nearest slot of the same kind.
    const [dx, dy] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key];
    const [x, y] = g.unit ? g.fromUnit(g.unit(ed.cursorS)[0] + dx * 0.5, g.unit(ed.cursorS)[1] + dy * 0.5) : [g.x(ed.cursorS) + dx * 0.5 * g.size, g.y(ed.cursorS) + dy * 0.5 * g.size];
    const next = g.nearest(x, y, [g.kind(ed.cursorS)]);
    if (next >= 0 && g.usable(next)) ed.cursorS = next;
  },
};

// ---- Sudoku and Multicolor: act on a selection of cells -----------------------------

/** Click or drag to select; Ctrl/Shift extends, or removes if you start on a selected cell. */
const selecting = {
  down(ed, hit) {
    const g = ed.gesture, grid = ed.grid;
    let c = ed.snap(hit);
    if (!grid.isCell(c)) {
      // A border (Sudoku with Draw on edges) is taken only when the press is right on it, as in Penpa.
      const [x, y] = grid.xy(c);
      if (Math.hypot(hit.x - x, hit.y - y) > 0.15 * grid.size) c = ed.snap(hit, { drawEdges: false });
    }
    g.start = c;
    const extend = hit.ctrl || hit.shift;
    g.remove = extend && ed.selection.includes(c);
    if (!extend) ed.selection = [];
    if (hit.alt && ed.grid.rectangle) { g.corner = c; g.kept = ed.selection.slice(); }
    this.move(ed, hit, c);
  },
  move(ed, hit, pressed) {
    const g = ed.gesture, c = pressed ?? ed.snap(hit);
    // A drag gathers cells only, and one that began on a border gathers nothing more.
    if (pressed === undefined && !(ed.grid.isCell(c) && ed.grid.isCell(g.start))) return;
    if (c === g.last || !ed.grid.usable(c)) return;
    g.last = c;
    if (g.corner != null) { // Alt: the rectangle between where the drag began and here
      ed.selection = [...new Set([...g.kept, ...ed.grid.rectangle(g.corner, c)])];
      ed.cursor = c;
      return;
    }
    const at = ed.selection.indexOf(c);
    if (g.remove) { if (at >= 0) ed.selection.splice(at, 1); } else if (at < 0) ed.selection.push(c);
    ed.cursor = c;
  },
  arrows(ed, e) {
    if (!e.key.startsWith('Arrow')) return false;
    const from = ed.selection.length ? ed.selection[ed.selection.length - 1] : ed.cursor, to = ed.grid.step(from, e.key);
    if (e.shiftKey || e.ctrlKey || e.metaKey) { if (!ed.selection.includes(to)) ed.selection.push(to); } else ed.selection = [to];
    ed.cursor = to;
    return true;
  },
};

/** Does this layer hold a full-size digit in the cell? Pencil marks leave such cells alone. */
const solved = (puzzle, id, c) => { const n = puzzle.layers[id].marks.number[c]; return !!n && n[2] === '1'; };

const sudoku = {
  ...selecting,
  typed: true,
  key(ed, e) {
    const p = ed.puzzle, k = e.key, mod = e.ctrlKey || e.metaKey;
    if (selecting.arrows(ed, e)) return true;
    if (k === 'Delete' || k === 'Backspace' || k === ' ') { this.erase(ed, k === ' ' ? ed.sub : e.shiftKey ? '2' : mod ? '3' : null); return true; }
    // Digits typed with Shift or Ctrl arrive as other characters; recover them from the physical key.
    const digit = /^Digit\d$/.test(e.code) ? e.code.slice(5) : /^Numpad\d$/.test(e.code) ? e.code.slice(6) : null;
    if (!digit && !mod && !e.altKey && ed.settings.shortcuts !== false) { // off: the four letters can be typed
      const jump = { z: '1', x: '2', c: '3' }[k.toLowerCase()];
      if (jump) { ed.setSub(jump); return true; }
      if (k.toLowerCase() === 'v') { ed.setTool('surface'); return true; }
    }
    const ch = digit || (k.length === 1 && /[\p{L}\p{N}]/u.test(k) && !mod ? k : null);
    if (!ch || !ed.selection.length) return false;
    const sub = digit && e.shiftKey ? '2' : digit && mod ? '3' : ed.sub;
    p.step(() => this.enter(ed, sub, ch));
    return true;
  },
  enter(ed, sub, ch) {
    const p = ed.puzzle, g = ed.grid, style = ed.style, cells = ed.selection.filter((c) => g.isCell(c));
    const borders = ed.selection.filter((e) => !g.isCell(e) && g.usable(e)); // only with Draw on edges; they take digits and centre marks
    if (sub === '1') {
      for (const e of borders) p.set('number', e, [ch, style, '1']);
      for (const c of cells) {
        if (ed.layerId === 'a') {
          if (solved(p, 'q', c)) continue; // givens are not overwritten while solving
          this.clearMarks(ed, c);
        }
        p.set('number', c, [ch, style, '1']);
      }
      return;
    }
    // Pencil marks skip solved cells; a lone selected given may still take corner marks.
    const open = cells.filter((c) => !solved(p, 'a', c) && !(solved(p, 'q', c) && (sub === '3' || cells.length > 1)));
    if (sub === '3') {
      open.push(...borders);
      const text = (c) => { const n = p.getAny('number', c); return n && typeof n[0] === 'string' ? n[0] : ''; };
      const remove = open.length > 0 && open.every((c) => text(c).includes(ch));
      for (const c of open) {
        let s = text(c);
        if (remove) s = s.split(ch).join(''); else if (!s.includes(ch)) s += ch; else continue;
        s = [...s].sort().join('');
        if (s) p.set('number', c, [s, style, ed.settings.pencilSize === 'small' || (ed.settings.pencilSize !== 'large' && s.length > 5) ? '5' : '6']); else p.delete('number', c);
      }
      return;
    }
    // Corner marks fill the four corner slots, then the four side slots. If the
    // problem has corner clues (killer sums) the first slot of each is left for them.
    const skip = ed.layerId === 'a' && Object.keys(p.layers.q.marks.numberS).length ? 1 : 0, limit = skip ? 6 : 8;
    const slots = (c) => { const all = g.slots(c); return [...all.slice(skip, 4), ...all.slice(4 + skip)]; };
    const marks = (c) => slots(c).map((s) => p.get('numberS', s)?.[0]).filter((x) => x !== undefined).join('');
    const remove = open.length > 0 && open.every((c) => marks(c).includes(ch));
    for (const c of open) {
      let s = marks(c);
      if (remove) s = s.replace(ch, ''); else if (!s.includes(ch) && s.length < limit) s += ch; else continue;
      slots(c).forEach((slot, i) => { if (i < s.length) p.set('numberS', slot, [s[i], style]); else p.delete('numberS', slot); });
    }
  },
  clearMarks(ed, c) {
    const p = ed.puzzle, g = ed.grid;
    if (!g.isCell(c)) return;
    for (const slot of g.slots(c)) p.delete('numberS', slot);
  },
  /** Delete clears everything in the selection; `only` limits it to one submode's marks. */
  erase(ed, only) {
    const p = ed.puzzle;
    p.step(() => {
      for (const c of ed.selection) {
        const n = p.get('number', c);
        if ((!only || only === '1') && n && n[2] === '1') p.delete('number', c);
        if ((!only || only === '3') && n && n[2] !== '1') p.delete('number', c);
        if (!only || only === '2') this.clearMarks(ed, c);
      }
    });
  },
};

const multicolor = {
  ...selecting,
  typed: true,
  /** Add the colour to every selected cell, or remove it if they all have it. */
  apply(ed, color) {
    const p = ed.puzzle, tint = ed.customColorFor('surface');
    // Each cell holds parallel lists: style numbers and, where used, their custom colours.
    const list = (c) => {
      const v = p.get('surface', c), t = p.layer.color.surface[c];
      return [].concat(v ?? []).map((style, i) => [style, Array.isArray(t) ? t[i] : t]);
    };
    if (!ed.selection.length) return;
    const remove = ed.selection.every((c) => list(c).some(([x]) => x === color));
    p.step(() => {
      for (const c of ed.selection) {
        const next = list(c).filter(([x]) => x !== color);
        if (!remove) next.push([color, tint]);
        next.sort((a, b) => a[0] - b[0]);
        const styles = next.map((x) => x[0]), tints = next.map((x) => x[1] ?? null), any = tints.some((x) => x);
        if (!next.length) p.delete('surface', c);
        else if (next.length === 1) p.set('surface', c, styles[0], tints[0] ?? undefined);
        else p.set('surface', c, styles, any ? tints : undefined);
      }
    });
  },
  styleChanged(ed) { this.apply(ed, ed.style); },
  key(ed, e) {
    if (selecting.arrows(ed, e)) return true;
    if (e.key === 'Delete' || e.key === 'Backspace') { ed.puzzle.step(() => ed.selection.forEach((c) => ed.puzzle.delete('surface', c))); return true; }
    if (!/^[0-9]$/.test(e.key) || e.ctrlKey || e.metaKey) return false;
    const pick = TOOL.multicolor.styles[e.key === '0' ? 9 : Number(e.key) - 1]; // by position, as in Surface
    if (pick) ed.setStyle(pick[0]);
    return true;
  },
};

// ---- Shape -------------------------------------------------------------------

const symbol = {
  typed: true,
  cursor: (ed) => ed.cursor,
  /** The value a click stamps onto point `at`, or undefined to remove what is there. */
  stamp(ed, at) {
    const name = ed.sub, old = ed.puzzle.get('symbol', at), parts = ed.parts(name);
    if (parts) {
      const next = flip(parts, String(ed.variant % 10), old && old[1] === name ? old[0] : null);
      return next.some(Boolean) ? [next, name, ed.style] : undefined;
    }
    const value = isDigital(name) ? SEGMENTS[ed.variant % 10] : ed.variant; // (with single segments chosen, only typing gets here, and types its digit)
    return old && old[1] === name && String(old[0]) === String(value) ? undefined : [value, name, ed.style];
  },
  down(ed, hit) {
    const g = ed.gesture, at = ed.snap(hit);
    if (at < 0 || !ed.grid.usable(at)) return;
    ed.cursor = at;
    if (ed.parts(ed.sub)) return; // multi-part shapes: pick the cell here, toggle its parts in the Style row
    if (isDigital(ed.sub) && ed.variant === SEGMENT) { // the segment under the pointer flips, and a drag gives the others it crosses the same state
      const i = this.segment(ed, at, hit);
      g.lit = this.lit(ed, at)[i] ? 0 : 1;
      this.light(ed, at, i, g.lit);
      return;
    }
    g.value = this.stamp(ed, at);
    g.last = at;
    ed.puzzle.set('symbol', at, g.value, g.value && ed.customColorFor('symbol'));
  },
  /** The segment of the seven nearest the pointer, in the shape at point `at`. */
  segment(ed, at, hit, within = Infinity) {
    const [x, y] = ed.grid.xy(at), s = ed.grid.size, far = (i) => Math.hypot(hit.x - x - SEGMENT_AT[i][0] * s, hit.y - y - SEGMENT_AT[i][1] * s);
    const i = SEGMENT_AT.reduce((best, _, j) => (far(j) < far(best) ? j : best), 0);
    return far(i) <= within * s ? i : -1;
  },
  lit(ed, at) {
    const old = ed.puzzle.get('symbol', at);
    return old && old[1] === ed.sub && Array.isArray(old[0]) && old[0].length === 7 ? old[0].slice() : [0, 0, 0, 0, 0, 0, 0];
  },
  light(ed, at, i, on) {
    const segments = this.lit(ed, at);
    if (segments[i] === on) return;
    segments[i] = on;
    const value = segments.some(Boolean) ? [segments, ed.sub, ed.style] : undefined;
    ed.puzzle.set('symbol', at, value, value && ed.customColorFor('symbol'));
  },
  move(ed, hit) {
    const g = ed.gesture, at = ed.snap(hit);
    if (g.lit != null) {
      const i = at >= 0 && ed.grid.usable(at) ? this.segment(ed, at, hit, 0.14) : -1; // a drag must pass over a segment's middle, so that running along one does not catch the ends of its neighbours
      if (i >= 0) { ed.cursor = at; this.light(ed, at, i, g.lit); }
      return;
    }
    if (g.last == null || at === g.last || at < 0 || !ed.grid.usable(at)) return;
    g.last = at; ed.cursor = at;
    ed.puzzle.set('symbol', at, g.value, g.value && ed.customColorFor('symbol')); // a drag repeats the first cell's outcome
  },
  /** Toggle part `v` of a multi-part shape at the cursor (Style row and digit keys). */
  togglePart(ed, v) {
    ed.variant = v;
    const value = this.stamp(ed, ed.cursor);
    ed.puzzle.set('symbol', ed.cursor, value, value && ed.customColorFor('symbol'));
  },
  key(ed, e) {
    const k = e.key;
    if (e.ctrlKey || e.metaKey) return false;
    if (k.startsWith('Arrow')) { ed.cursor = ed.grid.step(ed.cursor, k); return true; }
    if (k === 'Delete' || k === 'Backspace' || k === ' ') { ed.puzzle.delete('symbol', ed.cursor); return true; }
    if (!/^[0-9]$/.test(k)) return false;
    if (isDigital(ed.sub)) { // a typed digit is that digit, whichever button is chosen
      const old = ed.puzzle.get('symbol', ed.cursor), same = old && old[1] === ed.sub && String(old[0]) === String(SEGMENTS[k]);
      ed.puzzle.set('symbol', ed.cursor, same ? undefined : [SEGMENTS[k], ed.sub, ed.style], !same && ed.customColorFor('symbol'));
      return true;
    }
    this.togglePart(ed, Number(k));
    return true;
  },
};

// ---- Special: thermometers, arrows, frames, polygons ------------------------------

const special = {
  down(ed, hit) {
    const g = ed.gesture, p = ed.puzzle, prop = ed.sub;
    if (prop === 'polygon') return this.polygonClick(ed, hit);
    // The pointer is matched to cells and corners, and a corner counts for nothing (as in Penpa): each cell
    // then answers only to a diamond around its centre, so a diagonal stroke crosses the corner between
    // two cells without brushing the cells to either side.
    const c = ed.snap(hit);
    if (!ed.grid.isCell(c) || !ed.grid.usable(c)) return;
    g.base = p.marks[prop].slice();
    g.baseColors = p.layer.color[prop].slice();
    g.path = [c];
  },
  move(ed, hit) {
    const g = ed.gesture, grid = ed.grid, prop = ed.sub;
    if (prop === 'polygon') return this.hover(ed, hit);
    if (!g.path) return;
    const c = ed.snap(hit), last = g.path[g.path.length - 1];
    if (c === last || !grid.isCell(c) || !grid.usable(c) || ![...grid.adjacent(c), ...grid.diagonal(c)].includes(last)) return;
    if (g.path[g.path.length - 2] === c) g.path.pop(); else g.path.push(c); // backing up shortens the path
    const color = ed.customColorFor(prop), colors = g.baseColors.slice();
    if (color && g.path.length > 1) colors[g.base.length] = color;
    ed.puzzle.setList(prop, g.path.length > 1 ? [...g.base, g.path.slice()] : g.base, colors);
  },
  up(ed) {
    const g = ed.gesture, p = ed.puzzle, prop = ed.sub;
    if (prop === 'polygon' || !g.path || g.path.length > 1) return;
    // A plain click on the first cell of a path removes that path.
    const list = p.marks[prop], at = list.findLastIndex((path) => path && path[0] === g.path[0]);
    if (at >= 0) p.setList(prop, list.map((path, i) => (i === at ? [] : path)), p.layer.color[prop].map((c, i) => (i === at ? undefined : c)));
  },
  // Polygons are placed click by click; clicking the first or the previous corner finishes.
  polygonClick(ed, hit) {
    const p = ed.puzzle, v = ed.snap(hit), list = p.marks.polygon;
    if (!ed.polygon) {
      const colors = p.layer.color.polygon.slice(), color = ed.customColorFor('polygon');
      if (color) colors[list.length] = color;
      ed.polygon = true; p.setList('polygon', [...list, [v, v]], colors); return;
    }
    const path = list[list.length - 1].slice(0, -1); // drop the rubber-band corner
    if (v === path[0] || v === path[path.length - 1]) {
      ed.polygon = false;
      p.setList('polygon', path.length > 1 ? [...list.slice(0, -1), path] : list.slice(0, -1));
    } else p.setList('polygon', [...list.slice(0, -1), [...path, v, v]]);
    this.hover(ed, hit);
  },
  hover(ed, hit) {
    if (ed.sub !== 'polygon') return;
    const v = ed.snap(hit), list = ed.puzzle.marks.polygon;
    ed.preview = { freeEnds: [v, -1], freeColor: ed.polygon ? '#ff0000' : undefined };
    if (!ed.polygon) return;
    const path = list[list.length - 1];
    if (path[path.length - 1] !== v) path[path.length - 1] = v; // rubber band: not worth an undo entry
  },
  cancel(ed) {
    if (ed.polygon) { ed.polygon = false; ed.puzzle.setList('polygon', ed.puzzle.marks.polygon.slice(0, -1)); }
    ed.preview = {};
  },
};

export const NATIVE_TOOLS = {
  combi: composite,
  surface, multicolor, line: lineTool(LINE), lineE: lineTool(EDGE), wall, cage, board, move, number, sudoku, symbol, special,
};
