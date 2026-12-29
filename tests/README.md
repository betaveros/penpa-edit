# Differential tests

These drive the original Penpa and this app side by side in headless Chromium and compare what
ends up on the board (or on screen). They are the scripts used during development, as they were:
some are current, some lag behind the interface.

Needs Python 3 with Playwright (`pip install playwright && playwright install chromium`) and a
checkout of [swaroopg92/penpa-edit](https://github.com/swaroopg92/penpa-edit).

    cd tests && mkdir -p out              # scripts run from here; screenshots and logs go to out/
    PENPA=../../penpa-edit sh serve.sh    # Penpa on :8801, this app on :8802
    python3 difftest.py combi             # scripted gestures, by mode name pattern, square boards
    python3 difftest3.py hex combi        # the same on another board
    python3 smoke.py                      # every tool on every board, looking for errors

| Script | Checks |
|---|---|
| `difftest.py`, `difftest3.py` | scripted mouse and key input gives the same marks as Penpa |
| `touchtest.py` | the composite scripts replayed as touches |
| `spectest.py` | each special composite gesture on another composite and button |
| `pltest.py` | puzz.link addresses decode as in Penpa (`plcases.json`) |
| `convtest.py` | links survive decoding and encoding |
| `clipkeys.py` | copy, cut and paste keys |
| `tabtest.py` | Tab-list entries match the current choice exactly when nothing that decides the tool's behaviour differs |
| `eviltest.py` | links made to do harm: script, prototype tricks, replays, oversized boards |
| `livetest.py`, `roomkind.py`, `cursortest.py`, `pingtest.py`, `hostile.py` | live rooms, rooms on Problem or Solution, their pointers, names and pings (needs `PORT=8803 python3 relay/relay.py`), and a misbehaving server |
| `i18ntest.py`, `settest.py`, `wraptest.py`, `asktest.py`, `edgetest.py`, `smoke.py` | interface checks |

The page's Content Security Policy blocks `eval`, which Playwright's `wait_for_function` needs to poll, so tests that
wait that way open their pages with `bypass_csp=True`.
