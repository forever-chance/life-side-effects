#!/usr/bin/env python3
"""Сборка 292 «Концерты и любимое»: docs/plans/concerts → concerts292-data.js.
   python3 tools/concerts292_build.py            собрать
   python3 tools/concerts292_build.py --check    только проверить, что файл собран из текущих данных

Источник: docs/plans/concerts/artists.csv (настоящие артисты), city-tiers.json (ярусы городов A/B/C),
fictional-roots.json (корни вымышленных артистов; генератор-эталон — gen.py), tours.md (частоты гастролей),
decisions-0212.md (решения ведущего). concerts292-data.js руками не править.

Что попадает в игру:
- artists = [[id, имя на экране, страна (код), происхождение, мировой 1/0, жанр, начало, последний год, масштаб,
  гастроли далеко 1/0 (поёт по-английски или электроника, джаз, классика)]];
  имя на экране — латиницей, если оно так пишется (Zivert, BTS), иначе русская транскрипция из artists.csv
  (아이유 (IU) → «Ай-Ю»); происхождение — страна из столбца «страна», если артист не местный (Тайвань, Гонконг,
  Колумбия…), иначе пусто;
- black = настоящие имена (все написания, нижний регистр) — вымышленным именам их брать нельзя;
- tiers, roots (корни вымышленных), genres, tastes (музыкальные вкусы для tastes27522), таблицы гастролей и билетов.
Решения ведущего (decisions-0212.md) применяются здесь, а не правкой artists.csv.
"""
import csv, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'plans', 'concerts')
OUT = os.path.join(ROOT, 'concerts292-data.js')
__import__('sys').path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'tools', 'lib')); import countries as _C357  # 357: реестр стран
C25 = list(_C357.KNOWN)  # 357: страны реестра (были вшиты 25); 372: и те, что заводятся (как names271, org271 с 358) — артисты страны собираются заранее

# Жанры (18): [на афише, в предложении].
GENRES = {
    'pop': ['Поп', 'поп'], 'hiphop': ['Рэп и хип-хоп', 'рэп'], 'rock': ['Рок', 'рок'], 'metal': ['Метал', 'метал'],
    'indie': ['Инди и альтернатива', 'инди'], 'electronic': ['Электронная музыка', 'электроника'],
    'jazz': ['Джаз и соул', 'джаз'], 'rnb': ['R&B', 'R&B'], 'folk': ['Фолк и народная', 'фолк'],
    'estrada': ['Эстрада и шлягер', 'эстрада'], 'idol': ['Айдол-поп', 'айдол-поп'], 'latin': ['Латино', 'латино'],
    'brazil': ['Бразильская музыка', 'бразильская музыка'], 'afro': ['Афробит и амапьяно', 'афробит'],
    'arab': ['Арабская эстрада', 'арабская эстрада'], 'desi': ['Индийская эстрада', 'индийская эстрада'],
    'country': ['Кантри', 'кантри'], 'classical': ['Классика и опера', 'классика'],
}
# Музыкальные вкусы героя — дописываются к tastes27522 (fixes27522-data.js): id жанра, nom, acc, b — страна рождения.
# Прежние jazz, electronic и opera (= classical) уже есть там и не повторяются.
TASTES = [
    {'id': 'pop', 'nom': 'Поп', 'acc': 'поп'},
    {'id': 'hiphop', 'nom': 'Рэп', 'acc': 'рэп', 'b': {'fr': .1, 'us': .1, 'de': .1}},
    {'id': 'rock', 'nom': 'Рок', 'acc': 'рок', 'b': {'ru': .1, 'uk': .1, 'de': .1}},
    {'id': 'metal', 'nom': 'Метал', 'acc': 'метал', 'b': {'no': .2, 'de': .1}},
    {'id': 'indie', 'nom': 'Инди', 'acc': 'инди'},
    {'id': 'folk', 'nom': 'Народная музыка', 'acc': 'народную музыку', 'b': {'rs': .1, 'tr': .1, 'th': .1, 'id': .1}},
    {'id': 'idol', 'nom': 'Айдол-поп', 'acc': 'айдол-поп', 'b': {'kr': .3, 'jp': .3, 'cn': .1, 'th': .1}},
    {'id': 'latin', 'nom': 'Латино', 'acc': 'латино', 'b': {'mx': .3, 'es': .2, 'br': .1}},
    {'id': 'brazil', 'nom': 'Бразильская музыка', 'acc': 'бразильскую музыку', 'b': {'br': .4}},
    {'id': 'afro', 'nom': 'Афробит', 'acc': 'афробит', 'b': {'za': .3}},
    {'id': 'arab', 'nom': 'Арабская эстрада', 'acc': 'арабскую эстраду', 'b': {'eg': .4, 'ma': .3, 'tr': .1}},
    {'id': 'desi', 'nom': 'Индийская эстрада', 'acc': 'индийскую эстраду', 'b': {'in': .4}},
    {'id': 'country', 'nom': 'Кантри', 'acc': 'кантри', 'b': {'us': .2, 'ca': .1, 'au': .1}},
    {'id': 'rnb', 'nom': 'R&B', 'acc': 'R&B'},
    {'id': 'estrada', 'nom': 'Эстрада', 'acc': 'эстраду', 'b': {'ru': .1, 'rs': .2, 'pl': .1}},
]
# Вкус → жанр (у классики вкус называется «Опера»).
TASTE_GENRE = {'opera': 'classical', **{g: g for g in GENRES}}

