import json, sys
from playwright.sync_api import sync_playwright
cases = json.load(open('plcases.json'))
def canon(o):
    if isinstance(o, dict): return {k: canon(v) for k, v in sorted(o.items()) if v not in ({}, [], None)}
    if isinstance(o, list): return [canon(v) for v in o if v != 'R']
    return o
bad = 0; kinds = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    pen = b.new_page(); pen.goto('http://localhost:8801/index.html'); pen.wait_for_function('!!(window.pu && pu.maketext)')
    me = b.new_page(); me.goto('http://localhost:8802/tests/pages/puzzlink.html'); me.wait_for_function('window.ready')
    for name, url in cases:
        if len(sys.argv) > 1 and sys.argv[1] not in name: continue
        try:
            link = pen.evaluate('u => { decode_puzzlink(u); return pu.maketext(); }', url)
            r = canon(pen and me.evaluate('l => ref(l)', link))
        except Exception as e: print('PENPA', name, str(e)[:100]); continue
        try: m = canon(me.evaluate('u => mine(u)', url))
        except Exception as e: bad += 1; print('ERR', name, str(e)[:160]); continue
        diff = [k for k in set(r) | set(m) if r.get(k) != m.get(k)]
        if diff:
            bad += 1
            for k in diff: kinds[k] = kinds.get(k, 0) + 1
            if bad <= 12 or len(sys.argv) > 1:
                print('DIFF', name, diff)
                for k in diff[:3]: print('   ', k, json.dumps(r.get(k))[:90], '|', json.dumps(m.get(k))[:90])
    b.close()
print(len(cases), 'cases,', bad, 'differ', kinds)
