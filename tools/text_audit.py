#!/usr/bin/env python3
"""Аудит текстов игры: обращение, ё, имена после предлогов, род NPC.
   python3 tools/text_audit.py            — сводка
   python3 tools/text_audit.py --examples — сводка и по 5 примеров на правило
   python3 tools/text_audit.py --wired    — замены текстов каталогов только из файлов, которые подключены в index.html
Строки на кириллице вытаскиваются из всех .js в корне (кроме *-data.js с каталогами; с 275.30 — кроме LIVE_DATA: таблицы
с живыми текстами проверяются). Это эвристики: цифры — порядок,
примеры — для глаз.
270: события каталогов (catalog245-data.js, business-events254-data.js) разбираются как JSON и проверяются на «ты»
после замен по id из texts270.js (catalogTexts270, businessTexts270) — так, как их увидит игрок. Поля "from" этих
таблиц — прежние тексты каталога для сверки, на экран они не идут и в проверку не попадают. Если файл с таблицей замен
не подключён в index.html, игрок замен не увидит: аудит об этом предупреждает, а с --wired считает такие события по
тексту из данных."""
import re, sys, glob, os, collections, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CYR = re.compile(r'[А-Яа-яЁё]')
STR = re.compile(r"'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`", re.S)

def strings(path):
    src = open(path, encoding='utf-8').read()
    for m in STR.finditer(src):
        s = m.group(0)
        if CYR.search(s):
            yield src.count('\n', 0, m.start()) + 1, s

# 1. «Ты» в повествовании: местоимения 2-го лица единственного числа вне «ёлочек».
TY = re.compile(r'(?<![А-Яа-яЁё])(ты|тебя|тебе|тобой|тобою|твой|твоя|твоё|твое|твои|твоего|твоей|твоих|твоим|твоими|твою|твоему|твоём|твоем)(?![А-Яа-яЁё])', re.I)
# 270: глаголы 2-го лица единственного числа без местоимения («Решаешь не обсуждать…»). Слова на -ешь/-ишь, которые не глаголы, — в исключениях.
TY_VERB = re.compile(r'(?<![А-Яа-яЁё])([А-Яа-яЁё]{2,}(?:ешь|ёшь|ишь)(?:ся)?)(?![А-Яа-яЁё])', re.I)
TY_VERB_OK = {'лишь', 'брешь', 'тишь', 'глушь', 'мышь', 'чушь'}
def outside_quotes(s):
    return re.sub(r'«[^»]*»', '', s)
def second_person(s):
    t = outside_quotes(s)
    return bool(TY.search(t)) or any(w.lower() not in TY_VERB_OK for w in TY_VERB.findall(t))

# 2. Ё: слова, которые пишутся только через ё (без омонимов вроде все/всё, небо/нёбо).
YO = ['ещё', 'идёт', 'идёте', 'живёт', 'живёте', 'придёт', 'найдёт', 'ждёт', 'берёт', 'даёт', 'встаёт', 'растёт', 'ведёт',
      'несёт', 'зовёт', 'поёт', 'пьёт', 'начнёт', 'пройдёт', 'уйдёт', 'зайдёт', 'войдёт', 'перейдёт', 'подойдёт',
      'учёба', 'учёбы', 'учёбе', 'учёбу', 'учёбой', 'счёт', 'счёта', 'расчёт', 'отчёт', 'приём', 'объём', 'подъём',
      'самолёт', 'вперёд', 'ребёнок', 'ребёнка', 'ребёнку', 'ребёнком', 'ребёнке', 'тётя', 'тёти', 'тёплый', 'тёплая',
      'тёплое', 'тёмный', 'тёмная', 'чёрный', 'чёрная', 'жёлтый', 'зелёный', 'лёгкий', 'лёгкая', 'тяжёлый', 'тяжёлая',
      'весёлый', 'шёл', 'пошёл', 'нашёл', 'пришёл', 'ушёл', 'вошёл', 'прошёл', 'зашёл', 'перешёл', 'произошёл',
      'твёрдый', 'лёд', 'полёт', 'взлёт', 'всё-таки', 'её', 'причём', 'совсем-совсем',
      'чётко', 'чёткий', 'серьёзно', 'серьёзный', 'серьёзная', 'надёжный', 'надёжно', 'шёпот', 'пёс', 'ёлка', 'ёж',
      'мёртв', 'ошибёмся', 'берёмся', 'идём', 'живём', 'ждём', 'поймёт', 'поймёте',
      'зайдёте', 'придёте', 'найдёте', 'пройдёте', 'объяснён', 'решён', 'включён', 'отменён', 'перенесён', 'принесёт',
      'берётся', 'берёшься', 'вернёт', 'вернёте', 'вернётся', 'начнётся', 'пройдётся', 'придётся', 'остаётся', 'остаётесь', 'даётся',
      'создаёт', 'отдаёт', 'продаёт', 'передаёт', 'встаёте', 'берёте', 'ждёте', 'даёте']
