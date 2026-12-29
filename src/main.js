// Application shell: owns the current Editor and connects it to the page.

import { decode, encode, encodeSolve, encodeReplay, looksLikePenpa } from './penpa/codec.js';
import { toPuzzle, toFile } from './penpa/convert.js';
import { Editor } from './editor/editor.js';
import { defaultMode, slotsFromPenpaTabs, penpaTabsFromSlots, TOOL } from './editor/modes.js';
import { Renderer } from './render/renderer.js';
import { SvgCanvas } from './render/svg.js';
import { Toolbar, variantsOf, KEYED, el } from './ui/toolbar.js';
import { loadComposites } from './ui/composite.js';
import { t, localize, setLanguage, language, LANGUAGES } from './ui/i18n.js';
import { rotate, mirror, resize } from './model/transform.js';
import { createBoard, restyle } from './model/presets.js';
import { buildHelp } from './ui/help.js';
import { tabStrip, fit } from './ui/tabs.js';
import { Pointers } from './ui/pointers.js';
import { KEYSETS, PLAIN } from './ui/keysets.js';
import { DEFAULTS, loadPrefs, savePrefs, bindPrefs } from './ui/prefs.js';
import { BOARDS } from './editor/boards.js';
import { Backdrop } from './ui/backdrop.js';
import { Replay, entriesOf } from './model/replay.js';
import { copyCells, cutCells, pasteCells, MIME } from './editor/clipboard.js';
import { Session } from './collab/session.js';
import { newRoom, roomLink, parseRoomLink, findRelay } from './collab/room.js';
import { fromPuzzlink, looksLikePuzzlink } from './penpa/puzzlink.js';

const PENPA_BASE = 'https://swaroopg92.github.io/penpa-edit/';
const STORE_KEY = 'penpa-beta:last';
const $ = (id) => document.getElementById(id);

// Penpa's answer-check settings, by the kind of mark they cover.
const KIND_NAME = { sol_surface: 'Shading', sol_loopline: 'Lines', sol_loopedge: 'Edges', sol_wall: 'Walls', sol_number: 'Numbers', sol_circle: 'Circles',
  sol_tri: 'Triangles', sol_arrow: 'Arrows', sol_battleship: 'Battleships', sol_star: 'Stars', sol_tent: 'Tents', sol_math: 'Plus and minus', sol_akari: 'Bulbs', sol_mine: 'Mines' };
const SYMBOL_KIND = { A: 'sol_circle', B: 'sol_tri', C: 'sol_arrow', D: 'sol_battleship', E: 'sol_star', F: 'sol_tent', G: 'sol_math', H: 'sol_akari', I: 'sol_mine' };
// Finer choices for a kind: [Penpa setting, label, the kind it applies to].
const CHECK_OPTIONS = [
  ['sol_surface_exact', 'Exact shading colours', 'sol_surface'], ['sol_loopline_exact', 'Exact line styles', 'sol_loopline'],
  ['sol_ignoreloopline', 'Ignore given lines', 'sol_loopline'], ['sol_loopedge_exact', 'Exact edge styles', 'sol_loopedge'],
  ['sol_ignoreborder', 'Ignore given and border edges', 'sol_loopedge'],
];
// The order Penpa lists alternative answers in.
const OR_ORDER = ['surface_exact', 'surface', 'number', 'loopline_exact', 'loopline', 'loopedge_exact', 'loopedge', 'wall', 'circle', 'tri', 'arrow', 'math',
  'battleship', 'tent', 'star', 'akari', 'mine'];
/** Which kinds of marks a compare-everything answer contains. */
function kindsIn(answer) {
  const kinds = ['sol_surface', 'sol_loopline', 'sol_loopedge', 'sol_wall', 'sol_number'].filter((k, i) => answer[i] && answer[i].length);
  for (const entry of answer[5] || []) { const k = SYMBOL_KIND[String(entry).slice(-1) === '+' ? 'D' : String(entry).slice(-1)]; if (k && !kinds.includes(k)) kinds.push(k); }
  return kinds;
}

// The room button's picture: a signal, with a tick in place of its dot in a room and a stroke through it when the room is not connected.
const ROOM_SVG = (body) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ROOM_OUTER = '<path d="M3.2 3.2a6.8 6.8 0 0 0 0 9.6M12.8 3.2a6.8 6.8 0 0 1 0 9.6"/>';
const ROOM_INNER = '<path d="M5.3 5.3a3.8 3.8 0 0 0 0 5.4M10.7 5.3a3.8 3.8 0 0 1 0 5.4"/>';
const ROOM_DOT = '<circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none"/>';
const ROOM_ICON = {
  '': ROOM_SVG(ROOM_DOT + ROOM_INNER + ROOM_OUTER),
  open: ROOM_SVG('<path d="M5.9 8.1l1.5 1.6 2.7-3.3" stroke-width="1.6"/>' + `<g opacity=".5">${ROOM_INNER}${ROOM_OUTER}</g>`), // the arcs stand back so that the tick reads
  off: ROOM_SVG(ROOM_DOT + ROOM_INNER + ROOM_OUTER + '<path d="M2.5 13.5 13.5 2.5" stroke-width="1.5"/>'),
};

class App {
  constructor() {
    this.canvas = $('board');
    this.renderer = new Renderer(this.canvas);
    this.toolbar = new Toolbar($('controls'), this);
    this.keypadSet = '1';
    this.pointers = new Pointers($('pointers'), () => [this.editor.grid.canvasx, this.editor.grid.canvasy]);
    this.prefs = loadPrefs();
    this.shareKind = 'edit';
    this.backdrop = new Backdrop(() => this.schedule?.());
    this.skip = new Set(); // kinds of marks left out of the answer check
    this.checkOptions = new Set(); // finer answer-check choices that are on: CHECK_OPTIONS ids and 'any'
    this.kinds = [];
    this.timer = { ms: 0, since: null };
    setInterval(() => this.tick(), 500);
    this.frame = 0;
    this.bindPointer();
    this.bindKeys();
    this.bindButtons();
  }

  // ---- documents ----------------------------------------------------------

