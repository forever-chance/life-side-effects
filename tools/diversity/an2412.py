#!/usr/bin/env python3
# 24.12: то, чего нет в an1912/an2012: ошибки страницы и harness по видам, деньги (минус, нелепые суммы, капитал),
# пустые взрослые годы, «одинаковы ли страны» (Жаккар заголовков внутри страны и между странами, свои заголовки страны),
# активность систем 381–457 по окнам очереди, пунктам и состояниям s (fin).
#   python3 an2412.py ПАПКА[,ПАПКА2] [ИМЯ]
import json, glob, os, re, sys, collections, statistics as st, itertools
DIRS = sys.argv[1].split(','); NAME = sys.argv[2] if len(sys.argv) > 2 else 'an2412'
R = []
for D in DIRS:
    for f in sorted(glob.glob(os.path.join(D, '*.json'))):
        r = json.load(open(f)); r['_f'] = os.path.basename(f)
        cc, sa = r['spec'].split(':')[:2]; r['cc'], r['sa'] = cc, int(sa)
        r['mode'] = 'pas' if '_pas' in r['_f'] else 'live'
        R.append(r)
out = []
def P(*a): out.append(' '.join(str(x) for x in a))
N = len(R)
P(f'# an2412: {N} жизней; режимы', collections.Counter(r['mode'] for r in R), 'страны', collections.Counter(r['cc'] for r in R))
ends = [r['end'].get('age') for r in R if r.get('end')]
P('возраст конца: мед', st.median(ends), 'мин', min(ends), 'дожили до 80:', sum(1 for a in ends if a >= 80), '; умерли до 60:', sum(1 for a in ends if a < 60))
P('секунд на жизнь: мед', st.median([r.get('secs', 0) for r in R]))
# 1. ошибки
P('\n## 1. Ошибки')
P('pageerror всего', sum(r.get('perrN', 0) for r in R), 'console.error всего', sum(r.get('cerrN', 0) for r in R), 'stuckN', sum(r.get('stuckN', 0) for r in R))
kinds = collections.Counter(); ex = collections.defaultdict(list); klives = collections.defaultdict(set)
for r in R:
    for i in r.get('issues', []):
        k = i.get('kind'); kinds[k] += 1; klives[k].add(r['spec'])
        d = re.sub(r'\d+', '#', str(i.get('detail', '')))[:220]
        if len(ex[k]) < 8 and d not in [e[1] for e in ex[k]]: ex[k].append((r['spec'] + ' ' + str(i.get('age')), d))
for k, v in kinds.most_common():
    P(f'- {k}: {v} раз, жизней {len(klives[k])}')
    for e in ex[k]: P('    ', e[0], '|', e[1])
perr = collections.Counter()
for r in R:
    for e in r.get('perr', []) + r.get('cerr', []):
        perr[re.sub(r'\d+', '#', str(e))[:200]] += 1
for k, v in perr.most_common(15): P(f'  err {v}× {k}')
# 2. деньги
P('\n## 2. Деньги')
def cap_at(r, age):
    for x in r.get('nw', []):
        if x.get('age') == age and x.get('mexp'):
            return (x['cash'] + x.get('props', 0) + x.get('inv', 0) + x.get('biz', 0) - x.get('debt', 0)) / x['mexp']
    return None
for age in (18, 30, 45, 60, 75):
    v = [c for c in (cap_at(r, age) for r in R) if c is not None]
    if v:
        v.sort(); P(f'капитал в {age} (мес. расходов): n={len(v)} мед {st.median(v):.0f} P10 {v[len(v)//10]:.0f} P90 {v[len(v)*9//10]:.0f} ниже 3 мес.: {sum(1 for c in v if c < 3)}')
neg = []; bigm = []; low = []
for r in R:
    m = r.get('months', [])
    nm = sum(1 for x in m if x[1] < 0)
    if nm: neg.append((r['spec'], nm, min(x[1] for x in m)))
    for b in r.get('big', [])[:3]: bigm.append((r['spec'], b.get('age'), round(b['d'] / max(1, b['cost'])), b.get('titles', [])[:3]))
    adult = [x for x in r.get('nw', []) if 25 <= x.get('age', 0) <= 65 and x.get('mexp')]
    if adult:
        lowy = sum(1 for x in adult if x['cash'] < x['mexp'])
        low.append(lowy / len(adult))
P('жизней с отрицательным счётом:', len(neg), neg[:12])
P('доля взрослых лет (25–65) с запасом меньше месяца расходов: мед', round(st.median(low), 2) if low else '-', 'жизней, где больше половины таких лет:', sum(1 for x in low if x > .5))
P('крупные движения денег (|Δ| > 18 мес. расходов) — первые:', len(bigm))
for b in bigm[:20]: P('   ', b)
# зарплаты: нелепые — к средней зарплате страны
odd = []
for r in R:
    for x in r.get('nw', []):
        if x.get('sal') and x.get('wage') and (x['sal'] / 12 > 8 * x['wage'] or x['sal'] / 12 < .1 * x['wage']):
            odd.append((r['spec'], x['age'], x['prof'], x['sal'], x['wage'])); break