# 270: омографы — у слова есть другая форма с «е»: «сестры/звезды/жены/слезы» (родительный падеж: «Три сестры», «Час звезды»,
# «смерть его жены»), «узнает/узнаете» (будущее время: «Если партнёр узнает»), «мед» (медицинский вуз, «мед.»),
# «счета» (множественное число: «неоплаченные счета», «Бытовые счета»; «счёта» — родительный единственного: «со счёта»).
# Ни аудит, ни tools/yo_fix.py не должны ставить в них ё автоматически: в сборке 268 так испортились 9 строк каталога,
# «Три сестры» в театральной студии, «Если партнёр узнает» и 33 строки с «счета» во множественном числе.
# Даже если слово снова попадёт в YO выше, здесь оно отсеется.
YO_HOMOGRAPHS = {'сёстры', 'сёстрам', 'звёзды', 'жёны', 'слёзы', 'узнаёт', 'узнаёте', 'мёд', 'счёта'}
YO = sorted(set(w for w in YO if 'ё' in w and w not in YO_HOMOGRAPHS))
YO_E = {w.replace('ё', 'е'): w for w in YO}
YO_RE = re.compile(r'(?<![А-Яа-яЁё])(' + '|'.join(map(re.escape, sorted(YO_E, key=len, reverse=True))) + r')(?![А-Яа-яЁё])', re.I)
YO_OK = re.compile(r'(?<![А-Яа-яЁё])(' + '|'.join(map(re.escape, sorted(YO, key=len, reverse=True))) + r')(?![А-Яа-яЁё])', re.I)

# 3. Имя после предлога, который требует падежа: «у ${p.name}», 'с '+p.name, «к ${x.name}».
NAME = r"(?:\$\{[^}]*\bname\b[^}]*\}|'\s*\+\s*(?:esc\()?[\w.?]*\bname\b)"
PREP = re.compile(r'(?<![А-Яа-яЁё])(у|с|со|к|ко|от|для|о|об|про|без|у\xa0|с\xa0)\s+' + NAME, re.I)

# 3а. 275.53: имя-подстановка ({N}, {C}, {K}) в косвенной позиции шаблона — после предлога, как дополнение
# («позвали {N}», «от куртки {N}») или «{N} всё нет»: имена не склоняются, строку надо переписать («Позвали домой · {N}»).
PH = r"(?:\{[NCK]\})"
SLOT = re.compile(r'(?<![А-Яа-яЁё])(?i:у|с|со|к|ко|от|для|о|об|про|без|позвал[аи]?|обнял[аи]?|зов[её]т|ждут|ждёте|нет|куртк[иуе]|рук[иуе]|комнат[ыуе])\s+' + PH
                  + r'|' + PH + r'\s+(?:всё\s+)?нет(?![А-Яа-яЁё])')

# 4. Род NPC: имя и сразу глагол прошедшего времени мужского рода (…л) без выбора по полу рядом.
SHORT_MASC = r"(?:[а-яё]{2,}(?:л|лся)|рад|готов|должен|согласен|уверен|занят|болен|счастлив|свободен|виноват|прав)"
NAME_THEN = re.compile(r"[\w.?]*\bname\b\s*\+\s*'[\s:,·]*(?:«[^»']*»\s*)?" + SHORT_MASC + r"(?![а-яё])")
MASC = re.compile(NAME + r"\s+" + SHORT_MASC + r"(?![а-яё])")
GENDER_HINT = re.compile(r"gender|sex38|petVerb|word\(|\?\s*'а'|'а'\s*:|'ла'|ла'|\?'а|:'а'")

