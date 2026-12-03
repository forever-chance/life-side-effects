#!/usr/bin/env python3
"""294: добавить в тест-страницу (Playwright) поддержку INF=off — window.__inf294Off до загрузки игры.

    python3 tools/inf294_env.py tools/verify282_lifestyle.js [...]

Вставляет строку сразу после первого `const ctx = await browser.newContext(...)` в каждой функции страницы. Повторный
запуск ничего не меняет. INF=off — игра без индекса цен и без вклада (как до 294): для старых тестов, которые сравнивают
числа между месяцами по правилам до 294.
"""
import re, sys

LINE = "  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */\n"

for path in sys.argv[1:]:
    t = open(path, encoding='utf-8').read()
    if '__inf294Off' in t:
        print(path, 'уже есть'); continue
    n = 0
    def add(m):
        global n
        n += 1
        return m.group(0) + LINE
    t2 = re.sub(r"[ \t]*const ctx = await browser\.newContext\([^\n]*\);\n", add, t)
    if not n:
        print(path, 'НЕ НАЙДЕНО newContext'); continue
    open(path, 'w', encoding='utf-8').write(t2)
    print(path, 'вставлено', n)