# decisions-0212.md: тайваньские и гонконгские артисты играют на рынке cn, в карточке — своё происхождение.
ORIGIN = {'A0177': 'Тайвань', 'A0178': 'Тайвань', 'A0186': 'Тайвань', 'A0187': 'Тайвань',
          'A0179': 'Гонконг', 'A0180': 'Гонконг', 'A0181': 'Гонконг'}
# NewJeans (спор с агентством) и Måneskin (пауза с 2025) — осторожный последний год: после него не гастролируют.
LAST = {'A0418': 2026, 'A0422': 2026}
# Стадион — только тем, кто в 2026 правда собирает стадионы в своей стране; при сомнении — арена.
ARENA = {
    'A0316': 'Dewa 19 — стадионные концерты бывают, но не регулярно',
    'A0352': 'Taco Hemingway — сомнение',
    'A0140': 'Lewis Capaldi — после перерыва играет арены',
    'A0191': 'Peso Pluma — стадионы не регулярно',
    'A0082': 'Vaundy — сомнение',
    'A0174': 'ATEEZ — дома арены',
    'A0402': 'Calvin Harris — фестивали и арены',
    'A0432': 'Swedish House Mafia — арены',
    'A0429': 'J Balvin — вне Колумбии арены',
    'A0424': 'Kygo — вне Норвегии арены',
    'A0391': 'Anitta — сомнение',
}
# Вымышленные слова, совпадающие с настоящими группами (Perfume) — из корней убираются.
ROOT_DROP = {'ja': {'idol': ['ПАРФЮМ']}}

# Гастроли (tours.md): ожидаемое число выступлений артиста в городе за год, дома.
TOUR = {
    'home': {'club': {'A': 3.0, 'B': 2.0, 'C': 1.0}, 'hall': {'A': 2.5, 'B': 1.5, 'C': 0.5},
             'arena': {'A': 1.5, 'B': 0.8, 'C': 0.05}, 'stadium': {'A': 0.6, 'B': 0.15, 'C': 0}},
    # тур в этом году: стадион — раз в два года, арена — два года из трёх
    'gate': {'club': 1, 'hall': 1, 'arena': 0.667, 'stadium': 0.5},
    'season': [.6, .8, 1, 1.1, 1.2, 1.3, 1.2, 1, 1.2, 1.3, 1.2, .8],
    # мировой гастролёр заезжает в страну: вероятность в год, 1–2 даты только в A и B (B — с весом 0,35)
    'world': {'club': 0.4, 'hall': 0.5, 'arena': 0.6, 'stadium': 0.55}, 'worldB': 0.35,
    # местный артист другой страны: только арена и стадион, только A и B
    'near': 0.12, 'far': 0.03,
    'regions': [['es', 'mx'], ['us', 'uk', 'ca', 'au'], ['fr', 'ca', 'ma'], ['eg', 'ma'], ['de', 'nl', 'no'],
                ['ru', 'rs', 'pl'], ['ru', 'kz'], ['za', 'ke'], ['ar', 'es', 'mx'], ['ar', 'br'], ['ae', 'eg', 'ma'], ['ae', 'in'], ['ph', 'us'], ['ph', 'ae'], ['pe', 'ar'], ['pe', 'es', 'mx'], ['ng', 'uk'], ['ng', 'za', 'ke'], ['nz', 'au'], ['jp', 'kr', 'cn', 'th'], ['in', 'id'], ['sg', 'cn'], ['sg', 'id']],  # 598: мандопоп Сингапура — Китай; соседи — Индонезия
    # цель на город в месяц: A 5 (4–6), B 3 (2–4), C 2–3; настоящих показываем не больше 6
    'quota': {'A': [4, 5, 6], 'B': [2, 3, 4], 'C': [2, 3]}, 'maxReal': 6,
    'gap': 6,  # один артист в одном городе — не чаще раза в 6 месяцев
}
# Билет — доля годовых расходов страны (countries[cc].cost — та же база, что у всех встреч и занятий): клуб ~ ½
# дневного заработка, стадион ~ 2–3. Гастролёр из другой страны — дороже.
TICKET = {'club': 0.0012, 'hall': 0.0025, 'arena': 0.0042, 'stadium': 0.006, 'tour': 1.25}
VENUE = {'club': ['Клуб', 'клуб'], 'hall': ['Концертный зал', 'концертный зал'], 'arena': ['Арена', 'арена'],
         'stadium': ['Стадион', 'стадион']}

