# Live rooms: one person's pointer shows up on the other's board, and goes when they leave.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def page():
        pg=b.new_context(viewport={'width':900,'height':850}).new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); return pg
    A=page(); A.goto('http://localhost:8803/'); A.wait_for_function('!!window.app && !!app.editor'); A.wait_for_timeout(500)
    A.click('#menu-export'); A.click('#live'); A.wait_for_timeout(200); A.click('#live-start [data-kind=edit]'); A.wait_for_function("location.hash.includes('live=')"); A.wait_for_timeout(300); A.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    B=page(); B.goto(A.url); B.wait_for_function('!!window.app && !!app.live'); B.wait_for_timeout(800)
    box=A.locator('#board').bounding_box()
    B.bring_to_front(); A.mouse.move(box['x']+100, box['y']+150); A.mouse.move(box['x']+101, box['y']+151); B.wait_for_timeout(600)
    bb=B.locator('#board').bounding_box()
    cur=B.evaluate("[...document.querySelectorAll('#pointers > .pointer')].map(s=>{const r=s.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), s.hidden]})")
    print('B sees', cur, 'expected about', [round(bb['x']+101), round(bb['y']+151)], '| A sees own', A.evaluate("document.querySelectorAll('#pointers > .pointer').length"))
    A.mouse.move(box['x']+300, box['y']+40); B.wait_for_timeout(500)
    print('moved', B.evaluate("[...document.querySelectorAll('#pointers > .pointer')].map(s=>{const r=s.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]})"), 'expected', [round(bb['x']+300), round(bb['y']+40)])
    B.screenshot(path='out/cursor.png', clip={'x':bb['x'],'y':bb['y'],'width':380,'height':200})
    A.mouse.move(box['x']-50, box['y']-80); B.wait_for_timeout(500); print('left the board', B.evaluate("document.querySelectorAll('#pointers > .pointer').length"))
    A.mouse.move(box['x']+200, box['y']+200); B.wait_for_timeout(500); print('back', B.evaluate("document.querySelectorAll('#pointers > .pointer').length"))
    A.close(); B.wait_for_timeout(1200); print('A closed', B.evaluate("document.querySelectorAll('#pointers > .pointer').length"), 'members', B.evaluate("app.room.members"))
    # edits still travel
    print(errs)
