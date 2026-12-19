#!/usr/bin/env python3
# 20.12: сравнение двух прогонов run1912.js одной линейкой (было / стало) и то, чего нет в an1912.py:
# записи и свои записи в год по десятилетиям, переезды взрослыми, капитал, дети, семья, классы режиссёра на жизнь.
#   python3 an2012.py ПАПКА_БЫЛО ПАПКА_СТАЛО [КОРЕНЬ_ИГРЫ] [ИМЯ]
#   Перед этим: an1912.py по каждой папке (её json берётся рядом с папкой: ИМЯ_БЫЛО.json, ИМЯ_СТАЛО.json — переменные A1912, B1912).
#   EXCL=ar — исключить страны из «стало» (сравнение тех же 54 жизней).
import json, glob, os, re, sys, collections, statistics as st

DA, DB = sys.argv[1], sys.argv[2]
ROOT = sys.argv[3] if len(sys.argv) > 3 else '.'
NAME = sys.argv[4] if len(sys.argv) > 4 else 'an2012'
EXCL = set(x for x in os.environ.get('EXCL', '').split(',') if x)


def load(d, excl=()):
    R = []
    for f in sorted(glob.glob(os.path.join(d, '*.json'))):
        r = json.load(open(f))
        cc, sa = r['spec'].split(':')[:2]
        if cc in excl: continue
        r['cc'], r['sa'] = cc, int(sa)
        r['H'] = [l for l in r['logs'] if l.get('c') != 'routine']
        R.append(r)
    return R


def med(a):
    a = [x for x in a if x is not None]
    return round(st.median(a), 1) if a else None


def q(a, p):
    a = sorted(x for x in a if x is not None)
    if not a: return None
    k = (len(a) - 1) * p; i = int(k); j = min(i + 1, len(a) - 1)
    return round(a[i] + (a[j] - a[i]) * (k - i), 1)


def yrs(r): return max(1, r['end']['age'] - r['start']['age'])


BGT = {'Жизнь близких', 'Новости близких', 'Маленькое событие', 'Между делами'}
def isbg(l): return l.get('c') in ('summary', 'sketch') or l.get('g') in BGT


def nwM(y): return (y['cash'] + y['props'] - y['debt'] + y['biz'] + (y.get('inv') or 0)) / max(1, y['mexp'])


B = [(0, 6), (6, 12), (12, 18), (18, 30), (30, 40), (40, 50), (50, 60), (60, 70), (70, 81)]


