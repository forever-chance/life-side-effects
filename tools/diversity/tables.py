import json, sys, re, statistics as st, math, collections
FILES = sys.argv[1:] or ['runA.jsonl', 'runB.jsonl']
RS = []
for f in FILES:
    for line in open(f, encoding='utf8'):
        if line.strip():
            _r = json.loads(line)
            if _r['cfg']['policy'] == 'creative' and _r['cfg']['id'].startswith('Ac'): _r['cfg']['id'] = 'Ak' + _r['cfg']['id'][2:]
            RS.append(_r)

def med(a):
    a = [x for x in a if x is not None]
    return round(st.median(a), 1) if a else None
def q(a, p):
    a = sorted(x for x in a if x is not None)
    if not a: return None
    k = (len(a) - 1) * p; lo, hi = int(math.floor(k)), int(math.ceil(k))
    return round(a[lo] + (a[hi] - a[lo]) * (k - lo), 1)
def gini(a):
    a = sorted(max(0, x) for x in a if x is not None)
    if len(a) < 2 or sum(a) == 0: return None
    n = len(a); cum = sum((i + 1) * x for i, x in enumerate(a))
    return round((2 * cum) / (n * sum(a)) - (n + 1) / n, 2)

def snap(r, age):
    ys = [y for y in r['years'] if not y.get('dead') and y['age'] <= age]
    if not ys or max(y['age'] for y in r['years']) < age: return None
    return ys[-1]
def endsnap(r):
    ys = [y for y in r['years'] if not (y.get('dead') and y['nw'] == 0 and y['cash'] == 0)]
    return ys[-1]

def src(y):
    if not y or not y.get('lines') or not y['lines']['inc']: return 'нет дохода'
    inc = y['lines']['inc']; k = max(inc, key=inc.get).split(':')[1]
    return k

def shocks(r):
    m = r.get('months') or []
    o = {'jobloss': 0, 'rec': [], 'ill': 0, 'ploss': 0, 'nwdrop': 0, 'nwdrop_rec': []}
    for i in range(1, len(m)):
        a, b = m[i - 1], m[i]
        if a[4] > 0 and b[4] == 0 and 20 <= b[1] < 62:
            o['jobloss'] += 1; pre = a[4]; rec = None
            for j in range(i, min(len(m), i + 180)):
                if m[j][4] >= .9 * pre * (m[j][9] / m[i - 1][9] if m[i - 1][9] else 1): rec = j - i; break
            o['rec'].append(rec)
        if a[5] == 0 and b[5] == 1: o['ill'] += 1
        if a[6] == 1 and b[6] == 0: o['ploss'] += 1
    i = 12
    while i < len(m):
        nw0 = m[i - 12][2] + m[i - 12][3]; nw1 = m[i][2] + m[i][3]
        if m[i][8] == m[i - 12][8] and m[i][1] < 65 and nw1 - nw0 < -6 * m[i][9]:
            o['nwdrop'] += 1
            rec = None
            for j in range(i, min(len(m), i + 240)):
                if m[j][2] + m[j][3] >= nw0: rec = j - i; break
            o['nwdrop_rec'].append(rec); i += 12
        else: i += 1
    return o

def windfalls(r):
    m = r.get('months') or []
    out = []
    for i in range(1, len(m)):
        if m[i][8] != m[i - 1][8]: continue
        d = (m[i][2] + m[i][3]) - (m[i - 1][2] + m[i - 1][3])
        if m[i][9] and d > 12 * m[i][9]: out.append((m[i][1], round(d / m[i][9])))
    return out

