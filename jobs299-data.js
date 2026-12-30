'use strict';
// 299: «Поиск работы и шансы» — ориентиры из жизни по 25 странам и числа механики (план docs/plans/jobs/plan-0212.md,
// таблица — docs/plans/jobs/jobs-table.js). Цифры — по памяти, порядок величины; уверенность — буквой у seek
// (В — высокая, С — средняя, Н — низкая). Правятся здесь, без кода; jobs299.js читает только эту таблицу.
//  seek  — медиана месяцев поиска у безработного средней квалификации (подходит на 0,6) в обычный год;
//  apps  — откликов на одно предложение [мин, макс] (для справки: игра выводит шанс из seek);
//  net   — доля найма через знакомых [мин, макс] (пока только справка: канал «из круга» — следующей сборкой);
//  promo — доля работников, повышаемых за год [мин, макс] → место выше в компании;
//  raise — обычная индексация, % в год (справка: индексирует инфляция 294);
//  surv  — доля новых фирм, живых через 1/3/5 лет (справка: своё дело — следующей сборкой);
//  uni   — поступление: broad — доля принятых на обычные программы, top — на самые конкурсные; exam — решает один
//          национальный экзамен; retry — принято готовиться год и пересдавать («Год подготовки»);
//  pt, flex — неполная занятость и право просить часы (для сборки «Часы через согласование»);
//  hunt  — частота входящих предложений (справка для 297).
const jobs299={
 nl:{seek:[4,'С'],apps:[12,30],net:[.25,.35],promo:[.06,.1],raise:[2,4],surv:[.88,.7,.6],uni:{broad:.9,top:.3,exam:false,retry:false},pt:.36,flex:{right:'law',since:6,size:10,ans:1,ok:.8},hunt:1},
 rs:{seek:[10,'С'],apps:[25,60],net:[.5,.65],promo:[.04,.07],raise:[6,9],surv:[.8,.55,.4],uni:{broad:.8,top:.25,exam:false,retry:false},pt:.08,flex:{right:'none',since:0,size:0,ans:1,ok:.4},hunt:.5},
 ru:{seek:[4,'С'],apps:[20,50],net:[.45,.6],promo:[.06,.09],raise:[6,9],surv:[.7,.45,.35],uni:{broad:.8,top:.12,exam:true,retry:false},pt:.06,flex:{right:'law',since:0,size:0,ans:1,ok:.7},hunt:.6},
 us:{seek:[2.5,'В'],apps:[30,100],net:[.3,.5],promo:[.08,.12],raise:[3,4],surv:[.8,.62,.49],uni:{broad:.67,top:.05,exam:false,retry:false},pt:.13,flex:{right:'none',since:0,size:0,ans:1,ok:.45},hunt:1},
 br:{seek:[7,'С'],apps:[40,100],net:[.45,.6],promo:[.06,.1],raise:[5,7],surv:[.8,.62,.5],uni:{broad:.9,top:.01,exam:true,retry:true},pt:.2,flex:{right:'none',since:0,size:0,ans:1,ok:.4},hunt:.7},
 jp:{seek:[4,'С'],apps:[15,40],net:[.2,.35],promo:[.04,.07],raise:[1.5,2.5],surv:[.93,.82,.7],uni:{broad:.9,top:.12,exam:true,retry:true},pt:.25,flex:{right:'law',since:0,size:0,ans:1,ok:.6},hunt:.6},
 fr:{seek:[7,'С'],apps:[25,60],net:[.3,.4],promo:[.05,.08],raise:[2,3],surv:[.9,.72,.58],uni:{broad:.9,top:.12,exam:false,retry:false},pt:.17,flex:{right:'req',since:0,size:0,ans:2,ok:.6},hunt:.8},
 es:{seek:[8,'С'],apps:[40,90],net:[.4,.55],promo:[.04,.07],raise:[1.5,3],surv:[.8,.6,.45],uni:{broad:.9,top:.08,exam:true,retry:false},pt:.13,flex:{right:'law',since:0,size:0,ans:1,ok:.75},hunt:.7},
 de:{seek:[5,'С'],apps:[15,35],net:[.3,.4],promo:[.05,.08],raise:[2.5,4],surv:[.85,.65,.5],uni:{broad:.9,top:.2,exam:false,retry:false},pt:.28,flex:{right:'law',since:6,size:15,ans:1,ok:.65},hunt:.9},
 uk:{seek:[3,'С'],apps:[25,60],net:[.25,.35],promo:[.08,.12],raise:[3,4],surv:[.92,.6,.38],uni:{broad:.72,top:.15,exam:false,retry:false},pt:.22,flex:{right:'law',since:0,size:0,ans:2,ok:.65},hunt:1},
 ca:{seek:[3,'С'],apps:[25,70],net:[.3,.45],promo:[.08,.1],raise:[3,3.5],surv:[.82,.62,.5],uni:{broad:.75,top:.3,exam:false,retry:false},pt:.18,flex:{right:'req',since:0,size:0,ans:1,ok:.5},hunt:1},
 kr:{seek:[4,'С'],apps:[30,100],net:[.25,.4],promo:[.06,.09],raise:[3,4.5],surv:[.65,.45,.33],uni:{broad:.95,top:.03,exam:true,retry:true},pt:.15,flex:{right:'law',since:6,size:0,ans:1,ok:.55},hunt:.7},
 cn:{seek:[4,'Н'],apps:[30,100],net:[.35,.5],promo:[.1,.15],raise:[5,8],surv:[.7,.4,.25],uni:{broad:.45,top:.025,exam:true,retry:true},pt:.1,flex:{right:'none',since:0,size:0,ans:1,ok:.3},hunt:.7},
 mx:{seek:[3,'Н'],apps:[25,70],net:[.5,.65],promo:[.06,.09],raise:[4.5,6],surv:[.65,.45,.35],uni:{broad:.4,top:.1,exam:true,retry:false},pt:.25,flex:{right:'none',since:0,size:0,ans:1,ok:.4},hunt:.6},
 it:{seek:[10,'С'],apps:[40,100],net:[.45,.6],promo:[.03,.06],raise:[1,2],surv:[.85,.65,.52],uni:{broad:.9,top:.18,exam:false,retry:false},pt:.18,flex:{right:'law',since:0,size:0,ans:1,ok:.6},hunt:.6},
 au:{seek:[3,'С'],apps:[25,60],net:[.3,.4],promo:[.08,.12],raise:[3,4],surv:[.85,.65,.55],uni:{broad:.85,top:.5,exam:false,retry:false},pt:.31,flex:{right:'law',since:12,size:0,ans:1,ok:.7},hunt:1},
 tr:{seek:[6,'С'],apps:[40,100],net:[.5,.65],promo:[.06,.1],raise:[20,50],surv:[.8,.55,.4],uni:{broad:.7,top:.03,exam:true,retry:true},pt:.1,flex:{right:'req',since:0,size:0,ans:1,ok:.45},hunt:.5},
 za:{seek:[18,'С'],apps:[80,250],net:[.5,.65],promo:[.05,.08],raise:[5,6.5],surv:[.65,.4,.25],uni:{broad:.2,top:.03,exam:true,retry:true},pt:.12,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.5},
 th:{seek:[3,'Н'],apps:[20,50],net:[.5,.65],promo:[.06,.1],raise:[4,5],surv:[.75,.5,.35],uni:{broad:.7,top:.1,exam:true,retry:false},pt:.1,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.4},
 no:{seek:[3.5,'С'],apps:[10,25],net:[.3,.4],promo:[.06,.09],raise:[3,4],surv:[.88,.7,.58],uni:{broad:.75,top:.1,exam:false,retry:false},pt:.17,flex:{right:'law',since:0,size:0,ans:1,ok:.6},hunt:.9},
 in:{seek:[6,'Н'],apps:[80,250],net:[.55,.7],promo:[.1,.15],raise:[8,10],surv:[.75,.5,.35],uni:{broad:.6,top:.013,exam:true,retry:true},pt:.1,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.5},
 id:{seek:[5,'Н'],apps:[40,100],net:[.55,.7],promo:[.06,.1],raise:[6,8],surv:[.75,.5,.35],uni:{broad:.6,top:.07,exam:true,retry:false},pt:.3,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.4},
 eg:{seek:[12,'Н'],apps:[60,150],net:[.65,.8],promo:[.04,.07],raise:[10,20],surv:[.7,.45,.3],uni:{broad:.8,top:.05,exam:true,retry:true},pt:.1,flex:{right:'none',since:0,size:0,ans:1,ok:.3},hunt:.4},
 ma:{seek:[12,'Н'],apps:[60,150],net:[.6,.75],promo:[.03,.06],raise:[3,5],surv:[.7,.45,.3],uni:{broad:.95,top:.1,exam:true,retry:false},pt:.1,flex:{right:'none',since:0,size:0,ans:1,ok:.3},hunt:.4},
 pl:{seek:[4,'Н'],apps:[20,50],net:[.4,.55],promo:[.06,.09],raise:[5,8],surv:[.8,.55,.42],uni:{broad:.85,top:.18,exam:true,retry:false},pt:.06,flex:{right:'req',since:0,size:0,ans:1,ok:.55},hunt:.7},
 kz:{seek:[4,'С'],apps:[20,50],net:[.55,.7],promo:[.06,.09],raise:[8,15],surv:[.7,.45,.35],uni:{broad:.8,top:.1,exam:true,retry:true},pt:.05,flex:{right:'req',since:0,size:0,ans:1,ok:.6},hunt:.6},ke:{seek:[6,'С'] /* 370: было 12 (как Египет): игра считает только формальный рынок, как у других стран; при 12 у 18–24-летних в Найроби без работы 74–86% (проба jobs305_lives, 8 жизней до 40), при 6 — 61%, как Индия (С) */,apps:[60,200],net:[.65,.75],promo:[.05,.08],raise:[6,10],surv:[.65,.4,.25],uni:{broad:.4,top:.05,exam:true,retry:true},pt:.08,flex:{right:'none',since:0,size:0,ans:1,ok:.4},hunt:.5}, /* 358: Казахстан — безработица 4,9% (БНС 2021); ЕНТ можно пересдавать */
 ar:{seek:[4,'Н'],apps:[30,80],net:[.5,.65],promo:[.06,.09],raise:[20,40],surv:[.7,.45,.35],uni:{broad:.9,top:.05,exam:false,retry:true},pt:.2,flex:{right:'none',since:0,size:0,ans:1,ok:.4},hunt:.6}, /* 374 */
 ae:{seek:[3,'Н'],apps:[40,100],net:[.55,.7],promo:[.07,.1],raise:[3,6],surv:[.85,.55,.4],uni:{broad:.85,top:.1,exam:false,retry:true},pt:.05,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:1.2}, /* 384 */
 ph:{seek:[5,'Н'],apps:[30,80],net:[.6,.75],promo:[.06,.1],raise:[5,7],surv:[.75,.5,.35],uni:{broad:.75,top:.08,exam:true,retry:false},pt:.15,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.6} /* 397 */,
 pe:{seek:[5,'С'],apps:[30,70],net:[.65,.75],promo:[.06,.09],raise:[4,8],surv:[.75,.5,.35],uni:{broad:.7,top:.06,exam:true,retry:true},pt:.1,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.7}, /* 570 */
 ng:{seek:[8,'С'],apps:[60,200],net:[.8,.85],promo:[.05,.08],raise:[5,10],surv:[.7,.45,.3],uni:{broad:.4,top:.05,exam:true,retry:true},pt:.05,flex:{right:'none',since:0,size:0,ans:1,ok:.3},hunt:.8}, /* 569: C: формальную работу ищут долго и через знакомых; проба поиска — Д2 */
 jm:{seek:[7,'С'],apps:[50,150],net:[.75,.85],promo:[.05,.08],raise:[4,8],surv:[.7,.45,.35],uni:{broad:.5,top:.1,exam:true,retry:true},pt:.08,flex:{right:'none',since:0,size:0,ans:1,ok:.3},hunt:.7}, /* 572: C: формальную работу ищут долго и через знакомых; проба поиска — Д2 */
 mn:{"seek": [5, "С"], "apps": [20, 50], "net": [0.65, 0.8], "promo": [0.06, 0.09], "raise": [8, 15], "surv": [0.7, 0.45, 0.35], "uni": {"broad": 0.85, "top": 0.1, "exam": true, "retry": true}, "pt": 0.04, "flex": {"right": "req", "since": 0, "size": 0, "ans": 1, "ok": 0.6}, "hunt": 0.6} /* 573: C */,
 nz:{seek:[3,'С'],apps:[25,60],net:[.3,.4],promo:[.08,.12],raise:[3,4],surv:[.85,.65,.55],uni:{broad:.85,top:.5,exam:false,retry:false},pt:.31,flex:{right:'law',since:12,size:0,ans:1,ok:.7},hunt:1}, /* 571: копия au, C */
 sg:{seek:[3,'С'],apps:[30,60],net:[.4,.6],promo:[.08,.12],raise:[3,6],surv:[.8,.6,.45],uni:{broad:.6,top:.2,exam:true,retry:false},pt:.1,flex:{right:'req',since:0,size:0,ans:2,ok:.5},hunt:.9} /* 580: оценка (C); гибкий график — по просьбе, правила 2024 года */,
 tz:{seek:[6,'С'],apps:[60,200],net:[.65,.75],promo:[.05,.08],raise:[6,10],surv:[.65,.4,.25],uni:{broad:.4,top:.05,exam:true,retry:true},pt:.08,flex:{right:'none',since:0,size:0,ans:1,ok:.4},hunt:.5} /* 581: C: как ke (seek 6 — формальный рынок, проба 370) */,
 np:{seek:[6,'Н'],apps:[50,150],net:[.6,.75],promo:[.08,.12],raise:[8,10],surv:[.7,.45,.3],uni:{broad:.7,top:.05,exam:true,retry:true},pt:.08,flex:{right:'none',since:0,size:0,ans:1,ok:.35},hunt:.5} /* 583: C */
};

