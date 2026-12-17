#!/usr/bin/env python3
# Разбор прогона run1212.js: метрики 01.12, карта частот, разнообразие исходов.
# SAMPLE=all|live|probe python3 an1212.py ПАПКА/out — пишет an_<SAMPLE>.txt и titles_<SAMPLE>.json рядом с out/.
import json, glob, os, re, sys, math, collections, statistics as st
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), 'out')
R = []
for f in sorted(glob.glob(os.path.join(D, '*.json'))):
    r = json.load(open(f)); r['_f'] = os.path.basename(f)
    cc, sa, seed, g = r['spec'].split(':')[:4]
    r['cc'], r['sa'], r['g'] = cc, int(sa), g
    r['pol'] = (r.get('player') or {}).get('style') or 'passive'
    SM = os.environ.get('SAMPLE', 'all')
    if SM == 'live' and not r['_f'].endswith('_live.json'): continue
    if SM == 'probe' and not r['_f'].endswith('_probe.json'): continue
    R.append(r)
N = len(R)
out = []
def P(*a): out.append(' '.join(str(x) for x in a))
def med(a):
    a = [x for x in a if x is not None]; return round(st.median(a), 1) if a else None
def q(a, p):
    a = sorted(x for x in a if x is not None)
    if not a: return None
    k = (len(a) - 1) * p; i = int(k); j = min(i + 1, len(a) - 1); return round(a[i] + (a[j] - a[i]) * (k - i), 1)

def nwM(y): return (y['cash'] + y['props'] - y['debt'] + y['biz']) / max(1, y['mexp'])
def snap(r, A):
    for y in r['nw']:
        if y['age'] == A: return y
    return None
def years(r): return max(1, r['end']['age'] - r['start']['age'])

# ---------- нормализация заголовков ----------
NAME_T = [
    (r'^(Умер|Умерла) .+', 'Умер(ла) <имя>'),
    (r'^.+ (дома)$', '<имя> дома'),
    (r'^У вас родил(ся|ась) .+', 'У вас родился брат/сестра'),
]
def head(t):
    h = t.split(' · ')[0].strip()
    for rx, rep in NAME_T:
        if re.match(rx, h): return rep
    w = h.split()
    if len(w) >= 2 and all(re.match(r'^[A-ZА-ЯЁ]', x) for x in w) and ' · ' in t: return '<имя> · <занятие>'
    return h

P('# Прогон div 12.12:', N, 'жизней')
P('страны', collections.Counter(r['cc'] for r in R))
P('стиль игрока', collections.Counter(r['pol'] for r in R))
P('старт 0/18', collections.Counter(r['sa'] for r in R), 'класс', collections.Counter(r['fin'].get('bg') for r in R))
LY = sum(years(r) for r in R)
P('лет жизни героев', LY, 'ошибок pageerror', sum(r['perrN'] for r in R), 'stuck', sum(r['stuckN'] for r in R))

# ---------- 1. метрики отчёта 01.12 ----------
P('\n## 1. Метрики 01.12')
for A in (25, 40, 60, 65, 80):
    a = [nwM(snap(r, A)) for r in R if snap(r, A)]
    P(f'nwM в {A}: n={len(a)} мед {med(a)} P10 {q(a,.1)} P25 {q(a,.25)} P75 {q(a,.75)} P90 {q(a,.9)} >120: {sum(v>120 for v in a)} <0: {sum(v<0 for v in a)}')
# норма сбережений 40 (строки «Финансов»)
sv = []
for r in R:
    y = snap(r, 40)
    if y and y.get('inc'): sv.append((y['inc'] - y['out']) / y['inc'])
P('норма сбережений в 40 (по строкам): n', len(sv), 'мед', med(sv), 'P25', q(sv, .25), 'P75', q(sv, .75))
# доля пика, дожившая до конца
pk = []
for r in R:
    v = [nwM(y) for y in r['nw']]
    if v and max(v) > 6: pk.append(v[-1] / max(v))