def childhood(r):
    f = collections.Counter()
    for a, t, tag, stored, txt in r.get('logs', []):
        if a >= 18: continue
        if re.match(r'Умер', t) and re.match(r'(Мать|Отец)', txt): f['смерть родителя'] += 1
        if re.match(r'Умер', t) and re.match(r'(Бабушка|Дедушка)', txt): f['смерть бабушки/дедушки'] += 1
        if 'развел' in txt: f['развод родителей'] += 1
        if 'Заключение близкого' in t: f['тюрьма близкого'] += 1
        if t.startswith(('Смена опекуна', 'Временный уход', 'Возвращение из', 'Долгосрочная опека', 'Усыновление', 'Удочерение', 'Возвращение домой')): f['смена опекуна: ' + t[:30]] += 1
        if t.startswith('Новый брак родителя'): f['новый брак родителя'] += 1
        if 'Поставили диагноз' in t or t == 'Инфаркт': f['болезнь родных'] += 1
        if t.startswith('Семья переехала'): f['переезд семьи (страна)'] += 1
    return f

rows = []
for r in RS:
    if r.get('fatal') or not r.get('years'): continue
    c = r['cfg']; e = endsnap(r)
    row = dict(id=c['id'], pol=c['policy'], base=bool(c.get('base')), cc=c['start']['country'], bg=c['start']['background'], sa=c['start']['startAge'],
               dead=r['years'][-1].get('dead'), dage=r['years'][-1]['age'], cause=r.get('cause'), end=e, r=r)
    for A in (25, 40, 60):
        y = snap(r, A); row[A] = y
    row['sh'] = shocks(r); row['wf'] = windfalls(r); row['ch'] = childhood(r)
    rows.append(row)

def g(row, A, key):
    y = row[A] if A != 'end' else row['end']
    if not y: return None
    if key == 'nwM': return y['nwM']
    if key == 'nwE': return round(y['nwEUR'] / 1000)
    if key == 'salW': return round(y['job']['sal'] / y['wage'], 2) if y['job'] else 0
    if key == 'incM': return round(sum(y['lines']['inc'].values()) / y['mexp'], 2) if y.get('lines') else None
    if key == 'outM': return round(sum(y['lines']['out'].values()) / y['mexp'], 2) if y.get('lines') else None
    if key == 'save':
        if not y.get('lines'): return None
        i = sum(y['lines']['inc'].values()); o = sum(y['lines']['out'].values())
        return round((i - o) / i, 2) if i > 0 else None
    if key == 'partner': return 1 if y['partner'] else 0
    if key == 'kids': return y['kidsTotal']
    if key == 'close': return y['close']
    if key == 'health': return y['health']
    if key == 'job': return 1 if y['job'] else 0
    if key == 'own': return 1 if y['props'] > 0 else 0
    if key == 'biz': return y['biz_n']
    return y.get(key)

