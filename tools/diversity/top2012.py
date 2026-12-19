#!/usr/bin/env python3
# 20.12: топ повторов «стало» с честным «было» — та же нормализация, что an1912.py (заголовок до « · », имена → X, числа → 9).
#   python3 top2012.py ПАПКА_БЫЛО ПАПКА_СТАЛО [N]   (EXCL=ar — без стран в «стало»)
import json, glob, os, re, sys, collections
src = open(os.path.join(os.path.dirname(__file__), 'an1912.py'), encoding='utf-8').read()
ns = {'re': re}; exec(src[src.index('NAMERX ='):src.index('HIST =')], ns)
key, head = ns['key'], ns['head']
EXCL = set(x for x in os.environ.get('EXCL', '').split(',') if x)
def load(d, ex=()):
    R = []
    for f in sorted(glob.glob(os.path.join(d, '*.json'))):
        r = json.load(open(f))
        if r['spec'].split(':')[0] in ex: continue
        R.append([l for l in r['logs'] if l.get('c') != 'routine'])
    return R
A = load(sys.argv[1]); B = load(sys.argv[2], EXCL); K = int(sys.argv[3]) if len(sys.argv) > 3 else 15
def cnt(R):
    lives = collections.Counter(); tot = collections.Counter(); ex = {}
    for H in R:
        ks = set()
        for l in H: k = key(l); ks.add(k); tot[k] += 1; ex.setdefault(k, (l['t'], l['x']))
        for k in ks: lives[k] += 1
    return lives, tot, ex
la, ta, _ = cnt(A); lb, tb, eb = cnt(B)
print(f'| # | Запись (имена — пример) | Жизней из {len(B)} | Раз (на жизнь, где есть) | было: жизней из {len(A)} / раз |\n|---|---|---|---|---|')
for i, k in enumerate(sorted(tb, key=lambda k: -lb[k] * tb[k])[:K], 1):
    t, x = eb[k]
    print(f'| {i} | {t[:55]} — «{x[:85]}» | {lb[k]} | {tb[k]} ({tb[k]/lb[k]:.1f}) | {la[k]} / {ta[k]} |')
