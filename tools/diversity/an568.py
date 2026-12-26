#!/usr/bin/env python3
# 568: разбор прогона 50 жизней (run1912.js с R568=1): конец жизни, ошибки и застывания по жизням,
# прогноз на месяц против факта (раз в 3 месяца), доли строк «Финансов» по возрасту (как balance559), деньги по жизням.
#   python3 an568.py ПАПКА [ИМЯ]
import json, glob, os, re, sys, collections, statistics as st
D = sys.argv[1]; NAME = sys.argv[2] if len(sys.argv) > 2 else 'an568'
R = []
for f in sorted(glob.glob(os.path.join(D, '*.json'))):
    r = json.load(open(f)); r['_f'] = os.path.basename(f)
    cc, sa, seed, g = r['spec'].split(':')[:4]
    r['cc'], r['sa'], r['g'] = cc, int(sa), g; r['mode'] = 'pas' if '_pas' in r['_f'] else 'live'
    R.append(r)
out = []
def P(*a): out.append(' '.join(str(x) for x in a))
P(f'# an568: {len(R)} жизней')
# 1. конец жизни
P('\n## 1. Конец жизни')
for r in R:
    e = r['end']; why = ''
    if r.get('forced'): why = 'дожил(а) до 80 (смерть назначена стендом)'
    elif e.get('dead'): why = 'умер(ла) сам(а)'
    else: why = 'НЕ ДОШЛА (таймаут или застывание)'
    r['_endwhy'] = why
cnt = collections.Counter(r['_endwhy'] for r in R)
P(dict(cnt))
for r in R:
    if 'НЕ' in r['_endwhy']: P('  не дошла:', r['spec'], r['mode'], 'возраст', r['end'].get('age'), 'сек', r.get('secs'), 'stuckT', r.get('stuckT'))
early = sorted((r['end'].get('age'), r['spec'], r['mode'], (r.get('finale') or '')[:0]) for r in R if r['end'].get('dead') and not r.get('forced'))
P('умерли сами (возраст, жизнь):', [(a, s, m) for a, s, m, _ in early])
# причина смерти — из последних записей
for r in R:
    if r['end'].get('dead') and not r.get('forced'):
        last = [l for l in r['logs'] if l['t'] == 'Последняя запись' or 'Причина' in l['x'][:60]]
        P('   ', r['spec'], r['end'].get('age'), (last[-1]['x'][:160] if last else ''))
P('секунд на жизнь: мед', st.median([r['secs'] for r in R]), 'макс', max(r['secs'] for r in R))
# 2. ошибки по жизням
P('\n## 2. Ошибки по жизням')
for r in R:
    ks = collections.Counter(i.get('kind') for i in r.get('issues', []))
    if r.get('perrN') or r.get('cerrN') or ks or r.get('stuckN') or r.get('stuckT'):
        P(' ', r['spec'], r['mode'], 'perr', r.get('perrN'), 'cerr', r.get('cerrN'), dict(ks), 'stuckN', r.get('stuckN'), 'stuckT', len(r.get('stuckT') or []))
        for i in r.get('issues', [])[:6]: P('     ', i.get('kind'), i.get('age'), str(i.get('detail'))[:300])
        for e in (r.get('perr') or [])[:3]: P('      perr', str(e.get('m') if isinstance(e, dict) else e)[:400].replace('\n', ' | '))
        for e in (r.get('cerr') or [])[:3]: P('      cerr', str(e)[:300])
        for e in (r.get('stuckT') or [])[:3]: P('      stuckT', e)
        for e in (r.get('stuck') or [])[:3]: P('      stuck', json.dumps({k: e.get(k) for k in ('age', 'y', 'm', 'ra', 'st', 'gone', 'items', 'acts')}, ensure_ascii=False)[:600])
    if r.get('balErr') or r.get('fcErr'): P('   инструмент:', r['spec'], r.get('balErr'), r.get('fcErr'))
# 3. прогноз против факта
P('\n## 3. Прогноз на месяц против факта (раз в 3 месяца, без месяца дня рождения)')
tot = 0; miss = 0; big = 0; why = collections.Counter(); ex = []
per = []
for r in R:
    n = m = 0
    for x in r.get('fc') or []:
        if x.get('yd'): continue
        d = x['A'] - x['F']; tol = max(5, .02 * (x.get('mexp') or 1))
        n += 1
        if abs(d) > tol:
            m += 1
            if abs(d) > (x.get('mexp') or 1): big += 1
            labs = []
            for o in (x.get('oth') or []):
                if isinstance(o, dict): labs.append(str(o.get('l') or o.get('label') or o.get('src') or o.get('k') or '?'))
                elif isinstance(o, list) and o: labs.append(str(o[0]))
            for l in set(labs) or {'(нет строки «другое»)'}: why[l] += 1
            if len(ex) < 400: ex.append((r['spec'], x['age'], x['y'], x['m'], d, x.get('mexp'), labs[:4], x.get('titles', [])[:3]))
    tot += n; miss += m; per.append((m / max(1, n), r['spec'], n))