# 275.67: ещё правила сверки №7.
# 5. Имя после глагола, который требует косвенного падежа: «Позвонить {N}», «Попросить '+p.name» — имена не склоняются.
ASK_NAME = re.compile(r'(?<![А-Яа-яЁё])(?i:позвонить|спросить|позвать|попросить|написать|обнять|позвоните|спросите|позовите|попросите|напишите|обнимите)\s+(?:' + PH + r'|' + NAME + r')')
# 6. {R} (роль с заглавной: «Мама») посреди фразы или после предлога — нужна {r}.
ROLE_MID = re.compile(r'(?:[а-яё,;:—–]|(?<![А-Яа-яЁё])(?:у|с|со|к|ко|от|для|о|об|про|без|и|а|но))\s+\{R\}')
# 7. Род героя, зашитый в подсказку без разметки [м|ж] (только таблицы с разметкой).
HERO_GENDER = re.compile(r'(?<![А-Яа-яЁё\[|])(самому|самой|сам|сама|готов|готова|рад|рада|должен|должна)(?![А-Яа-яЁё|\]])')
# 8. Двойная точка («мес..»).
DOTS = re.compile(r'(?<![.])\.\.(?![.])')
# 9. Разметка рода: каждая «|» — внутри пары [м|ж], <м|ж> или {м|ж} (только таблицы с разметкой).
MARK_OK = re.compile(r'\[[^\[\]|]*\|[^\[\]|]*\]|<[^<>|]*\|[^<>|]*>|\{[^{}|]*\|[^{}|]*\}')
# 10. Канцелярит.
OFFICE = re.compile(r'(?<![А-Яа-яЁё])(осуществля\w*|является|являются|в рамках|производится|в целях|на текущий момент|имеет место|не актуально|в соответствии с|в случае если|посредством|вашего статуса|текущий статус)', re.I)
# 433: ё в сочетаниях, где «все» — омограф и в словарь YO не входит («всё равно», «всё ещё», «всё-таки»).
YO_PHRASE = re.compile(r'(?<![А-Яа-яЁё])[Вв]се[ \xa0-]+(равно|ещё|еще|таки)(?![а-яё])')
# 433: падежи в шаблонах — по всем .js, в том числе по каталогам (*-data.js), где жили ошибки старых сюжетов 189:
# «по всему степного посёлка» (после «по» — дательный) и «но деревянную шкатулку напоминает» (подлежащее в винительном).
CASE_PO = re.compile(r'(?<![А-Яа-яЁё])[Пп]о[ \xa0]всему[ \xa0](?:[а-яё]+(?:ого|его)[ \xa0])*[а-яё]+(?:ого|его)[ \xa0][а-яё]+')
CASE_SUBJ = re.compile(r'(?<![А-Яа-яЁё])(?:но|что) [а-яё]+(?:ую|юю) [а-яё]+(?: [а-яё]+){0,3}? (?:напоминает|появляется|принадлежит|лежит|исчезает|пропадает)(?![а-яё])')
# 433: склонение из нескольких переменных — после предлога подставлена роль в именительном (kinLabel2757, p.role…):
# нужна форма родительного (kinGenitive2757, roleGenitive268) или перестройка фразы.
PREP_ROLE = re.compile(r'(?<![А-Яа-яЁё])(?i:у|с|со|к|ко|от|для|о|об|про|без)[ \xa0]+(?:\$\{\s*|\'\s*\+\s*)(?:esc\()?(?:kinLabel2757\(|roleWord2731\(|kinLabel274\(|[\w?]+\.role\b)')
# 433: род в длинной фразе — {N}/{C}/{K} и дальше в том же предложении глагол или краткое слово мужского рода без
# разметки рода. Часть находок — верные (мальчик, «питомец умер»): это подсказка для глаз, а не ошибка.
GENDER_LONG = re.compile(r'\{[NCK]\}[^.!?…:|{}\[\]<>]{1,60}?(?<![А-Яа-яЁё\[|])(пришёл|ушёл|был|стал|сделал|сказал|решил|нашёл|взял|написал|позвонил|приехал|уехал|вернулся|переехал|начал|получил|купил|подарил|умер|согласился|отказался|заболел|уволился|женился|родился|устал|рад|готов)(?![а-яё|\]<{\[])')
ROLE_FILES = {'rel523-data.js', 'idol502-data.js', 'idol448-data.js', 'ofw410-data.js', 'idol367-data.js', 'idol354-data.js', 'mirror342-data.js', 'country331-data.js', 'mirror324-data.js', 'childhood289-data.js', 'childhood298-data.js', 'childhood300-data.js', 'parents303-data.js'}  # {R} — роль с заглавной
MARKUP_FILES = {'fixes576-data.js', 'life564-data.js', 'prison560-data.js', 'study558-data.js', 'cur557-data.js', 'money548-data.js', 'art554-data.js', 'army551-data.js', 'lands549-data.js', 'care555-data.js', 'city552-data.js', 'money545-data.js', 'story550-data.js', 'lang547-data.js', 'money546-data.js', 'people543-data.js', 'family544-data.js', 'politics540-data.js', 'diplo539-data.js', 'events542-data.js', 'fixes536-data.js', 'move537-data.js', 'fixes532-data.js', 'fixes531-data.js', 'ins529-data.js', 'fest527-data.js', 'fixes515-data.js', 'staff511-data.js', 'media510-data.js', 'album509-data.js', 'rel523-data.js', 'events526-data.js', 'events525-data.js', 'care520-data.js', 'films522-data.js', 'interests521-data.js', 'grey513-data.js', 'grey512-data.js', 'crisis508-data.js', 'city507-data.js', 'find504-data.js', 'idol502-data.js', 'dogs499-data.js', 'adopt499-data.js', 'traj518-data.js', 'forks517-data.js', 'fixes516-data.js', 'eco501-data.js', 'career497-data.js', 'custody498-data.js', 'books496-data.js', 'ofw495-data.js', 'views493-data.js', 'move484-data.js', 'couple482-data.js', 'child483-data.js', 'fame486-data.js', 'quiet480-data.js', 'know460-data.js', 'rel459-data.js', 'trips477-data.js', 'dreams476-data.js', 'pets475-data.js', 'sport474-data.js', 'health458-data.js', 'friends461-data.js', 'study456-data.js', 'work457-data.js', 'events451-data.js', 'money455-data.js', 'events450-data.js', 'idol448-data.js', 'custody446-data.js', 'kids452-data.js', 'care447-data.js', 'events449-data.js', 'views445-data.js', 'fame444-data.js', 'fame443-data.js', 'fixes438-data.js', 'culture437-data.js', 'fixes435-data.js', 'fixes432-data.js', 'fixes431-data.js', 'fixes428-data.js', 'fixes425-data.js', 'plans412-data.js', 'fixes400-data.js', 'ofw410-data.js', 'divorce3971-data.js', 'abroad402-data.js', 'gift401-data.js', 'auto386-data.js', 'plans385-data.js', 'nk390-data.js', 'view383-data.js', 'fixes381-data.js', 'char382-data.js', 'turn379-data.js', 'invest378-data.js', 'move377-data.js', 'fixes375-data.js', 'idol367-data.js', 'fixes364-data.js', 'step363-data.js', 'birthday361-data.js', 'wedding359-data.js', 'fixes27599-data.js', 'idol354-data.js', 'fixes353-data.js', 'followups352-data.js', 'volunteer348-data.js', 'circles347-data.js', 'admission345-data.js', 'money344-data.js', 'practice343-data.js', 'mirror342-data.js', 'divorce341-data.js', 'family340-data.js', 'kin339-data.js', 'elder338-data.js', 'remote336-data.js', 'fate334-data.js', 'news333-data.js', 'migr332-data.js', 'country331-data.js', 'habits2811-data.js', 'illness281-data.js', 'biz330-data.js', 'stage328-data.js', 'cinema327-data.js', 'fixes27590-data.js', 'autonomy325-data.js', 'mirror324-data.js', 'mirror323-data.js', 'where2781-data.js', 'where278-data.js', 'fixes27588-data.js', 'fixes27587-data.js', 'fixes27586-data.js', 'fixes27585-data.js', 'fixes27584-data.js', 'fixes27583-data.js', 'fixes27582-data.js', 'fixes27581-data.js', 'fixes27580-data.js', 'fixes27579-data.js', 'fixes27577-data.js', 'fixes2737-data.js', 'fixes27310-data.js', 'fixes2739-data.js', 'reviews313-data.js', 'childhood289-data.js', 'childhood298-data.js', 'childhood300-data.js', 'parents303-data.js', 'pets291-data.js', 'fixes27553-data.js', 'fixes27541-data.js', 'traits2772-data.js'}

