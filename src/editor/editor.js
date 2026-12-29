// Editor: the interactive state around a Puzzle (active tool, cursor,
// selection, tab list) and the routing of pointer and key input to tools.

import { TOOL, subsOf, defaultMode, isDigital, styled, tinted } from './modes.js';
import { NATIVE_TOOLS } from './tools.js';
import { PenpaHost } from '../legacy/host.js';
import { boardOf, offers } from './boards.js';

const LAYER_OF = { pu_q: 'q', pu_a: 'a' };

export class Editor {
  constructor(puzzle, { mode, slots, settings } = {}) {
    this.puzzle = puzzle;
    this.mode = mode || defaultMode();
    this.slots = slots || [];           // tab list: see currentSlot
    this.slotIndex = -1;
    this.settings = { secondColor: 2, drawEdges: false, showSolution: true, customColor: null, ...settings };
    this.cursor = puzzle.grid.cells[0] ?? 0;
    this.cursorS = puzzle.grid.nearest(...puzzle.grid.xy(this.cursor), puzzle.grid.kindsFor('number', '3'));
    this.selection = [];
    this.wanted = 1;                    // the shape variant last chosen (see `variant`)
    this.variantsFor = null;            // (sub) => the variants that shape has; supplied by the interface, which can tell by drawing them
    this.gesture = null;                // per-drag scratch state, owned by the active tool
    this.preview = {};                  // transient things to draw: {freeEnds, freeColor}
    this.listeners = new Set();
    this.host = new PenpaHost(this);
    if (!Object.hasOwn(LAYER_OF, this.mode.qa)) this.mode.qa = 'pu_q';
    this.mode.grid = puzzle.gridStyle; // one copy; the puzzle owns it
    puzzle.active = LAYER_OF[this.mode.qa];
    puzzle.onChange(() => this.redraw());
    this.repairMode();
  }

  /** Loaded mode records may name tools or submodes we do not have; fall back. */
  repairMode() {
    const fresh = defaultMode();
    for (const qa of ['pu_q', 'pu_a']) {
      const st = (this.mode[qa] = { ...fresh[qa], ...this.mode[qa] });
      if (!TOOL[st.edit_mode] || !offers(this.board, st.edit_mode)) st.edit_mode = 'surface';
      for (const tool of Object.values(TOOL)) {
        const subs = subsOf(tool).map(([id]) => id);
        if (!Array.isArray(st[tool.id])) st[tool.id] = fresh[qa][tool.id];
        if (subs.length && !subs.includes(st[tool.id][0])) st[tool.id][0] = fresh[qa][tool.id][0];
        // A submode this board does not have (links from square boards, or our defaults): take the first it does.
        if (subs.length && !offers(this.board, tool.id, st[tool.id][0])) {
          st[tool.id][0] = tool.id === 'combi' ? 'linex' : subs.find((id) => offers(this.board, tool.id, id)) ?? subs[0];
        }
        if (tool.styles && !tool.styles.some(([n]) => n === st[tool.id][1])) st[tool.id][1] = fresh[qa][tool.id][1];
      }
    }
  }

  // ---- state accessors ----------------------------------------------------

  get layerId() { return LAYER_OF[this.mode.qa]; }
  get state() { return this.mode[this.mode.qa]; }
  get tool() { return this.state.edit_mode; }
  get sub() { return this.state[this.tool][0]; }
  get style() { return this.state[this.tool][1]; }
  get grid() { return this.puzzle.grid; }
  /** What this kind of board offers (see boards.js). */
  get board() { return boardOf(this.puzzle.penpa?.gridtype); }
  /** How many on/off parts a shape has on this board; 0 for a shape placed whole. */
  parts(name) { return isDigital(name) ? 0 : this.board.parts[name] || 0; } // seven-segment shapes are placed whole, a digit at a time
  /** The point the pointer is on, among the kinds the active tool works with. */
  snap(hit, extra) {
    return this.grid.nearest(hit.x, hit.y, this.grid.kindsFor(this.tool, this.sub, { drawEdges: this.settings.drawEdges, ...extra }));
  }
  get impl() { return NATIVE_TOOLS[this.tool]; }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  redraw() { for (const fn of this.listeners) fn(); }

