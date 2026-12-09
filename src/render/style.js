// Drawing styles: the numbered line, surface, text and shape styles that
// Penpa data refers to. Numbers are part of the file format; do not renumber.

export const Color = {
  BLACK: '#000000', BLACK_LIGHT: '#232323', BLUE: '#0000ff', BLUE_DARK_VERY: '#00008b', BLUE_LIGHT: '#187bcd',
  BLUE_LIGHT_VERY: '#c0e0ff', BLUE_SKY: '#3085d6', BROWN_LIGHT: '#eecab1', GREEN: '#208020', GREEN_LIGHT: '#4c9900',
  GREEN_LIGHT_VERY: '#b3ffb3', GREY: '#999999', GREY_DARK: '#777777', GREY_DARK_LIGHT: '#b3b3b3',
  GREY_DARK_VERY: '#444444', GREY_LIGHT: '#cccccc', GREY_LIGHT_VERY: '#f0f0f0', ORANGE_LIGHT: '#ffcc80',
  ORANGE_TRANSPARENT: 'rgba(255, 103, 0, 0.6)', PINK_LIGHT: '#ffb3ff', PURPLE_LIGHT: '#cc99ff', RED: '#ff0000',
  RED_LIGHT: '#ffa3a3', RED_TRANSPARENT: 'rgba(255, 0, 0, 0.7)', BLUE_TRANSPARENT: 'rgba(40, 90, 255, 0.7)',
  TRANSPARENTBLACK: 'rgba(0, 0, 0, 0)', TRANSPARENTWHITE: 'rgba(255, 255, 255, 0)', WHITE: '#ffffff', YELLOW: '#ffffa3',
};
const C = Color, NONE = C.TRANSPARENTWHITE;

/** Surface style → fill colour. */
export const SURFACE = {
  0: NONE, 1: C.GREY_DARK_VERY, 2: C.GREEN_LIGHT_VERY, 3: C.GREY_LIGHT, 4: C.BLACK, 5: C.BLUE_LIGHT_VERY,
  6: C.RED_LIGHT, 7: C.YELLOW, 8: C.GREY, 9: C.PINK_LIGHT, 10: C.ORANGE_LIGHT, 11: C.PURPLE_LIGHT,
  12: C.BROWN_LIGHT, 13: C.ORANGE_TRANSPARENT, 99: C.GREY_LIGHT_VERY, 100: C.RED_LIGHT,
};

// Line style → [colour, width, cap, dash on, dash off]. Dash lengths are in cells;
// a width of 'fat' means 10% of the cell size, truncated. `tint` styles take a custom colour.
const LINE = {
  0: [NONE, 0], 1: [C.BLACK, 0.8], 2: [C.BLACK, 3, 'round'], 21: [C.BLACK, 5, 'round'], 3: [C.GREEN, 3, 'round'],
  4: [C.BLACK, 2, 'round'], 5: [C.GREY, 3, 'round'], 6: [C.GREY, 12], 7: [C.GREY_DARK, 1, 'round'],
  107: [C.GREY_DARK, 1, 'round'], 8: [C.RED, 3], 9: [C.BLUE_LIGHT, 3], 10: [C.BLACK, 1, 'round', 0.1, 0.1],
  110: [C.BLACK, 1, 'round', 0.08, 0.1], 11: [C.BLACK, 1, 'square', 0.06, 0.14], 12: [C.GREY_DARK_VERY, 1, 'square', 0.06, 0.14],
  13: [C.BLACK, 'fat', 'square', 0.04, 0.21], 14: [C.GREY_DARK, 2, 'square', 0.11, 0.14],
  15: [C.GREY_DARK, 1, 'round', 0.1, 0.1], 115: [C.GREY_DARK, 1, 'round', 0.08, 0.1], 16: [C.BLACK, 1, 'round'],
  116: [C.BLACK, 1, 'round'], 17: [C.BLACK, 'fat', 'square', 0.12, 0.13], 20: [C.WHITE, 1], 30: [C.GREEN, 3, 'round'],
  40: [C.GREY, 2], 80: [C.BLACK, 1, 'round'], 98: [C.GREEN, 1], 99: [C.RED, 2], 100: [C.RED, 2.5],
  101: [C.RED_TRANSPARENT, 2],
};
const LINE_TINT = new Set([110, 15, 115, 16, 116]);

