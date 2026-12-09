// Copy, cut and paste of the selected cells, in Penpa's clipboard format
// ("application/penpa-data"), so cells can be carried between this editor and Penpa.
// A cell takes with it its number, shape and colour, the lines to its neighbours, the
// edges round it and, on square boards, its corner, side and vertex numbers.

const PROPS = ['number', 'symbol', 'surface'];
export const MIME = 'application/penpa-data';
const lineKey = (a, b) => Math.min(a, b) + ',' + Math.max(a, b);
const SHADED = [1, 8, 3, 4];

/** The cells copy and paste act on: the selection, or in Number mode the cell under the cursor. */
export function chosenCells(ed) {
  if (ed.selection.length) return ed.selection.filter((c) => ed.grid.isCell(c));
  return ed.tool === 'number' && ed.grid.isCell(ed.cursor) ? [ed.cursor] : [];
}

/**
 * How cells are addressed relative to a base cell, per kind of board (Penpa's scheme).
 * Rows of hexagons and triangles are staggered, hence the offsets.
 */
function addressing(ed, base) {
  const g = ed.grid, type = ed.puzzle.penpa?.gridtype || 'square';
  if (g.type === 'square') {
    const bx = g.col(base), by = g.row(base);
    return {
      rel: (k) => ({ x: g.col(k) - bx, y: g.row(k) - by }),
      at: ({ x, y }) => { x += bx; y += by; return x < 2 || x >= g.W - 2 || y < 2 || y >= g.H - 2 ? -1 : x + y * g.W; },
    };
  }
  const index = (k) => g.points[k].index;
  if (type === 'hex') {
    const [bx, by] = index(base), n0 = g.board.nx * 3 + 1;
    return {
      rel: (k) => { const [x, y] = index(k); return { x: x - bx + ((y - by) & y & 1), y: y - by }; },
      at: ({ x, y }) => { x += bx; y += by; return x < 1 || x >= n0 - 1 || y < 1 || y >= n0 - 1 ? -1 : n0 * y + x - ((y - by) & y & 1); },
    };
  }
  if (type === 'tri') {
    const [bx, by] = index(base), n0 = g.board.n0;
    return {
      rel: (k) => { const [x, y, t] = index(k); return { x: x - bx + ((y - by) & y & 1), y: y - by, t }; },
      at: ({ x, y, t }) => { x += bx; y += by; return x < 2 || x >= n0 - 2 || y < 2 || y >= n0 - 2 ? -1 : n0 ** 2 * (2 - t) + n0 * y + x - ((y - by) & y & 1); },
    };
  }
  return null; // other boards have no row-and-column addresses
}

/** The first cell in reading order; pasting puts it on the first cell of the target selection. */
function baseOf(ed, cells) {
  const g = ed.grid;
  if (ed.puzzle.penpa?.gridtype !== 'tri') return Math.min(...cells);
  const order = (k) => { const [x, y, t] = g.points[k].index; return [y, x, t]; };
  return cells.slice().sort((a, b) => { const p = order(a), q = order(b); return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; })[0];
}

/** Pairs of positions in a cell's vertex list: every edge and diagonal that can be drawn in the cell. */
function* vertexPairs(vertices) {
  for (let i = 0; i < vertices.length; i++) for (let j = i + 1; j < vertices.length; j++) yield [i, j];
}
const neighbours = (g, k) => [...g.adjacent(k), ...g.diagonal(k)];

