// The catalogue of tools ("modes"), their submodes and their styles.
//
// Everything the toolbar shows comes from this table, so every tool is
// presented the same way: Mode → Sub → Style. Ids and numbers are Penpa's
// (they are stored in links); labels and order follow Penpa's toolbar.

const SURFACE_STYLES = [
  [1, 'Dark grey'], [8, 'Grey'], [3, 'Light grey'], [4, 'Black'], [2, 'Green'], [5, 'Blue'],
  [6, 'Red'], [7, 'Yellow'], [9, 'Pink'], [10, 'Orange'], [11, 'Purple'], [12, 'Brown'],
];
const NUMBER_STYLES = [
  [1, 'Black'], [2, 'Green'], [8, 'Blue'], [3, 'Grey'], [9, 'Dark blue'], [10, 'Red'], [4, 'White'],
  [0, 'Outlined'], [6, 'In white circle'], [7, 'In black circle'], [11, 'In red circle'], [5, 'White background'],
];

/** Shape families offered under Shape, grouped as in Penpa. `sizes` expands to name_SIZE entries. */
export const SHAPE_GROUPS = [
  ['Shape', [
    ['circle', 'Circle', ['L', 'M', 'S', 'SS']], ['square', 'Square', ['LL', 'L', 'M', 'S', 'SS']],
    ['triup', 'Triangle up', ['L', 'M', 'S', 'SS']], ['tridown', 'Triangle down', ['L', 'M', 'S', 'SS']],
    ['triright', 'Triangle right', ['L', 'M', 'S', 'SS']], ['trileft', 'Triangle left', ['L', 'M', 'S', 'SS']],
    ['diamond', 'Diamond', ['L', 'M', 'S', 'SS']], ['hexpoint', 'Hexagon, point up', ['LL', 'L', 'M', 'S', 'SS']],
    ['hexflat', 'Hexagon, flat up', ['LL', 'L', 'M', 'S', 'SS']],
  ]],
  ['Marks', [
    ['ox_B', '○△□× black'], ['ox_E', '○△□× green'], ['ox_G', '○△□× grey'],
    ['cross', 'Cross'], ['line', 'Lines'], ['frameline', 'Cage lines'],
    ['bars_B', 'Bars black'], ['bars_G', 'Bars grey'], ['bars_W', 'Bars white'], ['tri', 'Corner triangle'],
  ]],
  ['Number', [
    ['inequality', 'Inequality'], ['math', 'Math black'], ['math_G', 'Math green'],
    ['degital', 'Digital'], ['degital_B', 'Digital black'], ['degital_E', 'Digital green'],
    ['degital_G', 'Digital grey'], ['degital_f', 'Digital with frame'], ['dice', 'Dice'], ['pills', 'Pills'],
  ]],
  ['Arrow', [
    ['arrow_B_B', 'Fat black'], ['arrow_B_G', 'Fat grey'], ['arrow_B_W', 'Fat white'],
    ['arrow_N_B', 'Thin black'], ['arrow_N_G', 'Thin grey'], ['arrow_N_W', 'Thin white'],
    ['arrow_tri_B', 'Triangular black'], ['arrow_tri_G', 'Triangular grey'], ['arrow_tri_W', 'Triangular white'],
    ['arrow_GP', 'GP'], ['arrow_GP_C', 'GP in circle'], ['arrow_Short', 'Short and fat'], ['arrow_S', 'Small'],
  ]],
  // Several arrows to a cell, switched on one by one.
  ['Multi-arrow', [
    ['arrow_fouredge_B', 'Four edge black'], ['arrow_fouredge_G', 'Four edge grey'], ['arrow_fouredge_E', 'Four edge green'],
    ['arrow_cross', 'Cross'], ['arrow_eight', '8-way'], ['arrow_fourtip', 'Arrow tips'],
  ]],
  ['Battleship', [
    ['battleship_B', 'Battleship black'], ['battleship_G', 'Battleship grey'], ['battleship_W', 'Battleship white'],
    ['battleship_B+', 'Battleship black +'], ['battleship_G+', 'Battleship grey +'], ['battleship_W+', 'Battleship white +'],
  ]],
  ['Sudoku', [
    ['sudokuetc', 'Sudoku'], ['sudokumore', 'Arrow sums'], ['kakuro', 'Kakuro'], ['slovak', 'Slovak sums'],
    ['darts', 'Darts'], ['spans', 'Spans'], ['neighbors', 'Neighbors'],
  ]],
  ['Objects', [
    ['tents', 'Tents'], ['star', 'Star'], ['sun_moon', 'Sun and moon'], ['firefly', 'Firefly'], ['pencils', 'Pencils'],
    ['compass', 'Compass'], ['angleloop', 'Angle loop'], ['arc', 'Arc'],
  ]],
  ['Polyomino', [['polyomino', 'Polyomino'], ['polyhex', 'Polyhex']]],
];