P('доля пика капитала к концу: n', len(pk), 'мед', med(pk), 'P10', q(pk, .1), 'P90', q(pk, .9), '<0.7:', sum(x < .7 for x in pk))
# восстановление после потери работы
recs = []; lost = 0; norec = 0
for r in R:
    J = r['jobs']
    for i in range(1, len(J)):
        a0, t0, p0, ti0, s0, e0 = J[i - 1]; a1, t1, p1, ti1, s1, e1 = J[i]
        if s0 > 0 and s1 == 0 and a1 < 60:
            lost += 1
            rec = None
            for k in range(i + 1, len(J)):
                if J[k][4] >= .9 * s0: rec = J[k][1] - t1; break
            if rec is None: norec += 1
            else: recs.append(rec)
P('работа кончилась до 60 (любая причина):', lost, 'вернули ≥90% зарплаты:', len(recs), 'мед мес.', med(recs), 'P90', q(recs, .9), 'не вернули', norec)
# здоровье в 60
h60 = [snap(r, 60)['h'] for r in R if snap(r, 60)]
P('здоровье в 60: n', len(h60), 'мед', med(h60), 'P10', q(h60, .1), 'P90', q(h60, .9))
# класс
for bg in ('low', 'mid', 'high'):
    a = [nwM(snap(r, 60)) for r in R if snap(r, 60) and r['fin'].get('bg') == bg]
    P('класс', bg, 'nwM60 n', len(a), 'мед', med(a))
# страна
P('страна: nwM40 / nwM60 / nwM65 медианы, разброс P10..P90 в 60')
for cc in sorted(set(r['cc'] for r in R)):
    xs = [r for r in R if r['cc'] == cc]
    a60 = [nwM(snap(r, 60)) for r in xs if snap(r, 60)]
    P(' ', cc, 'n', len(xs), [med([nwM(snap(r, A)) for r in xs if snap(r, A)]) for A in (40, 60, 65)], 'P10..P90 60:', q(a60, .1), q(a60, .9))
P('по стилю игрока: n, nwM40, nwM60, nwM65, зарплата/средняя в 45, была пара, дети, владели жильём')
for pol in sorted(set(r['pol'] for r in R)):
    xs = [r for r in R if r['pol'] == pol]
    sw = [snap(r, 45)['sal'] / max(1, 12 * snap(r, 45)['wage']) for r in xs if snap(r, 45) and snap(r, 45)['sal'] > 0]
    P(' ', pol, len(xs), [med([nwM(snap(r, A)) for r in xs if snap(r, A)]) for A in (40, 60, 65)], 'sal/W45', med(sw), 'пара', sum(1 for r in xs if any(y['part'] for y in r['nw'])), 'дети', sum(max([y['kids'] for y in r['nw']] or [0]) for r in xs), 'жильё', sum(1 for r in xs if any(y['props'] > 0 for y in r['nw'])))
# подпись в 60
def tier(v): return 'долг' if v < 0 else '<2г' if v < 24 else '2-10л' if v < 120 else '10-30л' if v < 360 else '>30л'
def occ(y):
    if y['sal'] > 0: return 'работа'
    if y['prac']: return 'практика'
    if y['biz']: return 'дело'
    if y['study']: return 'учёба'
    return 'нет'
def sig(r, A=60):
    y = snap(r, A)
    if not y: return None
    return (tier(nwM(y)), occ(y), ('пара' if y['part'] else 'один') + ('+дети' if y['kids'] else ''), 'здоров' if y['h'] >= 75 else 'средне' if y['h'] >= 60 else 'болен', 'эмигр' if y['cc'] != r['cc'] else 'дома')
S = [sig(r) for r in R]; S = [x for x in S if x]
def H(c): n = sum(c.values()); return -sum(v / n * math.log2(v / n) for v in c.values())
P('подпись в 60: n', len(S))
for i, name in enumerate(['деньги', 'занятие', 'семья', 'здоровье', 'страна'] if S else []):
    c = collections.Counter(s_[i] for s_ in S)
    P(' ', name, dict(c), 'мода', round(max(c.values()) / len(S), 2), 'энтропия', round(H(c), 2))
c = collections.Counter(S); S and P('  уникальных', len(c), 'из', len(S), 'частые', c.most_common(3))

