// How each kind of board is drawn, where boards differ: the order of the
// drawing passes, the weight of thermometers and arrows, and the sizes and
// positions of numbers. The values are Penpa's, so a puzzle looks the same in
// both. The renderer reads these; it has no per-board branches of its own.

const R3 = Math.sqrt(3);

// ---- drawing order ------------------------------------------------------------

const SQUARE_ORDER = ['frameBold', 'surfaces', 'conflicts', 'symbols1', 'squareframes', 'thermos', 'sumArrows', 'walls',
  'directions', 'frame', 'polygons', 'lines', 'lattice', 'selection', 'numberDiscs', 'symbols2', 'cages', 'numbers'];
const HEX_ORDER = ['frameBold', 'surfaces', 'conflicts', 'squareframes', 'thermos', 'sumArrows', 'symbols1', 'walls',
  'frame', 'polygons', 'lines', 'directions', 'lattice', 'selection', 'symbols2', 'cages', 'numbers'];
// The tilings have no thermometers, arrows or walls, and put the outline on top of the lines.
const TILING_ORDER = ['surfaces', 'conflicts', 'symbols1', 'frame', 'polygons', 'lines', 'lattice', 'selection', 'frameBold',
  'symbols2', 'cages', 'numbers'];
const without = (list, ...drop) => list.filter((x) => !drop.includes(x));
const boldFirst = (list) => ['frameBold', ...without(list, 'frameBold')];

// ---- number-with-arrow layouts ----------------------------------------------------
// By direction in degrees: [text dx, text dy, arrow from, arrow to], in cells.

const mirror = ([tx, ty, [x1, y1], [x2, y2]]) => [-tx, ty, [-x1, y1], [-x2, y2]];
const reverse = ([tx, ty, from, to]) => [tx, ty, to, from];

/** Square boards: eight directions. */
function squareArrows(L) {
  const d = L * 0.35, out = {
    180: [0, 0.15, [L / 2, -0.3], [-L / 2, -0.3]],
    90: [-0.1, 0.05, [0.3, L / 2], [0.3, -L / 2]],
    45: [0.05, 0.15, [-d - 0.2, d - 0.2], [d - 0.2, -d - 0.2]],
    135: [-0.05, 0.15, [d + 0.2, d - 0.2], [-d + 0.2, -d - 0.2]],
  };
  out[0] = reverse(out[180]); out[270] = reverse(out[90]); out[225] = reverse(out[45]); out[315] = reverse(out[135]);
  return out;
}

/**
 * Boards with six directions; all twelve angles occur because the board can be turned by 30°.
 * o: steep/shallow = [text dx, text dy, [shift of the up-pointing arrow], [shift of the down-pointing one]],
 *    flat = [text dy, arrow y], upright = arrow x.
 */
function hexArrows(L, o) {
  const a = L / 4, b = (L * R3) / 4, [sx, sy, [s1x, s1y], [s2x, s2y]] = o.steep, [ux, uy, [p1x, p1y], [p2x, p2y]] = o.shallow;
  const out = {
    120: [-sx, sy, [a + s1x, b - s1y], [-a + s1x, -b - s1y]],
    300: [-sx, sy, [-a + s2x, -b - s2y], [a + s2x, b - s2y]],
    150: [-ux, uy, [b + p1x, a - p1y], [-b + p1x, -a - p1y]],
    330: [-ux, uy, [-b + p2x, -a - p2y], [b + p2x, a - p2y]],
    180: [0, o.flat[0], [L / 2, -o.flat[1]], [-L / 2, -o.flat[1]]],
    90: [-0.1, 0.05, [o.upright, L / 2], [o.upright, -L / 2]],
  };
  out[60] = mirror(out[120]); out[240] = mirror(out[300]); out[30] = mirror(out[150]); out[210] = mirror(out[330]);
  out[0] = reverse(out[180]); out[270] = reverse(out[90]);
  return out;
}

const EIGHT = { _0: 90, _1: 180, _2: 0, _3: 270, _4: 135, _5: 45, _6: 225, _7: 315 };
const SIX = { _0: 120, _1: 60, _2: 180, _3: 0, _4: 240, _5: 300 };
const SIX_ISO = { _0: 150, _1: 90, _2: 30, _3: 330, _4: 270, _5: 210 };
const HEX_SHIFTS = { steep: [0.1, 0.15, [0.15, 0.15], [0.2, 0.1]], shallow: [0, 0.15, [0.1, 0.2], [0.15, 0.15]], flat: [0.15, 0.3], upright: 0.25 };
const TRI_SHIFTS = { steep: [0.05, 0.05, [0.15, 0.1], [0.15, 0.1]], shallow: [0.05, 0.1, [0.05, 0.12], [0.05, 0.12]], flat: [0.1, 0.15], upright: 0.15 };

// ---- numbers ----------------------------------------------------------------------
// [disc radius, font size, baseline drop] for the one-value submodes, in cells.
// tapa: by how many values, [font size, [dx, dy] of each].

