#!/usr/bin/env python3
# Сборка 290 «Профессии, шаг 1: данные»: собирает prof290-data.js (руками не править) и таблицы в docs/prof290.
#   python3 tools/prof290_build.py            — собрать
#   python3 tools/prof290_build.py --check    — проверить, что prof290-data.js и таблицы совпадают с источником
#   python3 tools/prof290_build.py --audit    — сопоставление без «специальностей для счёта» (290, по проверке)
# Источник: docs/prof290/specialties.json (119 специальностей (371: +3; 488: +5 — «Безопасность» разложена по направлениям игры) + 6 «Транспорта»), professions.json
# (профессии плана, путь входа), country-paths.json (путь и сроки по странам с уверенностью В/С/Н), match.json (как
# названия программ заведений 279.1 сводятся к специальностям), docs/plans/prof279/country.md (страновые профессии,
# пометки A — основные 70, B — запас 31). Нынешние профессии игры сборщик читает из catalog16.js, careers45.js,
# events54.js, pets38.js, prof346-data.js, prof368-data.js, prof371-data.js и prof440-data.js (346, 368, 371, 440: пачки шага 4) — профессии плана, которых там нет, помечаются «появится позже».
# Заведения и строки их программ — unis2791-data.js. Итог по заведению: направление → специальности (до 8: база
# направления, совпавшие по названиям программ; там, где название попало в направление, — подготовка к рабочим
# профессиям и минимум профильного вида). Это данные для шага 2: игра 290 программ по ним не строит (prof290.js
# показывает «Специальность» и «Кого обычно выпускает» у прежних программ); правила допуска не меняются.
import json, os, re, sys, collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOCS = os.path.join(ROOT, 'docs', 'prof290')
OUT = os.path.join(ROOT, 'prof290-data.js')
MAPPING = os.path.join(DOCS, 'mapping.md')
COUNTRY_MD = os.path.join(ROOT, 'docs', 'plans', 'prof279', 'country.md')
__import__('sys').path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'tools', 'lib')); import countries as _C357  # 357: реестр стран
CC = list(_C357.KNOWN)  # 357: страны реестра; 358: и те, что заводятся (kz, ready:false) — их данные собираются заранее (Д1)
COUNTRY_NAMES = {'Нидерланды': 'nl', 'Сербия': 'rs', 'Россия': 'ru', 'США': 'us', 'Бразилия': 'br', 'Япония': 'jp', 'Франция': 'fr',
                 'Испания': 'es', 'Германия': 'de', 'Великобритания': 'uk', 'Канада': 'ca', 'Южная Корея': 'kr', 'Китай': 'cn',
                 'Мексика': 'mx', 'Италия': 'it', 'Австралия': 'au', 'Турция': 'tr', 'ЮАР': 'za', 'Таиланд': 'th', 'Норвегия': 'no',
                 'Индия': 'in', 'Индонезия': 'id', 'Египет': 'eg', 'Марокко': 'ma', 'Польша': 'pl',
                 'Казахстан': 'kz', 'Кения': 'ke', 'Аргентина': 'ar', 'ОАЭ': 'ae', 'Филиппины': 'ph', 'Перу': 'pe', 'Нигерия': 'ng', 'Ямайка': 'jm', 'Монголия': 'mn', 'Новая Зеландия': 'nz', 'Сингапур': 'sg', 'Танзания': 'tz', 'Непал': 'np'}  # 360; 366; 374; 384; 397; 570; 569; 572; 573; 571; 580
ENTRY = {'с улицы': 'street', 'курс': 'course', 'колледж': 'college', 'вуз': 'uni', 'вуз + допуск': 'uni_license',
         'вуз + лицензия': 'uni_license', 'курс + лицензия': 'course_license', 'колледж + допуск': 'college_license'}
