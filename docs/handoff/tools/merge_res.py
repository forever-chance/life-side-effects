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
            def v(s):
                m=re.search(r'\?v=([0-9.]+)',s); return [int(p) for p in m.group(1).split('.')] if m else []
            if v(x)>v(res[idx]): res[idx]=x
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
modes={'html':html,'theirs':theirs,'both':both,'set':setunion,'late':late}
for arg in sys.argv[1:]:
    p,mode=arg.split('=');resolve(p,modes[mode])
