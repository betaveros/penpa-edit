// Composite mode: one tool that puts several kinds of mark on the board, chosen by where
// and how you press. A composite is a table of rows, each saying
//
//   on      'cell' | 'edge' | 'corner'      what is pressed
//   button  'left' | 'right' | 'both'       both: the right button steps through a cycle backwards
//
// and one of
//
//   cycle   [mark, …]   each press moves to the next mark, then to nothing, and a drag gives
//           the points it crosses the same result (leaving alone those that hold another
//           row's mark). If the button also draws a stroke, the drag is the stroke's and the
//           marks step on release instead.
//   stroke  'line' | 'lineE' with style: a number, 'current' (the Style row), or a list to
//           step through (Hashi's single then double bridge). Drawn by dragging from cell
//           to cell, or along edges from corner to corner.
//   special name        the button is handled by Penpa's own code for the composite of that
//                       name (legacy/composite.js): gestures that are not a table, such as
//                       Shakashaka's triangle by drag direction. It takes the whole button.
//
// Rows are written for a mouse. A touch screen has only the tap, and touchRows() below works
// out from the same rows what a tap does.
//
// A mark is [prop, value]: ['surface', 1], ['symbol', [8, 'ox_B', 2]], ['line', 98] (a cross).
// PRESETS are Penpa's composites written this way; a user's edited copy takes their place.

const S = (n, name, layer = 2) => ['symbol', [n, name, layer]];
const BLACK = ['surface', 1], GREY = ['surface', 7], SECOND = ['surface', 'second'];
const DOT = S(8, 'ox_B'), DOT_UNDER = S(8, 'ox_B', 1), CROSS = ['line', 98], CROSS_E = ['lineE', 98];
const STAR_DOT = S(0, 'star'), SMALL = S(12, 'circle_SS');
const cell = (button, rest) => ({ on: 'cell', button, ...rest });
const special = (button, name) => ({ on: 'cell', button, special: name });
const line = (button, style = 'current') => ({ on: 'cell', button, stroke: 'line', style });
const edge = (button, style = 'current') => ({ on: 'corner', button, stroke: 'lineE', style });
const mark = (button, cycle, on = 'cell') => ({ on, button, cycle });
const crosses = (m) => [mark('right', [m], 'edge')];
const objects = (name) => [special('left', name), mark('right', [STAR_DOT]), mark('right', [SMALL], 'edge'), mark('right', [SMALL], 'corner')];

export const PRESETS = {
  blpo: [mark('both', [BLACK, DOT])],
  blwh: [mark('both', [S(1, 'circle_M'), S(2, 'circle_M')])],
  shaka: [special('left', 'shaka')],
  linex: [line('left'), ...crosses(CROSS)],
  lineox: [line('both'), mark('both', [S(1, 'ox_E'), S(4, 'ox_E')])],
  linedir: [line('left', 3), special('right', 'linedir')],
  edgex: [edge('left'), ...crosses(CROSS_E)],
  edgexoi: [edge('both'), mark('both', [GREY, SECOND]), ...crosses(CROSS_E)],
  yajilin: [line('left'), mark('left', [BLACK]), mark('right', [DOT_UNDER]), ...crosses(CROSS)],
  hashi: [line('both', [3, 30]), mark('both', [S(4, 'ox_G')])],
  rassisillai: [line('left'), mark('left', [S(1, 'ox_G', 1)]), mark('right', [GREY])],
  edgesub: [line('left', 40), edge('left', 3)],
  battleship: [special('left', 'battleship'), mark('right', [S(7, 'battleship_B')])],
  star: objects('star'),
  tents: [line('both'), mark('both', [S(2, 'tents'), DOT]), ...crosses(CROSS)],
  magnets: [mark('both', [S(2, 'math_G'), S(3, 'math_G'), BLACK])],
  mines: objects('mines'),
  akari: [line('left', 12), mark('left', [S(3, 'sun_moon')]), mark('right', [DOT_UNDER]), ...crosses(CROSS)],
  arrowS: [special('left', 'arrowS')],
  doublemines: objects('doublemines'),
  numfl: [special('left', 'numfl')],
  alfl: [special('left', 'alfl')],
};

/** Penpa's own gestures, by the composite they come from, and the button each was written for. */
export const SPECIALS = { shaka: 'left', battleship: 'left', star: 'left', mines: 'left', doublemines: 'left', arrowS: 'left', numfl: 'left', alfl: 'left', linedir: 'right' };

/** Marks offered when editing a row, by name. Surface colours are added by the editor from its palette. */
export const MARKS = [
  ['Dot', DOT], ['Dot behind lines', DOT_UNDER], ['Cross on edge', CROSS], ['Cross on edge (Edge)', CROSS_E],
  ['White circle', S(1, 'circle_M')], ['Black circle', S(2, 'circle_M')], ['○', S(1, 'ox_E')], ['×', S(4, 'ox_E')],
  ['○ green', S(1, 'ox_G', 1)], ['× green', S(4, 'ox_G')], ['Star', S(2, 'star')], ['Small dot', STAR_DOT], ['Tiny circle', SMALL],
  ['Bulb', S(3, 'sun_moon')], ['Mine', S(4, 'sun_moon')], ['Tent', S(2, 'tents')], ['Plus', S(2, 'math_G')], ['Minus', S(3, 'math_G')],
  ['Water', S(7, 'battleship_B')], ['Ship', S(8, 'battleship_B')],
];