P(f'выборок {tot}, расхождение больше 2% месяца расходов: {miss} ({miss/max(1,tot):.0%}), больше месяца расходов: {big}')
P('откуда расхождение (строка «другое» 351, раз):', why.most_common(30))
per.sort(reverse=True); P('жизни с наибольшей долей расхождений:', [(f'{a:.0%}', s, n) for a, s, n in per[:10]])
P('примеры крупных (|Δ| > месяца расходов):')
for e in [e for e in ex if abs(e[4]) > (e[5] or 1)][:40]: P('  ', e)
# 4. деньги по жизням
P('\n## 4. Деньги по жизням (капитал = счёт + жильё + вложения + касса дела − долги, в месяцах расходов)')
def capx(x): return (x['cash'] + x.get('props', 0) + x.get('inv', 0) + x.get('biz', 0) - x.get('debt', 0)) / max(1, x['mexp'])
for r in R:
    nw = [x for x in r.get('nw', []) if x.get('mexp')]
    if not nw: continue
    caps = [(x['age'], capx(x)) for x in nw]
    negY = sum(1 for x in nw if x['cash'] < 0 and x['age'] >= 18)
    lowY = sum(1 for x in nw if 25 <= x['age'] <= 70 and x['cash'] < x['mexp'])
    adultY = sum(1 for x in nw if 25 <= x['age'] <= 70)
    mx = max(c for a, c in caps); last = caps[-1]
    r['_cap'] = dict(max=mx, last=last, negY=negY, low=lowY / max(1, adultY))
    flag = []
    if negY >= 3: flag.append(f'минус на счёте {negY} лет')
    if adultY and lowY / adultY > .6: flag.append(f'впритык {lowY}/{adultY} взрослых лет')
    if mx > 3000: flag.append(f'капитал до {mx:.0f} мес. расходов')
    P(f"  {r['spec']:<20} {r['mode']:<4} капитал в 30/50/70: " + ' / '.join(f'{c:.0f}' if c is not None else '-' for c in [next((c for a, c in caps if a == A), None) for A in (30, 50, 70)]) + f' · конец {last[1]:.0f} ({last[0]}) · макс {mx:.0f}' + (' · ' + '; '.join(flag) if flag else ''))
mc = [r['_cap']['max'] for r in R if '_cap' in r]
P('макс. капитал: мед', round(st.median(mc)), 'P90', round(sorted(mc)[len(mc)*9//10]))
# 5. доли строк «Финансов» по возрасту
P('\n## 5. Доли строк «Финансов» по десятилетиям (все жизни вместе, в долях дохода и расхода)')
for dec in range(10, 90, 10):
    I = collections.Counter(); O = collections.Counter(); ti = to = 0; nl = 0
    for r in R:
        b = r.get('bal') or {}
        got = False
        for a, y in b.items():
            if dec <= int(a) < dec + 10:
                got = True
                # нормируем на месяц расходов страны, чтобы страны с разными деньгами весили одинаково
                mexp = next((x['mexp'] for x in r.get('nw', []) if x.get('age') == int(a) and x.get('mexp')), None) or next((x['mexp'] for x in r.get('nw', []) if x.get('mexp')), 1)
                for k, v in y['inc'].items(): I[k] += v / mexp; ti += v / mexp
                for k, v in y['out'].items(): O[k] += v / mexp; to += v / mexp
        nl += got
    if not ti and not to: continue
    P(f'{dec}–{dec+9} (жизней {nl}): доход/расход {ti/max(1e-9,to):.2f}')
    P('   приходит:', ' · '.join(f'{k} {v/ti:.0%}' for k, v in I.most_common(8)))
    P('   уходит:  ', ' · '.join(f'{k} {v/to:.0%}' for k, v in O.most_common(8)))
# одна строка больше 85% дохода годами
P('\nжизни, где одна строка — больше 85% дохода 10+ лет подряд:')
for r in R:
    run = best = 0; lab = ''
    for a in sorted((r.get('bal') or {}), key=int):
        y = r['bal'][a]; t = sum(y['inc'].values())
        if t > 0:
            k, v = max(y['inc'].items(), key=lambda kv: kv[1])
            if v / t > .85 and int(a) >= 18: run += 1; best = max(best, run); lab = k if run == best else lab
            else: run = 0
    if best >= 10: P('  ', r['spec'], r['mode'], best, 'лет —', lab)
open(NAME + '.txt', 'w').write('\n'.join(out)); print('\n'.join(out))
