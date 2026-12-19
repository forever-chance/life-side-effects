#!/usr/bin/env python3
# 379: разбор пары прогонов run1912 без TURN379 и с ним — середина жизни: записей «Истории» в год по десятилетиям,
# своих (не фон) в год, разных заголовков на жизнь в отрезке, доля фона; переломы на жизнь и что выбирали.
#   python3 an379.py ПАПКА_БЕЗ ПАПКА_С
import json, glob, os, sys, re, collections, statistics as st
sys.argv += [] 
def load(d): return {os.path.basename(f).split('_live')[0]: json.load(open(f)) for f in sorted(glob.glob(os.path.join(d, '*.json')))}
A = load(sys.argv[1]); B = load(sys.argv[2])
BGT = {'Жизнь близких', 'Новости близких', 'Маленькое событие', 'Между делами'}
TURN = {'Тридцать лет', 'Сорок лет', 'Дети выросли', 'Родители стареют', 'Звонок от здоровья', 'Пятьдесят лет', 'Скоро пенсия'}
def isbg(l): return l.get('c') in ('summary', 'sketch') or l.get('g') in BGT
def head(t):
    t = str(t)
    if re.match(r'^(Умер|Умерла) ', t): return 'Умер(ла)'
    return t.split(' · ')[0].strip()
BANDS = [(18, 30), (30, 40), (40, 50), (50, 60), (60, 70), (70, 81)]
def med(a): a = [x for x in a if x is not None]; return round(st.median(a), 1) if a else None
def stats(R):
    rows = []
    for a0, a1 in BANDS:
        yrs = 0; recs = 0; own = 0; bg = 0; heads = []
        for r in R.values():
            H = [l for l in r['logs'] if l.get('c') != 'routine']
            lo, hi = max(a0, r['start']['age']), min(a1, r['end']['age'])
            if hi <= lo: continue
            yrs += hi - lo
            L = [l for l in H if l.get('age') is not None and lo <= l['age'] < hi]
            recs += len(L); b = sum(1 for l in L if isbg(l)); bg += b; own += len(L) - b
            if hi - lo >= 8: heads.append(len(set(head(l['t']) for l in L)))
        if yrs: rows.append((f'{a0}–{a1-1}', yrs, round(recs / yrs, 1), round(own / yrs, 1), round(bg / max(1, recs) * 100), med(heads)))
    return rows
SA, SB = stats(A), stats(B)
print('возраст | лет было/стало | записей в год было/стало | своих в год | доля фона, % | разных заголовков на жизнь в отрезке')
for a, b in zip(SA, SB):
    print(f'{a[0]:>6} | {a[1]}/{b[1]} | {a[2]} / {b[2]} | {a[3]} / {b[3]} | {a[4]} / {b[4]} | {a[5]} / {b[5]}')
def tot(R):
    y = sum(max(1, r['end']['age'] - r['start']['age']) for r in R.values())
    H = [l for r in R.values() for l in r['logs'] if l.get('c') != 'routine']
    bg = sum(1 for l in H if isbg(l))
    return len(R), round(len(H) / y, 1), round((len(H) - bg) / y, 1), round(bg / max(1, len(H)) * 100, 1), med([r['end']['age'] for r in R.values()]), sum(r['perrN'] for r in R.values())
print('всего: жизней, записей в год, своих в год, фон %, возраст конца (мед), ошибок страницы — было', tot(A), 'стало', tot(B))
c = collections.Counter(); per = []; ages = collections.defaultdict(list); picks = collections.Counter()
for k, r in B.items():
    L = [l for l in r['logs'] if l['t'] in TURN]
    per.append(len(L))
    for l in L: c[l['t']] += 1; ages[l['t']].append(l.get('age')); picks[(l['t'], l['x'][:70])] += 1
    print('  ', k, r['end']['age'], [(l.get('age'), l['t']) for l in L])
print('переломов на жизнь: мед', med(per), 'мин', min(per) if per else None, 'макс', max(per) if per else None)
for t, n in c.most_common(): print(f'   {t}: {n} (возраст {sorted(a for a in ages[t] if a is not None)})')
print('окон очереди turn379 на жизнь:', med([r['q'].get('turn379', 0) for r in B.values()]))
