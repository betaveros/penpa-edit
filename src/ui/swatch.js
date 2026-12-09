// Small canvas previews: what a style, a shape variant or a tab slot will draw.
// Every Style button is one of these, so no tool needs letter codes for its styles.

import { Styles, SURFACE, Color, text } from '../render/style.js';
import { SEGMENTS, SEGMENT, isDigital } from '../editor/modes.js';
import { Glyphs } from '../render/glyphs.js';
import { BOARD_GLYPHS } from '../render/board_glyphs.js';
import '../render/emoji.js';
import { boardOf } from '../editor/boards.js';

// Shapes are previewed as the current board draws them.
let boardType = 'square';
export function setBoard(type) { boardType = type; }
// Some boards nudge a glyph by the shape of its cell; previews stand in a four-sided one.
const ANY_CELL = new Proxy({}, { get: () => ({ surround: [0, 1, 2, 3], type2: 0 }) });
function glyphs(size) {
  const g = new (BOARD_GLYPHS[boardType] || Glyphs)({ size, theta: 0, reflect: [1, 1], version: [9, 9, 9] }, new Styles(size));
  g.point = ANY_CELL;
  return g;
}

const SIZE = 26; // css px
const DISC = { 5: 7, 6: 1, 7: 2, 11: 11 };

function canvas(w = SIZE, h = SIZE) {
  const c = document.createElement('canvas'), dpr = window.devicePixelRatio || 1;
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  c.style.width = w + 'px'; c.style.height = h + 'px';
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.fillStyle = Color.WHITE; ctx.fillRect(0, 0, w, h);
  return [c, ctx];
}

/** Does the shape draw anything for this variant? Used to hide empty variants. */
const drawn = new Map();
export function shapeDraws(name, value) {
  const key = boardType + '|' + name + '|' + JSON.stringify(value);
  if (!drawn.has(key)) {
    const c = document.createElement('canvas');
    c.width = c.height = 24;
    const ctx = c.getContext('2d');
    try { glyphs(20).draw(ctx, 12, 12, value, name, undefined, 0); } catch { /* unknown variant */ }
    drawn.set(key, ctx.getImageData(0, 0, 24, 24).data.some((v, i) => i % 4 === 3 && v > 0));
  }
  return drawn.get(key);
}

export function shapeValue(name, variant) {
  if (isDigital(name)) return variant === SEGMENT ? [0, 0, 0, 1, 0, 0, 0] : SEGMENTS[variant];
  const parts = boardOf(boardType).parts[name];
  if (!parts) return variant;
  const flags = new Array(parts).fill(0);
  flags[variant - 1] = 1;
  return flags;
}

// How a shape sits in a swatch, measured once: drawn large on an empty canvas to find what it covers.
// A shape that spills out of its cell (a three-cell frame, a dartboard) is drawn smaller and centred
// so that all of it shows; one drawn only in white gets a grey ground to be seen against.
const fits = new Map();
function fitOf(name, value, box, fill = false) {
  const id = [boardType, name, JSON.stringify(value), box, fill].join('|');
  if (!fits.has(id)) {
    const span = Math.ceil(box * 9), c = document.createElement('canvas'), m = span / 2;
    c.width = c.height = span;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    try { glyphs(box * 0.86).draw(ctx, m, m, value, name, undefined, 0); } catch { /* not drawn on this board */ }
    const px = ctx.getImageData(0, 0, span, span).data;
    let x0 = span, y0 = span, x1 = -1, y1 = -1, dark = false;
    for (let y = 0; y < span; y++) for (let x = 0; x < span; x++) {
      const at = 4 * (y * span + x);
      if (px[at + 3] < 24) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (px[at] + px[at + 1] + px[at + 2] < 690) dark = true;
    }
    const half = box / 2, spills = x1 >= 0 && (x0 < m - half - 0.5 || x1 > m + half + 0.5 || y0 < m - half - 0.5 || y1 > m + half + 0.5);
    // `fill`: sized so that what is drawn fills the box, whether that means smaller or larger.
    const moved = (spills || fill) && x1 >= 0, room = (box - 2) / Math.max(x1 - x0 + 1, y1 - y0 + 1);
    const scale = !moved ? 1 : fill ? Math.min(3, room) : Math.min(1, room);
    fits.set(id, { scale, ox: moved ? (x0 + x1 + 1) / 2 - m : 0, oy: moved ? (y0 + y1 + 1) / 2 - m : 0, white: x1 >= 0 && !dark });
  }
  return fits.get(id);
}
/** Draw a shape into a box centred on (cx, cy), whole. Returns whether it is white only. */
function drawFitted(ctx, name, value, cx, cy, box, fill = false, scale = null) {
  const fit = fitOf(name, value, box, fill), k = scale ?? fit.scale; // `scale`: one size for several shapes drawn together
  try { glyphs(box * 0.86 * k).draw(ctx, cx - fit.ox * k, cy - fit.oy * k, value, name, undefined, 0); } catch { /* not drawn on this board */ }
  return fit.white;
}
const GROUND = '#9aa0a8'; // behind shapes that are white only
/** Is this variant drawn in white only? Its button is then grey all over (style.css, .ground), so the grey reads as ground and not as part of the shape. */
export function shapeIsWhite(name, variant) { return fitOf(name, shapeValue(name, variant), SIZE).white; }

