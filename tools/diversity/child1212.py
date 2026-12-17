#!/usr/bin/env python3
# Детство до 18: outK (+ жизни с рождения из out).
import json, glob, re, collections, os, sys  # python3 child1212.py ПАПКА_ДАННЫХ (в ней out/ и outK/)
D = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
R = []
for f in glob.glob(os.path.join(D, 'outK', '*.json')) + [f for f in glob.glob(os.path.join(D, 'out', '*.json')) if '_0_' in os.path.basename(f)]:
    r = json.load(open(f)); r['_f'] = os.path.basename(f); r['cc'] = r['spec'].split(':')[0]; R.append(r)
N = len(R)
def under18(r): return [l for l in r['logs'] if (l.get('age') or 0) < 18]
cnt = collections.Counter(); per = collections.defaultdict(list)
for r in R:
    L = under18(r)
    pd = any(re.match(r'^(Умер|Умерла) ', l['t']) and re.match(r'^(Мама|Папа|Мать|Отец),', l['x']) for l in L)
    abroad = any(p[0] < 18 and p[1] != r['cc'] for p in r['places'])
    ppl = r['fin'].get('ppl') or []
    pn = set(x[1] for x in ppl if isinstance(x, list) and (x[2] in ('Мать', 'Отец') or x[3] in ('Мать', 'Отец', 'Мама', 'Папа')))
    div = any(l['t'].startswith('Живут отдельно') and any(n in l['x'][:120] for n in pn) for l in L) or any('Второй родитель живёт отдельно' in l['x'] for l in L)
    newpar = any(l['t'].startswith('Новый брак родителя') or l['t'].startswith('Новый человек') for l in L)
    care = any(re.search(r'опекун|Опекун|приёмн|Приёмн|детск(ий|ом) дом|Бабушка стала|Дедушка стал', l['t'] + ' ' + l['x'][:150]) for l in L)
    jail = r['q'].get('jl300', 0) > 0 or any(re.search(r'под стражей|заключени|тюрьм|арестова', l['t'] + ' ' + l['x'][:150]) and re.search(r'(мам|пап|Мама|Папа|отц|Отец|мать|Мать)', l['x'][:150]) for l in L)
    pd = pd or r['q'].get('ls300', 0) > 0
    care = care or r['q'].get('gp300', 0) > 0 or r['q'].get('fs300', 0) > 0
    pov = r['q'].get('pov298', 0) + r['q'].get('money298', 0) > 0
    big = r['q'].get('big298', 0) > 0
    camp = any(l['t'].startswith('Лагерь') or 'лагер' in l['t'].lower() for l in L) or r['q'].get('hero307', 0) > 0
    teen = r['q'].get('try289', 0) > 0
    run = r['q'].get('run289', 0) > 0
    sib = any(l['t'].startswith('У вас родил') for l in L)
    moved = len(set((p[1], p[2]) for p in r['places'] if p[0] < 18)) > 1
    for k, v in dict(parent_death=pd, abroad=abroad, divorce=div, new_parent=newpar, guardianship=care, parent_jail=jail, poverty_scene=pov, big_family=big, camp=camp, teen_try=teen, runaway=run, sibling_born=sib, moved_city=moved).items():
        cnt[k] += bool(v); per[k].append(r['cc']) if v else None
print('детств', N, 'стран', collections.Counter(r['cc'] for r in R))
for k, v in cnt.most_common():
    print(f'{k}: {v}/{N} = {v/N:.0%}', collections.Counter(per[k]))
# заголовки до 18
c = collections.Counter(); lives = collections.Counter()
for r in R:
    s = set()
    for l in under18(r):
        h = l['t'].split(' · ')[0]; c[h] += 1; s.add(h)
    for h in s: lives[h] += 1
print('частые заголовки детства (доля детств, всего):')
for h, v in lives.most_common(60): print(f'  {h} | {v/N:.2f} | {c[h]}')
