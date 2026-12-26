# usage: merge_small.py TOP CACHE LATEKEY  — resolve after `git merge --no-commit` of a smaller-number build
import sys,re,json,subprocess
TOP,CACHE,LK=sys.argv[1],sys.argv[2],sys.argv[3]
sys.argv=['x'];exec(open(''+__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'merge_res.py')+'').read())
U=subprocess.check_output(['git','diff','--name-only','--diff-filter=U']).decode().split()
ours=lambda o,t:o
F={'index.html':html,'launch414-data.js':ours,'offline-worker.js':ours,'tools/order_check.js':lambda o,t:late(t,o),
   'tools/text_audit.py':lambda o,t:setunion(t,o),'ui453-data.js':lambda o,t:o+'\n'+t,'docs/handoff/release-suite.sh':lambda o,t:o+'\n'+t}
for p in U:
    if p in F: resolve(p,F[p])
if 'offline-assets.json' in U:
    a=json.loads(subprocess.check_output(['git','show',':2:offline-assets.json']));b=json.loads(subprocess.check_output(['git','show',':3:offline-assets.json']))
    open('offline-assets.json','w').write(json.dumps(sorted(set(a)|set(b)),ensure_ascii=False,separators=(',',':')))
for p,rx in [('launch414-data.js',r"(?<=cache:')317\.\d+"),('offline-worker.js',r"317\.\d+")]:
    s=open(p).read();s=re.sub(rx,lambda m:CACHE,s,count=1);open(p,'w').write(s)
s=open('tools/order_check.js').read();s=re.sub(LK+r': \d+',LK+': '+TOP,s);open('tools/order_check.js','w').write(s)
if 'docs/CLAUDE-full.md' in U:
    t=open('docs/CLAUDE-full.md',encoding='utf8').read()
    def top(m):
        o,th=m.group(1),m.group(2);pre='Текущая сборка — '
        if pre not in o: return o+'\n'+th
        tb=th.split(pre,1)[1].split('; до неё ',1)[0]
        tb=tb.replace(' (',f' (номер меньше, но выходит после {TOP}; ',1);tb=re.sub(r'кэш 317\.\d+','кэш '+CACHE,tb)
        first=o.split(pre,1)[1].split('; до неё ',1)[0]
        return o.replace(pre+first,pre+first+'; до неё '+tb,1)
    t=re.sub(r'<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*\n',lambda m:top(m)+'\n',t,flags=re.S)
    t=re.sub(r'LATE\.'+LK+r' = \d+','LATE.'+LK+' = '+TOP,t)
    open('docs/CLAUDE-full.md','w',encoding='utf8').write(t)
left=[p for p in U if '<<<<<<<' in open(p,encoding='utf8',errors='ignore').read()]
print('left:',left)
