#!/usr/bin/env python3
# 19.12: разбор прогона run1912.js — повторы между жизнями, разнообразие по десятилетиям, записи и решения в год,
# тихие годы, карта частот (заголовок → файл игры, класс режиссёра 277), мёртвые и надоедливые источники.
#   python3 an1912.py ПАПКА_С_JSON КОРЕНЬ_ИГРЫ [ИМЯ]   → ИМЯ.txt и ИМЯ.json рядом с папкой (ИМЯ по умолчанию an1912)
import json, glob, os, re, sys, math, collections, statistics as st

D = sys.argv[1]; ROOT = sys.argv[2] if len(sys.argv) > 2 else '.'; NAME = sys.argv[3] if len(sys.argv) > 3 else 'an1912'
R = []
for f in sorted(glob.glob(os.path.join(D, '*.json'))):
    r = json.load(open(f)); r['_f'] = os.path.basename(f)
    cc, sa, seed, g = r['spec'].split(':')[:4]
    r['cc'], r['sa'], r['g'] = cc, int(sa), g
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
def yrs(r): return max(1, r['end']['age'] - r['start']['age'])

# ---------- нормализация ----------
NAMERX = r"[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+"
NAMELED = re.compile(r"^" + NAMERX + r"(?: " + NAMERX + r'){1,2}(?=( · |: ))')
def head(t):
    t = str(t)
    m = re.match(r'^(Умер|Умерла) ', t)
    if m: return 'Умер(ла) <имя>'
    if re.match(r'^.+ дома$', t): return '<имя> дома'
    if re.match(r'^У вас родил(ся|ась) ', t): return 'У вас родился брат/сестра'
    m = re.match(r'^(.+?)( · |: )(.*)$', t)
    if m and nameLed(m.group(1)):
        rest = m.group(3)
        if m.group(2) == ' · ': return '<имя> · ' + rest.split(' · ')[0]
        return '<имя>: ' + rest.split(' · ')[0]
    w = t.split(' · ')[0].split()
    for k in range(2, min(6, len(w))):
        if nameLed(' '.join(w[:k])) and re.match(r'^[а-яё]', w[k]) and w[k].lower() not in PART: return '<имя> ' + ' '.join(w[k:])
    return t.split(' · ')[0].strip()
PART = {'ван', 'дер', 'де', 'да', 'ди', 'ле', 'ла', 'фон', 'аль', 'бен', 'ибн', 'бин', 'эль', 'дос', 'дас', 'ду', 'дель', 'делла', 'ло', 'тер', 'и', 'ал', 'ад', 'ас', 'ан', 'эр', 'ат', 'уль', 'ан-', 'ибн'}
def nameLed(seg):
    w = seg.split()
    if len(w) < 2 or len(w) > 6: return False
    caps = 0
    for x in w:
        if re.match(r"^[A-ZА-ЯЁ]", x): caps += 1
        elif x.lower() in PART or re.match(r'^(аль|ад|ас|ан|эль|ибн)-', x): continue
        else: return False
    return caps >= 2
def normx(x):
    x = re.sub(r'\d[\d\s.,]*', '9', str(x)[:200])
    x = re.sub(NAMERX, "X", x)
    return x
def key(l): return head(l['t']) + '|' + normx(l['x'])

HIST = lambda l: l.get('c') != 'routine'  # рутина в «Историю» не идёт (в s.log её и нет — на всякий случай)
for r in R: r['H'] = [l for l in r['logs'] if HIST(l)]
LY = sum(yrs(r) for r in R)
P('# Прогон:', N, 'жизней, лет жизни', LY, 'ошибок pageerror', sum(r['perrN'] for r in R), 'stuck', sum(r['stuckN'] for r in R))
P('страны', dict(collections.Counter(r['cc'] for r in R)))
P('старт 0/18', dict(collections.Counter(r['sa'] for r in R)), 'стиль', dict(collections.Counter((r.get('player') or {}).get('style') for r in R)))
ends = [r['end']['age'] for r in R]
P('возраст конца: мед', med(ends), 'P10', q(ends, .1), 'P90', q(ends, .9), 'дожили до 80:', sum(e >= 80 for e in ends))

