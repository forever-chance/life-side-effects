#!/usr/bin/env python3
"""Встречи 277m: docs/meet/*.json → meet277-data.js (музеи с выставками по темам, кухни и блюда).
   python3 tools/meet277_build.py            собрать
   python3 tools/meet277_build.py --check    только проверить, что файл собран из текущих данных

Источник правится в docs/meet/src (museums-*.txt, museum-topics.txt, topics.txt, dishes-*.txt) и собирается теми же
сборщиками: python3 docs/meet/src/build_museums.py && python3 docs/meet/src/build_exhibits.py &&
python3 docs/meet/src/build_dishes.py — потом этот файл. meet277-data.js руками не править.

Что попадает в игру:
- museums[страна][город] = [[id, настоящий 1/0, название, тип, что внутри, темы, кандидаты выставок, мастер, «гвозди»]];
  кандидаты — «вес:номер шаблона» через пробел (шаблоны — tpl; условия «@…» тем уже применены здесь, по названию и
  описанию музея, как в build_exhibits.titles_for), мастер — «им|род» для музея одного человека;
- masters[страна] = ['им|род', …] — мастера страны для художественных музеев; country[страна] = 'им|род|где';
- cuisines[ключ] = [название, страны-дом, [[id, блюдо, что это, сложность 1–3, повод, страны, где готовят дома]]];
- origins[происхождение] = ключ кухни (для «коренное» — {страна: ключ, default}).
Номера блюд и музеев — из источника (nl-1, nl0-r1), их хранит задача встречи.
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEET = os.path.join(ROOT, 'docs', 'meet')
OUT = os.path.join(ROOT, 'meet277-data.js')
sys.path.insert(0, os.path.join(MEET, 'src'))
import build_exhibits as E  # noqa: E402

__import__('sys').path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'tools', 'lib')); import countries as _C357  # 357: реестр стран
C25 = list(_C357.KNOWN)  # 357: готовые страны (были вшиты 25); 370: и те, что заводятся (ready:false)


def main():
    mus = json.load(open(os.path.join(MEET, 'museums.json'), encoding='utf8'))
    dsh = json.load(open(os.path.join(MEET, 'dishes.json'), encoding='utf8'))
    errors = []
    tpl, tix = [], {}

    def t_id(t):
        if t not in tix:
            tix[t] = len(tpl); tpl.append(t)
        return tix[t]

    museums, n_mus = {}, 0
    for cc in C25:
        museums[cc] = {}
        for city, d in mus['cities'].get(cc, {}).items():
            rows = []
            for kind in ('real', 'fiction'):
                for m in d[kind]:
                    cands = E.titles_for(m)
                    if len(cands) < 2:
                        errors.append(f'{city}: у музея «{m["name"]}» меньше двух выставок')
                    for _, t in cands:
                        for ph in __import__('re').findall(r'\{([^{}]+)\}', t):
                            if not E.KNOWN.match(ph):
                                errors.append(f'{m["name"]}: подстановка {{{ph}}}')
                    rows.append([m['id'], 1 if kind == 'real' else 0, m['name'], m['type'], m['what'], ' '.join(m.get('topics') or []),
                                 ' '.join(f'{w}:{t_id(t)}' for w, t in cands), m.get('master') or '',
                                 [h['name'] for h in (m.get('highlights') or [])][:3]])
                    n_mus += 1
            if len(rows) < 3:
                errors.append(f'{city}: музеев меньше трёх')
            museums[cc][city] = rows
        if not museums[cc]:
            errors.append(f'нет музеев страны {cc}')
    cuisines, n_d = {}, 0
    for k, c in dsh['cuisines'].items():
        rows = []
        for x in c['dishes']:
            if x['diff'] not in (1, 2, 3):
                errors.append(f'{x["id"]}: сложность {x["diff"]}')
            rows.append([x['id'], x['name'], x['what'], x['diff'], ' '.join(x.get('occ') or []), ' '.join(x.get('pop') or [])])
            n_d += 1
        cuisines[k] = [c['name'], ' '.join(c.get('home') or []), rows]
    for cc in C25:
        if not any(cc in c[1].split() for c in cuisines.values()):
            errors.append(f'нет своей кухни у страны {cc}')
        if not any(cc in r[5].split() for c in cuisines.values() for r in c[2]):
            errors.append(f'нет блюд, которые готовят дома в стране {cc}')
    for o, v in dsh['origins'].items():
        keys = v.values() if isinstance(v, dict) else [v]
        for key in keys:
            if key not in cuisines:
                errors.append(f'происхождение {o}: нет кухни {key}')
    if errors:
        print('\n'.join(errors[:60])); sys.exit(1)
    data = {'v': 1, 'tpl': tpl,
            'country': {cc: E.COUNTRY[cc] for cc in C25},
            'masters': {cc: E.MASTERS[cc] for cc in C25},
            'museums': museums, 'cuisines': cuisines, 'origins': dsh['origins']}
    body = ('// Сборка 277m: музеи, выставки и блюда для встреч. Собрано tools/meet277_build.py из docs/meet — руками не править.\n'
            'const meet277Data=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    if '--check' in sys.argv:
        old = open(OUT, encoding='utf8').read() if os.path.exists(OUT) else ''
        print('собран из текущих данных' if old == body else 'НЕ СОВПАДАЕТ: пересоберите'); sys.exit(0 if old == body else 1)
    open(OUT, 'w', encoding='utf8').write(body)
    print(f'музеев {n_mus} в {sum(len(v) for v in museums.values())} городах, шаблонов выставок {len(tpl)}, кухонь {len(cuisines)}, блюд {n_d}, '
          f'{len(body) // 1024} КБ')


if __name__ == '__main__':
    main()
