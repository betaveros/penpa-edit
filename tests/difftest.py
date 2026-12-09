# Differential test: replay the same gestures in original Penpa and in the rewrite, compare the marks.
import json, sys
from playwright.sync_api import sync_playwright
S = 38
def c(i, j, dx=0.0, dy=0.0): return (S * (i + 1 + dx), S * (j + 1 + dy))   # centre of cell (i,j); board has half-cell margin
def drag(pts, button='left'): return [('down', *pts[0], button)] + [('move', *p, button) for p in pts[1:]] + [('up', *pts[-1], button)]
def click(pt, button='left'): return drag([pt], button)
def path(*cells): return [c(*x) for x in cells]
def smooth(pts, n=6):
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        for k in range(1, n + 1): out.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
    return out
def keys(*ks): return [('key', k) for k in ks]

SC = {}
SC['surface'] = dict(tool='surface', style=1, ev=drag(smooth(path((0,0),(3,0)))) + click(c(1,0)) + click(c(5,5),'right') + drag(smooth(path((5,5),(5,7))),'right') + click(c(2,0)) + drag(smooth(path((0,2),(4,2)))) + drag(smooth(path((2,2),(3,2)))))
SC['surface_style'] = dict(tool='surface', style=6, ev=drag(smooth(path((0,0),(3,0)))) + click(c(1,0)) + click(c(1,0), 'right'))
SC['line'] = dict(tool='line', sub='1', style=3, ev=drag(smooth(path((0,0),(3,0),(3,2),(1,2)))) + drag(smooth(path((1,0),(2,0)))) + drag(smooth(path((5,5),(7,5),(7,7)))) + drag(smooth(path((7,6),(7,5),(5,5),(5,3)))))
SC['line_diag'] = dict(tool='line', sub='2', style=2, ev=drag(smooth(path((0,0),(2,2),(4,2),(5,1)), 12)) + drag(smooth(path((1,1),(2,2)), 12)))
SC['line_free'] = dict(tool='line', sub='3', style=8, ev=drag(smooth(path((0,0),(4,2)))) + drag(smooth(path((0,5),(3,5)))) + drag(smooth(path((1,5),(2,5)))) + drag(smooth(path((0,7),(2,9)))))
SC['line_mid'] = dict(tool='line', sub='5', style=3, ev=drag(smooth([c(0,0), c(0,0,0.5,0), c(1,0), c(1,0,0,0.5), c(1,1)], 8)))
SC['line_x'] = dict(tool='line', sub='4', style=3, ev=click(c(0,0,0.5,0)) + click(c(2,2,0,0.5)) + click(c(0,0,0.45,0.05)) + click(c(4,4,0.5,0)))
SC['edge'] = dict(tool='lineE', sub='1', style=2, ev=drag(smooth([c(0,0,0.5,0.5), c(3,0,0.5,0.5), c(3,2,0.5,0.5)])) + drag(smooth([c(1,0,0.5,0.5), c(2,0,0.5,0.5)])))
SC['edge_diag'] = dict(tool='lineE', sub='2', style=2, ev=drag(smooth([c(0,0,0.5,0.5), c(2,2,0.5,0.5), c(4,2,0.5,0.5)], 12)))
SC['edge_free'] = dict(tool='lineE', sub='3', style=9, ev=drag(smooth([c(0,0,0.5,0.5), c(4,2,0.5,0.5)])) + drag(smooth([c(0,4,0.5,0.5), c(3,4,0.5,0.5)])))
SC['edge_x'] = dict(tool='lineE', sub='4', style=3, ev=click(c(0,0,0.5,0)) + click(c(2,2,0,0.5)) + click(c(0,0,0.5,0)) + click(c(3,3,0,0.5)))
SC['edge_erase'] = dict(tool='lineE', sub='5', style=3, ev=drag(smooth([c(0,0,0.5,0.5), c(3,0,0.5,0.5), c(3,2,0.5,0.5)])) + drag(smooth([c(1,0,0.5,0.5), c(2,0,0.5,0.5)])))
SC['edge_mid'] = dict(tool='lineE', sub='6', style=2, ev=drag(smooth([c(0,0,0.5,0.5), c(1,0,0,0.5), c(1,0,0.5,0.5), c(1,1,0.5,0)], 8)))
SC['wall'] = dict(tool='wall', style=2, ev=drag(smooth([c(1,1,0,-0.5), c(1,1,0,0.5), c(1,2,0,0.5)], 8)) + drag(smooth([c(3,3,-0.5,0), c(3,3,0.5,0), c(4,3,0.5,0)], 8)) + drag(smooth([c(1,1,0,-0.5), c(1,1,0,0.5)], 8)))
SC['number'] = dict(tool='number', sub='1', style=1, ev=click(c(1,1)) + keys('5') + click(c(2,1)) + keys('1','2') + click(c(3,1)) + keys('1','2','3') + click(c(4,1)) + keys('a','b') + click(c(5,1)) + keys('7','Backspace') + click(c(6,1)) + keys('4','2','Backspace') + click(c(2,1)) + keys('ArrowRight','ArrowRight','ArrowDown','9'))
SC['number_L'] = dict(tool='number', sub='10', style=2, ev=click(c(1,1)) + keys('a','b','c') + click(c(2,1)) + keys('1','2','Backspace') + click(c(3,1)) + keys('x','Delete'))
SC['number_S'] = dict(tool='number', sub='5', style=3, ev=click(c(1,1)) + keys('1','2','3','4'))
SC['number_cand'] = dict(tool='number', sub='7', style=1, ev=click(c(1,1)) + keys('1','3','5','3') + click(c(2,2)) + keys('9','0','a'))
SC['number_corner'] = dict(tool='number', sub='3', style=1, ev=click(c(1,1,-0.25,-0.25)) + keys('1','2') + click(c(1,1,0.25,0.25)) + keys('7') + click(c(3,3,0.2,-0.3)) + keys('4','ArrowDown','5','ArrowLeft','6'))
SC['number_side'] = dict(tool='number', sub='9', style=1, ev=click(c(1,1,0,-0.3)) + keys('1') + click(c(1,1,0.3,0)) + keys('7') + click(c(3,3,-0.3,0)) + keys('4'))
SC['number_tapa'] = dict(tool='number', sub='4', style=1, ev=click(c(1,1)) + keys('1','2','3','4','5') + click(c(2,2)) + keys('3','.','Backspace','4'))
SC['number_arrow'] = dict(tool='number', sub='2', style=1, ev=click(c(1,1)) + keys('3') + drag(smooth([c(1,1), c(1,1,0.9,0)])) + click(c(3,3)) + keys('1','2') + drag(smooth([c(3,3), c(3,3,-0.8,-0.8)])) + click(c(5,5)) + keys('7') + drag(smooth([c(5,5), c(5,5,0,0.9)])) + keys('8'))
SC['number_long'] = dict(tool='number', sub='8', style=1, ev=click(c(1,1)) + keys('H','i',' ','y','o','u'))
SC['number_killer'] = dict(tool='number', sub='11', style=1, ev=click(c(1,1)) + keys('1','2') + click(c(3,3)) + keys('7'))
SC['sudoku'] = dict(tool='sudoku', sub='1', style=1, ev=click(c(1,1)) + keys('5') + drag(smooth(path((2,2),(4,2)))) + keys('7') + click(c(1,1)) + keys('5') + click(c(6,6)) + keys('ArrowRight','3','ArrowDown','4'))
SC['sudoku_corner'] = dict(tool='sudoku', sub='2', style=1, ev=click(c(1,1)) + keys('1','2','3','4','5','6','2') + drag(smooth(path((3,3),(5,3)))) + keys('7','8','7'))
SC['sudoku_centre'] = dict(tool='sudoku', sub='3', style=1, ev=click(c(1,1)) + keys('3','1','2','1') + drag(smooth(path((3,3),(5,3)))) + keys('7','8','7') + click(c(1,1)) + keys('4','5','6','7','8'))
SC['sudoku_mix'] = dict(tool='sudoku', sub='1', style=1, ev=click(c(1,1)) + keys('5') + keys('x','1','2','c','3','4','z') + click(c(2,2)) + keys('x','1','2','c','3','4','Delete') + click(c(3,3)) + keys('x','1','2','c','3','4','z','9'))
for name in ['circle_L', 'square_M', 'star', 'ox_B', 'arrow_B_B', 'sun_moon', 'tri']:
    SC['shape_' + name] = dict(tool='symbol', sub=name, style=2, ev=click(c(1,1)) + keys('1') + click(c(2,1)) + keys('2') + click(c(3,1)) + keys('3','3') + click(c(4,1)) + keys('4','5') + click(c(2,1)) + keys('Delete'))