/**
 * The variants that stand for a family on its palette button, where the first alone would not say
 * what the family holds; they share the button as the numbers of a Tapa clue share a cell.
 * As few as let someone guess what else is in there, so that each can be drawn large.
 * { value } draws that one value instead.
 */
export const SHAPE_ICON = {
  ox_B: [1, 2], ox_E: [1, 2], ox_G: [1, 2], cross: { value: [1, 0, 0, 0] }, // one arm: all four would read as a plus sign
  math: [1, 2], math_G: [1, 2], pills: [3], dice: { value: [0, 0, 1, 0, 1, 0, 1, 0, 0] }, // three of each, not the most there can be
  sudokuetc: [2, 4], slovak: [3], darts: [2], tents: [1, 2], sun_moon: [2, 3, 4], angleloop: [1, 2],
  // Seven-segment digits and the frame behind them: both shown as a 2.
  degital: { value: [1, 0, 1, 1, 1, 0, 1] }, degital_f: { value: [1, 0, 1, 1, 1, 0, 1] },
  // Several arrows to a cell: two of them say so (along the edges: the top one pointing right, the left one pointing down).
  arrow_fouredge_B: { value: [1, 0, 0, 0, 0, 0, 0, 1] }, arrow_fouredge_G: { value: [1, 0, 0, 0, 0, 0, 0, 1] }, arrow_fouredge_E: { value: [1, 0, 0, 0, 0, 0, 0, 1] },
  arrow_cross: { value: [0, 1, 0, 0, 1, 0, 0, 0] }, arrow_eight: { value: [0, 1, 1, 0, 0, 0, 0, 0] }, arrow_fourtip: { value: [1, 1, 0, 0] }, // cross and 8-way: up and up-left (the two number their arrows differently)
};
/** Small print on a variant's button where its drawing, shrunk to fit, no longer shows its size: cells covered, or rings. */
export const SHAPE_NOTE = {
  sudokuetc: { 4: '2', 5: '2', 6: '3', 7: '3' }, sudokumore: { 1: '2', 2: '2', 3: '3', 4: '3' }, darts: { 1: '1', 2: '2', 3: '3', 4: '4' },
};
export const SIZE_NAME = { LL: 'XL', L: 'L', M: 'M', S: 'S', SS: 'XS' };

/** Seven-segment shapes are placed a digit at a time: the segments each digit lights (top, upper left, upper right, middle, lower left, lower right, bottom). */
export const SEGMENTS = {
  0: [1, 1, 1, 0, 1, 1, 1], 1: [0, 0, 1, 0, 0, 1, 0], 2: [1, 0, 1, 1, 1, 0, 1], 3: [1, 0, 1, 1, 0, 1, 1], 4: [0, 1, 1, 1, 0, 1, 0],
  5: [1, 1, 0, 1, 0, 1, 1], 6: [1, 1, 0, 1, 1, 1, 1], 7: [1, 0, 1, 0, 0, 1, 0], 8: [1, 1, 1, 1, 1, 1, 1], 9: [1, 1, 1, 1, 0, 1, 1],
};
/**
 * Whether the chosen style decides what this variation of a tool draws. Not for the × helper of Line
 * and Edge or for Edge's eraser, which always do the same; nor for Multicolor, whose swatches are
 * things to do to the selected cells and not a choice that stays.
 */
export const styled = (tool, sub) => !!TOOL[tool].styles && tool !== 'multicolor'
  && !((tool === 'line' || tool === 'lineE') && sub === '4') && !(tool === 'lineE' && sub === '5');
/** Whether the custom colour, when one is on, colours what this variation draws. */
export const tinted = (tool, sub) => COLORABLE.includes(tool) && !(tool === 'lineE' && sub === '5');

/** The variant that, in place of a digit, turns single segments on and off where they are clicked. */
export const SEGMENT = 11;
/** Where each segment's middle lies from the cell's centre, in cells. */
export const SEGMENT_AT = [[0, -0.37], [-0.185, -0.185], [0.185, -0.185], [0, 0], [-0.185, 0.185], [0.185, 0.185], [0, 0.37]];
export const isDigital = (name) => /^degital(_[BGEf])?$/.test(name);