/** @returns {{plain: string, data: object}|null} what goes on the clipboard, or null if nothing can be copied */
export function copyCells(ed) {
  const cells = chosenCells(ed);
  if (!cells.length) return null;
  const g = ed.grid, p = ed.puzzle, base = baseOf(ed, cells), addr = addressing(ed, base);
  if (!addr) return null;
  const marks = p.marks, color = p.layer.color, square = g.type === 'square';
  const seenLines = new Set(), seenEdges = new Set(), seenVertices = new Set(), items = [];
  let plain = '';
  const sorted = square || ed.puzzle.penpa?.gridtype === 'hex' ? cells.slice().sort((a, b) => a - b) : cells;
  for (const k of sorted) {
    const item = addr.rel(k);
    // Plain text for pasting elsewhere: the digits, answer first, or S for a shaded cell.
    const na = p.layers.a.marks.number[k], nq = p.layers.q.marks.number[k];
    if (na && na[0] !== '') plain += na[0]; else if (nq && nq[0] !== '') plain += nq[0]; else if (SHADED.includes(marks.surface[k])) plain += 'S';
    for (const prop of PROPS) if (marks[prop][k] !== undefined) item[prop] = marks[prop][k];
    const lines = [];
    for (const n of neighbours(g, k)) {
      const key = lineKey(k, n);
      if (!seenLines.has(key) && marks.line[key]) { lines.push([addr.rel(n), marks.line[key], color.line[key]]); seenLines.add(key); }
    }
    if (lines.length) item.line = lines;
    const vs = g.vertices(k), edges = [];
    for (const [i, j] of vertexPairs(vs)) {
      const key = lineKey(vs[i], vs[j]);
      if (!seenEdges.has(key) && marks.lineE[key]) { edges.push([[String(i), String(j)], marks.lineE[key], color.lineE[key]]); seenEdges.add(key); }
    }
    if (edges.length) item.lineE = edges;
    if (square) {
      for (let i = 0; i < 4; i++) {
        const corner = marks.numberS[g.corner(k, i)], side = marks.numberS[g.side(k, i)], v = vs[i];
        if (corner !== undefined) item['corner' + i] = corner;
        if (side !== undefined) item['side' + i] = side;
        if (!seenVertices.has(v) && marks.number[v]) { item['vertex' + i] = marks.number[v]; seenVertices.add(v); }
      }
    }
    items.push(item);
  }
  return { plain, data: { gridtype: p.penpa?.gridtype || 'square', items } };
}

/** Remove what copyCells would take, as one undo step, and drop the selection. */
export function cutCells(ed) {
  const cells = chosenCells(ed), g = ed.grid, p = ed.puzzle, square = g.type === 'square';
  p.step(() => {
    for (const k of cells) {
      for (const prop of PROPS) p.delete(prop, k);
      for (const n of neighbours(g, k)) p.delete('line', lineKey(k, n));
      const vs = g.vertices(k);
      for (const [i, j] of vertexPairs(vs)) p.delete('lineE', lineKey(vs[i], vs[j]));
      if (square) for (let i = 0; i < 4; i++) { p.delete('numberS', g.corner(k, i)); p.delete('numberS', g.side(k, i)); p.delete('number', vs[i]); }
    }
  });
  ed.selection = [];
  ed.redraw();
}

/** Put copied cells down with their first cell on the first selected cell. Cells that fall off the board are left out. */
export function pasteCells(ed, data) {
  const cells = chosenCells(ed), g = ed.grid, p = ed.puzzle;
  if (!cells.length || !data || !Array.isArray(data.items) || data.gridtype !== (p.penpa?.gridtype || 'square')) return false;
  const addr = addressing(ed, Math.min(...cells));
  if (!addr) return false;
  const onBoard = (k) => k >= 0 && g.usable(k) && g.isCell(k), square = g.type === 'square';
  p.step(() => {
    for (const item of data.items) {
      const k = addr.at(item);
      if (!onBoard(k)) continue;
      for (const prop of PROPS) if (item[prop] !== undefined) p.set(prop, k, item[prop]);
      for (const [to, style, tint] of item.line || []) { const n = addr.at(to); if (onBoard(n)) p.set('line', lineKey(k, n), style, tint ?? undefined); }
      const vs = g.vertices(k);
      for (const [[i, j], style, tint] of item.lineE || []) if (vs[i] !== undefined && vs[j] !== undefined) p.set('lineE', lineKey(vs[i], vs[j]), style, tint ?? undefined);
      if (square) {
        for (let i = 0; i < 4; i++) {
          if (item['corner' + i] !== undefined) p.set('numberS', g.corner(k, i), item['corner' + i]);
          if (item['side' + i] !== undefined) p.set('numberS', g.side(k, i), item['side' + i]);
          if (item['vertex' + i] !== undefined) p.set('number', vs[i], item['vertex' + i]);
        }
      }
    }
  });
  ed.redraw();
  return true;
}
