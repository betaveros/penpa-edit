# One-off: lift Penpa's conflict checker (duplicate digits etc.) into ES modules.
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = PENPA_JS
src = open(P + 'conflicts.js').read()
assert src.startswith('class Conflicts {')
head = '''// Conflict detection for sudoku-like genres (classic, irregular, consecutive, star battle, TomTom, latin).
//
// PORTED, not rewritten: Penpa+ docs/js/conflicts.js (MIT, (c) Opt-Pan and Swaroop
// Guggilam), lifted whole by tools/port_conflicts.py. It reads the puzzle through
// the `pu`-shaped host (host.js) and writes host.conflict_cells / conflict_cell_values.

export '''
open(ROOT + '/src/legacy/conflicts.js', 'w').write(head + src)
cp = open(P + 'class_p.js').read().split('\n')
body = '\n'.join(cp[4300-1:4455] + [''] + cp[13696-1:13741]).replace('UserSettings.', 'this.settings.')
head2 = '''// Region data and the genre dispatch for conflict checking.
//
// PORTED, not rewritten: Penpa+ docs/js/class_p.js (MIT), by tools/port_conflicts.py.

export const ConflictMixin = (Base) => class extends Base {
'''
open(ROOT + '/src/legacy/regions.js', 'w').write(head2 + body + '\n};\n')
