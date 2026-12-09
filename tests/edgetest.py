import json, sys
sys.argv = sys.argv[:1]
import difftest as D
from playwright.sync_api import sync_playwright
c, click, drag, keys = D.c, D.click, D.drag, D.keys
SC = {}
for layer in ['q', 'a']:
    for sub in ['1', '2', '3']:
        ev = click(c(2, 2, 0.5, 0)) + keys('5') + click(c(4, 4, 0, 0.5)) + keys('7') + click(c(1, 1)) + keys('3') + drag([c(5, 5, 0.5, 0), c(6, 5), c(6, 5, 0.5, 0)]) + keys('8') + click(c(2, 2, 0.5, 0)) + keys('Delete') + click(c(7, 7, 0, 0.5)) + keys('4', 'ArrowRight', '6')
        SC[f'sudoku_edges_{layer}_{sub}'] = dict(tool='sudoku', sub=sub, style=1, layer=layer, ev=ev)
fails = 0
with sync_playwright() as p:
    b = p.chromium.launch(); po = b.new_page(viewport={'width': 1300, 'height': 1000}); pm = b.new_page(viewport={'width': 1300, 'height': 1000})
    errs = []; pm.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pm.goto('http://localhost:8802/index.html'); pm.wait_for_timeout(600)
    for name, s in SC.items():
        po.goto('http://localhost:8801/index.html'); po.wait_for_timeout(350)
        po.evaluate(D.ORIG_SETUP, s); po.evaluate('UserSettings.draw_edges = true'); D.play(po, '#canvas', s['ev'], D.ORIG_SWITCH); a = D.norm(po.evaluate(D.ORIG_GET))
        pm.evaluate(D.MINE_SETUP, s); pm.evaluate('app.editor.settings.drawEdges = true'); pm.wait_for_timeout(50); D.play(pm, '#board', s['ev'], D.MINE_SWITCH); m = D.norm(pm.evaluate(D.MINE_GET))
        if json.dumps(a, sort_keys=True) != json.dumps(m, sort_keys=True):
            fails += 1; print('DIFF', name, errs[:1])
            for k in sorted(set(a) | set(m)):
                if a.get(k) != m.get(k): print('  ', k, 'penpa:', json.dumps(a.get(k), sort_keys=True)[:260], '| mine:', json.dumps(m.get(k), sort_keys=True)[:260])
        else: print('ok', name, json.dumps(a, sort_keys=True)[:120])
    b.close()
print('fails', fails)
