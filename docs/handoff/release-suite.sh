#!/bin/bash
G=${1:?папка игры}; OUT=${2:?папка логов}; SAVE=${OWNER_SAVE:-}; RES=${UNIS_RESEARCH:-}
cd "$G"; mkdir -p "$OUT"
out=$OUT
: > $out/summary.txt
run(){ name=$1; shift; "$@" > $out/$name.log 2>&1; rc=$?; echo "$name rc=$rc $(grep -aE 'прошл|passed|ИТОГ|Итог|[0-9]+/[0-9]+|FAIL' $out/$name.log | tail -1 | cut -c1-160)" >> $out/summary.txt; }
run v2791 env INF=off OWNER_SAVE=$SAVE UNIS_RESEARCH=$RES node tools/verify2791_unis.js
run q27911 env INF=off OWNER_SAVE=$SAVE UNIS_RESEARCH=$RES node tools/verify27911_quebec.js
run l27912 env INF=off OWNER_SAVE=$SAVE UNIS_RESEARCH=$RES node tools/verify27912_langs.js
run g27913 env INF=off OWNER_SAVE=$SAVE UNIS_RESEARCH=$RES node tools/verify27913_langs.js
run i27914 env INF=off OWNER_SAVE=$SAVE UNIS_RESEARCH=$RES node tools/verify27914_ids.js
run card env INF=off OWNER_SAVE=$SAVE node tools/verify273_card.js
run verify node tools/verify.js
for f in tools/verify27*_*.js; do b=$(basename $f .js); [ $b = verify273_card ] && continue; [ $b = verify2791_unis ] && continue; [ $b = verify27911_quebec ] && continue; [ $b = verify27912_langs ] && continue; [ $b = verify27913_langs ] && continue; [ $b = verify27914_ids ] && continue; [ $b = verify27564_speed ] && continue; run $b env INF=off node $f; case $b in verify275_saves|verify27566_space|verify274_continue) run $b.off env INF=off STORE=off node $f;; esac; done
# 304: сохранения в IndexedDB. Тесты 275, 275.66 и 274 — в обоих режимах: с базой (их разделы-имитации устройства
# localStorage — квота 5 МБ, подмена Storage.prototype — пропускаются по списку, «skip … » в логе) и с прежним хранилищем
# (STORE=off, всё).
run verify304_storage env INF=off node tools/verify304_storage.js
run verify304_storage.inf node tools/verify304_storage.js
# 294: старые тесты выше — без индекса цен и вклада (INF=off: сравнивают числа между месяцами и с таблицами до 294);
# с индексом — тесты 294 и главные проверки денег, прогноза и времени.
for f in tools/verify294_*.js; do b=$(basename $f .js); [ $b = verify294_lib ] && continue; run $b node $f; done
run verify2942_fx node tools/verify2942_fx.js   # 294.2: реальный курс 25 стран, Сербия, склейка рядов старого сохранения
run verify2943_countries node tools/verify2943_countries.js   # 294.3: уровни стран 2021, долгий рост без обгона, старое сохранение ступенями
# После проверки 294: verify272_business (зерно сценария закреплено) и verify282_lifestyle — и с индексом;
# verify2759_purchases — только INF=off (сравнивает цены машин с таблицей 2024–25 и «1,5 зарплаты» на 2025 год).
for b in verify27514_budget verify27552_money verify2734_money verify27525_housing verify27544_sverka verify276_time verify283_pensions verify272_business verify282_lifestyle; do run $b.inf node tools/$b.js; done
# 275.63: тесты 284–293 (написаны до 294 — сравнивают числа до индекса) — INF=off; 295 и 275.59–275.63 (после 294) —
# с индексом, а тесты денег и ухода 275.61–275.63 — и с индексом, и INF=off.
for b in verify284_health verify286_theatre verify2861_reviews verify287_twins verify288_districts verify289_childhood verify290_prof verify291_pets verify292_concerts verify293_offers; do run $b env INF=off node tools/$b.js; done
for b in verify295_prof verify27559_trips verify27560_continue verify27561_asks verify27562_ivf verify27563_sverka verify296_goals; do run $b.inf node tools/$b.js; done
# 283.1: пенсия работающим — и с индексом, и INF=off.
run verify2831_pensions.inf node tools/verify2831_pensions.js
run verify2831_pensions env INF=off node tools/verify2831_pensions.js
# 297: входящие предложения работы — тест сам гоняет и с индексом, и INF=off.
run verify297_offers node tools/verify297_offers.js
# 298–303 (после 294) — с индексом; 302 и 303 — и INF=off (тесты 299 и 302 внутри сами гоняют деньги и с индексом, и INF=off).
for b in verify298_childhood verify299_jobs verify300_childhood verify301_parents verify302_hours verify303_parents; do run $b.inf node tools/$b.js; done
run verify302_hours env INF=off node tools/verify302_hours.js
run verify303_parents env INF=off node tools/verify303_parents.js
# 307: лагеря — и с индексом, и INF=off.
run verify307_camps.inf node tools/verify307_camps.js
run verify307_camps env INF=off node tools/verify307_camps.js
# 308: кошельки людей — и с индексом, и INF=off (прогноз = факт денег родителя, миграция, ипотека родни).
run verify308_wallets.inf node tools/verify308_wallets.js
run verify308_wallets env INF=off node tools/verify308_wallets.js
# 311: уход за родителями, конец, горе, вина — и с индексом, и INF=off (прогноз = факт после «Нанять помощницу»).
run verify311_elder.inf node tools/verify311_elder.js
run verify311_elder env INF=off node tools/verify311_elder.js
# 313: отзывы на работы героя — с индексом и INF=off.
run verify313_reviews.inf node tools/verify313_reviews.js
run verify313_reviews env INF=off node tools/verify313_reviews.js
# 275.65: противоречивые черты — и с индексом, и INF=off.
run verify27565_traits.inf node tools/verify27565_traits.js
run verify27565_traits env INF=off node tools/verify27565_traits.js
# 275.66: место для жизней (проживает две жизни через игру, несколько минут).
run verify27566_space.inf node tools/verify27566_space.js
# 275.67: сверка №7 — с индексом (INF=off — в цикле verify27*_* выше).
run verify27567_sverka.inf node tools/verify27567_sverka.js
# 275.68: бесшовный наследник — с индексом (INF=off — в цикле verify27*_* выше).
run verify27568_heir.inf node tools/verify27568_heir.js
# 275.69: сверка №8 — открытие жизни после 304, переезд семьи, прогноз jp/de, уход со страницы (INF=off — в цикле verify27*_* выше).
run verify27569_sverka.inf node tools/verify27569_sverka.js
# 275.70: люди и записи — общая память, плановые события каталога, хозяин приглашений, бабушка и дедушка, коллеги (INF=off — в цикле verify27*_* выше).
run verify27570_people.inf node tools/verify27570_people.js
run verify27566_space.inf.off env STORE=off node tools/verify27566_space.js
# 305: ординатура и стажировка, зарплата вакансий и доска, срочные договоры — тест сам гоняет деньги и прогноз и с
# индексом, и INF=off (второй проход — без индекса целиком); стенд безработицы 45–54 без браузера.
run verify305_prof.inf node tools/verify305_prof.js
run verify305_prof env INF=off node tools/verify305_prof.js
run jobs305_bench node tools/jobs305_bench.js 1000
# 275.64: скорость нажатий — сведение отрисовок клика (равенство состояния и экрана, прокрутка).
run verify27564_speed node tools/verify27564_speed.js
# 306: журнал развилок — с индексом (с жизнью до 80), INF=off и STORE=off.
run verify306_forks.inf node tools/verify306_forks.js
run verify306_forks env INF=off LONG=0 node tools/verify306_forks.js
run verify306_forks.store env STORE=off LONG=0 node tools/verify306_forks.js
# 310: эмиграция — признание диплома, места без языка, практика, «что мешает» — с индексом и INF=off.
run verify310_emigr.inf node tools/verify310_emigr.js
run verify310_emigr env INF=off node tools/verify310_emigr.js
# 314: своя цель «накопить сумму» — и с индексом, и INF=off.
run verify314_goal.inf node tools/verify314_goal.js
run verify314_goal env INF=off node tools/verify314_goal.js
# 312: своё дело — закрытия, удары, след закрытия (долг, история работ, прогноз = факт) — и с индексом, и INF=off.
run verify312_biz.inf node tools/verify312_biz.js
run verify312_biz env INF=off node tools/verify312_biz.js
# 315: травма, которая закрывает карьеру — с индексом (с жизнями танцора до 60) и INF=off.
run verify315_injury.inf node tools/verify315_injury.js
run verify315_injury env INF=off LIVES=0 node tools/verify315_injury.js
# 317: труппа театра и программа кинотеатра — и с индексом, и INF=off.
run verify317_troupe.inf node tools/verify317_troupe.js
run verify317_troupe env INF=off node tools/verify317_troupe.js
# 275.73: пачка P1 «Деньги и работа» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27573_money.inf node tools/verify27573_money.js
# 316: романтика — шансы свидания, «давай встречаться» и брака, отказы — с индексом и INF=off.
run verify316_romance.inf node tools/verify316_romance.js
run verify316_romance env INF=off node tools/verify316_romance.js
# 275.71: предложения — окном и пунктом «Ожидают ответа» — и с индексом, и INF=off.
run verify27571_offers.inf node tools/verify27571_offers.js
run verify27571_offers env INF=off node tools/verify27571_offers.js
# 275.73: пачка P1 «Деньги и работа» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27573_money.inf node tools/verify27573_money.js
# 273.8: питомцы — окна-карточки и правила семьи — и с индексом, и INF=off.
run verify2738_pets.inf node tools/verify2738_pets.js
run verify2738_pets env INF=off node tools/verify2738_pets.js
# 273.9: окна привычек карточками, зарисовки «Между делами», лечение не дольше болезни, подробности каталога — с индексом и INF=off.
run verify2739_windows.inf node tools/verify2739_windows.js
run verify2739_windows env INF=off node tools/verify2739_windows.js
# 275.74: импорт «Что в файле», ранние копии, проверяемая копия, жизни вне списка — база с индексом и прежнее хранилище
# (INF=off с базой — в общем цикле verify27*); FIXTURE=снимок прежней сборки — по желанию (как verify304).
run verify27574_saves.inf node tools/verify27574_saves.js
run verify27574_saves.off env INF=off STORE=off node tools/verify27574_saves.js
# 275.75: сверка №9 — время (имя ребёнка, роль), деньги и прогноз, помощь в быту, питомец при расставании, финал 309,
# дубли id, учитель, тексты (INF=off — в общем цикле verify27*).
run verify27575_sverka.inf node tools/verify27575_sverka.js
# 275.75: verify27526_child — и с индексом (запас денег героя теперь от цен страны, не 1e7).
run verify27526_child.inf node tools/verify27526_child.js
# 273.10: окна близких, детей и быта — с индексом (INF=off — в цикле verify27*_* выше).
run verify27310_windows.inf node tools/verify27310_windows.js
# 273.7: окна транспорта, машина при переезде, ремонт по классу — с индексом (INF=off — в цикле verify27*_* выше).
run verify2737_transport.inf node tools/verify2737_transport.js
# 275.76: обязательства, подтверждение отмены, выезд из аренды с уведомлением, отмена учёбы — с индексом (INF=off — в цикле verify27*_* выше).
run verify27576_commit.inf node tools/verify27576_commit.js
# 258.1: ранняя смерть — внешняя составляющая риска, дети с 1 года, причина, продолжение за ребёнка — с индексом и INF=off.
run verify2581_death.inf node tools/verify2581_death.js
run verify2581_death env INF=off node tools/verify2581_death.js
run verify27577_trips.inf node tools/verify27577_trips.js
# 275.78: пачка P1 «Забота и переезды» — диагноз и уход, «Помогать самому», окно переезда, партнёр и дети — с индексом (INF=off — в цикле verify27*_* выше).
run verify27578_care.inf node tools/verify27578_care.js
# 275.79: «Расставание: один выход» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27579_breakup.inf node tools/verify27579_breakup.js
# 275.80: «Брак: законы страны, второй брак, своя свадьба» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27580_marriage.inf node tools/verify27580_marriage.js
# 275.81: «Развод: договорённости и опека» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27581_divorce.inf node tools/verify27581_divorce.js
# 275.82: «Завещание и благотворительность» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27582_will.inf node tools/verify27582_will.js
# 275.83: «Сверка №10» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27583_sverka.inf node tools/verify27583_sverka.js
# 275.84: «Отношения I: свидания и бывшие» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27584_dates.inf node tools/verify27584_dates.js
# 275.85: «Тайное и последствия» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27585_secrets.inf node tools/verify27585_secrets.js
# 275.86: «Отношения II: ссоры и уговоры» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27586_quarrels.inf node tools/verify27586_quarrels.js
# 275.87: «Отношения II: чувства и повторы» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27587_feelings.inf node tools/verify27587_feelings.js
# 275.88: «Открытые отношения и многобрачие» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27588_poly.inf node tools/verify27588_poly.js
# 275.89: «Сверка №12» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27589_sverka.inf node tools/verify27589_sverka.js
# 318: «Навыки профессий» — с индексом и INF=off.
run verify318_skills.inf node tools/verify318_skills.js
run verify318_skills env INF=off node tools/verify318_skills.js
# 319: «Педагогика и практика» — с индексом и INF=off.
run verify319_pedagogy.inf node tools/verify319_pedagogy.js
run verify319_pedagogy env INF=off node tools/verify319_pedagogy.js
run verify320_student.inf node tools/verify320_student.js
run verify320_student env INF=off node tools/verify320_student.js
# 321: «Профессии, шаг 3: как стать … в этой стране» — с индексом и INF=off.
run verify321_paths.inf node tools/verify321_paths.js
run verify321_paths env INF=off node tools/verify321_paths.js
# 322: «Работа после учёбы и виза выпускника» — с индексом и INF=off.
run verify322_grad.inf node tools/verify322_grad.js
run verify322_grad env INF=off node tools/verify322_grad.js
# 278: где сейчас люди — с индексом и INF=off.
run verify278_where.inf node tools/verify278_where.js
run verify278_where env INF=off node tools/verify278_where.js
# 278.1: отъезды, возвращения, переезд родителей — с индексом и INF=off.
run verify2781_returns.inf node tools/verify2781_returns.js
run verify2781_returns env INF=off node tools/verify2781_returns.js
# 323: зеркальность — симметрия глаголов — с индексом и INF=off.
run verify323_mirror.inf node tools/verify323_mirror.js
run verify323_mirror env INF=off node tools/verify323_mirror.js
# 281: болезнь с предупреждением — с индексом и INF=off.
run verify281_illness.inf node tools/verify281_illness.js
run verify281_illness env INF=off node tools/verify281_illness.js
# 349: паспорт стран — дыра без запасного в полной страновой таблице роняет выпуск; «Таблицы стран II» — с индексом и INF=off.
run passport node tools/country_passport.js --check
run verify349_tables.inf node tools/verify349_tables.js
run verify349_tables env INF=off node tools/verify349_tables.js
# 338–347 (без своих строк до 459): забота о пожилых, родня, события семьи, круги общения.
run verify338_elder env INF=off node tools/verify338_elder.js
run verify339_kin env INF=off node tools/verify339_kin.js
run verify340_family env INF=off node tools/verify340_family.js
run verify347_circles env INF=off node tools/verify347_circles.js
# 353: окна-карточки, отмена заявок, «Уволиться в конце месяца» — с индексом и INF=off.
run verify353_windows.inf node tools/verify353_windows.js
run verify353_windows env INF=off node tools/verify353_windows.js
# 350 «Фон жизни», 351 «Что изменилось и почему», 352 «Продолжения событий», 354 «Айдол: Корея» — с индексом и INF=off.
run verify350_background.inf node tools/verify350_background.js
run verify350_background env INF=off node tools/verify350_background.js
run verify351_changes.inf node tools/verify351_changes.js
run verify351_changes env INF=off node tools/verify351_changes.js
run verify352_followups.inf node tools/verify352_followups.js
run verify352_followups env INF=off node tools/verify352_followups.js
run verify354_idol.inf node tools/verify354_idol.js
run verify354_idol env INF=off node tools/verify354_idol.js
run verify367_idol.inf node tools/verify367_idol.js
run verify367_idol env INF=off node tools/verify367_idol.js
# 368 «Профессии, шаг 4 — образование» — с индексом и INF=off.
run verify368_prof.inf node tools/verify368_prof.js
run verify369_world.inf node tools/verify369_world.js
run verify368_prof env INF=off node tools/verify368_prof.js
# 371 «Профессии, шаг 4 — пачка 3» — с индексом и INF=off.
run verify371_prof.inf node tools/verify371_prof.js
run verify371_prof env INF=off node tools/verify371_prof.js
# 275.99: «Сверка №19» — с индексом (INF=off — в цикле verify27*_* выше).
run verify27599_sverka.inf node tools/verify27599_sverka.js
run verify355_catalog env INF=off node tools/verify355_catalog.js
run verify356_registry node tools/verify356_registry.js
run verify357_kz node tools/verify357_kz.js
run verify358_kz node tools/verify358_kz.js
run verify360_kz.inf node tools/verify360_kz.js
run verify360_kz env INF=off node tools/verify360_kz.js
run verify359_wedding.inf node tools/verify359_wedding.js
run verify359_wedding env INF=off node tools/verify359_wedding.js
run verify361_bday.inf node tools/verify361_bday.js
run verify361_bday env INF=off node tools/verify361_bday.js
run verify401_gift.inf node tools/verify401_gift.js
run verify401_gift env INF=off node tools/verify401_gift.js
run verify362_kz.inf node tools/verify362_kz.js
run verify362_kz env INF=off node tools/verify362_kz.js
run verify363_step.inf node tools/verify363_step.js
run verify363_step env INF=off node tools/verify363_step.js
run verify364_sverka.inf node tools/verify364_sverka.js
run verify364_sverka env INF=off node tools/verify364_sverka.js
run verify365_prep.inf node tools/verify365_prep.js
run verify365_prep env INF=off node tools/verify365_prep.js
run passport_new_kz env CC=kz node tools/country_passport.js --check-new
run verify_newcountry_kz env CC=kz REF=ca2696e4 LIVES=ru:0:f,de:18:m,jp:18:f node tools/verify_newcountry.js   # 373: ke (открыта в 372) в сравнении тоже «не готова» (PENDING); жизнь mx с рождения с 369.1 расходится с ca2696e4 полом питомца по кличке — нарочно, поэтому её нет
# 366 «Кения, основа»: данные основы ke (ready:false); паспорт --check-new — дыры только культура Д3 (verify_newcountry §1 — FAIL до Д3; с 372 — ниже)
run verify366_ke.inf node tools/verify366_ke.js
run verify366_ke env INF=off node tools/verify366_ke.js
# 370 «Кения, Д2»: живая страна (праздники, 277m, концерты, частоты имён, интернатура, поиск работы, смертность), ready:false
run verify370_ke.inf node tools/verify370_ke.js
run verify370_ke env INF=off node tools/verify370_ke.js
# 372 «Кения, Д3: культура и открытие»: фильмы, книги, пьесы, артисты, своё дело с театром; ready снят — общий тест новой страны
run verify372_ke.inf node tools/verify372_ke.js
run verify372_ke env INF=off node tools/verify372_ke.js
run passport_new_ke env CC=ke node tools/country_passport.js --check-new
run verify_newcountry_ke env CC=ke REF=c7b208c8 node tools/verify_newcountry.js   # 372: REF — сборка 371 (последняя с ke ready:false)
# 346 «Профессии, шаг 4 — медицина и уход» — с индексом и INF=off (373: раньше в наборе не было).
run verify346_prof.inf node tools/verify346_prof.js
run verify346_prof env INF=off node tools/verify346_prof.js
# 373 «Сверка №22»: проекты коллег шага 4, мастер-класс, студия, «живут одной семьёй», уверенность kz/ke — с индексом и INF=off.
run verify373_sverka.inf node tools/verify373_sverka.js
run verify373_sverka env INF=off node tools/verify373_sverka.js
# 374 «Аргентина, К0 и Д1»: данные основы ar, страна не готова; жизни других стран побайтово — с индексом и INF=off.
run verify374_ar.inf node tools/verify374_ar.js
run verify374_ar env INF=off node tools/verify374_ar.js
# 376 «Аргентина, Д3: культура и открытие»: фильмы, книги, пьесы, артисты, своё дело с театром, частоты имён; ready у ar снят — общий тест новой страны
run verify376_ar.inf node tools/verify376_ar.js
run verify376_ar env INF=off node tools/verify376_ar.js
# 375 «Фон II»: баг прощания 350, лимит зарисовок, свои наборы фраз, мелочи, родня, помощь в быту, дни рождения, перекур, квота приглашений — с индексом и INF=off.
run verify375_fon.inf node tools/verify375_fon.js
run verify375_fon env INF=off node tools/verify375_fon.js
# 377 «Переехать к партнёру»: одна проверка с двух сторон, уведомление 275.76 и переезд к партнёру, другой город прежним путём, расставание, прогноз = факт — с индексом и INF=off.
run verify377_move.inf node tools/verify377_move.js
run verify377_move env INF=off node tools/verify377_move.js
# 378 «Вложения и траты»: окно, цены по зерну мира, автопополнение и вывод, траты из накоплений в старости — прогноз = факт; переезд, наследство, мысли, откат — с индексом и INF=off.
run verify378_invest.inf node tools/verify378_invest.js
run verify378_invest env INF=off node tools/verify378_invest.js
# 379 «Возрастные переломы»: каждый перелом — условия, окно через шлюз, варианты ведут в прежние окна и цели 296, лимиты при показе, мысль-предвестник, черты, финал; без флага — s побайтово (с индексом и INF=off).
run verify379_turn.inf node tools/verify379_turn.js
run verify379_turn env INF=off node tools/verify379_turn.js
# 380 «Сверка №23»: стыки 374–379 — «Деньги — в дело» только без вложений, «Скоро пенсия» со вложениями, «Переехать ближе», продолжение 274 с вложениями и переломами, старое сохранение 376, Аргентина со вложениями — с индексом и INF=off.
run verify380_sverka.inf node tools/verify380_sverka.js
run verify380_sverka env INF=off node tools/verify380_sverka.js
# 382 «Характер решает»: развилку, на которую не ответили к сроку, решает герой — по видам, выбор = подсказка, серые не выбираются, черты, «нет» — как раньше, деньги и прогноз, неделя 276; без флага — s побайтово (с индексом и INF=off).
run verify382_char.inf node tools/verify382_char.js
run verify382_char env INF=off node tools/verify382_char.js
# 381 «Фон III»: страховка хода месяца (всегда), «Приглашение без ответа» и поток приглашений в поездку, варианты одиночных шаблонов, родня, помощь в быту далеко, «Год спустя», окна о жилье, уговор о секции и обещание лагеря — с индексом и INF=off.
run verify381_fon.inf node tools/verify381_fon.js
run verify381_fon env INF=off node tools/verify381_fon.js
# 383 «Мировоззрение»: взгляды в детстве разные у разных стран и семей, брат похож, но не копия; эмиграция тянет к нормам; напряжение с партнёром при расхождении; профиль; смысл и «Почему настроение такое»; старое сохранение и продолжение 274; без флага — s побайтово.
run verify383_view.inf node tools/verify383_view.js
run verify383_view env INF=off node tools/verify383_view.js
# 385 «Свои планы»: без флага — s побайтово; поиск работы сам по цели, выключили — не включает; своё дело — план через полгода, прогноз = факт на 8 мес., отмена; учёба с 16; жить вместе.
run verify385_plans.inf node tools/verify385_plans.js
run verify385_plans env INF=off node tools/verify385_plans.js
# 390 «Семьи с Севера»: доля происхождения в kr, сцены героя-ребёнка и взрослого, деньги посредника = кнопка, шанс = исход, люди вокруг, без флага — s побайтово.
run verify390_nk.inf node tools/verify390_nk.js
run verify390_nk env INF=off node tools/verify390_nk.js
run verify393_oil.inf node tools/verify393_oil.js
run verify393_oil env INF=off node tools/verify393_oil.js
# 403 «Обучение»: движок подсветки, старт «Первые шаги» и «С чего начать», проводник, туры по разделам и плашка «Впервые здесь?»; без флага — s побайтово.
run verify403_learn.inf node tools/verify403_learn.js
run verify403_learn env INF=off node tools/verify403_learn.js
# 404 «Вопросы и проводник»: 40 вопросов в «Найти действие» и «Помощи», проводник кликами до цели, «Как это исправить», «Перейти сразу»; без флага — s побайтово.
run verify404_faq.inf node tools/verify404_faq.js
run verify404_faq env INF=off node tools/verify404_faq.js
# 405 «Обучение по возрастам»: блок «Что теперь можно» в окне возраста и «Новое в N лет», проводник до места, тур «Школа»; без флага — s побайтово.
run verify405_age.inf node tools/verify405_age.js
run verify405_age env INF=off node tools/verify405_age.js
# 406 «Уроки по событиям»
run verify406_events.inf node tools/verify406_events.js
run verify406_events env INF=off node tools/verify406_events.js
# 407 «Вторая волна обучения»: вопросы до 120, туры hub:* и окон, уроки второй волны.
run verify407_learn.inf node tools/verify407_learn.js
run verify407_learn env INF=off node tools/verify407_learn.js
# 408 «Первый час»: «Вы решили сами» — припиской, прайд по стране, деньги к 18 по достатку, ориентация, сцены детства раз за жизнь; экран первого часа.
run verify408_first.inf node tools/verify408_first.js
run verify408_first env INF=off node tools/verify408_first.js
# 388 «Сверка №24»: решения героя 382 не «прямые» для режиссёра, принятое место истекает, ОАЭ — кем рождается герой, пенсия гражданам, транслитерация.
run verify388_sverka.inf node tools/verify388_sverka.js
run verify388_sverka env INF=off node tools/verify388_sverka.js
run passport_new_ar env CC=ar node tools/country_passport.js --check-new
run verify_newcountry_ar env CC=ar REF=48f70e78 node tools/verify_newcountry.js   # REF — сборка 374 (последняя с ar ready:false)
# 384 «ОАЭ, К0 и Д1»: данные основы ae, страна не готова; жизни других стран побайтово — с индексом и INF=off. verify_newcountry ae — после Д3 (паспорт --check-new падает на каталогах культуры).
run verify384_ae.inf node tools/verify384_ae.js
run verify384_ae env INF=off node tools/verify384_ae.js
# 387 «ОАЭ, Д2 и Д3: культура и открытие»: частоты имён, праздники, смертность; фильмы, книги, пьесы, артисты, своё дело с театром; ready у ae снят — общий тест новой страны
run verify387_ae.inf node tools/verify387_ae.js
run verify387_ae env INF=off node tools/verify387_ae.js
run passport_new_ae env CC=ae node tools/country_passport.js --check-new
run verify_newcountry_ae env CC=ae REF=d146637b node tools/verify_newcountry.js   # REF — сборка 384 (последняя с ae ready:false)
# 396 «Филиппины, К0»: ph в реестре с ready:false, язык наготове; жизни других стран побайтово — с индексом и INF=off.
# 396 §2 (жизни против 395.9) — только в своё время: после 395.11 портреты меняют жизни; данные ph проверяет 397 §4
run verify396_ph.inf env ONLY=0,1 node tools/verify396_ph.js
run verify396_ph env ONLY=0,1 INF=off node tools/verify396_ph.js
# 402 «Предложение работы из другой страны»: удалённо из дома (зарплата как 336) и с переездом (разрешение оформляет работодатель — срок и шанс на карточке = исход, отказ — предложение отозвано); карточка не пишет в s; прогноз = факт после выхода; без флага — s побайтово.
run verify402_abroad.inf node tools/verify402_abroad.js
run verify402_abroad env INF=off node tools/verify402_abroad.js
# 397 «Филиппины, Д1: основа»: строки ph во всех таблицах, страна не готова; жизни других стран побайтово — с индексом и INF=off.
run verify397_ph.inf node tools/verify397_ph.js
run verify397_ph env INF=off node tools/verify397_ph.js
# 395.10 «Налог 275.97: решение и прогноз» — с индексом и INF=off.
run verify39510_tax.inf node tools/verify39510_tax.js
run verify39510_tax env INF=off node tools/verify39510_tax.js
# 397.1 «Нет развода»: Филиппины — «Развестись» серая, суд о признании брака недействительным, конец пары без развода; ru/de побайтово.
run verify3971_divorce.inf node tools/verify3971_divorce.js
run verify3971_divorce env INF=off node tools/verify3971_divorce.js
# 398 «Филиппины, Д2: живая страна»: частоты имён, праздники городов и рождественский сезон, смертность по траекториям ph, вкусы; жизни других стран побайтово — с индексом и INF=off.
run verify398_ph.inf node tools/verify398_ph.js
run verify398_ph env INF=off node tools/verify398_ph.js
# 399 «Филиппины, Д3: культура и открытие»: фильмы, книги, пьесы, артисты, своё дело с театром; ready у ph снят — общий тест новой страны
run verify399_ph.inf node tools/verify399_ph.js
run verify399_ph env INF=off node tools/verify399_ph.js
run passport_new_ph env CC=ph node tools/country_passport.js --check-new
run verify_newcountry_ph env CC=ph REF=7a5e15d1 node tools/verify_newcountry.js   # REF — сборка 398 (слияние; последняя с ph ready:false)
# 410 «Родня на заработках»: родня на Филиппинах уезжает по контракту — где сейчас (278), опека прежними механиками, переводы (прогноз = факт), сцены через шлюз; без флага — s побайтово.
run verify410_ofw.inf node tools/verify410_ofw.js
run verify410_ofw env INF=off node tools/verify410_ofw.js
# 400 «Сверка №26»: стыки 389–409 — разрешение по найму ph (402), причина 382 у предложения с переездом, подписи статусов в откате, прогноз = факт в ph ae ar ke kz ru, старые сохранения до 388 и до 403 со всеми флагами, импорт и продолжение 274 — с индексом и INF=off.
run verify400_sverka.inf node tools/verify400_sverka.js
run verify400_sverka env INF=off node tools/verify400_sverka.js
# 411 «Деньги: хвосты»: прогноз видит решения героя 382 (оффер, праздник ребёнка, просьба в долг), прибавка родни и уход за родными в прогнозе, траты родителей на героя-ребёнка, помощь со счётом и «друг просит» через 344, выходное пособие в ОАЭ; без флага — s побайтово.
run verify411_money.inf node tools/verify411_money.js
run verify411_money env INF=off node tools/verify411_money.js
# 414 «Отзывы и об игре»: «Сообщить о проблеме» в «Помощи» и «Об игре», сведения без имён, копия этой жизни, версия на виду, вступление.
run verify414_launch node tools/verify414_launch.js
# 413 «Тихие поздравления»: в «Истории» — только круглые даты, годовщины свадьбы, «Забыли» и первый день рождения партнёра; без флага — s побайтово; доля таких записей за 20 лет — вдвое меньше.
run verify413_quiet.inf node tools/verify413_quiet.js
run verify413_quiet env INF=off node tools/verify413_quiet.js
# 412 «Свои планы II»: герой сам идёт к целям и мечтам — поездка, клуб, язык, питомец, пауза привычки, «чаще видеться», навык, разговор о детях; прогноз = факт; без флага — s побайтово.
run verify412_plans.inf node tools/verify412_plans.js
run verify412_plans env INF=off node tools/verify412_plans.js
# 416 «Жильё на телефоне и праздник на службе»: heroAway416, свой день рождения и праздники не дома, окно аренды на 390 px.
run verify416_windows.inf node tools/verify416_windows.js
run verify416_windows env INF=off node tools/verify416_windows.js
# 415 «Заметное игроку»: переезд семьи — деньги заранее, журнал 306 «Решили взрослые», годовое охлаждение и его причина, питомец родителя дома, одна запись в истории работ, ориентация родителей до 335, тексты, трудовая история, школьные языки при старте с 18, тайские имена; без флага — s побайтово.
run verify415_visible.inf node tools/verify415_visible.js
run verify415_visible env INF=off node tools/verify415_visible.js
# 419 «Наследство — карточкой»: окно дела о наследстве — карточка 273, «Вам достанется» = рост счёта после «Принять свою долю», налог 341, брат героя без семьи — наследник герой.
run verify419_estate.inf node tools/verify419_estate.js
run verify419_estate env INF=off node tools/verify419_estate.js
# 425 «События: хвосты»: E0040/E0036/E0039 по увлечениям, E0020 при висящем оффере, рутина гостей и свиданий, «Вы решили сами», учёба на паузе.
run verify425_events.inf node tools/verify425_events.js
run verify425_events env INF=off node tools/verify425_events.js
# 422 «Уход, семья, языки: хвосты»: непокрытый уход, доверие от ухода при вашем участии, языки детей, Канада — и французский.
run verify422_tails.inf node tools/verify422_tails.js
run verify422_tails env INF=off node tools/verify422_tails.js
# 430 «Айдол после службы»: месяцы службы не старят группу, после службы — без распада до возвращения, пауза кончается сама, починка распада сразу после службы.
run verify430_idol.inf node tools/verify430_idol.js
run verify430_idol env INF=off node tools/verify430_idol.js
# 431 «Родня и отношения: хвосты»: генетический тест, одна мера близости после встречи, родня уезжает за границу, свадьба вместо «живут одной семьёй», «Нет развода»: жильё и финал.
run verify431_kin.inf node tools/verify431_kin.js
run verify431_kin env INF=off node tools/verify431_kin.js
run verify435_trips.inf node tools/verify435_trips.js
run verify435_trips env INF=off node tools/verify435_trips.js
run verify437_culture.inf node tools/verify437_culture.js
run verify437_culture env INF=off node tools/verify437_culture.js
# 445 «Взгляды I»: вера (праздничный стол, свадьба, община), законы страны — подписать, акция с риском задержания, спор за столом, волонтёрство «Общественная инициатива».
run verify445_views.inf node tools/verify445_views.js
run verify445_views env INF=off node tools/verify445_views.js
# 459 «Отношения людей между собой»: s.rel459, ссоры и примирение, окно «Помирить» (§7 — 70 лет жизни).
run verify459_rel.inf node tools/verify459_rel.js
run verify459_rel env INF=off YEARS=40 node tools/verify459_rel.js
# 460 «Кто что знает»: knows460, карточка прячет незнакомое, «Новость о близком» через общих близких.
run verify460_know.inf node tools/verify460_know.js
run verify460_know env INF=off node tools/verify460_know.js
# 417 «Служба: что можно в армии»: onDuty417, невозможное на службе — серым, встречи — написать и созвониться.
run verify417_service.inf node tools/verify417_service.js
run verify417_service env INF=off node tools/verify417_service.js
# 429 «Деньги и жильё: хвосты»: комиссия переводов 410 (налога при продаже жилья нет — решение 23.12), машина и породы с ростом цен, привязка валюты ОАЭ, риски по богатству.
run verify429_money.inf node tools/verify429_money.js
run verify429_money env INF=off node tools/verify429_money.js
# 428 «Работа: хвосты»: творческие заказы — месяцы опыта, смежные направления в зарплате, запись об уходе при переезде, тексты 402, выходное пособие Кореи, Италии и Индии (прогноз = факт), родные на заработках в финале; без флага — s побайтово.
run verify428_work.inf node tools/verify428_work.js
run verify428_work env INF=off node tools/verify428_work.js
# 433 «Тексты: хвосты»: ё, падежи сюжетов старого пула, фамилии частот из пулов, поле «Фамилия», правила text_audit.
run verify433_texts node tools/verify433_texts.js
run verify432_pets.inf node tools/verify432_pets.js
run verify432_pets env INF=off node tools/verify432_pets.js
# 434 «Языки: хвосты»: забывание, язык среды, документы дольше при слабом языке, семейный язык детей.
run verify434_langs.inf node tools/verify434_langs.js
run verify434_langs env INF=off node tools/verify434_langs.js
# 436 «Общий помощник шанса»: chance436, retry436, выровненные подписи.
run verify436_chance node tools/verify436_chance.js
# 421 «Деньги и работа: хвосты»: поездка и повод близкого в прогнозе, фоновый поиск, своё дело в опыт, прибавка за стаж.
run verify421_tails.inf node tools/verify421_tails.js
run verify421_tails env INF=off node tools/verify421_tails.js
# 423 «Мёртвые окна»: preparedGoal и move — в dead395, снимаются при открытии.
run verify423_dead node tools/verify423_dead.js
# 424 «Сохранения и техника: хвосты»: копия одной жизни, подрезка журналов дела, след крупной траты.
run verify424_saves.inf node tools/verify424_saves.js
run verify424_saves env INF=off STORE=off node tools/verify424_saves.js
# 426 «Интерфейс: хвосты»: «Ещё фильтры» и кнопки в «Людях», «Как там живут» в вакансиях, полоса у края панелей.
run verify426_ui node tools/verify426_ui.js
# 427 «Сверка №28»: прогноз выходного пособия с прибавкой за стаж (ae, kr, in), записи мимо лимита, та же организация, банкрот не нанимает, откат 421, тексты 425, справка 391 не пишет, «Финансы» на 390 px.
run verify427_sverka.inf node tools/verify427_sverka.js
run verify427_sverka env INF=off node tools/verify427_sverka.js
run verify439_fork node tools/verify439_fork.js
run verify438_traits node tools/verify438_traits.js
# 440 «Профессии, шаг 4 — сервис».
run verify440_prof node tools/verify440_prof.js
# 441 «Профессии, шаг 4 — рабочие» — с индексом и INF=off.
run verify441_prof.inf node tools/verify441_prof.js
run verify441_prof env INF=off node tools/verify441_prof.js
run verify488_prof.inf node tools/verify488_prof.js
run verify488_prof env INF=off node tools/verify488_prof.js
run verify489_prof.inf node tools/verify489_prof.js
run verify489_prof env INF=off node tools/verify489_prof.js
run verify491_prof.inf node tools/verify491_prof.js
run verify491_prof env INF=off node tools/verify491_prof.js
# 443 «Слава I»: мера известности, внимание по уровню, фанаты, слухи и шум.
run verify443_fame.inf node tools/verify443_fame.js
run verify443_fame env INF=off node tools/verify443_fame.js
# 444 «Слава II»: причина «известность», сцены близких, «уйти в тень», гастроли и съёмки в неделе, выгорание.
run verify444_fame.inf node tools/verify444_fame.js
run verify444_fame env INF=off node tools/verify444_fame.js
# 442 «Сверка №29»: мера известности на длинных жизнях, работодатели сервиса, «Гастроли и съёмки» в «Обязательствах».
run verify442_sverka.inf node tools/verify442_sverka.js
run verify442_sverka env INF=off node tools/verify442_sverka.js
run verify447_care.inf node tools/verify447_care.js
run verify447_care env INF=off node tools/verify447_care.js
# 452 «Дети: своя воля»: просьбы подростка, память ребёнка, взрослые дети, ранний выход из школы.
run verify452_kids.inf node tools/verify452_kids.js
run verify452_kids env INF=off node tools/verify452_kids.js
run verify461_friends.inf node tools/verify461_friends.js
run verify461_friends env INF=off node tools/verify461_friends.js
run verify478_sverka.inf node tools/verify478_sverka.js
run verify478_sverka env INF=off node tools/verify478_sverka.js
run verify481_greet.inf node tools/verify481_greet.js
run verify481_greet env INF=off node tools/verify481_greet.js
run verify480_quiet.inf node tools/verify480_quiet.js
run verify480_quiet env INF=off node tools/verify480_quiet.js
run verify479_sverka.inf node tools/verify479_sverka.js
run verify479_sverka env INF=off node tools/verify479_sverka.js
run verify485_dead.inf node tools/verify485_dead.js
run verify485_dead env INF=off node tools/verify485_dead.js
run verify484_move.inf node tools/verify484_move.js
run verify484_move env INF=off node tools/verify484_move.js
run verify493_views.inf node tools/verify493_views.js
run verify493_views env INF=off node tools/verify493_views.js
# 495 «Сам на заработках»: контракт за границей, деньги (прогноз = факт), где вы, сцены — с индексом и без
run verify495_ofw.inf node tools/verify495_ofw.js
run verify495_ofw env INF=off node tools/verify495_ofw.js
# 446 «Опека»: согласие второго родителя на переезд с детьми, суд, отчим и мачеха — с индексом и без
run verify446_custody.inf node tools/verify446_custody.js
run verify446_custody env INF=off node tools/verify446_custody.js
# 453 «Интерфейс»: «Знакомства», строка города, размер текста, кнопка паузы, «Что нового».
run verify453_ui.inf node tools/verify453_ui.js
run verify453_ui env INF=off node tools/verify453_ui.js
# 455 «Деньги: уровень жизни и цели»: близкие и уровень трат, цели 314, сдача жилья и срочный вклад (прогноз = факт).
run verify455_money.inf node tools/verify455_money.js
run verify455_money env INF=off node tools/verify455_money.js
run verify456_study.inf node tools/verify456_study.js
run verify456_study env INF=off node tools/verify456_study.js
# 474 «Спорт и школы по районам»: спортшкола, просмотр, контракт, школы по районам — с индексом и без
run verify474_sport.inf node tools/verify474_sport.js
run verify474_sport env INF=off node tools/verify474_sport.js
# 476 «Мечты и переломы II»: детская мечта и пересмотр, переломы II на машинерии 379, «А если бы…».
run verify476_dreams.inf node tools/verify476_dreams.js
run verify476_dreams env INF=off node tools/verify476_dreams.js
# 492 «Профессии: искусство, ИТ, медиа» — с индексом и INF=off.
run verify492_prof.inf node tools/verify492_prof.js
run verify492_prof env INF=off node tools/verify492_prof.js
# 501 «Экология и контраст стран»: ось eco 331, впечатления поездки и переезда, бытовые сцены стран — с индексом и INF=off.
run verify501_eco.inf node tools/verify501_eco.js
run verify501_eco env INF=off node tools/verify501_eco.js
# 504 «Найденное животное как история» — с индексом и INF=off.
run verify504_find.inf node tools/verify504_find.js
run verify504_find env INF=off node tools/verify504_find.js
# 507 «Город живёт своей жизнью», 508 «Общая беда».
run verify507_city.inf node tools/verify507_city.js
run verify507_city env INF=off node tools/verify507_city.js
run verify508_crisis.inf node tools/verify508_crisis.js
run verify508_crisis env INF=off node tools/verify508_crisis.js
# 552 «Город II».
run verify552_city.inf node tools/verify552_city.js
run verify552_city env INF=off node tools/verify552_city.js
# 558 «Учёба и занятия II».
run verify558_study.inf node tools/verify558_study.js
run verify558_study env INF=off node tools/verify558_study.js
# 512 «Серый заработок», 513 «Серый заработок: последствия» — с индексом и INF=off.
run verify512_grey.inf node tools/verify512_grey.js
run verify512_grey env INF=off node tools/verify512_grey.js
run verify513_grey.inf node tools/verify513_grey.js
run verify513_grey env INF=off node tools/verify513_grey.js
# 505 «Колледжи по странам», 506 «Колледж → работа и вуз» — с индексом и INF=off.
run verify505_college.inf node tools/verify505_college.js
run verify505_college env INF=off node tools/verify505_college.js
run verify506_college.inf node tools/verify506_college.js
run verify506_college env INF=off node tools/verify506_college.js
# 521 «Интересы и вкусы», 522 «Кино и книги вместе» — с индексом и INF=off.
run verify521_interests.inf node tools/verify521_interests.js
run verify521_interests env INF=off node tools/verify521_interests.js
run verify522_films.inf node tools/verify522_films.js
run verify522_films env INF=off node tools/verify522_films.js
run verify520_care.inf node tools/verify520_care.js
run verify520_care env INF=off node tools/verify520_care.js
run verify525_events.inf node tools/verify525_events.js
run verify525_events env INF=off node tools/verify525_events.js
run verify526_events.inf node tools/verify526_events.js
run verify526_events env INF=off node tools/verify526_events.js
# 523 «Отношения: без обязательств», 524 «Здоровье и смерть людей мира» — с индексом и INF=off.
run verify523_rel.inf node tools/verify523_rel.js
run verify523_rel env INF=off node tools/verify523_rel.js
run verify524_people.inf node tools/verify524_people.js
run verify524_people env INF=off node tools/verify524_people.js
run verify509_album.inf node tools/verify509_album.js
run verify509_album env INF=off node tools/verify509_album.js
run verify510_media.inf node tools/verify510_media.js
run verify510_media env INF=off node tools/verify510_media.js
run verify511_staff.inf node tools/verify511_staff.js
run verify511_staff env INF=off node tools/verify511_staff.js
# 514 «Частые записи», 515 «Частые окна» — с индексом и INF=off.
run verify514_texts.inf node tools/verify514_texts.js
run verify514_texts env INF=off node tools/verify514_texts.js
run verify515_windows.inf node tools/verify515_windows.js
run verify515_windows env INF=off node tools/verify515_windows.js
# 527 «Праздники мигрантской семьи» — с индексом и INF=off.
run verify527_fest.inf node tools/verify527_fest.js
run verify527_fest env INF=off node tools/verify527_fest.js
# 528 «Техника: хвосты» — с индексом и INF=off.
run verify528_tech.inf node tools/verify528_tech.js
run verify528_tech env INF=off node tools/verify528_tech.js
# 529 «Страховки и риски богатства» — с индексом и INF=off.
run verify529_ins.inf node tools/verify529_ins.js
run verify529_ins env INF=off node tools/verify529_ins.js
# 530 «Продолжение за дальнюю родню» — с индексом и INF=off.
run verify530_continue.inf node tools/verify530_continue.js
run verify530_continue env INF=off node tools/verify530_continue.js
run verify531_sverka.inf node tools/verify531_sverka.js
run verify531_sverka env INF=off node tools/verify531_sverka.js
# 533 «Предельный возраст и рейсы» — с индексом и INF=off.
run verify533_prof.inf node tools/verify533_prof.js
run verify533_prof env INF=off node tools/verify533_prof.js
run verify539_diplo.inf node tools/verify539_diplo.js
run verify539_diplo env INF=off node tools/verify539_diplo.js
run verify532_sverka.inf node tools/verify532_sverka.js
run verify532_sverka env INF=off node tools/verify532_sverka.js
run verify557_currency.inf node tools/verify557_currency.js
run verify557_currency env INF=off node tools/verify557_currency.js
# 541 «Интерфейс и техника»: статические проверки (без браузера).
run verify541_tech node tools/verify541_tech.js
# 571 «Новая Зеландия, К0 и Д1» — с индексом и INF=off.
run verify571_nz.inf node tools/verify571_nz.js
run verify571_nz env INF=off node tools/verify571_nz.js
# 579 «Перу, Д2 и Д3: культура и открытие»: Д2, культура, открытие — с индексом и INF=off; verify_newcountry pe — REF 9b4a1cc8 (слияние 570, последняя с pe ready:false).
run verify579_pe.inf node tools/verify579_pe.js
run verify579_pe env INF=off node tools/verify579_pe.js
run verify_newcountry_pe env CC=pe REF=9b4a1cc8 node tools/verify_newcountry.js   # REF — сборка 570 (слияние; последняя с pe ready:false)
# 582 «Нигерия, Д2 и Д3: культура и открытие»: Д2, культура, открытие — с индексом и INF=off; verify_newcountry ng — REF e9eab98c (до открытия Нигерии).
run verify582_ng.inf node tools/verify582_ng.js
run verify582_ng env INF=off node tools/verify582_ng.js
run verify_newcountry_ng env CC=ng REF=e9eab98c node tools/verify_newcountry.js   # REF — 585 до открытия ng
# 597 «Новая Зеландия, Д2 и Д3: культура и открытие»: Д2, культура, открытие — с индексом и INF=off; verify_newcountry nz — REF 73d8086a (596, последняя с nz ready:false).
run verify597_nz.inf node tools/verify597_nz.js
run verify597_nz env INF=off node tools/verify597_nz.js
run verify_newcountry_nz env CC=nz REF=73d8086a node tools/verify_newcountry.js   # REF — 596 до открытия nz
# 599 «Монголия, Д2 и Д3: культура и открытие»: Д2, культура, открытие — с индексом и INF=off; verify_newcountry mn — REF 5d6328bb (597, последняя с mn ready:false).
run verify599_mn.inf node tools/verify599_mn.js
run verify599_mn env INF=off node tools/verify599_mn.js
run verify_newcountry_mn env CC=mn REF=5d6328bb node tools/verify_newcountry.js   # REF — 597 до открытия mn
run bench node tools/save_bench.js 40 3
run audit python3 tools/text_audit.py
echo DONE >> $out/summary.txt