/** The rows in force for a composite: the user's own if they have edited it, else the preset. */
export const rowsOf = (ed, id) => ed.settings.composites?.[id] || PRESETS[id] || [];
/** The rows per button: a row for both is a left row and a right row, the right one cycling backwards. */
const perButton = (rows) => rows.flatMap((r) => (r.button !== 'both' ? [r]
  : [{ ...r, button: 'left' }, { ...r, button: 'right', ...(r.cycle ? { cycle: [...r.cycle].reverse() } : {}) }]));

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/**
 * What a tap does, from rows written for two buttons. For each of cell / edge / corner:
 *  - the tap steps through the left row's marks, then those of the right row it lacks, and
 *    behaves as the left row does (acting on press or release, painting, drawing strokes);
 *  - with only a right row, that row is the tap.
 * As with a button, marks wait for the release if the tap also draws strokes.
 * A special row takes every touch, as it does in Penpa (the left button's, if both have one).
 */
export function touchRows(rows) {
  const own = rows.filter((r) => r.special).sort((a, b) => (a.button === 'right') - (b.button === 'right'))[0];
  if (own) return [{ on: 'cell', button: 'left', special: own.special }];
  const out = [];
  for (const on of ['cell', 'edge', 'corner']) {
    const of = (button, what) => rows.filter((r) => r.on === on && r.button === button && r[what]);
    const strokes = of('left', 'stroke').length ? of('left', 'stroke') : of('right', 'stroke');
    out.push(...strokes);
    const [l] = of('left', 'cycle'), [r] = of('right', 'cycle');
    if (l) out.push({ ...l, cycle: [...l.cycle, ...(r ? r.cycle.filter((m) => !l.cycle.some((n) => same(m, n))) : [])] });
    else if (r) out.push(r);
  }
  return out.map((r) => ({ ...r, button: 'left' }));
}

const KINDS = { cell: 'cell', edge: 'edge', corner: 'vertex' };
const REACH = 0.3; // how close, in cells, a press must be to an edge or corner to mean it

class Gesture {
  constructor(ed, hit) {
    this.ed = ed;
    this.host = ed.host;
    this.button = hit.button === 2 ? 'right' : 'left';
    const rows = perButton(rowsOf(ed, ed.sub));
    this.rows = hit.touch ? touchRows(rows) : rows.filter((r) => r.button === this.button);
    if (hit.touch) this.button = 'left';
    this.special = this.rows.find((r) => r.special)?.special;
    this.touch = !!hit.touch;
    this.strokes = this.rows.filter((r) => r.stroke);
    this.acted = false;
  }

  kindsOf(on) { return this.ed.grid.K[KINDS[on]] || []; }
  /** Which of cell / edge / corner a point is. */
  onOf(k) { const g = this.ed.grid; return g.isCell(k) ? 'cell' : g.isEdge(k) ? 'edge' : g.isVertex(k) ? 'corner' : null; }
  /** The point a press means: the cell under it, unless it is right on an edge or corner that some row uses. */
  pick(hit, ons = [...new Set(this.rows.map((r) => r.on))], anywhere = false) {
    const g = this.ed.grid, kinds = ons.flatMap((on) => this.kindsOf(on));
    if (!kinds.length) return -1;
    // Edges and corners count only when the pointer is close to them; a stroke under way follows from anywhere.
    const shy = anywhere ? [] : ons.filter((on) => on !== 'cell').flatMap((on) => this.kindsOf(on));
    const k = g.nearest(hit.x, hit.y, kinds, REACH, shy);
    return k >= 0 && this.host.point[k]?.use === 1 ? k : -1;
  }

  down(hit) {
    if (this.special) {
      // The handler gets the button it was written for; on touch Penpa's handlers all start from a left press.
      this.right = !this.touch && SPECIALS[this.special] === 'right';
      this.host.dispatch(this.right ? 'down_right' : 'down_left', hit, this.special, this.right);
      return;
    }
    const k = (this.start = this.pick(hit)), on = k < 0 ? null : this.onOf(k);
    const mine = this.rows.filter((r) => r.on === on);
    const pressed = this.strokes.length ? null : mine.find((r) => r.cycle);
    this.host.drawing_mode = 100; // a stroke's first segment decides whether it draws or erases
    if (pressed) {
      const state = this.cycle(k, pressed);
      if (state !== undefined) this.paint = { row: pressed, state, on };
      this.acted = true;
    } else {
      this.clicks = mine.filter((r) => r.cycle);
      // The stroke of the kind pressed; failing that the only one there is (a drag that began beside an edge).
      this.stroke = mine.find((r) => r.stroke) || (this.strokes.length === 1 ? this.strokes[0] : null);
      this.last = this.stroke && this.stroke.on === on ? k : -1;
    }
  }

