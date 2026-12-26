# usage: merge_top.py TOP CACHE TITLE — after `git merge --no-commit` of a higher-number build
import sys,re,json,subprocess
TOP,CACHE,TITLE=sys.argv[1],sys.argv[2],sys.argv[3]
t=open('docs/CLAUDE-full.md',encoding='utf8').read()
pre='Текущая сборка — '
def top(m):
    o,th=m.group(1),m.group(2)
    if pre not in o or pre not in th: return o+'\n'+th
    seg=th.split(pre,1)[1].split('; до неё ',1)[0]
    seg=re.sub(r'кэш 317\.\d+','кэш '+CACHE,seg)
    a,b=o.split(pre,1)
    return a+pre+seg+'; до неё '+b
t=re.sub(r'<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*\n',lambda m:top(m)+'\n',t,flags=re.S)
open('docs/CLAUDE-full.md','w',encoding='utf8').write(t)
s=open('director277-data.js').read()
s=re.sub(r'<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*\n',lambda m:m.group(1)+'\n'+m.group(2)+'\n',s,flags=re.S)
open('director277-data.js','w').write(s)