def extra(R):
    M = {}
    N = len(R); LY = sum(yrs(r) for r in R)
    M['N'] = N; M['LY'] = LY
    # по десятилетиям: записи и свои в год
    dec = []
    for a0, a1 in B:
        y = 0; rec = 0; own = 0
        for r in R:
            lo, hi = max(a0, r['start']['age']), min(a1, r['end']['age'])
            if hi <= lo: continue
            y += hi - lo
            L = [l for l in r['H'] if l.get('age') is not None and lo <= l['age'] < hi]
            rec += len(L); own += sum(1 for l in L if not isbg(l))
        if y: dec.append(dict(ages=f'{a0}–{a1-1}', years=y, recs=round(rec / y, 1), own=round(own / y, 1)))
    M['dec'] = dec
    # свои в год без записей, которые пишет сам стенд (бот вкладывает раз в год — «Вложения · Вид» по две записи)
    STAND = re.compile(r'^(Вложения|Автопополнение)( · |$)')
    own = sum(1 for r in R for l in r['H'] if not isbg(l)); ownS = sum(1 for r in R for l in r['H'] if not isbg(l) and STAND.match(l['t']))
    M['own_y'] = round(own / LY, 2); M['own_y_nostand'] = round((own - ownS) / LY, 2); M['recs_y_nostand'] = round(sum(1 for r in R for l in r['H'] if not STAND.match(l['t'])) / LY, 2)
    # «надоедливые»: заголовок в половине жизней и больше, чаще раза в 3 года на жизнь, где есть
    hc = collections.Counter(); hl = collections.Counter(); ht = collections.defaultdict(set)
    for r in R:
        seen = set()
        for l in r['H']:
            h = re.sub(r' · .*$', '', l['t']); hc[h] += 1; seen.add(h); ht[h].add(re.sub(r'[A-ZА-ЯЁ][^ ,.]*', 'X', l['x'][:120]))
        for h in seen: hl[h] += 1
    M['annoy'] = sorted([(h, round(hc[h] / N, 1), hl[h], len(ht[h])) for h in hc if hl[h] >= N / 2 and hc[h] / hl[h] >= 4], key=lambda x: -x[1])[:30]
    # зарисовки на жизнь (всего, класс sketch)
    M['sketch_life'] = round(sum(1 for r in R for l in r['H'] if l.get('c') == 'sketch') / N, 1)
    M['cls_life'] = {k: round(v / N, 1) for k, v in collections.Counter(l.get('c') or '?' for r in R for l in r['H']).most_common()}
    # переезды взрослыми, один город
    mv = []; one = 0; onec = 0
    for r in R:
        pl = [p for p in r['places'] if p[0] >= 18]
        mv.append(sum(1 for a, b in zip(pl, pl[1:]) if (a[1], a[2]) != (b[1], b[2])))
        if len(set((p[1], p[2]) for p in r['places'])) <= 1: one += 1
        if len(set(p[1] for p in r['places'])) <= 1: onec += 1
    M['moves'] = round(sum(mv) / N, 2); M['one_city'] = one; M['one_country'] = onec
    # капитал (с вложениями 378, если есть)
    for A in (40, 60, 75):
        a = [nwM(y) for r in R for y in r['nw'] if y['age'] == A]
        M[f'nw{A}'] = [len(a), q(a, .1), med(a), q(a, .9)]
    inv = [(y.get('inv') or 0) / max(1, y['mexp']) for r in R for y in r['nw'] if y['age'] == 60]
    M['inv60'] = [sum(1 for x in inv if x > 0), len(inv), med([x for x in inv if x > 0])]
    pk = []; grow = [0, 0]
    for r in R:
        v = [nwM(y) for y in r['nw']]
        if v and max(v) > 6 and r['end']['age'] >= 70: pk.append(v[-1] / max(v))
        a60 = [nwM(y) for y in r['nw'] if y['age'] == 60]; a75 = [nwM(y) for y in r['nw'] if y['age'] == 75]
        if a60 and a75: grow[1] += 1; grow[0] += a75[0] > a60[0]
    M['peak'] = [med(pk), sum(x < .7 for x in pk), len(pk)]; M['grow60_75'] = grow
    # семья
    kids = [max([y['kids'] for y in r['nw']] or [0]) for r in R]
    M['kids_life'] = round(sum(kids) / N, 2); M['kids_lives'] = sum(1 for k in kids if k > 0); M['kids_dist'] = dict(sorted(collections.Counter(kids).items()))
    def cnt(r, rx): return sum(1 for l in r['H'] if re.search(rx, l['t']))
    M['married_lives'] = sum(1 for r in R if cnt(r, r'^(Теперь в браке|Ваша свадьба|Гражданский союз|Второй брак)'))
    M['partner_lives'] = sum(1 for r in R if any(y.get('part') for y in r['nw'] if y['age'] >= 18))
    M['cohab_lives'] = sum(1 for r in R if any(y.get('part') in ('c', 'm') for y in r['nw'] if y['age'] >= 18))
    M['grand_lives'] = sum(1 for r in R if cnt(r, r'^(Родился внук|Родилась внучка|Родились внуки|Приёмн(ый|ая) вну)'))
    M['divorce_lives'] = sum(1 for r in R if cnt(r, r'^(Развод|Расставание)'))
    M['fam_lives'] = sum(1 for r in R if (r.get('player') or {}).get('fam'))
    return M


