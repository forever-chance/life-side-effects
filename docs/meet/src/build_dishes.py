#!/usr/bin/env python3
# Собирает ../dishes.json из dishes-*.txt. Запуск: python3 build_dishes.py
import json,re,glob,sys,os
HERE=os.path.dirname(os.path.abspath(__file__))
__import__('sys').path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '../../..', 'tools', 'lib')); import countries as _C357  # 357: реестр стран
C25 = list(_C357.KNOWN)  # 357: готовые страны (были вшиты 25); 370: и те, что заводятся (ready:false)
OCC={'б':'будни','п':'праздник','ч':'к чаю','л':'летом'}
origins_all=set(json.load(open(HERE+'/origins-in-game.json',encoding='utf8')))
cuis={};order=[];errs=[]
cur=None
for f in sorted(glob.glob(HERE+'/dishes-*.txt')):
    for n,line in enumerate(open(f,encoding='utf8').read().split('\n'),1):
        line=line.rstrip()
        if not line: continue
        w=f.split('/')[-1]+':'+str(n)
        if line.startswith('# +'):
            parts=[x.strip() for x in line[3:].split('|')]
            cur=parts[0]
            if cur not in cuis: errs.append(w+' нет кухни '+cur); continue
            cuis[cur]['origins']+= parts[2].split() if len(parts)>2 else []
            continue
        if line.startswith('# '):
            parts=[x.strip() for x in line[2:].split('|')]
            if len(parts)<4: continue  # комментарий
            key,name,home,orig=parts[:4]
            if key in cuis: errs.append(w+' повтор кухни '+key)
            cuis[key]={'name':name,'home':home.split(),'origins':orig.split(),'dishes':[]};order.append(key);cur=key
            continue
        if line.startswith('#'): continue
        p=[x.strip() for x in line.split('|')]
        if len(p)!=5: errs.append(w+' не 5 полей: '+line);continue
        name,what,d,occ,pop=p
        if '?' in line or 'EOF' in line: errs.append(w+' мусор: '+line)
        if re.search('[A-Za-z]',name+what): errs.append(w+' латиница: '+line)
        if d not in('1','2','3'): errs.append(w+' сложность: '+line)
        if any(c not in OCC for c in occ): errs.append(w+' повод: '+line)
        home=cuis[cur]['home']
        pops=[]
        for c in pop.split():
            GR={'ALL':C25,'EU':'nl rs ru fr es de uk it no pl'.split(),'AM':'us ca br mx'.split(),'ASIA':'jp kr cn th in id'.split(),'ME':'tr eg ma'.split(),'OC':'au za'.split()}
            if c=='@': pops+=home
            elif c in GR: pops+=GR[c]
            elif c in C25: pops.append(c)
            else: errs.append(w+' страна '+c+': '+line)
        pops=sorted(set(pops),key=C25.index)
        cuis[cur]['dishes'].append({'name':name,'what':what,'diff':int(d),'occ':[OCC[c] for c in occ],'pop':pops})
# id и проверка повторов названий внутри кухни
for k in order:
    names=set()
    for i,d in enumerate(cuis[k]['dishes'],1):
        d['id']=f'{k}-{i}'
        if d['name'] in names: errs.append(k+' повтор блюда '+d['name'])
        names.add(d['name'])
# происхождения
om={}
for k in order:
    for o in cuis[k]['origins']:
        if o in om: errs.append('происхождение в двух кухнях: '+o)
        om[o]=k
om['коренное']={'br':'br','au':'au','ca':'ca-ind','ar':'arg','default':'au'}  # 374: Аргентина
for o in sorted(origins_all):
    if o not in om: errs.append('нет кухни для происхождения '+o)
for o in om:
    if o not in origins_all: errs.append('лишнее происхождение '+o)
for c in C25:
    if c not in cuis: errs.append('нет кухни страны '+c)
    # популярные дома блюда в стране
    n=sum(1 for k in order for d in cuis[k]['dishes'] if c in d['pop'])
    if n<25: errs.append(f'в стране {c} популярных блюд только {n}')
for k in order:
    n=len(cuis[k]['dishes'])
    if k!='intl' and n<9: errs.append(f'кухня {k}: блюд {n} < 9')
    if n>30 and k!='intl': errs.append(f'кухня {k}: блюд {n} > 30')
if errs:
    print('\n'.join(errs));sys.exit(1 if '--force' not in sys.argv else 0)
out=['{','"_help":'+json.dumps('Кухни и блюда для «Совместной готовки». cuisines[ключ]: name — название кухни, home — страны игры, где это своя кухня (может быть пусто: диаспора), origins — происхождения людей, которых к ней относят, dishes — блюда: name, what (одна строка, без рецепта), diff 1-3 (сложность для «вышло/не вышло»), occ (будни/праздник/к чаю/летом), pop — страны игры, где блюдо обычно готовят дома. origins[происхождение] — ключ кухни (для «коренное» — по стране). Участникам предлагаются блюда их кухонь плюс блюда, у которых в pop есть страна проживания (в том числе все из intl).',ensure_ascii=False)+',',
'"countries":'+json.dumps(C25)+',','"cuisines":{']
ks=order
for i,k in enumerate(ks):
    c=cuis[k]
    out.append(f' {json.dumps(k)}:{{"name":{json.dumps(c["name"],ensure_ascii=False)},"home":{json.dumps(c["home"])},"origins":{json.dumps(c["origins"],ensure_ascii=False)},"dishes":[')
    ds=[json.dumps(d,ensure_ascii=False) for d in c['dishes']]
    out.append('  '+',\n  '.join(ds))
    out.append(' ]}'+(',' if i<len(ks)-1 else ''))
out.append('},')
out.append('"origins":'+json.dumps(om,ensure_ascii=False,sort_keys=True)+'}')
open(HERE+'/../dishes.json','w',encoding='utf8').write('\n'.join(out)+'\n')
json.load(open(HERE+'/../dishes.json',encoding='utf8'))
tot=sum(len(cuis[k]['dishes']) for k in ks)
print('кухонь',len(ks),'блюд',tot,'происхождений',len(om))
