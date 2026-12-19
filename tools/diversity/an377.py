# 377: разбор пары прогонов run1912 без MOVE377 и с ним — переезды между городами, «в одном городе», переезды к партнёру.
#   python3 an377.py ПАПКА_БЕЗ ПАПКА_С
import json,glob,os,sys,statistics as st
def load(d): return {os.path.basename(f).split('_live')[0]:json.load(open(f)) for f in sorted(glob.glob(os.path.join(d,'*.json')))}
A=load(sys.argv[1]); B=load(sys.argv[2])
def m(r):
    pl=[p for p in r['places'] if p[0]>=18]
    moves=sum(1 for a,b in zip(pl,pl[1:]) if (a[1],a[2])!=(b[1],b[2]))
    cities=len(set((p[1],p[2]) for p in pl))
    logs=r['logs']
    tp=sum(1 for l in logs if l['t'].startswith('Переезд к партнёру'))
    tw=sum(1 for l in logs if l['t'].startswith('Теперь живёте вместе'))
    no=sum(1 for l in logs if l['t'].startswith('Пока порознь'))
    host=sum(1 for p in pl if p[3]=='host')
    pll=(r.get('player') or {}).get('log',[])
    coh=sum(1 for x in pll if ' cohabit ' in ' '+x+' ' and 'true' in x)
    topl=sum(1 for x in pll if 'to partner' in x)
    partner=(r.get('player') or {}).get('partner')
    return dict(moves=moves,cities=cities,one=cities<=1,tp=tp,tw=tw,no=no,host=host,coh=coh,topl=topl,age=r['end']['age'],perr=r['perrN'])
keys=sorted(set(A)&set(B))
print('жизнь'.ljust(14),'переездов между городами было/стало','городов','к партнёру(записи)','отказов','cohabit-ok','to-partner попыток')
S={k:[] for k in ['a','b']}
for k in keys:
    a,b=m(A[k]),m(B[k]); S['a'].append(a); S['b'].append(b)
    print(k.ljust(14),a['moves'],'/',b['moves'],'   ',a['cities'],'/',b['cities'],'   ',a['tp'],'/',b['tp'],'+',b['tw'],'  ',b['no'],'  ',a['coh'],'/',b['coh'],'  ',b['topl'],'  возраст',a['age'],'/',b['age'],'perr',a['perr'],b['perr'])
for lab,L in S.items():
    if not L: continue
    print(lab, 'N',len(L),'переездов на жизнь',round(sum(x['moves'] for x in L)/len(L),2),'в одном городе',sum(x['one'] for x in L),'из',len(L),
          'к партнёру',sum(x['tp'] for x in L),'живёте вместе (по уведомлению/издалека)',sum(x['tw'] for x in L),'отказов',sum(x['no'] for x in L))