// Числа механики. mult — общий регулятор (решение владелицы 04.12): 1 — медиана поиска как в стране; 0,7 — на треть
// короче везде, 1,3 — длиннее.
const jobs299Cfg={
 mult:1,
 // Фоновый поиск: раз в cycle месяцев до k откликов, пока у героя меньше k живых откликов; руками — не больше k сразу.
 cycle:2,k:3,
 // Первый отклик фоновый поиск шлёт в конце первого месяца: предложение — через lag + cycle·(c+1) мес. после начала.
 lag:1,
 // Входящие предложения 297 без работы (2% в месяц, следующее — не раньше 24 мес.) × собеседование по ним (≈ 0,75): тоже конец поиска, в подборе — постоянной частотой;
 // база подобрана с ними, иначе в странах с долгим поиском медиана в игре выходит на треть короче (za 12 вместо 18).
 inbound:.015,
 // «Подходите» (jobEligibility16) = fitRef — средняя квалификация, для неё и подобран шанс страны.
 fitRef:.6,
 // Собеседование: a + b × «подходите», в пределах lo…hi. Резюме — в пределах pr.
 pi:{a:.2,b:.35,lo:.2,hi:.8},pr:{lo:.02,hi:.85},
 // Рекомендация знакомого: ×2 к резюме.
 ref:2,
 // Перерыв в работе: первые free месяцев — без следа, дальше −per за месяц, не больше max.
 gap:{free:3,per:.03,max:.45},
 // Короткие работы (меньше months мес.) за последние years лет: −per за каждую, не больше max.
 short:{months:6,years:3,per:.03,max:.09},
 // Возраст: с from лет −per за год, не больше max.
 age:{from:45,per:.02,max:.4},
 // «Устали искать»: каждые per отказа подряд (за window мес.) — +1 и настроение −1; до max; −step к резюме за пункт;
 // месяц без поиска снимает decay; предложение — всё.
 burn:{per:3,window:4,max:6,step:.04,decay:2},
 // Перерыв, усталость и короткие работы вместе режут резюме не больше чем вдвое (иначе «хвост» поиска — годы).
 floor:.5,
 // Настроение: отказ после собеседования −1 (черты: невозмутимый ×0,5, оптимист ×0,75, тревожный ×1,5, пессимист и
 // чувствительный ×1,25).
 mood:{interview:-1,burn:-1},
 // Вуз: отказ −3; где экзамен раз в год (решение владелицы 04.12: kr, cn, jp) — −6.
 uniMood:{base:-3,once:-6,onceCc:['kr','cn','jp']},
 // Поступление: на программах уровня bachelor/master/phd. Отбор вуза 35…83 → доля от broad к top страны (степень pow);
 // оценки и подготовка — множитель (в пределах fit), не ниже lo, не выше hi. У магистратуры и аспирантуры свой
 // прибавок отбора (+5/+10) не считается, а «самый конкурсный» уровень не ниже topFloor.
 uni:{sel:[35,48],pow:1.5,fit:[.5,1.5],lo:.01,hi:.95,levels:['bachelor','master','phd'],levelAdd:{master:5,phd:10},topFloor:{master:.12,phd:.08},
  // Стипендия: где решает экзамен — +0,1 при оценках от 85.
  grant:{grades:85,add:.1}},
 // «Год подготовки» к пересдаче (страны uni.retry): 12 мес. по 6 ч/нед., цена — доля годовых расходов страны (8% в месяц
 // от месячных расходов = 0,08 годовых), потом бонус к оценкам при заявке в этом направлении на 24 мес.
 prep:{months:12,hours:6,price:.08,bonus:8,keep:24},
 // Повышение: место выше открывается в году с шансом promo страны (середина вилки) × размер × ступень; при результатах
 // от perf — ×boost. Разговор о прибавке — +5…+8% (часть — +5%); инициатива руководителя — не каждый год.
 // promo — доля всех работников; среди тех, у кого прошёл срок ступени и есть результаты, место бывает чаще (scale).
 slot:{scale:3,size:{small:.7,medium:1,large:1.3},rank:[1,1,.8,.5,.3],perf:70,boost:1.5},
 raise:{full:1.08,part:1.05,init:{base:.25,perf:60,per:.005,lo:.1,hi:.45,gain:[.03,.06]}},
 // След отказа в разговоре: отношения с руководителем и настроение; две неудачи за months — входящие ×hunt на keep мес.
 refuse:{manager:-3,mood:-2,months:18,hunt:1.5,keep:6},
 // Кастинг и творческие заявки: база, навык, качество, работы портфолио; насыщенность рынка страны — (1 − hunt) × sat.
 cast:{base:.10,skill:.003,quality:.002,works:.02,maxWorks:3,sat:.1,lo:.05,hi:.6,mood:-1}
};