ENTRY_CODES = {'street', 'course', 'college', 'uni', 'uni_license', 'college_license', 'course_license', 'experience', 'after_hire'}
LEVEL_LETTERS = {'C': 'vocational', 'B': 'bachelor', 'M': 'master', 'P': 'phd'}
KIND_LEVELS = {
    'research': ['bachelor', 'master', 'phd', 'certificate'], 'technical': ['bachelor', 'master', 'phd', 'certificate'],
    'medical': ['bachelor', 'master', 'phd', 'certificate'], 'university': ['bachelor', 'master', 'certificate'],
    'pedagogical': ['bachelor', 'master', 'certificate'], 'law': ['bachelor', 'master', 'certificate'],
    'business': ['bachelor', 'master', 'certificate'], 'arts': ['bachelor', 'master', 'certificate'],
    'music': ['bachelor', 'master', 'certificate'], 'film': ['bachelor', 'master', 'certificate'],
    'theatre': ['bachelor', 'master', 'certificate'], 'open': ['bachelor', 'master', 'certificate'],
    'applied': ['bachelor', 'certificate'], 'dual': ['vocational', 'bachelor', 'certificate'],
    'college': ['vocational', 'certificate'], 'vocational': ['vocational', 'certificate'], 'centre': ['vocational', 'certificate']}
KIND_PHD = {'university': 4, 'pedagogical': 4, 'law': 4}


def load(name):
    with open(os.path.join(DOCS, name), encoding='utf-8') as f:
        return json.load(f)


def yo(t):
    return str(t).replace('ё', 'е').replace('Ё', 'Е')


def game_professions():
    """Нынешние профессии игры: id → (название, направление, обязательный диплом)."""
    rd = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
    out = collections.OrderedDict()
    row = re.compile(r"\['([A-Za-z0-9_]+)','([^']+)','([a-z]+)',(null|'[a-z]+')")
    m = re.search(r'const jobSpecs16=(\[[\s\S]*?\n\]);', rd('catalog16.js'))
    for g in row.finditer(m.group(1)):
        out[g.group(1)] = (g.group(2), g.group(3), None if g.group(4) == 'null' else g.group(4).strip("'"))
    m = re.search(r'const careerRoles45=(\[[\s\S]*?\n\]);', rd('careers45.js'))
    for g in row.finditer(m.group(1)):
        out.setdefault(g.group(1), (g.group(2), g.group(3), None if g.group(4) == 'null' else g.group(4).strip("'")))
    for g in re.finditer(r"\{id:'(dogwalker38|groomer38)',title:'([^']+)'", rd('pets38.js')):
        out.setdefault(g.group(1), (g.group(2), 'service', None))
    g = re.search(r"professions16\.push\(\{id:'(nanny54)',title:'([^']+)',field:'([a-z]+)'", rd('events54.js'))
    out.setdefault(g.group(1), (g.group(2), g.group(3), None))
    # 346: пачки шага 4 — таблица prof346Profs (prof346.js добавляет её в конец professions16)
    for f, var in (('prof346-data.js', 'prof346Profs'), ('prof368-data.js', 'prof368Profs'), ('prof371-data.js', 'prof371Profs'), ('prof440-data.js', 'prof440Profs'), ('prof441-data.js', 'prof441Profs'), ('prof488-data.js', 'prof488Profs'), ('prof489-data.js', 'prof489Profs'), ('sport474-data.js', 'sport474Profs'), ('prof490-data.js', 'prof490Profs'), ('prof491-data.js', 'prof491Profs'), ('prof492-data.js', 'prof492Profs')):  # 368, 371: вторая и третья пачки; 440: сервис; 441: рабочие; 488: силовые; 489: транспорт; 490: право и бизнес; 491: инженерия и наука; 492: искусство, ИТ, медиа
        m = re.search(r'const ' + var + r'=(\[[\s\S]*?\n\]);', rd(f))
        for g in row.finditer(m.group(1)):
            out.setdefault(g.group(1), (g.group(2), g.group(3), None if g.group(4) == 'null' else g.group(4).strip("'")))
    return out