# 270: замены текстов каталогов по id (texts270.js) и сами события каталогов, разобранные как JSON.
OVERLAY = re.compile(r'const (\w+Texts\d+)=(\[.*?\n\]);', re.S)
# 275.30: таблицы с живыми текстами (записи, сюрпризы, проекты, театр) проверяются, как обычные файлы.
LIVE_DATA = {'fixes598-data.js', 'business598-data.js', 'fixes597-data.js', 'business597-data.js', 'fixes582-data.js', 'business582-data.js', 'fixes578-data.js', 'fixes577-data.js', 'sg580-data.js', 'fixes575-data.js','fixes579-data.js', 'business579-data.js', 'fixes574-data.js', 'fixes576-data.js', 'fixes567-data.js', 'fixes566-data.js', 'fixes565-data.js', 'life564-data.js', 'prison560-data.js', 'fixes559-data.js', 'study558-data.js', 'cur557-data.js', 'money548-data.js', 'art554-data.js', 'army551-data.js', 'lands549-data.js', 'fixes538-data.js', 'care555-data.js', 'city552-data.js', 'money545-data.js', 'story550-data.js', 'lang547-data.js', 'money546-data.js', 'family544-data.js', 'plans535-data.js', 'diplo539-data.js', 'politics540-data.js', 'people543-data.js', 'events542-data.js', 'fixes536-data.js', 'move537-data.js', 'goals534-data.js', 'fixes532-data.js', 'prof533-data.js', 'fixes531-data.js', 'continue530-data.js', 'ins529-data.js', 'fest527-data.js', 'fixes515-data.js', 'fixes514-data.js', 'staff511-data.js', 'media510-data.js', 'album509-data.js', 'people524-data.js', 'rel523-data.js', 'events526-data.js', 'events525-data.js', 'care520-data.js', 'films522-data.js', 'interests521-data.js', 'college505-data.js', 'college506-data.js', 'grey513-data.js', 'grey512-data.js', 'crisis508-data.js', 'city507-data.js', 'find504-data.js', 'idol502-data.js', 'traits503-data.js', 'dogs499-data.js', 'adopt499-data.js', 'events500-data.js', 'traj518-data.js', 'plans519-data.js', 'forks517-data.js', 'fixes516-data.js', 'eco501-data.js', 'career497-data.js', 'custody498-data.js', 'books496-data.js', 'ofw495-data.js', 'exam494-data.js', 'views493-data.js', 'prof491-data.js', 'prof492-data.js', 'prof490-data.js', 'prof489-data.js', 'move484-data.js', 'prof488-data.js', 'fixes487-data.js', 'couple482-data.js', 'child483-data.js', 'fame486-data.js', 'fixes485-data.js', 'fixes479-data.js', 'quiet480-data.js', 'greet481-data.js', 'know460-data.js', 'rel459-data.js', 'fixes478-data.js', 'trips477-data.js', 'dreams476-data.js', 'pets475-data.js', 'sport474-data.js', 'health458-data.js', 'friends461-data.js', 'study456-data.js', 'work457-data.js', 'events451-data.js', 'money455-data.js', 'events450-data.js', 'ui453-data.js', 'idol448-data.js', 'custody446-data.js', 'kids452-data.js', 'care447-data.js', 'events449-data.js', 'fixes442-data.js', 'views445-data.js', 'fame444-data.js', 'fame443-data.js', 'prof440-data.js', 'prof441-data.js', 'fixes438-data.js', 'fork439-data.js', 'fixes427-data.js', 'culture437-data.js', 'fixes435-data.js', 'fixes434-data.js', 'fixes432-data.js', 'chance436-data.js', 'fixes431-data.js', 'fixes430-data.js', 'fixes428-data.js', 'fixes429-data.js', 'fixes424-data.js', 'fixes426-data.js', 'fixes425-data.js', 'fixes421-data.js', 'fixes422-data.js', 'fixes420-data.js', 'fixes417-data.js', 'fixes419-data.js', 'fixes415-data.js', 'fixes416-data.js', 'plans412-data.js', 'launch414-data.js', 'money411-data.js', 'fixes408-data.js', 'fixes400-data.js', 'learn407-data.js', 'ofw410-data.js', 'fixes399-data.js', 'business399-data.js', 'event406-data.js', 'age405-data.js', 'faq404-data.js', 'divorce3971-data.js', 'abroad402-data.js', 'learn403-data.js', 'gift401-data.js', 'auto386-data.js', 'plans385-data.js', 'country391-data.js', 'fixes388-data.js', 'nk390-data.js', 'view383-data.js', 'fixes387-data.js', 'business387-data.js', 'fixes381-data.js', 'char382-data.js', 'turn379-data.js', 'invest378-data.js', 'move377-data.js', 'fixes375-data.js', 'fixes376-data.js', 'business376-data.js', 'fixes373-data.js', 'fixes372-data.js', 'business372-data.js', 'prof371-data.js', 'prof368-data.js', 'idol367-data.js', 'fixes364-data.js', 'step363-data.js', 'fixes362-data.js', 'business362-data.js', 'birthday361-data.js', 'wedding359-data.js', 'country357-data.js', 'fixes355-data.js', 'fixes27599-data.js', 'idol354-data.js', 'fixes353-data.js', 'fixes351-data.js', 'followups352-data.js', 'fixes350-data.js', 'fixes27597-data.js', 'fixes349-data.js', 'volunteer348-data.js', 'circles347-data.js', 'prof346-data.js', 'admission345-data.js', 'fixes27596-data.js', 'money344-data.js', 'practice343-data.js', 'mirror342-data.js', 'divorce341-data.js', 'family340-data.js', 'fixes27595-data.js', 'kin339-data.js', 'elder338-data.js', 'career337-data.js', 'remote336-data.js', 'fate334-data.js', 'news333-data.js', 'fixes27593-data.js', 'migr332-data.js', 'country331-data.js', 'habits2811-data.js', 'fixes27592-data.js', 'illness281-data.js', 'biz330-data.js', 'biz329-data.js', 'stage328-data.js', 'cinema327-data.js', 'fixes27590-data.js', 'books326-data.js', 'autonomy325-data.js', 'mirror324-data.js', 'mirror323-data.js', 'where2781-data.js', 'where278-data.js', 'fixes27589-data.js', 'fixes27588-data.js', 'grad322-data.js', 'fixes27587-data.js', 'prof321-data.js', 'fixes27586-data.js', 'student320-data.js', 'fixes27585-data.js', 'pedagogy319-data.js', 'skills318-data.js', 'fixes27584-data.js', 'fixes27583-data.js', 'fixes27582-data.js', 'fixes27581-data.js', 'fixes27580-data.js', 'fixes27579-data.js', 'fixes27575-data.js', 'fixes27578-data.js', 'fixes27577-data.js', 'fixes2737-data.js', 'mortality2581-data.js', 'fixes27576-data.js', 'fixes27310-data.js', 'fixes2739-data.js', 'fixes2738-data.js', 'fixes27573-data.js', 'fixes27574-data.js', 'romance316-data.js', 'troupe317-data.js', 'business27528-data.js', 'injury315-data.js', 'reviews313-data.js', 'goals314-data.js', 'finale309-data.js', 'emigr310-data.js', 'elder311-data.js', 'biz312-data.js', 'business286-data.js', 'business2861-data.js', 'camps307-data.js', 'childhood289-data.js', 'childhood298-data.js', 'childhood300-data.js', 'concerts292-data.js', 'creative293-data.js', 'director277-data.js', 'fixes27522-circle-data.js', 'fixes27522-data.js', 'fixes27541-data.js', 'fixes27547-data.js', 'fixes27553-data.js', 'fixes27565-data.js', 'goals296-data.js', 'hours302-data.js', 'jobs299-data.js', 'jobs305-data.js', 'parents303-data.js', 'pensions2831-data.js', 'pets291-data.js', 'prof295-data.js', 'prof305-data.js', 'thoughts2771-data.js', 'traits2772-data.js', 'twins287-data.js'}
CATALOGS = [('catalog245-data.js', 'catalog245', 'catalogTexts'), ('business-events254-data.js', 'businessEvents254', 'businessTexts')]
def overlay_files():
    """{имя таблицы: (файл, [{"ids", "from", "to"}])} из всех .js в корне."""
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, '*.js'))):
        if f.endswith('-data.js'): continue
        for m in OVERLAY.finditer(open(f, encoding='utf-8').read()): out[m.group(1)] = (os.path.basename(f), json.loads(m.group(2)))
    return out