// Слова. Причина отказа после собеседования — по зерну жизни, из того, чего не хватило (опыт, навык), иначе общая.
const jobs299Texts={
 why:{
  exp:['Ждали человека с опытом побольше.','Выбрали кандидата, который уже делал такую работу.'],
  skill:['Ждали более сильных навыков.','Задание на собеседовании оказалось сложнее, чем хотелось.'],
  other:['Взяли внутреннего кандидата.','Место закрыли до конца отбора.','Не сошлись в ожиданиях по деньгам.','Выбрали того, кого кто-то рекомендовал.']
 },
 tired:'Вы устали искать: резюме выходят суше, чем могли бы.',
 tiredLog:'Поиск выматывает',
 tiredLogText:'Отказы идут один за другим. Перерыв в поиске помогает собраться.',
 uniOnce:'Экзамен бывает раз в год — следующая попытка через год.',
 prepLabel:'Год подготовки',
 prepDone:'Год подготовки позади',
 slotWhy:'Пока нет места выше',
 slotNote:'в компании нет открытого места на ступень выше',
 refuseHunt:'Две неудачи подряд — вы стали внимательнее смотреть по сторонам.',
 limit:'Три отклика уже ждут ответа',
 limitWhen:'когда придёт хотя бы один ответ',
 limitInv:'Ответьте на приглашения на собеседование',
 limitInvWhen:'три отклика уже в работе, новый — после ответа',
 helpsRef:'Рекомендация знакомого: резюме проходит вдвое чаще.',
 refMenu:'Полгода в этой стране ваше резюме будут замечать вдвое чаще.',
 portfolio:'Законченные работы своего профиля ({L}) повышают шанс оффера.',
 prepNote:'деньги при отмене не возвращаются',
 dropTitle:'Выйти на работу дешевле?'
};
