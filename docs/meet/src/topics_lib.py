# Темы музеев: разбор topics.txt, подбор тем и тегов музею. Используется build_museums.py и build_exhibits.py.
import re,os
HERE=os.path.dirname(os.path.abspath(__file__))
TOPICS={};ORDER=[]
_cur=None
for line in open(HERE+'/topics.txt',encoding='utf8').read().split('\n'):
    line=line.rstrip()
    if not line or line.startswith('#'): continue
    if line.startswith('== '):
        key,name,rx,tags=[x.strip() for x in line[3:].split(' | ',3)]
        TOPICS[key]={'name':name,'rx':re.compile(r'\b(?:'+rx+')'),'rx_src':rx,'tags':[t.strip() for t in tags.split(',')],'titles':[]};ORDER.append(key);_cur=key
    elif line.startswith('- '):
        x=line[2:].strip();cond=None
        if ' @' in x: x,cond=x.rsplit(' @',1)
        TOPICS[_cur]['titles'].append((x,re.compile(r'\b(?:'+cond+')') if cond else None,cond))
WEIGHT={'история':0.4,'город':0.6,'народы':0.7,'вода':0.8,'растения':0.8,'рынок':0.9}
ART_TYPES=('искусство','современное')
# музеи одного человека: название -> (мастер им|род, живописец?)
PERSON={
'Музей Ван Гога':('Ван Гог|Ван Гога',1),'Музей Пикассо':('Пикассо|Пикассо',1),'Фонд Жоана Миро':('Хоан Миро|Хоана Миро',1),
'Музей Мунка':('Мунк|Мунка',1),'Музей Родена':('Роден|Родена',1),'Музей Моранди':('Моранди|Моранди',1),
'Музей Руфино Тамайо':('Руфино Тамайо|Руфино Тамайо',1),'Музей Фриды Кало':('Фрида Кало|Фриды Кало',1),'Музей Энди Уорхола':('Энди Уорхол|Энди Уорхола',1),
'Музей Эшера':('Эшер|Эшера',1),'Музей Сорольи':('Сорилья|Сорильи',1),'Музей Виктора Мейрелеса':('Виктор Мейрелис|Виктора Мейрелиса',1),
'Музей Оскара Нимейера':('Оскар Нимейер|Оскара Нимейера',0),'Музей Рериха':('Николай Рерих|Николая Рериха',1),'Музей Аффанди':('Аффанди|Аффанди',1),
'Дом Тагора в Джорасанко':('Рабиндранат Тагор|Рабиндраната Тагора',0),'Музей Ле Майёр':('Ле Майёр|Ле Майёра',1),'Музей Баха':('Бах|Баха',0),
'Музей Фридерика Шопена':('Шопен|Шопена',0),'Дом-музей Эдварда Грига':('Григ|Грига',0),'Хижина Ду Фу':('Ду Фу|Ду Фу',0),
'Музей Николы Теслы':('Никола Тесла|Николы Теслы',0),'Дом Анны Франк':('Анна Франк|Анны Франк',0),'Дом Джима Томпсона':('Джим Томпсон|Джима Томпсона',0),
'Музей Мухаммеда VI':None,
}
TYPE_DEFAULT={'искусство':'живопись','история':'история','наука':'наука','природа':'животные','техника':'промышленность','город':'город','дом-музей':'дом','фото':'фотография','современное':'уличное','детский':'дети','ремесло':'ремесло'}
RETYPE={'ткани':'ремесло','ремесло':'ремесло','мода':'ремесло','еда':'город','напитки':'город','рынок':'город','книги':'история','сцена':'история','музыка':'история','праздник':'история','народы':'история','порт':'техника','рыба':'техника','транспорт':'техника','промышленность':'техника','небо':'техника','наука':'наука'}
def match(topic,name,what):
    t=TOPICS[topic]
    return 3*bool(t['rx'].search(name))+bool(t['rx'].search(what))
def assign(name,typ,what,fiction):
    n=name.lower();w=what.lower()
    sc=[]
    for i,k in enumerate(ORDER):
        if k=='живопись' and typ not in ART_TYPES+('дом-музей',) : continue
        if k=='уличное' and typ not in ART_TYPES: continue
        if k=='дети' and typ!='детский' and 'игр' not in n and 'игруш' not in n and 'детск' not in n: continue
        s=match(k,n,w)*WEIGHT.get(k,1)
        if s>0: sc.append((-s,i,k))
    sc.sort()
    top=-sc[0][0] if sc else 0
    topics=[k for s_,_,k in sc[:3] if -s_>=0.5*top]
    if typ in ART_TYPES and not fiction and 'живопись' not in topics: topics=['живопись']+topics[:2]
    if typ=='дом-музей' and 'дом' not in topics: topics=['дом']+topics[:2]
    if not topics: topics=[TYPE_DEFAULT[typ]]
    return topics
def tags_for(topics,highlights=()):
    out=[]
    for i,k in enumerate(topics):
        take=TOPICS[k]['tags'][:5] if i==0 else TOPICS[k]['tags'][:2]
        for t in take:
            if t not in out: out.append(t)
    out=out[:7]
    for h in list(highlights)[:2]:
        if h not in out and len(out)<8: out.append(h)
    return out
