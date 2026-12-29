import json, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
STATE = '''() => { const p = app.editor.puzzle, o = { nx: p.grid.nx, ny: p.grid.ny }; for (const l of ['q', 'a']) for (const [k, v] of Object.entries(p.layers[l].marks)) if ((Array.isArray(v) ? v.length : Object.keys(v).length)) o[l + k] = v; return JSON.stringify(o); }'''
with sync_playwright() as p:
    b = p.chromium.launch()
    def page():
        pg = b.new_context(bypass_csp=True, locale='en-US').new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200])); return pg
    A, B = page(), page()
    def same(*pages, wait=500):
        pages[0].wait_for_timeout(wait); s = [pg.evaluate(STATE) for pg in pages]; return all(x == s[0] for x in s), s[0][:110]
    A.goto('http://localhost:8803/'); A.wait_for_function('!!window.app && !!app.editor')
    A.evaluate('''(() => { app.newGrid(6, 6, 38); const c = app.editor.grid.cells, p = app.editor.puzzle; p.set("surface", c[0], 1); p.set("number", c[1], ["3", 1, "1"]); })()''')
    # through the UI: Export -> Live -> Start a room
    A.click('#menu-export'); A.click('#live'); A.click('#live-start [data-layer=q]'); A.wait_for_function('app.room && app.room.state === "open"')
    link = A.evaluate('document.getElementById("live-link").value'); print('link', link[:36], '…', 'indicator:', A.evaluate('document.getElementById("room").textContent'))
    A.evaluate('document.getElementById("export-dialog").close()')
    B.goto(link); B.wait_for_function('!!window.app && app.room && app.room.state === "open"'); print('1 join gets the board', same(A, B))
    print('  members', A.evaluate('app.room.members'), B.evaluate('app.room.members'))
    A.evaluate('app.editor.puzzle.set("surface", app.editor.grid.cells[5], 2)'); B.evaluate('app.editor.puzzle.set("number", app.editor.grid.cells[7], ["9", 2, "1"])'); print('2 edits both ways', same(A, B))
    A.evaluate('app.editor.puzzle.set("surface", app.editor.grid.cells[9], 3)'); B.evaluate('app.editor.puzzle.set("surface", app.editor.grid.cells[9], 4)'); print('3 same cell at once', same(A, B))
    A.evaluate('app.editor.puzzle.undo()'); print('4 undo travels', same(A, B))
    B.evaluate('app.editor.setLayer("a"); app.editor.puzzle.set("line", "30,31", 3); app.editor.setTool("line")'); print('5 solution layer', same(A, B))
    A.evaluate('app.editor.setTool("special"); app.editor.puzzle.setList("thermo", [[30, 31, 32]], [null])'); print('6 special list', same(A, B))
    B.evaluate('app.newGrid(4, 5, 38)'); print('7 new grid', same(A, B), 'A keeps tool:', A.evaluate('app.editor.tool'))
    A.evaluate('app.editor.puzzle.set("surface", app.editor.grid.cells[2], 1)'); A.click('#menu-grid'); A.click('#transform'); A.click('[data-do="rotate:1"]'); A.evaluate('document.getElementById("grid-dialog").close()'); print('8 rotate', same(A, B))
    # many edits: compaction, then a late joiner
    A.evaluate('(() => { const c = app.editor.grid.cells, p = app.editor.puzzle; for (let i = 0; i < 320; i++) p.set("surface", c[i % c.length], 1 + (i % 9)); })()'); print('9 320 edits', same(A, B, wait=1500))
    raw = subprocess.run(['curl', '-s', '-m', '2', 'http://localhost:8803/room/' + link.split('live=')[1].split('.')[0] + '/events'], capture_output=True, text=True).stdout
    st = json.loads(raw.split('data: ', 1)[1].split('\n')[0]); print('  server holds a board link of', len(st['board']['link']), 'chars and', len(st['marks']), 'marks after 320 edits')
    C = page(); C.goto(link); C.wait_for_function('!!window.app && app.room && app.room.state === "open"'); print('10 late joiner', same(A, B, C))
    # the relay loses everything
    subprocess.run(['pkill', '-f', 'relay/relay.py']); time.sleep(1); subprocess.Popen('PORT=8803 python3 ../relay/relay.py > out/relay.log 2>&1', shell=True); A.wait_for_timeout(6000)
    B.evaluate('app.editor.puzzle.set("surface", app.editor.grid.cells[0], 7)'); print('11 relay restarted empty', same(A, B, C, wait=2500), A.evaluate('app.room.state'))
    A.click('#room'); A.click('#live-leave'); A.evaluate('app.editor.puzzle.set("surface", app.editor.grid.cells[1], 8)'); ok, _ = same(A, B); print('12 after leaving, edits stay local:', not ok, 'hash', A.evaluate('location.hash') or '(none)')
    print('errors', A.errs, B.errs, C.errs)
    b.close()
