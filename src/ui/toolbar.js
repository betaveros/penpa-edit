// The control rows above the board: Edit, Mode, Sub, Style and the Tab list.
// Built entirely from editor/modes.js; there is no per-tool markup here.

import { TOOLS, TOOL, subLabel, COLORABLE, ORIENTATIONS, SHAPE_GROUPS, SHAPE_ICON, SHAPE_NOTE, SIZE_NAME, SEGMENT, isDigital, styled, tinted } from '../editor/modes.js';
import { offers } from '../editor/boards.js';
import { GENRES } from '../editor/genres.js';
import { t } from './i18n.js';
import { savePrefs } from './prefs.js';
import { tabStrip, strip, fit } from './tabs.js';
import { hasExample, exampleName, exampleCanvas } from './examples.js';
import { openCompositeEditor } from './composite.js';
import { keyInk, styleSwatch, shapeSwatch, familySwatch, shapeIsWhite, shapeDraws, orientationSwatch, setBoard } from './swatch.js';

const WORDED = new Set(['title', 'ariaLabel', 'alt', 'placeholder']);
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
    else if (k in node && k !== 'list') node[k] = WORDED.has(k) ? t(v) : v; else node.setAttribute(k, v);
  }
  // Every piece of interface text passes through here, so this is where it is translated.
  node.append(...children.filter((c) => c != null).map((c) => (typeof c === 'string' ? t(c) : c)));
  return node;
}

/** A toggle button; `pressed` buttons are the current choice in their row. */
/** A tab in a strip (tabs.js): the modes, and the kinds within a mode. */
function tab(label, selected, onClick, extra = {}) {
  return el('button', { type: 'button', role: 'tab', ariaSelected: String(!!selected), on: { click: onClick }, ...extra }, label);
}
function choice(label, pressed, onClick, extra = {}) {
  return el('button', { type: 'button', ariaPressed: String(!!pressed), on: { click: onClick }, ...extra }, ...[].concat(label));
}

/** The variant that best stands for a shape in the palette. */
function firstVariant(name, parts) { return variantsOf(name, parts)[0] ?? 1; }

export function variantsOf(name, parts) {
  if (isDigital(name)) return [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, SEGMENT];
  if (parts) return Array.from({ length: parts }, (_, i) => i + 1);
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].filter((v) => shapeDraws(name, v));
}

/** Modes that take typed input, where the on-screen keypad is of use. */
export const KEYED = ['number', 'sudoku', 'multicolor'];

export class Toolbar {
  constructor(root, app) {
    this.app = app;
    this.lastColor = '#d81b60';
    // One colour input for good: re-rendering the toolbar must not close the picker it has open.
    this.picker = el('input', { type: 'color', id: 'custom-colour', ariaLabel: 'Custom colour', value: this.lastColor, on: { input: (e) => {
      const ed = this.app.editor;
      this.lastColor = e.target.value;
      if (ed.settings.customColor || ['surface', 'multicolor'].includes(ed.tool)) ed.settings.customColor = e.target.value; // there, picking a colour is choosing it
      ed.redraw();
    } } });
    this.rows = {};
    this.lastIn = {}; // per tool, the item last used in each category
    // The mode tabs and, boxed under them, the rows they decide.
    const set = el('div', { className: 'tabset' }), panel = el('div', { className: 'tabpanel' });
    // Folding the tools away leaves the Tab row as a short palette of the modes in use.
    this.fold = el('button', { type: 'button', className: 'fold', on: { click: () => { app.prefs.tools = !app.prefs.tools; savePrefs(app.prefs); this.render(); } } });
    for (const [id, label] of [['edit', 'Edit'], ['mode', 'Mode'], ['about', ''], ['sub', 'Sub'], ['items', ''], ['style', 'Style'], ['options', 'Options'], ['tab', 'Tab/↵']]) {
      // Rows are told apart by what is in them, not by labels; only Edit (which layer is being edited) and the Tab list say what they are.
      const body = el('div', { className: 'choices' });
      const row = el('div', { className: 'row', 'data-row': id, role: 'group' }, id === 'tab' || id === 'edit' ? el('span', { className: 'label' }, t(label) + ':') : null, body);
      if (label) row.setAttribute('aria-label', t(label));
      if (id === 'mode' || id === 'sub') tabStrip(body).classList.remove('choices');
      if (id === 'style' || id === 'items') strip(body);
      if (id === 'tab') strip(body).classList.add('strip'); // the list scrolls beside its label
      if (id === 'edit') row.prepend(this.fold);
      if (id === 'mode') { this.set = set; root.appendChild(set).append(row, panel); }
      else (id === 'edit' || id === 'tab' ? root : panel).appendChild(row);
      this.rows[id] = { body, row };
    }
  }

