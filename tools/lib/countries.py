# 357: реестр стран для сборщиков на Python — тот же countries-registry.js, что подключает игра (разбор текста, копии нет).
#   import sys, os; sys.path.insert(0, os.path.join(ROOT, 'tools', 'lib')); import countries as C
#   C.ALL — готовые страны (25) в принятом порядке; C.KNOWN — все коды реестра (и те, что заводятся: kz); C.PENDING — заводятся.
import os, re

FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'countries-registry.js')


def _load(path=FILE):
    text = open(path, encoding='utf8').read()
    m = re.search(r"const known = \[([^\]]*)\]", text)
    if not m:
        raise SystemExit('не разобрал countries-registry.js (known)')
    known = re.findall(r"'([a-z]{2})'", m.group(1))
    pending = [cc for cc in known if re.search(r"\n\s*" + cc + r":\{[^\n]*ready:false", text)]
    return known, pending


KNOWN, PENDING = _load()
ALL = [cc for cc in KNOWN if cc not in PENDING]
