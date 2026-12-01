import sys, math, collections, json
sys.argv = [sys.argv[0]] + ['runA.jsonl', 'runB.jsonl', 'run2A.jsonl', 'run2B.jsonl']
import os
sys.argv = [sys.argv[0]] + [f for f in sys.argv[1:] if os.path.exists(f)]
exec(open('tables.py', encoding='utf8').read().split("if __name__ == '__main__':")[0])

main = [x for x in rows if not x['base'] and x['id'] != 'f0']
def worker(x, A): return (g(x, A, 'job') or 0) or (src(x[A]) not in ('нет дохода', 'Пособие') if x[A] else False)

print('всего', len(rows), 'основных', len(main))
print('\n== политика × возраст: nwM медиана [P25..P75], доля nwM>120, здоровье, партнёр, дети')
for pol in ['career', 'creative', 'family', 'passive', 'random']:
    xs = [x for x in main if x['pol'] == pol]
    if not xs: continue
    for A in (40, 60, 'end'):
        a = [g(x, A, 'nwM') for x in xs if (x[A] if A != 'end' else True)]
        print(pol, A, 'n', len(a), 'nwM', med(a), f"[{q(a,.25)}..{q(a,.75)}]", '>120:', sum(v > 120 for v in a if v is not None), '<0:', sum(v < 0 for v in a if v is not None),
              'здоровье', med([g(x, A, 'health') for x in xs]), 'партнёр', sum((g(x, A, 'partner') or 0) for x in xs), 'дети(всего)', sum((g(x, A, 'kids') or 0) for x in xs), 'близких', med([g(x, A, 'close') for x in xs]))
    print(pol, 'смерть: умерло', sum(1 for x in xs if x['dead']), 'возраст мед', med([x['dage'] for x in xs if x['dead']]))

print('\n== здоровье в 60: работает/не работает')
for flag in (True, False):
    xs = [x for x in main if x[60] and bool(worker(x, 60)) == flag]
    print('работа' if flag else 'без работы', len(xs), 'здоровье мед', med([g(x, 60, 'health') for x in xs]), 'P10', q([g(x, 60, 'health') for x in xs], .1), 'P90', q([g(x, 60, 'health') for x in xs], .9))

print('\n== страна (только career): nwM 40/60/end, зарплата/рынок, wage/cost')
for cc in ['kr', 'no', 'ma', 'nl', 'rs', 'us', 'in', 'br']:
    xs = [x for x in main if x['cc'] == cc and x['pol'] == 'career']
    print(cc, [ (x['id'], g(x, 40, 'nwM'), g(x, 60, 'nwM'), g(x, 'end', 'nwM'), g(x, 60, 'salW'), g(x,40,'save')) for x in xs])
print('\n== страна (все с доходом от работы или творчества: career+creative), nwM60 медиана')
for cc in ['kr', 'no', 'ma', 'nl', 'rs', 'us', 'in', 'br']:
    xs = [x for x in main if x['cc'] == cc and x['pol'] in ('career', 'creative')]
    print(cc, 'n', len(xs), 'nwM60', med([g(x, 60, 'nwM') for x in xs]), 'nwM40', med([g(x, 40, 'nwM') for x in xs]), '€k60', med([g(x, 60, 'nwE') for x in xs]))

print('\n== класс (career+creative)')
for bg in ['low', 'mid', 'high']:
    xs = [x for x in main if x['bg'] == bg and x['pol'] in ('career', 'creative')]
    print(bg, 'n', len(xs), 'nwM25', med([g(x, 25, 'nwM') for x in xs]), 'nwM40', med([g(x, 40, 'nwM') for x in xs]), 'nwM60', med([g(x, 60, 'nwM') for x in xs]))

print('\n== вилка 275.24: пары career (с вилкой / без)')
pairs = []
for x in rows:
    if not x['base']: continue
    p = [y for y in rows if y['id'] == x['r']['cfg'].get('pair')]
    if not p: continue
    p = p[0]; pairs.append((p, x))
    print(x['cc'], x['bg'], 'с:', [g(p, A, 'nwM') for A in (40, 60, 'end')], 's/W60', g(p, 60, 'salW'), '| без:', [g(x, A, 'nwM') for A in (40, 60, 'end')], 's/W60', g(x, 60, 'salW'))
print('медианы с вилкой', [med([g(p, A, 'nwM') for p, _ in pairs]) for A in (40, 60, 'end')], 's/W60', med([g(p, 60, 'salW') for p, _ in pairs]), 'без', [med([g(b, A, 'nwM') for _, b in pairs]) for A in (40, 60, 'end')], 's/W60', med([g(b, 60, 'salW') for _, b in pairs]))
print('разброс nwM60 с вилкой P25..P75', q([g(p, 60, 'nwM') for p, _ in pairs], .25), q([g(p, 60, 'nwM') for p, _ in pairs], .75), 'без', q([g(b, 60, 'nwM') for _, b in pairs], .25), q([g(b, 60, 'nwM') for _, b in pairs], .75))

print('\n== метрика разнообразия (подпись жизни в 60)')
def tier(v):
    if v is None: return '?'
    return 'долг' if v < 0 else '<2г' if v < 24 else '2-10л' if v < 120 else '10-30л' if v < 360 else '>30л'
def sig(x):
    y = x[60]
    if not y: return None
    s_ = src(y)
    work = 'работа' if s_ == 'Зарплата' else 'дело' if y['biz_n'] else 'творчество' if x['pol'] == 'creative' and s_ != 'Пособие' else 'пособие' if s_ == 'Пособие' else 'нет'
    fam = ('пара' if y['partner'] else 'один') + ('+дети' if y['kidsTotal'] else '')
    hl = 'здоров' if y['health'] >= 75 else 'средне' if y['health'] >= 60 else 'болен'
    moved = 'эмигр' if y['country'] != x['cc'] else 'дома'
    return (tier(y['nwM']), work, fam, hl, moved)
S = [sig(x) for x in main]; S = [s_ for s_ in S if s_]
def H(c):
    n = sum(c.values()); return -sum(v / n * math.log2(v / n) for v in c.values())
for i, name in enumerate(['деньги', 'занятие', 'семья', 'здоровье', 'страна']):
    c = collections.Counter(s_[i] for s_ in S)
    print(name, dict(c), 'энтропия', round(H(c), 2), 'из', round(math.log2(len(c)), 2) if len(c) > 1 else 0, 'мода', round(max(c.values()) / len(S), 2))
c = collections.Counter(S)
print('уникальных подписей', len(c), 'из', len(S), 'энтропия', round(H(c), 2), 'самые частые', c.most_common(4))
