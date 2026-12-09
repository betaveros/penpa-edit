// Penpa+ URL format: read and write.
//
// A Penpa link is `<base>#m=edit&p=<data>` (older links use `?` instead of `#`).
// `data` is base64(raw-deflate(text)); `text` is newline-separated records whose
// JSON has had common key names swapped for two-letter tokens (SUBS below).
//
// This module only converts between that wire format and a plain `PenpaFile`
// object. It knows nothing about grids, rendering or the editor.

/** Token substitutions, applied in order when writing and in reverse when reading. */
const SUBS = [
  ['z', 'zZ'],
  ['"qa"', 'z9'], ['"pu_q"', 'zQ'], ['"pu_a"', 'zA'], ['"grid"', 'zG'], ['"edit_mode"', 'zM'],
  ['"surface"', 'zS'], ['"line"', 'zL'], ['"lineE"', 'zE'], ['"wall"', 'zW'], ['"cage"', 'zC'],
  ['"number"', 'zN'], ['"symbol"', 'zY'], ['"special"', 'zP'], ['"board"', 'zB'],
  ['"command_redo"', 'zR'], ['"command_undo"', 'zU'], ['"command_replay"', 'z8'],
  ['"numberS"', 'z1'], ['"freeline"', 'zF'], ['"freelineE"', 'z2'], ['"thermo"', 'zT'],
  ['"arrows"', 'z3'], ['"direction"', 'zD'], ['"squareframe"', 'z0'], ['"polygon"', 'z5'],
  ['"deletelineE"', 'z4'], ['"killercages"', 'z6'], ['"nobulbthermo"', 'z7'], ['"__a"', 'z_'],
  ['null', 'zO'],
];

export const MAP_PROPS = ['surface', 'number', 'numberS', 'symbol', 'line', 'lineE', 'wall', 'cage', 'deletelineE'];
export const LIST_PROPS = ['thermo', 'nobulbthermo', 'arrows', 'direction', 'squareframe', 'polygon', 'killercages'];

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function inflate(b64) {
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(await pipe(bytes, new DecompressionStream('deflate-raw')));
}

