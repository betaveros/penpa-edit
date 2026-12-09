# One-off: lift the symbol-drawing methods that Penpa's non-square board classes
# override, as subclasses of Glyphs (which holds the square board's versions).
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re
P = PENPA_JS
BOARD_LEVEL = {'draw', 'draw_lattice', 'draw_squareframe', 'draw_thermo', 'draw_nobulbthermo', 'draw_arrowsp', 'draw_direction',
               'draw_line', 'draw_wall', 'draw_symbol', 'draw_number', 'draw_numbercircle', 'draw_numbercircle_iso',
               'draw_symbol_select', 'draw_number_circle', 'draw_freecircle', 'draw_frame', 'draw_sudokugrid', 'draw_N', 'draw_Z', 'draw_kakurogrid'}

def split_classes(fn):
    src = open(P + fn).read(); out = {}
    for m in re.finditer(r'^class (\w+)(?: extends (\w+))? \{$', src, re.M):
        name, base = m.group(1), m.group(2); methods = {}; pos = m.end()
        while True:
            mm = re.compile(r'^    (\w+)\((.*)\) \{.*$', re.M).search(src, pos)
            nxt = re.compile(r'^\}$', re.M).search(src, pos)
            if not mm or (nxt and nxt.start() < mm.start()): break
            end = re.compile(r'^    \}$', re.M).search(src, mm.end()).end()
            methods[mm.group(1)] = src[mm.start():end]; pos = end
        out[name] = (base, methods)
    return out

def port(t):
    t = re.sub(r'draw_symbol_select_ccolor\(ctx, x, y, num, sym, (\w+), ccolor\)', r'draw(ctx, x, y, num, sym, ccolor, \1)', t)
    for a, b in [('pu.size', 'this.size'), ('pu.theta', 'this.theta'), ('pu.reflect', 'this.reflect'),
                 ('pu.version_ge(', 'this.version_ge('), ('set_circle_style(', 'this.style.circle('),
                 ('set_line_style(', 'this.style.line('), ('set_font_style(', 'this.style.font('),
                 ('set_surface_style(', 'this.style.surface('), ('ctx.text(', 'text(ctx, '), ('ctx.arrow(', 'arrow(ctx, ')]:
        t = t.replace(a, b)
    return t
norm = lambda t: re.sub(r'\s+', ' ', t)

classes = {}
for fn in ['class_square.js', 'class_hex.js', 'class_tri.js', 'class_pyramid.js', 'class_uniform.js']:
    classes.update(split_classes(fn))
have = {'Puzzle_square': {k: norm(port(v)) for k, v in classes['Puzzle_square'][1].items() if (k.startswith('draw') or k == 'rotate_theta') and k not in BOARD_LEVEL}}
have['Puzzle_square']['draw'] = have['Puzzle_square'].pop('draw_symbol_select_ccolor')
glyph_parent = {}   # which emitted class each one extends; chosen to minimise what has to be repeated
def lookup(cls, m):
    while cls:
        if m in have[cls]: return have[cls][m]
        cls = glyph_parent.get(cls)
    return None
out = ['''// Symbol glyphs as they differ on non-square boards.
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_hex.js, class_tri.js,
// class_pyramid.js, class_uniform.js; MIT, (c) Opt-Pan and Swaroop Guggilam) by
// tools/port_board_glyphs.py with only mechanical renames. Each class holds just
// the methods its board draws differently from the class it extends (sizes that
// fit the cell, six directions instead of four or eight, and so on).
// Regenerate rather than hand-edit.

import { Color, text, arrow } from './style.js';
import { Glyphs } from './glyphs.js';
''']
names = {}
for cls in ['Puzzle_hex', 'Puzzle_tri', 'Puzzle_pyramid', 'Puzzle_truncated_square', 'Puzzle_tetrakis_square', 'Puzzle_snub_square',
            'Puzzle_cairo_pentagonal', 'Puzzle_iso', 'Puzzle_rhombitrihexagonal', 'Puzzle_deltoidal_trihexagonal', 'Puzzle_penrose_P3']:
    base, methods = classes[cls]
    mine = {}
    chain = [cls]
    while classes[chain[-1]][0] != 'Puzzle': chain.append(classes[chain[-1]][0])
    resolved = {}
    for c in reversed(chain): resolved.update(classes[c][1])   # own methods and those Penpa inherits
    for m, text_ in resolved.items():
        if not (m.startswith('draw') or m == 'rotate_theta') or m in BOARD_LEVEL: continue
        mine['draw' if m == 'draw_symbol_select_ccolor' else m] = port(text_)
    def needed(parent):
        glyph_parent[cls] = parent
        return {k: t for k, t in mine.items() if norm(t) != lookup(parent, k)}
    best = min(['Puzzle_square'] + list(names), key=lambda p: sum(t.count('\n') for t in needed(p).values()))
    body = needed(best)
    have[cls] = {k: norm(t) for k, t in body.items()}
    # A method the chosen parent has but Penpa's class lacks must not leak in: Penpa fails on it, and so do we.
    inherited = set(); c = best
    while c: inherited |= set(have[c]); c = glyph_parent.get(c)
    for m in sorted(inherited - set(mine)):
        if m.startswith('draw_') and 'not drawn on this board' not in (lookup(best, m) or ''):
            body[m] = '    %s() { throw new TypeError("not drawn on this board"); }' % m
            have[cls][m] = norm(body[m])
    short = 'Glyphs_' + cls[len('Puzzle_'):]
    out.append('class %s extends %s {\n%s\n}\n' % (short, names.get(best, 'Glyphs'), '\n\n'.join(body.values())))
    names[cls] = short
out.append('/** Glyph class by board type; boards not listed draw as the square board does. */')
out.append('export const BOARD_GLYPHS = { %s };\n' % ', '.join('%s: %s' % (c[len('Puzzle_'):], n) for c, n in names.items()))
text_ = '\n'.join(out)
open(ROOT + '/src/render/board_glyphs.js', 'w').write(text_)
left = set(re.findall(r'\bpu\.\w+|UserSettings\.\w+|document\.\w+', text_)); print('LEFT', left)
print(sorted(set(re.findall(r'this\.(\w+)', text_)) - set(re.findall(r'^    (\w+)\(', text_, re.M))))