A = load(DA); Bv = load(DB, EXCL)
MA, MB = extra(A), extra(Bv)
JA = json.load(open(os.environ['A1912'])) if os.environ.get('A1912') else {}
JB = json.load(open(os.environ['B1912'])) if os.environ.get('B1912') else {}
out = []
def P(*a): out.append(' '.join(str(x) for x in a))
P(f'# было: {DA} ({MA["N"]} жизней, {MA["LY"]} лет); стало: {DB} ({MB["N"]} жизней, {MB["LY"]} лет){" без " + ",".join(sorted(EXCL)) if EXCL else ""}')
rows = [
    ('Записей «Истории» в год (медиана)', JA.get('recs_y'), JB.get('recs_y')),
    ('Доля фона', JA.get('bg_share'), JB.get('bg_share')),
    ('Фон в год', JA.get('bg_y'), JB.get('bg_y')),
    ('Своих записей в год', JA.get('own_y'), JB.get('own_y')),
    ('Своих в год без записей стенда («Вложения», «Автопополнение»)', MA['own_y_nostand'], MB['own_y_nostand']),
    ('Записей в год (среднее) без записей стенда', MA['recs_y_nostand'], MB['recs_y_nostand']),
    ('Фраза есть и в другой жизни', JA.get('rep_text_2'), JB.get('rep_text_2')),
    ('… в четверти жизней и больше', JA.get('rep_text_25'), JB.get('rep_text_25')),
    ('Дословно в другой жизни', JA.get('rep_exact'), JB.get('rep_exact')),
    ('Повтор того же текста внутри жизни (доля; на жизнь)', (JA.get('within'), JA.get('within_life')), (JB.get('within'), JB.get('within_life'))),
    ('Заголовок в половине жизней и больше', JA.get('rep_head_50'), JB.get('rep_head_50')),
    ('Зарисовок на жизнь (класс sketch)', MA['sketch_life'], MB['sketch_life']),
    ('Видов записей из правил режиссёра ни разу', (len(JA.get('never', [])), JA.get('rules')), (len(JB.get('never', [])), JB.get('rules'))),
    ('Видов окон очереди ни разу', (len(JA.get('q_never', [])), JA.get('q_kinds')), (len(JB.get('q_never', [])), JB.get('q_kinds'))),
    ('Окон очереди в год / новых пунктов «Ожидают ответа» в год', (JA.get('q_y'), JA.get('items_y')), (JB.get('q_y'), JB.get('items_y'))),
    ('Взрослых лет без окна очереди', JA.get('noq_y'), JB.get('noq_y')),
    ('Взрослых лет без своей обязательной/важной записи', JA.get('nomajor_y'), JB.get('nomajor_y')),
    ('Разных заголовков на жизнь в 40–49', next((d['heads'] for d in JA.get('dec', []) if d['ages'] == '40–49'), None), next((d['heads'] for d in JB.get('dec', []) if d['ages'] == '40–49'), None)),
    ('Переездов между городами взрослыми на жизнь', MA['moves'], MB['moves']),
    ('Всю жизнь в одном городе', MA['one_city'], MB['one_city']),
    ('Всю жизнь в стране рождения', MA['one_country'], MB['one_country']),
    ('Капитал в 60, мес. расходов (n, P10, мед, P90)', MA['nw60'], MB['nw60']),
    ('Капитал в 75 (n, P10, мед, P90)', MA['nw75'], MB['nw75']),
    ('Капитал растёт с 60 до 75', MA['grow60_75'], MB['grow60_75']),
    ('Доля пика к концу (мед; ниже 0,7 из)', MA['peak'], MB['peak']),
    ('Вложения 378 в 60 (есть / n / мед мес.)', MA['inv60'], MB['inv60']),
    ('Жизней «семейных» у бота (FAM)', MA['fam_lives'], MB['fam_lives']),
    ('Жизней с парой / жили вместе / брак', (MA['partner_lives'], MA['cohab_lives'], MA['married_lives']), (MB['partner_lives'], MB['cohab_lives'], MB['married_lives'])),
    ('Детей на жизнь (макс. живых) / жизней с детьми', (MA['kids_life'], MA['kids_lives']), (MB['kids_life'], MB['kids_lives'])),
    ('Распределение детей', MA['kids_dist'], MB['kids_dist']),
    ('Жизней с внуками (по записям) / с разводом или расставанием', (MA['grand_lives'], MA['divorce_lives']), (MB['grand_lives'], MB['divorce_lives'])),
]
P('\n| Метрика | было | стало |\n|---|---|---|')
for a, b, c in rows: P(f'| {a} | {b} | {c} |')
P('\n## По десятилетиям: записей в год / своих в год (было → стало)')
P('| Возраст | лет было | лет стало | записей | своих |\n|---|---|---|---|---|')
da = {d['ages']: d for d in MA['dec']}; db = {d['ages']: d for d in MB['dec']}
for k in [f'{a}–{b-1}' for a, b in B]:
    x, y = da.get(k), db.get(k)
    if not x or not y: continue
    P(f"| {k} | {x['years']} | {y['years']} | {x['recs']} → {y['recs']} | {x['own']} → {y['own']} |")
P('\nклассы режиссёра на жизнь, было:', MA['cls_life']); P('стало:', MB['cls_life'])
P('\n## Надоедливые (заголовок в половине жизней и больше, 4 и больше на жизнь, где есть): на жизнь | жизней | разных текстов')
P('было:'); [P(f'  {h} | {m} | {l} | {t}') for h, m, l, t in MA['annoy']]
P('стало:'); [P(f'  {h} | {m} | {l} | {t}') for h, m, l, t in MB['annoy']]
json.dump(dict(A=MA, B=MB), open(os.path.join(os.path.dirname(os.path.abspath(DB)), NAME + '.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(os.path.dirname(os.path.abspath(DB)), NAME + '.txt'), 'w').write('\n'.join(out))
print('\n'.join(out))
