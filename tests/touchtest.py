# Composite scripts replayed as touches (every press a finger, whatever button the script names) on Penpa and the rewrite.
import sys, json
from playwright.sync_api import sync_playwright
import difftest as D

def play(pg, cdp, sel, ev, switch_js):
    box = pg.locator(sel).bounding_box()
    for e in ev:
        if e[0] == 'key': pg.keyboard.press(e[1]); continue
        if e[0] == 'set': pg.evaluate(switch_js, e[1]); pg.wait_for_timeout(40); continue
        if e[0] in ('kd', 'ku'): continue
        if e[0] == 'down': box = pg.locator(sel).bounding_box()
        pt = [{'x': box['x'] + e[1], 'y': box['y'] + e[2]}]
        kind = {'down': 'touchStart', 'move': 'touchMove', 'up': 'touchEnd'}[e[0]]
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if e[0] == 'up' else pt})
        if e[0] == 'up': pg.wait_for_timeout(15)

pat = sys.argv[1] if len(sys.argv) > 1 else 'combi'
fails = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    def page():
        c = b.new_context(viewport={'width': 1300, 'height': 1000}, has_touch=True, user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36')
        pg = c.new_page(); return pg, c.new_cdp_session(pg)
    (po, co), (pm, cm) = page(), page()
    errs = []; pm.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pm.goto('http://localhost:8802/index.html'); pm.wait_for_timeout(600)
    for name, s in D.SC.items():
        if pat not in name: continue
        po.goto('http://localhost:8801/index.html'); po.wait_for_timeout(350)
        po.evaluate(D.ORIG_SETUP, s); play(po, co, '#canvas', s['ev'], D.ORIG_SWITCH); a = D.norm(po.evaluate(D.ORIG_GET))
        errs.clear()
        pm.evaluate(D.MINE_SETUP, s); pm.wait_for_timeout(50); play(pm, cm, '#board', s['ev'], D.MINE_SWITCH); pm.wait_for_timeout(30); m = D.norm(pm.evaluate(D.MINE_GET))
        ok = json.dumps(a, sort_keys=True) == json.dumps(m, sort_keys=True)
        if not ok:
            fails += 1; print('DIFF', name, errs[:2])
            for k in sorted(set(a) | set(m)):
                if json.dumps(a.get(k), sort_keys=True) != json.dumps(m.get(k), sort_keys=True):
                    print('   ', k, '\n      penpa:', json.dumps(a.get(k), sort_keys=True)[:700], '\n      mine: ', json.dumps(m.get(k), sort_keys=True)[:700])
        if ok and not a: print('EMPTY', name)
    b.close()
print('fails:', fails)