# детство
P('\n## Детство (жизни с рождения)')
K = [r for r in R if r['sa'] == 0]
emig = 0; pdeath = 0; care = collections.Counter(); kids_emig = []
for r in K:
    born = r['cc']
    if any(p[0] < 18 and p[1] != born for p in r['places']): emig += 1
    L = [l for l in r['logs'] if (l.get('age') or 0) < 18]
    if any(re.match(r'^(Умер|Умерла) ', l['t']) and re.match(r'^(Мама|Папа|Мать|Отец),', l['x']) for l in L): pdeath += 1
    for l in L:
        if re.search(r'опекун|Опекун|приёмн|Приёмн|детский дом|Детский дом|у бабушки|Бабушка стала', l['t'] + ' ' + l['x'][:120]): care[head(l['t'])] += 1
P('с рождения', len(K), 'за границей до 18:', emig, 'смерть родителя до 18 (по тексту):', pdeath)
P('опека/приёмная (заголовки):', care.most_common(12))

dr = collections.Counter()
for r in R:
    for l in r['logs']:
        if re.match(r'^(Умер|Умерла) ', l['t']):
            m = re.match(r'^([^,]{2,40}),', l['x']); dr[m.group(1) if m else '?'] += 1
P('кто умирает в записях «Умер(ла)» (роль, всего):', dr.most_common(25))
# ---------- 2. карта частот ----------
P('\n## 2. Карта частот: записи «Истории» по заголовку')
lifeHas = collections.Counter(); tot = collections.Counter(); mx = collections.Counter(); texts = collections.defaultdict(set)
for r in R:
    c = collections.Counter(head(l['t']) for l in r['logs'])
    for k, v in c.items():
        lifeHas[k] += 1; tot[k] += v; mx[k] = max(mx[k], v)
    for l in r['logs']:
        texts[head(l['t'])].add(re.sub(r'[A-ZА-ЯЁ][a-zа-яё]+', 'X', re.sub(r'\d[\d\s.,]*', '9', l['x'][:160])))
rows = []
for k in tot:
    rows.append((k, lifeHas[k], tot[k] / N, tot[k] / LY * 10, mx[k], len(texts[k])))
rows.sort(key=lambda x: -x[2])
P('заголовков всего', len(rows), 'записей', sum(tot.values()), 'на 10 лет', round(sum(tot.values()) / LY * 10, 1))
P('заголовок | доля жизней | среднее за жизнь | на 10 лет | максимум в жизни | разных текстов')
for k, a, m, p10, M, nt in rows[:120]:
    P(f'{k} | {a/N:.2f} | {m:.1f} | {p10:.2f} | {M} | {nt}')
json.dump([dict(k=k, share=a / N, mean=m, p10=p10, max=M, texts=nt) for k, a, m, p10, M, nt in rows], open(os.path.join(os.path.dirname(D), 'titles_' + os.environ.get('SAMPLE', 'all') + '.json'), 'w'), ensure_ascii=False)

P('\n## Окна очереди (q.type): доля жизней, среднее, максимум')
qa = collections.Counter(); qt = collections.Counter(); qm = collections.Counter()
for r in R:
    for k, v in r['q'].items(): qa[k] += 1; qt[k] += v; qm[k] = max(qm[k], v)
for k, v in sorted(qt.items(), key=lambda x: -x[1]): P(f'{k} | {qa[k]/N:.2f} | {v/N:.1f} | {qm[k]}')
P('\n## Пункты «Ожидают ответа» (вид): доля жизней, среднее, максимум')
ia = collections.Counter(); it = collections.Counter(); im = collections.Counter()
for r in R:
    for k, v in r['itemsK'].items(): ia[k] += 1; it[k] += v; im[k] = max(im[k], v)
for k, v in sorted(it.items(), key=lambda x: -x[1]): P(f'{k} | {ia[k]/N:.2f} | {v/N:.1f} | {im[k]}')

