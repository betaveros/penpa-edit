# One-off: lift Penpa's composite-mode gesture handlers into an ES module.
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = PENPA_JS
cp = open(P + 'class_p.js').read().split('\n')
sq = open(P + 'class_square.js').read().split('\n')
body = cp[10295-1:12494] + [''] + sq[657-1:758]
src = '\n'.join(body).replace('UserSettings.', 'this.settings.')
head = '''// Composite-mode gestures (Black/dot, Line x, Yajilin, Star Battle, ...).
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_p.js and
// class_square.js, MIT, (c) Opt-Pan and Swaroop Guggilam) by
// tools/port_composite.py. These methods expect Penpa's `pu` object as
// `this`; host.js supplies that shape on top of the new model.
// Regenerate rather than hand-edit.

const STAR_DOTS_DISABLED = 3, STAR_DOTS_LOW = 2;

export class CompositeMethods {
'''
open(ROOT + '/src/legacy/composite.js', 'w').write(head + src + '\n}\n')
