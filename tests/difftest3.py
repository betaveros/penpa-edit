# Differential test on non-square boards: the same gestures in Penpa and in the rewrite, compare the marks.
# Gestures are built from Penpa's own point table, so each scenario adapts to the board's shape.
import json, sys
from playwright.sync_api import sync_playwright
from difftest import drag, click, smooth, keys, norm, play, ORIG_SETUP, ORIG_SWITCH, MINE_SWITCH, ORIG_GET, MINE_GET, switch
TYPES = ['hex', 'tri', 'pyramid', 'iso', 'truncated_square', 'tetrakis_square', 'snub_square', 'cairo_pentagonal', 'rhombitrihexagonal', 'deltoidal_trihexagonal', 'penrose_P3']
SIZE = {'hex': 4, 'tri': 6, 'pyramid': 6, 'iso': 3, 'penrose_P3': 4}
DUMP = """() => ({ cells: pu.centerlist, pts: Array.from(pu.point, (p) => p ? [p.x, p.y, p.type, p.use, p.adjacent, p.neighbor, p.surround, p.edge_to_vertex] : null),
  corners: pu.centerlist.map((c) => pu.point[c].surround.map((v) => (pu.corner_table[c] || [])[v])), subs: penpa_modes[pu.gridtype].sub, modes: penpa_modes[pu.gridtype].mode,
  combis: penpa_modes[pu.gridtype].combisub, w: pu.canvasx, h: pu.canvasy })"""
FRESH = """([t, n]) => { UserSettings.gridtype = t; document.getElementById('nb_size1').value = n; document.getElementById('nb_size2').value = 5;
  document.getElementById('nb_size3').value = 38; document.getElementById('nb_space1').value = 0; create_newboard(); pu.redraw(); }"""