SYS = {
 '333 новости': r'^(Повестка|Служба|Призыв|Китай:|Однополые|Пенсионный возраст|Рецессия|Девальвац|Цены за год)',
 '334 удары': r'^(Тот год, когда|Счастливый билет|Случайная встреча|Мошенники|Иск|Банкротство|Несчастный случай|Наследство)',
 '335 рождаемость': r'родил|У вас родил',
 '336 удалёнка': r'^(Работа из|Удалённ|Гибрид|Вас просят вернуться|Виза удалённой|183 дня|Соседи по коворкингу|Тихая неделя|Формат работы)',
 '337 перерыв': r'^(Программа возвращения|Пауза в резюме|Первое собеседование|Место ждёт|Новая работа в|После декрета)',
 '338 уход': r'(устал|заболел|Стало намного тяжелее|^Смены|Скинулись на помощницу|Передышка|Место с уходом|Ухаживает сам|Уход берёт на себя)',
 '339 родня': r'^(Праздничный стол|Совет · |Выходные у родни|Новый человек|Уже знают|Родня партнёра)',
 '340 события семьи': r'^(Как прошло прощание|Как прошёл юбилей|Не смогли прийти|Юбилей|Поздравили издалека|Подарок издалека|Поддержали|Прощание|Вы не пришли)',
 '341 развод II': r'^(Раздел жилья|Взыскание алиментов|Рассрочки не будет|Встречи с детьми|Пропущенные встречи|Алименты пересмотрены|Долг по алиментам|Налог на наследство|Аванс алиментов|Авторские по наследству)',
 '342 зеркальность II': r'^(Новая секция|Не хочет|Записали без спроса|Не хочет переходить|Просьба о переводе|Уговоры|Ещё поговорить|Помощь с целью|Гости подождут|Интернат|Остаётесь дома|Частная вместо интерната|Перевода не будет|Смена школы)',
 '343 практика': r'^(Своя практика|Первый клиент|Запись на месяц вперёд|Клиентов не осталось|Практика на новом месте|Практика закрыта|Рассказали знакомым|Без права работать|Тихий сезон)',
 '344 деньги': r'^(Заём|Не одолжит|Просрочка|Дали в долг|Подарили деньги|Не дали в долг|Задерживает возврат|Долг вернули|Долг не вернули|Долг прощён|Долг списан|Кредитная история|Просит в долг)',
 '345 поступление': r'^(Лист ожидания|Место из листа ожидания|Лист ожидания не дошёл|Место не дождалось ответа|Учёба не началась|Учёба — со следующего набора|Стипендия не продлена|Предложение о зачислении|Стипендия назначена|Учёба началась|Отказ в зачислении)',
 '347 круги': r'^(Знакомство через своих|Знакомство на конференции|Знакомство через наставника|Ушёл с работы|Ушла с работы|Переехал|Переехала|На пенсии|Бывшие коллеги|Теперь пара|Прежние коллеги|Компания партнёра|Общие друзья|Рекомендации не будет|Сотрудник из знакомых|Не пойдёт работать|Познакомили своих) · ',
 '348 волонтёрство': r'^(Волонтёрство|Волонтёрство закончено|Не взяли|Устали|Отпустило|Знакомство на волонтёрстве|Смена) · |^(Часы волонтёрства набраны|Сдали кровь|Регистр доноров|Донорство костного мозга)$',
}
P('\n## Системы 333–348 по записям: доля жизней, среднее за жизнь')
for k, rx in SYS.items():
    ls = [sum(1 for l in r['logs'] if re.search(rx, l['t'])) for r in R]
    ex = collections.Counter(head(l['t']) for r in R for l in r['logs'] if re.search(rx, l['t']))
    P(f'{k}: доля {sum(x>0 for x in ls)/N:.2f} среднее {sum(ls)/N:.1f} | {ex.most_common(8)}')

# ---------- 3. исходы ----------
P('\n## 3. Исходы')
dead = [r for r in R if r['end']['dead'] and not r.get('forced')]
P('умерли сами', len(dead), 'доведены до 85 и закрыты', sum(1 for r in R if r.get('forced')), 'возраст смерти мед', med([r['end']['age'] for r in dead]), 'P10', q([r['end']['age'] for r in dead], .1), 'P90', q([r['end']['age'] for r in dead], .9))
P('причины смерти:', collections.Counter((r['fin'].get('cause') or '?') if not r.get('forced') else 'до 85' for r in R).most_common(30))
for cc in sorted(set(r['cc'] for r in R)):
    xs = [r for r in R if r['cc'] == cc]
    P(' ', cc, 'возраст конца', sorted(r['end']['age'] for r in xs), 'причины', [(r['fin'].get('cause') or '?')[:30] if not r.get('forced') else '85' for r in xs])