# Жанры, которые слушают без перевода: местный артист такого жанра может приехать и в далёкую страну.
INTL_GENRES = {'electronic', 'classical', 'jazz'}
NONLATIN = re.compile(r'[֐-ࣿऀ-෿฀-๿ᄀ-ᇿ　-鿿가-힯]')


def display(name, ru):
    """Имя на экране: латиница и кириллица — как пишется; хангыль, иероглифы, арабское, тайское, деванагари — по-русски."""
    return ru if NONLATIN.search(name) else name


def build():
    rows = list(csv.DictReader(open(os.path.join(SRC, 'artists.csv'), encoding='utf-8-sig')))
    tiers = json.load(open(os.path.join(SRC, 'city-tiers.json'), encoding='utf-8'))
    roots = json.load(open(os.path.join(SRC, 'fictional-roots.json'), encoding='utf-8'))
    errors, artists, black = [], [], set()
    for r in rows:
        cc, genre, scale = r['код'], r['жанр'], r['масштаб']
        if cc not in C25 and cc != 'xx': errors.append('страна ' + r['id'] + ' ' + cc)
        if genre not in GENRES: errors.append('жанр ' + r['id'] + ' ' + genre)
        if scale not in TOUR['home']: errors.append('масштаб ' + r['id'] + ' ' + scale)
        if r['id'] in ARENA and scale == 'stadium': scale = 'arena'
        last = min(int(r['последний-год']), LAST.get(r['id'], 9999))
        world = 1 if r['круг'] == 'мировой' else 0
        origin = ORIGIN.get(r['id']) or (r['страна'] if cc == 'xx' else '')
        disp = display(r['имя'], r['по-русски'])
        # гастроли в далёких странах (×0,03) — только тем, кого там могут знать: поют по-английски или жанр без слов
        langs = [x.strip() for x in r['языки'].split(',')]
        intl = 1 if 'en' in langs or genre in INTL_GENRES else 0
        artists.append([r['id'], disp, cc, origin, world, genre, int(r['начало']), last, scale, intl])
        for n in [r['имя'], r['по-русски'], disp, *re.findall(r'\(([^)]*)\)', r['имя'])]:
            n = n.strip().lower()
            if n: black.add(n)
    if len(artists) != len({a[0] for a in artists}): errors.append('повтор id')
    for cc in C25:
        if cc not in tiers: errors.append('нет ярусов ' + cc)
        if cc not in roots['country_lang']: errors.append('нет языка вымышленных ' + cc)
    for lang, drop in ROOT_DROP.items():  # ключ — языковая группа корней
        for k, words in drop.items():
            roots['groups'][lang][k] = [w for w in roots['groups'][lang][k] if w not in words]
    for g in list(roots['genre_base']) + [g for e in roots['genre_extra'].values() for g in e]:
        if g not in GENRES: errors.append('жанр корней ' + g)
    data = {
        'v': 1,
        'genres': GENRES, 'venues': VENUE, 'tastes': TASTES, 'tasteGenre': TASTE_GENRE,
        'tour': TOUR, 'ticket': TICKET, 'tiers': tiers,
        'roots': {k: roots[k] for k in ['groups', 'country_lang', 'genre_base', 'genre_extra', 'genre_patterns', 'scale_by_tier']},
        'artists': artists, 'black': sorted(black),
    }
    head = ('// Сборка 292 «Концерты и любимое»: каталог артистов, ярусы городов, корни вымышленных артистов, таблицы гастролей\n'
            '// и билетов. Собирается: python3 tools/concerts292_build.py из docs/plans/concerts — руками не править.\n'
            '// artists: [id, имя на экране, страна, происхождение, мировой, жанр, начало, последний год, масштаб, гастроли далеко].\n')
    body = head + 'const concert292Data=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    return body, errors, data


def main():
    body, errors, data = build()
    if errors:
        print('\n'.join(errors)); sys.exit(1)
    if '--check' in sys.argv:
        old = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        print('собрано из текущих данных' if old == body else 'concerts292-data.js устарел — пересоберите'); sys.exit(0 if old == body else 1)
    open(OUT, 'w', encoding='utf-8').write(body)
    print('concerts292-data.js: артистов', len(data['artists']), '· стадион', sum(a[8] == 'stadium' for a in data['artists']),
          '· мировых', sum(a[4] for a in data['artists']), '· имён в чёрном списке', len(data['black']))


if __name__ == '__main__':
    main()