  setLayer(id) {
    this.endGesture();
    this.mode.qa = id === 'a' ? 'pu_a' : 'pu_q';
    this.puzzle.active = this.layerId;
    this.selection = [];
    this.redraw();
  }
  setTool(id, sub, style) {
    if (!TOOL[id] || !offers(this.board, id)) return;
    this.endGesture();
    this.state.edit_mode = id;
    if (sub !== undefined && subsOf(TOOL[id]).some(([s]) => s === sub) && offers(this.board, id, sub)) this.state[id][0] = sub;
    if (style !== undefined && TOOL[id].styles?.some(([n]) => n === style)) this.state[id][1] = style;
    if (!this.usesSelection()) this.selection = [];
    this.preview = {};
    this.redraw();
  }
  setSub(sub) { this.setTool(this.tool, sub); }
  setStyle(style) {
    if (this.tool === 'surface') this.settings.customColor = null; // a Surface colour and the custom colour are one choice
    this.state[this.tool][1] = style;
    this.impl?.styleChanged?.(this);
    this.redraw();
  }
  setVariant(v) { this.variant = v; this.redraw(); }
  /**
   * Which variant of the shape is placed. The one last chosen is remembered as it was, but a
   * shape with fewer variants gives its last instead, so that something is always chosen;
   * going back to a shape that has it finds the remembered one again.
   */
  get variant() {
    const have = this.tool === 'symbol' ? this.variantsFor?.(this.sub) : null;
    return !have || !have.length || have.includes(this.wanted) ? this.wanted : have[have.length - 1];
  }
  set variant(v) { this.wanted = v; }

  usesSelection() { return this.tool === 'sudoku' || this.tool === 'multicolor' || (this.tool === 'cage' && this.sub === '1'); }
  /**
   * The custom colour new marks get, or undefined for the style's own colour.
   * Using one switches the puzzle to custom-colour drawing, as Penpa's toggle does.
   */
  customColorFor() {
    const c = this.settings.customColor;
    if (!c) return undefined;
    this.puzzle.customColors = true;
    return c;
  }

  // ---- tab list -----------------------------------------------------------

  /**
   * What the Tab list keeps of the current choice: everything chosen in the toolbar that decides
   * what the tool then does, and nothing that does not, so that two entries are the same exactly
   * when they behave the same.
   *   tool, sub   the mode and its variation
   *   style       where the style is what gets drawn (see `styled`)
   *   variant     which of a shape's variants a click places (shapes placed whole)
   *   color       the custom colour, or null for none, where one would colour the marks
   *   second      Surface: the right button's colour
   *   turn        Number, on square boards: the text's direction
   * An entry may leave any of these but the tool out (the genre lists and Penpa's tab lists do); what it leaves out it does not care about.
   */
  currentSlot() {
    const tool = this.tool, sub = this.sub, s = { tool };
    if (sub) s.sub = sub;
    if (styled(tool, sub)) s.style = this.style;
    if (tool === 'symbol' && !this.parts(sub)) s.variant = this.variant;
    if (tinted(tool, sub)) s.color = this.settings.customColor || null;
    if (tool === 'surface') s.second = this.settings.secondColor;
    if (tool === 'number' && this.board.square) s.turn = this.state.number[2] || 'R';
    return s;
  }
  slotMatches(slot) {
    const now = this.currentSlot();
    return slot.tool === now.tool && Object.keys(now).every((k) => slot[k] === undefined || slot[k] === now[k]);
  }
  pinCurrent() {
    const now = this.currentSlot(), same = (s) => Object.keys(now).every((k) => s[k] === now[k]);
    const at = this.slots.findIndex(same);
    if (at >= 0) this.slots.splice(at, 1); else this.slots.push(now);
    this.redraw();
  }
  unpin(index) { this.slots.splice(index, 1); this.redraw(); }
  useSlot(index) {
    const slot = this.slots[index];
    if (!slot) return;
    this.slotIndex = index;
    this.setTool(slot.tool, slot.sub, slot.style);
    if (slot.variant !== undefined) this.variant = slot.variant;
    if (slot.color !== undefined) this.settings.customColor = slot.color;
    if (slot.second !== undefined) this.settings.secondColor = slot.second;
    if (slot.turn !== undefined && slot.tool === 'number') this.state.number[2] = slot.turn;
    this.redraw();
  }
  cycleSlot(step) {
    if (!this.slots.length) return false;
    const here = this.slots.findIndex((s) => this.slotMatches(s));
    const from = here >= 0 ? here : step > 0 ? -1 : 0;
    this.useSlot((from + step + this.slots.length) % this.slots.length);
    return true;
  }