for name in ['cross', 'arrow_eight', 'dice', 'degital_f']:
    SC['shape_' + name] = dict(tool='symbol', sub=name, style=2, ev=click(c(1,1)) + keys('1','3') + click(c(2,1)) + keys('2','2') + click(c(3,1)) + keys('1','2','3','4'))
SC['thermo'] = dict(tool='special', sub='thermo', ev=drag(smooth(path((0,0),(3,0),(4,1)), 10)) + drag(smooth(path((0,3),(2,3),(1,3),(1,4)), 10)) + drag(smooth(path((5,5),(7,5)), 10)) + click(c(5,5)) + click(c(8,8)))
SC['sarrow'] = dict(tool='special', sub='arrows', ev=drag(smooth(path((0,0),(3,0),(4,1)), 10)) + drag(smooth(path((5,5),(7,5)), 10)) + click(c(5,5)))
SC['direction'] = dict(tool='special', sub='direction', ev=drag(smooth(path((0,0),(3,0),(4,1)), 10)))
SC['sqframe'] = dict(tool='special', sub='squareframe', ev=drag(smooth(path((0,0),(3,0)), 10)))
SC['nobulb'] = dict(tool='special', sub='nobulbthermo', ev=drag(smooth(path((0,0),(3,0)), 10)))
SC['polygon'] = dict(tool='special', sub='polygon', ev=click(c(0,0,0.5,0.5)) + click(c(3,0,0.5,0.5)) + click(c(3,3,0.5,0.5)) + click(c(3,3,0.5,0.5)) + click(c(5,5,0.5,0.5)) + click(c(7,5,0.5,0.5)) + click(c(7,7,0.5,0.5)) + click(c(5,5,0.5,0.5)))
SC['cage'] = dict(tool='cage', sub='1', style=10, ev=drag(smooth(path((0,0),(2,0),(2,1)))) + drag(smooth(path((4,4),(6,4),(6,6),(4,6),(4,5)))) + drag(smooth(path((5,5),(5,5)))) + click(c(8,8)) + drag(smooth(path((0,5),(1,5)))) + click(c(0,5)))
SC['cage_3x3'] = dict(tool='cage', sub='1', style=10, ev=drag(smooth(path((1,1),(3,1),(3,2),(1,2),(1,3),(3,3)))) + click(c(2,2)))
SC['cage_free'] = dict(tool='cage', sub='2', style=16, ev=drag(smooth([c(1,1,-0.25,-0.25), c(1,1,0.25,-0.25), c(2,1,-0.25,-0.25), c(2,1,-0.25,0.25)], 8)))
COMBI = {
 'blpo': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + click(c(3,0),'right') + click(c(4,0),'right') + click(c(4,0),'right') + drag(smooth(path((0,2),(4,2)))) + drag(smooth(path((0,3),(4,3))),'right'),
 'blwh': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + click(c(3,0),'right') + drag(smooth(path((0,2),(4,2)))),
 'linex': drag(smooth(path((0,0),(3,0),(3,2)))) + click(c(1,1,0.5,0),'right') + click(c(2,2,0,0.5),'right') + drag(smooth(path((1,0),(2,0)))) + drag(smooth([c(5,5,0.5,0), c(5,6,0.5,0), c(5,7,0.5,0)]),'right'),
 'lineox': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + drag(smooth(path((0,2),(3,2)))) + click(c(4,4),'right') + click(c(5,4),'right') + click(c(5,4),'right'),
 'edgex': drag(smooth([c(0,0,0.5,0.5), c(3,0,0.5,0.5), c(3,2,0.5,0.5)])) + click(c(1,1,0.5,0),'right') + click(c(5,5,0.5,0)) + click(c(6,6,0,0.5)) + click(c(5,5,0.5,0)),
 'edgexoi': drag(smooth([c(0,0,0.5,0.5), c(3,0,0.5,0.5), c(3,2,0.5,0.5)])) + click(c(1,1,0.5,0),'right') + click(c(5,5)) + click(c(6,6)) + click(c(6,6)) + click(c(7,7)) + click(c(7,7)) + click(c(7,7)),
 'yajilin': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + drag(smooth(path((0,2),(3,2),(3,4)))) + click(c(5,5),'right') + click(c(6,5),'right') + click(c(6,5),'right') + click(c(7,7,0.5,0),'right'),
 'akari': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + drag(smooth(path((0,2),(3,2)))) + click(c(5,5),'right') + click(c(6,5),'right') + click(c(6,5),'right'),
 'star': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(5,5),'right') + click(c(6,5),'right') + click(c(6,5),'right') + drag(smooth(path((0,7),(3,7))),'right') + click(c(3,3,0.5,0),'right') + click(c(4,4,0.5,0.5),'right'),
 'mines': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(5,5),'right') + click(c(6,5),'right') + click(c(6,5),'right') + drag(smooth(path((0,7),(3,7))),'right'),
 'doublemines': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + click(c(5,5),'right'),
 'tents': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + drag(smooth(path((4,4),(5,4)))) + click(c(7,7,0.5,0),'right'),
 'magnets': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + click(c(5,5),'right') + click(c(6,5),'right') + click(c(6,5),'right'),
 'hashi': drag(smooth(path((0,0),(3,0)))) + drag(smooth(path((0,0),(3,0)))) + drag(smooth(path((0,2),(3,2)))) + drag(smooth(path((0,2),(3,2)))) + drag(smooth(path((0,2),(3,2)))) + click(c(5,5)),
 'rassisillai': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + drag(smooth(path((0,2),(3,2)))) + click(c(5,5),'right') + click(c(6,5),'right') + click(c(6,5),'right'),
 'battleship': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + click(c(2,0)) + click(c(2,0)) + click(c(2,0)) + drag(smooth([c(4,4), c(4,4,0.6,0)])) + drag(smooth([c(6,6), c(6,6,0,-0.6)])) + click(c(8,8),'right') + drag(smooth(path((0,8),(3,8))),'right'),
 'shaka': click(c(0,0)) + click(c(1,0)) + click(c(1,0)) + drag(smooth([c(4,4), c(4,4,0.3,0.3)])) + drag(smooth([c(6,6), c(6,6,-0.3,0.3)])) + drag(smooth([c(2,6), c(2,6,-0.3,-0.3)])),
 'arrowS': drag(smooth([c(4,4), c(4,4,0.4,0)])) + drag(smooth([c(6,6), c(6,6,-0.3,0.3)])) + drag(smooth([c(2,6), c(2,6,0,-0.4)])) + click(c(4,4)),
 'edgesub': drag(smooth([c(0,0,0.5,0.5), c(3,0,0.5,0.5), c(3,2,0.5,0.5)])) + drag(smooth(path((5,5),(7,5)))) + drag(smooth([c(1,0,0.5,0.5), c(2,0,0.5,0.5)])),
 'numfl': drag(smooth([c(4,4), c(4,4,0.4,0)])) + drag(smooth([c(6,6), c(6,6,-0.3,0.3)])) + click(c(2,2)) + drag(smooth([c(2,6), c(2,6,0,-0.4)])),
 'alfl': drag(smooth([c(4,4), c(4,4,0.4,0)])) + drag(smooth([c(6,6), c(6,6,-0.3,0.3)])) + click(c(2,2)),
 'linedir': drag(smooth(path((0,0),(3,0),(3,2)))) + click(c(1,1,0.5,0),'right') + click(c(1,1,0.5,0),'right') + click(c(1,1,0.5,0),'right') + click(c(2,2,0,0.5),'right') + drag(smooth([c(5,5), c(5,5,0.5,0)]),'right'),
}
for k, ev in COMBI.items(): SC['combi_' + k] = dict(tool='combi', sub=k, ev=ev)
def switch(**kw): return [('set', kw)]
_place = click(c(1,1)) + keys('5') + click(c(3,1)) + keys('7') + switch(tool='symbol', sub='circle_L', style=2) + click(c(1,1)) + click(c(5,5))
SC['move_all'] = dict(tool='number', sub='1', style=1, ev=_place + switch(tool='move', sub='1') + drag(smooth(path((1,1),(1,3),(3,3)))) + drag(smooth(path((3,1),(4,1),(5,1)))) + drag(smooth(path((5,5),(5,3),(5,1),(5,0)))) + drag(smooth(path((8,8),(7,7)))))
SC['move_num'] = dict(tool='number', sub='1', style=1, ev=_place + switch(tool='move', sub='2') + drag(smooth(path((1,1),(1,3)))) + drag(smooth(path((5,5),(6,5)))))
SC['move_shape'] = dict(tool='number', sub='1', style=1, ev=_place + switch(tool='move', sub='3') + drag(smooth(path((1,1),(1,3)))) + drag(smooth(path((3,1),(3,2)))))
SC['orient'] = dict(tool='number', sub='1', style=1, orient='U', ev=click(c(1,1)) + keys('5') + click(c(2,1)) + keys('1','2') + switch(tool='number', sub='10', style=1, orient='DL') + click(c(3,3)) + keys('a','b') + switch(tool='number', sub='3', style=1, orient='L') + click(c(5,5,-0.25,-0.25)) + keys('4'))
ALT = [('kd', 'Alt')]; ALTUP = [('ku', 'Alt')]
SC['alt_surface'] = dict(tool='surface', style=1, ev=ALT + drag(smooth(path((1,1),(3,4)))) + ALTUP + click(c(0,0)) + ALT + drag(smooth(path((2,2),(5,2)))) + drag(smooth(path((6,6),(7,8))), 'right') + ALTUP)
SC['alt_sudoku'] = dict(tool='sudoku', sub='1', style=1, ev=ALT + drag(smooth(path((1,1),(3,2)))) + ALTUP + keys('4'))
# Same scenarios on the solution layer for a few
for k in ['surface', 'line', 'number', 'sudoku', 'sudoku_corner', 'sudoku_centre', 'combi_yajilin', 'combi_star']:
    SC[k + '@a'] = dict(SC[k], layer='a')

