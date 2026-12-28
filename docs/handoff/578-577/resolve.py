#!/usr/bin/env python3
"""Сведение 578 и 577 (правила — README.md рядом). Пишет только в папку вывода.
   python3 resolve.py <папка 578> <папка 577> <invest378.js общего предка> <папка вывода>
Замена не нашлась (577 изменилась) — остановка с текстом замены: решать это место по README."""
import re, subprocess, sys
from pathlib import Path

ours, theirs, base, out = map(Path, sys.argv[1:5])
out.mkdir(parents=True, exist_ok=True)


def sub(text, a, b):
    if text.count(a) != 1:
        sys.exit(f'не нашлось ровно один раз ({text.count(a)}): {a}')
    return text.replace(a, b)


r = subprocess.run(['git', 'merge-file', '-p', '-L', '578', '-L', 'base', '-L', '577',
                    str(ours / 'invest378.js'), str(base), str(theirs / 'invest378.js')], capture_output=True, text=True)
t = r.stdout
seen = []


def pick(m):
    a, b = m[1], m[2]
    if 'pause578' in a:  # автопополнение: пауза 578, затем все условия 577
        seen.append('auto')
        return a.split('\n')[0] + '\n' + b
    if 'fromCash' in b:  # траты: код 577, замены — ниже
        seen.append('spend')
        return b
    if 'autoRow' in a:  # строка окна: подпись 578 при старом долге, иначе подписи 577
        seen.append('row')
        b = sub(b, 'fill378(autoHeld378()?', 'fill378(hold?T578.autoRow:autoHeld378()?')
        return a.split('\n')[0] + '\n' + sub(b, 'note:autoHeld378()?', 'note:!hold&&autoHeld378()?')
    sys.exit('неизвестный конфликт:\n' + m[0])


t = re.sub(r'<<<<<<< 578\n(.*?)=======\n(.*?)>>>>>>> 577\n', pick, t, flags=re.S)
if sorted(seen) != ['auto', 'row', 'spend']:
    sys.exit(f'конфликты не те: {seen}')
# Старый долг вычитается один раз: меньшее из двух пределов, а не сумма вычетов.
t = sub(t, 'cash-H.owed-H.short-S.reserve*E', 'Math.min(cash,raw-H.owed-H.short)-S.reserve*E')
t = sub(t, 'cashStart378()-G.owed+value378', 'Math.min(cashStart378(),cashRaw378()-G.owed)+value378')
# Пополнение пустого счёта — по деньгам на счёте, без резерва 578.
t = sub(t, 'fill=pv>0&&cash<R.lo*E?R.to*E-cash:0', 'fill=pv>0&&raw<R.lo*E?R.to*E-raw:0')
t = sub(t, 'cash=cashStart378(),pv=value378(t);', 'cash=cashStart378(),raw=cashRaw378(),pv=value378(t);')
(out / 'invest378.js').write_text(t)

f = (theirs / 'fixes577.js').read_text()
f = sub(f, '// Вклады 455 на сегодня', '''// 577 и 578: деньги без того, что причитается другим; старый долг 578 (left578 внутри cashStart378) — один раз.
function raw577(){return typeof cashRaw378==='function'?fin577(cashRaw378(),fin577(s.cash)):cash577();}
function own578cash577(){return Math.min(cash577(),raw577()-owed577());}
// Вклады 455 на сегодня''')
f = sub(f, ' let w=cash577();', ' let w=own578cash577();')
f = sub(f, ' return w-owed577();', ' return w;')
f = sub(f, 'let free=cash577()-owed577()-held;', 'let free=own578cash577()-held;')
f = sub(f, 'free-=short577(true);', 'free=Math.min(free,raw577()-owed577()-held-short577(true));')
(out / 'fixes577.js').write_text(f)
for n in ('fixes577-data.js', 'invest378-data.js'):
    (out / n).write_bytes((theirs / n).read_bytes())
print('готово:', out)