  // ---- pointer ------------------------------------------------------------

  pointerDown(hit) {
    this.endGesture();
    this.gesture = { button: hit.button };
    this.puzzle.begin();
    this.impl?.down?.(this, hit);
    this.redraw();
  }
  pointerMove(hit) {
    if (this.gesture) this.impl?.move?.(this, hit);
    else this.impl?.hover?.(this, hit);
    this.redraw();
  }
  pointerUp(hit) {
    if (!this.gesture) return;
    this.impl?.up?.(this, hit);
    this.gesture = null;
    this.puzzle.commit();
    this.redraw();
  }
  /**
   * Double-click, as in Penpa: in Sudoku and Multicolor, select every cell that holds the same
   * number (or the same colours) as the one clicked. With Ctrl or Shift it adds to the selection,
   * or takes those cells out if the clicked one was already selected.
   */
  doubleClick(hit, wasSelected) {
    if (this.tool !== 'sudoku' && this.tool !== 'multicolor') return;
    const p = this.puzzle, c = this.snap(hit), cells = this.grid.cells;
    if (c == null || !cells.includes(c)) return;
    const number = (k) => { const v = p.getAny('number', k); return v ? JSON.stringify(v[0]) : null; };
    const colour = (k) => { const v = p.getAny('surface', k); return v ? JSON.stringify(v) : null; };
    // The current tool's kind of mark first, then the other.
    const kinds = this.tool === 'multicolor' ? [colour, number] : [number, colour];
    const same = kinds.find((of) => of(c) !== null);
    if (!same) return;
    const matches = cells.filter((k) => same(k) === same(c));
    const add = hit.ctrl || hit.shift;
    if (add && wasSelected) this.selection = this.selection.filter((k) => !matches.includes(k));
    else this.selection = [...new Set([...(add ? this.selection : []), ...matches])];
    this.redraw();
  }
  /** Pointer left the board or the tool changed mid-drag. */
  endGesture() {
    if (!this.gesture) return;
    this.impl?.cancel?.(this);
    this.gesture = null;
    this.puzzle.commit();
  }

  // ---- keyboard -----------------------------------------------------------

  /** @returns true if the key was used. */
  key(e) {
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (mod && !e.shiftKey && k.toLowerCase() === 'z') { this.puzzle.undo(); return true; }
    if (mod && (k.toLowerCase() === 'y' || (e.shiftKey && k.toLowerCase() === 'z'))) { this.puzzle.redo(); return true; }
    if (k === 'F2') { this.setLayer('q'); return true; }
    if (k === 'F3') { this.setLayer('a'); return true; }
    if (k === 'Tab' || (k === 'Enter' && !this.impl?.wantsEnter?.(this))) return this.cycleSlot(e.shiftKey ? -1 : 1);
    if (k === 'Escape') { this.selection = []; this.preview = {}; this.impl?.cancel?.(this); this.redraw(); return true; }
    if (this.impl?.key?.(this, e)) { this.redraw(); return true; }
    // Tools that take no typed input pick their style with the number keys.
    const styles = TOOL[this.tool].styles;
    if (styles && !mod && /^[0-9]$/.test(k) && !this.impl?.typed) {
      const pick = styles[k === '0' ? 9 : Number(k) - 1];
      if (pick) { this.setStyle(pick[0]); return true; }
    }
    return false;
  }

  // ---- what the renderer should overlay -----------------------------------

  overlay() {
    const o = { ...this.preview };
    if (this.usesSelection() || this.selection.length) o.selection = this.selection;
    const c = this.impl?.cursor?.(this);
    if (c != null) o.cursor = { point: c };
    return o;
  }
  visibleLayers() { return this.layerId === 'a' || this.settings.showSolution ? ['q', 'a'] : ['q']; }

  // ---- whole-layer operations ---------------------------------------------

  eraseTool() { this.puzzle.clear(TOOL[this.tool].props); }
  eraseLayer() { this.puzzle.clear(['surface', 'number', 'numberS', 'symbol', 'line', 'lineE', 'wall', 'cage', 'deletelineE', 'thermo', 'nobulbthermo', 'arrows', 'direction', 'squareframe', 'polygon', 'killercages']); }
}