M = {}  # метрики для json

# ---------- 1. сколько записей и решений ----------
recs_y = [len(r['H']) / yrs(r) for r in R]
cls = collections.Counter(l.get('c') or '?' for r in R for l in r['H'])
P('\n## 1. Записи и решения')
P('записей «Истории» в год: мед', med(recs_y), 'среднее', round(sum(len(r['H']) for r in R) / LY, 1), 'P10', q(recs_y, .1), 'P90', q(recs_y, .9))
P('классы режиссёра (доля записей):', {k: round(v / sum(cls.values()), 3) for k, v in cls.most_common()})
qn = [sum(r['q'].values()) / yrs(r) for r in R]; itn = [sum(r['itemsK'].values()) / yrs(r) for r in R]
P('окон очереди в год: мед', med(qn), 'пунктов «Ожидают ответа» (новых) в год: мед', med(itn), 'вместе', med([a + b for a, b in zip(qn, itn)]))
M['recs_y'] = med(recs_y); M['recs_y_mean'] = round(sum(len(r['H']) for r in R) / LY, 2); M['cls'] = dict(cls); M['q_y'] = med(qn); M['items_y'] = med(itn)
rej = collections.Counter(); rejc = collections.Counter()
for r in R:
    for k, v in (r.get('rej') or {}).items():
        c_, h = k.split('|', 1); rej[(c_, head(h))] += v; rejc[c_] += v
P('режиссёр не пустил (на жизнь), по классам:', {k: round(v / N, 1) for k, v in rejc.most_common()})
P('чаще всего не пущено (на жизнь):', [(f'{c}:{h}', round(v / N, 1)) for (c, h), v in rej.most_common(25)])
M['rej'] = {f'{c}:{h}': round(v / N, 2) for (c, h), v in rej.most_common(60)}

# ---------- 2. повторы между жизнями ----------
P('\n## 2. Повторы между жизнями')
lifeKeys = collections.Counter(); lifeHeads = collections.Counter(); keyTot = collections.Counter(); keyEx = {}
for r in R:
    ks = set(); hs = set()
    for l in r['H']:
        k = key(l); ks.add(k); hs.add(head(l['t'])); keyTot[k] += 1; keyEx.setdefault(k, (l['t'], l['x'][:140]))
    for k in ks: lifeKeys[k] += 1
    for h in hs: lifeHeads[h] += 1
tot = sum(len(r['H']) for r in R)
rep2 = sum(1 for r in R for l in r['H'] if lifeKeys[key(l)] >= 2)
rep25 = sum(1 for r in R for l in r['H'] if lifeKeys[key(l)] >= max(2, N * .25))
h50 = sum(1 for r in R for l in r['H'] if lifeHeads[head(l['t'])] >= N * .5)
exL = collections.Counter()
for r in R:
    for k in set(l['t'] + '|' + l['x'][:200] for l in r['H']): exL[k] += 1
ex2 = sum(1 for r in R for l in r['H'] if exL[l['t'] + '|' + l['x'][:200]] >= 2)
P(f'дословно тот же заголовок и текст (с именами) в другой жизни: {ex2/tot:.1%}')
M['rep_exact'] = round(ex2 / tot, 3)
within = 0
for r in R:
    c = collections.Counter(key(l) for l in r['H']); within += sum(v - 1 for v in c.values() if v > 1)
