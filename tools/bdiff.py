import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
import re,difflib,sys
P=PENPA_JS
def split_classes(fn):
    src=open(P+fn).read(); out={}
    for m in re.finditer(r'^class (\w+)(?: extends (\w+))? \{$', src, re.M):
        name,base=m.group(1),m.group(2); methods={}; pos=m.end()
        while True:
            mm=re.compile(r'^    (\w+)\((.*)\) \{.*$', re.M).search(src,pos)
            nxt=re.compile(r'^\}$', re.M).search(src,pos)
            if not mm or (nxt and nxt.start()<mm.start()): break
            end=re.compile(r'^    \}$', re.M).search(src,mm.end()).end()
            methods[mm.group(1)]=src[mm.start():end]; pos=end
        out[name]=(base,methods)
    return out
C={}
for fn in ['class_square.js','class_hex.js','class_tri.js','class_pyramid.js','class_uniform.js']: C.update(split_classes(fn))
def res(cls):
    chain=[cls]
    while C[chain[-1]][0]!='Puzzle': chain.append(C[chain[-1]][0])
    r={}
    for c in reversed(chain): r.update(C[c][1])
    return r
def short(t):
    t=re.sub(r'this\[pu\]\.(\w+)\[i\]',r'\1[i]',t); t=t.replace('this.point[i]','PT').replace('this.ctx','ctx').replace('this.size','S')
    return [re.sub(r'\s+',' ',l.strip()) for l in t.split('\n') if l.strip()]
a,b,ms=sys.argv[1],sys.argv[2],sys.argv[3:]
for m in ms:
    x=res(a).get(m); y=res(b).get(m)
    if x is None or y is None: print('==',m,'missing in', a if x is None else b); continue
    d=list(difflib.unified_diff(short(x),short(y),n=1,lineterm=''))
    print('==',m,len(d)); print('\n'.join(d[2:]))
