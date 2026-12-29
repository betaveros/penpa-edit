from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def page():
        pg=b.new_context(viewport={'width':900,'height':850}).new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); return pg
    A=page(); A.goto('http://localhost:8803/'); A.wait_for_function('!!window.app && !!app.editor'); A.wait_for_timeout(500)
    A.click('#settings'); A.locator('[data-pref=wheelTabs]').check(); A.screenshot(path='out/settings.png'); A.keyboard.press('Escape')
    A.click('#menu-export'); A.click('#live'); A.wait_for_timeout(200); A.fill('#pref-name','β <b>x</b>'); A.locator('#pref-name').dispatch_event('change'); A.click('#live-start [data-kind=edit]'); A.wait_for_function("location.hash.includes('live=')"); A.wait_for_timeout(300); A.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    B=page(); B.goto(A.url); B.wait_for_function('!!window.app && !!app.live'); B.wait_for_timeout(800)
    box=A.locator('#board').bounding_box(); bb=B.locator('#board').bounding_box()
    B.bring_to_front(); A.mouse.move(box['x']+100, box['y']+150); A.mouse.move(box['x']+120, box['y']+151); B.wait_for_timeout(600)
    print('name', B.evaluate("[...document.querySelectorAll('#pointers .pointer span')].map(s=>[s.textContent, s.children.length, getComputedStyle(s).display])"))
    before=A.evaluate("JSON.stringify(app.editor.puzzle.layers.q.marks).length")
    A.mouse.click(box['x']+120, box['y']+151, button='middle'); B.wait_for_timeout(350)
    print('rings B', B.evaluate("document.querySelectorAll('#pointers .ping').length"), 'A', A.evaluate("document.querySelectorAll('#pointers .ping').length"), 'board unchanged', before==A.evaluate("JSON.stringify(app.editor.puzzle.layers.q.marks).length"))
    B.screenshot(path='out/ping.png', clip={'x':bb['x'],'y':bb['y'],'width':300,'height':260})
    B.wait_for_timeout(2000); print('rings after', B.evaluate("document.querySelectorAll('#pointers .ping').length"))
    B.evaluate("app.prefs.pointerNames=false; app.applyPrefs()"); print('names off', B.evaluate("[...document.querySelectorAll('#pointers .pointer span')].map(s=>getComputedStyle(s).display)"))
    # hostile pings: many at once, bad names
    B.evaluate("for (let i=0;i<500;i++) app.pointers.at({who:'evil'+(i%80), x:50+i%200, y:60, ping:true, name:{toString(){return 'x'}}})")
    B.wait_for_timeout(100) # arrows are placed on the next frame
    print('flood rings', B.evaluate("document.querySelectorAll('#pointers .ping').length"), 'pointers', B.evaluate("document.querySelectorAll('#pointers .pointer').length"))
    # wheel
    A.bring_to_front(); slot=lambda: A.evaluate("[app.editor.tool, app.editor.sub]"); s0=slot(); A.mouse.move(box['x']+120, box['y']+150); A.mouse.wheel(0,100); A.wait_for_timeout(100); s1=slot(); A.mouse.wheel(0,-100); A.wait_for_timeout(100); s2=slot()
    print('wheel', s0, s1, s2, 'slots', A.evaluate("app.editor.slots.length"))
    print(errs)
