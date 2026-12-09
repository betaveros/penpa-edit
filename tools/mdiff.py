import os
# Where Penpa's scripts are: a checkout of swaroopg92/penpa-edit beside this repository, or PENPA_JS.
PENPA_JS = os.environ.get('PENPA_JS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penpa-edit', 'docs', 'js', ''))
import re,difflib,sys
def methods(fn):
    src=open(fn).read().split('\n')
    out={};cur=None;curcls=None
    for l in src:
        m=re.match(r'^class (\w+)',l)
        if m: curcls=m.group(1);cur=None;continue
        m=re.match(r'^    (\w+)\(.*\) \{$',l)
        if m: cur=(curcls,m.group(1)); out[cur]=[]
        if cur: out[cur].append(re.sub(r'\s+',' ',l.strip()))
    return out
D=PENPA_JS
a=methods(D+sys.argv[1]);b=methods(D+sys.argv[3])
x=a[(sys.argv[2],sys.argv[5])];y=b[(sys.argv[4],sys.argv[5])]
for l in difflib.unified_diff(x,y,n=1,lineterm=''):print(l)
