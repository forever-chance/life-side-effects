#!/usr/bin/env python3
"""553: для каждой картинки дома assets/houses/*.webp — непрозрачный прямоугольник, который
показывает карточка объявления в «Масле» (у рисунков рваные прозрачные края — без обрезки по бокам
и сверху видны поля). Пишет fixes553-data.js: houseCrop553 {имя: [cx, cy, rw, k]}
cx, cy — центр прямоугольника (доли ширины и высоты картинки), rw — его ширина (доля),
k — ширина картинки в px на 1 px высоты окна, при которой прямоугольник закрывает окно по высоте.
  python3 tools/houses553_crop.py          — пересобрать
  python3 tools/houses553_crop.py --check  — сверить с файлом"""
import glob, json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASPECT = 1.7   # самая «высокая» карточка: 3 колонки на широком экране
STEP = 3
OUT = os.path.join(ROOT, 'fixes553-data.js')

def crop(path):
    im = Image.open(path).convert('RGBA'); W, H = im.size
    a = np.array(im)[:, :, 3] > 230
    m = a[::STEP, ::STEP]; h, w = m.shape
    best = None
    for t in range(h):
        cols = np.ones(w, bool)
        for b in range(t, h):
            cols &= m[b]
            if not cols.any(): break
            # самая длинная полоса непрозрачных столбцов
            run = bl = 0; L = R = -1; st = 0
            for x in range(w):
                if cols[x]:
                    if run == 0: st = x
                    run += 1
                    if run > bl: bl, L, R = run, st, x
                else: run = 0
            hh = b - t + 1
            if bl * STEP > hh * STEP * ASPECT: continue   # слишком широкая и низкая полоса
            cy = (t + b + 1) / 2 / h
            score = (bl, -abs(cy - .45))
            if best is None or score > best[0]: best = (score, L, R, t, b)
    _, L, R, t, b = best
    x0, x1 = L * STEP + 1, (R + 1) * STEP - 1
    y0, y1 = t * STEP + 1, (b + 1) * STEP - 1
    rw = (x1 - x0) / W; rh = (y1 - y0) / H
    return [round((x0 + x1) / 2 / W, 4), round((y0 + y1) / 2 / H, 4), round(rw, 4), round(W / (rh * H), 4)]

def build():
    rows = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'assets/houses/*.webp'))):
        rows[os.path.basename(f)[:-5]] = crop(f)
    body = ',\n'.join('%s:%s' % (json.dumps(k), json.dumps(v)) for k, v in rows.items())
    return ('// 553: непрозрачная часть картинок домов (tools/houses553_crop.py, руками не править).\n'
            '// [cx, cy, rw, k]: центр прямоугольника, его ширина, ширина картинки на 1 px высоты окна.\n'
            'const houseCrop553={\n' + body + '\n};\n')

if __name__ == '__main__':
    s = build()
    if '--check' in sys.argv:
        ok = os.path.exists(OUT) and open(OUT, encoding='utf8').read() == s
        print('ok' if ok else 'fixes553-data.js устарел'); sys.exit(0 if ok else 1)
    open(OUT, 'w', encoding='utf8').write(s); print('записано', s.count(':['), 'картинок')
