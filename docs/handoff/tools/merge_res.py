import re,sys,json,subprocess
# resolve conflict blocks: mode per file
def blocks(t):
    return re.split(r'(<<<<<<< [^\n]*\n.*?\n=======\n.*?\n>>>>>>> [^\n]*\n)',t,flags=re.S)
def parts(b):
    m=re.match(r'<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*\n',b,re.S); return m.group(1),m.group(2)
def union_tokens(o,t,sep):
    O=o.split(sep);T=t.split(sep);res=list(T)
    for i,x in enumerate(O):
        if x in res: continue
        # insert after predecessor
        j=i-1
        while j>=0 and O[j] not in res: j-=1
        pos=res.index(O[j])+1 if j>=0 else 0
        res.insert(pos,x)
    return sep.join(res)
def resolve(path,fn):
    t=open(path,encoding='utf8').read();out=[]
    for b in blocks(t):
        if b.startswith('<<<<<<<'): o,th=parts(b); out.append(fn(o,th)+'\n')
        else: out.append(b)
    open(path,'w',encoding='utf8').write(''.join(out))
theirs=lambda o,t:t
both=lambda o,t:t+'\n'+o
def newer(a,b):
    # 580: ?v тега a новее, чем у b. Схема — как fileV в tools/lib/ver454.js: 39518 = 395.18, 317.N — номер кэша.
    def ver(s):
        m=re.search(r'\?v=([^"\'&]*)',s)
        if not m: return None
        p=re.fullmatch(r'(\d+)((?:\.\d+)*)([a-z]?)',m.group(1))
        if not p: raise ValueError('непонятный ?v='+m.group(1))
        head=int(p.group(1)); tail=[int(x) for x in p.group(2).split('.')[1:]]
        cache=head==317 and bool(tail)
        num=[head//100,head%100] if head>=10000 else [head]
        return cache,(num+tail,p.group(3)),m.group(1)
    x,y=ver(a),ver(b)
    if x is None or y is None: return y is None and x is not None
    if x[0]!=y[0]:
        # номер кэша появился со сборкой 317: он новее прежних сборок, а с 317 и дальше по числу не сравнить
        other=y if x[0] else x
        if other[1][0][0]>=317: raise ValueError('не сравнить ?v=%s и ?v=%s — выберите вручную'%(x[2],y[2]))
        return x[0]
    return x[1]>y[1]
def html(o,t):
    # prefer theirs versions for same file with different ?v: tokenise scripts by src name
    def toks(s): return s.split('</script>')
    def key(x):
        m=re.search(r'src="([^"?]+)',x); return m.group(1) if m else x
    O=toks(o);T=toks(t);tk=[key(x) for x in T];res=list(T)
    for i,x in enumerate(O):
        k=key(x)
        if k in [key(y) for y in res]:
            # pick higher ?v
            idx=[key(y) for y in res].index(k)
            if newer(x,res[idx]): res[idx]=x
            continue
        j=i-1
        while j>=0 and key(O[j]) not in [key(y) for y in res]: j-=1
        pos=[key(y) for y in res].index(key(O[j]))+1 if j>=0 else 0
        res.insert(pos,x)
    return '</script>'.join(res)
def setunion(o,t):
    # python set lines / js object: add quoted items from ours missing in theirs
    m=re.match(r"(\w+ = \{)(.*)(\}.*)$",t,re.S)
    if m:
        items=re.findall(r"'[^']+'",o); have=set(re.findall(r"'[^']+'",t))
        add=[x for x in items if x not in have]
        return m.group(1)+(', '.join(add)+', ' if add else '')+m.group(2)+m.group(3)
    return t
def late(o,t):
    # add entries from ours missing in theirs
    ent=re.findall(r"(\w+): (\d+) (/\*.*?\*/)",o); have=set(re.findall(r"(\w+): \d+",t))
    add=''.join(f"{k}: {v} {c}, " for k,v,c in ent if k not in have)
    return t.replace('const LATE = { ','const LATE = { '+add,1)
modes={'html':html,'ours':lambda o,t:o,'theirs':theirs,'both':both,'set':setunion,'late':late}
for arg in sys.argv[1:]:
    p,mode=arg.split('=');resolve(p,modes[mode])
