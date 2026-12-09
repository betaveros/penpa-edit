// The editor for a composite's rows (see editor/composite.js for what a row is).

import { el } from './toolbar.js';
import { t } from './i18n.js';
import { TOOL } from '../editor/modes.js';
import { PRESETS, MARKS, SPECIALS, rowsOf } from '../editor/composite.js';

const STORE = 'penpa-beta:composites';
/** The user's edited composites: {id: rows}. */
const clean = (all) => Object.fromEntries(Object.entries(all).filter(([, rows]) => Array.isArray(rows)));
export function loadComposites() {
  try { const v = JSON.parse(localStorage.getItem(STORE) || '{}'); return v && typeof v === 'object' ? clean(v) : {}; } catch { return {}; }
}
const store = (all) => { try { localStorage.setItem(STORE, JSON.stringify(all)); } catch { /* storage is optional */ } };

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SURFACES = TOOL.surface.styles.map(([n, name]) => [name, ['surface', n]]);
const ALL_MARKS = [...SURFACES, ['Right-button colour', ['surface', 'second']], ...MARKS];
const nameOf = (mark) => (ALL_MARKS.find(([, m]) => same(m, mark)) || [JSON.stringify(mark[1])])[0];
const styleName = (prop, n) => (TOOL[prop].styles.find(([v]) => v === n) || [n, String(n)])[1];

const actionOf = (r) => (r.special ? 'special' : r.stroke || 'mark');
function withAction(r, a) {
  const base = { on: r.on, button: r.button };
  if (a === 'special') return { ...base, special: r.special || 'shaka' };
  return a === 'mark' ? { ...base, cycle: r.cycle || [] } : { ...base, stroke: a, style: r.stroke === a ? r.style ?? 'current' : 'current' };
}

const select = (value, options, onChange, label) =>
  el('select', { ariaLabel: label, on: { change: (e) => onChange(e.target.value) } }, ...options.map(([v, text]) => el('option', { value: v, selected: String(v) === String(value) }, text)));

export function openCompositeEditor(app) {
  const ed = app.editor, id = ed.sub, dialog = document.getElementById('composite-dialog'), body = document.getElementById('composite-rows');
  const label = TOOL.combi.groups.flatMap(([, items]) => items).find(([v]) => v === id)?.[1] || id;
  const all = (ed.settings.composites ??= {});
  const commit = (rows) => { all[id] = rows; store(all); draw(); };
  const draw = () => {
    const rows = rowsOf(ed, id).map((r) => ({ ...r }));
    document.getElementById('composite-title').textContent = t(label);
    document.getElementById('composite-reset').disabled = !all[id];
    const change = (i, next) => commit(rows.map((r, j) => (j === i ? next : r)));
    const names = Object.fromEntries(TOOL.combi.groups.flatMap(([, items]) => items));
    const view = (r, i) => {
      const action = actionOf(r), head = [], button =
        select(r.button, [['left', 'Left button'], ['right', 'Right button'], ['both', r.cycle ? 'Left ⇄ right' : 'Both buttons']], (v) => change(i, { ...r, button: v }), 'Button');
      const remove = el('button', { type: 'button', className: 'x', ariaLabel: 'Remove', title: 'Remove', on: { click: () => commit(rows.filter((_, j) => j !== i)) } }, '×');
      const draw = { cell: ['line', 'Drag line'], corner: ['lineE', 'Drag edge'] }[r.on];
      if (draw) head.push(select(action, [['mark', 'Mark'], draw, ...(r.on === 'cell' ? [['special', 'Special']] : [])], (v) => change(i, withAction(r, v)), 'Action'));
      head.push(button);
      // Gestures that are not a table: Penpa's own code for the composite named.
      if (r.special) return el('div', { className: 'row crow' }, ...head, select(r.special, Object.keys(SPECIALS).map((k) => [k, names[k] || k]), (v) => change(i, { ...r, special: v }), 'Special'), remove);
      if (r.stroke) {
        const styles = TOOL[r.stroke].styles.map(([n, name]) => [String(n), name]);
        const current = Array.isArray(r.style) ? 'list' : String(r.style ?? 'current');
        head.push(select(current, [['current', styleName(r.stroke, ed.style)], ...styles.filter(([n]) => n !== String(ed.style)),
          ...(Array.isArray(r.style) ? [['list', r.style.map((n) => t(styleName(r.stroke, n))).join(' → ')]] : [])],
        (v) => change(i, { ...r, style: v === 'current' ? 'current' : v === 'list' ? r.style : Number(v) }), 'Style'));
        return el('div', { className: 'row crow' }, ...head, remove);
      }
      const marks = r.cycle.map((m, j) => el('button', { type: 'button', className: 'chip', title: 'Remove',
        on: { click: () => change(i, { ...r, cycle: r.cycle.filter((_, n) => n !== j) }) } }, nameOf(m), ' ×'));
      const add = select('', [['', 'Add a mark…'], ...ALL_MARKS.map(([name], n) => [String(n), name])], (v) => { if (v !== '') change(i, { ...r, cycle: [...r.cycle, ALL_MARKS[Number(v)][1]] }); }, 'Add a mark');
      return el('div', { className: 'row crow' }, ...head, ...marks.flatMap((m, j) => (j ? [r.button === 'both' ? '⇄' : '→', m] : [m])), add, remove);
    };
    // One section per place pressed: rows for the same place work together (the tap, both buttons).
    const section = ([on, name]) => el('section', {},
      el('h3', {}, name, el('button', { type: 'button', ariaLabel: 'Add a row', title: 'Add a row',
        on: { click: () => commit([...rows, { on, button: 'left', cycle: [] }]) } }, '+')),
      ...rows.map((r, i) => (r.on === on ? view(r, i) : null)).filter(Boolean));
    body.replaceChildren(...[['cell', 'Cells'], ['edge', 'Edges'], ['corner', 'Corners']].map(section));
  };
  document.getElementById('composite-reset').onclick = () => { delete all[id]; store(all); draw(); };
  draw();
  dialog.showModal();
}
export const hasPreset = (id) => !!PRESETS[id];