/** Shapes whose value is a set of on/off parts rather than one variant; value = part count. (Square boards; see boards.js for the rest.) */
export const ONOFF_SHAPES = {
  cross: 4, arrow_cross: 8, arrow_fourtip: 4, degital_B: 7, degital_G: 7, degital_E: 7, degital_f: 7,
  arrow_eight: 8, arrow_fouredge_B: 8, arrow_fouredge_G: 8, arrow_fouredge_E: 8, dice: 9, polyomino: 9, polyhex: 7,
};

// Each category's composites fit one line of buttons on a phone.
export const COMPOSITE_GROUPS = [
  ['Paint', [['blpo', 'Black / dot'], ['blwh', 'Yin-Yang'], ['shaka', 'Shakashaka']]],
  ['Loop', [['linex', 'Line ×'], ['lineox', 'Line ○×'], ['linedir', 'Line × < >']]],
  ['Loop genres', [['yajilin', 'Yajilin'], ['hashi', 'Hashi'], ['rassisillai', 'Rassi Silai']]],
  ['Edge', [['edgex', 'Edge ×'], ['edgexoi', 'Edge IO'], ['edgesub', 'Edge / aux line']]],
  ['Object', [['battleship', 'Battleship'], ['tents', 'Tent'], ['magnets', 'Magnets'], ['akari', 'Akari'], ['arrowS', 'Arrows']]],
  ['Star, mine', [['star', 'Star Battle'], ['mines', 'Minesweeper'], ['doublemines', 'Double Mines']]],
  ['Number logic', [['numfl', 'Numerical flick'], ['alfl', 'Alphabet flick']]],
];

function expand(groups) {
  return groups.map(([title, items]) => [title, items.flatMap(([id, label, sizes]) =>
    (sizes ? sizes.map((s) => [`${id}_${s}`, `${label} ${SIZE_NAME[s]}`]) : [[id, label]]))]);
}

/**
 * id      Penpa edit_mode
 * prop    marks this tool writes (used by "Erase selected mode")
 * subs    [[id, label]] flat, or `groups` [[title, [[id, label]]]] for long lists
 * styles  [[number, name]]; drawn as swatches by ui/swatch.js
 */
export const TOOLS = [
  { id: 'surface', label: 'Surface', props: ['surface'], styles: SURFACE_STYLES },
  { id: 'multicolor', label: 'Multicolor', props: ['surface'], styles: SURFACE_STYLES },
  { id: 'line', label: 'Line', props: ['line'],
    subs: [['1', 'Normal'], ['2', 'Diag.'], ['3', 'Free'], ['5', 'Mid'], ['4', '×-helper']],
    styles: [[3, 'Green'], [2, 'Black'], [5, 'Grey'], [8, 'Red'], [9, 'Blue'], [80, 'Thin'], [12, 'Dotted'], [13, 'Fat dots'], [40, 'Short'], [30, 'Double']] },
  { id: 'lineE', label: 'Edge', props: ['lineE'],
    subs: [['1', 'Normal'], ['2', 'Diag.'], ['3', 'Free'], ['6', 'Mid'], ['4', '×-helper'], ['5', 'Erase']],
    styles: [[3, 'Green'], [2, 'Black'], [5, 'Grey'], [8, 'Red'], [9, 'Blue'], [21, 'Thicker'], [80, 'Thin'], [12, 'Dotted'], [13, 'Fat dots'], [30, 'Double']] },
  { id: 'wall', label: 'Wall', props: ['wall'],
    styles: [[3, 'Green'], [2, 'Black'], [5, 'Grey'], [8, 'Red'], [9, 'Blue'], [1, 'Thin'], [12, 'Dotted'], [17, 'Fat dots'], [14, 'Grey dots']] },
  { id: 'cage', label: 'Cage', props: ['cage', 'killercages'], subs: [['1', 'Killer'], ['2', 'Free']],
    styles: [[10, 'Dotted line'], [7, 'Grey line'], [15, 'Grey dots'], [16, 'Solid line']] },
  { id: 'board', label: 'Box', props: [] },
  { id: 'move', label: 'Move', props: [], subs: [['1', 'All'], ['2', 'Numbers'], ['3', 'Shapes']] },
  { id: 'number', label: 'Number/Text', short: 'Number', props: ['number', 'numberS'],
    subs: [['1', 'Normal'], ['10', 'L'], ['6', 'M'], ['5', 'S'], ['7', 'Candidates'], ['3', 'Corner'], ['9', 'Side'],
      ['4', 'Tapa'], ['2', 'Arrow'], ['11', 'Killer'], ['8', 'Long']],
    styles: NUMBER_STYLES },
  { id: 'sudoku', label: 'Sudoku', props: ['number', 'numberS'], subs: [['1', 'Normal'], ['2', 'Corner'], ['3', 'Centre']],
    styles: NUMBER_STYLES.slice(0, 6).filter(([n]) => n !== 4) },
  { id: 'symbol', label: 'Shape', props: ['symbol'], groups: expand(SHAPE_GROUPS),
    styles: [[1, 'Behind lines'], [2, 'In front of lines']] },
  { id: 'special', label: 'Special', props: ['thermo', 'nobulbthermo', 'arrows', 'direction', 'squareframe', 'polygon'],
    subs: [['thermo', 'Thermo'], ['nobulbthermo', 'No Bulb Thermo'], ['arrows', 'Sudoku Arrow'], ['direction', 'Arrow'],
      ['squareframe', 'Rectangle frame'], ['polygon', 'Polygon']] },
  { id: 'combi', label: 'Composite', props: ['surface', 'symbol', 'line', 'lineE', 'number'], groups: expand(COMPOSITE_GROUPS) },
];