P('зарплата вне 0,1–8 средних:', odd[:15])
# 3. пустые годы
P('\n## 3. Пустые годы (взрослые, 18+)')
BGT = {'Жизнь близких', 'Новости близких', 'Маленькое событие', 'Между делами'}
def isbg(l): return l.get('c') in ('summary', 'sketch') or l.get('g') in BGT
emp = collections.Counter(); tot = collections.Counter(); runs = []
for r in R:
    by = collections.defaultdict(list)
    for l in r.get('logs', []):
        if isinstance(l.get('age'), int): by[l['age']].append(l)
    a1 = r['end'].get('age', 80); run = 0; best = 0
    for a in range(max(18, r['sa']), min(80, a1)):
        dec = a // 10 * 10
        own = [l for l in by.get(a, []) if not isbg(l)]
        tot[dec] += 1
        imp = [l for l in own if l.get('c') in ('must', 'important', 'answer')]
        if not imp: emp[dec] += 1; run += 1; best = max(best, run)
        else: run = 0
    runs.append(best)
P('доля лет без своей записи класса must/important/answer по десятилетиям:', {d: f'{emp[d]/tot[d]:.0%}' for d in sorted(tot)})
P('самая длинная полоса таких лет подряд: мед', st.median(runs), 'макс', max(runs))
# 4. страны
P('\n## 4. Одинаковы ли страны')
def head(t): return re.sub(r"[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+", 'X', re.sub(r'\d+', '#', t.split(' · ')[0])).strip() if not re.match(r'^[A-ZА-ЯЁ][a-zа-яё]+ ', t) else re.sub(r"(?:[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+ ?)+", 'X ', re.sub(r'\d+', '#', t.split(' · ')[0]), count=1).strip()
H = {r['spec']: set(head(l['t']) for l in r.get('logs', []) if not isbg(l)) for r in R}
J = lambda a, b: len(a & b) / max(1, len(a | b))
same, cross = [], []
for a, b in itertools.combinations(R, 2):
    if a['sa'] != b['sa'] or a['mode'] != b['mode']: continue
    (same if a['cc'] == b['cc'] else cross).append(J(H[a['spec']], H[b['spec']]))
P(f'Жаккар своих заголовков: одна страна {st.mean(same) if same else 0:.2f} (пар {len(same)}), разные {st.mean(cross):.2f} (пар {len(cross)})')
cnt = collections.Counter(); bycc = collections.defaultdict(collections.Counter)
for r in R:
    for h in H[r['spec']]: cnt[h] += 1; bycc[r['cc']][h] += 1
for cc in sorted(bycc):
    nl = sum(1 for r in R if r['cc'] == cc)
    own = [h for h in bycc[cc] if bycc[cc][h] == cnt[h]]
    allh = sum(1 for _ in bycc[cc])
    P(f'  {cc}: жизней {nl}, своих заголовков (нигде больше) {len(own)} из {allh} ({len(own)/max(1,allh):.0%}): ' + '; '.join(sorted(own)[:14]))
# пары стран
ccs = sorted(bycc)
def ccset(cc): return set().union(*[H[r['spec']] for r in R if r['cc'] == cc])
pairs = []
for a, b in itertools.combinations(ccs, 2):
    pairs.append((J(ccset(a), ccset(b)), a, b))
pairs.sort()
P('самые разные пары стран:', [(f'{j:.2f}', a, b) for j, a, b in pairs[:5]], 'самые похожие:', [(f'{j:.2f}', a, b) for j, a, b in pairs[-5:]])
# 5. системы по окнам, пунктам, состояниям
P('\n## 5. Окна очереди и пункты (жизней из N, на жизнь)')
q = collections.Counter(); ql = collections.Counter(); it = collections.Counter(); il = collections.Counter()
for r in R:
    for k, v in (r.get('q') or {}).items(): q[k] += v; ql[k] += 1
    for k, v in (r.get('itemsK') or {}).items(): it[k] += v; il[k] += 1
P('окна:', '; '.join(f'{k} {ql[k]}/{N} {q[k]/N:.1f}' for k, _ in q.most_common()))
P('пункты:', '; '.join(f'{k} {il[k]}/{N} {it[k]/N:.1f}' for k, _ in it.most_common()))
P('\n## 6. Состояния систем (fin): у скольких жизней ключ есть / непустой')
fk = collections.Counter(); fne = collections.Counter()
for r in R:
    for k, v in (r.get('fin') or {}).items():
        fk[k] += 1
        if isinstance(v, str) and v not in ('{}', '[]', 'null') and len(v) > 25: fne[k] += 1
P('; '.join(f'{k} {fne[k]}/{fk[k]}' for k in sorted(fk)))
open(NAME + '.txt', 'w').write('\n'.join(out)); print('\n'.join(out))
