#!/usr/bin/env python3
# Собирает ../sample.md — образец для владелицы (по данным из museums.json, exhibits.json, dishes.json).
import json,os,random,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import build_exhibits as E
HERE=os.path.dirname(os.path.abspath(__file__))
mus=json.load(open(HERE+'/../museums.json',encoding='utf8'))
dsh=json.load(open(HERE+'/../dishes.json',encoding='utf8'))
YEARS=(2031,2058)
PLACES=[('ru','Казань'),('ru','Мурманск'),('nl','Утрехт'),('nl','Маастрихт'),('jp','Киото'),('jp','Саппоро'),('ma','Марракеш'),('ma','Фес')]
NAMES={'ru':'Россия','nl':'Нидерланды','jp':'Япония','ma':'Марокко'}
out=['# Образец: музеи, выставки и блюда','',
'Это образец данных для встреч «Сходить на выставку» и «Совместная готовка». Настоящие музеи отмечены **●**, вымышленные или «по мотивам» — **○**. Выставки подбираются по темам самого музея (теги в скобках) и сезону; для каждого музея показаны два года, чтобы была видна смена. Все названия собраны генератором.','']
for cc,city in PLACES:
    d=mus['cities'][cc][city]
    out.append(f'## {NAMES[cc]} · {city}')
    ms=d['real'][:2]+d['fiction'][:2]
    for m in ms:
        mark='●' if m in d['real'] else '○'
        out.append(f'- {mark} **{m["name"]}** ({m["type"]}) — {m["what"]}. Теги: {", ".join(m["tags"])}.')
        prev=[]
        for y in YEARS:
            rng=random.Random(f'{city}{m["id"]}{y}')
            e=E.gen(m,cc,city,y,rng,2,prev);prev=e
            out.append(f'  - {y}: «{e[0]}»; «{e[1]}»')
    out.append('')
out+=['## Совместная готовка: чья кухня','','Пример: Нина (русская), Руслана (татарка по семье) и Эмир (родом из Марокко) живут в Нидерландах. В список блюд входят кухни всех троих и то, что в Нидерландах обычно готовят дома. Блюдо можно выбрать, как фильм.','']
def find(cuisine,name):
    for x in dsh['cuisines'][cuisine]['dishes']:
        if x['name']==name: return x
rows=[('ru','Борщ','кухня Нины'),('ru','Пельмени','кухня Нины'),('tt','Эчпочмак','кухня Русланы'),('tt','Чак-чак','кухня Русланы'),('ma','Харира','кухня Эмира'),('ma','Тажин с курицей и лимонами','кухня Эмира'),('nl','Стамппот','Нидерланды: своя кухня страны'),('nl','Битербаллен','Нидерланды: своя кухня страны'),('nl','Рейстафель','в Нидерландах готовят дома (индонезийское наследие)'),('intl','Паста болоньезе','в Нидерландах готовят дома: интернациональное')]
out.append('| Блюдо | Чья кухня | Откуда в списке | Что это | Сложность | Повод |')
out.append('|---|---|---|---|---|---|')
for k,n,why in rows:
    x=find(k,n)
    assert x,(k,n)
    if k=='intl' or 'nl' in x['pop'] or k=='nl': pass
    who=dsh['cuisines'][k]['name']
    out.append(f'| {x["name"]} | {who} | {why} | {x["what"]} | {x["diff"]} | {", ".join(x["occ"])} |')
out.append('')
out.append('Сложность 1–3 идёт в «вышло / не вышло»: чем выше, тем больше нужно умения и времени у плиты.')
open(HERE+'/../sample.md','w',encoding='utf8').write('\n'.join(out)+'\n')
print(len(out))
