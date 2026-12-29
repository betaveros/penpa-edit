# β's Penpa

A pencil-puzzle editor based on [Penpa+](https://swaroopg92.github.io/penpa-edit/) by
[swaroopg92 and contributors](https://github.com/swaroopg92/penpa-edit/blob/master/CREDITS.md): a
restructured rewrite with a reworked interface. It covers square, sudoku and kakuro boards and the
boards whose cells are hexagons, triangles, bricks, cube faces, tiling pieces or Penrose rhombi.
It opens Penpa links and writes links Penpa can open; puzzle data is Penpa's, unchanged.

## Running it

Static files, no build step and no dependencies.

    python3 -m http.server 8000      # then open http://localhost:8000/

Any static host works, GitHub Pages included (serve the repository root). A Penpa link's
`#m=edit&p=…` (or `?m=…`) appended to the page address opens directly.

Live rooms need the small server in `relay/`, which also serves these files:

    pip install aiohttp              # its one package (3.9 or later); Python 3.9 or later
    python3 relay/relay.py           # PORT, HOST, DATA_DIR and others in its header

On a static host the Live tab is simply not offered.

## Repository

    index.html, style.css, src/   the app
    relay/                        the optional server for live rooms
    tools/                        scripts that regenerate the files ported from Penpa
    tests/                        differential tests against Penpa (see tests/README.md)
    tests/pages/                  the page `pltest.py` decodes puzz.link addresses on

Ported from Penpa at commit `34e3fe9` (2 June 2026). Penpa is MIT-licensed; its notice is in
`src/legacy/LICENSE-penpa.txt` and covers the ported files listed under "Ported, not rewritten".
The whole repository is MIT-licensed; `LICENSE` carries Penpa's copyright lines alongside this one's.

## Layout

    src/penpa/codec.js     Penpa link ⇄ plain PenpaFile (inflate, token table, records)
    src/penpa/convert.js   PenpaFile ⇄ Puzzle
    src/collab/            live rooms: room.js (connection to the server), session.js (keeping boards the same)
    relay/relay.py         the server: these static files plus the relay for live rooms
    src/penpa/puzzlink.js  puzz.link address → Puzzle (a board for Penpa's decoder to write on)
    src/grid/square.js     square boards: point numbering, adjacency, coordinates, hit-testing
    src/grid/points.js     every other board, as a table of points, behind the same interface
    src/model/puzzle.js    two layers of marks, edits, undo steps
    src/model/transform.js rotate, mirror, add or remove rows and columns
    src/model/presets.js   new boards of every kind; display settings
    src/model/replay.js    a recorded solve in Penpa's link form, and its playback
    src/render/            renderer.js draws a Puzzle; style.js is the numbered style table;
                           profile.js holds what differs per board (pass order, sizes, number layouts)
    src/editor/modes.js    the catalogue of tools, submodes and styles (drives the toolbar)
    src/editor/boards.js   which tools, submodes and shapes each kind of board offers
    src/editor/genres.js   tool sets that fill the Tab list for a genre
    src/editor/editor.js   active tool, cursor, selection, tab list; routes input
    src/editor/tools.js    the tools
    src/ui/                toolbar, swatches, help, background picture; i18n.js and lang.js (日本語, 中文)
    src/legacy/            code lifted from Penpa unchanged, behind an adapter (see below)

Data flows one way: tools call `Puzzle.set`, the puzzle notifies, the renderer reads.
Tools and renderer talk to a grid only through what both grid classes offer (nearest point of
given kinds, neighbours, a cell's vertices and edges), never through index arithmetic.
Point indices, mark shapes and style numbers are Penpa's, because links store them.

## Ported, not rewritten

Leaf libraries lifted from Penpa by the scripts in `tools/` (MIT, see
`src/legacy/LICENSE-penpa.txt`):

- `src/render/glyphs.js`: how each Shape is drawn; `board_glyphs.js`: the shapes that differ on non-square boards.
- `src/legacy/grids.js`: the point tables of the non-square boards and which points each mode snaps to.
- `src/legacy/composite.js`: the gesture handlers of the Composite submodes.
- `src/legacy/solution.js`: the canonical answer string used by answer checking.
- `src/legacy/conflicts.js`, `regions.js`: duplicate-digit and similar conflict checks.
- `src/legacy/puzzlink.js`: the decoder for each puzz.link genre.

`src/legacy/host.js` gives all but the first the slice of Penpa's `pu` object they expect.

## Different from Penpa on purpose

- Right-click in Line and Edge places a cross, as the right button places the second colour in Surface.
- Multi-part shapes whose parts are all off are removed rather than kept as empty marks.
- Rotating a square board swaps the canvas sides.
- Outside square and hexagon boards the arrow keys move the cursor to the neighbour that lies that
  way on screen (Penpa's own tables there are irregular, or do nothing).
- A shape a board cannot draw is skipped; Penpa stops drawing the rest of the board.
- Penpa's Constraints list hides the modes a genre does not use; here "Tools for…" fills the Tab list
  with the ones it does, and nothing is hidden.
- New Grid keeps the background picture, so a board can be resized to fit a picture being traced.

## Other things it does

- **puzz.link import**: Load takes puzz.link, pzv.jp and pzprxs addresses. All 414 addresses in Penpa's own test list give the same board as Penpa.
- **Contest links**: Share → Contest makes Penpa's contest-mode link (solve only, no answer check). Opened here or in Penpa, undo, erasing everything and sharing are off.
- **SVG**: Screenshot gives the board as SVG as well as PNG. `render/svg.js` is a stand-in canvas that records the renderer's drawing calls, so the SVG is the same drawing.
- **Languages**: English, Japanese and Chinese. `t()` in `ui/i18n.js` is keyed by the English text; `el()` passes every piece of interface text through it.
- **Copy, cut, paste** of the selected cells (Ctrl+C/X/V) on square, hexagon and triangle boards, in Penpa's clipboard format, so cells move between the two editors. `editor/clipboard.js`.

## Settings

`ui/prefs.js` keeps the user's settings in the browser (`penpa-beta:settings`); the Settings dialog's
controls carry `data-pref` and are bound to it. They are Penpa's settings that are not tied to one mode:
timer, outline on text, the size of Sudoku centre marks, Sudoku digits at the bottom, the on-screen
keypad, the Z X C V keys, the scroll wheel stepping through the Tab list,
the middle button, Star Battle's edge dots by touch, conflict marking (also off for one puzzle), any
colour matching green in the answer check, a warning before leaving, and keeping the board in the page
address. Left out on purpose: Penpa's layouts, dark theme, TinyURL shortening and the quick panel button.
The keypad's character sets (`ui/keysets.js`) are Penpa's panel sets, with a Text tab for typing whole text.

## Safety of links

A link's contents are treated as hostile. They reach the page as text or as drawing on a canvas, never as HTML; names in
them count only if they are real mark tables, tools or tabs; boards far larger than any editor makes are refused. A Content
Security Policy in `index.html` lets only the site's own files run as script. One thing a link can do, as in Penpa: a
background picture named by address is fetched on opening, so its host sees the visit.

## Live rooms

Export → Live makes a room with the current board on the server the page came from and gives its link;
everyone who opens the link edits the same board, both layers of it. Starting one means choosing the layer
people start on: **Problem** (`…#live=<id>`) or **Solution** (`…#live=<id>&on=solution`), where they are also
asked before editing the problem, as with a solving link. The choice is only in the link. The Live tab only shows when that server is the one below.

**Pointers.** Each person sees the others' pointers over the board as small coloured arrows
(`ui/pointers.js`): a mouse while it is over the board, a finger while it touches. Positions are in the
board's own coordinates, sent at most about twelve times a second, passed on by the server at once and
never stored; the server says a pointer is gone when its owner's connection ends. Nothing identifies
anyone beyond a random name made for the visit, which only gives the arrow its colour.
A pointer message may also carry `name` (set in the Live tab, shown beside the arrow as text, clipped to
24 characters; names can be hidden) and `ping: true` (the middle button over the board): a ring
spreads from that spot on everyone's board. Pings are sent at most about three a second, and a page
shows at most 24 rings at once and one per person each quarter second.

**Server.** `python3 relay/relay.py`, then open http://localhost:8080/ — one file, Python 3.9+ with aiohttp
(`pip install -r relay/requirements.txt`).
It serves this folder as plain static files and keeps rooms under `/room`. Settings are environment
variables: `PORT` (8080), `HOST` (127.0.0.1, this machine only; `0.0.0.0` to be reachable directly), `STATIC_DIR` (this folder), `DATA_DIR` (unset: rooms are kept in memory and lost
on restart), `MAX_MESSAGE`, `MAX_MARKS`, `IDLE_DAYS`. The static files can equally be served by something
else with only `/room` passed through to it.

A room holds one board: the whole board as last sent (a Penpa link, kept as text) and, on top, the latest
value of each mark changed since. Later edits to a mark replace earlier ones, so a room's size depends on
the board, not on how long it has been edited. That is all the server knows about puzzles.

    GET  /room                says "relay" (how the page knows to offer rooms)
    GET  /room/<id>/events    server-sent events: `event: state` (the room as it is), then each change; `event: members`
    POST /room/<id>           a change as JSON: {t:"op", layer, ops:[…]} or {t:"board", id, link}

**Trust.** Whoever has a room's link can edit it, and the server can see and change the board. What
neither can do is make the page run anything: what arrives is parsed as JSON, mark names must be real
mark tables, keys must be point numbers, a whole board goes through the same decoder as any Penpa link,
and nothing received is ever used as markup or code. A mark whose value is the wrong shape is left out
when drawing and the rest of the board is drawn as usual. A room that sends more than 2000 changes in ten
seconds is disconnected, and listeners hear of remote changes at most every 30 ms.

**Merging.** Edits travel as "this mark now has this value"; for one mark the server's later arrival
wins. Marks that are one value per cell or per board (Sudoku pencil marks, Multicolor, the Special lists)
are replaced whole, so two people changing the same one at once overwrite each other. A new grid, a loaded
link, a resize, turn or flip, Box edits and "Update display" send the whole board, which resets everyone's
undo. Undo is each person's own. Title, author and rules travel only with a whole board. Timer, answer
check and the tool in hand are per person; contest links and replays leave the room.

## Composite modes

A composite is a table of rows (`editor/composite.js`): which button (or both, the right one going
backwards), on a cell, edge or corner, either steps through a list of marks or draws Line or Edge
segments. A press steps to the next mark and a drag gives the same result to what it crosses, leaving
alone points that hold another row's mark; if the same button also draws, the drag draws and the marks
step on release. Penpa's 22 composites are presets written as such tables; Options → Customize edits the
current one (kept in the browser, per composite; Reset restores the preset). Gestures that are not a table
(Shakashaka's triangles by drag direction, Battleship's ship pieces, the placing of stars and mines with
their neighbouring dots, the arrows of Line × < >, and the flick modes) are Special rows that name the
composite whose ported code in `legacy/composite.js` runs for that button. Any composite can use any of
them on either button (left Shakashaka with right Numerical flick, say); the code is told the button it
was written for. A Special row takes its whole button.

Rows are written for a mouse. On a touch screen (`touchRows`) a tap on a cell, edge or corner steps
through the left row's marks and then those the right row adds; where only the right button has a row,
the tap is that row. A composite with a row of Penpa's own gestures hands it every touch.

Against Penpa the presets give the same boards on the 22 scripted square-board gestures and on the
non-square boards' scripts. Where they knowingly differ: an edge or corner counts as pressed within 0.3 of
a cell of it for every composite (Penpa varies this per mode), and a stroke follows the pointer from
anywhere once begun; every mark row paints along a drag (in Penpa Magnets, the small circles of the
star and mine modes and some edge crosses do not); and on touch a drag begun beside an edge draws, where
Penpa puts a cross down and ignores the drag.