export function shapeSwatch(name, variant) {
  const value = shapeValue(name, variant), [c, ctx] = canvas();
  if (fitOf(name, value, SIZE).white) { ctx.fillStyle = GROUND; ctx.fillRect(0, 0, SIZE, SIZE); }
  drawFitted(ctx, name, value, SIZE / 2, SIZE / 2, SIZE);
  return c;
}

// Where several small shapes share a swatch, as the numbers of a Tapa clue share a cell.
const SPOTS = { 1: [[0.5, 0.5, 1]], 2: [[0.29, 0.31, 0.56], [0.71, 0.69, 0.56]], 3: [[0.27, 0.28, 0.52], [0.73, 0.28, 0.52], [0.5, 0.74, 0.52]],
  4: [[0.27, 0.27, 0.5], [0.73, 0.27, 0.5], [0.27, 0.73, 0.5], [0.73, 0.73, 0.5]] };
/**
 * The picture that stands for a whole family of shapes: the variants listed, sharing the swatch
 * (though a click places only one), or for a shape made of parts, all its parts at once.
 */
export function familySwatch(name, variants) {
  // Drawn on nothing, so that the tab's own colour shows behind it...
  const [c, ctx] = canvas(), parts = boardOf(boardType).parts[name];
  ctx.clearRect(0, 0, SIZE, SIZE);
  if (variants.value) drawFitted(ctx, name, variants.value, SIZE / 2, SIZE / 2, SIZE);
  else if (parts) drawFitted(ctx, name, new Array(parts).fill(1), SIZE / 2, SIZE / 2, SIZE);
  else {
    const spots = SPOTS[variants.length] || SPOTS[1];
    // Sharing the button, they are drawn as large as their spots allow, all at one scale so that their strokes match.
    const shown = variants.slice(0, spots.length), many = shown.length > 1;
    const scale = many ? Math.min(...shown.map((v, i) => fitOf(name, v, SIZE * spots[i][2], true).scale)) : null;
    shown.forEach((v, i) => { const [x, y, k] = spots[i]; drawFitted(ctx, name, v, x * SIZE, y * SIZE, SIZE * k, many, scale); });
  }
  // ...unless it would be lost there: grey behind a drawing all in white, white behind one with much light grey in it.
  // Light grey held inside a dark outline shows well enough on a tab; light grey lying open does not.
  const w = c.width, h = c.height, px = ctx.getImageData(0, 0, w, h).data, kind = new Uint8Array(w * h); // 1 dark, 2 white, 3 light grey
  let ink = 0, white = 0;
  for (let i = 0; i < w * h; i++) {
    if (px[4 * i + 3] < 128) continue;
    const r = px[4 * i], g = px[4 * i + 1], b = px[4 * i + 2], light = 0.299 * r + 0.587 * g + 0.114 * b;
    ink++;
    if (light >= 245) { white++; kind[i] = 2; } else kind[i] = light >= 190 && Math.max(r, g, b) - Math.min(r, g, b) < 30 ? 3 : 1;
  }
  const near = Math.round(3 * w / SIZE);
  let open = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (kind[y * w + x] !== 3) continue;
    let held = false;
    for (let dy = -near; dy <= near && !held; dy++) for (let dx = -near; dx <= near && !held; dx++) {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < w && Y < h && kind[Y * w + X] === 1) held = true;
    }
    if (!held) open++;
  }
  const behind = ink && white === ink ? GROUND : open >= 0.15 * ink ? Color.WHITE : null;
  if (behind) { ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = behind; ctx.fillRect(0, 0, SIZE, SIZE); }
  return c;
}

