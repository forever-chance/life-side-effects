#!/usr/bin/env python3
"""275.20: «обрезки соседних портретов» в portraits34/*/*.webp.

При нарезке листа в кадр попал кусок соседней ячейки: под фигурой, за полосой пустых строк, у нижнего края лежит
макушка и прядки чужих волос. Декор самого портрета (пиксельные «крошки» вокруг волос и плеч, россыпь у нижней кромки)
связан с фигурой и этим скриптом не трогается.

  python3 tools/portrait_scrap27520.py --check            список обрезков; код 1, если они есть (для тестов)
  python3 tools/portrait_scrap27520.py --fix ORIG_DIR     обрезки делаются прозрачными, оригиналы — копией в ORIG_DIR
  python3 tools/portrait_scrap27520.py --doubtful         то, что не режется (мелкие полоски у края, верх, бока)

Обрезок: после последней строки главной фигуры (по массе пикселей) — отдельный кусок, касающийся нижнего края, шириной
не меньше 12 % кадра и не меньше 100 пикселей. Размер картинки не меняется. Нужен Pillow и numpy.
"""
import glob, os, shutil, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALPHA = 24


def segments(occ):
    segs, s = [], 0
    for i in range(1, len(occ) + 1):
        if i == len(occ) or occ[i] != occ[s]:
            segs.append((s, i - 1, bool(occ[s])))
            s = i
    return segs


def analyse(path):
    a = np.array(Image.open(path).convert('RGBA'))[:, :, 3] > ALPHA
    h, w = a.shape
    out = {'scraps': [], 'doubtful': []}
    for axis, name in ((1, 'rows'), (0, 'cols')):
        occ = a.sum(axis=axis) >= 2
        filled = [g for g in segments(occ) if g[2]]
        if len(filled) < 2:
            continue
        mass = [int(a[g[0]:g[1] + 1].sum() if axis == 1 else a[:, g[0]:g[1] + 1].sum()) for g in filled]
        mi = int(np.argmax(mass))
        for i, g in enumerate(filled):
            if i == mi or mass[i] < 10:
                continue
            part = a[g[0]:g[1] + 1, :] if axis == 1 else a[:, g[0]:g[1] + 1]
            span = np.nonzero(part.any(axis=0 if axis == 1 else 1))[0]
            frac = (span.max() - span.min() + 1) / (w if axis == 1 else h)
            item = {'axis': name, 'seg': (g[0], g[1]), 'main_end': filled[mi][1], 'mass': mass[i], 'frac': round(float(frac), 3), 'after': i > mi}
            touches = g[0] == 0 or g[1] == len(occ) - 1
            if name == 'rows' and i > mi and g[1] == len(occ) - 1 and frac >= .12 and mass[i] >= 100:
                out['scraps'].append(item)
            elif touches:
                out['doubtful'].append(item)
    return out


def cut(path, main_end):
    im = Image.open(path).convert('RGBA')
    arr = np.array(im)
    arr[main_end + 1:, :, :] = 0
    Image.fromarray(arr, 'RGBA').save(path, 'WEBP', quality=95, alpha_quality=100, method=6)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else '--check'
    files = sorted(glob.glob(os.path.join(ROOT, 'portraits34', '*', '*.webp')))
    found, doubt = [], []
    for f in files:
        r = analyse(f)
        rel = os.path.relpath(f, ROOT)
        if r['scraps']:
            found.append((rel, r['scraps']))
        for d in r['doubtful']:
            doubt.append((rel, d))
    if mode == '--doubtful':
        for rel, d in doubt:
            print(rel, d['axis'], d['seg'], 'mass', d['mass'], 'w', d['frac'])
        print(len(files), 'files,', len(doubt), 'doubtful')
        return 0
    for rel, sc in found:
        print(rel, [(s['seg'], s['mass']) for s in sc])
    print(len(files), 'files checked,', len(found), 'with scraps')
    if mode == '--fix':
        orig = sys.argv[2]
        for rel, sc in found:
            dst = os.path.join(orig, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst):
                shutil.copy2(os.path.join(ROOT, rel), dst)
            cut(os.path.join(ROOT, rel), max(s['main_end'] for s in sc))
        print('fixed', len(found))
        return 0
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())