  render() {
    const ed = this.app.editor, tool = TOOL[ed.tool], r = this.rows, board = ed.board;
    setBoard(ed.puzzle.penpa?.gridtype || 'square');
    const contest = this.app.contest; // contest solvers work on the Solution layer only
    // Edit: which layer. "Show solution" belongs to Problem: on the Solution layer the solution is always shown.
    r.edit.body.replaceChildren(...(contest ? [] : [
      choice('Problem', ed.layerId === 'q', () => ed.setLayer('q')),
      this.check('show-solution', 'Show solution', ed.layerId === 'a' || ed.settings.showSolution, (v) => { ed.settings.showSolution = v; ed.redraw(); }, ed.layerId === 'a'),
      choice('Solution', ed.layerId === 'a', () => ed.setLayer('a')),
    ]));
    r.edit.row.hidden = contest;
    const open = this.app.prefs.tools;
    this.set.hidden = !open;
    this.fold.setAttribute('aria-expanded', String(open));
    this.fold.replaceChildren(chevron(open), t('Tools'));
    r.mode.body.replaceChildren(...TOOLS.filter((tool) => offers(board, tool.id) && !(contest && tool.id === 'move')).map((tool) => tab(tool.label, tool.id === ed.tool, () => ed.setTool(tool.id))));

    // Sub: choices are buttons. Long catalogues (shapes, composites) are split by category,
    // and the open category's items sit in the row below: shapes as drawings, modes by name.
    // Composite: which one is chosen and the way into its table, above the categories since it holds for all of them.
    r.about.row.hidden = tool.id !== 'combi';
    if (tool.id === 'combi') r.about.body.replaceChildren(
      el('button', { type: 'button', on: { click: () => openCompositeEditor(this.app) } }, 'Customize'),
      el('span', {}, el('strong', {}, subLabel('combi', ed.sub)), ed.settings.composites?.[ed.sub] ? ' ' + t('(customized)') : ''));
    const subs = [], items = [];
    if (tool.subs) subs.push(...tool.subs.filter(([id]) => offers(board, tool.id, id)).map(([id, label]) => (hasExample(tool.id, id)
      // Shown, not named: a drawn example with a short name under it.
      ? choice([exampleCanvas(tool.id, id), el('small', {}, exampleName(tool.id, id))], id === ed.sub, () => ed.setSub(id), { title: label, className: 'swatch example' })
      : choice(label, id === ed.sub, () => ed.setSub(id)))));
    // Box has no variations; its one button keeps the panel from standing empty.
    if (tool.id === 'board') subs.push(choice(tool.label, true, () => {}));
    if (tool.groups) {
      const groups = tool.groups.map(([title, list]) => [title, list.filter(([id]) => offers(board, tool.id, id))]).filter(([, list]) => list.length);
      const open = groups.find(([, list]) => list.some(([id]) => id === ed.sub)) || groups[0];
      const memory = (this.lastIn[tool.id] ||= {});
      memory[open[0]] = ed.sub;
      subs.push(...groups.map(([title, list]) => tab(title, title === open[0], () => ed.setSub(memory[title] || list[0][0]))));
      if (tool.id === 'symbol') items.push(...this.shapePalette(open[0]).families);
      else items.push(...open[1].map(([id, label]) => choice(label, id === ed.sub, () => ed.setSub(id))));
    }
    // Tabs only where what is below changes with the choice: the modes, and the categories of a catalogue. A mode's variations are buttons.
    // Rows of buttons keep to one line and scroll, except Shape's: there are too many to hide any.
    const line = tool.id === 'symbol' ? 'choices' : 'choices strip';
    r.sub.body.className = tool.groups ? 'tabs' : line;
    if (tool.groups) r.sub.body.setAttribute('role', 'tablist'); else r.sub.body.removeAttribute('role');
    r.sub.body.replaceChildren(...subs);
    r.sub.row.hidden = !subs.length;
    // A shape's families are tabs too: everything under them (its variants, its sizes) is the chosen family's.
    r.items.body.className = tool.id === 'symbol' ? 'tabs pictures' : 'choices';
    if (tool.id === 'symbol') r.items.body.setAttribute('role', 'tablist'); else r.items.body.removeAttribute('role');
    r.items.body.replaceChildren(...items);
    r.items.row.hidden = !items.length;

    // Style: always "what a click will draw", shown as a preview of the real thing.
    const styles = [];
    if (ed.tool === 'symbol') {
      // A plain shape picks the variant a click stamps; a multi-part shape shows the parts of the cell under the cursor.
      const parts = ed.parts(ed.sub), here = ed.puzzle.get('symbol', ed.cursor), on = parts && here && here[1] === ed.sub ? here[0] : [];
      styles.push(this.shapePalette(SHAPE_GROUPS.find(([, fams]) => fams.some(([id, , sizes]) => (sizes ? sizes.some((z) => ed.sub === `${id}_${z}`) : id === ed.sub)))?.[0] || SHAPE_GROUPS[0][0]).sizes);
      styles.push(...variantsOf(ed.sub, parts).map((v) => (parts
        ? choice(shapeSwatch(ed.sub, v), on[v - 1] === 1, () => ed.puzzle.step(() => ed.impl.togglePart(ed, v)), { title: t('Part {0}', v), className: 'swatch' })
        : choice([shapeSwatch(ed.sub, v), SHAPE_NOTE[ed.sub]?.[v] ? el('small', { className: 'note', 'data-own-text': '' }, SHAPE_NOTE[ed.sub][v]) : null].filter(Boolean),
          v === ed.variant, () => ed.setVariant(v), { title: isDigital(ed.sub) ? (v === SEGMENT ? 'Single segments' : String(v)) : t('Variant {0}', v), className: shapeIsWhite(ed.sub, v) ? 'swatch ground' : 'swatch' }))));
      // Behind or in front of lines: one choice, kept on one line.
      styles.push(el('span', { className: 'choices unit', role: 'group' }, ...tool.styles.map(([n, name]) => choice(name, n === ed.style, () => ed.setStyle(n)))));
    } else if (ed.tool === 'multicolor') {
      // Each swatch toggles its colour on the selected cells and is pressed when they all have it.
      const has = (c, n) => [].concat(ed.puzzle.get('surface', c) ?? []).includes(n);
      styles.push(...tool.styles.map(([n, name]) => choice(styleSwatch(ed.tool, n), ed.selection.length > 0 && ed.selection.every((c) => has(c, n)),
        () => ed.setStyle(n), { title: name, className: 'swatch' })));
    } else if (tool.styles) {
      const custom = ed.tool === 'surface' && !!ed.settings.customColor; // in Surface the custom colour is one more choice, so no swatch is pressed with it
      styles.push(...tool.styles.map(([n, name]) => choice(styleSwatch(ed.tool, n), n === ed.style && !custom, () => ed.setStyle(n), { title: name, className: 'swatch' })));
    }
    // The first ten styles are picked with the keys 1 … 9, 0; each swatch shows its key.
    if (tool.styles && ed.tool !== 'symbol' && (ed.tool === 'multicolor' || !ed.impl?.typed)) {
      styles.slice(-tool.styles.length).slice(0, 10).forEach((button, i) => button.append(el('span', { className: 'key', ariaHidden: 'true', style: 'color: ' + keyInk(ed.tool, tool.styles[i][0]) }, String((i + 1) % 10))));
    }
    if (ed.tool === 'surface') this.secondary(styles, tool.styles);
    if (tinted(ed.tool, ed.sub)) {
      const on = !!ed.settings.customColor, picker = this.picker;
      if (on && picker.value !== ed.settings.customColor) picker.value = ed.settings.customColor;
      if (ed.tool === 'surface' || ed.tool === 'multicolor') {
        // Where the styles are colours, Custom is one of them: a button like its siblings, joined to the colour picker.
        styles.push(el('span', { className: 'fused' },
          choice('Custom', on, () => { ed.settings.customColor = on ? null : picker.value; ed.redraw(); }, { title: 'Custom colour' }),
          el('span', { className: 'well' }, picker)));
      } else {
        // Elsewhere it is a colour laid over whichever style is chosen.
        styles.push(this.check('custom-on', 'Custom colour', on, (v) => { ed.settings.customColor = v ? picker.value : null; ed.redraw(); }), on ? picker : null);
      }
    }
    if (!styled(ed.tool, ed.sub) && ed.tool !== 'multicolor') styles.length = 0; // nothing to choose where the styles do not apply
    r.style.body.className = line;
    r.style.body.replaceChildren(...styles.filter(Boolean));
    r.style.row.hidden = !styles.length;

    let turner = null;
    if (ed.tool === 'number' && board.square) {
      // Text direction: one "A" that turns an eighth per click (right-click turns it back).
      const ids = ORIENTATIONS.map(([id]) => id), at = Math.max(0, ids.indexOf(ed.state.number[2] || 'R'));
      const turn = (step) => (e) => { e.preventDefault(); ed.state.number[2] = ids[(at + step + ids.length) % ids.length]; ed.redraw(); };
      turner = el('button', { type: 'button', className: 'swatch', title: t('Text direction: {0}', t(ORIENTATIONS[at][1])), on: { click: turn(1), contextmenu: turn(-1) } }, orientationSwatch(ids[at]));
    }
    // Options: settings of the current mode, each shown only where it changes something.
    const grid = ed.grid, kinds = (drawEdges) => JSON.stringify(grid.kindsFor(ed.tool, ed.sub, { drawEdges }));
    const options = [
      turner, // not a style of its own: it turns whichever is chosen
      // Marks on borders and corners as well as in cells: only for modes that can place them there.
      ed.tool !== 'combi' && kinds(true) !== kinds(false) ? this.check('draw-edges', 'Draw on edges', ed.settings.drawEdges, (v) => { ed.settings.drawEdges = v; ed.redraw(); }) : null,
      // A composite is a table of what each press does; this opens it.
      // Only where digits are checked against each other (the puzzle's genre decides).
      ed.tool === 'sudoku' && ed.host.tags.length ? this.check('check-pencil', 'Check pencil marks', !!ed.settings.checkPencilMarks, (v) => { ed.settings.checkPencilMarks = v; ed.redraw(); }) : null,
    ].filter(Boolean);
    r.options.body.replaceChildren(...options);
    r.options.row.hidden = !options.length;

    // Tab list: pinned tools. Tab/Enter step through them; a click jumps.
    r.tab.body.replaceChildren(...[
      ...ed.slots.map((slot, i) => el('span', { className: 'slot' },
        choice(this.slotLabel(slot), ed.slotMatches(slot), () => ed.useSlot(i)),
        el('button', { type: 'button', className: 'remove', title: 'Remove from Tab list', ariaLabel: 'Remove from Tab list', on: { click: () => ed.unpin(i) } }, '×'))),
      el('button', { type: 'button', on: { click: () => ed.pinCurrent() } }, 'Add current'),
      board.square ? this.genreMenu() : null,
    ].filter(Boolean));
    for (const id of ['mode', 'sub', 'items', 'style', 'tab']) fit(r[id].body);
  }

