# One-off: lift Penpa's symbol-drawing methods into an ES module.
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re
P = PENPA_JS
sq = open(P + 'class_square.js').read().split('\n')
body = sq[839-1:864] + [''] + sq[1943-1:4211]   # draw_polygon, draw_rectbar + draw_symbol_select_ccolor..draw_polyhex
src = '\n'.join(body)
src = src.replace('draw_symbol_select_ccolor(ctx, x, y, num, sym, i, ccolor)', 'draw(ctx, x, y, num, sym, ccolor)')
for a, b in [('pu.size', 'this.size'), ('pu.theta', 'this.theta'), ('pu.reflect', 'this.reflect'),
             ('pu.version_ge(', 'this.version_ge('), ('set_circle_style(', 'this.style.circle('),
             ('set_line_style(', 'this.style.line('), ('set_font_style(', 'this.style.font('),
             ('set_surface_style(', 'this.style.surface('), ('ctx.text(', 'text(ctx, '), ('ctx.arrow(', 'arrow(ctx, ')]:
    src = src.replace(a, b)
assert 'pu.' not in re.sub(r'[a-z]pu\.', '', src), re.findall(r'.{20}\bpu\..{20}', src)[:5]
head = '''// Symbol ("Shape") glyphs.
//
// PORTED, not rewritten: the method bodies below are lifted from Penpa+
// (docs/js/class_square.js, MIT, (c) Opt-Pan and Swaroop Guggilam) by
// tools/port_glyphs.py with only mechanical renames, so that every shape
// renders exactly as it does in Penpa. Regenerate rather than hand-edit.

import { Color, text, arrow } from './style.js';

export class Glyphs {
  /** @param view {size, theta, reflect, version} @param style Styles */
  constructor(view, style) {
    this.size = view.size; this.theta = view.theta; this.reflect = view.reflect;
    this.version = view.version; this.style = style;
  }
  version_ge(a, b, c) {
    const v = this.version;
    return v[0] > a || (v[0] === a && (v[1] > b || (v[1] === b && v[2] >= c)));
  }
  version_lt(a, b, c) { return !this.version_ge(a, b, c); }
  rotate_theta(th, sign = 1) {
    th = th + sign * this.theta;
    if (this.reflect[0] === -1) th = (180 - th + 360) % 360;
    if (this.reflect[1] === -1) th = (360 - th + 360) % 360;
    return (th / 180) * Math.PI;
  }

'''
open(ROOT + '/src/render/glyphs.js', 'w').write(head + src + '\n}\n')
