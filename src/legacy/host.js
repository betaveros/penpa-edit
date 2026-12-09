// Adapter that lets the ported composite-mode handlers (composite.js) run on
// the new model. It presents the slice of Penpa's `pu` object those handlers
// touch: `this.point[k]`, `this[this.mode.qa].symbol[k] = …`, `this.re_line(…)`
// and a handful of gesture fields. Writes are routed through Puzzle.set so
// they are undoable like any other edit.

import { CompositeMethods } from './composite.js';
import { SolutionMixin } from './solution.js';
import { ConflictMixin } from './regions.js';
import { Conflicts } from './conflicts.js';
import { CELL, VERTEX, HEDGE, VEDGE, CORNER } from '../grid/square.js';

export class PenpaHost extends ConflictMixin(SolutionMixin(CompositeMethods)) {
  constructor(editor) {
    super();
    this.editor = editor;
    this.settings = { get starbattle_dots() { return editor.settings.starDots ?? 1; }, get ignore_line_style() { return !!editor.settings.anyLineColor; }, show_conflicts: false, get secondcolor() { return editor.settings.secondColor; } };
    this.ignored_line_types = { 2: 1, 5: 1, 80: 1, 12: 1, 13: 1 };
    this.surface_2_edge_types = ['pentominous', 'araf', 'spiralgalaxies', 'fillomino', 'compass'];
    this.multisolution = false;
    this.conflicts = new Conflicts(this);
    this.conflict_cells = []; this.conflict_cell_values = []; this.previous_sol = [];
    this.undoredo_counter = 0;
    this.last = -1; this.first = -1; this.lastx = -1; this.lasty = -1;
    this.drawing = false; this.drawing_mode = -1; this.drawing_move = -1;
    this.loop_counter = false; this.linedrawing = false;
    this.mouse_mode = ''; this.mouse_click = 0; this.mouse_click_last = 0; this.ondown_key = 'mousedown';
    this.pointCache = new Map();
    this.squarePoints = new Proxy([], { get: (_, k) => (k === 'length' ? 12 * this.grid.N : typeof k === 'string' && /^\d+$/.test(k) ? this.pointAt(Number(k)) : undefined) });
    for (const id of ['q', 'a']) this['pu_' + id] = this.layerView(id);
  }

  get puzzle() { return this.editor.puzzle; }
  /** Penpa's point table: the real one on non-square boards, a computed view of the square grid otherwise. */
  get point() { return this.grid.points || this.squarePoints; }
  get types() { return this.grid.board ? this.grid.board.types : [[0], [1], [2, 3], [4], [5]]; }
  get corner_table() { return this.grid.board ? this.grid.board.corner_table : undefined; }
  get gridtype() { return this.puzzle.penpa?.gridtype || 'square'; }
  get centerlist() { return this.grid.cells; }
  get tags() { return this.puzzle.penpa?.tags || []; }
  get user_tags() { return this.tags; }
  get nx() { return this.grid.nx; }
  get ny() { return this.grid.ny; }
  get space() { return this.grid.space; }
  get grid() { return this.puzzle.grid; }
  get mode() { return this.editor.mode; }
  get nx0() { return this.grid.W ?? this.grid.board.nx0; }
  get ny0() { return this.grid.H ?? this.grid.board.ny0; }
  get size() { return this.grid.size; }
  get theta() { return this.grid.theta; }
  get reflect() { return this.grid.reflect; }
  get type() { return this.grid.kindsFor('combi', this.editor.sub, { drawEdges: this.editor.settings.drawEdges }); }
  grid_is_square() { return !this.grid.board; }

