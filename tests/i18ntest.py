import json, re, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ['ja', 'zh', 'en']:
        ctx = b.new_context(locale={'ja': 'ja-JP', 'zh': 'zh-CN', 'en': 'en-US'}[lang]); pg = ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script('window.__untranslated = new Set()')
        pg.goto('http://localhost:8802/index.html'); pg.wait_for_function('!!window.app && !!app.editor')
        assert pg.evaluate('document.getElementById("language").value') == lang, lang
        # every mode, every sub category, then the dialogs
        n = pg.evaluate('document.querySelectorAll("[data-row=mode] button").length')
        for i in range(n):
            pg.evaluate('i => document.querySelectorAll("[data-row=mode] button")[i].click()', i); pg.wait_for_timeout(40)
            m = pg.evaluate('document.querySelectorAll("[data-row=sub] button").length')
            for j in range(m):
                pg.evaluate('j => document.querySelectorAll("[data-row=sub] button")[j]?.click()', j); pg.wait_for_timeout(25)
        for d in ['new-grid', 'transform', 'backdrop', 'screenshot', 'share', 'io-sudoku', 'load', 'help']:
            pg.evaluate('d => { document.getElementById(d).click(); }', d); pg.wait_for_timeout(60)
            if d == 'share':
                for k in ['solve', 'check', 'replay', 'contest']: pg.evaluate('k => document.querySelector(`[data-kind=${k}]`).click()', k); pg.wait_for_timeout(60)
            pg.evaluate('for (const x of document.querySelectorAll("dialog[open]")) x.close()')
        miss = [m for m in pg.evaluate('[...window.__untranslated]') if re.search('[A-Za-z]{3}', m)]
        text = pg.evaluate('document.body.innerText')
        left = sorted(set(re.findall(r'[A-Z][a-z]{3,}(?: [a-z]+)*', text)))
        print(lang, 'errors', errs[:2], '| untranslated via t():', miss[:40], '| english on page:', left[:40])
        if lang == 'ja': pg.screenshot(path='out/ja.png')
        ctx.close()
    b.close()
