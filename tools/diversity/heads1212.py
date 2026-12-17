#!/usr/bin/env python3
# Какие виды записей из director277-data.js (правила классов) не встретились ни в одной жизни прогона.
import re, json, glob, collections, os, sys
# python3 heads1212.py КОРЕНЬ_ИГРЫ ПАПКА_ДАННЫХ (в ней out/)
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
D = sys.argv[2] if len(sys.argv) > 2 else '.'
src = open(os.path.join(ROOT, 'director277-data.js')).read()
heads = set()
for m in re.finditer(r"re:/\^\(([^)]*)\)", src):
    for h in m.group(1).split('|'):
        h = h.strip().replace('\\', '').rstrip('$').strip()
        if h.endswith('·'): h = h[:-1].strip()
        if 3 <= len(h) <= 50 and not re.search(r'[\[\]\.\*\+\?\{\}\(]', h): heads.add(h)
R = [json.load(open(f)) for f in glob.glob(os.path.join(D, 'out', '*.json'))]
lives = collections.Counter()
for r in R:
    seen = set()
    for l in r['logs']:
        for h in heads:
            if l['t'] == h or l['t'].startswith(h + ' ') or l['t'].startswith(h + ':'): seen.add(h)
    for h in seen: lives[h] += 1
never = sorted(h for h in heads if lives[h] == 0)
rare = sorted(((lives[h], h) for h in heads if 0 < lives[h] <= max(1, len(R) // 20)), key=lambda x: x[1])
print('жизней', len(R), 'видов записей', len(heads), 'ни разу', len(never), 'в 1–2 жизнях', len(rare))
print('НИ РАЗУ:', ' | '.join(never)); print('РЕДКО:', ' | '.join(f'{h}({n})' for n, h in rare))
