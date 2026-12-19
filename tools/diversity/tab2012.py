#!/usr/bin/env python3
# 20.12: таблицы для отчёта из двух json an1912.py (было, стало): топ повторов, окна, пункты, источники по файлам.
#   python3 tab2012.py БЫЛО.json СТАЛО.json
import json, sys, re
A = json.load(open(sys.argv[1])); B = json.load(open(sys.argv[2]))
NA, NB = A['N'], B['N']


def norm(t):
    return re.sub(r"[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+", 'X', t)


print('## Топ-15 повторов (стало)\n| # | Запись | Жизней | Раз (на жизнь, где есть) | было: жизней / раз |\n|---|---|---|---|---|')
old = {}
for x in A['top']: old[norm(x['t'].split(' · ')[0]) + '|' + norm(x['x'][:60])] = x
for i, x in enumerate(B['top'][:15], 1):
    o = old.get(norm(x['t'].split(' · ')[0]) + '|' + norm(x['x'][:60]))
    print(f"| {i} | {x['t'][:60]} — «{x['x'][:90]}» | {x['lives']}/{NB} | {x['tot']} ({x['tot']/x['lives']:.1f}) | {(str(o['lives'])+' / '+str(o['tot'])) if o else '—'} |")
print('\n## Окна очереди (на жизнь: было → стало, доля жизней стало)\n| Окно | было | стало | доля жизней | возраст мед |\n|---|---|---|---|---|')
qa = {x['k']: x for x in A['q']}
for x in B['q'][:30]:
    o = qa.get(x['k'])
    print(f"| {x['k']} | {o['mean'] if o else 0} | {x['mean']} | {x['share']} | {x['age']} |")
new_q = [x['k'] for x in B['q'] if x['k'] not in qa]
print('\nновые виды окон (не было в «было»):', ' '.join(new_q))
print('\n## Пункты «Ожидают ответа» (на жизнь)\n| Пункт | было | стало | доля жизней |\n|---|---|---|---|')
ia = {x['k']: x for x in A['items']}
for x in B['items'][:25]:
    o = ia.get(x['k'])
    print(f"| {x['k']} | {o['mean'] if o else 0} | {x['mean']} | {x['share']} |")
print('\n## Заголовки: на жизнь было → стало (топ-40 стало)\n| Заголовок | файл | класс | было | стало | доля жизней |\n|---|---|---|---|---|---|')
ma = {x['h']: x for x in A['map']}
for x in B['map'][:40]:
    o = ma.get(x['h'])
    print(f"| {x['h'][:50]} | {x['file'][:30]} | {x['cls']} | {o['mean'] if o else 0} | {x['mean']} | {x['share']} |")
gone = sorted([x for x in A['map'] if x['h'] not in {y['h'] for y in B['map']} and x['mean'] >= .5], key=lambda x: -x['mean'])
print('\nпропали (было ≥0,5 на жизнь):', '; '.join(f"{x['h']} {x['mean']}" for x in gone[:30]))
newh = sorted([x for x in B['map'] if x['h'] not in ma and x['mean'] >= .3], key=lambda x: -x['mean'])
print('появились (≥0,3 на жизнь):', '; '.join(f"{x['h']} {x['mean']} ({x['share']})" for x in newh[:40]))
print('\nни разу было', len(A['never']), 'из', A['rules'], '; стало', len(B['never']), 'из', B['rules'])
ns = set(B['never']); os_ = set(A['never'])
print('ожили (были мёртвыми):', ' | '.join(sorted(os_ - ns)))
print('умерли (были живыми):', ' | '.join(sorted(ns - os_)))
print('окна ни разу было', len(A['q_never']), 'стало', len(B['q_never']), '; ожили:', ' '.join(sorted(set(A['q_never']) - set(B['q_never']))), '; новые мёртвые:', ' '.join(sorted(set(B['q_never']) - set(A['q_never']))))