export const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

/** Tools whose marks can take a custom colour. */
export const COLORABLE = ['surface', 'multicolor', 'line', 'lineE', 'wall', 'cage', 'symbol', 'special'];
/** Text directions for Number; 'R' is upright. Stored as the third element of the number mode record. */
export const ORIENTATIONS = [['R', 'Upright'], ['UR', '45° left'], ['U', '90° left'], ['UL', '135° left'], ['L', 'Upside down'], ['DL', '135° right'], ['D', '90° right'], ['DR', '45° right']];

/** All [id, label] submodes of a tool, flattened. */
export function subsOf(tool) {
  return tool.subs || (tool.groups ? tool.groups.flatMap(([, items]) => items) : []);
}
export function subLabel(toolId, sub) {
  const hit = subsOf(TOOL[toolId]).find(([id]) => id === sub);
  return hit ? hit[1] : '';
}

/** A fresh mode record in Penpa's shape: per layer, the active tool and each tool's [sub, style]. */
export function defaultMode() {
  const layer = (line, number, sudoku) => ({
    edit_mode: 'surface', surface: ['', 1], multicolor: ['', 1], line: ['1', line], lineE: ['1', line], wall: ['', line],
    cage: ['1', 10], number: ['1', number], symbol: ['circle_L', 1], special: ['thermo', ''], board: ['', ''],
    move: ['1', ''], combi: ['battleship', 3], sudoku: ['1', sudoku],
  });
  return { qa: 'pu_q', grid: ['1', '2', '1'], pu_q: layer(2, 1, 1), pu_a: layer(3, 2, 9) };
}

// ---- Tab list ⇄ Penpa's tab-selector names ---------------------------------
// Penpa's names address a tool and sometimes a submode; ours ("slots") can also pin a style.

const PENPA_TABS = {
  Surface: ['surface'], Multicolor: ['multicolor'],
  'Line Normal': ['line', '1'], 'Line Diagonal': ['line', '2'], 'Line Free': ['line', '3'], 'Line Middle': ['line', '5'], 'Line Helper': ['line', '4'],
  'Edge Normal': ['lineE', '1'], 'Edge Diagonal': ['lineE', '2'], 'Edge Free': ['lineE', '3'], 'Edge Helper': ['lineE', '4'], 'Edge Erase': ['lineE', '5'],
  Wall: ['wall'],
  'Number Normal': ['number', '1'], 'Number L': ['number', '10'], 'Number M': ['number', '6'], 'Number S': ['number', '5'],
  Candidates: ['number', '7'], 'Number 1/4': ['number', '3'], 'Number Side': ['number', '9'],
  'Sudoku Normal': ['sudoku', '1'], 'Sudoku Corner': ['sudoku', '2'], 'Sudoku Centre': ['sudoku', '3'],
  Shape: ['symbol'], Special: ['special'], Thermo: ['special', 'thermo'], 'Sudoku Arrow': ['special', 'arrows'], Composite: ['combi'],
};

export function slotsFromPenpaTabs(names) {
  return (Array.isArray(names) ? names : []).filter((n) => Object.hasOwn(PENPA_TABS, n)).map((n) => ({ tool: PENPA_TABS[n][0], sub: PENPA_TABS[n][1] }));
}
export function penpaTabsFromSlots(slots) {
  const out = [];
  for (const slot of slots) {
    const exact = Object.keys(PENPA_TABS).find((n) => PENPA_TABS[n][0] === slot.tool && PENPA_TABS[n][1] === slot.sub);
    const loose = Object.keys(PENPA_TABS).find((n) => PENPA_TABS[n][0] === slot.tool && PENPA_TABS[n].length === 1);
    const name = exact || loose;
    if (name && !out.includes(name)) out.push(name);
  }
  return out;
}
