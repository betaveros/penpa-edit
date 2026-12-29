import json, urllib.request
from playwright.sync_api import sync_playwright
def post(room, msg):
    urllib.request.urlopen(urllib.request.Request('http://localhost:8803/room/' + room, data=json.dumps(msg).encode(), method='POST')).read()
with sync_playwright() as p:
    b = p.chromium.launch(); me = b.new_context(bypass_csp=True, locale='en-US', device_scale_factor=2).new_page(); errs = []; me.on('pageerror', lambda e: errs.append(str(e)[:120]))
    me.goto('http://localhost:8803/'); me.wait_for_function('!!window.app && !!app.editor')
    me.evaluate('app.newGrid(5, 5, 38)'); me.evaluate('app.joinRoom({id: "hostile-room-1"})'); me.wait_for_function('app.room && app.room.state === "open"'); me.wait_for_timeout(300)
    cells = me.evaluate('app.editor.grid.cells')
    good = [{'prop': 'surface', 'key': str(cells[0]), 'value': 1}, {'prop': 'number', 'key': str(cells[6]), 'value': ['7', 1, '1']}, {'prop': 'symbol', 'key': str(cells[12]), 'value': [1, 'circle_L', 1]}]
    bad = [{'prop': 'surface', 'key': str(cells[1]), 'value': {'a': 1}}, {'prop': 'number', 'key': str(cells[7]), 'value': 5}, {'prop': 'number', 'key': str(cells[8]), 'value': [{'x': 1}, 'zz', None]},
           {'prop': 'symbol', 'key': str(cells[13]), 'value': [1, 'no_such_shape', 1]}, {'prop': 'symbol', 'key': str(cells[14]), 'value': 'text'}, {'prop': 'line', 'key': f'{cells[0]},{cells[1]}', 'value': {'z': 1}},
           {'prop': 'thermo', 'list': True, 'value': [[cells[20], cells[21]], 'junk', [{'a': 1}, None], 7]}, {'prop': 'numberS', 'key': '999999', 'value': [1, 2]},
           {'prop': '__proto__', 'key': '1', 'value': 1}, {'prop': 'cage', 'key': '1,2', 'value': 'x'}, {'prop': 'wall', 'key': f'{cells[2]},{cells[3]}', 'value': []}]
    post('hostile-room-1', {'t': 'op', 'c': 'evil', 'id': 'x1', 'layer': 'q', 'ops': bad + good})
    me.wait_for_timeout(500); me.locator('#board').screenshot(path='out/hostile.png')
    print('page errors after malformed marks:', errs, '| good marks present:', me.evaluate('(() => { const m = app.editor.puzzle.layers.q.marks; return [!!m.surface[%d], !!m.number[%d], !!m.symbol[%d]] })()' % (cells[0], cells[6], cells[12])))
    # flood
    import threading
    def flood():
        for i in range(2600): post('hostile-room-1', {'t': 'op', 'c': 'evil', 'id': 'f%d' % i, 'layer': 'q', 'ops': [{'prop': 'surface', 'key': str(cells[i % 25]), 'value': 1 + i % 9}]})
    t = threading.Thread(target=flood); t.start()
    for _ in range(40):
        me.wait_for_timeout(250)
        if me.evaluate('app.room.state') == 'flooded': break
    print('after a flood: state', me.evaluate('app.room.state'), '| indicator', me.evaluate('document.getElementById("room").textContent'), '| page still responds', me.evaluate('1 + 1'))
    t.join(); b.close()
