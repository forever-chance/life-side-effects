#!/usr/bin/env python3
# 382: «пассивный игрок» с «Характер решает» и без — таблица для CHANGES-382.txt.
#   PASSIVE=1 [CHAR382=1] MAX=80 node tools/diversity/run1912.js ROOT OUT specs…   (файлы *_pas.json и *_pas_ch.json)
#   python3 tools/diversity/an382.py OUT
# На жизнь: записей «Истории» в год, разных заголовков (до « · »), переездов (город или страна), смен работы, «Вы решили сами»
# (записей и всех решений героя), насколько жизни похожи: доля общих фраз у пар жизней (фразы с именами, заменёнными на X).
import json, glob, os, re, sys, itertools, statistics as st

OUT = sys.argv[1]


def norm(t):
    t = re.sub(r"[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+", 'X', t)
    t = re.sub(r'\d[\d\s.,]*', '#', t)
    return t.strip()


def life(f):
    d = json.load(open(f))
    logs = d.get('logs') or []
    a0 = d['start']['age']
    a1 = max([x.get('age') or 0 for x in logs] + [d['end'].get('age') or a0])
    years = max(1, a1 - a0)
    titles = {str(x['t']).split(' · ')[0] for x in logs}
    pl = d.get('places') or []
    moves = sum(1 for a, b in zip(pl, pl[1:]) if (a[1], a[2]) != (b[1], b[2]))
    jobs = [j for j in (d.get('jobs') or []) if j[2] or j[3]]
    jc = len({(j[2], j[5]) for j in jobs})
    self_rec = sum(1 for x in logs if str(x['t']).startswith('Вы решили сами'))
    ch = (d.get('char382') or {}).get('st') or {}
    phrases = set()
    for x in logs:
        for p in re.split(r'(?<=[.!?…])\s+', str(x.get('x') or '')):
            p = norm(p)
            if len(p) > 25:
                phrases.add(p)
    nw = [x for x in (d.get('nw') or []) if 18 <= (x.get('age') or 0) < 67]
    work = sum(1 for x in nw if x.get('prof')) / max(1, len(nw))
    pair = sum(1 for x in nw if x.get('part')) / max(1, len(nw))
    kids = max([x.get('kids') or 0 for x in (d.get('nw') or [])] + [0])
    return dict(work=work, pair=pair, kids=kids, spec=d['spec'], years=years, recs=len(logs) / years, titles=len(titles), moves=moves, jobs=jc,
                self_rec=self_rec, self_all=ch.get('n', 0), kinds=ch.get('c') or {}, phrases=phrases, age=a1,
                perr=d.get('perrN', 0), err=(d.get('char382') or {}).get('err', ''))


def arm(suffix):
    L = []
    for f in sorted(glob.glob(os.path.join(OUT, '*' + suffix + '.json'))):
        if suffix == '_pas' and f.endswith('_pas_ch.json'):
            continue
        L.append(life(f))
    return L


def mean(v):
    return st.mean(v) if v else 0


def jacc(L):
    if len(L) < 2:
        return 0
    return mean([len(a['phrases'] & b['phrases']) / max(1, len(a['phrases'] | b['phrases'])) for a, b in itertools.combinations(L, 2)])


A, B = arm('_pas'), arm('_pas_ch')
print(f'жизней: без 382 — {len(A)}, с 382 — {len(B)}')
print('| На жизнь | без 382 | с 382 |\n|---|---|---|')
for k, nm in [('recs', 'записей «Истории» в год'), ('titles', 'разных заголовков'), ('moves', 'переездов (город или страна)'),
              ('jobs', 'мест работы'), ('work', 'доля лет 18–66 с работой'), ('pair', 'доля лет 18–66 в паре'), ('kids', 'детей'), ('self_rec', '«Вы решили сами» — записей'), ('self_all', 'решений героя всего'), ('age', 'возраст в конце')]:
    print(f'| {nm} | {mean([x[k] for x in A]):.2f} | {mean([x[k] for x in B]):.2f} |' if k in ('work', 'pair') else f'| {nm} | {mean([x[k] for x in A]):.1f} | {mean([x[k] for x in B]):.1f} |')
print(f'| доля общих фраз у пары жизней | {jacc(A):.3f} | {jacc(B):.3f} |')
print(f'| ошибок страницы | {sum(x["perr"] for x in A)} | {sum(x["perr"] for x in B)} |')
tot = {}
for x in B:
    for k, v in x['kinds'].items():
        tot[k] = tot.get(k, 0) + v
print('\nрешения героя по видам (на жизнь):', ', '.join(f'{k} {v / max(1, len(B)):.1f}' for k, v in sorted(tot.items(), key=lambda kv: -kv[1])))
print('\nпо жизням (без → с): записей в год, мест работы, переездов, «Вы решили сами»')
bm = {x['spec']: x for x in A}
for x in B:
    a = bm.get(x['spec'])
    if a:
        print(f"  {x['spec']}: {a['recs']:.1f}→{x['recs']:.1f}, {a['jobs']}→{x['jobs']}, {a['moves']}→{x['moves']}, {x['self_rec']} ({x['self_all']})" + (f" err {x['err'][:80]}" if x['err'] else ''))
