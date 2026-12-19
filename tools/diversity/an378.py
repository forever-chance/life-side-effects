# 378: разбор пары прогонов run1912 без INVEST378 и с ним — капитал в 60 и 75 (месяцы корзины страны), рост 60→75,
# доля пика к концу, доля вложений и денег на счёте в 75, сколько ушло на «Траты из накоплений» после 67.
#   python3 an378.py ПАПКА_БЕЗ ПАПКА_С
import json, glob, os, sys, statistics as st
def load(d): return {os.path.basename(f).split('_live')[0]: json.load(open(f)) for f in sorted(glob.glob(os.path.join(d, '*.json')))}
A = load(sys.argv[1]); B = load(sys.argv[2])
# Запись января после смерти (наследство уже разошлось: всё по нулям) — не капитал жизни.
for R in (A, B):
    for r in R.values():
        r['nw'] = [y for y in r['nw'] if not (y['age'] >= r['end']['age'] - 1 and y['cash'] == 0 and y.get('inv', 0) == 0 and y['props'] == 0)]
def cap(y): return (y['cash'] + y['props'] + y.get('inv', 0) - y['debt'] + y['biz']) / max(1, y['mexp'])
def at(r, a): return next((y for y in r['nw'] if y['age'] == a), None)
def med(x): return round(st.median(x), 1) if x else None
def m(r):
    o = {'age': r['end']['age']}
    y60, y67, y75 = at(r, 60), at(r, 67), at(r, 75)
    o['c60'] = cap(y60) if y60 else None; o['c75'] = cap(y75) if y75 else None
    o['grow'] = (o['c75'] > o['c60']) if y60 and y75 else None
    y80 = at(r, 80) or at(r, 79)
    o['c67'] = cap(y67) if y67 else None; o['c80'] = cap(y80) if y80 else None
    o['grow80'] = (o['c80'] > o['c67']) if y67 and y80 else None
    v = [cap(y) for y in r['nw']]
    o['peak'] = (v[-1] / max(v)) if v and max(v) > 6 and r['end']['age'] >= 70 else None
    o['invShare75'] = (y75.get('inv', 0) / max(1, y75['cash'] + y75['props'] + y75.get('inv', 0) - y75['debt'] + y75['biz'])) if y75 else None
    o['cashShare75'] = (y75['cash'] / max(1, y75['cash'] + y75['props'] + y75.get('inv', 0) - y75['debt'] + y75['biz'])) if y75 else None
    dd = 0; prev = None
    for y in r['nw']:
        if prev is not None and y['age'] >= 67: dd += (y.get('dd', 0) - prev.get('dd', 0)) / max(1, y['mexp'])
        prev = y
    o['dd'] = dd
    o['invd'] = any(y.get('inv', 0) > 0 for y in r['nw'])
    o['perr'] = r['perrN']
    return o
import re
keys = sorted(set(A) & set(B))
print('жизнь'.ljust(14), 'капитал 60 было/стало', ' 75 было/стало', ' доля пика к концу', ' вложено', ' траты после 67 (мес.)', ' возраст')
S = {'a': [], 'b': []}
for k in keys:
    a, b = m(A[k]), m(B[k]); S['a'].append(a); S['b'].append(b)
    f = lambda x: '—' if x is None else str(round(x))
    g = lambda x: '—' if x is None else str(round(x, 2))
    print(k.ljust(14), f(a['c60']), '/', f(b['c60']), '   ', f(a['c75']), '/', f(b['c75']), '   ', g(a['peak']), '/', g(b['peak']), '   ', 'да' if b['invd'] else 'нет', '   ', f(b['dd']), '   ', a['age'], '/', b['age'], ' perr', a['perr'], b['perr'])
for lab, L in S.items():
    if not L: continue
    c60 = [x['c60'] for x in L if x['c60'] is not None]; c75 = [x['c75'] for x in L if x['c75'] is not None]
    gr = [x['grow'] for x in L if x['grow'] is not None]; pk = [x['peak'] for x in L if x['peak'] is not None]
    inv = [x['invShare75'] for x in L if x['invShare75'] is not None]; csh = [x['cashShare75'] for x in L if x['cashShare75'] is not None]
    print(lab, 'N', len(L), '| капитал в 60 мед', med(c60), '| в 75 мед', med(c75), '| растёт 60→75:', sum(gr), 'из', len(gr),
          '| доля пика к концу мед', med(pk), 'ниже 0,7:', sum(1 for x in pk if x < .7), 'из', len(pk),
          '| в 75: вложения', med([x * 100 for x in inv]), '%, на счёте', med([x * 100 for x in csh]), '%',
          '| траты после 67 мед', med([x['dd'] for x in L]), 'мес.', '| вкладывали:', sum(x['invd'] for x in L))
    g8 = [x['grow80'] for x in L if x['grow80'] is not None]
    c67 = [x['c67'] for x in L if x['c67'] is not None]; c80 = [x['c80'] for x in L if x['c80'] is not None]
    rich = [x['dd'] for x in L if x['c67'] is not None and x['c67'] > 60]
    inv = [x for x in L if x['invd'] and x['invShare75'] is not None]
    print('  ', lab, '| капитал в 67 мед', med(c67), '| в 80 мед', med(c80), '| растёт 67→80:', sum(g8), 'из', len(g8),
          '| траты после 67 у тех, у кого в 67 больше 60 мес.: мед', med(rich), 'из', len(rich),
          '| у вкладывавших в 75: вложения', med([x['invShare75'] * 100 for x in inv]), '% (', len(inv), ')')
