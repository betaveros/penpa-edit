# Open the app, make each kind of board, poke every tool; report script errors.
import sys
from playwright.sync_api import sync_playwright
TYPES = ['square', 'hex', 'tri', 'pyramid', 'iso', 'truncated_square', 'tetrakis_square', 'snub_square', 'cairo_pentagonal', 'rhombitrihexagonal', 'deltoidal_trihexagonal', 'penrose_P3']
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 1000})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type in ('error', 'warning') else None)
    pg.goto('http://localhost:8802/index.html'); pg.wait_for_timeout(600)
    for t in TYPES:
        n0 = len(errs)
        pg.evaluate("document.getElementById('new-grid').click()"); pg.select_option('#new-type', t)
        if t != 'square': pg.fill('#new-side', '4')
        pg.click('#new-form button[type=submit]'); pg.evaluate("document.getElementById('confirm-dialog').open && document.getElementById('confirm-yes').click()"); pg.wait_for_timeout(150)
        box = pg.locator('#board').bounding_box()
        tools = pg.evaluate("[...document.querySelectorAll('[data-row=mode] button')].map(b => b.textContent)")
        for tool in tools:
            pg.evaluate("t => [...document.querySelectorAll('[data-row=mode] button')].find(b => b.textContent === t).click()", tool); pg.wait_for_timeout(30)
            subs = pg.evaluate("[...document.querySelectorAll('[data-row=sub] button')].map(b => b.textContent)")
            for i in range(max(1, len(subs))):
                if subs: pg.evaluate("i => document.querySelectorAll('[data-row=sub] button')[i]?.click()", i); pg.wait_for_timeout(30)
                cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
                pg.mouse.move(cx - 30, cy - 12); pg.mouse.down()
                for k in range(1, 9): pg.mouse.move(cx - 30 + k * 12, cy - 12 + k * 7)
                pg.mouse.up(); pg.keyboard.press('5'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowUp')
                pg.mouse.click(cx + 40, cy + 30, button='right')
        pg.evaluate("document.getElementById('transform').click()"); pg.click('[data-do="rotate:1"]'); pg.click('[data-do="mirror:0"]'); pg.click('#grid-dialog .close')
        print(t, len(tools), 'tools;', len(errs) - n0, 'errors', list(dict.fromkeys(errs[n0:]))[:4])
        if len(sys.argv) > 1: pg.screenshot(path=f'out/smoke_{t}.png')
    b.close()
