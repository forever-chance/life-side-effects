import json, sys, collections, statistics as st, re, glob
files = sys.argv[1:] or ['runChA.jsonl', 'runChB.jsonl']
from tables import childhood  # noqa
R = []
for f in files:
    for l in open(f, encoding='utf8'):
        if l.strip(): R.append(json.loads(l))
R = [r for r in R if not r.get('fatal')]
# плюс жизни с рождения из взрослых прогонов
for f in ['runA.jsonl', 'runB.jsonl']:
    for l in open(f, encoding='utf8'):
        r = json.loads(l)
        if r['cfg']['start']['startAge'] == '0' and r['cfg']['id'] != 'f0': R.append(r)
print('детств', len(R))
ev = collections.Counter(); anyev = collections.Counter()
for r in R:
    ch = childhood(r)
    for k in ch: anyev[k.split(':')[0]] += 1
print('доля детств с событием (хотя бы раз до 18):', {k: f'{v}/{len(R)}' for k, v in anyev.most_common()})
def m(a):
    a = [x for x in a if x is not None]
    return round(st.median(a), 2) if a else None
print('\n== по классу: в 10 и 17 лет')
for bg in ['low', 'mid', 'high']:
    xs = [r for r in R if r['cfg']['start']['background'] == bg]
    def at(r, A):
        ys = [y for y in r['years'] if y['age'] == A]
        return ys[0] if ys else None
    for A in (10, 17):
        ys = [at(r, A) for r in xs]; ys = [y for y in ys if y]
        print(bg, A, 'n', len(ys), 'деньги на школу (мес.расходов)', m([y.get('allowance') for y in ys]), 'кружков', m([y.get('clubs') for y in ys]), 'оценки', m([y.get('grades') for y in ys]),
              'навык', m([y.get('skill') for y in ys]), 'настроение', m([y.get('mood') for y in ys]), 'деньги родителей (мес.)', m([y.get('parCash') for y in ys]), 'свои деньги (мес.)', m([y['nwM'] for y in ys]), 'сиблингов', m([y['sibs'] for y in ys]))
    ys = [r['years'][-1] for r in xs]
    print(bg, 18, 'свои деньги в 18 (мес.)', m([y['nwM'] for y in ys]), 'навык', m([y.get('skill') for y in ys]))
print('\n== сиблинги → деньги на школу (в 10 лет, mid)')
by = collections.defaultdict(list)
for r in R:
    ys = [y for y in r['years'] if y['age'] == 10]
    if ys and r['cfg']['start']['background'] == 'mid': by[ys[0]['sibs']].append(ys[0].get('allowance'))
print({k: (len(v), m(v)) for k, v in sorted(by.items())})
print('\n== сиблинги по странам (в 17 лет)')
bc = collections.defaultdict(list)
for r in R:
    ys = [y for y in r['years'] if y['age'] == 17]
    if ys: bc[r['cfg']['start']['country']].append(ys[0]['sibs'])
print({k: (len(v), m(v), max(v)) for k, v in bc.items()})
print('\n== опека (care) в любом возрасте до 18')
cc = collections.Counter()
for r in R:
    kinds = set(y.get('care') for y in r['years'] if y.get('care'))
    for k in kinds: cc[k] += 1
print(dict(cc))
print('\n== родители живы в 18:', collections.Counter(r['years'][-1]['parentsAlive'] for r in R if r['years'][-1]['age'] >= 17))
print('страна в 18 ≠ страна рождения:', sum(1 for r in R if r['years'][-1]['country'] != r['cfg']['start']['country']), 'из', len(R))
# след смерти родителя / развода: настроение и оценки за 2 года до и после
print('\n== след событий: настроение/оценки/деньги на школу за год до и через 1 и 3 года')
for r in R:
    for a, t, tag, stored, txt in r['logs']:
        if a < 17 and ((re.match(r'Умер', t) and re.match(r'(Мать|Отец)', txt)) or t.startswith('Родители развелись') or t.startswith('Заключение близкого') or t.startswith('Смена опекуна')):
            def y(A):
                z = [y for y in r['years'] if y['age'] == A]
                return (z[0].get('mood'), z[0].get('grades'), z[0].get('allowance'), z[0].get('care'), z[0]['housing'], z[0].get('city')) if z else None
            print(r['cfg']['id'], r['cfg']['start']['country'], r['cfg']['start']['background'], 'в', a, t[:40], '|', txt[:70], '| до', y(a - 1), 'после', y(a + 1), y(a + 3))