  /** Penpa-shaped view of one layer: plain reads, undoable writes. */
  layerView(id) {
    const puzzle = () => this.puzzle;
    const view = {};
    for (const prop of ['surface', 'number', 'numberS', 'symbol', 'line', 'lineE', 'wall', 'cage', 'deletelineE']) {
      Object.defineProperty(view, prop, {
        get: () => new Proxy(puzzle().layers[id].marks[prop], {
          set: (target, key, value) => {
            if (puzzle().active === id) puzzle().set(prop, key, value, puzzle().layers[id].color[prop][key]);
            else target[key] = value;
            return true;
          },
          deleteProperty: (target, key) => {
            if (puzzle().active === id) puzzle().delete(prop, key); else delete target[key];
            return true;
          },
        }),
      });
    }
    return view;
  }

  /** A Penpa Point record for index k (see Penpa's docs/points.md). */
  pointAt(k) {
    const g = this.grid;
    if (this.pointCache.grid !== g) { this.pointCache.clear(); this.pointCache.grid = g; }
    let p = this.pointCache.get(k);
    if (p) return p;
    if (k < 0 || k >= 12 * g.N) return undefined;
    const { N, W } = g, kind = g.kind(k), c = g.cellOf(k), [x, y] = g.xy(k);
    p = { x, y, type: kind, type2: 0, use: g.inRange(c) ? 1 : -1, index: [g.col(c), g.row(c), c],
      adjacent: [], adjacent_dia: [], surround: [], neighbor: [], edge_to_vertex: [] };
    if (kind === CELL) {
      p.adjacent = g.adjacent(k); p.adjacent_dia = g.diagonal(k); p.surround = g.vertices(k); p.neighbor = g.edges(k);
    } else if (kind === VERTEX) {
      p.adjacent = [k - W, k - 1, k + 1, k + W]; p.adjacent_dia = [k - W - 1, k - W + 1, k + W - 1, k + W + 1];
      p.edge_to_vertex = [k + N, k + N + 1, k + 2 * N, k + 2 * N + W]; p.neighbor = [c, c + 1, c + W, c + W + 1];
    } else if (kind === HEDGE) {
      p.adjacent = [k + W, k - W]; p.neighbor = [c, c + W]; p.edge_to_vertex = [k - N - 1, k - N];
    } else if (kind === VEDGE) {
      p.adjacent = [k + 1, k - 1]; p.neighbor = [c, c + 1]; p.edge_to_vertex = [k - 2 * N - W, k - 2 * N];
    } else if (kind === CORNER) {
      const q = g.slot(k);
      p.neighbor = [c]; p.surround = [g.vertices(c)[[0, 1, 3, 2][q]]];
      p.adjacent = [[k - 4 * W + 2, k - 3, k + 1, k + 2], [k - 4 * W + 2, k - 1, k + 3, k + 2],
        [k - 2, k - 3, k + 1, k + 4 * W - 2], [k - 2, k - 1, k + 3, k + 4 * W - 2]][q];
    }
    this.pointCache.set(k, p);
    return p;
  }

  // ---- the Penpa methods the handlers call --------------------------------

  record() {}
  record_replay() {}
  redraw() { this.editor.redraw(); }

  set_value(prop, key, value, color) {
    const old = this.puzzle.layer.color[prop][key];
    this.puzzle.set(prop, key, value, color === null ? undefined : color === undefined ? old : color);
  }
  remove_value(prop, key, removeColor = false) {
    const p = this.puzzle;
    if (p.has(prop, key)) p.set(prop, key, undefined, removeColor ? undefined : p.layer.color[prop][key]);
  }
  set_surface(key, value, color) { this.puzzle.set('surface', key, value, color ?? undefined); }
  remove_surface(key) { this.puzzle.delete('surface', key); }

  /**
   * Toggle one line segment. `drawing_mode` carries the stroke's intent from
   * its first segment to the rest: 100 undecided, 0 erasing, else drawing that style.
   */
  re_line(prop, key, style) {
    const p = this.puzzle, same = p.get(prop, key) === style;
    if (same) {
      if (this.drawing_mode === 100 || this.drawing_mode === 0) { p.delete(prop, key); this.drawing_mode = 0; }
    } else if (this.drawing_mode === 100 || this.drawing_mode === style) {
      p.set(prop, key, style, this.editor.customColorFor(prop, style));
      this.drawing_mode = style;
    }
  }