PROPS = ['surface','number','numberS','symbol','line','lineE','wall','cage','deletelineE','thermo','nobulbthermo','arrows','direction','squareframe','polygon']
def norm(d):
    out = {}
    for layer in ['q', 'a']:
        for p in PROPS:
            v = d[layer].get(p)
            if isinstance(v, list): v = [x for x in v if x]
            if p == 'symbol' and v:  # Penpa keeps multi-part shapes with every part off; the rewrite removes them
                v = {k: x for k, x in v.items() if not (isinstance(x[0], list) and not any(x[0]))}
            if v: out[layer + '.' + p] = v
    return out

ORIG_SETUP = """(s) => {
  pu.mode_qa(s.layer === 'a' ? 'pu_a' : 'pu_q');
  pu.mode_set(s.tool);
  if (s.tool === 'symbol') pu.subsymbolmode(s.sub);
  else if (s.tool === 'combi') pu.subcombimode(s.sub);
  else if (s.sub) pu.submode_check('sub_' + s.tool + s.sub);
  if (s.style) pu.stylemode_check('st_' + s.tool + s.style);
  if (s.orient) pu.mode[pu.mode.qa].number[2] = s.orient;
  UserSettings.shortcuts_enabled = true;
}"""
ORIG_SWITCH = ORIG_SETUP.replace("pu.mode_qa(s.layer === 'a' ? 'pu_a' : 'pu_q');", "")
MINE_SWITCH = "(s) => { app.editor.setTool(s.tool, s.sub, s.style); if (s.orient) app.editor.state.number[2] = s.orient; }"
MINE_SETUP = "(s) => { app.newGrid(10, 10, 38); app.editor.setLayer(s.layer === 'a' ? 'a' : 'q'); app.editor.setTool(s.tool, s.sub, s.style); app.editor.variant = 1; if (s.orient) app.editor.state.number[2] = s.orient; }"
ORIG_GET = "() => ({q: JSON.parse(JSON.stringify(pu.pu_q)), a: JSON.parse(JSON.stringify(pu.pu_a))})"
MINE_GET = "() => JSON.parse(JSON.stringify({q: app.editor.puzzle.layers.q.marks, a: app.editor.puzzle.layers.a.marks}))"