def scenarios(g):
    P = g['pts']; cells = g['cells']; cs = set(cells)
    xy = lambda k: (P[k][0], P[k][1])
    mid = lambda a, b, t=0.5: (P[a][0] * (1 - t) + P[b][0] * t, P[a][1] * (1 - t) + P[b][1] * t)
    def walk(start, n, pick=0):   # n cells, each next to the one before
        out = [start]
        while len(out) < n:
            nxt = [d for d in P[out[-1]][4] if d in cs and d not in out]
            if not nxt: break
            out.append(nxt[min(pick, len(nxt) - 1)])
        return out
    c0 = cells[len(cells) // 2]; w1 = walk(c0, 4); w2 = walk(cells[len(cells) // 4], 3, 1); w3 = walk(cells[-len(cells) // 5], 3)
    far = max(cells, key=lambda c: (P[c][0] - P[c0][0]) ** 2 + (P[c][1] - P[c0][1]) ** 2)
    cell_path = lambda w: smooth([xy(c) for c in w], 10)
    verts = P[c0][6]; edges = P[c0][5]
    vwalk = [v for v in verts][:4]
    # consecutive vertices of the cell are joined by its edges: a walk along the outline
    vpath = smooth([xy(v) for v in vwalk], 9)   # an odd count: the exact midpoint can be equally near a third vertex
    corner = g['corners'][cells.index(c0)]
    has = lambda sub: sub in g['subs']
    S = {}
    S['surface'] = dict(tool='surface', style=1, ev=drag(cell_path(w1)) + click(xy(w1[1])) + click(xy(w2[0]), 'right') + drag(cell_path(w3), 'right') + click(xy(w3[0])))
    S['line'] = dict(tool='line', sub='1', style=3, ev=drag(cell_path(w1)) + drag(cell_path(w1[1:3])) + drag(cell_path(w2)))
    S['line_free'] = dict(tool='line', sub='3', style=8, ev=drag(smooth([xy(c0), xy(far)], 12)) + drag(cell_path(w2[:2])))
    if has('line5'): S['line_mid'] = dict(tool='line', sub='5', style=3, ev=drag(smooth([xy(c0), xy(edges[0]), xy(c0), xy(edges[1])], 8)))
    S['line_x'] = dict(tool='line', sub='4', style=3, ev=click(xy(edges[0])) + click(xy(edges[1])) + click(xy(edges[0])))
    S['edge'] = dict(tool='lineE', sub='1', style=2, ev=drag(vpath) + drag(smooth([xy(verts[0]), xy(verts[1])], 9)))
    S['edge_free'] = dict(tool='lineE', sub='3', style=9, ev=drag(smooth([xy(verts[0]), xy(P[far][6][0])], 12)))
    S['edge_x'] = dict(tool='lineE', sub='4', style=3, ev=click(xy(edges[0])) + click(xy(edges[1])) + click(xy(edges[0])))
    S['edge_erase'] = dict(tool='lineE', sub='5', style=3, ev=drag(vpath))
    if has('lineE6'): S['edge_mid'] = dict(tool='lineE', sub='6', style=2, ev=drag(smooth([xy(verts[0]), mid(verts[0], verts[1]), xy(verts[1])], 8)))
    if has('lineE2'): S['edge_diag'] = dict(tool='lineE', sub='2', style=2, ev=drag(smooth([xy(verts[0]), xy(verts[2])], 12)))
    if 'wall' in g['modes']:
        e0 = edges[0]; adj = [d for d in P[e0][4] if P[d] and P[d][3] == 1]
        if adj: S['wall'] = dict(tool='wall', style=2, ev=drag(smooth([xy(e0), xy(adj[0])], 10)) + (drag(smooth([xy(adj[0]), xy(e0), xy(adj[-1])], 10))))
    typed = click(xy(w1[0])) + keys('5') + click(xy(w1[1])) + keys('1', '2') + click(xy(w1[2])) + keys('a', 'b', 'Backspace') + click(xy(w2[0])) + keys('7', 'Delete') + click(xy(w2[1])) + keys('3')
    S['number'] = dict(tool='number', sub='1', style=1, ev=typed)
    for sub, nm in [('10', 'L'), ('6', 'M'), ('5', 'S'), ('4', 'tapa'), ('8', 'long')]:
        if has('number' + sub): S['number_' + nm] = dict(tool='number', sub=sub, style=2, ev=click(xy(w1[0])) + keys('1', '2', '3') + click(xy(w1[1])) + keys('4', 'x', 'Backspace'))
    if has('number7'): S['number_cand'] = dict(tool='number', sub='7', style=1, ev=click(xy(w1[0])) + keys('1', '3', '5', '3') + click(xy(w1[1])) + keys('9', '0'))
    if has('number3') and corner and corner[0] is not None:
        S['number_corner'] = dict(tool='number', sub='3', style=1, ev=click(xy(corner[0])) + keys('1', '2') + click(xy(corner[2])) + keys('7'))
    if has('number2'):
        S['number_arrow'] = dict(tool='number', sub='2', style=1, ev=click(xy(w1[0])) + keys('3') + drag(smooth([xy(w1[0]), xy(w1[1])], 8)) + click(xy(w2[0])) + keys('1') + drag(smooth([xy(w2[0]), mid(w2[0], P[w2[0]][6][0], 1.3)], 8)) + click(xy(w3[0])) + keys('4') + drag(smooth([xy(w3[0]), mid(w3[0], P[w3[0]][5][1], 1.6)], 8)))
    S['number_keys'] = dict(tool='number', sub='1', style=1, ev=click(xy(c0)) + keys('1', 'ArrowRight', '2', 'ArrowDown', '3', 'ArrowLeft', '4', 'ArrowUp', '5', 'ArrowUp', '6', 'ArrowRight', '7'))
    S['sudoku'] = dict(tool='sudoku', sub='1', style=1, ev=click(xy(w1[0])) + keys('5') + drag(cell_path(w2)) + keys('7') + click(xy(w1[0])) + keys('5'))
    S['sudoku_centre'] = dict(tool='sudoku', sub='3', style=1, ev=click(xy(w1[0])) + keys('3', '1', '2', '1') + drag(cell_path(w2)) + keys('7', '8', '7'))
    for name in ['circle_L', 'star', 'arrow_B_B', 'sun_moon', 'inequality']:
        S['shape_' + name] = dict(tool='symbol', sub=name, style=2, ev=click(xy(w1[0])) + keys('1') + click(xy(w1[1])) + keys('2') + click(xy(w1[2])) + keys('3', '3') + click(xy(w2[0])) + keys('4', '5') + click(xy(w1[1])) + keys('Delete'))
    for name in ['cross', 'arrow_eight', 'degital_f', 'arrow_cross']:
        S['shape_' + name] = dict(tool='symbol', sub=name, style=2, ev=click(xy(w1[0])) + keys('1', '3') + click(xy(w1[1])) + keys('2', '2') + click(xy(w1[2])) + keys('1', '2', '5', '6'))
    for sub in ['thermo', 'arrows', 'direction', 'squareframe', 'nobulbthermo']:
        if has('special' + sub): S['special_' + sub] = dict(tool='special', sub=sub, ev=drag(cell_path(w1)) + drag(cell_path(w2)) + click(xy(w2[0])))
    S['polygon'] = dict(tool='special', sub='polygon', ev=click(xy(verts[0])) + click(xy(verts[1])) + click(xy(verts[2])) + click(xy(verts[2])))
    if 'cage' in g['modes']:
        S['cage'] = dict(tool='cage', sub='1', style=10, ev=drag(cell_path(w1[:3])) + drag(cell_path(w2[:2])) + click(xy(w2[0])) + click(xy(w3[0])))
        if corner and corner[0] is not None: S['cage_free'] = dict(tool='cage', sub='2', style=16, ev=drag(smooth([xy(k) for k in corner[:3]], 9)))
    if 'move' in g['modes']:
        place = click(xy(w1[0])) + keys('5') + switch(tool='symbol', sub='circle_L', style=2) + click(xy(w2[0]))
        S['move'] = dict(tool='number', sub='1', style=1, ev=place + switch(tool='move', sub='1') + drag(cell_path(w1[:3])) + drag(cell_path(w2[:2])))
    C = {
      'blpo': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + click(xy(w2[0]), 'right') + drag(cell_path(w3)),
      'blwh': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + click(xy(w2[0]), 'right'),
      'linex': drag(cell_path(w1)) + click(xy(P[w2[0]][5][0]), 'right') + drag(cell_path(w1[:2])),
      'lineox': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + drag(cell_path(w2)) + click(xy(w3[0]), 'right'),
      'edgex': drag(vpath) + click(xy(edges[-1]), 'right') + click(xy(P[w2[0]][5][0])) + click(xy(P[w2[0]][5][0])),
      'edgexoi': drag(vpath) + click(xy(w2[0])) + click(xy(w2[1])) + click(xy(w2[1])),
      'yajilin': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + drag(cell_path(w2)) + click(xy(w3[0]), 'right'),
      'akari': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + drag(cell_path(w2)) + click(xy(w3[0]), 'right'),
      'star': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + click(xy(w2[0]), 'right') + drag(cell_path(w3), 'right') + click(xy(edges[0]), 'right'),
      'mines': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + click(xy(w2[0]), 'right'),
      'tents': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + drag(cell_path(w2[:2])) + click(xy(edges[0]), 'right'),
      'magnets': click(xy(w1[0])) + click(xy(w1[1])) + click(xy(w1[1])) + click(xy(w2[0]), 'right'),
      'hashi': drag(cell_path(w1[:3])) + drag(cell_path(w1[:3])) + drag(cell_path(w1[:3])),
      'edgesub': drag(vpath) + drag(cell_path(w2)),
      'numfl': drag(smooth([xy(w1[0]), mid(w1[0], w1[1], 0.45)], 6)) + click(xy(w2[0])),
      'alfl': drag(smooth([xy(w1[0]), mid(w1[0], w1[1], 0.45)], 6)) + click(xy(w2[0])),
    }
    for k, ev in C.items():
        if k in g['combis']: S['combi_' + k] = dict(tool='combi', sub=k, ev=ev)
    for k in ['surface', 'line', 'number', 'sudoku_centre', 'combi_yajilin']:
        if k in S: S[k + '@a'] = dict(S[k], layer='a')
    return S

def main():
    only = sys.argv[1] if len(sys.argv) > 1 else ''; pat = sys.argv[2] if len(sys.argv) > 2 else ''
    fails = 0; total = 0; report = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        po = b.new_page(viewport={'width': 1300, 'height': 1100}); pm = b.new_page(viewport={'width': 1300, 'height': 1400})
        errs = []; pm.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pm.goto('http://localhost:8802/index.html'); pm.wait_for_timeout(600)
        po.goto('http://localhost:8801/index.html'); po.wait_for_timeout(900)
        for t in TYPES:
            if not t.startswith(only): continue
            n = SIZE.get(t, 3)
            po.evaluate(FRESH, [t, n]); g = po.evaluate(DUMP)
            bad = []
            for name, s in scenarios(g).items():
                if pat not in name: continue
                if s['tool'] not in g['modes']: continue
                total += 1
                po.evaluate(FRESH, [t, n]); po.evaluate(ORIG_SETUP, s); play(po, '#canvas', s['ev'], ORIG_SWITCH); a = norm(po.evaluate(ORIG_GET))
                errs.clear()
                pm.evaluate("([t, n, s]) => { app.newGrid(0, 0, 38, { type: t, side: n, order: 5, seed: 0.1 }); app.editor.setLayer(s.layer === 'a' ? 'a' : 'q'); app.editor.setTool(s.tool, s.sub, s.style); app.editor.variant = 1; }", [t, n, s])
                pm.wait_for_timeout(50); play(pm, '#board', s['ev'], MINE_SWITCH); pm.wait_for_timeout(30); m = norm(pm.evaluate(MINE_GET))
                if json.dumps(a, sort_keys=True) != json.dumps(m, sort_keys=True):
                    fails += 1; bad.append(name)
                    if pat:
                        print('DIFF', t, name, errs[:2])
                        for k in sorted(set(a) | set(m)):
                            if json.dumps(a.get(k), sort_keys=True) != json.dumps(m.get(k), sort_keys=True):
                                print('   ', k, '\n      penpa:', json.dumps(a.get(k), sort_keys=True)[:500], '\n      mine: ', json.dumps(m.get(k), sort_keys=True)[:500])
                elif not a and pat: print('EMPTY', t, name)
            print(t, 'bad:', ' '.join(bad)[:300] or '-', flush=True)
        b.close()
    print('fails:', fails, 'of', total)
if __name__ == '__main__': main()