def unis_data():
    src = open(os.path.join(ROOT, 'unis2791-data.js'), encoding='utf-8').read()
    m = re.search(r'const unis2791Data=(\{.*\});?\s*$', src, re.S)
    return json.loads(m.group(1).rstrip().rstrip(';'))


def uni_levels(kind, prestige, voc):
    lv = list(KIND_LEVELS.get(kind, KIND_LEVELS['university']))
    if kind in KIND_PHD and prestige >= KIND_PHD[kind]:
        lv = ['bachelor', 'master', 'phd', 'certificate']
    if voc and 'vocational' not in lv:
        lv = ['vocational'] + lv
    return lv


def parse_country_md():
    """Страновые профессии: строки таблиц «| A | **…** | …» под заголовками «### Страна»."""
    out = []
    cc = None
    for line in open(COUNTRY_MD, encoding='utf-8'):
        h = re.match(r'^### (.+?)\s*$', line)
        if h:
            cc = COUNTRY_NAMES.get(h.group(1))
            continue
        if not cc or not re.match(r'^\| [AB] \|', line):
            continue
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        tier, title, field, entry, where, salary, hours, note = cells[:8]
        title = title.strip('*').strip()
        head = entry.split(':', 1)[0].strip()
        prog = re.search(r'«([^»]+)»(?:\s*\(([^)]+)\))?', entry)
        sal = re.match(r'(\d)\s*\(×([\d.]+)\)', salary)
        hrs = re.match(r'(\d+)', hours)
        out.append({'cc': cc, 'tier': tier, 'title': title, 'fieldName': field, 'entry': ENTRY.get(head, head),
                    'program': prog.group(1) if prog else None, 'programLevel': prog.group(2) if prog and prog.group(2) else None,
                    'cities': [c.strip() for c in where.split(',') if c.strip()], 'salaryTier': int(sal.group(1)) if sal else None,
                    'salary': float(sal.group(2)) if sal else None, 'hours': int(hrs.group(1)) if hrs else None,
                    'hoursNote': hours, 'note': note})
    return out


def compile_rules(match):
    rules = [(re.compile(r, re.I), specs) for r, specs in match['rules']]
    return rules, re.compile(match['skip'], re.I), {k.lower(): v for k, v in match['exact'].items()}


def segments(name):
    parts = re.split(r',\s*|\s+и\s+|\s*/\s*|\s*&\s*', name.lower())
    return [p.strip() for p in parts if p.strip()]


def classify(name, rules, skip, exact):
    """Название программы → [(часть, специальности-кандидаты или 'skip' или None)]."""
    key = name.lower().strip()
    if key in exact:
        return [(key, exact[key])]
    out = []
    for seg in segments(key):
        if skip.search(seg):
            out.append((seg, 'skip'))
            continue
        hit = None
        for rx, specs in rules:
            if rx.search(seg):
                hit = specs
                break
        out.append((seg, hit))
    return out