  open(puzzle, { mode, slots, settings, version } = {}) {
    this.version = version;
    this.editor = new Editor(puzzle, { mode, slots, settings });
    this.editor.settings.composites = (this.composites ??= loadComposites()); // the user's edited composite modes, kept across boards
    this.conflictsOffHere = false;
    this.editor.variantsFor = (sub) => variantsOf(sub, this.editor.parts(sub));
    Object.assign(this.editor.settings, this.prefs);
    $('timer').parentElement.hidden = !this.prefs.timer;
    // In a solving link the Problem layer is the puzzle as given: switching to it asks once, as Penpa's F2 does.
    const ed = this.editor, setLayer = ed.setLayer.bind(ed);
    let mayEditProblem = false;
    ed.setLayer = (id) => {
      if (id !== 'q' || ed.layerId === 'q' || !this.solving || mayEditProblem) return setLayer(id);
      this.ask('Problem', t(this.live ? 'This room is for the solution. Edit the problem itself?' : 'This link is for solving. Edit the problem itself?'), 'Edit', () => { mayEditProblem = true; setLayer('q'); });
    };
    this.solving = false;
    puzzle.clock = () => Math.round(this.elapsed() / 100) * 100;
    puzzle.onStep = (step, forward) => this.live?.localStep(step, forward);
    if (this.live && !this.fromRoom) this.live.sendBoard(); // a new or loaded board replaces the room's
    this.setReplay(null);
    this.editor.onChange(() => this.schedule());
    puzzle.onChange(() => { this.save(); this.check(); });
    this.signature = null;
    this.solved = null;
    this.check();
    this.schedule();
  }
  newGrid(nx, ny, size, options = {}) {
    this.setContest(false);
    this.open(createBoard({ type: 'square', nx, ny, size, ...options }), { mode: defaultMode() });
  }
  async load(link) {
    if (looksLikePuzzlink(link)) {
      // A puzz.link puzzle arrives as a problem to solve, with the tools Penpa picks for its genre.
      const { puzzle, mode, slots } = fromPuzzlink(link);
      this.timer = { ms: 0, since: null };
      this.setContest(false);
      this.open(puzzle, { mode, slots });
      return;
    }
    const file = await decode(link.trim());
    const puzzle = toPuzzle(file);
    const mode = file.mode && file.mode.pu_q ? file.mode : defaultMode();
    if (file.solveLink) mode.qa = 'pu_a'; // a solving link opens ready to solve
    this.timer = { ms: 0, since: file.solveLink ? Date.now() : null };
    this.open(puzzle, { mode, slots: slotsFromPenpaTabs(file.tabs), settings: { drawEdges: file.drawEdges }, version: file.version });
    this.backdrop.adopt(puzzle.backdrop); // a link brings its own picture settings; New Grid keeps the current picture
    this.setContest(!!file.contest && !!file.solveLink);
    this.solving = !!file.solveLink;
    if (file.replay) { this.timer = { ms: 0, since: null }; this.setReplay(new Replay(puzzle, file.replay.entries, file.replay)); }
  }
  /** @param kind 'edit' (both layers), 'solve' (problem only) or 'check' (problem plus answer check) */
  async link(base, kind = 'edit') {
    const ed = this.editor, pen = ed.puzzle.penpa || {};
    ed.puzzle.backdrop = this.backdrop.stored();
    const file = toFile(ed.puzzle, { mode: { ...ed.mode, grid: ed.puzzle.gridStyle }, tabs: penpaTabsFromSlots(ed.slots), drawEdges: ed.settings.drawEdges });
    if (kind === 'edit') return base + '#' + (await encode(file));
    if (kind === 'contest') return base + '#' + (await encodeSolve(file, null, { contest: true }));
    if (kind === 'replay') {
      const entries = entriesOf(ed.puzzle.log);
      if (!entries.length) { this.shareNote = t('Nothing has been done on the Solution layer yet, so there is nothing to replay.'); return base + '#' + (await encodeSolve(file, null)); }
      const tenths = Math.floor(this.elapsed() / 100), two = (n) => String(n).padStart(2, '0');
      // Penpa's form: days:hours:minutes:seconds:tenths
      const time = [two(Math.floor(tenths / 864000)), two(Math.floor(tenths / 36000) % 24), two(Math.floor(tenths / 600) % 60), two(Math.floor(tenths / 10) % 60), tenths % 10].join(':');
      return base + '#' + (await encodeReplay(file, { entries, solver: this.solverName || '', time }));
    }
    let answer = null;
    if (kind === 'check') {
      // A puzzle that arrived with an answer keeps it; otherwise the solution layer is the answer.
      const stored = pen.solution;
      const any = (o) => Object.values(o || {}).some(Boolean), preset = any(pen.answerSettings) || any(pen.orSettings);
      this.kinds = [];
      if (stored) answer = Array.isArray(stored) ? stored : JSON.parse(stored);
      else if (preset) answer = ed.host.answer(); // settings chosen in Penpa travel with the puzzle
      else {
        // Offer the kinds of marks the Solution layer actually has; unticking one leaves it out of the check.
        const withSettings = (settings, or = {}) => { ed.puzzle.penpa = { ...pen, answerSettings: settings, orSettings: or }; try { return ed.host.answer(); } finally { ed.puzzle.penpa = pen.gridtype ? pen : undefined; } };
        this.kinds = kindsIn(withSettings({}));
        const wanted = this.kinds.filter((k) => !this.skip.has(k)), opt = this.checkOptions;
        const extras = CHECK_OPTIONS.filter(([id, , kind]) => opt.has(id) && wanted.includes(kind));
        file.answerSettings = {}; file.orSettings = {};
        if (opt.has('any') && wanted.length > 1) {
          // Any one kind matching is enough: Penpa stores one accepted answer per kind.
          const ids = wanted.map((k) => k.slice(4) + (extras.some(([id, , kind]) => kind === k && id.endsWith('_exact')) ? '_exact' : ''));
          for (const id of OR_ORDER) if (ids.includes(id)) file.orSettings['sol_or_' + id] = true;
        } else if (wanted.length < this.kinds.length || extras.length) {
          for (const k of wanted) file.answerSettings[k] = true;
          for (const [id] of extras) file.answerSettings[id] = true;
        } // else nothing chosen: Penpa compares everything
        answer = withSettings(file.answerSettings, file.orSettings);
      }
      file.multisolution = stored ? pen.multisolution : ed.host.multisolution;
      // With nothing to compare, every solver would count as done before starting.
      if (!answer.flat(3).length) { answer = null; this.shareNote = t('The Solution layer is empty, so this link has no answer check.'); }
    }
    return base + '#' + (await encodeSolve(file, answer));
  }
  /** Hand the settings to the parts that use them. */
  applyPrefs() {
    Object.assign(this.editor.settings, this.prefs);
    $('pointers').classList.toggle('nameless', !this.prefs.pointerNames);
    $('timer').parentElement.hidden = !this.prefs.timer;
    $('conflicts-here').checked = this.conflictsOffHere;
    $('conflicts-here').disabled = !this.prefs.conflicts;
    this.signature = null;
    this.check();
    this.schedule();
  }
  /** Compare the solution layer with the puzzle's answer, if it has one. */
  check() {
    let state = null;
    try { state = this.editor.host.solved(); } catch (err) { console.warn(err); }
    if (state !== this.solved) { this.solved = state; this.schedule(); }
    this.conflicts = [];
    if (this.prefs.conflicts && !this.conflictsOffHere) try { this.conflicts = this.editor.host.conflictCells(); } catch (err) { console.warn(err); }
  }
  /** Remember the board in this browser so a reload does not lose it. */
  save() {
    if (this.replay || this.contest) return; // a replay is not the user's work; a contest solve is not kept (reloading must not give undo back)
    clearTimeout(this.saving);
    this.saving = setTimeout(async () => {
      const link = await this.link('');
      try { localStorage.setItem(STORE_KEY, link); } catch { /* storage is optional */ }
      // With the setting on, the address holds the board too, so a bookmark or the browser's history can bring it back.
      if (this.prefs.addressSave) try { history.replaceState(null, '', link); } catch { /* not allowed where the page is embedded */ }
    }, 400);
  }

