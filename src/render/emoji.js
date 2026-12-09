// Hand-made exceptions to the ported shapes. glyphs.js and board_glyphs.js are regenerated
// from Penpa, so what is deliberately drawn otherwise lives here and is patched onto them.
//
// Sun and moon: the bulb and the bombs are emoji. Penpa squeezes them into a maximum width
// and sets them by the text baseline, which leaves them off-centre and misshapen; here each
// is centred by the ink it actually draws and keeps its proportions, and the two bombs stand
// apart, top left and bottom right.
//
// Math signs: Penpa sets each as a character, some full-width and some not, in whichever
// font was last in use, so weights and sizes differ from sign to sign and from machine to
// machine. Here all ten are drawn as strokes of one weight.

import { Glyphs } from './glyphs.js';
import { BOARD_GLYPHS } from './board_glyphs.js';

function emoji(ctx, ch, x, y, px) {
  ctx.save();
  ctx.font = `${px}px sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000';
  const m = ctx.measureText(ch);
  if (Number.isFinite(m.actualBoundingBoxAscent) && m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0) {
    ctx.fillText(ch, x + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  } else {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, y);
  }
  ctx.restore();
}

/** One of ∞ + − × ∗ ÷ = ≠ ≤ ≥ (Penpa's numbers 1…9, 0), centred on (x, y) in the colour set for text. */
function sign(ctx, num, x, y, s) {
  const w = 0.25 * s, d = 0.19 * s;
  const lines = (...segs) => { ctx.beginPath(); for (const [x1, y1, x2, y2] of segs) { ctx.moveTo(x + x1, y + y1); ctx.lineTo(x + x2, y + y2); } ctx.stroke(); };
  const dot = (dy) => { ctx.beginPath(); ctx.arc(x, y + dy, 0.05 * s, 0, 2 * Math.PI); ctx.fill(); };
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = Math.max(1, 0.065 * s); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
  switch (num) {
    case 1: { // a lemniscate
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) { const t = (i / 48) * 2 * Math.PI, q = 1 + Math.sin(t) ** 2, px = x + 0.34 * s * Math.cos(t) / q, py = y + 0.34 * s * Math.sin(t) * Math.cos(t) / q; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.closePath(); ctx.stroke();
      break;
    }
    case 2: lines([-w, 0, w, 0], [0, -w, 0, w]); break;
    case 3: lines([-w, 0, w, 0]); break;
    case 4: lines([-d, -d, d, d], [-d, d, d, -d]); break;
    case 5: lines([0, -w, 0, w], [-0.866 * w, -0.5 * w, 0.866 * w, 0.5 * w], [-0.866 * w, 0.5 * w, 0.866 * w, -0.5 * w]); break;
    case 6: lines([-w, 0, w, 0]); dot(-0.18 * s); dot(0.18 * s); break;
    case 7: lines([-w, -0.09 * s, w, -0.09 * s], [-w, 0.09 * s, w, 0.09 * s]); break;
    case 8: lines([-w, -0.09 * s, w, -0.09 * s], [-w, 0.09 * s, w, 0.09 * s], [-0.1 * s, 0.25 * s, 0.1 * s, -0.25 * s]); break;
    case 9: case 0: { // ≤ and ≥: an angle over a bar
      const k = num === 9 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(x + k * w, y - 0.27 * s); ctx.lineTo(x - k * w, y - 0.07 * s); ctx.lineTo(x + k * w, y + 0.13 * s); ctx.stroke();
      lines([-w, 0.27 * s, w, 0.27 * s]);
      break;
    }
  }
  ctx.restore();
}

// Each board's class may carry its own copy of a drawing method; patch every copy.
for (const cls of [Glyphs, ...Object.values(BOARD_GLYPHS)]) {
  const proto = cls.prototype;
  if (Object.hasOwn(proto, 'draw_sun_moon')) {
    const ported = proto.draw_sun_moon;
    proto.draw_sun_moon = function draw_sun_moon(ctx, num, x, y, ...rest) {
      const s = this.size;
      if (num === 3) emoji(ctx, '💡', x, y, 0.8 * s);
      else if (num === 4) emoji(ctx, '💣', x, y, 0.8 * s);
      else if (num === 5) { emoji(ctx, '💣', x - 0.18 * s, y - 0.18 * s, 0.55 * s); emoji(ctx, '💣', x + 0.18 * s, y + 0.18 * s, 0.55 * s); } // their boxes overlap; the bombs, round in a square, do not
      else ported.call(this, ctx, num, x, y, ...rest);
    };
  }
  if (Object.hasOwn(proto, 'draw_math')) {
    proto.draw_math = function draw_math(ctx, num, x, y) { sign(ctx, num, x, y - 0.05 * this.size, this.size); }; // callers pass a point lowered for text
  }
}