def overlays():
    """{имя таблицы: [{"ids", "from", "to"}]} из всех .js в корне — и подключённых в index.html, и ещё нет."""
    return {k: rows for k, (_, rows) in overlay_files().items()}
def wired(name):
    """Подключён ли файл в index.html (<script src="name?v=…">)."""
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    return re.search(r'<script[^>]+src="' + re.escape(name) + r'(?:\?[^"]*)?"', html) is not None
def catalog_texts(over):
    """(файл, id, текст) для всего, что игрок читает в событиях каталогов: заголовки, тексты, кнопки, исходы — после замен."""
    for fname, var, prefix in CATALOGS:
        path = os.path.join(ROOT, fname)
        if not os.path.exists(path): continue
        src = open(path, encoding='utf-8').read(); head = 'const ' + var + '='
        data = json.loads(src[src.index(head) + len(head):src.rindex(';')])
        events = data['events'] if isinstance(data, dict) else data
        repl = {}
        for table, rows in over.items():
            if table.startswith(prefix):
                for r in rows:
                    for i in r['ids']: repl[i] = r
        def shown(i, text):
            r = repl.get(i)
            return r['to'] if r and r['from'] == text else text
        for e in events:
            yield fname, e['id'], e.get('title', '')
            yield fname, e['id'], shown(e['id'], e.get('text', ''))
            for c in e.get('choices', []):
                yield fname, c['id'], c.get('title', c.get('label', ''))
                for o in c.get('outcomes', []): yield fname, o['id'], shown(o['id'], o.get('text', ''))