// Text style → [fill, stroke, stroke width].
const FONT = {
  0: [NONE, C.BLACK, 0.5], 1: [C.BLACK, NONE], 2: [C.GREEN_LIGHT, NONE], 3: [C.GREY, NONE], 4: [C.WHITE, NONE],
  5: [C.BLACK, C.WHITE, 2], 6: [C.BLACK, NONE, 2], 7: [C.WHITE, NONE], 8: [C.BLUE_LIGHT, NONE], 9: [C.BLUE, NONE],
  10: [C.RED, NONE], 11: [C.WHITE, NONE],
};

// Shape style → [fill, stroke, width, tint target, dashed]. Tint target says which
// of fill/stroke a custom colour replaces: 'f', 's' or 'fs'.
const T = C.TRANSPARENTBLACK;
const CIRCLE = {
  1: [C.WHITE, C.BLACK, 1, 'f'], 2: [C.BLACK, C.BLACK, 1, 'fs'], 3: [C.GREY_LIGHT, T, 1, 'f'],
  4: [NONE, C.BLACK, 1, 's', true], 5: [C.GREY_LIGHT, C.BLACK, 1, 'f'], 6: [C.WHITE, C.GREY, 2, 'f'],
  7: [C.WHITE, NONE, 1, 'f'], 8: [C.WHITE, C.BLACK, 2, 'f'], 9: [C.GREY_LIGHT, C.BLACK, 2, 'f'],
  10: [C.WHITE, C.BLACK, 2, 's'], 11: [C.RED, C.RED, 1, ''], 12: [C.GREEN, C.GREEN, 1, ''], 13: [NONE, C.BLACK, 1, 's'],
};

const tinted = (c) => c !== undefined && c !== null && c !== 'none';

/** Applies numbered styles to a canvas context for a given cell size. */
export class Styles {
  constructor(size, options = {}) {
    this.size = size;
    this.outlineText = !!options.outlineText;
  }

  surface(ctx, type) {
    ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.lineCap = 'square'; ctx.lineWidth = 0.5;
    if (SURFACE[type] !== undefined) ctx.fillStyle = SURFACE[type];
    ctx.strokeStyle = ctx.fillStyle;
  }

  line(ctx, type, tint) {
    const [color, width, cap = 'square', on, off] = LINE[type] || [C.BLACK, 2];
    ctx.setLineDash(on ? [on * this.size, off * this.size] : []);
    ctx.lineDashOffset = on ? on * this.size * 0.5 : 0;
    ctx.lineCap = cap;
    ctx.strokeStyle = LINE_TINT.has(type) && tinted(tint) ? tint : color;
    ctx.lineWidth = width === 'fat' ? (this.size * 0.1) | 0 : width;
  }

  font(ctx, size, type, tint) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.setLineDash([]);
    ctx.font = size + 'px Helvetica,Arial';
    const f = FONT[type];
    if (f) {
      ctx.fillStyle = type === 1 && tinted(tint) ? tint : f[0];
      ctx.strokeStyle = f[1];
      if (f[2]) ctx.lineWidth = f[2];
    }
    if (this.outlineText) ctx.strokeStyle = C.WHITE;
  }

  circle(ctx, num, tint) {
    ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.lineCap = 'butt';
    const s = CIRCLE[num] || [NONE, NONE, 1, ''];
    ctx.fillStyle = s[0]; ctx.strokeStyle = s[1]; ctx.lineWidth = s[2];
    if (s[4]) ctx.setLineDash([4, 4]);
    if (tinted(tint)) {
      if (s[3].includes('f')) ctx.fillStyle = tint;
      if (s[3].includes('s')) ctx.strokeStyle = tint;
    }
  }
}

/** Stroke-then-fill text, vertically centred on y the way Penpa centres it. */
export function text(ctx, str, x, y, width = 1e4) {
  const fontsize = parseFloat(ctx.font.split('px')[0]);
  ctx.strokeText(str, x, y + 0.28 * fontsize, width);
  ctx.fillText(str, x, y + 0.28 * fontsize, width);
}

/**
 * Trace an arrow outline from (x1,y1) to (x2,y2). `control` is a flat list of
 * (along, across) offsets for one side; negative `along` counts back from the tip.
 */
export function arrow(ctx, x1, y1, x2, y2, control) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), sin = dy / len, cos = dx / len;
  const a = [0, 0];
  for (let i = 0; i < control.length; i += 2) a.push(control[i] < 0 ? len + control[i] : control[i], control[i + 1]);
  a.push(len, 0);
  for (let i = control.length; i > 0; i -= 2) a.push(control[i - 2] < 0 ? len + control[i - 2] : control[i - 2], -control[i - 1]);
  a.push(0, 0);
  for (let i = 0; i < a.length; i += 2) {
    const x = a[i] * cos - a[i + 1] * sin + x1, y = a[i] * sin + a[i + 1] * cos + y1;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
}
