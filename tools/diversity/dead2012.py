#!/usr/bin/env python3
# 20.12: карта мёртвого — виды окон очереди (pendingClass277) и записей (правила режиссёра), которых не было ни разу,
# с файлом и строкой, где они ставятся (s.pending.push / queueOnce / log), чтобы разобрать «почему».
#   python3 dead2012.py ИМЯ.json КОРЕНЬ_ИГРЫ  (ИМЯ.json — вывод an1912.py: q_never, never)
import json, re, sys, glob, os

M = json.load(open(sys.argv[1])); ROOT = sys.argv[2] if len(sys.argv) > 2 else '.'
FILES = {}
for f in sorted(glob.glob(os.path.join(ROOT, '*.js'))):
    b = os.path.basename(f)
    if b.startswith('offline') or b == 'director277-data.js': continue
    FILES[b] = open(f, encoding='utf-8', errors='ignore').read().split('\n')


def find(rx, n=3):
    out = []
    for b, lines in FILES.items():
        for i, L in enumerate(lines):
            if re.search(rx, L):
                out.append(f'{b}:{i+1}')
                if len(out) >= n: return out
    return out


print('## Окна очереди, ни разу')
for k in M.get('q_never', []):
    if k in ('II', 'heavyNow277'): continue  # артефакты разбора таблицы
    base = k[:-4] if re.search(r'2772$', k) else None
    hits = find(r"type\s*:\s*['\"`]" + re.escape(k) + r"['\"`]") or (find(r"pushScene2772\(\s*'" + re.escape(base) + "'") if base else []) or find(r"notice61\(\s*'" + re.escape(k) + "'") or find(re.escape(k), 2)
    print(f'{k}\t{" ".join(hits)}')
print('\n## Записи, ни разу')
for h in M.get('never', []):
    hits = find(r"['\"`]" + re.escape(h) + r"( · |['\"`:,])", 2) or find(re.escape(h), 2)
    print(f'{h}\t{" ".join(hits)}')
