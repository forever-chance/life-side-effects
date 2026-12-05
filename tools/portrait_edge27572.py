#!/usr/bin/env python3
"""275.72: тонкие «макушки соседей» у нижнего края в portraits34/*/*.webp.

После 275.20 (tools/portrait_scrap27520.py: крупные куски соседней ячейки под фигурой) у нижнего края части файлов остались
полоски в 2–10 строк: верх головы соседнего портрета на листе — тонкие дуги волос, отделённые от фигуры пустыми строками.
Пиксельные квадратики-декор (плотные прямоугольники у волос, плеч и нижней кромки) — часть стиля: полоска, в которой есть
хоть один плотный кусок (заполнение ≥ 0,8 и площадь ≥ 20 пикселей), не трогается. Верх и бока не трогаются (там — кончики
своих прядей; при сомнении — оставить).

  python3 tools/portrait_edge27572.py --check          список; код 1, если есть (для тестов)
  python3 tools/portrait_edge27572.py --fix ORIG_DIR   полоски делаются прозрачными, оригиналы — копией в ORIG_DIR

Полоска: последний сегмент заполненных строк касается нижнего края, ниже главной фигуры (по массе), высотой не больше
12 строк, после не меньше 4 пустых строк, не меньше 20 пикселей (точки мельче не видны), без плотных кусков. Размер картинки не меняется. Нужны Pillow, numpy, scipy.
"""
import glob, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALPHA = 24


def segments(occ):
    segs, s = [], 0
    for i in range(1, len(occ) + 1):
        if i == len(occ) or occ[i] != occ[s]:
            segs.append((s, i - 1, bool(occ[s])))
            s = i
    return segs


def sliver(path):
    a = np.array(Image.open(path).convert('RGBA'))[:, :, 3] > ALPHA
    h = a.shape[0]
    occ = a.sum(axis=1) >= 1
    segs = segments(occ)
    filled = [g for g in segs if g[2]]
    if len(filled) < 2:
        return None
    last = filled[-1]
    if last[1] != h - 1 or last[1] - last[0] + 1 > 12:
        return None
    mass = [int(a[g[0]:g[1] + 1].sum()) for g in filled]
    if int(np.argmax(mass)) == len(filled) - 1:
        return None
    gap = last[0] - filled[-2][1] - 1
    if gap < 4 or int(a[last[0]:last[1] + 1].sum()) < 20:
        return None
    band = a[last[0]:last[1] + 1]
    lab, n = ndimage.label(band, structure=np.ones((3, 3)))
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        area = int((lab[sl] == i).sum())
        hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if area >= 20 and area / (hh * ww) >= .8:
            return None
    return {'seg': (last[0], last[1]), 'gap': gap, 'mass': int(band.sum())}


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else '--check'
    files = sorted(glob.glob(os.path.join(ROOT, 'portraits34', '*', '*.webp')))
    found = []
    for f in files:
        r = sliver(f)
        if r:
            found.append((os.path.relpath(f, ROOT), r))
    for rel, r in found:
        print(rel, r)
    print(len(files), 'files checked,', len(found), 'with slivers')
    if mode == '--fix':
        orig = sys.argv[2]
        for rel, r in found:
            dst = os.path.join(orig, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst):
                shutil.copy2(os.path.join(ROOT, rel), dst)
            im = Image.open(os.path.join(ROOT, rel)).convert('RGBA')
            arr = np.array(im)
            arr[r['seg'][0]:, :, :] = 0
            Image.fromarray(arr, 'RGBA').save(os.path.join(ROOT, rel), 'WEBP', lossless=True, exact=True, method=6)  # без потерь: остальная картинка — те же пиксели
        print('fixed', len(found))
        return 0
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())
