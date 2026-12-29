// Replays: a solve recorded as the sequence of marks it set, in the form Penpa
// puts in a link (r=…), so either program can play back a solve made in the other.
//
// An entry is [prop, key, value or null, 'pu_a' | 'pu_q', group, ms since the start];
// entries sharing a non-zero group were made by one gesture. Links hold them newest first.

const LISTS = ['thermo', 'nobulbthermo', 'arrows', 'direction', 'squareframe', 'polygon', 'killercages'];

/** Entries (as stored, newest first) → steps, oldest first: [{t, ops: [[prop, key, value, layer]]}]. */
export function stepsOf(entries) {
  const steps = [];
  let group = null;
  for (let i = entries.length - 1; i >= 0; i--) {
    const [prop, key, value, layer, g, t] = entries[i];
    if (!g || g !== group) steps.push({ t: typeof t === 'number' ? t : null, ops: [] });
    group = g || null;
    steps[steps.length - 1].ops.push([prop, key, value, layer === 'pu_q' ? 'q' : 'a']);
  }
  return steps;
}

/** The puzzle's own record of the solution layer (Puzzle.log) → entries as stored in a link. */
export function entriesOf(log) {
  const out = [];
  log.forEach((step, i) => {
    for (const op of step.ops) {
      if (op.custom) continue;
      if (op.list) { // Penpa can only replay a path being added
        if (op.after.length === op.before.length + 1) out.push([op.prop, -1, op.after[op.after.length - 1], 'pu_a', i + 1, step.t]);
        continue;
      }
      const value = step.undone ? op.before : op.after;
      out.push([op.prop, op.key, value === undefined ? null : value, 'pu_a', i + 1, step.t]);
    }
  });
  return out.reverse();
}

/**
 * Plays steps onto a puzzle's solution layer. Each step is one undo step, so stepping back is undo.
 * Entries come from a link, so a name in one counts only if it is a real mark table: `__proto__` is not.
 */
export class Replay {
  constructor(puzzle, entries, info = {}) {
    this.puzzle = puzzle;
    this.steps = stepsOf(entries);
    this.at = 0;
    this.solver = info.solver || '';
    this.time = info.time || '';
  }
  get length() { return this.steps.length; }
  /** Are the steps timed, so that playback can keep the solver's pace? */
  get timed() { return this.steps.some((s) => s.t !== null); }
  /** Milliseconds the solver took between step `at - 1` and step `at`; null if unknown. */
  gap() {
    const a = this.steps[this.at - 1], b = this.steps[this.at];
    return a && b && a.t !== null && b.t !== null ? Math.max(0, b.t - a.t) : null;
  }
  forward() {
    const step = this.steps[this.at], p = this.puzzle;
    if (!step) return false;
    const was = p.active;
    p.active = 'a';
    p.begin();
    for (const [prop, key, value, layer] of step.ops) {
      if (layer !== 'a') continue; // erased grid lines belong to the problem and are already there
      if (LISTS.includes(prop)) { if (key === -1 && value) p.setList(prop, [...p.marks[prop], value]); }
      else if (prop === 'move') { for (const kind of Object.keys(key)) if (Object.hasOwn(p.marks, kind) && !LISTS.includes(kind) && key[kind] !== value) { p.set(kind, value, p.get(kind, key[kind])); p.delete(kind, key[kind]); } }
      else if (Object.hasOwn(p.marks, prop)) p.set(prop, key, value === null ? undefined : value);
    }
    if (!p.open.ops.length) p.recordCustom(() => {}, () => {}); // keep one undo step per replay step
    p.commit();
    p.active = was;
    this.at++;
    return true;
  }
  back() {
    if (!this.at) return false;
    const p = this.puzzle, was = p.active;
    p.active = 'a'; p.undo(); p.active = was;
    this.at--;
    return true;
  }
  reset() { while (this.back()); }
}
