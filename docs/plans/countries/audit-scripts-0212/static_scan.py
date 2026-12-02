import re,json,os
ROOT='/home/user/life-side-effects'
CC='nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl'.split()
html=open(ROOT+'/index.html').read()
files=re.findall(r'<script src="([^"?]+)',html)
pat=re.compile(r'(?<![\w$.\'"])(?:\'|")?(%s)(?:\'|")?\s*:'%'|'.join(CC))
out=[]
for f in files:
    t=open(os.path.join(ROOT,f),encoding='utf8').read()
    ms=[(m.start(),m.group(1)) for m in pat.finditer(t)]
    # cluster: consecutive matches within gap 4000 chars... use sliding with gap
    i=0
    while i<len(ms):
        j=i;seen={ms[i][1]}
        while j+1<len(ms) and ms[j+1][0]-ms[j][0]<3000:
            j+=1;seen.add(ms[j][1])
        if len(seen)>=5:
            # context: preceding 120 chars
            st=ms[i][0];ctx=t[max(0,st-140):st].replace('\n',' ')
            line=t.count('\n',0,st)+1
            out.append(dict(file=f,line=line,n=len(seen),cover=sorted(seen),miss=[c for c in CC if c not in seen],ctx=ctx[-110:]))
        i=j+1
json.dump(out,open('/tmp/claude-0/aud/static.json','w'),ensure_ascii=False)
print(len(out))
for o in out:
    print(o['file'],o['line'],o['n'],'miss:',','.join(o['miss']),'|',re.sub(r'\s+',' ',o['ctx'])[-80:])
