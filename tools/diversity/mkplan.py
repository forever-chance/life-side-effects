import json, random
r = random.Random(7)
C = ['kr','no','ma','nl','rs','us','in','br']
B = ['low','mid','high']
P = ['random','career','creative','family','passive']
plan = []
i = 0
# 40 основных: каждая страна x 5 политик, класс по кругу; 12 из них — с рождения
for ci, c in enumerate(C):
    for pi, p in enumerate(P):
        b = B[(ci + pi) % 3]
        sa = '0' if (ci + pi) % 3 == 0 and p in ('random','career','family','passive') else '18'
        plan.append({'id': f'm{i:02d}', 'policy': p, 'start': {'startAge': sa, 'country': c, 'gender': r.choice(['f','m']), 'background': b}})
        i += 1
# пары kr/no, ma/nl одинаковые политика/класс — уже есть; плюс BASE (без вилки) — карьерист и случайный, те же старты
for j, cfg in enumerate([x for x in plan if x['policy'] in ('career','random') and x['start']['startAge']=='18'][:10]):
    plan.append({'id': f'b{j:02d}', 'policy': cfg['policy'], 'base': True, 'start': dict(cfg['start']), 'pair': cfg['id']})
json.dump(plan, open('plan.json','w'), ensure_ascii=False, indent=0)
print(len(plan), sum(1 for x in plan if x['start']['startAge']=='0'))
