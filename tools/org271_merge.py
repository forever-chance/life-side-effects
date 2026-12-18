#!/usr/bin/env python3
"""Сборка 271.1: собирает docs/names271/org-roots.json из одобренных данных docs/names271/roots285/<cc>.json.

   python3 tools/org271_merge.py [--check]

Берёт у каждой страны корни (с привязкой types — точные типы, biz — варианты своего дела, tone, gloss), типы (с numbered
для «Школа № N»), долю mix по сферам и варианты своего дела страны (business-options.json). Теги (tags, kindTags,
specialtyTags) переносятся из прежнего org-roots.json: они остаются запасным путём, если для типа или варианта
корней нет. Файлы *.rejected.json и *.spec-rejected.json — отклонённое, в сборку не входят; здесь они только
сверяются: ни одна отклонённая пара «Тип «Корень»» не должна получиться из привязки.
Дальше — python3 tools/org271_build.py (org271-data.js). Данные одобрены владелицей, здесь они не правятся.
275.28: theatre27528.json — театр своего дела в 23 странах: вариант в bizOptions и корни типа «Театр» этой страны.
362: variants362.json — варианты дела Казахстана BZ172…BZ177: корни типа fromType (варианты уже в business-options.json).
"""
import json, os, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'docs', 'names271')
SRC = os.path.join(D, 'roots285')
OUT = os.path.join(D, 'org-roots.json')
__import__('sys').path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'tools', 'lib')); import countries as _C357  # 357: реестр стран
ALL = list(_C357.KNOWN)  # 357: страны реестра; 358: и те, что заводятся (kz) — их корни собираются заранее (Д1)


def main():
    old = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    opts = json.load(open(os.path.join(SRC, 'business-options.json'), encoding='utf-8'))
    # 275.28: театр своего дела в странах, где его не было в каталоге 253. Вариант встаёт в bizOptions после вариантов
    # business-options.json, корни — те, что одобрены для типа работодателя «Театр» в roots285 (сами roots285 не меняются).
    th_path = os.path.join(D, 'theatre27528.json')
    theatre = json.load(open(th_path, encoding='utf-8')) if os.path.exists(th_path) else {'variants': {}}
    v_path = os.path.join(D, 'variants362.json')  # 362
    variants362 = json.load(open(v_path, encoding='utf-8'))['variants'] if os.path.exists(v_path) else []
    countries, errors = {}, []
    for cc in ALL:
        j = json.load(open(os.path.join(SRC, cc + '.json'), encoding='utf-8'))
        if j.get('cc') != cc: errors.append('%s: в файле cc=%s' % (cc, j.get('cc')))
        types = {}
        names = set()
        for f, rows in j['types'].items():
            types[f] = []
            for t in rows:
                row = {'type': t['type'], 'fit': t['fit']}
                if t.get('numbered'): row['numbered'] = True
                types[f].append(row)
                names.add(t['type'])
        ids = [x['id'] for x in opts[cc]]
        th = theatre['variants'].get(cc)
        if th:
            if th['id'] in ids: errors.append('%s: театр %s уже есть в business-options' % (cc, th['id']))
            ids.append(th['id'])
        v362 = [x for x in variants362 if x['cc'] == cc]  # 362: варианты дела kz — корни типа fromType
        rejected = set()
        for suffix in ('.rejected.json', '.spec-rejected.json'):
            p = os.path.join(SRC, cc + suffix)
            if os.path.exists(p): rejected |= {x['pair'] for x in json.load(open(p, encoding='utf-8'))}
        roots = []
        for r in j['roots']:
            row = {'root': r['root'], 'fit': r['fit'], 'kind': r['kind'], 'gloss': r.get('gloss', ''), 'tone': r['tone'],
                   'types': r['types'], 'biz': r['biz']}
            if th and theatre['fromType'] in r['types'] and th['id'] not in r['biz']: row['biz'] = r['biz'] + [th['id']]
            for x in v362:
                if x['fromType'] in r['types'] and x['id'] not in row['biz']: row['biz'] = row['biz'] + [x['id']]
            for t in r['types']:
                if t not in names: errors.append('%s: у корня «%s» неизвестный тип «%s»' % (cc, r['root'], t))
                if '%s «%s»' % (t, r['root']) in rejected: errors.append('%s: отклонённая пара %s «%s»' % (cc, t, r['root']))
            for b in r['biz']:
                if b not in ids: errors.append('%s: у корня «%s» вариант дела «%s» не из business-options' % (cc, r['root'], b))
            roots.append(row)
        for x in v362:
            if sum(1 for r in roots if x['id'] in r['biz']) < 3: errors.append('%s: у варианта %s меньше трёх корней типа «%s»' % (cc, x['id'], x['fromType']))
        if th and sum(1 for r in roots if th['id'] in r['biz']) < 3: errors.append('%s: у театра %s меньше трёх корней типа «%s»' % (cc, th['id'], theatre['fromType']))
        countries[cc] = {'roots': roots, 'types': types, 'mix': j['mix'], 'bizOptions': ids}
    for e in errors: print('ОШИБКА: ' + e)
    if errors: sys.exit(1)
    out = {'_about': 'Корни названий организаций, сборка 271.1. Собрано tools/org271_merge.py из roots285/<cc>.json, руками не править. '
                     'Корень привязан к точным типам (types) и вариантам своего дела (biz); нумерованные типы («Школа № N», numbered) корней не имеют. '
                     'Теги (tags, kindTags, specialtyTags, fit) — запасной путь, когда привязки нет. mix[сфера] — доли видов корней (meaning/loan/local) и банальных (banal).',
           'tags': old['tags'], 'kindTags': old['kindTags'], 'specialtyTags': old['specialtyTags'], 'countries': countries}
    n = sum(len(c['roots']) for c in countries.values())
    print('стран %d, корней %d, типов %d' % (len(countries), n, sum(len(v) for c in countries.values() for v in c['types'].values())))
    if '--check' in sys.argv: return
    with open(OUT, 'w', encoding='utf-8') as fh:
        dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
        fh.write('{\n' + ',\n'.join('"%s":%s' % (k, dump(v)) for k, v in out.items() if k != 'countries') + ',\n"countries":{\n' +
                 ',\n'.join('"%s":%s' % (k, dump(v)) for k, v in countries.items()) + '}\n}\n')
    print('записано ' + OUT)


main()
