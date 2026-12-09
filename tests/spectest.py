# Each special gesture, moved to another composite (Black / dot) and to the other button, against Penpa's own composite.
import json
from playwright.sync_api import sync_playwright
import difftest as D
SP = ['shaka', 'battleship', 'star', 'mines', 'doublemines', 'arrowS', 'numfl', 'alfl', 'linedir']
swap = lambda ev: [(e[0], e[1], e[2], {'left': 'right', 'right': 'left'}[e[3]]) if e[0] in ('down', 'move', 'up') else e for e in ev]
SETUP = """async (s) => { const m = await import('./src/editor/composite.js'); const flip = {left: 'right', right: 'left', both: 'both'};
  app.newGrid(10, 10, 38); app.editor.setLayer('q'); app.editor.setTool('combi', 'blpo', s.style); app.editor.variant = 1;
  app.editor.settings.composites = { blpo: m.PRESETS[s.sub].map((r) => ({ ...r, button: flip[r.button] })) }; }"""
fails = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    po = b.new_page(viewport={'width': 1300, 'height': 1000}); pm = b.new_page(viewport={'width': 1300, 'height': 1000})
    errs = []; pm.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pm.goto('http://localhost:8802/index.html'); pm.wait_for_timeout(600)
    for k in SP:
        s = D.SC['combi_' + k]
        po.goto('http://localhost:8801/index.html'); po.wait_for_timeout(350)
        po.evaluate(D.ORIG_SETUP, s); D.play(po, '#canvas', s['ev'], D.ORIG_SWITCH); a = D.norm(po.evaluate(D.ORIG_GET))
        pm.evaluate(SETUP, {'sub': k, 'style': s.get('style')}); pm.wait_for_timeout(50); D.play(pm, '#board', swap(s['ev']), D.MINE_SWITCH); m = D.norm(pm.evaluate(D.MINE_GET))
        ok = json.dumps(a, sort_keys=True) == json.dumps(m, sort_keys=True)
        print('ok  ' if ok else 'DIFF', k, len(json.dumps(a)), errs[:1]); fails += not ok
        if not ok: print('  penpa', json.dumps(a, sort_keys=True)[:500]); print('  mine ', json.dumps(m, sort_keys=True)[:500])
    pm.evaluate("app.editor.settings.composites = {}")
    b.close()
print('fails:', fails)