P(f'записей всего {tot}; текст (без имён и чисел) встречается и в другой жизни: {rep2/tot:.1%}; в четверти жизней и больше: {rep25/tot:.1%}')
P(f'заголовок встречается в половине жизней и больше: {h50/tot:.1%}; повтор того же текста внутри одной жизни: {within/tot:.1%} ({within/N:.0f} на жизнь)')
M['rep_text_2'] = round(rep2 / tot, 3); M['rep_text_25'] = round(rep25 / tot, 3); M['rep_head_50'] = round(h50 / tot, 3); M['within'] = round(within / tot, 3); M['within_life'] = round(within / N, 1)
top = sorted(keyTot, key=lambda k: (-lifeKeys[k] * keyTot[k]))[:40]
P('топ одинаковых записей (жизней | всего | на жизнь где есть | заголовок — текст):')
M['top'] = []
for k in top:
    t, x = keyEx[k]
    P(f'  {lifeKeys[k]}/{N} | {keyTot[k]} | {keyTot[k]/lifeKeys[k]:.1f} | {t} — {x[:110]}')
    M['top'].append(dict(lives=lifeKeys[k], tot=keyTot[k], t=t, x=x))
# по заголовкам — одинаковые «сюжеты» (без текста)
P('топ заголовков (доля жизней | на жизнь | разных текстов):')
htexts = collections.defaultdict(set); htot = collections.Counter()
for r in R:
    for l in r['H']: htexts[head(l['t'])].add(normx(l['x'])[:160]); htot[head(l['t'])] += 1
for h in sorted(htot, key=lambda h: -htot[h])[:40]:
    P(f'  {h} | {lifeHeads[h]/N:.2f} | {htot[h]/N:.1f} | {len(htexts[h])}')

# ---------- 3. по десятилетиям ----------
P('\n## 3. По десятилетиям жизни')
B = [(0, 6), (6, 12), (12, 18), (18, 30), (30, 40), (40, 50), (50, 60), (60, 70), (70, 81)]
def bucket(a):
    for i, (a0, a1) in enumerate(B):
        if a0 <= a < a1: return i
    return None
P('возраст | лет | записей в год | разных заголовков на жизнь в отрезке | доля текстов, общих с другими жизнями | окон+пунктов в год | тихих лет (≤1 своей записи), доля')
# возрастные отрезки по годам: окна и пункты по возрасту
M['dec'] = []
for i, (a0, a1) in enumerate(B):
    yrsB = 0; recs = 0; dh = []; rp = 0; dec = 0; quiet = 0; ny = 0
    for r in R:
        A0 = r['start']['age']; A1 = r['end']['age']
        lo, hi = max(a0, A0), min(a1, A1)
        if hi <= lo: continue
        yrsB += hi - lo
        L = [l for l in r['H'] if l.get('age') is not None and lo <= l['age'] < hi]
        recs += len(L); dh.append(len(set(head(l['t']) for l in L)))
        rp += sum(1 for l in L if lifeKeys[key(l)] >= 2)
        ages = [a for v in r['qAge'].values() for a in v] + [a for v in (r.get('itemAge') or {}).values() for a in v]
        dec += sum(1 for a in ages if lo <= a < hi)
        own = collections.Counter(l['age'] for l in L if l.get('c') in ('must', 'answer', 'important', 'ordinary') and not l['t'].startswith('Итоги'))
        for a in range(lo, hi):
            ny += 1; quiet += own[a] <= 1
    if not yrsB: continue
    row = dict(ages=f'{a0}–{a1-1}', years=yrsB, recs_y=round(recs / yrsB, 1), heads=med(dh), rep=round(rp / max(1, recs), 2), dec_y=round(dec / yrsB, 1), quiet=round(quiet / max(1, ny), 2))
    M['dec'].append(row)
    P(f"  {row['ages']} | {yrsB} | {row['recs_y']} | {row['heads']} | {row['rep']:.0%} | {row['dec_y']} | {row['quiet']:.0%}")
P('доля фона и самые частые заголовки по отрезкам:')
BGT0 = {'Жизнь близких', 'Новости близких', 'Маленькое событие', 'Между делами'}
for i, (a0, a1) in enumerate(B):
    L = [l for r in R for l in r['H'] if l.get('age') is not None and a0 <= l['age'] < a1]
    if not L: continue
    bgs = sum(1 for l in L if l.get('c') in ('summary', 'sketch') or l.get('g') in BGT0) / len(L)
    c = collections.Counter(head(l['t']) for l in L if not l['t'].startswith('Итоги'))
    P(f'  {a0}–{a1-1}: фон {bgs:.0%} | ' + '; '.join(f'{h} {v/len(L):.0%}' for h, v in c.most_common(6)))
    M.setdefault('dec_top', []).append(dict(ages=f'{a0}–{a1-1}', bg=round(bgs, 2), top=[(h, round(v / len(L), 3)) for h, v in c.most_common(8)]))
