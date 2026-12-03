#!/usr/bin/env python3
"""275.55: тон портретов ближе к рефу (docs/plans/portraits/style-reference-0312*).
Мягко: приглушить цвет, убрать розово-персиковый налёт, затемнить тёмное (волосы, линии), лёгкое зерно внутри фигуры.
Тёмную кожу не сереет: приглушение слабее там, где кожа тёмная и насыщенная (иначе выходит пепельно).
Запуск: python3 tools/portrait_tone27555.py [--apply] [--only id,id] [--sheet out.png]
Без --apply ничего не пишет в portraits34. Повторно к уже обработанному не применять: отметка в portraits34/tone27555.json."""
import sys, os, json, hashlib
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', 'portraits34')
STAGES = ['baby', 'toddler', 'child', 'teen', 'adult', 'mature', 'senior']

def tone(src, key):
    a = np.asarray(src.split()[3], dtype=float) / 255
    rgb = np.asarray(src.convert('RGB'), dtype=float) / 255
    lum = (rgb @ np.array([.3, .59, .11]))[..., None]
    # 275.55: щека в игре ≈ (217,178,150), в рефе ≈ (200,172,143) — меньше красного, чуть темнее.
    # Светлое сдвигаем полностью, тёмное (тёмная кожа, волосы) — вполовину: иначе тёмная кожа сереет.
    w = 0.5 + 0.5 * np.clip((lum - 0.25) / 0.45, 0, 1)
    x = rgb * (1 - w * np.array([0.075, 0.035, 0.045]))
    x = lum + (x - lum) * 0.9
    # тёмное темнее (волосы, контур), светлое не трогать
    x = np.where(x < 0.5, x * (0.75 + 0.25 * (x / 0.5) ** 0.6), x)
    seed = int(hashlib.md5(key.encode()).hexdigest()[:8], 16)
    rng = np.random.default_rng(seed)
    x = x + rng.normal(0, 0.016, x.shape[:2])[..., None] * a[..., None]
    x = np.clip(x, 0, 1)
    out = Image.fromarray((x * 255).astype('uint8')).filter(ImageFilter.UnsharpMask(radius=1, percent=80, threshold=2))
    out.putalpha(src.split()[3])
    return out

def ids():
    return sorted(d for d in os.listdir(ROOT) if d.startswith('portrait-'))

def flat(q):
    bg = Image.new('RGB', q.size, 'white'); bg.paste(q, mask=q.split()[3]); return bg

def sheet(pairs, out, H=230):
    rows = []
    for name, before, after in pairs:
        b, a2 = flat(before), flat(after)
        r = H / b.size[1]
        b = b.resize((int(b.size[0] * r), H), Image.LANCZOS); a2 = a2.resize(b.size, Image.LANCZOS)
        row = Image.new('RGB', (b.size[0] * 2 + 10, H), 'white'); row.paste(b, (0, 0)); row.paste(a2, (b.size[0] + 10, 0))
        rows.append(row)
    cols = 4
    w = max(r.size[0] for r in rows) + 30
    hh = (len(rows) + cols - 1) // cols
    im = Image.new('RGB', (w * cols, (H + 20) * hh), 'white')
    for k, r in enumerate(rows):
        im.paste(r, ((k % cols) * w, (k // cols) * (H + 20)))
    im.save(out)

def main():
    args = sys.argv[1:]
    apply = '--apply' in args
    only = None
    if '--only' in args: only = args[args.index('--only') + 1].split(',')
    out = args[args.index('--sheet') + 1] if '--sheet' in args else None
    mark_path = os.path.join(ROOT, 'tone27555.json')
    done = json.load(open(mark_path)) if os.path.exists(mark_path) else []
    pairs = []; n = 0
    for pid in ids():
        if only and pid not in only and pid.replace('portrait-', '') not in only: continue
        for st in STAGES:
            p = os.path.join(ROOT, pid, st + '.webp')
            if not os.path.exists(p): continue
            key = pid + '/' + st
            src = Image.open(p).convert('RGBA')
            if key in done:
                continue
            res = tone(src, key)
            if out: pairs.append((key, src, res))
            if apply:
                res.save(p, 'WEBP', quality=88, method=6)
                done.append(key); n += 1
    if apply:
        json.dump(sorted(done), open(mark_path, 'w'), ensure_ascii=False, indent=0)
        print('обработано', n)
    if out: sheet(pairs, out); print('лист', out, len(pairs))

if __name__ == '__main__':
    main()
