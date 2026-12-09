from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(locale='en-US'); me = ctx.new_page(); errs = []; me.on('pageerror', lambda e: errs.append(str(e)))
    me.goto('http://localhost:8802/index.html'); me.wait_for_function('!!window.app && !!app.editor')
    op = lambda: me.evaluate('!!document.querySelector("dialog[open]")')
    me.click('#menu-export'); me.evaluate("document.getElementById('share').click()"); me.wait_for_timeout(100); r = me.evaluate('(() => { const r = document.querySelector("dialog[open]").getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })()')
    me.mouse.click(r[0] + 5, r[1] + 5); print('click on padding keeps open:', op())
    me.mouse.move(r[0] + 60, r[1] + 60); me.mouse.down(); me.mouse.move(r[0] - 30, r[1] + 60); me.mouse.up(); print('drag out keeps open:', op())
    me.mouse.click(r[0] - 30, r[1] + 60); print('click outside closes:', not op())
    me.evaluate('''(() => { app.newGrid(5,5,38); const e = app.editor, p = e.puzzle, c = e.grid.cells; e.setTool("sudoku");
      p.set("number", c[0], ["3", 1, "1"]); p.set("number", c[7], ["3", 1, "1"]); p.set("number", c[9], ["4", 1, "1"]); })()''')
    me.wait_for_timeout(100)
    xy = me.evaluate('(() => { const r = app.canvas.getBoundingClientRect(), g = app.editor.grid, [x, y] = g.xy(g.cells[0]); return [r.left + x * r.width / g.canvasx, r.top + y * r.height / g.canvasy] })()')
    me.mouse.dblclick(xy[0], xy[1]); me.wait_for_timeout(100)
    c = me.evaluate('app.editor.grid.cells'); sel = me.evaluate('app.editor.selection')
    print('dblclick selects same digit:', sorted(sel) == sorted([c[0], c[7]]), 'marks intact', me.evaluate('Object.keys(app.editor.puzzle.layers.q.marks.number).length'))
    print('errors', errs); b.close()
