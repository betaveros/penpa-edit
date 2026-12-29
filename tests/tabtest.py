# The Tab list: an entry matches the current choice exactly when nothing that decides the tool's behaviour differs.
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8802/index.html'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 900, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_function('!!window.app && !!app.editor'); pg.wait_for_timeout(300)
    bad = pg.evaluate("""async () => {
      const ed = app.editor, bad = [], M = await import('./src/editor/modes.js');
      const pressed = () => ed.slots.filter((s) => ed.slotMatches(s)).length;
      for (const tool of M.TOOLS) {
        const subs = M.subsOf(tool).map(([id]) => id);
        for (const sub of subs.length ? subs.slice(0, 40) : [undefined]) {
          ed.slots = []; ed.settings.customColor = null; ed.settings.secondColor = 2;
          ed.setTool(tool.id, sub); if (ed.tool !== tool.id || (sub && ed.sub !== sub)) continue;
          const where = tool.id + ' ' + sub;
          ed.pinCurrent();
          if (ed.slots.length !== 1 || pressed() !== 1) { bad.push(where + ': not pinned or not pressed'); continue; }
          ed.pinCurrent(); if (ed.slots.length) bad.push(where + ': pinning again did not remove it');
          ed.pinCurrent();
          // each thing that can be chosen: changing it must unmatch the entry exactly when it is kept
          const styles = tool.styles || [];
          if (styles.length > 1) {
            const was = ed.style, other = styles.find(([n]) => n !== was)[0];
            ed.state[tool.id][1] = other; ed.redraw();
            if ((pressed() === 0) !== M.styled(tool.id, ed.sub)) bad.push(where + ': style ' + (M.styled(tool.id, ed.sub) ? 'ignored' : 'counted'));
            if (M.styled(tool.id, ed.sub)) { ed.pinCurrent(); if (ed.slots.length !== 2) bad.push(where + ': second style not a second entry'); ed.slots.pop(); }
            ed.state[tool.id][1] = was; ed.redraw();
          }
          ed.settings.customColor = '#ff8800'; ed.redraw();
          if ((pressed() === 0) !== M.tinted(tool.id, ed.sub)) bad.push(where + ': custom colour ' + (M.tinted(tool.id, ed.sub) ? 'ignored' : 'counted'));
          ed.settings.customColor = null; ed.redraw();
          ed.settings.secondColor = 5; ed.redraw();
          if ((pressed() === 0) !== (tool.id === 'surface')) bad.push(where + ': second colour');
          ed.settings.secondColor = 2; ed.redraw();
          if (tool.id === 'symbol' && !ed.parts(ed.sub)) {
            const vs = ed.variantsFor(ed.sub);
            if (vs.length > 1) { const was = ed.variant; ed.setVariant(vs.find((v) => v !== was)); if (pressed() !== 0) bad.push(where + ': variant ignored'); ed.setVariant(was); }
          }
          if (tool.id === 'number') { ed.state.number[2] = 'U'; ed.redraw(); if (pressed() !== 0) bad.push(where + ': direction ignored'); ed.state.number[2] = 'R'; ed.redraw(); }
          if (pressed() !== 1) bad.push(where + ': not matched again after restoring');
          // going elsewhere and back through the entry restores every part of it
          const kept = JSON.stringify(ed.currentSlot());
          ed.settings.customColor = '#123456'; ed.settings.secondColor = 8; ed.setTool(tool.id === 'wall' ? 'line' : 'wall'); ed.useSlot(0);
          if (JSON.stringify(ed.currentSlot()) !== kept) bad.push(where + ': not restored: ' + JSON.stringify(ed.currentSlot()) + ' for ' + kept);
        }
      }
      return bad;
    }""")
    print(len(bad), 'problems'); [print(' ', x) for x in bad[:30]]; print(errs)
