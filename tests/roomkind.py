# A room is for editing or for solving: which layer people start on, and whether editing the problem is asked about.
# Needs the relay: PORT=8803 python3 relay/relay.py
from playwright.sync_api import sync_playwright
U = 'http://localhost:8803/'
bad = []
def check(what, got, want):
    print('ok ' if got == want else 'BAD', what, got)
    if got != want: bad.append(what)
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    def ready(g): g.wait_for_function('!!window.app && !!app.editor'); g.wait_for_timeout(700)
    def page(url):
        g = b.new_context(viewport={'width': 390, 'height': 800}).new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:300])); g.goto(url); ready(g); return g
    layer = lambda g: g.evaluate('app.editor.layerId')
    asked = lambda g: g.evaluate("document.querySelector('dialog[open]')?.id || ''")
    marks = lambda g, l: g.evaluate(f"Object.keys(app.editor.puzzle.layers.{l}.marks.surface || {{}}).length")
    def start(kind):
        g = page(U); g.evaluate("app.editor.puzzle.set('surface', app.editor.grid.cells[0], 1)")
        g.click('#menu-export'); g.click('#live'); g.wait_for_timeout(200)
        if kind == 'solve': g.screenshot(path='out/roomkind.png')
        g.click(f'#live-start [data-kind={kind}]'); g.wait_for_function('app.room && app.room.state === "open"'); g.wait_for_timeout(300)
        state = g.inner_text('#live-state'); link = g.input_value('#live-link'); g.evaluate("document.querySelector('dialog[open]').close()")
        return g, link, state
    A, link, state = start('edit')
    check('editing: link', 'for=' in link, False); check('editing: says', state, '1 here. The link is for editing.'); check('editing: starter stays on', layer(A), 'q')
    B = page(link); check('editing: joiner on', layer(B), 'q'); check('editing: has the board', marks(B, 'q'), 1)
    B.click('text=Solution'); B.click('text=Problem'); check('editing: not asked', (asked(B), layer(B)), ('', 'q'))
    A, link, state = start('solve')
    check('solving: link', link.endswith('&for=solving'), True); check('solving: address is the link', A.url == link, True)
    check('solving: says', state, '1 here. The link is for solving.'); check('solving: starter on', layer(A), 'a')
    B = page(link); check('solving: joiner on', layer(B), 'a'); check('solving: has the board', marks(B, 'q'), 1)
    B.evaluate("app.editor.puzzle.set('surface', app.editor.grid.cells[3], 1)"); A.wait_for_timeout(500)
    check('solving: a mark lands on the solution', (marks(A, 'q'), marks(A, 'a')), (1, 1))
    B.click('text=Problem'); check('solving: asked first', (asked(B), layer(B)), ('confirm-dialog', 'a'))
    B.keyboard.press('Escape'); check('solving: declining stays', layer(B), 'a')
    B.reload(); ready(B); check('solving: reload', (layer(B), marks(B, 'a')), ('a', 1)); B.keyboard.press('F2'); check('solving: F2 asks after a reload', (asked(B), layer(B)), ('confirm-dialog', 'a')); B.keyboard.press('Escape')
    A.evaluate('app.live.sendBoard()'); B.wait_for_timeout(700); B.keyboard.press('F2'); check('solving: still asks after a whole board arrives', (asked(B), layer(B)), ('confirm-dialog', 'a'))
    print(len(bad), 'wrong', errs)
