#!/usr/bin/env python3
"""304: добавить в тест-страницу (Playwright) поддержку STORE=off — window.__store304Off до загрузки игры.

    python3 tools/store304_env.py tools/verify275_saves.js [...]

Вставляет строку сразу после каждой строки INF=off (294) — `X.addInitScript(inf => { if (inf === 'off')
window.__inf294Off = true; } …)`, тем же X. Повторный запуск ничего не меняет. STORE=off — сохранения в localStorage,
как до 304 (storage304-boot.js отдаёт под именем localStorage сам localStorage): для старых тестов, которые проверяют
устройство localStorage — квоту 5 МБ, подмену Storage.prototype, засев localStorage в addInitScript на каждую страницу.
"""
import re, sys

PAT = re.compile(r"^([ \t]*)(.*?)(\b[\w.]+)\.addInitScript\(inf => \{ if \(inf === 'off'\) window\.__inf294Off = true; \}, process\.env\.INF \|\| ''\);[^\n]*\n", re.M)

for path in sys.argv[1:]:
    t = open(path, encoding='utf-8').read()
    if '__store304Off' in t:
        print(path, 'уже есть'); continue
    n = 0
    def add(m):
        global n
        n += 1
        indent, pre, who = m.group(1), m.group(2), m.group(3)
        return m.group(0) + f"{indent}{pre}{who}.addInitScript(v => {{ if (v === 'off') window.__store304Off = true; }}, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */\n"
    t2 = PAT.sub(add, t)
    if not n:
        print(path, 'НЕ НАЙДЕНО строки INF=off'); continue
    open(path, 'w', encoding='utf-8').write(t2)
    print(path, 'вставлено', n)
