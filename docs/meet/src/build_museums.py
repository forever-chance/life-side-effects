#!/usr/bin/env python3
# Собирает ../museums.json из museums-*.txt. Запуск: python3 build_museums.py
import json,re,glob,sys,os
HERE=os.path.dirname(os.path.abspath(__file__))
TYPES='искусство история наука природа техника город дом-музей фото современное детский ремесло'.split()
sys.path.insert(0,HERE)
import topics_lib as TL
OVR={}
for _l in open(HERE+'/museum-topics.txt',encoding='utf8'):
    if _l.startswith('#') or '|' not in _l: continue
    _n,_t=[x.strip() for x in _l.split('|')];OVR[_n]=_t.split()
_ovr_used=set()
cities=json.load(open(HERE+'/cities-in-game.json',encoding='utf8'))
C25=list(cities)
errs=[];data={c:{} for c in C25};cur=None;last=None
for f in sorted(glob.glob(HERE+'/museums-*.txt')):
    for n,line in enumerate(open(f,encoding='utf8').read().split('\n'),1):
        line=line.rstrip();w=f.split('/')[-1]+':'+str(n)
        if not line or line.startswith('## Формат') or line.startswith('## Типы'):continue
        if line.startswith('## '):
            cc,city=[x.strip() for x in line[3:].split('|')]
            if cc not in cities or city not in cities[cc]['cities']: errs.append(w+' нет города '+line);cur=None;continue
            if city in data[cc]: errs.append(w+' повтор города '+city)
            data[cc][city]={'real':[],'fiction':[]};cur=data[cc][city];last=None;continue
        if cur is None: errs.append(w+' вне города');continue
        k=line[0]
        p=[x.strip() for x in line[2:].split('|')]
        if k in '+~':
            if len(p)!=3: errs.append(w+' не 3 поля: '+line);continue
            name,typ,what=p;verify=False
            if name.endswith('(?)'): name=name[:-3].strip();verify=True
            if typ not in TYPES: errs.append(w+' тип '+typ)
            if re.search(r'[A-Za-z]',re.sub(r'\b[IVXLC]+\b','',name+' '+what)): errs.append(w+' латиница: '+line)
            if '?' in name+what or 'EOF' in line: errs.append(w+' мусор: '+line)
            m={'name':name,'type':typ,'what':what}
            if k=='+':
                m['verify']=verify;m['highlights']=[];cur['real'].append(m);last=m
            else:
                cur['fiction'].append(m);last=None
        elif k=='*':
            if last is None or len(p)!=2: errs.append(w+' гвоздь без музея: '+line);continue
            last['highlights'].append({'name':p[0],'what':p[1]})
        else: errs.append(w+' строка: '+line)
nr=nf=nh=0
for cc in C25:
    for ci,city in enumerate(cities[cc]['cities']):
        d=data[cc].get(city)
        if not d: errs.append(f'нет города {cc} {city}');continue
        if not (0<=len(d['real'])<=4): errs.append(f'{city}: настоящих {len(d["real"])}')
        if not (2<=len(d['fiction'])<=4): errs.append(f'{city}: вымышленных {len(d["fiction"])}')
        for i,m in enumerate(d['real'],1): m['id']=f'{cc}{ci}-r{i}';nr+=1;nh+=len(m['highlights'])
        for i,m in enumerate(d['fiction'],1): m['id']=f'{cc}{ci}-f{i}';nf+=1
        for kind in ('real','fiction'):
            for m in d[kind]:
                nm=m['name']
                if nm in OVR: tp=list(OVR[nm]);_ovr_used.add(nm)
                else: tp=TL.assign(nm,m['type'],m['what'],kind=='fiction')
                per=TL.PERSON.get(nm)
                if per:
                    m['master']=per[0]
                    if per[1]: tp=['персона','живопись']
                    elif 'персона' not in tp: tp=['персона']+tp[:2]
                if kind=='fiction' and m['type'] in TL.ART_TYPES and tp[0] not in ('живопись','уличное'):
                    m['type']=TL.RETYPE.get(tp[0],'история')
                m['topics']=tp[:3]
                m['tags']=TL.tags_for(tp[:3],[h['name'] for h in m.get('highlights',[])])
        for m in d['real']+d['fiction']:
            if len(m['what'].split())<4 and '--short' in sys.argv: errs.append(f'короткое описание {city}: {m["name"]}: {m["what"]}')
for _n in OVR:
    if _n not in _ovr_used: errs.append('ручные темы: нет музея '+_n)
if errs:
    print('\n'.join(errs));
    if '--force' not in sys.argv: sys.exit(1)
out=['{','"_help":'+json.dumps('Музеи по городам игры. cities[код страны][город] = {real: настоящие музеи, fiction: вымышленные или «по мотивам»}. У музея: id, name, type (искусство, история, наука, природа, техника, город, дом-музей, фото, современное, детский, ремесло), what — что внутри (одна строка). У настоящих: verify true — название лучше сверить; highlights — «гвозди» постоянной экспозиции (name, what). topics — темы музея (см. exhibits.json), tags — 4–8 тегов для показа и подбора выставок; master — для музея одного человека. Временные выставки — из exhibits.json по темам музея.',ensure_ascii=False)+',','"types":'+json.dumps(TYPES,ensure_ascii=False)+',','"cities":{']
for ci,cc in enumerate(C25):
    out.append(f' {json.dumps(cc)}:{{')
    cs=cities[cc]['cities']
    for i,city in enumerate(cs):
        d=data[cc][city]
        out.append(f'  {json.dumps(city,ensure_ascii=False)}:{{"real":[')
        out.append('   '+',\n   '.join(json.dumps(m,ensure_ascii=False) for m in d['real']))
        out.append('  ],"fiction":[')
        out.append('   '+',\n   '.join(json.dumps(m,ensure_ascii=False) for m in d['fiction']))
        out.append('  ]}'+(',' if i<len(cs)-1 else ''))
    out.append(' }'+(',' if ci<len(C25)-1 else ''))
out.append('}}')
open(HERE+'/../museums.json','w',encoding='utf8').write('\n'.join(out)+'\n')
json.load(open(HERE+'/../museums.json',encoding='utf8'))
print('городов',sum(len(v) for v in data.values()),'настоящих',nr,'вымышленных',nf,'гвоздей',nh)