  /** Replace the Tab list with the tools of a genre. */
  genreMenu() {
    const ed = this.app.editor;
    const menu = el('select', { id: 'genre', ariaLabel: 'Fill the Tab list with the tools of a genre' }, el('option', { value: '' }, 'Tools for…'),
      ...GENRES.map(([group, list]) => el('optgroup', { label: group }, ...list.map(([name]) => el('option', { value: name }, name)))));
    menu.addEventListener('change', () => {
      const [, slots, opt] = GENRES.flatMap(([, list]) => list).find(([name]) => name === menu.value) || [];
      if (!slots) return;
      ed.slots = slots.map((s) => ({ ...s }));
      if (opt && opt.edges) ed.settings.drawEdges = true;
      ed.useSlot(0);
    });
    return menu;
  }

  /** One drawing per shape family, then the sizes of the chosen family. */
  shapePalette(category) {
    const ed = this.app.editor, has = (id) => offers(ed.board, 'symbol', id);
    // Families and sizes this board has.
    const families = SHAPE_GROUPS.find(([title]) => title === category)[1]
      .map(([id, label, sizes]) => [id, label, sizes && sizes.filter((z) => has(`${id}_${z}`))])
      .filter(([id, , sizes]) => (sizes ? sizes.length : has(id)));
    const sizeOf = (id, sizes) => (sizes || []).find((z) => ed.sub === `${id}_${z}`);
    const current = families.find(([id, , sizes]) => (sizes ? sizeOf(id, sizes) : id === ed.sub));
    const size = current && sizeOf(current[0], current[2]);
    const out = families.map(([id, label, sizes]) => {
      // Switching family keeps the size where the new family has it.
      const target = sizes ? `${id}_${sizes.includes(size) ? size : sizes.includes('L') ? 'L' : sizes[0]}` : id;
      const shown = sizes ? `${id}_${sizes.includes('L') ? 'L' : sizes[0]}` : id;
      return tab(familySwatch(shown, SHAPE_ICON[id] || [firstVariant(target, ed.parts(target))]), current && current[0] === id, () => ed.setSub(target), { title: label });
    });
    // The sizes are one thing: they stay on a line together.
    const sizes = current && current[2] ? el('span', { className: 'choices unit', role: 'group', ariaLabel: 'Size' },
      ...current[2].map((z) => choice(SIZE_NAME[z], z === size, () => ed.setSub(`${current[0]}_${z}`)))) : null;
    return { families: out, sizes };
  }