const TAPA = {
  1: [0.7, [[0, 0.06]]],
  2: [0.48, [[-0.16, -0.15], [0.18, 0.19]]],
  3: [0.45, [[-0.22, -0.14], [0.24, -0.05], [0, 0.3]]],
  4: [0.4, [[0, -0.22], [-0.26, 0.04], [0.26, 0.04], [0, 0.3]]],
};
const TAPA_TRI = {
  1: [0.4, [[0, 0.04]]],
  2: [0.3, [[-0.1, -0.1], [0.1, 0.1]]],
  3: [0.3, [[-0.12, -0.1], [0.12, -0.05], [0, 0.15]]],
  4: [0.25, [[0, -0.13], [-0.15, 0.02], [0.15, 0.02], [0, 0.17]]],
};

const FULL = {
  plain: [0.42, 0.7, 0.06], small: [0.17, 0.25, 0.02], medium: [0.25, 0.4, 0.03], big: [0.36, 0.6, 0.03],
  width: 0.8,
  arrow: { names: EIGHT, font: 0.7, width: { 90: 0.7, 270: 0.7, 0: 0.8, 180: 0.8, other: 0.7 }, head: 0.25, layouts: squareArrows(0.7) },
  tapaDisc: 0.44, tapa: TAPA,
  candidates: { disc: 0.42, one: 0.7, font: 0.3, gap: 0.28, drop: 0.02 },
  long: 0.5,
  slot: { square5: true, disc: 0.18, font: 0.32, width: 0.48 },
};
const HEX = {
  ...FULL,
  arrow: { names: SIX, font: 0.65, width: { other: 0.7 }, head: 0.25, layouts: hexArrows(0.7, HEX_SHIFTS) },
  candidates: { disc: 0.42, one: 0.7, font: 0.3, gap: 0.25, drop: 0.01 },
  slot: { disc: 0.15, font: 0.26, width: 0.3 },
};
const PYRAMID = {
  ...HEX,
  arrow: { ...HEX.arrow, font: 0.7, width: { other: 0.8 } },
  slot: { disc: 0.18, font: 0.32, width: 0.3 },
};
const TRI = {
  plain: [0.25, 0.4, 0.04], small: [0.17, 0.28, 0.02], medium: [0.2, 0.32, 0.02], big: [0.23, 0.36, 0.02],
  width: 0.8,
  arrow: { names: SIX, font: 0.4, disc: 0.42, width: { other: 0.7 }, head: 0.15, layouts: hexArrows(0.4, TRI_SHIFTS) },
  tapaDisc: 0.25, tapa: TAPA_TRI,
  candidates: { disc: 0.25, one: 0.4, font: 0.2, gap: 0.15, drop: 0.01 },
  long: 0.4,
  slot: { disc: 0.15, font: 0.25, width: null, leftIfLong: true },
};
const ISO = {
  ...HEX,
  plain: [0.41, 0.7, 0.06], big: [0.33, 0.55, 0.03],
  arrow: { ...HEX.arrow, names: SIX_ISO, disc: 0.42 },
  candidates: { ...HEX.candidates, disc: 0.41 },
  stackSmall: true,
};

// ---- the profiles ---------------------------------------------------------------

const SQUARE = {
  order: SQUARE_ORDER,
  squareFeatures: true,          // rotated text, quartered vertex clues, trimmed thermometers, backing discs drawn early
  frameWidth: 0.8, thermo: [0.4, 0.4], sumArrow: [0.25, 0.4], directionHead: 0.25, latticeDot: 2.1,
  flatEnds: [2, 3], numbers: FULL,   // flatEnds: point types at which a line gets a flat end (Penpa's own numbers)
};
const HEXAGON = { ...SQUARE, order: HEX_ORDER, squareFeatures: false, frameWidth: 0.5, sumArrow: [0.3, 0.4], flatEnds: [2, 3, 4], numbers: HEX };
const TILING = { ...HEXAGON, order: TILING_ORDER, flatEnds: [2, 3], numbers: FULL, guardGlyphs: true };

const PROFILES = {
  hex: HEXAGON,
  tri: { ...HEXAGON, order: without(HEX_ORDER, 'walls'), frameWidth: 0.4, thermo: [0.25, 0.27], sumArrow: [0.2, 0.23], directionHead: 0.2, latticeDot: 3, numbers: TRI },
  pyramid: { ...HEXAGON, frameWidth: 0.8, flatEnds: [], numbers: PYRAMID, latticeSkips: true },
  truncated_square: TILING,
  snub_square: TILING,
  rhombitrihexagonal: TILING,
  deltoidal_trihexagonal: TILING,
  penrose_P3: TILING,
  tetrakis_square: { ...TILING, order: boldFirst(TILING_ORDER) },
  cairo_pentagonal: { ...TILING, order: without(TILING_ORDER, 'cages') },
  iso: { ...TILING, order: boldFirst(TILING_ORDER), numbers: ISO, bendLines: true },
};

export const profileOf = (grid) => PROFILES[grid.type] || SQUARE;