def play(pg, sel, ev, switch_js=None):
    box = pg.locator(sel).bounding_box()
    for e in ev:
        if e[0] == 'key': pg.keyboard.press(e[1]); continue
        if e[0] == 'kd': pg.keyboard.down(e[1]); continue
        if e[0] == 'ku': pg.keyboard.up(e[1]); continue
        if e[0] == 'set': pg.evaluate(switch_js, e[1]); pg.wait_for_timeout(40); continue
        if e[0] == 'down': box = pg.locator(sel).bounding_box()  # layout can shift when the mode changes
        x, y = box['x'] + e[1], box['y'] + e[2]
        if e[0] == 'down': pg.mouse.move(x, y); pg.mouse.down(button=e[3])
        elif e[0] == 'move': pg.mouse.move(x, y)
        else: pg.mouse.up(button=e[3])

def main():
    pat = sys.argv[1] if len(sys.argv) > 1 else ''
    verbose = len(sys.argv) > 2
    fails = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        po = b.new_page(viewport={'width': 1300, 'height': 1000}); pm = b.new_page(viewport={'width': 1300, 'height': 1000})
        errs = []
        pm.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pm.goto('http://localhost:8802/index.html'); pm.wait_for_timeout(600)
        for name, s in SC.items():
            if pat not in name: continue
            po.goto('http://localhost:8801/index.html'); po.wait_for_timeout(350)
            po.evaluate(ORIG_SETUP, s); play(po, '#canvas', s['ev'], ORIG_SWITCH); a = norm(po.evaluate(ORIG_GET))
            errs.clear()
            pm.evaluate(MINE_SETUP, s); pm.wait_for_timeout(50); play(pm, '#board', s['ev'], MINE_SWITCH); pm.wait_for_timeout(30); m = norm(pm.evaluate(MINE_GET))
            ok = json.dumps(a, sort_keys=True) == json.dumps(m, sort_keys=True)
            if not ok:
                fails += 1
                print('DIFF', name, errs[:2])
                for k in sorted(set(a) | set(m)):
                    if json.dumps(a.get(k), sort_keys=True) != json.dumps(m.get(k), sort_keys=True):  # noqa
                        print('   ', k, '\n      penpa:', json.dumps(a.get(k), sort_keys=True)[:4000], '\n      mine: ', json.dumps(m.get(k), sort_keys=True)[:4000])
            elif verbose: print('ok  ', name, json.dumps(a, sort_keys=True)[:200])
            if ok and not a: print('EMPTY', name)
        b.close()
    print('fails:', fails)
if __name__ == "__main__": main()
