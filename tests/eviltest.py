# Links made to do harm: nothing in one may run as script, reach outside the page (bar its background picture), break the
# page's own machinery or hang it.
from playwright.sync_api import sync_playwright
import sys
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8802/index.html'
X = '"><img src=x onerror="window.PWNED=1"><script>window.PWNED=2</script><svg onload=window.PWNED=3>'
MAKE = """async ([name, X]) => {
  const C = await import('./src/penpa/codec.js'), f = await C.decode(await app.link('', 'edit')), [c, d, e] = app.editor.grid.cells, http = 'https://evil.example/';
  f.mode = JSON.parse(JSON.stringify(app.editor.mode));
  const cases = {
    text() { Object.assign(f, { title: X, author: X, source: X, rules: X, message: X, tags: [X, '__proto__', 'constructor'] }); },
    source() { f.source = 'javascript:window.PWNED=4'; },
    marks() {
      Object.assign(f.q.number, { [c]: [X, 1, '1'], [d]: [X, X, X, X] }); Object.assign(f.q.symbol, { [c]: [X, X, 1], [d]: [1, 'constructor', 2], [e]: [1, '__proto__', 2] });
      f.q.surface[c] = X; f.q.line[c + ',' + d] = X; f.q.lineE[X] = X; f.q.cage[X] = 1; f.q.thermo = [[X, X]]; f.q.polygon = [X];
      f.qColor.surface[d] = X; f.qColor.number[c] = `url(${http}c)`; f.customColors = true;
    },
    tabs() { f.tabs = ['constructor', '__proto__', 'toString', X]; },
    layer() { f.mode.qa = '__proto__'; },
    tools() { const q = f.mode.pu_q; q.edit_mode = 'constructor'; f.mode.pu_a.edit_mode = '__proto__'; q.symbol = [X, X]; q.combi = ['constructor', X]; q.number = [X, X, X]; },
    keys() { for (const k of ['surface', 'number', 'line']) f.q[k] = JSON.parse('{"__proto__":{"PWNED":5,"innerHTML":"<img src=x onerror=PWNED=6>"}}'); },
    picture_js() { f.backdrop = { url: 'javascript:window.PWNED=8', x: X, y: 0, width: X }; },
    picture_svg() { f.backdrop = { url: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" onload="top.PWNED=9"><script>top.PWNED=10</` + `script><image href="${http}n.png"/></svg>`), x: 0, y: 0 }; },
    huge() { f.nx = f.ny = 20000; f.cells = []; },
    large() { f.nx = f.ny = 3000; f.cells = []; },
    margins() { f.space = [9e6, 0, 0, 0]; },
    canvas() { f.canvasx = 9e8; },
  };
  if (name === 'list') return [...Object.keys(cases), 'answer', 'replay'];
  if (name === 'answer') return '#' + await C.encodeSolve({ ...f, message: X, answerSettings: JSON.parse('{"sol_surface":true,"__proto__":{"PWNED":7}}') }, [X, '__proto__']);
  if (name === 'replay') return '#' + await C.encodeReplay(f, { solver: X, time: X, entries: [['constructor', 'keys', 1, 'pu_a', 0, 0], ['__proto__', 'toString', 1, 'pu_a', 0, 0], ['__proto__', 'PWNED', 11, 'pu_a', 0, 0],
    ['move', JSON.parse('{"__proto__":"valueOf","constructor":"keys"}'), 3, 'pu_a', 0, 0], [X, X, X, 'pu_a', 0, 0]] });
  cases[name](); return '#' + await C.encode(f);
}"""
REFUSED = ('huge', 'large', 'margins', 'canvas')
wrong = 0
with sync_playwright() as p:
    b = p.chromium.launch(); m = b.new_page(); m.goto(U); m.wait_for_function('!!window.app && !!app.editor'); m.wait_for_timeout(300)
    for name in m.evaluate(MAKE, ['list', X]):
        link = m.evaluate(MAKE, [name, X]); c = b.new_context(); c.set_default_timeout(5000); g = c.new_page(); out = []; errs = []
        g.on('request', lambda r: out.append(r.url) if r.url.startswith('http') and 'localhost' not in r.url else None); g.on('pageerror', lambda e: errs.append(str(e)[:100]))
        bad = []
        try:
            g.goto(U + link, timeout=8000); g.wait_for_timeout(600)
            if name == 'replay': g.evaluate('() => { while (app.replay.forward()); while (app.replay.back()); }')
            svg = g.evaluate("() => { const d = new DOMParser().parseFromString(app.snapshotSvg(), 'image/svg+xml'); return !d.querySelector('parsererror, script, img, [onload], [onerror]'); }")
            if not svg: bad.append('SVG export')
            refused = g.evaluate("document.getElementById('load-error').textContent"); g.evaluate("document.querySelector('dialog[open]')?.close()")
            if (refused == 'This board is too large.') != (name in REFUSED): bad.append('refused: ' + refused)
            g.click('#menu-export'); g.click('#share'); g.wait_for_timeout(100); g.evaluate("document.querySelector('dialog[open]')?.close()")
            if g.evaluate("window.PWNED ?? ({}).PWNED ?? ({}).innerHTML ?? null") is not None: bad.append('SCRIPT RAN or prototype changed')
            if g.evaluate("[({}).toString, ({}).valueOf, Object.keys].some((f) => typeof f !== 'function')"): bad.append('built-ins gone')
            if g.evaluate("[...document.links].some((a) => !/^(https?|data|blob):/.test(a.protocol))"): bad.append('odd link')
            if g.evaluate("document.querySelectorAll('img[src=x], svg[onload], #rules script').length"): bad.append('markup')
        except Exception as e: bad.append('stuck: ' + str(e).split('\n')[0][:90])
        if out: bad.append('fetched ' + out[0])
        bad += errs; wrong += bool(bad); print('ok ' if not bad else 'BAD', name, bad or ''); c.close()
    # a second lock: even markup that got in could not run
    m.evaluate("document.body.insertAdjacentHTML('beforeend', '<img src=x onerror=\"window.PWNED=1\">')"); m.wait_for_timeout(300)
    held = m.evaluate('window.PWNED === undefined'); wrong += not held; print('ok ' if held else 'BAD', 'the page refuses inline script')
print(wrong, 'wrong')