if __name__ == '__main__':
    main = [x for x in rows if not x['base']]
    print('жизней:', len(rows), 'основных', len(main), 'base', len(rows) - len(main))
    print('\n== по жизням')
    for x in rows:
        print(x['id'], x['pol'], x['cc'], x['bg'], 'с', x['sa'], '| смерть' if x['dead'] else '| до', x['dage'], x['cause'] or '', '|',
              ' '.join(f"{A}:nwM={g(x,A,'nwM')} €k={g(x,A,'nwE')} s/W={g(x,A,'salW')} src={src(x[A]) if x[A] else None} P{g(x,A,'partner')} K{g(x,A,'kids')} h{g(x,A,'health')}" for A in (25, 40, 60)),
              '| end nwM', g(x, 'end', 'nwM'), 'save40', g(x, 40, 'save'), '| увольн', x['sh']['jobloss'], x['sh']['rec'], 'болезн', x['sh']['ill'], 'падений', x['sh']['nwdrop'], x['sh']['nwdrop_rec'], 'крупн.поступл', x['wf'][:4], dict(x['ch']))
    print('\n== разброс по измерениям (основные жизни)')
    for A in (25, 40, 60, 'end'):
        for k in ('nwM', 'nwE', 'salW', 'incM', 'outM', 'save', 'health', 'close', 'kids', 'partner'):
            a = [g(x, A, k) for x in main]; a = [v for v in a if v is not None]
            if not a: continue
            print(A, k, 'n', len(a), 'P10', q(a, .1), 'P25', q(a, .25), 'мед', med(a), 'P75', q(a, .75), 'P90', q(a, .9), 'Gini' if k in ('nwM', 'nwE') else '', gini(a) if k in ('nwM', 'nwE') else '')
    print('\n== по политике (основные)')
    for pol in ['career', 'family', 'creative', 'passive', 'random']:
        xs = [x for x in main if x['pol'] == pol]
        if not xs: continue
        print(pol, 'n', len(xs), ' '.join(f"{A}:nwM мед {med([g(x,A,'nwM') for x in xs])} [{q([g(x,A,'nwM') for x in xs],.25)}..{q([g(x,A,'nwM') for x in xs],.75)}] работа {sum((g(x,A,'job') or 0) for x in xs)}/{sum(1 for x in xs if x[A] if A!='end')} P {sum((g(x,A,'partner') or 0) for x in xs)} детей {med([g(x,A,'kids') for x in xs])}" for A in (40, 60)),
              'смерть мед', med([x['dage'] for x in xs if x['dead']]), 'умерло', sum(1 for x in xs if x['dead']))
    print('\n== по классу (основные, только с работой: career/creative/family)')
    for bg in ['low', 'mid', 'high']:
        xs = [x for x in main if x['bg'] == bg and x['pol'] in ('career', 'creative', 'family')]
        print(bg, 'n', len(xs), ' '.join(f"{A}: nwM мед {med([g(x,A,'nwM') for x in xs])} s/W мед {med([g(x,A,'salW') for x in xs])}" for A in (25, 40, 60)))
    print('\n== по стране')
    for cc in ['kr', 'no', 'ma', 'nl', 'rs', 'us', 'in', 'br']:
        xs = [x for x in main if x['cc'] == cc]
        print(cc, 'n', len(xs), ' '.join(f"{A}: nwM мед {med([g(x,A,'nwM') for x in xs])} save {med([g(x,A,'save') for x in xs])}" for A in (40, 60)), 'смерть', [x['dage'] for x in xs if x['dead']])
    print('\n== доля «верхней» группы к 60 (nwM>120 = 10 лет расходов)')
    a = [g(x, 60, 'nwM') for x in main]; a = [v for v in a if v is not None]
    print('n', len(a), '>120:', sum(v > 120 for v in a), '>240:', sum(v > 240 for v in a), '<0:', sum(v < 0 for v in a), '0..24:', sum(0 <= v <= 24 for v in a))
    print('\n== вилка 275.24 против без неё (пары career)')
    for x in rows:
        if not x['base']: continue
        p = [y for y in rows if y['id'] == x['r']['cfg'].get('pair')]
        if not p: continue
        p = p[0]
        print(x['cc'], 'с вилкой:', [g(p, A, 'nwM') for A in (40, 60, 'end')], [g(p, A, 'salW') for A in (40, 60)], '| без:', [g(x, A, 'nwM') for A in (40, 60, 'end')], [g(x, A, 'salW') for A in (40, 60)])
    print('\n== детство (жизни с 0)')
    kids = [x for x in rows if x['sa'] == '0']
    tot = collections.Counter()
    for x in kids: tot.update({k: 1 for k in x['ch']})
    print('n', len(kids), dict(tot))
    print('\n== удары')
    jl = [x['sh']['jobloss'] for x in main]; rec = [v for x in main for v in x['sh']['rec']]
    print('увольнений на жизнь мед', med(jl), 'всего', sum(jl), 'восстановление (мес) мед', med([v for v in rec if v is not None]), 'не восстановились', sum(1 for v in rec if v is None))
    dr = [v for x in main for v in x['sh']['nwdrop_rec']]
    print('падений капитала >6 мес.расходов за год', len(dr), 'восстановление мед', med([v for v in dr if v is not None]), 'не восстановились', sum(1 for v in dr if v is None))
    print('крупные поступления (>12 мес. расходов разом):', sum(len(x['wf']) for x in main), [(x['id'], x['wf']) for x in main if x['wf']])
    print('\n== причины смерти', collections.Counter(x['cause'] for x in main if x['dead']))