  /**
   * Surface has a second colour on the right button. Right-click (or long-press) a
   * swatch to choose it; the chosen swatch carries a small mouse mark.
   */
  secondary(buttons, styles) {
    const ed = this.app.editor;
    styles.forEach(([n], i) => {
      const button = buttons[i];
      const choose = (e) => { e.preventDefault(); ed.settings.secondColor = n; ed.redraw(); };
      button.addEventListener('contextmenu', choose);
      let timer = 0;
      button.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') timer = setTimeout(() => choose(e), 500); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(ev, () => clearTimeout(timer));
      if (n === ed.settings.secondColor) { button.classList.add('secondary'); button.append(mouseMark()); button.title += t(' (right button)'); }
    });
  }

  slotLabel(slot) {
    // As short as still says which: the default variation goes unsaid, a composite or special mark is
    // named by itself, a shape is its picture, and a variation shown by an example uses the example's name.
    // Whatever else the entry keeps is shown where it is not the usual, so that entries that differ look different.
    const tool = TOOL[slot.tool], ed = this.app.editor, out = [];
    const tint = typeof slot.color === 'string' && /^#[0-9a-f]{6}$/i.test(slot.color) ? el('span', { className: 'tint', style: 'background: ' + slot.color, title: 'Custom colour' }) : null;
    if (slot.tool === 'symbol') {
      out.push(shapeSwatch(slot.sub, slot.variant ?? firstVariant(slot.sub, ed.parts(slot.sub))));
      if (slot.style === 2) out.push(el('small', { title: 'In front of lines', 'data-own-text': '' }, '↑'));
    } else {
      const sub = slot.sub === undefined ? '' : hasExample(slot.tool, slot.sub) ? exampleName(slot.tool, slot.sub) : subLabel(slot.tool, slot.sub);
      const parts = slot.tool === 'combi' || slot.tool === 'special' ? [sub] : [tool.short || tool.label, sub === 'Normal' ? '' : sub];
      out.push(parts.filter(Boolean).map((part) => t(part)).join(' '));
      // In Surface a custom colour is painted in place of the style's.
      if (slot.style !== undefined && styled(slot.tool, slot.sub) && !(slot.tool === 'surface' && tint)) out.push(styleSwatch(slot.tool, slot.style));
      if (slot.tool === 'surface' && slot.second !== undefined && slot.second !== 2) out.push(el('small', { 'data-own-text': '' }, '/'), styleSwatch('surface', slot.second));
      if (slot.tool === 'number' && slot.turn !== undefined && slot.turn !== 'R') out.push(orientationSwatch(slot.turn));
    }
    if (tint) out.splice(slot.tool === 'surface' ? 1 : out.length, 0, tint);
    return out.filter(Boolean);
  }

  check(id, label, checked, onChange, disabled = false) {
    return el('label', { className: 'inline' + (disabled ? ' off' : ''), htmlFor: id },
      el('input', { type: 'checkbox', id, checked, disabled, on: { change: (e) => onChange(e.target.checked) } }), label);
  }
}

/** A chevron: down when what it heads is open, right when folded. */
function chevron(open) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 10 10'); svg.setAttribute('width', '10'); svg.setAttribute('height', '10'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', open ? 'M1.5 3.5 5 7l3.5-3.5' : 'M3.5 1.5 7 5 3.5 8.5');
  path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.6'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

/** A mouse with its right button in blue: marks the swatch the right button paints. */
function mouseMark() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 10 14');
  svg.setAttribute('class', 'mouse-mark');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<rect x="0.75" y="0.75" width="8.5" height="12.5" rx="4.25" fill="#fff" stroke="#111" stroke-width="1.5"/>'
    + '<path d="M5 0.75h0A4.25 4.25 0 0 1 9.25 5v1H5z" fill="#2f7de1"/><path d="M0.75 6h8.5M5 0.75V6" stroke="#111" stroke-width="1" fill="none"/>';
  return svg;
}