  // ---- drawing ------------------------------------------------------------

  schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => { this.frame = 0; this.draw(); });
  }
  draw() {
    const ed = this.editor, p = ed.puzzle;
    this.renderer.draw(p, { scale: Math.max(2, window.devicePixelRatio || 1), layers: ed.visibleLayers(), overlay: { ...ed.overlay(), conflicts: this.conflicts, conflictValues: ed.settings.checkPencilMarks ? ed.host.conflict_cell_values : null }, version: this.version , backdrop: this.backdrop.placement(), settings: this.prefs });
    this.canvas.style.height = 'auto';
    const sig = JSON.stringify([ed.mode.qa, ed.state, ed.variant, ed.slots, ed.settings, this.keypadSet, p.canUndo(), p.canRedo(), p.meta,
      ed.tool === 'symbol' && [ed.cursor, p.get('symbol', ed.cursor)], this.solved,
      ed.tool === 'multicolor' && ed.selection.map((c) => [c, p.get('surface', c)])]);
    if (sig === this.signature) return;
    this.signature = sig;
    this.toolbar.render();
    $('io-sudoku').hidden = !ed.board.square;
    $('undo').disabled = !p.canUndo();
    $('redo').disabled = !p.canRedo();
    $('keypad').hidden = !(this.prefs.keypad && KEYED.includes(ed.tool));
    this.renderKeypad(ed.tool);
    if (this.solved) this.pause();
    $('title').textContent = [p.meta.title, p.meta.author && t('by {0}', p.meta.author)].filter(Boolean).join(' ');
    const source = /^https?:\/\//.test(p.meta.source || '') ? el('a', { href: p.meta.source, target: '_blank', rel: 'noopener' }, 'Source') : null;
    if (this.contest) $('status').replaceChildren(t('Contest mode. Note the solution code and enter it where the contest takes submissions.'), ...(source ? [' ', source] : []));
    else $('status').textContent = this.solved === null ? '' : this.solved ? [t('Solved.'), p.penpa.message].filter(Boolean).join(' ') : t('Answer check is on.');
    $('rules').hidden = !p.meta.rules;
    $('rules-text').textContent = p.meta.rules;
  }

  // ---- input --------------------------------------------------------------

  hit(e) {
    const r = this.canvas.getBoundingClientRect(), g = this.editor.grid;
    return {
      x: ((e.clientX - r.left) * g.canvasx) / r.width, y: ((e.clientY - r.top) * g.canvasy) / r.height,
      button: e.button === 2 ? 2 : 0, buttons: e.buttons, ctrl: e.ctrlKey || e.metaKey, shift: e.shiftKey, alt: e.altKey,
      touch: e.pointerType === 'touch' || e.pointerType === 'pen',
    };
  }
  bindPointer() {
    const c = this.canvas;
    let before = []; // the selection before the press, so a double-click knows whether its cell was already in it
    c.addEventListener('dblclick', (e) => {
      if (this.replay) return;
      const hit = this.hit(e), cell = this.editor.snap(hit);
      this.editor.doubleClick(hit, before.includes(cell));
    });
    const spot = (e) => { const { x, y } = this.hit(e); return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, name: this.prefs.name.trim() }; };
    c.addEventListener('pointerdown', (e) => {
      if (e.button === 1 && this.prefs.middleButton === 'switch' && !this.solving && !this.replay && !this.contest) { // Penpa's setter-only switch
        e.preventDefault();
        this.editor.setLayer(this.editor.layerId === 'q' ? 'a' : 'q');
        return;
      }
      if (e.button === 1 && this.live && this.prefs.middleButton === 'ping') { // in a live room the middle button pings: a ring where it points, for everyone
        e.preventDefault();
        const where = spot(e);
        if (this.live.ping(where)) this.pointers.ping(this.live.me, where.x, where.y);
        return;
      }
      if (e.button === 1 || this.replay) return; // a replay is watched, not edited
      if (e.detail < 2) before = [...this.editor.selection];
      c.setPointerCapture(e.pointerId);
      const hit = this.hit(e);
      // Ctrl-click stands in for the right button where a tool has no other use for Ctrl.
      if (hit.ctrl && hit.button === 0 && ['surface', 'combi'].includes(this.editor.tool)) hit.button = 2;
      this.editor.pointerDown(hit);
      e.preventDefault();
    });
    c.addEventListener('pointermove', (e) => { if (!this.replay) this.editor.pointerMove(this.hit(e)); });
    // In a live room the others see where this pointer is over the board: a mouse while it is over it, a finger while it touches.
    const tell = (e) => { if (this.live) this.live.point(spot(e)); };
    c.addEventListener('mousedown', (e) => { if (e.button === 1 && (this.prefs.middleButton === 'switch' || (this.live && this.prefs.middleButton === 'ping'))) e.preventDefault(); }); // no autoscroll
    // The wheel over the board steps through the Tab list, if asked to: one step a notch, and a touchpad's stream of small moves adds up to steps.
    let turned = 0;
    c.addEventListener('wheel', (e) => {
      if (!this.prefs.wheelTabs || e.ctrlKey || this.replay) return;
      e.preventDefault();
      turned += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1);
      const steps = Math.trunc(turned / 60);
      if (!steps) return;
      turned = 0;
      this.editor.endGesture();
      this.editor.cycleSlot(Math.sign(steps));
    }, { passive: false });
    const untell = () => this.live?.point(null);
    c.addEventListener('pointermove', tell);
    c.addEventListener('pointerdown', tell);
    c.addEventListener('pointerleave', untell);
    for (const type of ['pointerup', 'pointercancel']) c.addEventListener(type, (e) => { if (e.pointerType !== 'mouse') untell(); });
    c.addEventListener('pointerup', (e) => this.editor.pointerUp(this.hit(e)));
    c.addEventListener('pointercancel', () => this.editor.endGesture());
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindKeys() {
    document.addEventListener('keydown', (e) => {
      if (e.target.closest('input:not([type=checkbox]), textarea, select, dialog') || this.replay) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && ['c', 'x', 'v'].includes(k)) return; // left to the copy, cut and paste events
      if (this.contest && (e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); return; }
      if (this.contest && e.key === 'F2') return;
      if (this.editor.key(e)) e.preventDefault();
    });
    // Ctrl+C, Ctrl+X, Ctrl+V on the selected cells; text fields and dialogs keep their own.
    const boardHasIt = (e) => !this.replay && !(e.target instanceof Element && e.target.closest('input, textarea, select, dialog'));
    const copy = (e) => {
      if (!boardHasIt(e)) return false;
      const out = copyCells(this.editor);
      if (!out) return false;
      e.clipboardData.setData('text/plain', out.plain);
      e.clipboardData.setData(MIME, JSON.stringify(out.data));
      e.preventDefault();
      return true;
    };
    document.addEventListener('copy', copy);
    document.addEventListener('cut', (e) => { if (copy(e)) cutCells(this.editor); });
    document.addEventListener('paste', (e) => {
      if (!boardHasIt(e)) return;
      let data = null;
      try { data = JSON.parse(e.clipboardData.getData(MIME) || 'null'); } catch { /* not ours */ }
      if (data && pasteCells(this.editor, data)) e.preventDefault();
    });
    tabStrip($('keypad-sets'));
    // Text typed whole (with an input method, say) replaces what the cell holds, as in Penpa's Text panel.
    $('keypad-text').addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.replay) return;
      this.editor.key({ key: 'Delete', code: 'Delete' });
      for (const ch of $('keypad-input').value) this.editor.key({ key: ch, code: ch, shiftKey: ch === ' ' }); // a bare space erases; Shift+space types one
      this.schedule();
    });
    $('keypad').addEventListener('click', (e) => {
      const { key, set } = e.target.dataset;
      if (set) { this.keypadSet = set; this.signature = null; }
      if (key && !this.replay) this.editor.key({ key, code: /^\d$/.test(key) ? 'Digit' + key : key });
      this.schedule();
    });
  }
  /** On-screen keys: digits; where the tool takes text, a tab for each set of characters and one for typing text in. */
  renderKeypad(tool) {
    const offered = tool === 'number' ? KEYSETS : tool === 'sudoku' ? KEYSETS.filter(([id]) => PLAIN.includes(id)) : KEYSETS.slice(0, 1);
    const typing = tool === 'number';
    const set = this.keypadSet === 'Text' && typing ? null : offered.find(([id]) => id === this.keypadSet) || offered[0];
    const key = (label, data) => el('button', { type: 'button', ...data }, label);
    const sets = $('keypad-sets'), tab = (id, label) => key(label, { 'data-set': id, role: 'tab', ariaSelected: String(id === (set ? set[0] : 'Text')), 'data-own-text': '' });
    sets.hidden = offered.length < 2;
    sets.replaceChildren(...offered.map(([id, label]) => tab(id, label)), ...(typing ? [tab('Text', t('Text'))] : []));
    fit(sets);
    $('keypad-text').hidden = !!set;
    $('keypad-keys').hidden = !set;
    if (set) $('keypad-keys').replaceChildren(...[...set[2]].map((k) => key(k, { 'data-key': k }))); // ⌫ and Del stand apart at the right (index.html), whatever the set
  }

  // ---- timer --------------------------------------------------------------

  /** Is there anything on the board that replacing it would lose? */
  hasWork() {
    return Object.values(this.editor.puzzle.layers).some((layer) => Object.values(layer.marks).some((table) => Object.keys(table).length > 0));
  }

  // ---- live rooms -------------------------------------------------------

  /** Join a room on this page's server; the board becomes the room's, or starts the room if it is empty. */
  async joinRoom({ id, layer = 'q' }) {
    const relay = await this.relay;
    if (!relay) return;
    const where = { id, relay, layer };
    this.leaveRoom();
    this.setContest(false);
    if (this.replay) this.setReplay(null);
    this.room = { ...where, members: 0, state: 'connecting' };
    // Everyone starts on the room's layer. On Solution they are asked before touching the problem, as with a solving link.
    const solving = this.solving = layer === 'a';
    this.editor.setLayer(layer);
    this.live = new Session(where, {
      puzzle: () => this.editor.puzzle,
      snapshot: async () => (await this.link('', 'edit')).slice(1),
      // The room's board arrives as a link; the tool in hand, its style and the Tab list stay as they are.
      load: async (link) => {
        const file = await decode('#' + link), ed = this.editor;
        this.fromRoom = true;
        try { this.open(toPuzzle(file), { mode: ed.mode, slots: ed.slots, settings: ed.settings, version: file.version }); this.solving = solving; } finally { this.fromRoom = false; }
      },
      // However fast changes arrive, listeners (saving, the answer check, redrawing) hear of them at most every 30 ms.
      changed: () => { this.remoteTimer ??= setTimeout(() => { this.remoteTimer = null; this.editor.puzzle.emit(); this.signature = null; this.schedule(); }, 30); },
    }, {
      members: (n) => { this.room.members = n; this.showRoom(); },
      status: (state) => { this.room.state = state; if (state !== 'open') this.pointers.clear(); this.showRoom(); }, // on reconnecting, those still here show up again as they move
      at: (where) => this.pointers.at(where),
    });
    history.replaceState(null, '', roomLink(location.pathname + location.search, where));
    this.showRoom();
    this.live.open();
  }
  leaveRoom() {
    if (!this.live) return;
    this.live.close();
    this.live = this.room = null;
    this.pointers.clear();
    history.replaceState(null, '', location.pathname + location.search);
    this.showRoom();
  }
  showRoom() {
    const r = this.room;
    // One icon, there whenever rooms are on offer: plain outside a room, green with a tick and the head count in one, red and struck through in a room that is not connected (yet, or any more).
    const state = !r ? '' : r.state === 'open' ? 'open' : 'off';
    const says = !r ? t('Live') : r.state === 'open' ? t('Live · {0}', r.members) : t({ lost: 'Live · reconnecting', flooded: 'Live · stopped' }[r.state] || 'Live · connecting');
    const button = $('room');
    button.hidden = !this.hasRelay;
    button.dataset.state = state;
    button.title = says; button.setAttribute('aria-label', says);
    // The button is one width always. The head count sits beside the picture: smaller with two digits, and past that just "many".
    const n = state === 'open' ? Math.max(1, Math.floor(Number(r.members)) || 1) : 0;
    button.innerHTML = ROOM_ICON[state] + (n ? `<span${n > 9 ? ' class="small"' : ''}>${n > 99 ? '∞' : n}</span>` : '');
    this.fillLive?.();
  }

  // ---- contest mode -----------------------------------------------------

  /** Contest mode, as Penpa has it: solving only, with no undo, no erasing everything and no links out. */
  setContest(on) {
    if (on) this.leaveRoom(); // a contest solve is one person's
    this.contest = on;
    document.body.classList.toggle('contest', on);
    this.signature = null;
  }

  // ---- replay -----------------------------------------------------------

  /** Show (or with null, leave) a recorded solve. While one is shown the board takes no input. */
  setReplay(replay) {
    clearTimeout(this.replayTimer);
    if (replay) this.leaveRoom(); // a replay is watched alone
    this.replay = replay; this.playing = false;
    $('replay-bar').hidden = !replay;
    for (const id of ['controls', 'keypad', 'history']) $(id).inert = !!replay;
    this.showReplay();
  }
  showReplay() {
    const r = this.replay;
    if (!r) return;
    const time = /[1-9]/.test(r.time) ? r.time.replace(/^(00:)+/, '').replace(/:(\d)$/, '.$1') : '';
    $('rp-at').textContent = [`${r.at} / ${r.length}`, r.solver, time].filter(Boolean).join(' · ');
    $('rp-play').textContent = t(this.playing ? 'Pause' : 'Play');
    $('rp-back').disabled = $('rp-reset').disabled = !r.at;
    $('rp-forward').disabled = r.at >= r.length;
    this.schedule();
  }
  /** Step forward on a timer: at the solver's own pace where the replay is timed, else evenly. */
  play() {
    const r = this.replay;
    if (!r || !this.playing) return;
    if (!r.forward()) { this.playing = false; this.showReplay(); return; }
    this.showReplay();
    const gap = r.gap(), speed = Number($('rp-speed').value) || 1;
    this.replayTimer = setTimeout(() => this.play(), Math.min(gap ?? 400, 3000) / speed);
  }

  elapsed() { return this.timer.ms + (this.timer.since ? Date.now() - this.timer.since : 0); }
  startTimer() { if (!this.timer.since) this.timer.since = Date.now(); this.tick(); }
  pause() { this.timer.ms = this.elapsed(); this.timer.since = null; this.tick(); }
  tick() {
    const s = Math.floor(this.elapsed() / 1000), h = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = String(s % 60).padStart(2, '0');
    $('timer').textContent = h ? `${h}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`;
    $('timer-toggle').textContent = t(this.timer.since ? 'Pause' : 'Start');
  }

  /** The board as a PNG data URL, without cursor or selection. */
  snapshot() {
    const canvas = document.createElement('canvas'), ed = this.editor;
    new Renderer(canvas).draw(ed.puzzle, { scale: 2, layers: ed.visibleLayers(), version: this.version });
    return canvas;
  }
  /** The same picture as SVG text. */
  snapshotSvg() {
    const svg = new SvgCanvas(), ed = this.editor;
    new Renderer(svg).draw(ed.puzzle, { scale: 1, layers: ed.visibleLayers(), version: this.version });
    return svg.toString();
  }
  bindButtons() {
    $('undo').addEventListener('click', () => this.editor.puzzle.undo());
    $('redo').addEventListener('click', () => this.editor.puzzle.redo());
    // Erasing in bulk asks first. Cancel has the focus, so a stray Enter does nothing.
    let confirmed = null;
    const ask = this.ask = (title, text, yes, then) => {
      $('confirm-title').textContent = t(title); $('confirm-text').textContent = text; $('confirm-yes').textContent = t(yes);
      confirmed = then;
      $('confirm-dialog').showModal();
    };
    $('confirm-yes').addEventListener('click', () => { $('confirm-dialog').close(); confirmed?.(); });
    const layerName = () => t(this.editor.layerId === 'a' ? 'Solution' : 'Problem');
    $('erase-mode').addEventListener('click', () => {
      const mode = t(TOOL[this.editor.tool].label);
      ask('Erase selected mode', t('Erase everything drawn in {0} mode on the {1} layer?', mode, layerName()), 'Delete', () => this.editor.eraseTool());
    });
    $('erase-all').addEventListener('click', () => ask('Delete all', t('Delete everything on the {0} layer?', layerName()), 'Delete', () => this.editor.eraseLayer()));

    // The top buttons each open a dialog with a tab for each thing they cover; a top button reopens the tab last used.
    for (const dialog of document.querySelectorAll('dialog.tabbed')) {
      const strip = tabStrip(dialog.querySelector('nav')), tabs = [...strip.querySelectorAll('button')];
      let last = null;
      for (const tab of tabs) {
        tab.addEventListener('click', () => { // registered first: the tab's own handler, which fills its panel, finds it showing
          for (const other of tabs) {
            other.setAttribute('aria-selected', String(other === tab));
            $(other.dataset.panel).classList.toggle('on', other === tab);
          }
          last = tab;
          if (!dialog.open) dialog.showModal();
          fit(strip);
        });
      }
      $(dialog.dataset.menu).addEventListener('click', () => {
        const usable = tabs.filter((tab) => !tab.hidden && getComputedStyle(tab).display !== 'none');
        for (const tab of tabs) $(tab.dataset.panel).hidden = !usable.includes(tab); // a tab that is not offered lends no height
        (usable.includes(last) ? last : usable[0])?.click();
      });
    }
    const n = (id, lo, hi) => Math.min(hi, Math.max(lo, parseInt($(id).value, 10) || lo));
    const display = () => ({ size: n('new-size', 12, 90), gridStyle: [$('new-lines').value, $('new-dots').checked ? '1' : '2', $('new-frame').checked ? '1' : '2'] });
    $('new-type').replaceChildren(...Object.entries(BOARDS).map(([id, b]) => el('option', { value: id }, b.label)));
    // Fields are tagged with the boards they apply to; 'side' and 'blank' stand for groups of boards.
    const applies = (tag, type) => tag === type || (tag === 'side' && !BOARDS[type].square) || (tag === 'blank' && ['hex', 'tri', 'pyramid'].includes(type));
    const showFields = () => { for (const p of $('new-form').querySelectorAll('[data-for]')) p.hidden = !p.dataset.for.split(' ').some((tag) => applies(tag, $('new-type').value)); };
    $('new-type').addEventListener('change', showFields);
    $('new-grid').addEventListener('click', () => {
      // Open on the current board's display settings, so Update display starts from what is shown.
      const p = this.editor.puzzle;
      $('new-size').value = p.grid.size; $('new-lines').value = p.gridStyle[0]; $('new-dots').checked = p.gridStyle[1] === '1'; $('new-frame').checked = p.gridStyle[2] === '1';
      showFields();
    });
    const create = () => {
      this.newGrid(n('new-cols', 1, 100), n('new-rows', 1, 100), 0, {
        type: $('new-type').value, ...display(),
        side: n('new-side', 1, 20), blank: n('new-blank', 0, 6), order: n('new-order', 3, 30), seed: Math.min(0.999, Math.max(0.001, Number($('new-seed').value) || 0.1)),
        sudoku: { n: Number($('new-sudoku').value), diagonal: $('new-diag').checked, antidiagonal: $('new-anti').checked, outside: $('new-outside').checked },
      });
      $('grid-dialog').close();
    };
    $('new-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.hasWork()) this.ask('New Grid', t(this.live ? 'Replace the board for everyone in the room?' : 'Replace the current board? Everything on it will be lost.'), 'Create', create); else create();
    });
    $('new-update').addEventListener('click', () => { restyle(this.editor.puzzle, display()); this.save(); this.live?.sendBoard(); $('grid-dialog').close(); });

    // Sudoku digits as text: one character per cell, row by row; 0 or . for empty.
    $('io-export').addEventListener('click', () => {
      const p = this.editor.puzzle, digit = (c) => { const v = p.getAny('number', c); return v && v[2] === '1' && String(v[0]).length === 1 ? String(v[0]) : '0'; };
      $('io-text').value = p.grid.cells.map(digit).join('');
      $('io-text').select();
    });
    $('io-import').addEventListener('click', () => {
      const ed = this.editor, p = ed.puzzle, chars = [...$('io-text').value.replace(/\s/g, '')];
      p.step(() => p.grid.cells.forEach((c, i) => {
        const ch = chars[i];
        if (ch === undefined) return;
        if (/[0.\-_]/.test(ch)) p.delete('number', c); else p.set('number', c, [ch, ed.state.sudoku[1], '1']);
      }));
      $('load-menu').close();
    });

    $('load').addEventListener('click', () => { $('load-error').textContent = ''; $('load-link').select(); });
    // A saved text file holds a link (an Internet shortcut holds it after URL=).
    $('load-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const text = (await file.text()).slice(0, 4e6);
      $('load-link').value = /(?:^|\n)URL=(\S+)/.exec(text)?.[1] || text.trim().split(/\s+/).find((w) => /[#?]/.test(w)) || text.trim();
      e.target.value = '';
    });

    // Settings.
    const showPrefs = bindPrefs($('settings-dialog'), this.prefs, () => this.applyPrefs());
    const showLivePrefs = bindPrefs($('live-dialog'), this.prefs, () => this.applyPrefs()); // the name and whether names show sit with the room
    $('settings').addEventListener('click', () => { showPrefs(); $('conflicts-here').checked = this.conflictsOffHere; $('settings-dialog').showModal(); });
    $('conflicts-here').addEventListener('change', (e) => { this.conflictsOffHere = e.target.checked; this.applyPrefs(); });
    $('settings-reset').addEventListener('click', () => { Object.assign(this.prefs, DEFAULTS); savePrefs(this.prefs); showPrefs(); this.applyPrefs(); });
    window.addEventListener('beforeunload', (e) => { if (this.prefs.leaveWarning) { e.preventDefault(); e.returnValue = ''; } });
    $('load-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const load = async () => {
        try { await this.load($('load-link').value); $('load-menu').close(); }
        catch (err) { $('load-error').textContent = t(err.message || 'This link could not be read.'); }
      };
      if (this.hasWork()) this.ask('Load', t(this.live ? 'Replace the board for everyone in the room?' : 'Replace the current board? Everything on it will be lost.'), 'Load', load); else load();
    });

    // Live rooms: Export → Live, offered when the server the page came from is also a relay (relay/relay.py).
    $('live').hidden = true;
    this.relay = findRelay().then((relay) => { $('live').hidden = !relay; this.hasRelay = !!relay; this.showRoom(); return relay; });
    this.fillLive = () => {
      const r = this.room;
      $('live-off').hidden = !!r; $('live-on').hidden = !r;
      if (r) {
        $('live-link').value = roomLink(location.origin + location.pathname + location.search, r);
        $('live-state').textContent = r.state === 'open' ? t(r.layer === 'a' ? '{0} here. The link opens on Solution.' : '{0} here. The link opens on Problem.', r.members)
          : t({ lost: 'Reconnecting.', flooded: 'Disconnected: the room was sending more changes than people could make.' }[r.state] || 'Connecting.');
      }
    };
    $('live').addEventListener('click', () => { showLivePrefs(); this.fillLive(); });
    $('live-start').addEventListener('click', (e) => { if (e.target.dataset.layer) this.joinRoom(newRoom(e.target.dataset.layer)); });
    $('live-leave').addEventListener('click', () => this.leaveRoom());
    $('live-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('live-link').value); $('live-copy').textContent = t('Copied'); }
      catch { $('live-link').select(); $('live-copy').textContent = t('Copying is blocked here'); }
      setTimeout(() => { $('live-copy').textContent = t('Copy'); }, 2000);
    });
    $('room').addEventListener('click', () => $('live').click());

    const fillShare = async () => {
      const own = location.protocol.startsWith('http') && window.top === window ? location.origin + location.pathname : PENPA_BASE;
      this.shareNote = '';
      $('share-link').value = await this.link(own, this.shareKind);
      for (const b of $('share-kind').children) b.setAttribute('aria-pressed', String(b.dataset.kind === this.shareKind));
      $('share-note').textContent = this.shareNote;
      const kinds = this.shareKind === 'check' ? this.kinds || [] : [];
      const solver = this.shareKind === 'replay' ? [el('label', { htmlFor: 'share-solver' }, 'Solved by'), el('input', { type: 'text', id: 'share-solver', value: this.solverName || '', on: { change: (e) => { this.solverName = e.target.value; fillShare(); } } })] : [];
      const tick = (id, label, on, set) => el('label', { className: 'inline', htmlFor: 'cmp-' + id },
        el('input', { type: 'checkbox', id: 'cmp-' + id, checked: on, on: { change: (e) => { set(e.target.checked); fillShare(); } } }), label);
      const toggle = (set, id) => (v) => { if (v) set.add(id); else set.delete(id); };
      const wanted = kinds.filter((k) => !this.skip.has(k)), any = this.checkOptions.has('any') && wanted.length > 1;
      $('share-compare').replaceChildren(...solver, ...(kinds.length ? [
        ...(kinds.length > 1 ? [el('span', {}, 'Check:'), ...kinds.map((k) => tick(k, KIND_NAME[k], !this.skip.has(k), (v) => toggle(this.skip, k)(!v)))] : []),
        ...CHECK_OPTIONS.filter(([id, , kind]) => wanted.includes(kind) && !(any && !id.endsWith('_exact'))).map(([id, label]) => tick(id, label, this.checkOptions.has(id), toggle(this.checkOptions, id))),
        wanted.length > 1 ? tick('any', 'Any one of these is enough', any, toggle(this.checkOptions, 'any')) : null,
      ] : []));
      $('share-link').select();
      $('share-file').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent($('share-link').value);
      $('share-file').download = (this.editor.puzzle.meta.title || 'puzzle').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) + '.txt';
      $('share-file').hidden = window.top !== window; // an embedded page may not hand over files
    };
    $('share').addEventListener('click', () => { fillShare(); });
    $('rp-forward').addEventListener('click', () => { this.replay.forward(); this.showReplay(); });
    $('rp-back').addEventListener('click', () => { this.replay.back(); this.showReplay(); });
    $('rp-reset').addEventListener('click', () => { this.playing = false; clearTimeout(this.replayTimer); this.replay.reset(); this.showReplay(); });
    $('rp-play').addEventListener('click', () => { this.playing = !this.playing; clearTimeout(this.replayTimer); if (this.playing && this.replay.at >= this.replay.length) this.replay.reset(); this.showReplay(); this.play(); });
    $('rp-close').addEventListener('click', () => this.setReplay(null));
    $('share-kind').addEventListener('click', (e) => { if (e.target.dataset.kind) { this.shareKind = e.target.dataset.kind; fillShare(); } });
    $('share-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('share-link').value); $('share-copy').textContent = t('Copied'); }
      catch { $('share-link').select(); }
      setTimeout(() => { $('share-copy').textContent = t('Copy'); }, 1500);
    });
    for (const id of ['title', 'author', 'source', 'rules']) {
      $('meta-' + id).addEventListener('input', (e) => { this.editor.puzzle.meta[id] = e.target.value; this.save(); this.schedule(); fillShare(); });
    }
    $('share').addEventListener('click', () => { for (const id of ['title', 'author', 'source', 'rules']) $('meta-' + id).value = this.editor.puzzle.meta[id] || ''; });

    // Background picture: every field applies as it changes.
    const bd = this.backdrop, bdFields = { x: 'bd-x', y: 'bd-y', width: 'bd-width', height: 'bd-height', opacity: 'bd-opacity' };
    const bdShow = () => {
      for (const [k, id] of Object.entries(bdFields)) $(id).value = bd.data[k] ?? '';
      $('bd-front').checked = !!bd.data.foreground; $('bd-mask').checked = !!bd.data.mask_white;
      $('bd-url').value = bd.local ? '' : bd.data.url || '';
      $('bd-note').textContent = t(bd.failed ? 'That picture could not be loaded.' : bd.local ? 'A picture from a file is not stored in links.' : '');
    };
    const bdApply = () => {
      for (const [k, id] of Object.entries(bdFields)) { const v = parseInt($(id).value, 10); if (Number.isNaN(v)) delete bd.data[k]; else bd.data[k] = v; }
      bd.data.foreground = $('bd-front').checked; bd.data.mask_white = $('bd-mask').checked;
      bd.process(); this.schedule(); this.save();
    };
    $('backdrop').addEventListener('click', () => { bdShow(); });
    for (const id of [...Object.values(bdFields), 'bd-front', 'bd-mask']) $(id).addEventListener('input', bdApply);
    $('bd-file').addEventListener('change', (e) => { if (e.target.files[0]) { bd.useFile(e.target.files[0]); bdShow(); } });
    $('bd-url').addEventListener('change', (e) => { bd.local = false; bd.data.url = e.target.value.trim() || null; bd.fetch(bd.data.url); this.save(); });
    $('bd-remove').addEventListener('click', () => { bd.clear(); $('bd-file').value = ''; bdShow(); this.save(); });
    bd.onReady = () => { this.schedule(); if ($('grid-dialog').open) $('bd-note').textContent = t(bd.failed ? 'That picture could not be loaded.' : bd.local ? 'A picture from a file is not stored in links.' : ''); };

    // Rows × columns, for boards that have them.
    const showSize = () => { const g = this.editor.grid; $('transform-size').textContent = g.lattice ? `${g.ny}×${g.nx}` : ''; };
    $('transform').addEventListener('click', () => {
      // Rows and columns can only be added to boards that have them.
      for (const side of $('transform-map').querySelectorAll('.side')) side.hidden = !this.editor.grid.lattice;
      showSize();
    });
    $('transform-dialog').addEventListener('click', (e) => {
      const [op, a, b] = (e.target.dataset.do || '').split(':'), ed = this.editor, p = ed.puzzle;
      if (!op) return;
      ed.endGesture();
      if (op === 'rotate') rotate(p, Number(a));
      if (op === 'mirror') mirror(p, Number(a));
      if (op === 'resize' && resize(p, a, Number(b))) { ed.selection = []; ed.cursor = p.grid.cells[0] ?? 0; ed.cursorS = p.grid.slots(ed.cursor)[0] ?? 0; }
      this.save();
      this.live?.sendBoard(); // points were renumbered: everyone gets the board anew
      showSize();
    });

    // The picture is the tallest thing in Export, so it is made whichever of its tabs is opened.
    for (const id of ['screenshot', 'share', 'live']) $(id).addEventListener('click', () => {
      const png = this.snapshot().toDataURL('image/png');
      $('shot').src = $('shot-png-file').href = png;
      $('shot-svg-file').href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.snapshotSvg());
      // Saving a file only works where the page is not embedded.
      $('shot-png-file').hidden = $('shot-svg-file').hidden = window.top !== window;
    });
    $('shot-svg').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(this.snapshotSvg()); $('shot-svg').textContent = t('Copied'); }
      catch { $('shot-svg').textContent = t('Copying is blocked here'); }
      setTimeout(() => { $('shot-svg').textContent = t('Copy SVG'); }, 2000);
    });
    $('shot-copy').addEventListener('click', () => {
      this.snapshot().toBlob(async (blob) => {
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); $('shot-copy').textContent = t('Copied'); }
        catch { $('shot-copy').textContent = t('Copying is blocked here'); }
        setTimeout(() => { $('shot-copy').textContent = t('Copy image'); }, 2000);
      });
    });

    // Language: static text is re-read from the page, everything drawn by code is drawn again.
    $('language').replaceChildren(...Object.entries(LANGUAGES).map(([id, name]) => el('option', { value: id, selected: id === language() }, name)));
    const relabel = () => {
      localize();
      $('controls').replaceChildren();
      this.toolbar = new Toolbar($('controls'), this);
      $('help-body').replaceChildren();
      $('new-type').replaceChildren(...Object.entries(BOARDS).map(([id, b]) => el('option', { value: id }, b.label)));
      this.signature = null; this.tick(); this.showReplay(); this.schedule();
    };
    $('language').addEventListener('change', (e) => { setLanguage(e.target.value); relabel(); });
    if (language() !== 'en') { setLanguage(language()); relabel(); }

    const help = () => { if (!$('help-body').firstChild) buildHelp($('help-body')); $('help-dialog').showModal(); };
    $('help').addEventListener('click', help);
    document.addEventListener('keydown', (e) => { if (e.key === '?' && !e.target.closest('input, textarea, select, dialog') && this.editor.tool !== 'number' && this.editor.tool !== 'sudoku') help(); });

    $('timer-toggle').addEventListener('click', () => (this.timer.since ? this.pause() : this.startTimer()));
    $('timer-reset').addEventListener('click', () => { this.timer = { ms: 0, since: null }; this.tick(); });
    for (const d of document.querySelectorAll('dialog')) {
      for (const b of d.querySelectorAll('.close')) b.addEventListener('click', () => d.close());
      // A click outside the box closes it, as in Penpa. The press must start outside too, so that
      // dragging to select text and letting go beyond the edge does not close it.
      const outside = (e) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
      let pressedOutside = false;
      d.addEventListener('pointerdown', (e) => { pressedOutside = e.target === d && outside(e); });
      d.addEventListener('click', (e) => { if (pressedOutside && e.target === d && outside(e)) d.close(); pressedOutside = false; });
    }
    // The clock stops while the tab is hidden and goes on when it is shown again.
    let autoPaused = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (this.timer.since) { this.pause(); autoPaused = true; } }
      else if (autoPaused) { autoPaused = false; if (!this.solved) this.startTimer(); }
    });
  }
}

async function start() {
  const app = (window.app = new App());
  // A Penpa link's payload on our own address (standalone hosting) opens directly.
  const fromAddress = [location.hash, location.search].find((s) => looksLikePenpa(s));
  let stored = null;
  try { stored = localStorage.getItem(STORE_KEY); } catch { /* storage is optional */ }
  const room = parseRoomLink(location.hash);
  let opened = false, refused = null;
  for (const source of [fromAddress, stored]) {
    if (!source || opened) continue;
    try { await app.load(source); opened = true; } catch (err) { console.warn(err); if (source === fromAddress) refused = err; }
  }
  if (!opened) app.newGrid(10, 10, 38);
  // The address held a puzzle that could not be opened: say so, rather than show another board as if it were that one.
  if (refused) { $('load-link').value = location.href; $('load').click(); $('load-error').textContent = t(refused.message || 'This link could not be read.'); }
  // A room link: the room's board replaces this one, unless the room is new, which this one then starts.
  if (room) app.joinRoom(room).catch((err) => console.warn(err));
}
start();