  move(hit) {
    if (this.special) { this.host.dispatch('move', hit, this.special, this.right); return; }
    if (this.paint) {
      const k = this.pick(hit, [this.paint.on]);
      if (k >= 0 && k !== this.start && k !== this.last) { this.last = k; this.spread(k); }
    } else if (this.stroke) {
      const row = this.stroke, k = this.pick(hit, [row.on], true);
      if (k < 0 || k === this.last) return;
      if (this.last >= 0 && this.host.point[k].adjacent.includes(this.last)) {
        const key = Math.min(k, this.last) + ',' + Math.max(k, this.last);
        this.host.re_line(row.stroke, key, this.styleFor(row, key));
        this.acted = true;
      }
      this.last = k;
    }
  }

  up(hit) {
    if (this.special) { this.host.dispatch('up', hit, this.special, this.right); return; }
    if (!this.acted && this.start >= 0 && this.pick(hit) === this.start) {
      const row = (this.clicks || [])[0];
      if (row) this.cycle(this.start, row);
    }
    this.host.drawing_mode = -1;
  }
  cancel() { if (this.special) this.host.dispatch('out', { x: -1e6, y: -1e6 }, this.special, this.right); this.host.drawing_mode = -1; }

  // ---- marks --------------------------------------------------------------

  styleFor(row, key) {
    const s = row.style;
    if (s === 'current' || s == null) return this.ed.style;
    if (!Array.isArray(s)) return s;
    // A list: step to the next style from the one there; from the last, the same again, which erases it.
    const at = s.indexOf(this.ed.puzzle.get(row.stroke, key));
    return s[Math.min(at + 1, s.length - 1)];
  }
  value(mark) { return mark[1] === 'second' ? this.ed.settings.secondColor : mark[1]; }
  holds(k, mark) {
    const have = this.ed.puzzle.get(mark[0], k), want = this.value(mark);
    if (have === undefined) return false;
    return Array.isArray(want) ? Array.isArray(have) && have[0] === want[0] && have[1] === want[1] : have === want;
  }
  /** Every mark this composite may put on that kind of point: setting one takes the others away. */
  owned(on) { return rowsOf(this.ed, this.ed.sub).filter((r) => r.on === on && r.cycle).flatMap((r) => r.cycle); }
  /** May this mark go here? Not a shape over a given shape while solving, and not a cross where the edge is drawn. */
  allowed(k, mark) {
    const { puzzle: p, grid: g } = this.ed;
    if (mark[0] === 'symbol' && p.active === 'a' && p.layers.q.marks.symbol[k]) return false;
    if (mark[0] === 'lineE' && mark[1] === 98 && !g.board) { // Penpa checks this on square boards only
      const ends = g.edgeEnds(k);
      if (ends && p.get('lineE', Math.min(...ends) + ',' + Math.max(...ends))) return false;
    }
    return true;
  }
  clear(k, marks) { const p = this.ed.puzzle; for (const m of marks) if (this.holds(k, m)) p.delete(m[0], k); }
  put(k, mark) {
    const value = this.value(mark);
    if (mark[0] === 'symbol') this.host.set_value('symbol', k, value.slice());
    else this.ed.puzzle.set(mark[0], k, value, this.ed.puzzle.layer.color[mark[0]][k]);
  }
  /** Move the point on to its next mark. Returns the mark it now has, null for none, undefined if nothing may change. */
  cycle(k, row) {
    if (k < 0 || !row.cycle.length) return undefined;
    const at = row.cycle.findIndex((m) => this.holds(k, m)), next = row.cycle[at + 1] || null;
    if (row.cycle.some((m) => !this.allowed(k, m))) return undefined;
    this.clear(k, this.owned(row.on));
    if (next) this.put(k, next);
    return next;
  }
  /** A drag from a pressed point gives the points it crosses what that press produced. */
  spread(k) {
    const { row, state, on } = this.paint, owned = this.owned(on);
    if (!state) { this.clear(k, row.cycle); return; }
    if (this.holds(k, state) || !this.allowed(k, state)) return;
    // Another row's mark stays: sweeping Yajilin's dots does not unshade cells.
    if (owned.some((m) => this.holds(k, m) && !row.cycle.some((n) => same(m, n)))) return;
    this.clear(k, row.cycle);
    this.put(k, state);
  }
}

/** The Composite tool (see tools.js for the shape of a tool). */
export const composite = {
  down(ed, hit) { ed.gesture.combi = new Gesture(ed, hit); ed.gesture.combi.down(hit); },
  move(ed, hit) { ed.gesture.combi?.move(hit); },
  up(ed, hit) { ed.gesture.combi?.up(hit); },
  cancel(ed) { ed.gesture?.combi?.cancel(); },
};