def audit(rows, specs, base, occ, game, rules, skip, exact):
    """290, по проверке: в наборе заведения нет специальностей «для счёта». Сверх базы направления — только совпавшие
    по названиям программ, подготовка к рабочим профессиям (она есть в каждом колледже направления) и минимум
    профильного вида — и только там, где хотя бы одно название попало в направление. Печатает нарушения и примеры."""
    bad = []
    occ_voc = {sid for pid, sid in occ.items() if sid and game[pid][2] == 'vocational'}
    by = {uid: (kind, levels, got, res) for uid, kind, levels, got, res in rows}
    for uid, (kind, levels, got, res) in by.items():
        for f, lst in res.items():
            # 295: специальности byUni (match.json) — по плану страны, не из названий: их аудит не считает
            extra = [sid for sid in lst if sid != base.get(f) and sid not in BY_UNI_SEEN.get(uid, {}).get(f, {})]
            if extra and not got.get(f):
                bad.append('%s %s: %s без названия в направлении' % (uid, f, ' '.join(extra)))
            for sid in extra:
                if sid in got.get(f, ()) or ('vocational' in levels and sid in occ_voc):
                    continue
                if sid not in (MINIMUM_SEEN.get(kind, {}).get(f, [])):
                    bad.append('%s %s: %s ни из названия, ни из подготовки, ни из минимума вида' % (uid, f, sid))
    # Примеры из проверки 290.
    def specs_of(uid, f):
        return by[uid][3].get(f, []) if uid in by else None
    want = [('nl-n21', 'trade', []), ('rs-n14', 'trade', []), ('us-n43', 'service', []), ('ca-n33', 'trade', []),
            ('eg-n18', 'trade', []), ('eg-n26', 'trade', []), ('br-n16', 'law', ['law']), ('br-n16', 'computing', ['cs'])]
    for uid, f, exp in want:
        got_l = specs_of(uid, f)
        if got_l is None:
            bad.append('нет заведения ' + uid)
        elif list(got_l) != exp:
            bad.append('%s %s: %s, ждали %s' % (uid, f, got_l, exp))
    for uid, (kind, levels, got, res) in by.items():
        if kind in ('research', 'university') and 'cooking' in res.get('service', []) and 'cooking' not in got.get('service', ()) and 'vocational' not in levels:
            bad.append('%s: «Поварское дело» у исследовательского без названия' % uid)
        if 'intlaw' in res.get('law', []) and 'intlaw' not in got.get('law', ()):
            bad.append('%s: «Международное право» без названия' % uid)
    for name, exp in [('программная и ИТ-инженерия', 'swe'), ('программная и компьютерная инженерия', 'swe'), ('реставрация мебели', 'construction')]:
        res = classify(name, rules, skip, exact)
        if not any(c not in (None, 'skip') and c[0] == exp for _, c in res):
            bad.append('«%s» → %s, ждали %s' % (name, res, exp))
    if any(pid == 'landscaper' for pid, _ in specs['agrimach'].get('grads', [])):
        bad.append('«Сельскохозяйственная техника» выпускает садовника')
    if specs['accounting']['name'] != 'Бухгалтерский учёт и аудит':
        bad.append('название accounting: ' + specs['accounting']['name'])
    for b in bad[:40]:
        print('  ' + b)
    print('нелепостей сопоставления: %d' % len(bad))
    return 1 if bad else 0


MINIMUM_SEEN = {}
BY_UNI_SEEN = {}


