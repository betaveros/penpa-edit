// Keeping one board the same for everyone in a live room.
//
// Edits travel as "this mark now has this value"; the server numbers them as they arrive,
// and for any one mark the latest wins. Anything that renumbers the board (a new grid, a
// loaded link, a resize or turn) travels as a whole board instead. Undo is each person's
// own: undoing sends the old values like any other edit.

import { Room } from './room.js';

const KEY = /^[0-9]+(,[0-9]+)*$/;
const id = () => Math.random().toString(36).slice(2, 10);
// Limits on what is accepted from the server, so that nonsense cannot tie the page up.
const MAX_LINK = 2e6, MAX_OPS = 5000, MAX_MARKS = 2e5;

export class Session {
  /**
   * @param where the room: {id, relay}
   * @param board the editor's side: {puzzle(), snapshot(): Promise<string>, load(link): Promise, changed()}
   * @param on    {members(n), status(s), at({who, x, y, name?, ping?} | {who, gone})}: the last is other people's pointers
   */
  constructor(where, board, on) {
    this.board = board;
    this.me = id();
    this.ready = false;         // false until the room's state has arrived once
    this.lastSeq = 0;
    this.boardId = null;        // which whole board ours is built on
    this.pending = new Map();   // our edits the server has not echoed yet: id → message
    this.pendingBoard = null;   // likewise a whole board of ours
    this.room = new Room(where, {
      state: (room) => this.state(room),
      message: (msg) => this.receive(msg),
      members: (n) => on.members(n),
      status: (s) => on.status(s),
      at: (where) => { if (where.who !== this.me) on.at?.(where); },
    }, this.me);
  }
  open() { this.room.connect(); }
  close() { this.room.point(null); this.room.close(); }
  /** Our pointer over the board, in the board's own coordinates; null when it leaves. */
  point(where) { this.room.point(where); }
  /** Draw the others' eyes to that spot. False when it was too soon after the last. */
  ping(where) { return this.room.ping(where); }

  // ---- outgoing ---------------------------------------------------------

  /** One undo step of ours, done (forward) or undone. */
  localStep(step, forward) {
    if (!this.ready) return;
    // Which cells exist is not a mark, and a very large step is more than one message may hold: send everything.
    if (step.ops.some((op) => op.custom) || step.ops.length > MAX_OPS) { this.sendBoard(); return; }
    const ops = (forward ? step.ops : step.ops.slice().reverse()).map((op) => {
      const value = forward ? op.after : op.before, color = forward ? op.afterColor : op.beforeColor;
      return op.list ? { prop: op.prop, list: true, value, color } : { prop: op.prop, key: op.key, value, color };
    });
    const msg = { t: 'op', c: this.me, id: id(), layer: step.layer, ops };
    this.pending.set(msg.id, msg);
    this.room.send(msg);
  }

  /** The whole board, replacing whatever the room had. */
  async sendBoard() {
    if (!this.ready) return; // still joining: the room's board is about to replace ours
    const msg = { t: 'board', c: this.me, id: id() };
    this.pendingBoard = this.boardId = msg.id;
    this.pending.clear(); // the board includes them
    msg.link = await this.board.snapshot();
    if (this.pendingBoard !== msg.id) return; // a newer one of ours is on its way
    this.room.send(msg);
  }

  // ---- incoming ---------------------------------------------------------

  /** The room as the server has it, on joining and after every reconnection. */
  async state(room) {
    const first = !this.ready;
    this.ready = true;
    this.lastSeq = Number(room.seq) || 0;
    const theirs = room.board && typeof room.board.link === 'string' && room.board.link.length <= MAX_LINK ? room.board : null;
    if (!theirs) { if (!this.pendingBoard) await this.sendBoard(); return; } // an empty room (new, or the server lost it): ours starts it
    if (this.pendingBoard) return; // ours is on its way and will replace this
    if (first || theirs.id !== this.boardId) { await this.board.load(theirs.link); this.boardId = String(theirs.id); }
    // Every mark changed since that board, at its latest value; ours not yet echoed stay as they are.
    const marks = Array.isArray(room.marks) ? room.marks.slice(0, MAX_MARKS) : [];
    for (const layer of ['q', 'a']) this.apply({ layer, ops: marks.filter((m) => Array.isArray(m) && m[0] === layer).map((m) => m[1]) }, true);
    this.board.changed();
  }

  async receive(msg) {
    const seq = Number(msg.seq);
    if (!this.ready || !(seq > this.lastSeq)) return;
    this.lastSeq = seq;
    if (msg.c === this.me) {
      if (msg.t === 'op') this.pending.delete(msg.id);
      else if (msg.id === this.pendingBoard) this.pendingBoard = null;
      return;
    }
    if (this.pendingBoard) return; // our board arrives after this and replaces it
    if (msg.t === 'op') this.apply(msg, true);
    else if (msg.t === 'board' && typeof msg.link === 'string' && msg.link.length <= MAX_LINK) {
      await this.board.load(msg.link);
      this.boardId = String(msg.id);
      for (const mine of this.pending.values()) this.apply(mine, false); // ours come after it
    }
    this.board.changed();
  }

  /** Apply edits, leaving alone any mark we have changed since (ours reaches the server later, so it wins). */
  apply(msg, guard) {
    if (!Array.isArray(msg.ops) || msg.ops.length > MAX_MARKS || (msg.layer !== 'q' && msg.layer !== 'a')) return;
    const ours = new Set();
    if (guard) for (const mine of this.pending.values()) if (mine.layer === msg.layer) for (const op of mine.ops) ours.add(op.list ? op.prop : op.prop + ' ' + op.key);
    const ops = msg.ops.filter((op) => op && typeof op === 'object' && typeof op.prop === 'string'
      && (op.list ? Array.isArray(op.value) && (op.color == null || Array.isArray(op.color)) && !ours.has(op.prop)
        : KEY.test(String(op.key)) && !ours.has(op.prop + ' ' + op.key)));
    this.board.puzzle().applyRemote(msg.layer, ops, false); // board.changed() follows, once for however many arrive together
  }
}