/** Preview of numbered style `n` for a tool. */
export function styleSwatch(toolId, n) {
  const [c, ctx] = canvas(), style = new Styles(SIZE), m = SIZE / 2;
  if (toolId === 'surface' || toolId === 'multicolor') {
    ctx.fillStyle = SURFACE[n]; ctx.fillRect(0, 0, SIZE, SIZE);
  } else if (toolId === 'number' || toolId === 'sudoku') {
    if (n === 4 || n === 7) { ctx.fillStyle = Color.GREY_LIGHT; ctx.fillRect(0, 0, SIZE, SIZE); }
    if (n === 5) { ctx.fillStyle = Color.GREY_LIGHT; ctx.fillRect(0, 0, SIZE, SIZE); ctx.fillStyle = Color.WHITE; ctx.fillRect(5, 4, SIZE - 10, SIZE - 8); }
    if (DISC[n] && n !== 5) { style.circle(ctx, DISC[n]); ctx.beginPath(); ctx.arc(m, m, SIZE * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    style.font(ctx, SIZE * 0.7, n);
    text(ctx, '1', m, m + 0.06 * SIZE);
  } else if (toolId === 'cage') {
    // Lower left, leaving the top right corner for the swatch's key digit.
    style.line(ctx, n);
    ctx.strokeRect(4, 10, SIZE - 14, SIZE - 14);
  } else {
    // Two thirds of the way down, for the same reason.
    style.line(ctx, n);
    const y = Math.round((SIZE * 2) / 3);
    const stroke = (at, x1 = 3, x2 = SIZE - 3) => { ctx.beginPath(); ctx.moveTo(x1, at); ctx.lineTo(x2, at); ctx.stroke(); };
    if (n === 30) { stroke(y - 3); stroke(y + 3); } else if (n === 40) stroke(y, 8, SIZE - 8); else stroke(y);
  }
  return c;
}

const TURN = { R: 0, UR: -1 / 4, U: -1 / 2, UL: -3 / 4, L: 1, DL: 3 / 4, D: 1 / 2, DR: 1 / 4 };
/** An "A" turned the way Number text will be, inside an arrow going the way a click turns it. */
export function orientationSwatch(id) {
  const [c, ctx] = canvas(), style = new Styles(SIZE), m = SIZE / 2, r = SIZE * 0.4;
  ctx.save();
  ctx.translate(m, m); ctx.rotate(TURN[id] * Math.PI); ctx.translate(-m, -m);
  style.font(ctx, SIZE * 0.46, 1);
  text(ctx, 'A', m, m + 0.03 * SIZE);
  ctx.restore();
  // Most of a circle, anticlockwise from the lower right, ending in a head.
  const from = 0.3 * Math.PI, to = -1.45 * Math.PI, hx = m + r * Math.cos(to), hy = m + r * Math.sin(to);
  ctx.strokeStyle = ctx.fillStyle = '#2f7de1'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(m, m, r, from, to, true); ctx.stroke();
  const dir = to - Math.PI / 2; // the way the arc is travelling where it ends
  ctx.beginPath();
  ctx.moveTo(hx + 4 * Math.cos(dir), hy + 4 * Math.sin(dir));
  ctx.lineTo(hx + 3 * Math.cos(dir + 2.2), hy + 3 * Math.sin(dir + 2.2));
  ctx.lineTo(hx + 3 * Math.cos(dir - 2.2), hy + 3 * Math.sin(dir - 2.2));
  ctx.closePath(); ctx.fill();
  return c;
}

/** Black or white, whichever reads better on this style's swatch: the ink for its key digit. */
export function keyInk(toolId, n) {
  if (toolId !== 'surface' && toolId !== 'multicolor') return '#000'; // other swatches are drawn on white
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillStyle = SURFACE[n]; // the canvas turns any colour notation into #rrggbb or rgba()
  const c = ctx.fillStyle, rgb = c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) > (luminance + 0.05) / 0.05 ? '#fff' : '#000'; // the higher contrast ratio wins
}
