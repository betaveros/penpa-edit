// The puzzle document: two layers of marks (problem and solution) on a grid,
// plus undo history. All edits go through `Puzzle.set` / `Puzzle.setList` so
// that history and change notification cannot be bypassed.

import { MAP_PROPS, LIST_PROPS } from '../penpa/codec.js';

export { MAP_PROPS, LIST_PROPS };

/**
 * One layer's marks. Shapes follow Penpa so that files load without conversion:
 *   surface[cell]      style number, or an array of them (multicolour)
 *   number[point]      [text, style, submode, rotation?]
 *   numberS[slot]      [text, style, rotation?]      (corner and side slots)
 *   symbol[point]      [value, name, layer]          (layer 1 under lines, 2 over)
 *   line["a,b"]        style; a<b are cell centres (or centre + edge midpoint)
 *   line[point]        98 = cross mark on that point
 *   lineE["a,b"]       style; a<b are vertices.  lineE[edge] = 98 = cross
 *   wall["a,b"]        style; edge midpoints either side of a cell
 *   cage["a,b"]        style; corner slots
 *   deletelineE["a,b"] 1 = grid line between these vertices is erased
 *   thermo, nobulbthermo, arrows, direction, squareframe: arrays of cell paths
 *   polygon: arrays of vertex paths.   killercages: arrays of cells
 */
export function emptyMarks() {
  const m = {};
  for (const k of MAP_PROPS) m[k] = {};
  for (const k of LIST_PROPS) m[k] = [];
  return m;
}

export class Layer {
  constructor(marks = emptyMarks(), color = emptyMarks()) {
    this.marks = marks;
    this.color = color; // same shape as marks; holds custom CSS colours
  }
}

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

export class Puzzle {
  constructor(grid) {
    this.grid = grid;
    this.layers = { q: new Layer(), a: new Layer() };
    this.active = 'q';
    this.meta = { title: '', author: '', source: '', rules: '' };
    this.gridStyle = ['1', '2', '1']; // [lines 1 solid 2 dotted 3 none, vertex dots 1 on 2 off, frame 1 thick 2 as lines]
    this.customColors = false;
    this.listeners = new Set();
    this.undoStack = { q: [], a: [] };
    this.redoStack = { q: [], a: [] };
    this.open = null; // the step being recorded
    // What happened on the solution layer, in order, for replays: [{t, ops, undone}].
    this.log = [];
    this.clock = () => null; // ms since solving began, if someone is keeping time
  }
  logStep(step, undone = false) { if (step.layer === 'a') this.log.push({ t: this.clock(), ops: undone ? step.ops.slice().reverse() : step.ops, undone }); }

  get layer() { return this.layers[this.active]; }
  get marks() { return this.layer.marks; }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const fn of this.listeners) fn(); }

  // ---- reading ----------------------------------------------------------

  get(prop, key) { return this.marks[prop][key]; }
  has(prop, key) { return this.marks[prop][key] !== undefined; }
  /** Value in either layer, problem first. */
  getAny(prop, key) { return this.layers.q.marks[prop][key] ?? this.layers.a.marks[prop][key]; }

  // ---- editing ----------------------------------------------------------

  /**
   * Group edits into one undo step. Nested calls join the outer step.
   * A step that changes nothing leaves no trace.
   */
  step(fn) {
    if (this.open) return fn();
    this.begin();
    try { return fn(); } finally { this.commit(); }
  }
  begin() { if (!this.open) this.open = { layer: this.active, ops: [] }; }
  commit() {
    const step = this.open;
    this.open = null;
    if (!step || !step.ops.length) return;
    this.undoStack[step.layer].push(step);
    this.redoStack[step.layer].length = 0;
    this.logStep(step);
    this.onStep?.(step, true);
    this.emit();
  }

  /** Set (or with `value === undefined` delete) one keyed mark on the active layer. */
  set(prop, key, value, color) {
    const { marks, color: colors } = this.layer;
    const before = marks[prop][key], beforeColor = colors[prop][key];
    if (same(before, value) && same(beforeColor, color)) return false;
    const op = { prop, key, before, after: value, beforeColor, afterColor: color };
    this.apply(this.layer, op, true);
    this.record(op);
    return true;
  }
  delete(prop, key) { return this.set(prop, key, undefined, undefined); }

  /** Replace a whole list prop (thermo, arrows, …) on the active layer. */
  setList(prop, list, colors) {
    const layer = this.layer;
    const op = { prop, list: true, before: layer.marks[prop], after: list, beforeColor: layer.color[prop], afterColor: colors ?? layer.color[prop] };
    if (same(op.before, op.after) && same(op.beforeColor, op.afterColor)) return false;
    this.apply(layer, op, true);
    this.record(op);
    return true;
  }

  record(op) {
    if (this.open) this.open.ops.push(op);
    else { this.begin(); this.open.ops.push(op); this.commit(); }
  }

  /** Record an edit the mark tables cannot express (e.g. which cells form the board). Call after doing it. */
  recordCustom(undo, redo) { this.record({ custom: true, undo, redo }); }
  /** Forget all undo steps, for changes that renumber points. */
  resetHistory() { this.undoStack = { q: [], a: [] }; this.redoStack = { q: [], a: [] }; this.open = null; this.log = []; }

  apply(layer, op, forward) {
    if (op.custom) { (forward ? op.redo : op.undo)(); return; }
    const value = forward ? op.after : op.before, color = forward ? op.afterColor : op.beforeColor;
    if (op.list) { layer.marks[op.prop] = value; layer.color[op.prop] = color; return; }
    if (value === undefined) delete layer.marks[op.prop][op.key]; else layer.marks[op.prop][op.key] = value;
    if (color === undefined) delete layer.color[op.prop][op.key]; else layer.color[op.prop][op.key] = color;
  }

  canUndo() { return this.undoStack[this.active].length > 0; }
  canRedo() { return this.redoStack[this.active].length > 0; }
  undo() {
    const step = this.undoStack[this.active].pop();
    if (!step) return;
    for (let i = step.ops.length - 1; i >= 0; i--) this.apply(this.layers[step.layer], step.ops[i], false);
    this.redoStack[this.active].push(step);
    this.logStep(step, true);
    this.onStep?.(step, false);
    this.emit();
  }
  redo() {
    const step = this.redoStack[this.active].pop();
    if (!step) return;
    for (const op of step.ops) this.apply(this.layers[step.layer], op, true);
    this.undoStack[this.active].push(step);
    this.logStep(step);
    this.onStep?.(step, true);
    this.emit();
  }

  /**
   * Edits made elsewhere (a shared room): [{prop, key, value, color}] or, for list props,
   * [{prop, list: true, value, color}]. They change the board but are not ours to undo.
   * With emit false the caller tells listeners itself (once for many edits).
   */
  applyRemote(layerId, ops, emit = true) {
    const layer = this.layers[layerId];
    if (!layer) return;
    for (const op of ops) {
      if (!Object.hasOwn(layer.marks, op.prop) || Array.isArray(layer.marks[op.prop]) !== !!op.list) continue; // only real mark tables, never the prototype
      this.apply(layer, { prop: op.prop, key: op.key, list: op.list, after: op.value, afterColor: op.color }, true);
    }
    if (emit) this.emit();
  }

  /** Remove everything of the given props from the active layer, as one step. */
  clear(props) {
    this.step(() => {
      for (const prop of props) {
        if (LIST_PROPS.includes(prop)) this.setList(prop, [], []);
        else for (const key of Object.keys(this.marks[prop])) this.delete(prop, key);
      }
    });
  }
}
