import json, os, csv, collections
D=os.path.dirname(os.path.abspath(__file__))
R=json.load(open(os.path.join(D,'fictional-roots.json'),encoding='utf-8'))
def h(s):
    x=2166136261
    for ch in s.encode('utf-8'):
        x^=ch; x=(x*16777619)&0xFFFFFFFF
    x^=x>>15; x=(x*2246822519)&0xFFFFFFFF; x^=x>>13
    return x&0xFFFFFFFF
def u(key): return h(key)/4294967296.0
def pick(key,items): return items[h(key)%len(items)]
def wpick(key,pairs):
    tot=sum(w for _,w in pairs); r=u(key)*tot
    for k,w in pairs:
        r-=w
        if r<0: return k
    return pairs[-1][0]
def noun(g,key):
    s=pick(key,g['nouns']); return s.split(':') if ':' in s else (s,None)
def adj(g,gender,key):
    s=pick(key,g['adjs']); f=s.split('/')
    if g['gendered']==0 or len(f)==1: return f[0]
    i={'m':0,'f':1,'n':2}.get(gender,0)
    return f[min(i,len(f)-1)]
def name(cc,n,genre,seed):
    k=f'{seed}|{cc}|{n}'
    lg=wpick(k+'L',[tuple(x) for x in R['country_lang'][cc]]); g=R['groups'][lg]
    pat=wpick(k+'P',list(R['genre_patterns'][genre].items()))
    if pat=='the' and 'the' not in g: pat='band2'
    if pat=='the' and lg!='en' and lg!='za': pat='band2'
    n1,g1=noun(g,k+'n1'); n2,g2=noun(g,k+'n2')
    first=pick(k+'f',g['firsts']); last=pick(k+'l',g['lasts']); first2=pick(k+'f2',g['firsts'])
    if pat=='solo': s=f'{first} {last}'
    elif pat=='stage': s=f'{first} {n1}'
    elif pat=='duo': s=f'{first} {g["and"]} {first2}' if first!=first2 else f'{first} {g["and"]} {pick(k+"f3",g["firsts"])}'
    elif pat=='band2':
        a=adj(g,g1,k+'a'); s=f'{n1} {a}' if g.get('adj_after') else f'{a} {n1}'
    elif pat=='band3':
        s=f'{n1} {g["and"]} {n2}' if n1!=n2 and h(k+'b')%2 else f'{n1} {n2}' if n1!=n2 else f'{n1} {g["and"]} {pick(k+"n3",g["nouns"]).split(":")[0]}'
    elif pat=='the': s=g['the'].format(n=n1+('es' if n1.endswith(('s','sh','ch','x')) else ''))
    elif pat=='ens': s=g['ens'].format(last=last,noun=n1)
    elif pat=='dj':
        t=pick(k+'dj',g['dj']); s=t.format(n=n1,d=str(10+h(k+'d')%90),first=first)
        if t=='{n} {d}': s=f'{n1} {10+h(k+"d")%90}'
    elif pat=='idol':
        w=pick(k+'i',g['idol']); s=w if h(k+'i2')%2 else f'{w} {1+h(k+"i3")%9}'
    return s,lg,pat
def genre_for(cc,seed,n):
    mix=dict(R['genre_base']); 
    for a,b in R['genre_extra'].get(cc,{}).items(): mix[a]=mix.get(a,0)+b
    return wpick(f'{seed}|{cc}|{n}|G',list(mix.items()))
def pool(cc,seed,size=150,limit=600):
    seen={}; out=[]
    for n in range(limit):
        g=genre_for(cc,seed,n); s,lg,p=name(cc,n,g,seed)
        if s.lower() in seen: continue
        seen[s.lower()]=1; out.append((n,s,g,lg,p))
        if len(out)>=size: break
    return out
if __name__=='__main__':
    for cc in R['country_lang']:
        p=pool(cc,'x'); print(cc,len(p),p[-1][0]+1,end=' | ')
    print()
    seed='test'
    real={r['имя'].lower() for r in csv.DictReader(open(os.path.join(D,'artists.csv'),encoding='utf-8-sig'))}
    real|={r['по-русски'].lower() for r in csv.DictReader(open(os.path.join(D,'artists.csv'),encoding='utf-8-sig'))}
    tot=0
    for cc in R['country_lang']:
        names=collections.Counter(); sample=[]
        for n in range(150):
            g=genre_for(cc,seed,n); s,lg,p=name(cc,n,g,seed); names[s]+=1
            if n<4: sample.append((s,g))
            assert s.lower() not in real,(cc,s)
        dup=sum(v-1 for v in names.values() if v>1); tot+=dup
        print(cc,'dups',dup,sample)
    print('total dups',tot)
