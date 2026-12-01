# python3 tools/diversity/an282.py tools/diversity run1.jsonl run2.jsonl …  — метрики сборки 282 по прогону lives.js:
# капитал nwM, норма сбережений, доля образа жизни в доходе по возрастам, доля пика к концу, смерти.
import sys, os, math, statistics as st
TOOLS = sys.argv[1]
files = sys.argv[2:]
sys.argv = [sys.argv[0]] + files
exec(open(os.path.join(TOOLS, 'tables.py'), encoding='utf8').read().split("if __name__ == '__main__':")[0])

def peakfrac(x):
    ys = [y for y in x['r']['years'] if not (y.get('dead') and y['nw'] == 0 and y['cash'] == 0)]
    if not ys: return None
    nw = [y['nwM'] for y in ys if y['age'] >= 30]
    if not nw: return None
    pk = max(nw)
    return round(nw[-1] / pk, 2) if pk > 0 else None

def lifeline(x, A):
    y = x[A]
    if not y or not y.get('lines'): return None
    o = y['lines']['out']
    v = sum(val for k, val in o.items() if k.startswith('lifestyle:'))
    i = sum(y['lines']['inc'].values())
    return round(v / i, 2) if i > 0 else None

print('жизней', len(rows))
for pol in ['career', 'creative', 'family', 'passive', 'random']:
    xs = [x for x in rows if x['pol'] == pol]
    if not xs: continue
    print(f'\n== {pol} n={len(xs)}')
    for A in (25, 40, 60):
        a = [g(x, A, 'nwM') for x in xs]; a = [v for v in a if v is not None]
        sv = [g(x, A, 'save') for x in xs]; sv = [v for v in sv if v is not None]
        ls = [lifeline(x, A) for x in xs]; ls = [v for v in ls if v is not None]
        print(f'  {A}: nwM мед {med(a)} [{q(a,.25)}..{q(a,.75)}] >120: {sum(v>120 for v in a)}/{len(a)} <0: {sum(v<0 for v in a)} | норма сбережений мед {med(sv)} [{q(sv,.25)}..{q(sv,.75)}] | образ жизни/доход мед {med(ls)}')
    e = [g(x, 'end', 'nwM') for x in xs]
    pf = [peakfrac(x) for x in xs]; pf = [v for v in pf if v is not None]
    print(f'  конец: nwM мед {med(e)}; доля пика к концу мед {med(pf)} [{q(pf,.25)}..{q(pf,.75)}]; умерло {sum(1 for x in xs if x["dead"])}, возраст смерти мед {med([x["dage"] for x in xs if x["dead"]])}')
    print('  по жизням:', ' '.join(f"{x['id']}:{x['cc']}:{g(x,40,'save')}/{g(x,60,'nwM')}" for x in xs))