def main():
    check = '--check' in sys.argv
    sp = load('specialties.json')
    pr = load('professions.json')
    cp = load('country-paths.json')
    match = load('match.json')
    game = game_professions()
    errors = []

    specs = collections.OrderedDict((s['id'], s) for s in sp['specialties'])
    in_game_fields = set(sp['inGame'])
    if len(sp['specialties']) != len(specs):
        errors.append('повтор id специальности')
    n_game_specs = sum(1 for s in specs.values() if s['field'] in in_game_fields)
    if n_game_specs != 119:  # 371: +3 (инклюзивное образование, педагогическая психология, социальная педагогика); 488: +5 (полиция, военное дело, таможня — в «Право» и «Сервис»; пожарное и спасательное дело, охрана)
        errors.append('специальностей по 12 направлениям не 119, а %d' % n_game_specs)
    base = {}
    for s in specs.values():
        if s['field'] not in sp['fields']:
            errors.append('нет направления ' + s['field'])
        if not re.fullmatch(r'[KCBMP]+', s['levels']):
            errors.append('уровни ' + s['id'])
        if s.get('base'):
            if s['field'] in base:
                errors.append('две базы у ' + s['field'])
            base[s['field']] = s['id']

    profs = collections.OrderedDict()
    for p in pr['professions']:
        if p['id'] in profs:
            errors.append('повтор профессии ' + p['id'])
        if p['entry'] not in ENTRY_CODES:
            errors.append('путь входа %s: %s' % (p['id'], p['entry']))
        if p['field'] not in sp['fields']:
            errors.append('направление профессии ' + p['id'])
        profs[p['id']] = p
    aliases = pr.get('aliases', {})
    for gid, (title, field, req) in game.items():
        if gid in aliases:
            continue
        if gid not in profs:
            errors.append('профессии игры нет в professions.json: ' + gid)
        elif yo(profs[gid]['title']) != yo(title):
            errors.append('название %s: «%s» в игре «%s»' % (gid, profs[gid]['title'], title))
        elif profs[gid]['field'] != field:
            errors.append('направление %s: %s в игре %s' % (gid, profs[gid]['field'], field))
    for s in specs.values():
        for pid, how in s.get('grads', []):
            if pid not in profs:
                errors.append('выпускник %s у %s не в professions.json' % (pid, s['id']))
        for pid in s.get('adj', []):
            if pid not in profs:
                errors.append('смежная %s у %s не в professions.json' % (pid, s['id']))
    occ = sp.get('occupations', {})
    for pid, sid in occ.items():
        if pid not in game or (sid and sid not in specs):
            errors.append('подготовка к профессии %s → %s' % (pid, sid))
    for f, m in sp.get('tracks', {}).items():
        for t, sid in m.items():
            if sid not in specs:
                errors.append('трек %s → %s' % (t, sid))

    # Пути по странам: на все 25 стран.
    paths = collections.OrderedDict()
    for pid, entry in cp['paths'].items():
        if pid not in profs:
            errors.append('путь по странам для неизвестной профессии ' + pid)
        row = {}
        for cc in CC:
            v = entry['countries'].get(cc) or entry.get('default')
            if v is None:
                v = {'conf': 'Н', 'steps': 'в плане страны нет — нужна таблица перед пачкой'}
            v = dict(v)
            if v.get('entry') and v['entry'] not in ENTRY_CODES:
                errors.append('путь %s/%s: %s' % (pid, cc, v['entry']))
            if v.get('conf') not in ('В', 'С', 'Н'):
                errors.append('уверенность %s/%s' % (pid, cc))
            row[cc] = v
        paths[pid] = row

    # Страновые профессии.
    country = parse_country_md()
    a_count = sum(1 for r in country if r['tier'] == 'A')
    a_want = 96  # 583: +2 np  # 581: +2 tz  # 580: +2 у Сингапура; 571: +2 у Новой Зеландии; 573: +2 у Монголии; 572: +2 у Ямайки; 570: +2 у Перу; 360: +2 у Казахстана (план 279 — 70); 366: +2 у Кении; 374: +2 у Аргентины; 384: +2 у ОАЭ; 397: +2 у Филиппин; 569: +2 у Нигерии
    if a_count != a_want:
        errors.append('страновых A не %d, а %d' % (a_want, a_count))
    field_by_name = {v: k for k, v in sp['fields'].items()}
    field_by_name['Литература и коммуникации'] = 'media'
    for r in country:
        r['field'] = field_by_name.get(r['fieldName'])
        if not r['field']:
            errors.append('направление страновой профессии ' + r['title'])
        if r['entry'] not in ENTRY_CODES:
            errors.append('вход страновой %s: %s' % (r['title'], r['entry']))

    # Сопоставление программ заведений.
    rules, skip, exact = compile_rules(match)
    for _, cands in match['rules']:
        for sid in cands:
            if sid not in specs:
                errors.append('правило ведёт к неизвестной специальности ' + sid)
    for cands in match['exact'].values():
        for sid in cands:
            if sid not in specs:
                errors.append('exact ведёт к неизвестной специальности ' + sid)
    minimum = match['minimum']
    MINIMUM_SEEN.update(minimum['byKind'])
    # 295: специальности заведения сверх названий программ — по плану страны, со ступенями (match.json byUni)
    by_uni = match.get('byUni', {}).get('unis', {})
    BY_UNI_SEEN.update(by_uni)
    uni_levels_out = collections.OrderedDict()
    data = unis_data()
    names = collections.Counter()
    name_result = {}
    unis_out = collections.OrderedDict()
    stats = collections.Counter()
    field_none = collections.Counter()
    per_field_counts = collections.defaultdict(list)
    audit_rows = []
    for cc, rows in data['countries'].items():
        for row in rows:
            n, city, uname, kind, pub, fields, prestige = row[:7]
            programs, voc = row[11], row[12] if len(row) > 12 else 0
            uid = '%s-n%d' % (cc, n)
            ufields = [f for f in str(fields).split(' ') if f in in_game_fields]
            levels = [l for l in uni_levels(kind, prestige, voc) if l != 'certificate']
            got = collections.OrderedDict((f, []) for f in ufields)
            for name in [x.strip() for x in str(programs or '').split(',') if x.strip()]:
                names[name] += 1
                res = classify(name, rules, skip, exact)
                name_result[name] = res
                for seg, cands in res:
                    if cands in (None, 'skip'):
                        stats['seg_' + ('skip' if cands == 'skip' else 'none')] += 1
                        continue
                    chosen = next((sid for sid in cands if specs[sid]['field'] in got), None)
                    if not chosen:
                        stats['seg_nofield'] += 1
                        field_none[(seg, cands[0])] += 1
                        continue
                    stats['seg_ok'] += 1
                    if chosen not in got[specs[chosen]['field']]:
                        got[specs[chosen]['field']].append(chosen)
            # Итог по направлению: база, совпавшие по названиям (на ступенях заведения), подготовка к рабочим профессиям и
            # минимум вида — последние два только там, где хотя бы одно название программы попало в это направление
            # (290, по проверке: без «добора до двух», минимум — только у профильных видов в своих направлениях).
            usable = lambda sid: any(LEVEL_LETTERS.get(ch) in levels for ch in specs[sid]['levels'])
            result = collections.OrderedDict()
            for f in ufields:
                lst = []
                if base.get(f):
                    lst.append(base[f])
                hits = [sid for sid in got[f] if usable(sid)]
                for sid in hits:
                    if sid not in lst:
                        lst.append(sid)
                if got[f]:
                    # подготовка к рабочим профессиям (ступень «профессиональное») есть в каждом колледже направления
                    if 'vocational' in levels:
                        for pid, sid in occ.items():
                            if sid and game[pid][2] == 'vocational' and game[pid][1] == f and sid not in lst:
                                lst.append(sid)
                    # минимум вида — если из названий что-то подошло по ступеням (не добирать бакалаврскую ремесленную,
                    # когда ремесленные из названий у заведения не преподаются)
                    if hits:
                        for sid in minimum['byKind'].get(kind, {}).get(f, []):
                            if sid not in lst and usable(sid):
                                lst.append(sid)
                                stats['minimum'] += 1
                # 295: byUni — после базы, до обрезки до 8 (иначе их могло бы срезать)
                at = 1 if base.get(f) else 0
                for sid, letters in by_uni.get(uid, {}).get(f, {}).items():
                    if sid not in specs or specs[sid]['field'] != f:
                        errors.append('byUni %s %s: специальность %s не этого направления' % (uid, f, sid))
                        continue
                    if not letters or not set(letters) <= set(specs[sid]['levels']) or not all(LEVEL_LETTERS.get(ch) in levels for ch in letters):
                        errors.append('byUni %s %s: ступени %s не у специальности или не у заведения' % (uid, f, letters))
                        continue
                    if sid in lst:
                        errors.append('byUni %s %s: %s и так есть у заведения' % (uid, f, sid))
                        continue
                    lst.insert(at, sid)
                    at += 1
                    uni_levels_out.setdefault(uid, collections.OrderedDict())[sid] = letters
                    stats['byuni'] += 1
                lst = lst[:8]
                result[f] = lst
                per_field_counts[f].append(len(lst))
            for f in by_uni.get(uid, {}):
                if f not in ufields:
                    errors.append('byUni %s: у заведения нет направления %s' % (uid, f))
            unis_out[uid] = result
            audit_rows.append((uid, kind, levels, {f: set(got[f]) for f in ufields}, result))

    total = sum(names.values())
    matched_rows = sum(c for nm, c in names.items() if any(x[1] not in (None, 'skip') for x in name_result[nm]))
    skip_rows = sum(c for nm, c in names.items() if all(x[1] == 'skip' for x in name_result[nm]))
    unmatched = sorted(((nm, c) for nm, c in names.items() if all(x[1] is None for x in name_result[nm])), key=lambda x: (-x[1], x[0]))
    partial = sorted(((nm, c) for nm, c in names.items() if any(x[1] is None for x in name_result[nm]) and not all(x[1] is None for x in name_result[nm])), key=lambda x: (-x[1], x[0]))

    # Что игра хранит из словаря: только то, что нужно для показа и шага 2.
    def prof_js(p):
        o = {'t': p['title'], 'f': p['field'], 'e': p['entry']}
        if p['id'] not in game:
            o['later'] = 1
        if p.get('note'):
            o['n'] = p['note']
        if p.get('exp'):
            o['x'] = p['exp']
        return o
    grads_of = collections.defaultdict(list)
    for s in specs.values():
        for pid, how in s.get('grads', []):
            grads_of[pid].append(s['id'])
    js = {
        'version': 1,
        'fields': sp['fields'],
        'inGame': sp['inGame'],
        'specs': {sid: {'n': s['name'], 'f': s['field'], 'l': s['levels'], **({'base': 1} if s.get('base') else {}),
                        'g': s.get('grads', []), **({'a': s['adj']} if s.get('adj') else {})} for sid, s in specs.items()},
        'tracks': sp.get('tracks', {}),
        'occupations': occ,
        'subjects': sp.get('subjects', 'subjectteaching'),
        'aliases': aliases,
        'profs': {pid: prof_js(p) for pid, p in profs.items()},
        'paths': paths,
        'country': [{k: v for k, v in r.items() if k not in ('fieldName',) and v not in (None, [], '')} for r in country],
        'unis': {uid: {f: ' '.join(l) for f, l in res.items() if l} for uid, res in unis_out.items()},
    }
    if uni_levels_out:
        js['uniLevels'] = uni_levels_out
    text = ("'use strict';\n// Сборка 290 «Профессии, шаг 1: данные». Сгенерировано tools/prof290_build.py из docs/prof290/*.json и\n"
            "// docs/plans/prof279/country.md — руками не править, пересобрать скриптом. Код — prof290.js.\n"
            "// specs — 119 специальностей 12 направлений и 6 «Транспорта» (n название, f направление, l ступени\n"
            "//  K курс C колледж B бакалавриат M магистратура P аспирантура, base — программа старого диплома, g — кого выпускает\n"
            "//  [профессия, как], a — смежные через курс); profs — профессии плана (t, f, e путь входа, later — появится позже,\n"
            "//  n пояснение, x опыт); paths — путь и сроки по 25 странам (conf В/С/Н); country — страновые профессии (tier A — 70\n"
            "//  основных, B — запас); unis — id заведения → направление → специальности через пробел (до 8 на направление);\n"
            "//  uniLevels — id заведения → специальность → ступени, только на которых она там есть (295, match.json byUni).\n"
            "const prof290Data=" + json.dumps(js, ensure_ascii=False, separators=(',', ':')) + ";\n")

    # Таблица сопоставления.
    md = ['# Сборка 290: программы заведений 279.1 → специальности',
          '', 'Сгенерировано `python3 tools/prof290_build.py` из `docs/prof290/match.json` и `unis2791-data.js` — руками не править.', '',
          '## Итог', '',
          '- Заведений: %d, строк программ: %d, разных названий: %d.' % (len(unis_out), total, len(names)),
          '- Строк, где нашлась хотя бы одна специальность: %d (%.1f%%); только части без своей профессии (философия, богословие, социология…): %d; ничего не нашлось: %d.' % (
              matched_rows, 100.0 * matched_rows / max(1, total), skip_rows, sum(c for _, c in unmatched)),
          '- Частей названий: совпало %d, без специальности %d, не совпало %d, специальность есть, а направления у заведения нет — %d.' % (
              stats['seg_ok'], stats['seg_skip'], stats['seg_none'], stats['seg_nofield']),
          '- Добрано обязательным минимумом вида: %d специальностей.' % stats['minimum'],
          '- Добавлено по плану страны (byUni, только на названных ступенях): %d специальностей у %d заведений.' % (stats['byuni'], len(uni_levels_out)),
          '- Специальностей на направление у заведения: ' + ', '.join('%s %d–%d (в среднем %.1f)' % (
              f, min(v), max(v), sum(v) / len(v)) for f, v in sorted(per_field_counts.items())) + '.', '',
          '## Не сопоставились', '', '| Название | Строк |', '|---|---|']
    md += ['| %s | %d |' % (nm, c) for nm, c in unmatched]
    md += ['', '## Сопоставились частично (часть названия без специальности)', '', '| Название | Строк | Части без специальности |', '|---|---|---|']
    md += ['| %s | %d | %s |' % (nm, c, ', '.join(x[0] for x in name_result[nm] if x[1] is None)) for nm, c in partial]
    md += ['', '## Специальность есть, направления у заведения нет', '', '| Часть названия | Специальность | Раз |', '|---|---|---|']
    md += ['| %s | %s | %d |' % (seg, specs[sid]['name'], c) for (seg, sid), c in field_none.most_common()]
    md += ['', '## Все названия', '', '| Название | Строк | Специальности |', '|---|---|---|']
    for nm, c in sorted(names.items(), key=lambda x: (-x[1], x[0])):
        parts = []
        for seg, cands in name_result[nm]:
            if cands is None:
                parts.append('— (' + seg + ')')
            elif cands == 'skip':
                parts.append('без профессии (' + seg + ')')
            else:
                parts.append(' / '.join(specs[sid]['name'] for sid in cands))
        md.append('| %s | %d | %s |' % (nm, c, '; '.join(parts)))
    mdtext = '\n'.join(md) + '\n'

    if errors:
        print('ОШИБКИ:')
        for e in errors:
            print('  ' + e)
        sys.exit(1)
    if '--audit' in sys.argv:
        sys.exit(audit(audit_rows, specs, base, occ, game, rules, skip, exact))
    if check:
        same = os.path.exists(OUT) and open(OUT, encoding='utf-8').read() == text and os.path.exists(MAPPING) and open(MAPPING, encoding='utf-8').read() == mdtext
        print('совпадает' if same else 'НЕ совпадает с источником — пересоберите')
        sys.exit(0 if same else 1)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(text)
    with open(MAPPING, 'w', encoding='utf-8') as f:
        f.write(mdtext)
    later = sum(1 for p in profs if p not in game)
    print('специальностей %d (в игре 119 + %d данными), профессий %d (в игре %d, появится позже %d), страновых %d (A %d), '
          'путей по странам %d, заведений %d' % (len(specs), len(specs) - 119, len(profs), len(profs) - later, later,
                                                 len(country), a_count, len(paths), len(unis_out)))
    print('строк программ %d: сопоставлено %d (%.1f%%), без профессии %d, нет %d; названий без сопоставления %d' % (
        total, matched_rows, 100.0 * matched_rows / total, skip_rows, sum(c for _, c in unmatched), len(unmatched)))
    print('prof290-data.js %d КБ' % (len(text.encode('utf-8')) // 1024))


if __name__ == '__main__':
    main()