qy = []
for r in R:
    own = collections.Counter(l['age'] for l in r['H'] if l.get('c') in ('must', 'answer', 'important', 'ordinary') and not l['t'].startswith('Итоги'))
    a0 = max(18, r['start']['age']); a1 = r['end']['age']
    if a1 > a0: qy.append(sum(1 for a in range(a0, a1) if own[a] <= 1) / (a1 - a0))
P('взрослые тихие годы (≤1 записи о себе: обязательное, ответ, важное, обычное), доля лет на жизнь: мед', med(qy), 'P10', q(qy, .1), 'P90', q(qy, .9))
M['quiet_adult'] = med(qy)
BGT = {'Жизнь близких', 'Новости близких', 'Маленькое событие', 'Между делами'}
def isbg(l): return l.get('c') in ('summary', 'sketch') or l.get('g') in BGT
bg = sum(1 for r in R for l in r['H'] if isbg(l))
P(f'фон (итоги года, зарисовки, жизнь и новости близких, «между делами»): {bg/tot:.1%} записей, {bg/LY:.1f} в год; своих записей в год {(tot-bg)/LY:.1f}')
M['bg_share'] = round(bg / tot, 3); M['bg_y'] = round(bg / LY, 1); M['own_y'] = round((tot - bg) / LY, 1)
nz = []; nm = []
for r in R:
    a0 = max(18, r['start']['age']); a1 = r['end']['age']
    if a1 <= a0: continue
    qa_ = collections.Counter(a for v in r['qAge'].values() for a in v)
    mj = collections.Counter(l['age'] for l in r['H'] if l.get('c') in ('must', 'important') and not re.match(r'^(Умер|Умерла|Итоги|Свадьба · |Имущество после утраты|Наследство)', l['t']) and not head(l['t']).startswith('<имя>'))
    nz.append(sum(1 for a in range(a0, a1) if qa_[a] == 0) / (a1 - a0)); nm.append(sum(1 for a in range(a0, a1) if mj[a] == 0) / (a1 - a0))
P('взрослые годы без единого окна очереди: мед', med(nz), '; без своей обязательной/важной записи (не смерти, не чужие свадьбы и наследства): мед', med(nm), 'P10', q(nm, .1), 'P90', q(nm, .9))
M['noq_y'] = med(nz); M['nomajor_y'] = med(nm)

# ---------- 4. карта частот ----------
P('\n## 4. Карта частот: заголовок → файл, класс, доля жизней, на жизнь, возраст (P10–мед–P90), разных текстов')
SRC = {}
for f in glob.glob(os.path.join(ROOT, '*.js')):
    b = os.path.basename(f)
    if b.startswith('offline') or b in ('fixes351-data.js',): continue
    SRC[b] = open(f, encoding='utf-8', errors='ignore').read()
def where(h):
    h0 = h.replace('<имя> · ', '').replace('<имя>: ', '').replace('Умер(ла) <имя>', 'Умер').replace('<имя> дома', ' дома').replace('У вас родился брат/сестра', 'У вас родил')
    h0 = h0.strip()
    if len(h0) < 3: return ''
    hits = []
    for b, txt in SRC.items():
        n = txt.count("'" + h0) + txt.count('"' + h0) + txt.count('`' + h0) + txt.count("·" + " " + h0) * 0
        if n == 0 and len(h0) > 8: n = txt.count(h0) and 1
        if n: hits.append((n, b))
    hits.sort(key=lambda x: (-(x[1] != 'director277-data.js'), -x[0]))
    return ', '.join(b for n, b in hits[:2])