export async function deflate(text) {
  const bytes = await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw'));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

const unescapeField = (s) => s.replace(/%2C/g, ',').replace(/%2D/g, '\n').replace(/%2E/g, '&').replace(/%2F/g, '=');
const escapeField = (s) => s.replace(/\n/g, '%2D').replace(/,/g, '%2C').replace(/&/g, '%2E').replace(/=/g, '%2F');

function parseParams(link) {
  const i = link.search(/[#?]/);
  const query = i >= 0 ? link.slice(i + 1) : link;
  const params = {};
  for (const part of query.replace(/^[#?]/, '').split('&')) {
    const eq = part.indexOf('=');
    if (eq > 0) params[part.slice(0, eq)] = part.slice(eq + 1);
  }
  return params;
}

/** True if the string looks like something `decode` can read. */
export function looksLikePenpa(link) {
  const p = parseParams(link);
  return !!p.p && /^(edit|solve)$/.test(p.m || '');
}

function emptyLayer() {
  const layer = {};
  for (const k of MAP_PROPS) layer[k] = {};
  for (const k of LIST_PROPS) layer[k] = [];
  return layer;
}

/** Normalise one stored pu_q / pu_a record: drop history, fill missing props. */
function readLayer(json) {
  const raw = json ? JSON.parse(json) : {};
  const layer = emptyLayer();
  for (const k of MAP_PROPS) if (raw[k] && typeof raw[k] === 'object') layer[k] = raw[k];
  for (const k of LIST_PROPS) if (Array.isArray(raw[k])) layer[k] = raw[k];
  // Older links kept free lines apart; they are merged by the caller, which knows the grid.
  layer.freeline = raw.freeline && !Array.isArray(raw.freeline) ? raw.freeline : {};
  layer.freelineE = raw.freelineE && !Array.isArray(raw.freelineE) ? raw.freelineE : {};
  return layer;
}

/**
 * Decode a Penpa link.
 * @returns {Promise<PenpaFile>} plain data; see field comments below.
 */
export async function decode(link) {
  const params = parseParams(link);
  if (!params.p) throw new Error('No puzzle data (p=…) in this link.');
  let text = await inflate(decodeURIComponent(params.p));
  for (let i = SUBS.length - 1; i >= 0; i--) text = text.split(SUBS[i][1]).join(SUBS[i][0]);
  const rec = text.split('\n');
  const head = rec[0].split(',');
  if (!isNaN(parseInt(head[0][0], 10))) throw new Error('This is a version-1 Penpa link, which is not supported.');

  const solveLink = params.m === 'solve';
  const file = {
    gridtype: head[0],
    nx: parseInt(head[1], 10),
    ny: parseInt(head[2], 10),
    size: parseFloat(head[3]),
    theta: parseInt(head[4], 10) || 0,
    reflect: [parseInt(head[5], 10) || 1, parseInt(head[6], 10) || 1],
    canvasx: parseInt(head[7], 10),
    canvasy: parseInt(head[8], 10),
    centerN: parseInt(head[9], 10),
    centerN0: parseInt(head[10], 10),
    sudoku: [11, 12, 13, 14].map((i) => Number(head[i]) || 0), // New Grid options; Penrose keeps its two parameters here
    title: unescapeField(head[15] || '').replace(/^Title:\s?/, ''),
    author: unescapeField(head[16] || '').replace(/^Author:\s?/, ''),
    source: head[17] || '',
    rules: unescapeField(head[18] || ''),
    drawEdges: head[19] === 'ON' || head[19] === '1',
    multisolution: head[20] === 'true',
    space: JSON.parse(rec[1] || '[0,0,0,0]'),
    // 'solve' links carry only the problem layer and are meant to be solved, not edited.
    solveLink,
    cloneOfSolve: params.l === 'solvedup',
    q: readLayer(rec[3]),
    a: solveLink ? emptyLayer() : readLayer(rec[4]),
    qColor: readLayer(rec[14]),
    aColor: solveLink ? emptyLayer() : readLayer(rec[15]),
    cells: [],            // indices of the cells that make up the board
    tabs: [],             // Penpa tab-selector entries, e.g. "Surface", "sub_line1", …
    version: [0, 0, 0],
    mode: null,           // Penpa's full mode record (active tool, submodes, styles)
    gridStyle: ['1', '2', '1'],
    customColors: false,
    solution: null,       // answer-check payload, kept opaque
    answerSettings: null, // which marks the check compares: {sol_surface: true, …}
    orSettings: null,     // same, for "any one of these" checks
    tags: [],             // genre tags; some change how answers are compared
    message: '',          // shown when solved
    replay: null,         // a recorded solve: {entries, solver, time} (see model/replay.js)
    backdrop: null,       // background picture settings: {url, x, y, width, height, opacity, foreground, mask_white, threshold}
    raw: { params, rec },
  };
  if (params.r && !params.r.includes('penpaerror')) {
    // A recorded solve to play back, with who solved it and how long it took.
    try {
      file.replay = { entries: JSON.parse(await inflate(decodeURIComponent(params.r))), solver: '', time: '' };
      if (params.q) { const info = JSON.parse(await inflate(decodeURIComponent(params.q))); file.replay.solver = info.sname || ''; file.replay.time = info.stime || ''; }
    } catch { file.replay = null; }
  }
  if (head[21]) { try { file.backdrop = JSON.parse(await inflate(head[21])); } catch { /* absent or unreadable */ } }

  let cells = JSON.parse(rec[5] || '[]');
  if (cells[0] == null) cells = [];
  for (let i = 1; i < cells.length; i++) cells[i] += cells[i - 1];
  file.cells = cells;

  if (rec[6]) file.tabs = JSON.parse(rec[6]) || [];
  file.contest = (rec[9] || '').includes('comp'); // a contest link: solve without undo, sharing or an answer check
  if (rec[10]) file.version = JSON.parse(rec[10]);
  if (rec[13]) { const v = JSON.parse(rec[13]); file.customColors = v === 'true' || v === 1; }

  if (solveLink) {
    const parts = rec[2].split('~');
    file.gridStyle = JSON.parse(parts[0]);
  } else {
    const m = JSON.parse(rec[2]);
    if (m && m.grid) file.gridStyle = m.grid;
  }
  if (rec[11]) {
    const m = JSON.parse(rec[11]);
    if (m && typeof m === 'object') { file.mode = m; if (!solveLink && m.grid) file.gridStyle = m.grid; }
  }
  if (params.a) {
    // One canonical answer string, or (multisolution) a JSON list of accepted alternatives.
    try { const text = await inflate(decodeURIComponent(params.a)); file.solution = file.multisolution ? JSON.parse(text) : text; } catch { file.solution = null; }
  }
  const json = (text) => { try { return text ? JSON.parse(text) : null; } catch { return null; } };
  file.answerSettings = json(file.cloneOfSolve ? rec[8] : rec[7]);
  file.orSettings = json(rec[16]);
  file.tags = json(rec[17]) || [];
  file.message = rec[18] && rec[18] !== 'false' ? unescapeField(rec[18]) : '';
  return file;
}

function writeLayer(layer) {
  const out = { command_redo: { __a: [] }, command_undo: { __a: [] }, command_replay: { __a: [] } };
  for (const k of ['surface', 'number', 'numberS', 'symbol']) out[k] = layer[k];
  for (const k of ['thermo', 'arrows', 'direction', 'squareframe', 'polygon']) out[k] = layer[k];
  for (const k of ['line', 'lineE', 'wall', 'cage', 'deletelineE']) out[k] = layer[k];
  out.killercages = layer.killercages;
  out.nobulbthermo = layer.nobulbthermo;
  return JSON.stringify(out);
}

/**
 * Encode a PenpaFile as the `m=edit&p=…` fragment of a Penpa link (no base, no '#').
 * Round-trips everything `decode` reads; Penpa itself can open the result.
 */
async function headRecord(file) {
  return [
    file.gridtype, file.nx, file.ny, file.size, file.theta, file.reflect[0], file.reflect[1],
    file.canvasx, file.canvasy, file.centerN, file.centerN0, ...file.sudoku,
    'Title: ' + (file.title || '').replace(/,/g, '%2C'),
    'Author: ' + (file.author || '').replace(/,/g, '%2C'),
    file.source || '', escapeField(file.rules || ''), file.drawEdges ? 'ON' : 'OFF', 'false',
    await deflate(JSON.stringify(file.backdrop || { url: null, x: 0, y: 0, opacity: 100, foreground: true, mask_white: true })),
  ].join(',');
}

export async function encode(file) {
  const cells = file.cells.map((c, i) => (i ? c - file.cells[i - 1] : c));
  const rec = [
    await headRecord(file),
    JSON.stringify(file.space),
    JSON.stringify(file.mode),
    writeLayer(file.q),
    writeLayer(file.a),
    JSON.stringify(cells),
    JSON.stringify(file.tabs),
    JSON.stringify(file.answerSettings || {}),
    '"x"', '"x"',
    JSON.stringify(file.version),
    JSON.stringify(file.mode),
    '"x"',
    file.customColors ? '1' : '0',
    writeLayer(file.qColor),
    writeLayer(file.aColor),
    '{}',
    '[]',
    '',
  ];
  rec[16] = JSON.stringify(file.orSettings || {});
  rec[17] = JSON.stringify(file.tags || []);
  rec[18] = escapeField(file.message || '');
  return 'm=edit&p=' + (await pack(rec));
}

async function pack(rec) {
  let text = rec.join('\n');
  for (const [from, to] of SUBS) text = text.split(from).join(to);
  return deflate(text);
}

/**
 * Encode a solving link: the problem layer only, plus the answer for checking.
 * `answer` is the canonical answer (see legacy/solution.js); omit it for no check.
 * `contest` marks the link for contest mode, which Penpa and this editor open with undo and sharing off.
 */
export async function encodeSolve(file, answer, { contest = false } = {}) {
  const head = (await headRecord(file)).split(',');
  head[20] = String(Array.isArray(answer) && !!file.multisolution);
  const cells = file.cells.map((c, i) => (i ? c - file.cells[i - 1] : c));
  const a = file.mode.pu_a;
  const rec = [
    head.join(','), JSON.stringify(file.space),
    [JSON.stringify(file.mode.grid), JSON.stringify(a.edit_mode), JSON.stringify(a[a.edit_mode])].join('~'),
    writeLayer(file.q), '', JSON.stringify(cells), JSON.stringify(file.tabs), JSON.stringify(file.answerSettings || {}),
    '"x"', contest ? '"comp"' : '"x"', JSON.stringify(file.version), JSON.stringify(file.mode), '"x"', file.customColors ? '1' : '0',
    writeLayer(file.qColor), 'x', JSON.stringify(file.orSettings || {}), JSON.stringify(file.tags || []),
    answer && file.message ? escapeField(file.message) : 'false',
  ];
  const link = 'm=solve&p=' + (await pack(rec));
  return answer ? link + '&a=' + (await deflate(JSON.stringify(answer))) : link;
}

/** A solving link that plays back a recorded solve: entries as in model/replay.js, plus the solver's name and time. */
export async function encodeReplay(file, { entries, solver, time }) {
  const link = await encodeSolve(file, null);
  return link + '&q=' + (await deflate(JSON.stringify({ sname: solver || '', stime: time || '' }))) + '&r=' + (await deflate(JSON.stringify(entries)));
}
