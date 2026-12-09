# One-off: lift Penpa's answer-string builder into an ES module.
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re
P = PENPA_JS
cp = open(P + 'class_p.js').read().split('\n')
body = cp[453-1:527] + [''] + cp[2432-1:3012]
src = '\n'.join(body)
src = re.sub(r'document\.getElementById\("(sol_[a-z_]+)"\)\.checked', r'this.setting("\1")', src)
src = src.replace("""$('#genre_tags_opt').select2("val")""", 'this.tags').replace('UserSettings.', 'this.settings.')
a = src.index('let settingstatus_or = [...document'); b = src.index('\n', src.index('settingstatus_or = settingstatus_or.filter'))
src = src[:a] + 'let settingstatus_or = this.orSettingIds();' + src[b:]
assert 'document.' not in src and '$(' not in src, re.findall(r'.{30}(?:document\.|\$\().{30}', src)
head = '''// Answer strings for answer checking.
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_p.js, MIT,
// (c) Opt-Pan and Swaroop Guggilam) by tools/port_solution.py. A solving link
// carries the setter's answer as the exact string these methods produce, so the
// checker has to build it the same way. Regenerate rather than hand-edit.

export const SolutionMixin = (Base) => class extends Base {
'''
open(ROOT + '/src/legacy/solution.js', 'w').write(head + src + '\n};\n')
