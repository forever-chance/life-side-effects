#!/usr/bin/env python3
# 24.12: случайные клики стенда иногда возвращали жизнь к развилке 439 или ранней копии 275.74 — тогда «История»
# собиралась второй раз с начала. Оставляем только последний проход: записи после последнего провала возраста,
# снимки nw и месяцы — после последнего провала тика/возраста.   python3 clean2412.py ИЗ В
import json, glob, os, sys
A, B = sys.argv[1], sys.argv[2]; os.makedirs(B, exist_ok=True)
for f in glob.glob(os.path.join(A, '*.json')):
    r = json.load(open(f)); L = r.get('logs', [])
    cut = 0
    for i in range(1, len(L)):
        a, b = L[i - 1].get('age'), L[i].get('age')
        if isinstance(a, int) and isinstance(b, int) and b < a - 2: cut = i
    nw = r.get('nw', []); cn = 0
    for i in range(1, len(nw)):
        if nw[i]['t'] < nw[i - 1]['t']: cn = i
    m = r.get('months', []); cm = 0
    for i in range(1, len(m)):
        if m[i][0] < m[i - 1][0] - 2: cm = i
    if cut or cn: print(os.path.basename(f), 'logs', len(L), '→', len(L) - cut, 'nw', len(nw), '→', len(nw) - cn)
    r['logs'] = L[cut:]; r['nw'] = nw[cn:]; r['months'] = m[cm:]; r['rewound'] = bool(cut or cn)
    json.dump(r, open(os.path.join(B, os.path.basename(f)), 'w'))