# профессии
profs = collections.Counter(); nprof = []; nemp = []
for r in R:
    ps = [j[2] for j in r['jobs'] if j[4] > 0]
    pp = set(j[2] or j[3] for j in r['jobs'] if j[4] > 0)
    for p in pp: profs[p] += 1
    nprof.append(len(pp)); nemp.append(len([j for j in r['jobs'] if j[4] > 0]))
P('профессий (разных) всего', len(profs), 'на жизнь мед', med(nprof), 'мест работы на жизнь мед', med(nemp), 'ни дня работы', sum(1 for x in nemp if x == 0))
P('профессии (сколько жизней):', profs.most_common(40))
# главная профессия: дольше всего
def mainprof(r):
    J = r['jobs']; d = collections.Counter()
    for i, j in enumerate(J):
        if j[4] <= 0: continue
        t1 = J[i + 1][1] if i + 1 < len(J) else r['nw'][-1]['t'] if r['nw'] else j[1]
        d[j[2] or j[3]] += max(0, t1 - j[1])
    return d.most_common(1)[0][0] if d else '—'
mp = collections.Counter(mainprof(r) for r in R)
P('главная профессия (по месяцам):', mp.most_common(30))
# страны
cn = []; emi = 0
for r in R:
    ccs = set(p[1] for p in r['places']); cn.append(len(ccs))
    if any(p[1] != r['cc'] and p[0] >= 18 for p in r['places']): emi += 1
P('стран прожито: распределение', collections.Counter(cn), 'жили за границей взрослыми:', emi)
cities = [len(set((p[1], p[2]) for p in r['places'])) for r in R]
P('городов прожито мед', med(cities), 'распределение', collections.Counter(cities))
# браки, разводы, дети
def cnt(r, rx): return sum(1 for l in r['logs'] if re.search(rx, l['t']))
mar = [cnt(r, r'^(Теперь в браке|Ваша свадьба|Гражданский союз|Второй брак)') for r in R]
div = [cnt(r, r'^(Развод|Расставание)') for r in R]
kids = [max([y['kids'] for y in r['nw']] or [0]) for r in R]
part = [any(y['part'] for y in r['nw']) for r in R]
P('была пара хоть раз', sum(part), '/', N, 'браки (записи) распределение', collections.Counter(mar), 'расставания/разводы', collections.Counter(div))
P('дети (максимум живых) распределение', collections.Counter(kids))
for cc in sorted(set(r['cc'] for r in R)):
    xs = [i for i, r in enumerate(R) if r['cc'] == cc]
    P(' ', cc, 'пара', sum(part[i] for i in xs), 'браки', [mar[i] for i in xs], 'дети', [kids[i] for i in xs])
# дом
own = [any(y['props'] > 0 for y in r['nw']) for r in R]
P('владели жильём хоть раз:', sum(own), '/', N)
hm = collections.Counter()
for r in R:
    y = snap(r, 40)
    if y: hm[y['hm']] += 1
P('жильё в 40:', hm)
# болезни, бедствия, удары
for name, rx in [('Диагноз 281', r'^Диагноз'), ('сокращение', r'^(Должность сокращена|Сокращ)'), ('бедствие 331', r'^(Пожар|Наводнение|Землетрясение|Ураган|Лесной пожар|Буря|Шторм)'), ('своё дело', r'^(Своё дело|Открыли дело|Дело открыто)'), ('выгорание', r'^Выгорание$'), ('травма 315', r'^(Карьера под вопросом|Сцена позади|Старая травма)'), ('эмиграция', r'^(Переезд в|Переезд за границу|Новая страна)'), ('пенсия', r'^Пенсия назначена')]:
    v = [cnt(r, rx) for r in R]
    P(f'{name}: доля жизней {sum(x>0 for x in v)/N:.2f}, среднее {sum(v)/N:.2f}')
