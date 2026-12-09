# One-off: lift the geometry half of Penpa's non-square board classes
# (point tables, hit kinds, arrow-key movement) into an ES module.
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re
P = PENPA_JS

def split_classes(fn):
    """{class: (extends, {method: text})} with methods found by brace matching."""
    src = open(P + fn).read()
    out = {}
    for m in re.finditer(r'^class (\w+)(?: extends (\w+))? \{$', src, re.M):
        name, base = m.group(1), m.group(2)
        i = m.end(); depth = 1; methods = {}
        pos = i
        # walk top-level members
        while True:
            mm = re.compile(r'^    (\w+)\((.*)\) \{$', re.M).search(src, pos)
            nxt = re.compile(r'^\}$', re.M).search(src, pos)
            if not mm or (nxt and nxt.start() < mm.start()): break
            end = re.compile(r'^    \}$', re.M).search(src, mm.end()).end()
            methods[mm.group(1)] = src[mm.start():end]
            pos = end
        out[name] = (base, methods)
    return out

def clean(t):
    t = re.sub(r'parse(?:Int|Float)\(document\.getElementById\("(\w+)"\)\.value, 10\)', r'INPUT.\1', t)
    t = re.sub(r'^\s*PenpaUI\.[^\n]*\n', '', t, flags=re.M)
    t = re.sub(r'^\s*document\.getElementById\("sub_lineE2_lb"\)[^\n]*\n', '', t, flags=re.M)
    t = t.replace('UserSettings.displaysize', 'this.size').replace('UserSettings.draw_edges', 'this.draw_edges')
    t = t.replace('UserSettings.', 'this.settings.')
    return t

BASE = ['fill_neighbors', 'fix_points', 'point_connect_corners', 'point_fillin_corners', 'distance_to_line',
        'between_points', 'create_corners', 'point_move', 'search_center', 'point_reflect_LR', 'point_reflect_UD',
        'point_usecheck', 'rotate_theta', 'rotate_grid']
cp = split_classes('class_p.js')
out = ['''// Geometry of Penpa's non-square boards.
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_p.js, class_hex.js,
// class_tri.js, class_pyramid.js, class_uniform.js; MIT, (c) Opt-Pan and
// Swaroop Guggilam) by tools/port_grids.py. Puzzle data is keyed by Penpa's
// point indices, so each board's point table has to be built exactly as Penpa
// builds it. Only the geometry is taken (point tables, which points each mode
// snaps to, arrow-key movement); drawing is done by the renderer. The classes
// are wrapped by grid/points.js, which is the interface the rest of the app
// uses. Regenerate rather than hand-edit.

/** Values Penpa reads from its New Grid form while building a board. */
export const INPUT = { nb_space1: 0, nb_space2: 0, nb_space3: 0, nb_space4: 0, nb_penrose1: 0, nb_penrose2: 0 };

''']
src_p = open(P + 'class_p.js').read()
out.append(src_p[src_p.index('class Point {'):src_p.index('class Stack {')].rstrip() + '\n')
out.append('''class Puzzle {
    constructor(gridtype) {
        this.gridtype = gridtype;
        this.canvasx = 0;
        this.canvasy = 0;
        this.center_n = 0;
        this.center_n0 = 0;
        this.margin = 6;
        this.theta = 0;
        this.reflect = [1, 1];
        this.selection = [];
        this.cursol = 0;
        this.cursolS = 0;
        this.drawing = false;
        this.last = -1;
        this.draw_edges = false;
        this.settings = {};
        this.corner_table = [];
        this.centerlist = [];
        this.types = [[0], [1], [2, 3, 4], [6], [5]];
    }
    reset() { this.point = []; }
    canvas_size_setting() {}
    redraw() {}
    make_frameline() {}
    canvasxy_update() { this.canvasx = this.width_c * this.size; this.canvasy = this.height_c * this.size; }
''')
for name in BASE:
    out.append(clean(cp['Puzzle'][1][name]) + '\n')
out.append('}\n')
names = []
# Left out: conflict checking and keyboard/hit-testing code, which the app does generically.
SKIP = ('check_conflict', 'key_arrow', 'cursolcheck', 're_wallmove', 'coord_p_edgex', 'coord_p_edgex_star')
seen = {('Puzzle', n): None for n in BASE}
parents = {}
norm = lambda t: re.sub(r'\s+', ' ', t)
for n in BASE: seen[('Puzzle', n)] = norm(cp['Puzzle'][1][n])
def inherited(cls, m):
    c = parents.get(cls)
    while c:
        if (c, m) in seen: return seen[(c, m)]
        c = parents.get(c)
    return None
for fn in ['class_hex.js', 'class_tri.js', 'class_pyramid.js', 'class_uniform.js']:
    for cls, (base, methods) in split_classes(fn).items():
        names.append(cls); parents[cls] = base
        out.append('class %s extends %s {' % (cls, base))
        for m, text in methods.items():
            if m.startswith('draw') or m in SKIP: continue
            if norm(text) == inherited(cls, m): continue
            seen[(cls, m)] = norm(text)
            out.append(clean(text) + '\n')
        out.append('}\n')
out.append('export const BOARDS = { %s };\n' % ', '.join(names))
text = '\n'.join(out)
open(ROOT + '/src/legacy/grids.js', 'w').write(text)
for bad in ['document.', 'PenpaUI', 'PenpaText', '$(']:
    for m in re.finditer(re.escape(bad), text): print('LEFT', bad, text[max(0, m.start()-60):m.start()+60].replace('\n', ' '))