  coord_p_edgex(x, y, reach) { return this.grid.nearest(x, y, this.type, reach); }
  coord_p_edgex_star(x, y, reach) { const K = this.grid.K; return this.grid.nearest(x, y, this.type, reach, [...K.vertex, ...K.edge]); }

  // ---- answer checking (see solution.js) -----------------------------------

  setting(id) { return !!(this.puzzle.penpa?.answerSettings || {})[id]; }
  orSettingIds() { const o = this.puzzle.penpa?.orSettings || {}; return Object.keys(o).filter((k) => o[k]).map((k) => k.slice(7)); }
  /** True when no particular marks were chosen for checking, i.e. everything is compared. */
  checkall_status() {
    const and = Object.values(this.puzzle.penpa?.answerSettings || {}).some(Boolean);
    this.multisolution = !and && this.orSettingIds().length > 0;
    return !and && !this.multisolution;
  }
  version_gt(a, b, c) {
    const v = this.puzzle.penpa?.version || [9, 9, 9];
    return v[0] > a || (v[0] === a && (v[1] > b || (v[1] === b && v[2] > c)));
  }
  /** The answer in Penpa's canonical form: an array, or one array per accepted alternative. */
  answer() {
    this.row_start = undefined; // cached board extent
    this.make_frameline();
    return this.make_solution();
  }
  /** null if the puzzle carries no answer; otherwise whether the solution layer matches it. */
  solved() {
    const want = this.puzzle.penpa?.solution;
    if (!want) return null;
    const mine = this.answer();
    if (!Array.isArray(want)) return JSON.stringify(mine) === want;
    return want.some((w) => w && mine.some((m) => JSON.stringify(m) === JSON.stringify(w)));
  }

  /** Cells that break the genre's uniqueness rules (genre comes from the puzzle's tags); [] if none apply. */
  conflictCells() {
    if (!this.tags.length) return [];
    this.make_frameline();
    this.check_conflict('');
    return this.conflict_cells || [];
  }

  /**
   * Feed one pointer event to a composite's handler: the active one, or `as`, with `right` saying
   * which button the handler should believe is held (its own, whichever button the row is on).
   */
  dispatch(phase, hit, as, right = hit.buttons === 2) {
    const state = this.editor.state.combi, keep = state[0];
    if (as) state[0] = as;
    try { this.feed(phase, hit, right); } finally { state[0] = keep; }
  }
  feed(phase, hit, right) {
    const sub = this.editor.sub, down = phase === 'down_left' || phase === 'down_right';
    if (down) {
      this.mouse_click = phase === 'down_right' ? 2 : 0;
      this.mouse_click_last = phase === 'down_right' ? 2 : 1;
      this.ondown_key = hit.touch ? 'touchstart' : 'mousedown';
      this.undoredo_counter++;
    } else if (phase === 'move') this.mouse_click = right ? 2 : 0;
    else this.mouse_click = 0;
    // Penpa snaps to cells only in these situations so that objects are easy to place.
    const objects = ['star', 'yajilin', 'mines', 'doublemines', 'akari'].includes(sub), loop = sub === 'yajilin' || sub === 'akari';
    const cellsOnly = !hit.touch && objects && (phase === 'down_left' || (phase === 'move' && (right || loop)) || (phase === 'up' && loop));
    const num = this.grid.nearest(hit.x, hit.y, cellsOnly ? this.grid.K.cell : this.type);
    if (phase !== 'out' && (num < 0 || (down && this.point[num].use !== 1))) return;
    this.mouse_mode = phase;
    // A few handlers assume a cell holds what they last put there and fail on anything else (in Penpa too).
    try { this.mouse_combi(hit.x, hit.y, Math.max(num, 0)); } catch (e) { console.warn(e); }
  }
}
