# Mechanical port of Penpa's puzzlink.js (puzz.link URL import) to an ES module.
# The code is unchanged apart from: module exports, the globals it used arriving
# through `env`, and the function returning the board it built.
import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re
src = open(PENPA_JS + 'puzzlink.js').read()
head = '''// PORTED from Penpa+ (docs/js/puzzlink.js) by tools/port_puzzlink.py. Do not edit by hand.
// Penpa+ is MIT licensed; see LICENSE-penpa.txt. The decoding of each puzz.link genre is
// Penpa's code as it stands; penpa/puzzlink.js supplies the board it writes to.

'''
src = src.replace('class Puzzlink {', 'export class Puzzlink {', 1)
old = 'function decode_puzzlink(url) {'
assert old in src
src = src.replace(old, '''export function decode_puzzlink(url, env) {
    const { Puzzle_square, Puzzle_sudoku, Puzzle_kakuro, UserSettings, PenpaText, errorMsg, document, panel_pu, advancecontrol_off, set_genre_tags } = env;
    let pu = env.pu;''', 1)
# Penpa's script is not in strict mode and assigns to names it never declares; a module must declare them.
body = src[src.index('export function decode_puzzlink'):]
declared = set()
for m in re.finditer(r'\b(?:var|let|const)\s+([^;]*?);', body, re.S):
    for part in re.split(r',(?![^(\[{]*[)\]}])', m.group(1)):
        name = re.match(r'\s*([A-Za-z_$][\w$]*)', part)
        if name: declared.add(name.group(1))
declared |= set(re.findall(r'function\s+\w*\s*\(([^)]*)\)', body)[0].replace(' ', '').split(',')) | {'pu'}
assigned = set(re.findall(r'(?<![.\w$"\'])([A-Za-z_$][\w$]*)\s*=(?!=)', body))
for m in re.finditer(r'(?<![\w$\])])\[\s*([A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)*)\s*\]\s*=(?!=)', body):
    assigned |= set(re.split(r'\s*,\s*', m.group(1)))
implicit = sorted(assigned - declared - {'value', 'display'})
print('implicit globals declared:', implicit)
src = src.replace('    let pu = env.pu;', '    let pu = env.pu;\n    let ' + ', '.join(implicit) + ';', 1)
# the function's closing brace is the last one in the file
i = src.rstrip().rfind('}')
src = src[:i] + '    return pu;\n}\n'
open(ROOT + '/src/legacy/puzzlink.js', 'w').write(head + src)