# повороты до 60 — по снимкам и записям героя
def turns60(r):
    T = collections.Counter()
    J = r['jobs']
    for i in range(1, len(J)):
        if J[i - 1][4] > 0 and J[i][4] == 0 and J[i][0] < 60: T['работа кончилась'] += 1
    prev = ''
    for y in r['nw']:
        if y['age'] >= 60: break
        if prev and not y['part']: T['пара распалась'] += 1
        prev = y['part']
        if y['biz']: T['своё дело'] = 1
    for l in r['logs']:
        a = l.get('age') or 0
        if a >= 60: continue
        if l['t'].startswith('Диагноз'): T['диагноз'] += 1
        if re.match(r'^(Пожар|Наводнение|Землетрясение|Ураган|Лесной пожар|Шторм|Буря)', l['t']): T['бедствие'] += 1
        if l['t'].startswith('Тот год, когда'): T['арка 334'] += 1
        if re.match(r'^(Умер|Умерла) ', l['t']) and re.match(r'^(Муж|Жена|Партнёр|Партнёрша|Сын|Дочь),', l['x']): T['смерть партнёра/ребёнка'] += 1
        if l['t'] == 'Выгорание': T['выгорание'] += 1
        if re.match(r'^(Карьера под вопросом|Сцена позади)', l['t']): T['травма'] += 1
    if any(p[1] != r['cc'] and 18 <= p[0] < 60 for p in r['places']): T['эмиграция'] = 1
    if r['sa'] == 0 and any(re.match(r'^(Умер|Умерла) ', l['t']) and (l.get('age') or 0) < 18 and re.match(r'^(Мама|Папа|Мать|Отец),', l['x']) for l in r['logs']): T['сиротство'] = 1
    return T
TT = [turns60(r) for r in R]
agg = collections.Counter()
for x in TT:
    for k in x: agg[k] += 1
P('повороты до 60 (доля жизней):', {k: round(v / N, 2) for k, v in agg.most_common()})
P('число видов поворотов до 60 на жизнь:', collections.Counter(len(x) for x in TT))
P('без единого поворота до 60:', sum(1 for x in TT if not x), '/', N)
# сценарий без поворотов
TURN = r'^(Должность сокращена|Развод|Расставание|Диагноз|Пожар|Наводнение|Землетрясение|Тот год, когда|Мошенники|Иск|Банкротство|Несчастный случай|Выгорание$|Карьера под вопросом|Скорая помощь|Своя практика|Счастливый билет)'
turns = [cnt(r, TURN) for r in R]
P('поворотов на жизнь (сокращение, развод, диагноз, бедствие, арка, иск, мошенники, несчастный, выгорание, травма, скорая, практика, удача): распределение', collections.Counter(turns))
def path_of(r):
    st_ = []
    if any(re.match(r'^(Школа окончена|Выпускные|Аттестат)', l['t']) for l in r['logs']) or r['sa'] == 18: st_.append('школа')
    if r['fin'].get('dipl'): st_.append('диплом')
    if any(j[4] > 0 for j in r['jobs']): st_.append('работа')
    if mar[R.index(r)]: st_.append('брак')
    if kids[R.index(r)]: st_.append('дети')
    if cnt(r, r'^Пенсия назначена'): st_.append('пенсия')
    return '→'.join(st_)
pc = collections.Counter(path_of(r) for r in R)
P('путь (без поворотов):', pc.most_common(10))
std = [r for r in R if path_of(r) == 'школа→диплом→работа→брак→дети→пенсия']
P('ровно «школа→диплом→работа→брак→дети→пенсия»:', len(std), 'из них без поворотов', sum(1 for r in std if cnt(r, TURN) == 0))
# деньги 65 по стране разброс
P('nwM в 65 по жизням:', sorted(round(nwM(snap(r, 65))) for r in R if snap(r, 65)))
# финал 309: титулы и факты
tt = collections.Counter(); ff = collections.Counter()
for r in R:
    f = r['fin'].get('fin309')
    if isinstance(f, dict):
        for k in f['titles']: tt[k] += 1
        for k in f['facts']: ff[k] += 1
P('титулы финала:', tt.most_common(30)); P('факты финала:', ff.most_common(40))
open(os.path.join(os.path.dirname(D), 'an_' + os.environ.get('SAMPLE', 'all') + '.txt'), 'w').write('\n'.join(out))
print('\n'.join(out))
