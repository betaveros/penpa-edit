from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':800})
    pg.goto('http://localhost:8802/index.html'); pg.wait_for_timeout(600)
    for t in pg.evaluate("import('./src/editor/modes.js').then(m=>m.TOOLS.map(t=>t.id))"):
        pg.evaluate(f"app.editor.setTool('{t}')"); pg.wait_for_timeout(120)
        r=pg.evaluate("""(() => { const out = {}; for (const id of ['sub','items','style','options']) { const b = document.querySelector(`#controls [data-row=${id}] > div`); if (!b || b.closest('[hidden]') || !b.children.length) continue;
          const tops = new Set([...b.children].map(c => Math.round(c.getBoundingClientRect().top))); const last = b.lastElementChild.getBoundingClientRect(); const first=b.firstElementChild.getBoundingClientRect();
          out[id] = [tops.size, Math.round(b.getBoundingClientRect().right - last.right), [...b.children].filter(c=>Math.round(c.getBoundingClientRect().top)!==Math.round(first.top)).map(c=>c.textContent.slice(0,14)).join('|').slice(0,60)]; } return out; })()""")
        print(t, r)
