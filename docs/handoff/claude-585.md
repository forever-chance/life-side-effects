# Сборка 585 — перенос заметок и слияние

В main `CLAUDE.md` короткий, а полные заметки — в `docs/CLAUDE-full.md`. Ветка 585 сделана раньше: её верхняя строка и абзац
лежат в `CLAUDE.md` ветки. Git их сам не перенесёт (`CLAUDE.md` есть с обеих сторон — будет конфликт). Текст здесь не
повторяется: команды ниже берут его прямо из ветки.

После `git merge --no-commit local/houses-585` в main, из корня:

```
BR=local/houses-585; CACHE=317.<новый>; PREV=<верхняя сборка main, сейчас 580>
git checkout --ours CLAUDE.md                       # короткий файл main — без правок
python3 docs/handoff/tools/merge_res.py index.html=html launch414-data.js=ours ui453-data.js=both
python3 docs/handoff/tools/fix_top.py 585 $CACHE $BR $PREV   # верхняя строка, «Что нового», build414
python3 - $BR <<'PY'
import subprocess,sys
key='- Цены домов в новых странах с 585'
text=subprocess.check_output(['git','show',sys.argv[1]+':CLAUDE.md']).decode().split('\n')
para=[l for l in text if l.startswith(key)]; assert len(para)==1
p='docs/CLAUDE-full.md'; L=open(p,encoding='utf8').read().split('\n')
if not any(l.startswith(key) for l in L):
    at=[i for i,l in enumerate(L) if l.startswith('- Сингапур, основа с 580')]; assert len(at)==1
    L.insert(at[0]+1,para[0]); open(p,'w',encoding='utf8').write('\n'.join(L))
PY
```

Затем руками:
- кэш `$CACHE` — в `offline-worker.js` и `launch414-data.js`;
- в `index.html` должно остаться `house-catalog41.js?v=585` (или больше);
- `tools/verify585_houses.js`, раздел 0, требует кэш 317.459 или новее. Если 585 выходит с меньшим номером, вписать в проверку
  ровно назначенный номер, а не убирать её.

Если 581 или 583 сливаются с main, где уже есть 580, в конце `house-catalog41.js` будет конфликт: оставить блоки всех стран.
Правила для sg, tz и np в verify585 уже есть (`LATER`). Другой новой стране — строка в `LATER` и расходы в `later` снимка
`tools/lib/houses585.json`. У Танзании и Непала цены считаются от `profile.cost` в своей валюте, на `fx` не делятся.

Проверки: `node tools/verify585_houses.js`, `node tools/verify585_mutations.js`, `node tools/verify414_launch.js`.