heads = collections.defaultdict(lambda: dict(lives=0, tot=0, ages=[], cls=collections.Counter(), mx=0))
for r in R:
    c = collections.Counter()
    for l in r['H']:
        h = head(l['t']); c[h] += 1; heads[h]['ages'].append(l.get('age') or 0); heads[h]['cls'][l.get('c') or '?'] += 1
    for h, v in c.items(): heads[h]['lives'] += 1; heads[h]['tot'] += v; heads[h]['mx'] = max(heads[h]['mx'], v)
rows = []
for h, d in heads.items():
    rows.append(dict(h=h, file=where(h), cls=d['cls'].most_common(1)[0][0], share=round(d['lives'] / N, 2), mean=round(d['tot'] / N, 2), max=d['mx'], a10=q(d['ages'], .1), a50=med(d['ages']), a90=q(d['ages'], .9), texts=len(htexts[h])))
rows.sort(key=lambda x: -x['mean'])
P('видов заголовков', len(rows))
for x in rows[:150]:
    P(f"  {x['h']} | {x['file']} | {x['cls']} | {x['share']:.2f} | {x['mean']} | {x['max']} | {x['a10']}–{x['a50']}–{x['a90']} | {x['texts']}")
M['map'] = rows
# окна и пункты
P('\n## Окна очереди (q.type): доля жизней | на жизнь | максимум | возраст мед')
qa = collections.Counter(); qt = collections.Counter(); qm = collections.Counter(); qag = collections.defaultdict(list)
for r in R:
    for k, v in r['q'].items(): qa[k] += 1; qt[k] += v; qm[k] = max(qm[k], v); qag[k] += r['qAge'].get(k, [])
M['q'] = []
for k, v in sorted(qt.items(), key=lambda x: -x[1]):
    P(f'  {k} | {qa[k]/N:.2f} | {v/N:.1f} | {qm[k]} | {med(qag[k])}'); M['q'].append(dict(k=k, share=round(qa[k] / N, 2), mean=round(v / N, 2), max=qm[k], age=med(qag[k])))
P('\n## Пункты «Ожидают ответа» (вид): доля жизней | на жизнь | максимум | возраст мед')
ia = collections.Counter(); it = collections.Counter(); im = collections.Counter(); iag = collections.defaultdict(list)
for r in R:
    for k, v in r['itemsK'].items(): ia[k] += 1; it[k] += v; im[k] = max(im[k], v); iag[k] += (r.get('itemAge') or {}).get(k, [])
M['items'] = []
for k, v in sorted(it.items(), key=lambda x: -x[1]):
    P(f'  {k} | {ia[k]/N:.2f} | {v/N:.1f} | {im[k]} | {med(iag[k])}'); M['items'].append(dict(k=k, share=round(ia[k] / N, 2), mean=round(v / N, 2), max=im[k], age=med(iag[k])))

# ---------- 5. мёртвые ----------
P('\n## 5. Мёртвые: виды из таблиц режиссёра, которых не было ни разу')
src = open(os.path.join(ROOT, 'director277-data.js'), encoding='utf-8').read()
rheads = set()
for m in re.finditer(r"re:/\^\(([^)]*)\)", src):
    for h in m.group(1).split('|'):
        h = h.strip().replace('\\', '').rstrip('$').strip()
        if h.endswith('·'): h = h[:-1].strip()
        if 3 <= len(h) <= 50 and not re.search(r'[\[\]\.\*\+\?\{\}\(]', h): rheads.add(h)
seenH = collections.Counter()
for r in R:
    ss = set()
    for l in r['H']:
        t = l['t']
        for h in rheads:
            if t == h or t.startswith(h + ' ') or t.startswith(h + ':'): ss.add(h)
    for h in ss: seenH[h] += 1
