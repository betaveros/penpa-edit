// puzz.link import. Penpa's own decoder (legacy/puzzlink.js) does the work; this file
// gives it a board to write on that looks like Penpa's but is one of ours, so what comes
// out is an ordinary Puzzle.

import { SquareGrid } from '../grid/square.js';
import { Puzzle } from '../model/puzzle.js';
import { resize } from '../model/transform.js';
import { defaultMode, slotsFromPenpaTabs } from '../editor/modes.js';
import { decode_puzzlink } from '../legacy/puzzlink.js';

/** Addresses Penpa takes for puzz.link puzzles. */
export const looksLikePuzzlink = (s) => /\/puzz\.link\/p\?|pzprxs\.vercel\.app\/p\?|\/pzv\.jp\/p(\.html)?\?/.test(s);

const MESSAGES = {
  puzzlink_row_column: (v) => `puzz.link boards larger than ${v} rows or columns are not supported.`,
  sudoku_size_unsupported: (v) => `Sudoku of size ${v} is not supported.`,
  puzzlink_not_supported: (v) => `The puzz.link genre “${v}” is not supported.`,
};

export function fromPuzzlink(url) {
  url = url.trim();
  const fields = {}; // the form fields Penpa's decoder sets: blank rows and columns round the board
  const field = (id) => (fields[id] ??= { value: 0, style: {}, classList: { add() {} } });
  const settings = { displaysize: 38, tab_settings: [] };

  /** The part of Penpa's square board the decoder uses. */
  class Board {
    constructor(nx, ny, size, gridtype = 'square') {
      const space = [1, 2, 3, 4].map((n) => parseInt(field('nb_space' + n).value, 10) || 0);
      this.puzzle = new Puzzle(new SquareGrid({ nx, ny, size, space }));
      this.gridtype = gridtype;
      this.mode = defaultMode();
      this.user_tags = [];
      this.gridmax = { square: 100 };
    }
    get nx0() { return this.puzzle.grid.W; }
    get ny0() { return this.puzzle.grid.H; }
    get nx() { return this.puzzle.grid.nx; }
    get ny() { return this.puzzle.grid.ny; }
    get space() { return this.puzzle.grid.space; }
    get pu_q() { return this.puzzle.layers.q.marks; }
    get pu_a() { return this.puzzle.layers.a.marks; }

    mode_qa(layer) { this.mode.qa = layer; }
    mode_set(name) { this.mode[this.mode.qa].edit_mode = name; }
    mode_grid(id) { const at = { nb_grid: 0, nb_lat: 1, nb_out: 2 }[id.slice(0, -1)]; if (at !== undefined) this.mode.grid[at] = id.slice(-1); }
    subcombimode(name) { this.mode[this.mode.qa].combi[0] = name; }
    subsymbolmode(name) { this.mode[this.mode.qa].symbol[0] = name; }
    /** Penpa sets the sub-mode of whichever mode is current; the id ends in the sub-mode's number. */
    submode_check(id) { const m = this.mode[this.mode.qa]; m[m.edit_mode][0] = /\d+$/.exec(id)[0]; }
    reset_frame() {}
    redraw() {}

    /** One more row or column that is not part of the board (room for outside clues). */
    grow(side, at) {
      resize(this.puzzle, side, 1);
      const old = this.puzzle.grid, space = [...old.space];
      space[at] += 1;
      this.puzzle.grid = new SquareGrid({ nx: old.nx, ny: old.ny, size: old.size, space });
    }
    resize_top() { this.grow('top', 0); }
    resize_bottom() { this.grow('bottom', 1); }
    resize_left() { this.grow('left', 2); }
    resize_right() { this.grow('right', 3); }

    // The two below are Penpa's (class_square.js), unchanged but for names.
    draw_sudokugrid(rows, cols, start, end, linestyle) {
      const W = this.nx0, lineE = this.pu_q.lineE;
      for (const col of cols) for (let i = start; i <= end; i++) lineE[(W * i + col + W * W) + ',' + (W * (i + 1) + col + W * W)] = linestyle;
      for (const row of rows) for (let i = start; i <= end; i++) lineE[(W * row + i + W * W) + ',' + (W * row + i + 1 + W * W)] = linestyle;
    }
    draw_kakurogrid() {
      const W = this.nx0, symbol = this[this.mode.qa].symbol;
      symbol[2 + 2 * W] = [2, 'kakuro', 2];
      for (let i = 1; i < this.nx; i++) symbol[i + 2 + 2 * W] = [1, 'kakuro', 2];
      for (let j = 1; j < this.ny; j++) symbol[2 + (j + 2) * W] = [1, 'kakuro', 2];
    }
  }

  const fail = (message) => { throw new Error(message); };
  const env = {
    pu: { gridmax: { square: 100 } },
    Puzzle_square: Board,
    Puzzle_sudoku: class extends Board { constructor(nx, ny, size) { super(nx, ny, size, 'sudoku'); } },
    Puzzle_kakuro: class extends Board { constructor(nx, ny, size) { super(nx, ny, size, 'kakuro'); } },
    UserSettings: settings,
    PenpaText: { get: (key, v) => (MESSAGES[key] ? MESSAGES[key](v) : key) },
    errorMsg: fail,
    document: { getElementById: field, querySelector: () => null },
    panel_pu: { draw_panel() {} },
    advancecontrol_off() {},
    set_genre_tags() {},
  };

  let board;
  try { board = decode_puzzlink(url, env); } catch (err) {
    if (Object.values(MESSAGES).some((m) => err.message.startsWith(m('').slice(0, 12)))) throw err;
    throw new Error('This puzz.link address could not be read.', { cause: err });
  }
  if (!board || !board.puzzle) fail('This puzz.link address could not be read.');
  const puzzle = board.puzzle;
  puzzle.gridStyle = board.mode.grid.map(String);
  puzzle.meta.source = url;
  puzzle.penpa = { gridtype: board.gridtype, sudoku: [0, 0, 0, 0], version: [3, 2, 4], tags: board.user_tags.slice() };
  puzzle.resetHistory();
  return { puzzle, mode: board.mode, slots: slotsFromPenpaTabs(settings.tab_settings) };
}