def main():
    ex = '--examples' in sys.argv
    files = sorted(f for f in glob.glob(os.path.join(ROOT, '*.js')) if not f.endswith('-data.js') or os.path.basename(f) in LIVE_DATA)
    count = collections.Counter(); per_file = collections.defaultdict(collections.Counter); samples = collections.defaultdict(list)
    yo_seen = collections.Counter(); yo_missing = collections.Counter(); total = 0; lines = 0
    files_over = overlay_files(); over = overlays()
    originals = {json.dumps(r['from'], ensure_ascii=False) for rows in over.values() for r in rows}
    loose = sorted({f for f, _ in files_over.values() if not wired(f)})
    if '--wired' in sys.argv: over = {k: rows for k, (f, rows) in files_over.items() if wired(f)}
    for f in files:
        name = os.path.basename(f)
        for line, s in strings(f):
            if s in originals: continue  # прежний текст каталога в таблице замен: только для сверки
            total += 1; lines += s.count('\n') + 1
            def hit(rule, text):
                count[rule] += 1; per_file[rule][name] += 1
                if len(samples[rule]) < 5: samples[rule].append(f'{name}:{line}: {text[:150]}')
            if second_person(s): hit('ты в повествовании', s)
            for m in YO_RE.finditer(s):
                w = m.group(1).lower(); yo_missing[YO_E[w]] += 1; hit('е вместо ё', m.group(1) + ' · ' + s)
            for m in YO_OK.finditer(s): yo_seen[m.group(1).lower()] += 1
            m = YO_PHRASE.search(s)
            if m: hit('«все» вместо «всё» в сочетании', m.group(0) + ' · ' + s)
            m = GENDER_LONG.search(s)
            if m: hit('род после {N} в длинной фразе', m.group(0) + ' · ' + s)
            if PREP.search(s) or SLOT.search(s): hit('имя после предлога', s)
            if ASK_NAME.search(s): hit('имя после «Позвонить/Спросить/…»', s)
            if name in ROLE_FILES and ROLE_MID.search(s): hit('{R} посреди фразы', s)
            if DOTS.search(s): hit('двойная точка', s)
            if OFFICE.search(s): hit('канцелярит', OFFICE.search(s).group(0) + ' · ' + s)
            if name in MARKUP_FILES:
                if HERO_GENDER.search(s): hit('род героя без разметки', HERO_GENDER.search(s).group(0) + ' · ' + s)
                if '|' in MARK_OK.sub('', s): hit('разметка рода без пары', s)
            m = MASC.search(s)
            if m and not GENDER_HINT.search(s): hit('род NPC без выбора по полу', m.group(0) + ' · ' + s)
            # Строка, которая начинается сразу после имени: p.name+' пришёл …', p.name+': рад …' — смотрим исходник вокруг.
        src = open(f, encoding='utf-8').read()
        # 433: склейка из переменных видна только в исходнике, а не в отдельной строке.
        for m in PREP_ROLE.finditer(src):
            rule = 'роль в именительном после предлога'; count[rule] += 1; per_file[rule][name] += 1
            if len(samples[rule]) < 5: samples[rule].append(f"{name}:{src.count(chr(10), 0, m.start()) + 1}: {src[max(0, m.start() - 60):m.end() + 20]!r}")
        for m in NAME_THEN.finditer(src):
            ctx = src[max(0, m.start() - 160):m.end() + 40]
            if not GENDER_HINT.search(ctx):
                count['род NPC без выбора по полу'] += 1; per_file['род NPC без выбора по полу'][name] += 1
                if len(samples['род NPC без выбора по полу']) < 8: samples['род NPC без выбора по полу'].append(f"{name}:{src.count(chr(10), 0, m.start()) + 1}: {m.group(0)[:120]}")
    # 433: падежи — по всем файлам, включая каталоги *-data.js (они не в списке живых таблиц).
    for f in sorted(glob.glob(os.path.join(ROOT, '*.js'))):
        name = os.path.basename(f)
        for line, s in strings(f):
            for rx in (CASE_PO, CASE_SUBJ):
                for m in rx.finditer(s):
                    rule = 'падеж в шаблоне'; count[rule] += 1; per_file[rule][name] += 1
                    if len(samples[rule]) < 5: samples[rule].append(f'{name}:{line}: {s[max(0, m.start() - 60):m.end() + 20]}')
    events = 0
    for name, i, text in catalog_texts(over):
        events += 1
        if text and second_person(text):
            count['ты в повествовании'] += 1; per_file['ты в повествовании'][name] += 1
            if len(samples['ты в повествовании']) < 5: samples['ты в повествовании'].append(f'{name}:{i}: {text[:150]}')
    print(f'Строк на кириллице: {total} (из {len(files)} файлов) и {events} строк событий каталогов')
    if loose:
        print('ВНИМАНИЕ: не подключены в index.html: ' + ', '.join(loose) + ' — ' +
              ('события каталогов посчитаны по данным, без их замен' if '--wired' in sys.argv else
               'замены текстов каталогов учтены, но игрок их не увидит; проверка без них: --wired'))
    for rule in ['ты в повествовании', 'е вместо ё', 'имя после предлога', 'род NPC без выбора по полу',
                 'имя после «Позвонить/Спросить/…»', '{R} посреди фразы', 'род героя без разметки', 'двойная точка',
                 'разметка рода без пары', 'канцелярит', '«все» вместо «всё» в сочетании', 'падеж в шаблоне',
                 'роль в именительном после предлога', 'род после {N} в длинной фразе']:
        top = ', '.join(f'{k} {v}' for k, v in per_file[rule].most_common(6))
        print(f'\n{rule}: {count[rule]}   больше всего: {top}')
        if ex:
            for x in samples[rule]: print('   ', x)
    both = [(w, yo_seen[w], yo_missing[w]) for w in YO if yo_seen[w] and yo_missing[w]]
    print('\nё «через раз» — слово встречается и так, и так (с ё / без):', ', '.join(f'{w} {a}/{b}' for w, a, b in sorted(both, key=lambda x: -x[2])[:15]))

main()
