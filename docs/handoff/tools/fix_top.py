import subprocess,re,sys
N,C,BR,PREV=sys.argv[1:5]
L=open('docs/CLAUDE-full.md',encoding='utf8').read().split('\n'); l=L[2]
i=l.find('; до неё '+N+' «')
if i>0:
    j=l.find('; до неё ',i+5); l=l[:i]+l[j:]
th=(subprocess.run(['git','show',BR+':docs/CLAUDE-full.md'],capture_output=True,text=True).stdout or subprocess.run(['git','show',BR+':CLAUDE.md'],capture_output=True,text=True).stdout).split('\n')[2]
a=th.find('Текущая сборка — '+N); b=th.find('; до неё ',a)
assert a>0
top=re.sub(r'кэш 317\.\d+','кэш '+C,th[a:b])
k=l.find('Текущая сборка — '); rest=l[k+len('Текущая сборка — '):]
if not rest.startswith(N+' '):
    L[2]=l[:k]+top+'; до неё '+rest
open('docs/CLAUDE-full.md','w',encoding='utf8').write('\n'.join(L))
s=open('ui453-data.js',encoding='utf8').read()
i=s.find("['"+N+"'"); j=s.find("\n",i); line=s[i:j+1]; s=s[:i]+s[j+1:]
k=s.find("['"+PREV+"'"); s=s[:k]+line+s[k:]; open('ui453-data.js','w',encoding='utf8').write(s)
t=open('launch414-data.js',encoding='utf8').read()
title=re.search(r"Текущая сборка — "+N+r" «([^»]*)»",th).group(1)
t=re.sub(r"name:'\d+',title:'[^']*'","name:'%s',title:'%s'"%(N,title),t)
open('launch414-data.js','w',encoding='utf8').write(t)