never = sorted(h for h in rheads if seenH[h] == 0)
rare = sorted((h, seenH[h]) for h in rheads if 0 < seenH[h] <= max(1, N // 20))
P(f'видов в правилах {len(rheads)}, ни разу {len(never)}, в 1–{max(1, N//20)} жизнях {len(rare)}')
P('НИ РАЗУ:', ' | '.join(never)); P('РЕДКО:', ' | '.join(f'{h}({n})' for h, n in rare))
M['rules'] = len(rheads); M['never'] = never; M['rare'] = rare
pc = re.search(r'pendingClass277\s*=\s*\{(.*?)\n\};', src, re.S)
qtypes = set(re.findall(r"(?:^|[{,\s])'?([A-Za-z_][A-Za-z0-9_]*)'?\s*:", pc.group(1))) if pc else set()
nq = sorted(k for k in qtypes if qa[k] == 0)
P(f'окна очереди в pendingClass277: {len(qtypes)}, ни разу {len(nq)}:', ' '.join(nq))
M['q_never'] = nq; M['q_kinds'] = len(qtypes)
nc = re.search(r'noticeClass277\s*=\s*\{(.*?)\n\};', src, re.S)
ikinds = set(re.findall(r"(?:^|[{,\s])'?([A-Za-z_][A-Za-z0-9_]*)'?\s*:", nc.group(1))) if nc else set()
ni = sorted(k for k in ikinds if ia[k] == 0)
P(f'пункты в noticeClass277: {len(ikinds)}, ни разу {len(ni)}:', ' '.join(ni))
M['i_never'] = ni; M['i_kinds'] = len(ikinds)

# ---------- 6. сборки 350–373: свои записи ----------
P('\n## 6. Записи по файлам сборок (номер файла ≥ 325): доля жизней, на жизнь')
byFile = collections.defaultdict(lambda: [0, set()])
for x in rows:
    f = (x['file'] or '').split(',')[0]
    m = re.search(r'(\d{3,6})', f)
    if not m: continue
    n = m.group(1)
    byFile[f][0] += x['mean'] * N
fileLives = collections.defaultdict(set)
hfile = {x['h']: (x['file'] or '').split(',')[0] for x in rows}
for i, r in enumerate(R):
    for l in r['H']: fileLives[hfile.get(head(l['t']), '')].add(i)
fl = []
for f, (tt, _) in byFile.items():
    fl.append((f, round(len(fileLives[f]) / N, 2), round(tt / N, 1)))
fl.sort(key=lambda x: -x[2])
for f, sh, mn in fl: P(f'  {f} | {sh} | {mn}')
M['files'] = fl

# ---------- 7. исходы (как 12.12) ----------
P('\n## 7. Исходы')
def cnt(r, rx): return sum(1 for l in r['H'] if re.search(rx, l['t']))
cn = []; emi = 0
for r in R:
    ccs = set(p[1] for p in r['places']); cn.append(len(ccs))
    if any(p[1] != r['cc'] and p[0] >= 18 for p in r['places']): emi += 1
cities = [len(set((p[1], p[2]) for p in r['places'])) for r in R]
P('прожили в стране рождения всю жизнь:', sum(1 for x in cn if x == 1), '/', N, '; жили за границей взрослыми:', emi, '; городов мед', med(cities), 'один город:', sum(1 for x in cities if x == 1))
M['one_country'] = sum(1 for x in cn if x == 1); M['emi'] = emi; M['one_city'] = sum(1 for x in cities if x == 1)
dead = [r for r in R if r['end']['dead'] and not r.get('forced')]
causes = collections.Counter((r['fin'].get('cause') or '?') for r in dead)
P('умерли сами', len(dead), 'мед возраст', med([r['end']['age'] for r in dead]), 'причин разных', len(causes), causes.most_common(12))
M['dead'] = len(dead); M['death_med'] = med([r['end']['age'] for r in dead]); M['causes'] = len(causes)
TURN = r'^(Должность сокращена|Развод|Расставание|Диагноз|Пожар|Наводнение|Землетрясение|Тот год, когда|Мошенники|Иск|Банкротство|Несчастный случай|Выгорание$|Карьера под вопросом|Скорая помощь|Своя практика|Счастливый билет)'
t60 = [sum(1 for l in r['H'] if re.search(TURN, l['t']) and (l.get('age') or 0) < 60) for r in R if r['end']['age'] >= 60]
P('без единого поворота до 60 (из доживших до 60):', sum(1 for x in t60 if x == 0), '/', len(t60), 'поворотов мед', med(t60))
M['noturn60'] = [sum(1 for x in t60 if x == 0), len(t60)]
h60 = [y['h'] for r in R for y in r['nw'] if y['age'] == 60]
P('здоровье в 60: n', len(h60), 'P10', q(h60, .1), 'мед', med(h60), 'P90', q(h60, .9)); M['h60'] = [q(h60, .1), med(h60), q(h60, .9)]
def nwM(y): return (y['cash'] + y['props'] - y['debt'] + y['biz']) / max(1, y['mexp'])
for A in (40, 60, 75):
    a = [nwM(y) for r in R for y in r['nw'] if y['age'] == A]
    P(f'капитал в {A} (мес. расходов): n {len(a)} P10 {q(a,.1)} мед {med(a)} P90 {q(a,.9)}'); M[f'nw{A}'] = [q(a, .1), med(a), q(a, .9)]
sv = [(y['inc'] - y['out']) / y['inc'] for r in R for y in r['nw'] if y['age'] == 40 and y.get('inc')]
P('норма сбережений в 40 по строкам: мед', med(sv)); M['save40'] = med(sv)
pk = []
for r in R:
    v = [nwM(y) for y in r['nw']]
    if v and max(v) > 6 and r['end']['age'] >= 70: pk.append(v[-1] / max(v))
P('доля пика капитала к концу (дожили до 70): мед', med(pk), 'ниже 0,7:', sum(x < .7 for x in pk), '/', len(pk)); M['peak'] = [med(pk), sum(x < .7 for x in pk), len(pk)]
mar = [cnt(r, r'^(Теперь в браке|Ваша свадьба|Гражданский союз|Второй брак)') for r in R]
kids = [max([y['kids'] for y in r['nw']] or [0]) for r in R]
P('браки по записям', dict(collections.Counter(mar)), 'дети (макс. живых)', dict(collections.Counter(kids)))
tt = collections.Counter(); ff = collections.Counter(); nf = 0
for r in R:
    f = r['fin'].get('fin309')
    if isinstance(f, dict):
        nf += 1
        for k in f['titles']: tt[k] += 1
        for k in f['facts']: ff[k] += 1
P('финалов', nf, 'титулы:', tt.most_common(20)); P('факты финала:', ff.most_common(30))
M['fin_titles'] = tt.most_common(); M['fin_facts'] = ff.most_common()
# детство
K = [r for r in R if r['sa'] == 0]
ab = sum(1 for r in K if any(p[0] < 18 and p[1] != r['cc'] for p in r['places']))
pd = sum(1 for r in K if any(re.match(r'^(Умер|Умерла) ', l['t']) and (l.get('age') or 0) < 18 and re.match(r'^(Мама|Папа|Мать|Отец),', l['x']) for l in r['H']) or r['q'].get('ls300', 0) > 0)
care = sum(1 for r in K if r['q'].get('gp300', 0) or r['q'].get('fs300', 0) or any(re.search(r'опекун|Опекун|приёмн|Приёмн|детск(ий|ом) дом|Бабушка стала|Дедушка стал', l['t'] + ' ' + l['x'][:150]) for l in r['H'] if (l.get('age') or 0) < 18))
P(f'детство: с рождения {len(K)}, за границей до 18 {ab}, смерть родителя {pd}, опека {care}')
M['child'] = dict(n=len(K), abroad=ab, pdeath=pd, care=care)
M['N'] = N; M['LY'] = LY
json.dump(M, open(os.path.join(os.path.dirname(os.path.abspath(D)), NAME + '.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(os.path.dirname(os.path.abspath(D)), NAME + '.txt'), 'w').write('\n'.join(out))
print('\n'.join(out))
