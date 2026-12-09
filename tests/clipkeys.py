from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(locale='en-US'); ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    me = ctx.new_page(); errs = []; me.on('pageerror', lambda e: errs.append(str(e)))
    me.goto('http://localhost:8802/index.html'); me.wait_for_function('!!window.app && !!app.editor')
    me.evaluate('''(() => { app.newGrid(6,6,38); const e = app.editor, p = e.puzzle, c = e.grid.cells; e.setTool("sudoku");
      p.set("number", c[0], ["3", 1, "1"]); p.set("surface", c[1], 2); p.set("line", Math.min(c[0],c[1]) + "," + Math.max(c[0],c[1]), 3); e.selection = [c[0], c[1]]; })()''')
    me.locator('#board').focus() if False else None
    me.keyboard.press('Control+c'); me.evaluate('app.editor.selection = [app.editor.grid.cells[14]]'); me.keyboard.press('Control+v'); me.wait_for_timeout(100)
    q = me.evaluate('(() => { const m = app.editor.puzzle.layers.q.marks; return [Object.keys(m.number).length, Object.keys(m.surface).length, Object.keys(m.line).length] })()')
    print('after paste', q)
    me.keyboard.press('Control+z'); me.wait_for_timeout(50); print('undo is one step', me.evaluate('Object.keys(app.editor.puzzle.layers.q.marks.number).length'))
    me.evaluate('app.editor.selection = [app.editor.grid.cells[0], app.editor.grid.cells[1]]'); me.keyboard.press('Control+x'); me.wait_for_timeout(50)
    print('after cut', me.evaluate('(() => { const m = app.editor.puzzle.layers.q.marks; return [Object.keys(m.number).length, Object.keys(m.surface).length, Object.keys(m.line).length] })()'), errs)
    # number mode: no selection, cursor cell
    me.evaluate('(() => { const e = app.editor; e.setTool("number"); e.selection = []; e.cursor = e.grid.cells[20]; })()'); me.keyboard.press('Control+v'); me.wait_for_timeout(50)
    print('paste at number cursor', me.evaluate('JSON.stringify(app.editor.puzzle.layers.q.marks.number)'))
    b.close()
