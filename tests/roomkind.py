# A room is on Problem or on Solution: which layer people start on, and whether editing the problem is asked about.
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
        g = b.new_context(bypass_csp=True, viewport={'width': 390, 'height': 800}).new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:300])); g.goto(url); ready(g); return g
    layer = lambda g: g.evaluate('app.editor.layerId')
    asked = lambda g: g.evaluate("document.querySelector('dialog[open]')?.id || ''")
    edit = lambda g, name: g.click(f'[data-row=edit] button:text-is("{name}")')
    marks = lambda g, l: g.evaluate(f"Object.keys(app.editor.puzzle.layers.{l}.marks.surface || {{}}).length")
    def start(kind):
        g = page(U); g.evaluate("app.editor.puzzle.set('surface', app.editor.grid.cells[0], 1)")
        g.click('#menu-export'); g.click('#live'); g.wait_for_timeout(200)
        if kind == 'a': g.screenshot(path='out/roomkind.png')
        g.click(f'#live-start [data-layer={kind}]'); g.wait_for_function('app.room && app.room.state === "open"'); g.wait_for_timeout(300)
        state = g.inner_text('#live-state'); link = g.input_value('#live-link'); g.evaluate("document.querySelector('dialog[open]').close()")
        return g, link, state
    A, link, state = start('q')
    check('problem: link', 'on=' in link, False); check('problem: says', state, '1 here. The link opens on Problem.'); check('problem: starter stays on', layer(A), 'q')
    B = page(link); check('problem: joiner on', layer(B), 'q'); check('problem: has the board', marks(B, 'q'), 1)
    edit(B, 'Solution'); edit(B, 'Problem'); check('problem: not asked', (asked(B), layer(B)), ('', 'q'))
    C = page(U); C.evaluate("app.editor.setLayer('a'); app.editor.puzzle.set('surface', app.editor.grid.cells[5], 1)"); C.wait_for_timeout(700); C.goto(link); C.reload(); ready(C); check('problem: joiner whose last board was on Solution', (layer(C), marks(C, 'q')), ('q', 1))
    A, link, state = start('a')
    check('solution: link', link.endswith('&on=solution'), True); check('solution: address is the link', A.url == link, True)
    check('solution: says', state, '1 here. The link opens on Solution.'); check('solution: starter on', layer(A), 'a')
    B = page(link); check('solution: joiner on', layer(B), 'a'); check('solution: has the board', marks(B, 'q'), 1)
    B.evaluate("app.editor.puzzle.set('surface', app.editor.grid.cells[3], 1)"); A.wait_for_timeout(500)
    check('solution: a mark lands on the solution', (marks(A, 'q'), marks(A, 'a')), (1, 1))
    edit(B, 'Problem'); check('solution: asked first', (asked(B), layer(B)), ('confirm-dialog', 'a'))
    B.keyboard.press('Escape'); check('solution: declining stays', layer(B), 'a')
    B.reload(); ready(B); check('solution: reload', (layer(B), marks(B, 'a')), ('a', 1)); B.keyboard.press('F2'); check('solution: F2 asks after a reload', (asked(B), layer(B)), ('confirm-dialog', 'a')); B.keyboard.press('Escape')
    A.evaluate('app.live.sendBoard()'); B.wait_for_timeout(700); B.keyboard.press('F2'); check('solution: still asks after a whole board arrives', (asked(B), layer(B)), ('confirm-dialog', 'a'))
    print(len(bad), 'wrong', errs)
