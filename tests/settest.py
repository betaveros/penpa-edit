from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':850}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto('http://localhost:8802/index.html'); pg.wait_for_timeout(600)
    pg.evaluate("localStorage.removeItem('penpa-beta:settings')"); pg.reload(); pg.wait_for_timeout(600)
    ev=lambda js: pg.evaluate(js)
    # shortcuts
    ev("app.editor.setTool('sudoku','1')"); pg.click('#board', position={'x':60,'y':60}); pg.keyboard.press('x'); r1=ev("[app.editor.tool, app.editor.sub]"); pg.keyboard.press('v'); r2=ev("app.editor.tool")
    print('zxcv', r1, r2)
    # centre marks size
    ev("app.editor.setTool('sudoku','3')"); pg.click('#board', position={'x':60,'y':60})
    for k in '123': pg.keyboard.press(k)
    print('auto', ev("JSON.stringify(Object.values(app.editor.puzzle.layers.q.marks.number||{}).concat(Object.values(app.editor.puzzle.layers.a.marks.number||{})))"))
    pg.click('#settings'); pg.wait_for_timeout(200); pg.screenshot(path='out/settings.png')
    pg.select_option('#pref-pencil','small'); pg.uncheck('[data-pref=timer]'); pg.check('[data-pref=outlineText]'); pg.check('[data-pref=normalBottom]'); pg.uncheck('[data-pref=shortcuts]')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    pg.click('#board', position={'x':100,'y':60})
    for k in '45': pg.keyboard.press(k)
    print('small', ev("JSON.stringify(Object.values(app.editor.puzzle.layers.q.marks.number||{}))"), 'timer hidden', ev("document.getElementById('timer').parentElement.hidden"))
    pg.keyboard.press('x'); print('no shortcut', ev("[app.editor.tool, app.editor.sub]"))
    print('stored', ev("localStorage.getItem('penpa-beta:settings')"))
    pg.reload(); pg.wait_for_timeout(600); print('after reload timer hidden', ev("document.getElementById('timer').parentElement.hidden"), ev("app.editor.settings.pencilSize"))
    # keypad sets
    ev("app.prefs.keypad = true; app.editor.setTool('number','1')"); pg.wait_for_timeout(200); pg.click('#board', position={'x':140,'y':100})
    pg.click('#keypad-sets [data-set=ja_K]'); pg.wait_for_timeout(100); pg.click('#keypad-keys [data-key=ア]'); pg.click('#keypad-keys [data-key=イ]')
    pg.click('#keypad-sets [data-set=Greek]'); pg.wait_for_timeout(100); pg.click('#keypad-keys [data-key=ω]')
    print('kana', ev("JSON.stringify(Object.values(app.editor.puzzle.layers.q.marks.number||{}).map(v=>v[0]))"))
    pg.screenshot(path='out/keypad.png')
    pg.click('#keypad-sets [data-set=Text]'); pg.wait_for_timeout(100); pg.fill('#keypad-input','héllo 数独'); pg.click('#keypad-text button'); pg.wait_for_timeout(100)
    print('text', ev("JSON.stringify(Object.values(app.editor.puzzle.layers.q.marks.number||{}).map(v=>v[0]))"))
    pg.screenshot(path='out/keypad2.png')
    # source + share
    pg.click('#menu-export'); pg.click('#share'); pg.fill('#meta-source','https://example.com/x'); pg.wait_for_timeout(300)
    link=ev("document.getElementById('share-link').value"); print('file', ev("[document.getElementById('share-file').download, document.getElementById('share-file').hidden]"))
    pg.keyboard.press('Escape'); ev("app.load(%s)"%json.dumps(link)); pg.wait_for_timeout(400); print('source kept', ev("app.editor.puzzle.meta.source"))
    ev("localStorage.removeItem('penpa-beta:settings')")
    print(errs)
