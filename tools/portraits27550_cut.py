#!/usr/bin/env python3
"""275.50: нарезка листов возрастов (docs/plans/portraits/drafts-0312/*-ages.webp) на стадии portraits34/<id>/<стадия>.webp.

  python3 tools/portraits27550_cut.py [--out ПАПКА_ДЛЯ_ПРОБЫ]   (нужны Pillow, numpy, scipy)

Лист 1536x1024: сверху четыре ячейки (baby, toddler, child, teen), снизу три (adult, mature, senior), фон белый.
Ячейки делятся по самым широким пустым промежуткам (не по равным долям: у старика прядки заходят за четверть листа).
Белый фон становится прозрачным: фоном считается только белое, связанное с краем кадра (и мелкие белые «карманы» между прядями);
белое внутри фигуры (седые волосы, белки) остаётся. Край мягкий: цвет восстанавливается из смеси с белым.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs/plans/portraits/drafts-0312')
SHEETS = {  # лист -> id портрета (серия 300, ряд 1, колонка)
    'braids-ages.webp': 'portrait-za-300-1-1',
    'curly-man-ages.webp': 'portrait-eg-300-1-2',
    'blonde-ages.webp': 'portrait-nl-300-1-3',
    'sailor-ages.webp': 'portrait-no-300-1-4',
}
TOP = ['baby', 'toddler', 'child', 'teen']
BOT = ['adult', 'mature', 'senior']
PAPER = 246      # чистая бумага листа
WHITE = 236      # min(R,G,B) от этого значения считается белым
SOFT = 46        # ширина мягкого края по min-каналу
PAD = 6
MAXH = 480


def gaps(ink_cols, n):
    runs, s = [], None
    for x, v in enumerate(ink_cols):
        if v == 0 and s is None:
            s = x
        if v != 0 and s is not None:
            runs.append((s, x - 1))
            s = None
    inner = [r for r in runs if r[0] > 0 and r[1] < len(ink_cols) - 1]
    inner.sort(key=lambda r: r[0] - r[1])  # шире - раньше
    best = sorted(inner[:n - 1])
    return [(a + b) // 2 for a, b in best]


def cutout(rgb):
    m = rgb.min(axis=2).astype(int)
    white = m >= WHITE
    lab, k = ndimage.label(white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = np.concatenate([[0], ndimage.sum(white, lab, range(1, k + 1))])
    # фон: белое от края кадра и мелкие белые пятнышки внутри фигуры
    keep = np.array([i in edge or sizes[i] < 40 for i in range(k + 1)])
    keep[0] = False
    bg = keep[lab]
    # замкнутые «карманы» между прядями: чистая бумага листа (почти 255), а не седые волосы или блики со штрихами;
    # кайма кармана (238..252) уходит вместе с ним, не дальше трёх пикселей
    lab2, k2 = ndimage.label(m >= PAPER)
    sizes2 = np.concatenate([[0], ndimage.sum(m >= PAPER, lab2, range(1, k2 + 1))])
    pk = sizes2 >= 6
    pk[0] = False
    pockets = pk[lab2]
    bg |= pockets | (ndimage.binary_dilation(pockets, iterations=4) & white)
    band = ndimage.binary_dilation(bg, iterations=3) & ~bg
    a_soft = np.clip((255 - m) / SOFT, 0, 1)
    alpha = np.where(band, a_soft, 1.0)
    alpha = np.where(bg, 0.0, alpha)
    a = np.clip(alpha, 1 / 255, 1)[..., None]
    f = np.clip((rgb.astype(float) - (1 - a) * 255) / a, 0, 255)
    return np.dstack([np.where(alpha[..., None] > 0, f, 0), alpha * 255]).astype(np.uint8)


def main():
    outdir = os.path.join(ROOT, 'portraits34')
    if '--out' in sys.argv:
        outdir = sys.argv[sys.argv.index('--out') + 1]
    for sheet, pid in SHEETS.items():
        rgb = np.array(Image.open(os.path.join(SRC, sheet)).convert('RGB'))
        ink = rgb.min(axis=2) < 235
        rows = ink.sum(axis=1)
        ys = [y for y in range(430, 560) if rows[y] == 0]
        cut_y = (ys[0] + ys[-1]) // 2
        for y0, y1, stages in ((0, cut_y, TOP), (cut_y, rgb.shape[0], BOT)):
            cuts = [0] + gaps(ink[y0:y1].sum(axis=0), len(stages)) + [rgb.shape[1]]
            for i, st in enumerate(stages):
                sub = rgb[y0:y1, cuts[i]:cuts[i + 1]]
                rgba = cutout(sub)
                ys_, xs_ = np.where(rgba[:, :, 3] > 10)
                y_a, y_b = max(0, ys_.min() - PAD), min(rgba.shape[0], ys_.max() + PAD + 1)
                x_a, x_b = max(0, xs_.min() - PAD), min(rgba.shape[1], xs_.max() + PAD + 1)
                im = Image.fromarray(rgba[y_a:y_b, x_a:x_b], 'RGBA')
                if im.height > MAXH:
                    im = im.resize((round(im.width * MAXH / im.height), MAXH), Image.LANCZOS)
                d = os.path.join(outdir, pid)
                os.makedirs(d, exist_ok=True)
                im.save(os.path.join(d, st + '.webp'), 'WEBP', quality=90, alpha_quality=100, method=6)
                print(pid, st, im.size, 'cells', cuts[i], cuts[i + 1])


if __name__ == '__main__':
    main()
