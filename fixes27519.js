'use strict';
// Сборка 275.19 «Как стать родителями». Подключается после fixes2757.js, перед windows273.js.
//
// Было: окно «Стать родителем» (parenthood65.js) у всех одно — «Зачатие с партнёром», «ЭКО / донорская помощь»,
// «Усыновление · в том числе самостоятельно» и вступление «Зачатие, ЭКО и усыновление доступны напрямую. Совместная
// подготовка — добровольный год до отдельного решения, а не обязательный квест.» Паре из двух мужчин предлагалось зачатие,
// законы стран не учитывались.
// Стало: пути — по составу (пол героя и партнёра или один герой) и закону страны на текущий год:
//  • мужчина и женщина — зачатие, ЭКО, усыновление (кнопки и окна прежние, тексты без «игровых коэффициентов»);
//  • две женщины — донорское ЭКО («ЭКО / донорская помощь»): кто вынашивает — выбор, ребёнок родной выносившей; вторая
//    мама по закону страны (сразу в свидетельстве, через усыновление или никак); усыновление вдвоём, где можно;
//  • двое мужчин — суррогатное материнство с донором яйцеклетки (кто отец по крови — выбор), дома, где законно, иначе за
//    границей с ценой поездок; усыновление вдвоём, где можно;
//  • одна женщина — донорское ЭКО; один мужчина — суррогатное материнство; усыновление одним — где разрешено.
// Запрещённый путь — серая кнопка с причиной («В Японии суррогатное материнство не разрешено — можно за границей»).
// Числа на кнопках и в карточке — из quote-функций, по которым потом списываются деньги и ставится срок.
// Ребёнок рождается обычным путём (relationships.js: s.familyLife.birth → person() с ролью ребёнка → childBirthIdentity166):
// в древе оба партнёра (parentId + роль), по крови — birth49.parents = [выносившая / отец по крови], отметка origin27519.
// Сохранения: новое — только s.parent27519 (повтор программы) и поля у задачи 'parent27519' и у s.familyLife.birth.
// Начатые до сборки ЭКО и зачатие (задача 'fertility') идут прежним путём outcomes.js.

const fixesBase27519={reproductionMenu65,adoptionMenu65,fertilityMenu,fertilityBusy,finishTask,autonomousMonth,menu65};

// ---------- Законы: таблица по 25 странам ----------
// Каждое поле — шаги [год, значение]: значение действует с этого года; до первого шага — «нет». Будущее (после 2026) —
// как в 2026, пока «Новости страны» не допишут шаг (parentLaw27519[cc].adopt.pair.push([2031,true]) и т. п.).
// surr — суррогатное материнство для состава: mf — пара мужчины и женщины, mm — пара мужчин, m — один мужчина;
//   'commercial' — за плату, 'altruistic' — без оплаты услуги, только расходы суррогатной матери; нет шага — запрещено.
// adopt.pair — усыновление парой одного пола; adopt.m / adopt.f — одним мужчиной / одной женщиной (пара мужчины и
//   женщины усыновляет везде; в Египте и Марокко это кафала — опека без усыновления, kafala:true).
// donor.f — донорское ЭКО одной женщине, donor.ff — паре женщин; co — вторая мама (и второй отец) ребёнка пары
//   одного пола: 'joint' — сразу в свидетельстве, 'adopt' — через усыновление ребёнка партнёра, нет шага — никак.
// abroad.surr / abroad.donor — наказуемо даже за границей. order — родителей при суррогатном материнстве дома
//   записывает суд после родов (parental / parentage order: Великобритания, Канада, Австралия). foreign — суррогатные программы принимают иностранцев
//   (США, Канада, Мексика); foreignDonor — донорское ЭКО для иностранок (Испания, США).
// Сверено по знаниям на 2025–2026 без интернета; «?» в комментарии — где не уверены.
const Y27519=1900; // «всегда» для нашего времени
const parentLaw27519={
 // Нидерланды: суррогатное — только без оплаты; с ЭКО — в одной больнице, по медицинским показаниям женщины (?), пары
 // мужчин едут за границу. Вторая мама — в свидетельстве с 2014 года, до того — усыновление (с 2001).
 nl:{surr:{mf:[[1990,'altruistic']]},adopt:{pair:[[2001,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1980,true]],ff:[[1980,true]]},co:[[2001,'adopt'],[2014,'joint']]},
 // Сербия: суррогатное запрещено (новый Гражданский кодекс с альтруистическим не принят), однополые пары не признаются;
 // одной женщине ЭКО с донором — по закону 2017 года (?).
 rs:{adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2017,true]]}},
 // Россия: суррогатное за плату — парам мужчины и женщины и одиноким женщинам; одиноким мужчинам закон его не даёт (в
 // 2010–2022 были лишь отдельные решения судов — не основание). Однополым парам усыновлять нельзя; одной женщине ЭКО с донором можно — пара
 // женщин идёт в клинику как одна женщина.
 ru:{surr:{mf:[[1995,'commercial']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1993,true]]}},
 // США: по штатам; за плату — в большинстве (Калифорния и др.), для всех составов; усыновление парами одного пола — по
 // всей стране с 2016 года; две мамы в свидетельстве — с 2017 (Pavan v. Smith).
 us:{foreign:true,foreignDonor:true,surr:{mf:[[1985,'commercial']],mm:[[2000,'commercial']],m:[[2000,'commercial']]},
  adopt:{pair:[[2016,true]],m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[1980,true]],ff:[[1990,true]]},co:[[1995,'adopt'],[2017,'joint']]},
 // Бразилия: суррогатное — только без оплаты, вынашивает родственница (правила CFM); парам одного пола и одиноким — с 2013.
 br:{surr:{mf:[[1992,'altruistic']],mm:[[2013,'altruistic']],m:[[2013,'altruistic']]},adopt:{pair:[[2010,true]],m:[[1990,true]],f:[[1990,true]]},
  donor:{f:[[1992,true]],ff:[[2013,true]]},co:[[2011,'adopt'],[2017,'joint']]},
 // Япония: суррогатное не разрешено (правила общества акушеров), донорская сперма — только супругам; специальное
 // усыновление — только супругам, одиноким — нет (?). Партнёрский сертификат прав родителя не даёт.
 jp:{},
 // Франция: суррогатное запрещено (за границей — не наказывают); ЭКО для всех женщин — с 2021, вторая мама — с 2021 сразу.
 fr:{adopt:{pair:[[2013,true]],m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2021,true]],ff:[[2021,true]]},co:[[2013,'adopt'],[2021,'joint']]},
 // Испания: суррогатное недействительно (с 2025 рождённых за границей почти не регистрируют); ЭКО одной женщине — с 1988.
 es:{foreignDonor:true,adopt:{pair:[[2005,true]],m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[1988,true]],ff:[[2006,true]]},
  co:[[2005,'adopt'],[2007,'joint']]},
 // Германия: суррогатное и донорская яйцеклетка запрещены; вторая мама — только через усыновление (реформа не принята).
 de:{adopt:{pair:[[2017,true]],m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2018,true]],ff:[[2018,true]]},co:[[2005,'adopt']]},
 // Великобритания: без оплаты, расходы суррогатной матери; парам мужчин — с 2010, одиноким — с 2019 (parental order).
 uk:{order:true,surr:{mf:[[1985,'altruistic']],mm:[[2010,'altruistic']],m:[[2019,'altruistic']]},adopt:{pair:[[2005,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1991,true]],ff:[[1991,true]]},co:[[2005,'adopt'],[2009,'joint']]},
 // Канада: без оплаты (AHRA 2004), для всех составов и иностранцев.
 ca:{foreign:true,order:true,surr:{mf:[[2004,'altruistic']],mm:[[2004,'altruistic']],m:[[2004,'altruistic']]},adopt:{pair:[[2000,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1990,true]],ff:[[1995,true]]},co:[[1995,'adopt'],[2016,'joint']]},
 // Южная Корея: суррогатное не урегулировано (за плату — нельзя), одиноким женщинам донорская сперма — нет (правила
 // общества акушеров); усыновлять одному — с 2007 (?).
 kr:{adopt:{m:[[2007,true]],f:[[2007,true]]}},
 // Китай: суррогатное запрещено (2001), ЭКО — только супругам; одному усыновлять можно (закон 1992, с 30 лет).
 cn:{adopt:{m:[[1992,true]],f:[[1992,true]]}},
 // Мексика: по штатам (Табаско — с 1997, Синалоа), Верховный суд 2021 — нельзя отказывать парам одного пола и иностранцам (?).
 mx:{foreign:true,surr:{mf:[[1997,'commercial']],mm:[[2021,'commercial']],m:[[2021,'commercial']]},adopt:{pair:[[2016,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[2000,true]],ff:[[2010,true]]},co:[[2016,'adopt'],[2019,'joint']]},
 // Италия: суррогатное запрещено, с ноября 2024 — и за границей; ЭКО — только парам мужчины и женщины; вторая мама —
 // через суд (с 2016), с 2025 — по решению Конституционного суда сразу (?); одиноким — международное усыновление с 2025 (?).
 it:{abroad:{surr:[[2024,true]]},adopt:{m:[[2025,true]],f:[[2025,true]]},co:[[2016,'adopt'],[2025,'joint']]},
 // Австралия: только без оплаты (по штатам, для всех составов); за плату за границей в NSW, QLD, ACT наказуемо (не
 // учитываем: зависит от штата).
 au:{order:true,surr:{mf:[[2010,'altruistic']],mm:[[2010,'altruistic']],m:[[2010,'altruistic']]},adopt:{pair:[[2018,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1995,true]],ff:[[2000,true]]},co:[[2008,'joint']]},
 // Турция: суррогатное и донорские клетки запрещены, с 2010 — и за границей; одному усыновлять можно (с 30 лет).
 tr:{abroad:{donor:[[2010,true]],surr:[[2010,true]]},adopt:{m:[[2002,true]],f:[[2002,true]]}},
 // ЮАР: без оплаты, по решению суда, для всех составов (Children's Act, с 2010).
 za:{surr:{mf:[[2010,'altruistic']],mm:[[2010,'altruistic']],m:[[2010,'altruistic']]},adopt:{pair:[[2002,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1990,true]],ff:[[2006,true]]},co:[[2002,'adopt'],[2010,'joint']]},
 // Таиланд: суррогатное — только супругам мужчине и женщине (2015); с 2025 брак для всех и усыновление парам; закон о
 // репродукции для пар одного пола ещё не поправлен (?).
 th:{surr:{mf:[[2015,'altruistic']]},adopt:{pair:[[2025,true]],m:[[1979,true]],f:[[1979,true]]}},
 // Норвегия: суррогатное запрещено; ЭКО паре женщин — с 2009, одной женщине — с 2020.
 no:{adopt:{pair:[[2009,true]],m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2020,true]],ff:[[2009,true]]},co:[[2002,'adopt'],[2009,'joint']]},
 // Индия: за плату до 2021, теперь только без оплаты и только супругам-индийцам; парам мужчин и одиноким — нет с 2013.
 // Одинокий мужчина усыновляет только мальчика (CARA, с 2015). ЭКО одной женщине можно (ART Act 2021).
 in:{surr:{mf:[[2002,'commercial'],[2021,'altruistic']],mm:[[2002,'commercial'],[2013,'none']],m:[[2002,'commercial'],[2013,'none']]},
  adopt:{m:[[2015,true]],f:[[Y27519,true]]},donor:{f:[[2005,true]]}},
 // Индонезия: суррогатное и донорские клетки запрещены; одному усыновлять — в исключительных случаях (?).
 id:{adopt:{m:[[2007,true]],f:[[2007,true]]}},
 // Египет: усыновления нет — кафала; одинокой женщине — с 2020 (?); суррогатное и доноры запрещены.
 eg:{kafala:true,adopt:{f:[[2020,true]]}},
 // Марокко: кафала (закон 2002), одинокой женщине можно; суррогатное запрещено законом 2019.
 ma:{kafala:true,adopt:{f:[[2002,true]]}},
 // Польша: суррогатное не разрешено; донорское ЭКО одной женщине — запрещено законом 2015.
 pl:{adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[1990,true],[2015,false]]}},
 kz:{surr:{mf:[[2004,'commercial']],f:[[2011,'commercial']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2004,true]]}},ke:{surr:{mf:[[2000,'commercial']],f:[[2000,'commercial']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2000,true]]}}, /* 358: Закон о репродуктивных правах 2004; КоБС 2011 гл. 7 — суррогатное по договору (С) */
 ar:{surr:{mf:[[2010,'altruistic']],mm:[[2015,'altruistic']],m:[[2015,'altruistic']]},adopt:{pair:[[2010,true]],m:[[1997,true]],f:[[1997,true]]},donor:{f:[[2013,true]],ff:[[2013,true]]},co:[[2010,'joint']]}, /* 374 */
 ae:{kafala:true}, /* 384 */
 ph:{adopt:{m:[[1998,true]],f:[[1998,true]]}} /* 397 */,
 pe:{surr:{mf:[[1997,'altruistic']]},adopt:{m:[[1990,true]],f:[[1990,true]]},donor:{f:[[1997,true]]}}, /* 570 */
 ng:{surr:{mf:[[2000,'none']],f:[[2000,'none']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2000,true]]}}, /* 569: C: закона о суррогатном материнстве нет, на деле — серая зона (в игре — нет); усыновление — по закону штата; донорские клетки в клиниках ЭКО Лагоса есть */
 jm:{surr:{mf:[[2000,'none']],f:[[2000,'none']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2000,true]]}}, /* 572: C: закона о суррогатном материнстве нет (в игре — нет); усыновление одному — можно; донорские клетки в клиниках Кингстона есть */
 mn:{surr:{mf:[[1990,'none']],f:[[1990,'none']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2011,true]]}} /* 573: C */,
 nz:{order:true,surr:{mf:[[2004,'altruistic']],mm:[[2004,'altruistic']],m:[[2004,'altruistic']]},adopt:{pair:[[2013,true]],m:[[Y27519,true]],f:[[Y27519,true]]},
  donor:{f:[[1995,true]],ff:[[2005,true]]},co:[[2013,'joint']]}, /* 571: HART Act 2004 — только альтруистическое суррогатное материнство; усыновление парами одного пола — с 2013 (A/B) */
 sg:{adopt:{m:[[1990,true]],f:[[1990,true]]}} /* 580: суррогатное материнство не разрешено; ЭКО — только супругам */,
 tz:{surr:{mf:[[2000,'none']],f:[[2000,'none']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2000,true]]}} /* 581: C: закона о суррогатном материнстве нет; усыновление — по Law of the Child Act 2009 */,
 np:{surr:{mf:[[1990,'none']],f:[[1990,'none']]},adopt:{m:[[Y27519,true]],f:[[Y27519,true]]},donor:{f:[[2020,true]]}} /* 583: C */
};
// Страна без строки — самый строгий вариант: только усыновление парой мужчины и женщины.
function step27519(list,year,def){let v=def;for(const [y,x] of list||[])if(year>=y)v=x;return v;}
function law27519(cc=s.country,year=s.year){
 const t=parentLaw27519[cc]||{};
 return {cc,year,foreign:!!t.foreign,foreignDonor:!!t.foreignDonor,kafala:!!t.kafala,order:!!t.order,
  surr:{mf:step27519(t.surr?.mf,year,'none'),mm:step27519(t.surr?.mm,year,'none'),m:step27519(t.surr?.m,year,'none')},
  adoptPair:!!step27519(t.adopt?.pair,year,false),adoptM:!!step27519(t.adopt?.m,year,false),adoptF:!!step27519(t.adopt?.f,year,false),
  donorF:!!step27519(t.donor?.f,year,false),donorFF:!!step27519(t.donor?.ff,year,false),
  co:step27519(t.co,year,'none'),banSurr:!!step27519(t.abroad?.surr,year,false),banDonor:!!step27519(t.abroad?.donor,year,false)};
}

// ---------- Страны: названия, регион, цены ----------
const where27519={nl:['Нидерланды','в Нидерландах'],rs:['Сербия','в Сербии'],ru:['Россия','в России'],us:['США','в США'],
 br:['Бразилия','в Бразилии'],jp:['Япония','в Японии'],fr:['Франция','во Франции'],es:['Испания','в Испании'],de:['Германия','в Германии'],
 uk:['Великобритания','в Великобритании'],ca:['Канада','в Канаде'],kr:['Южная Корея','в Южной Корее'],cn:['Китай','в Китае'],
 mx:['Мексика','в Мексике'],it:['Италия','в Италии'],au:['Австралия','в Австралии'],tr:['Турция','в Турции'],za:['ЮАР','в ЮАР'],
 th:['Таиланд','в Таиланде'],no:['Норвегия','в Норвегии'],in:['Индия','в Индии'],id:['Индонезия','в Индонезии'],eg:['Египет','в Египте'],
 ma:['Марокко','в Марокко'],pl:['Польша','в Польше'],
 kz:['Казахстан','в Казахстане'],ke:['Кения','в Кении'],
 ar:['Аргентина','в Аргентине'], /* 374 */
 ae:['ОАЭ','в ОАЭ'], /* 384 */
 ph:['Филиппины','на Филиппинах'], /* 397 */
 pe:['Перу','в Перу'], /* 570 */
 ng:['Нигерия','в Нигерии'], /* 569: A */
 jm:['Ямайка','на Ямайке'], /* 572: A */
 mn:['Монголия','в Монголии'], /* 573: A */
 nz:['Новая Зеландия','в Новой Зеландии'], /* 571 */
 sg:['Сингапур','в Сингапуре'] /* 580 */,
 tz:['Танзания','в Танзании'] /* 581: A */,
 np:['Непал','в Непале'] /* 583: A */
};
function in27519(cc){return where27519[cc]?.[1]||'в '+(countries[cc]?.name||cc);}
function In27519(cc){const t=in27519(cc);return t.charAt(0).toUpperCase()+t.slice(1);}
const region27519={us:'am',ca:'am',mx:'am',br:'am',za:'af',eg:'af',ma:'af',jp:'as',kr:'as',cn:'as',th:'as',in:'as',id:'as',au:'as',kz:'as'/* 364: Казахстан — дальний перелёт до клиник Испании, США, Канады, Мексики (Алматы — Мадрид ≈ 6 тыс. км; C) */,ke:'af',/* 366: Кения — ближайшие клиники в регионе Африки (ЮАР) */
 ar:'am', /* 374 */
 ae:'as', /* 384 */
 ph:'as', /* 397 */
 pe:'am', /* 570 */
 ng:'af', /* 569: A */
 jm:'am', /* 572: C: регион клиник — Америка */
 mn:'as', /* 573: A */
 nz:'as', /* 571: по образцу au, C */
 sg:'as' /* 580 */,
 tz:'af' /* 581: A */,
 np:'as' /* 583: A */
};
// Деньги игры — в валюте страны по курсу economy97 (евро 2021 года).
function fx27519(cc){const e=typeof economy97!=='undefined'&&economy97.countries?.[cc]?.fx;return e||(typeof fxRates86!=='undefined'&&fxRates86[cc])||1;}
function eur27519(x,cc=s.country){return Math.round(x*fx27519(cc));}
// Суррогатная программа (евро 2021): агентство, суррогатная мать или её расходы, донор яйцеклетки, ЭКО, юристы;
// месяцев — подбор и перенос эмбриона до подтверждённой беременности.
const surrCost27519={us:[120000,6],ca:[65000,10],mx:[55000,4],uk:[45000,12],br:[20000,6],za:[35000,8],au:[55000,12],
 nl:[25000,12],ru:[35000,4],in:[15000,8],th:[30000,6]};
// Донорское ЭКО за границей (евро 2021): цикл с донорской спермой в частной клинике.
const donorCost27519={es:6500,us:16000};
const surrDest27519=['us','ca','mx'],donorDest27519=['es','us'];
// Поездки (евро 2021 на человека туда и обратно): в своей части света — 500, в другую — 1400. Суррогатное: две поездки
// (договор и роды) и шесть недель жилья у роддома, пока оформляют документы; ЭКО: одна поездка и две недели.
function travel27519(dest,people,via){
 const far=(region27519[s.country]||'eu')!==(region27519[dest]||'eu'),flight=far?1400:500;
 return via==='surrogacy'?people*flight*2+5000:people*flight+1200;
}

// ---------- Состав и согласие ----------
function pair27519(){
 ensureRelations();
 const p=currentPartner()||null,me=s.gender==='f'?'f':'m';
 if(!p)return {kind:me,p:null,me};
 return {kind:p.gender===me?(me==='f'?'ff':'mm'):'mf',p,me};
}
function consent27519(p){return !!p&&(p.childrenWish==='yes'||!!p.childConsent&&p.childrenWish!=='no');}
function she27519(p,f,m){return p?.gender==='f'?f:m;}
function plural27519(n,a,b,c){const x=Math.abs(n)%100,y=x%10;return x>10&&x<20?c:y===1?a:y>=2&&y<=4?b:c;}
function when27519(months){
 const t=s.clock.ticks+months;
 if(typeof inMonth273==='function')try{return 'примерно '+inMonth273(t);}catch(e){}
 return 'примерно через '+months+' мес.';
}
function z27519(){return s.parent27519??={serial:0,retry:null};}
function age27519(id){return id==='player'?s.age:living(id)?.age??99;}
function health27519(id){const h=id==='player'?s.health:living(id)?.health;return Number.isFinite(h)?h:70;}
function nameOf27519(id){return id==='player'?'вы':living(id)?.name||'';}
// Общие причины, по которым путь сейчас недоступен (возраст, согласие, другая страна, уже ждёте ребёнка).
function common27519(x,minAge=18){
 if(s.dead)return 'Жизнь закончилась';
 if(s.age<minAge)return 'С '+minAge+(minAge%10===1&&minAge%100!==11?' года':' лет'); /* 275.30: «С 21 года» */
 if(fertilityBusy())return s.familyLife?.birth?(s.familyLife.birth.method==='adoption'?'Вы уже ждёте ребёнка из детского дома':'Вы уже ждёте ребёнка'):'Попытка уже идёт';
 if(x.p){
  if(x.p.age<18)return x.p.name+' ещё нет 18';
  if(x.p.country!==s.country)return x.p.name+' сейчас живёт в другой стране';
  if(!consent27519(x.p))return x.p.name+' пока не '+she27519(x.p,'готова','готов')+' к ребёнку';
 }
 return '';
}

// ---------- Суррогатное материнство (пара мужчин, один мужчина) ----------
function surrHome27519(x,law=law27519()){return law.surr[x.kind]||'none';}
// Можно ли программу в стране dest для этого состава: '' — можно, иначе причина.
function surrWhy27519(x,dest){
 const home=law27519(),comp=x.kind==='mm'?'mm':'m';
 if(dest===s.country){
  if(home.surr[comp]!=='none'&&surrCost27519[dest])return '';
  return In27519(dest)+' суррогатное материнство '+(x.kind==='mm'?'для пары мужчин ':'одному мужчине ')+'не разрешено'+(home.banSurr?'':' — можно за границей');
 }
 if(home.banSurr)return In27519(s.country)+' за суррогатное материнство наказывают, даже если ребёнок родился за границей';
 const d=law27519(dest);
 if(!d.foreign||d.surr[comp]==='none'||!surrCost27519[dest])return In27519(dest)+' программы для иностранцев '+(x.kind==='mm'?'парам мужчин':'одиноким мужчинам')+' не ведут';
 return '';
}
function surrQuote27519(x,dest,bio='player'){
 const [base,months]=surrCost27519[dest]||[120000,6],z=z27519(),retry=!!(z.retry&&z.retry.dest===dest&&z.retry.until>=s.clock.ticks);
 const program=base*(retry?.4:1),travel=dest===s.country?0:travel27519(dest,x.kind==='mm'?2:1,'surrogacy');
 const cost=eur27519(program)+eur27519(travel);
 return {dest,bio,program:eur27519(program),travel:eur27519(travel),cost,months,pregnancy:9,total:months+9,retry,
  chance:age27519(bio)>50?.6:.7,type:law27519(dest).surr[x.kind==='mm'?'mm':'m']};
}
function surrDests27519(){return [s.country,...surrDest27519.filter(d=>d!==s.country)];}
// Главный вариант: дома, если можно; иначе самый дешёвый за границей.
function surrBest27519(x){
 if(!surrWhy27519(x,s.country))return surrQuote27519(x,s.country,draft27519.bio||'player');
 const ok=surrDests27519().filter(d=>!surrWhy27519(x,d));
 return ok.map(d=>surrQuote27519(x,d,draft27519.bio||'player')).sort((a,b)=>a.cost-b.cost)[0]||null;
}
let draft27519={};
function surrogacyMenu27519(){
 const x=pair27519();
 if(x.kind!=='mm'&&x.kind!=='m')return reproductionMenu65();
 if(x.kind==='mm'&&draft27519.bio!=='player'&&draft27519.bio!==x.p.id)draft27519.bio='player';
 if(x.kind==='m')draft27519.bio='player';
 const bio=draft27519.bio,why=common27519(x),law=law27519(),homeType=surrHome27519({kind:x.kind==='mm'?'mm':'m'},law);
 const other=x.kind==='mm'?x.p.name:'';
 const intro=(x.kind==='mm'?'Ребёнка выносит суррогатная мать, яйцеклетку даёт донор. Отец по крови — '+(bio==='player'?'вы':other)+'.':
  'Ребёнка выносит суррогатная мать, яйцеклетку даёт донор, отец по крови — вы.')+' ';
 const lawText=homeType==='commercial'?In27519(s.country)+' это законная платная услуга: агентство подбирает суррогатную мать и донора.':
  homeType==='altruistic'?In27519(s.country)+' суррогатной матери не платят за саму услугу, только её расходы, — найти её непросто, ждать дольше.':
  law.banSurr?In27519(s.country)+' суррогатное материнство запрещено, и за программу за границей тоже наказывают.':
  In27519(s.country)+' суррогатное материнство не разрешено — семьи едут за границу: в США, Канаду, Мексику.';
 const dests=surrDests27519();
 const opts=[];
 if(x.kind==='mm')for(const id of ['player',x.p.id])opts.push({label:'Отец по крови — '+(id==='player'?'вы':x.p.name),hint:bio===id?'выбрано':(id==='player'?'ваш возраст — ':'возраст — ')+(typeof years==='function'?years(age27519(id)):age27519(id)),
  fn:()=>{draft27519.bio=id;surrogacyMenu27519();}});
 for(const d of dests){
  const w=why||surrWhy27519(x,d),q=surrQuote27519(x,d,bio),short=!w&&expenseAvailable231()<q.cost;
  opts.push({label:'Начать программу · '+in27519(d),disabled:!!w||short,why:w||(short?'Не хватает денег: нужно '+money(q.cost):''),
   hint:w?'':money(q.cost)+' · ребёнок '+when27519(q.total)+' · шанс '+Math.round(q.chance*100)+'%',
   fn:()=>startSurrogacy27519(d)});
 }
 opts.push({label:'Назад',fn:reproductionMenu65});
 const best=surrBest27519(x);
 if(typeof nextCard273!=='undefined')nextCard273={kind:'surrogacy27519',area:'Семья',title:'Суррогатное материнство',h2:'hide',build:()=>{
  const card={rows:[],need:[],more:[],main:[/^Начать программу · /],settings:[/^Отец по крови — /],foot:[/^Назад$/],text:false};
  card.rows.push({label:'Получите',value:x.kind==='mm'?'ребёнка, родного по крови '+(bio==='player'?'вам':'не вам, а партнёру')+(bio==='player'?'':' — '+other):'ребёнка, родного вам по крови'});
  if(best){
   card.rows.push({label:'Цена',value:money(best.cost)+' · '+in27519(best.dest),note:best.travel?'программа '+money(best.program)+' и поездки '+money(best.travel):best.retry?'повторная программа — дешевле':''});
   card.rows.push({label:'Срок',value:'ребёнок '+when27519(best.total),note:'подбор и перенос эмбриона — '+best.months+' мес., беременность — 9 мес.'});
   card.chance={label:'Шанс',p:best.chance,note:'беременность с первой программы; если не получится, повторная — 40% цены в течение двух лет'};
   if(x.kind==='mm')card.rows.push({label:'Второй отец',value:second27519(x,best.dest).value,note:second27519(x,best.dest).note});
  }
  if(why)card.need.push({text:why,short:why});
  else if(best&&expenseAvailable231()<best.cost)card.need.push({text:'Нужно '+money(best.cost),when:'на счёте '+money(Math.max(0,expenseAvailable231())),short:'не хватает денег'});
  card.more.push({title:'Как это устроено',text:intro+lawText});
  card.moreHint='закон и как устроено';
  return card;
 }};
 try{show('Суррогатное материнство',intro+lawText,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function startSurrogacy27519(dest){
 const x=pair27519();
 if(x.kind!=='mm'&&x.kind!=='m')return false;
 const bio=x.kind==='mm'&&draft27519.bio===x.p.id?x.p.id:'player';
 if(common27519(x)||surrWhy27519(x,dest))return false;
 const q=surrQuote27519(x,dest,bio);
 if(expenseAvailable231()<q.cost||!spend231(q.cost,'Суррогатное материнство'))return false;
 const z=z27519();z.retry=null;
 s.clock.tasks.push({id:'parent27519-'+(++z.serial)+'-'+s.clock.ticks,kind:'parent27519',via:'surrogacy',comp:x.kind,dest,bio,carrier:null,
  parentId:x.p?.id||null,probability:q.chance,country:s.country,duration:q.months,progress:0,hours:0,cost:q.cost,
  label:'Суррогатное материнство · '+(where27519[dest]?.[0]||dest)});
 const who=x.p?'Вы и '+x.p.name+' подписали':'Вы подписали';
 log('Программа суррогатного материнства',who+' договор '+(dest===s.country?'с агентством':'с агентством '+in27519(dest))+'. Донор яйцеклетки выбран, отец по крови — '+nameOf27519(bio)+'. '+
  'Подбор суррогатной матери и перенос эмбриона займут около '+q.months+' мес. Оплачено '+money(q.cost)+(q.travel?', из них поездки — '+money(q.travel):'')+'.','Семья',true);
 return true;
}

// ---------- Донорское ЭКО (две женщины, одна женщина) ----------
function donorHomeOk27519(x,law=law27519()){return x.kind==='ff'?(law.donorFF||law.donorF):law.donorF;}
function donorWhy27519(x,dest,carrier){
 const home=law27519();
 if(dest===s.country){
  if(donorHomeOk27519(x,home))return '';
  return In27519(s.country)+' донорское ЭКО '+(x.kind==='ff'?'паре женщин':'одной женщине')+' не делают'+(home.banDonor?'':' — можно за границей');
 }
 if(home.banDonor)return In27519(s.country)+' донорские клетки запрещены, в том числе за границей';
 const d=law27519(dest);
 if(!d.foreignDonor||!(x.kind==='ff'?d.donorFF:d.donorF))return In27519(dest)+' иностранок без мужа не принимают';
 return '';
}
function donorChance27519(carrier){
 const age=age27519(carrier),base=age<35?.45:age<40?.3:.15; // как ЭКО в conceptionChance (outcomes.js), по возрасту выносившей
 return Math.max(.04,Math.min(.55,base*(.65+health27519(carrier)/285)));
}
function donorQuote27519(x,dest,carrier='player'){
 const home=dest===s.country;
 const clinic=home?Math.round(c().cost*.12):eur27519(donorCost27519[dest]||16000),travel=home?0:eur27519(travel27519(dest,x.kind==='ff'?2:1,'donor'));
 return {dest,carrier,clinic,travel,cost:clinic+travel,months:3,pregnancy:9,total:12,chance:donorChance27519(carrier)};
}
function donorDests27519(){return [s.country,...donorDest27519.filter(d=>d!==s.country)];}
function donorMenu27519(){
 const x=pair27519();
 if(x.kind!=='ff'&&x.kind!=='f')return reproductionMenu65();
 if(x.kind==='ff'&&draft27519.carrier!=='player'&&draft27519.carrier!==x.p.id)draft27519.carrier=s.age>=45&&x.p.age<45?x.p.id:'player';
 if(x.kind==='f')draft27519.carrier='player';
 const carrier=draft27519.carrier,law=law27519(),why=common27519(x)||(age27519(carrier)>=45?(carrier==='player'?'Вам':x.p.name+' —')+' уже 45 и больше: клиники не берут':'');
 const other=x.p?.name||'';
 let intro='Сперму даёт анонимный донор из банка. Ребёнок будет родным '+(x.kind==='ff'?'той из вас, кто его выносит, — '+(carrier==='player'?'вам':other)+'.':'вам.');
 if(x.kind==='ff'){
  const co=law.co;
  intro+=' '+(co==='joint'?In27519(s.country)+' вторую маму записывают в свидетельство о рождении сразу.':
   co==='adopt'?In27519(s.country)+' вторая мама становится мамой по документам через усыновление ребёнка партнёрши — суд, около полугода.':
   In27519(s.country)+' у ребёнка по документам будет одна мама — та, что родила; '+(carrier==='player'?other+' по документам будет':'вы по документам будете')+' без прав родителя.');
  if(!law.donorFF&&law.donorF)intro+=' '+In27519(s.country)+' пару женщин в клиники не принимают — идёт та, кто будет вынашивать, как одна женщина.';
 }
 const opts=[];
 if(x.kind==='ff')for(const id of ['player',x.p.id])opts.push({label:id==='player'?'Вынашиваете вы':'Вынашивает '+x.p.name,
  hint:carrier===id?'выбрано':(id==='player'?'вам ':'ей ')+(typeof years==='function'?years(age27519(id)):age27519(id))+' · шанс '+Math.round(donorChance27519(id)*100)+'%',
  fn:()=>{draft27519.carrier=id;donorMenu27519();}});
 for(const d of donorDests27519()){
  const w=why||donorWhy27519(x,d,carrier),q=donorQuote27519(x,d,carrier),short=!w&&expenseAvailable231()<q.cost;
  if(d!==s.country&&donorHomeOk27519(x,law))continue; // дома можно — за границу не зовём
  opts.push({label:'Начать цикл · '+in27519(d),disabled:!!w||short,why:w||(short?'Не хватает денег: нужно '+money(q.cost):''),
   hint:w?'':money(q.cost)+' · ответ через 3 мес. · шанс '+Math.round(q.chance*100)+'%',fn:()=>startDonor27519(d)});
 }
 opts.push({label:'Назад',fn:reproductionMenu65});
 const ok=donorDests27519().filter(d=>!donorWhy27519(x,d,carrier)&&(d===s.country||!donorHomeOk27519(x,law))),best=ok.map(d=>donorQuote27519(x,d,carrier)).sort((a,b)=>a.cost-b.cost)[0];
 if(typeof nextCard273!=='undefined')nextCard273={kind:'donor27519',area:'Семья',title:'Донорское ЭКО',h2:'hide',build:()=>{
  const card={rows:[],need:[],more:[],main:[/^Начать цикл · /],settings:[/^Вынашива/],foot:[/^Назад$/],text:false};
  card.rows.push({label:'Получите',value:'ребёнка, родного '+(carrier==='player'?'вам':'партнёрше — '+other)});
  if(best){
   card.rows.push({label:'Цена',value:money(best.cost)+' за цикл · '+in27519(best.dest),note:best.travel?'клиника '+money(best.clinic)+' и поездка '+money(best.travel):'не получится — деньги не вернутся'});
   card.rows.push({label:'Срок',value:'ответ '+when27519(best.months),note:'если получится, ребёнок — '+when27519(best.total).replace(/^примерно /,'')});
   card.chance={label:'Шанс',p:best.chance,note:'беременность с одного цикла'};
   if(x.kind==='ff')card.rows.push({label:'Вторая мама',value:second27519(x,best.dest).value,note:second27519(x,best.dest).note});
  }
  if(why)card.need.push({text:why,short:why});
  else if(best&&expenseAvailable231()<best.cost)card.need.push({text:'Нужно '+money(best.cost),when:'на счёте '+money(Math.max(0,expenseAvailable231())),short:'не хватает денег'});
  card.more.push({title:'Как это устроено',text:intro});
  card.moreHint='закон и как устроено';
  return card;
 }};
 try{show('Донорское ЭКО',intro,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function startDonor27519(dest){
 const x=pair27519();
 if(x.kind!=='ff'&&x.kind!=='f')return false;
 const carrier=x.kind==='ff'&&draft27519.carrier===x.p.id?x.p.id:'player';
 if(common27519(x)||age27519(carrier)>=45||donorWhy27519(x,dest,carrier))return false;
 const q=donorQuote27519(x,dest,carrier);
 if(expenseAvailable231()<q.cost||!spend231(q.cost,'Донорское ЭКО'))return false;
 const z=z27519();
 s.clock.tasks.push({id:'parent27519-'+(++z.serial)+'-'+s.clock.ticks,kind:'parent27519',via:'donor',comp:x.kind,dest,bio:carrier,carrier,
  parentId:x.p?.id||null,probability:q.chance,country:s.country,duration:q.months,progress:0,hours:carrier==='player'?3:0,cost:q.cost,
  label:'Донорское ЭКО'+(dest===s.country?'':' · '+(where27519[dest]?.[0]||dest))});
 log('Донорское ЭКО',(x.p?'Вы и '+x.p.name+' выбрали донора':'Вы выбрали донора')+(dest===s.country?' в клинике.':' в клинике '+in27519(dest)+'.')+(x.p?(carrier==='player'?' Вынашиваете вы.':' Вынашивает '+x.p.name+'.'):'')+' '+
  'Ответ — '+when27519(q.months)+'. Оплачено '+money(q.cost)+'.','Семья',true);
 return true;
}

// ---------- Усыновление ----------
function adoptQuote27519(){return {cost:c().cost*.1,months:12};} // как прежнее adoptionMenu65 (parenthood65.js)
function adoptWhy27519(x,mode){
 const law=law27519(),w=common27519(mode==='single'?{...x,p:null}:x,21); // самостоятельно — без согласия партнёра
 if(w)return w;
 if(mode==='pair'){
  if(x.kind==='mf')return '';
  return law.adoptPair?'':In27519(s.country)+(law.kafala?' нет усыновления, а кафалу паре одного пола не дают':' однополой паре усыновить ребёнка нельзя');
 }
 const ok=s.gender==='f'?law.adoptF:law.adoptM;
 if(x.kind==='mf'||ok)return '';
 return In27519(s.country)+(law.kafala?' кафалу '+(s.gender==='f'?'одной женщине':'одному мужчине')+' не дают':' '+(s.gender==='f'?'одной женщине':'одному мужчине')+' усыновить ребёнка нельзя');
}
function adoptionMenu27519(){
 ensureRelations();
 const x=pair27519(),law=law27519(),q=adoptQuote27519();
 const text=(law.kafala?In27519(s.country)+' ребёнка не усыновляют, а берут под опеку — кафалу: он растёт в семье как свой. ':
  'Детей из детских домов ждут в семьях: проверки, школа приёмных родителей, знакомство. ')+'Обычно на это уходит около года.'+
  (x.p&&x.kind!=='mf'&&law.adoptPair?' '+In27519(s.country)+' пара одного пола усыновляет вдвоём.':'');
 const opts=[];
 if(x.p){
  const w=adoptWhy27519(x,'pair'),short=!w&&expenseAvailable231()<q.cost;
  opts.push({label:'Подать заявку вдвоём · '+money(q.cost),hidden:s.age<18,disabled:!!w||short,why:w||(short?'Не хватает денег':''),
   hint:x.p.name+' · ребёнок '+when27519(q.months),fn:()=>startAdoption27519('pair')});
 }
 if(!x.p||x.kind==='mf'){
  const w=adoptWhy27519(x,'single'),short=!w&&expenseAvailable231()<q.cost;
  opts.push({label:'Подать заявку самостоятельно · '+money(q.cost),hidden:s.age<21,disabled:!!w||short,why:w||(short?'Не хватает денег':''),
   hint:'ребёнок '+when27519(q.months),fn:()=>startAdoption27519('single')});
 }
 opts.push({label:'Назад',fn:reproductionMenu65});
 show('Усыновление',text,opts);
}
function startAdoption27519(mode){
 const x=pair27519(),q=adoptQuote27519();
 if(adoptWhy27519(x,mode)||(mode==='pair'&&!x.p)||expenseAvailable231()<q.cost)return false;
 if(!spend231(q.cost,'Усыновление'))return false;
 ensureRelations();
 s.familyLife.birth={parentId:mode==='pair'?x.p.id:null,method:'adoption',due:s.clock.ticks+q.months,via27519:'adoption'};
 const law=law27519();
 log('Заявка на усыновление',(mode==='pair'?'Вы и '+x.p.name+' подали':'Вы подали')+' документы'+(law.kafala?' на кафалу':'')+'. Впереди проверки, школа приёмных родителей и первое знакомство; ребёнок будет дома '+when27519(q.months)+'.','Родительство',true);
 if(typeof parentPrepMonth65==='function')parentPrepMonth65();
 return true;
}

// ---------- Главное окно ----------
// Что видно на кнопке пути: цена, срок, шанс — или причина.
function waysText27519(x=pair27519()){
 return {mf:'зачатие, ЭКО или усыновление',ff:'донорское ЭКО или усыновление',mm:'суррогатное материнство или усыновление',
  f:'донорское ЭКО или усыновление',m:'суррогатное материнство или усыновление'}[x.kind];
}
function paths27519(x=pair27519()){
 const out=[],law=law27519(),adoptLabel=x.p&&x.kind!=='mf'?'Усыновление вдвоём':'Усыновление · в том числе самостоятельно';
 if(x.kind==='mf'){
  const p=x.p,natural=conceptionChance('natural',p),ivf=conceptionChance('ivf',p);
  out.push({id:'natural',label:'Зачатие с партнёром',hint:'шанс за месяц — '+Math.round(natural*100)+'%',fn:()=>fertilityMenu('natural')});
  out.push({id:'ivf',label:'ЭКО / донорская помощь',hint:money(c().cost*.12*(typeof costW2943==='function'?costW2943():1))/* 294.3 */+' за цикл · 3 мес. · шанс '+Math.round(ivf*100)+'%',fn:()=>fertilityMenu('ivf')});
 }
 if(x.kind==='ff'||x.kind==='f'){
  const old=x.kind==='f'?s.age>=45:s.age>=45&&age27519(x.p.id)>=45;
  const w=common27519(x)||(old?(x.kind==='f'?'Вам уже 45 и больше: клиники не берут':'Вам обеим уже 45 и больше: клиники не берут'):''),home=donorHomeOk27519(x,law),any=donorDests27519().some(d=>!donorWhy27519(x,d,'player'));
  // Шанс — у той, кто может вынашивать (до 45): у игрока, иначе у партнёрши.
  const carrier=x.kind==='ff'&&!old&&s.age>=45?x.p.id:'player',only=carrier!=='player'?'вынашивать может только '+x.p.name+' · ':'';
  const best=donorDests27519().filter(d=>!donorWhy27519(x,d,carrier)&&(d===s.country||!home)).map(d=>donorQuote27519(x,d,carrier)).sort((a,b)=>a.cost-b.cost)[0];
  const reason=w||(!any?donorWhy27519(x,s.country,'player').replace(/ — можно за границей$/,'')+(law.banDonor?'':', а за границей иностранок не принимают'):'');
  out.push({id:'donor',label:'ЭКО / донорская помощь',disabled:!!reason,why:reason,
   hint:reason?'':only+(home?'':'дома нельзя — '+in27519(best.dest)+' · ')+money(best.cost)+' за цикл · шанс '+Math.round(best.chance*100)+'%',fn:donorMenu27519});
 }
 if(x.kind==='mm'||x.kind==='m'){
  const w=common27519(x),best=surrBest27519(x);
  const reason=w||(!best?surrWhy27519(x,s.country).replace(/ — можно за границей$/,'')+(law.banSurr?', и за границей тоже наказывают':''):'');
  out.push({id:'surrogacy',label:'Суррогатное материнство',disabled:!!reason,why:reason,
   hint:reason?'':(best.dest===s.country?'':'дома нельзя — '+in27519(best.dest)+' · ')+'от '+money(best.cost)+' · ребёнок '+when27519(best.total),fn:surrogacyMenu27519});
 }
 {
  const mode=x.p?'pair':'single',w=x.kind==='mf'?common27519(x,21):adoptWhy27519(x,mode),q=adoptQuote27519();
  out.push({id:'adoption',label:adoptLabel,disabled:!!w&&x.kind!=='mf',why:x.kind==='mf'?'':w,hint:w&&x.kind!=='mf'?'':money(q.cost)+' · около года',fn:adoptionMenu65});
 }
 return out;
}
reproductionMenu65=function(){
 ensureRelations();
 const x=pair27519(),p=x.p;
 let text=p?'Вы и '+p.name+' думаете о ребёнке. Для вас двоих есть такие пути:':'Вы думаете о ребёнке — пока без пары. Есть такие пути:';
 if(s.age<18)text='О своих детях думать рано: это с 18 лет.';
 else if(p&&p.country!==s.country)text+=' '+p.name+' сейчас живёт в другой стране — вдвоём начать можно, когда будете рядом.';
 else if(p&&!consent27519(p))text+=' '+p.name+' пока не '+she27519(p,'готова','готов')+' к ребёнку — без согласия начать нельзя.';
 const opts=paths27519(x).map(o=>s.age<18?{...o,disabled:true,why:'С 18 лет',hint:''}:o);
 if(p)opts.push({label:'Подготовка к родительству',hint:'год, чтобы обсудить бюджет, жильё и уход',fn:prepMenu65});
 if(x.kind==='mf')opts.push({label:s.familyLife.contraception?'Контрацепция: используется':'Контрацепция: не используется',fn:()=>{s.familyLife.contraception=!s.familyLife.contraception;save();reproductionMenu65();}});
 show('Стать родителем',text,opts);
};
adoptionMenu65=adoptionMenu27519;

// Окна зачатия и ЭКО пары мужчины и женщины — прежние кнопки и действия, текст без «игровых коэффициентов».
fertilityMenu=function(method,...rest){
 const old=show,p=currentPartner(),natural=method==='natural';
 const tmp=function(title,text,opts,...more){
  show=old;
  if(title==='Попытка зачатия'||title==='Цикл ЭКО')try{
   const pr=Math.round(conceptionChance(method,p)*100),cost=c().cost*(natural?0:.12)*(typeof costW2943==='function'?costW2943():1)/* 294.3 */;
   text=natural?'Шанс, что получится в этом месяце, — '+pr+'%. Чем старше та, кто вынашивает, тем он ниже; здоровье тоже важно.':
    'Один цикл — три месяца и '+money(cost)+', шанс — '+pr+'%. Если не получится, деньги не вернутся, но новый цикл можно начать сразу.';
   if(p&&!(p.childrenWish==='yes'))text+=' '+p.name+' пока не '+she27519(p,'готова','готов')+' к ребёнку.';
   if(natural&&p&&p.country!==s.country)text+=' Для попытки нужно жить рядом.';
  }catch(e){console.error(e);}
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return fixesBase27519.fertilityMenu.call(this,method,...rest);}finally{if(show===tmp)show=old;}
};

// «Дети и родительство»: подсказка у «Стать родителем» — по составу.
menu65=function(title,rows,...rest){
 if(title==='Дети и родительство'&&Array.isArray(rows))rows=rows.map(r=>Array.isArray(r)&&r[0]==='Стать родителем'?[r[0],r[1],cap27519(waysText27519())]:r);
 return fixesBase27519.menu65.call(this,title,rows,...rest);
};
function cap27519(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}

// ---------- Ход времени ----------
fertilityBusy=function(){return fixesBase27519.fertilityBusy()||(s.clock.tasks||[]).some(t=>t.kind==='parent27519'&&!['cancelled','completed'].includes(t.state));};
function done27519(t){try{if(typeof archiveTask05==='function')archiveTask05(t,'completed');}catch(e){console.error(e);}}
function finish27519(t){
 ensureRelations();
 const p=t.parentId&&living(t.parentId);
 // Уже ждёте другого ребёнка — итог программы переносится на месяц (и так, пока не освободится), а не пропадает.
 if(s.familyLife.birth||s.flags.childPending||s.pending.some(q=>q.type==='unexpectedPregnancy')){
  t.progress=Math.max(0,(t.duration||1)-1);t.state='running';t.held27519=(t.held27519||0)+1;
  if(!s.clock.tasks.includes(t))s.clock.tasks.push(t);
  return;
 }
 done27519(t);
 if(s.country!==t.country||(t.parentId&&(!p||!consent27519(p)||p.country!==s.country||p.role!=='Партнер'))||(t.bio!=='player'&&!living(t.bio))){
  log('Попытка остановлена','Переезд или расставание изменили планы. Оплаченное не возвращается.','Семья');return;
 }
 const surr=t.via==='surrogacy';
 if(chance(t.probability)){
  s.familyLife.birth={parentId:t.parentId||null,method:'birth',due:s.clock.ticks+9,via27519:t.via,bio27519:t.bio,carrier27519:t.carrier||null,dest27519:t.dest,comp27519:t.comp};
  if(surr)log('Суррогатная мать ждёт ребёнка','Перенос эмбриона удался, беременность подтверждена. Ребёнок родится '+(t.dest===s.country?'':in27519(t.dest)+' ')+when27519(9)+'.','Семья',true);
  else log('Беременность подтверждена',(t.carrier==='player'?'Вы ждёте ребёнка':living(t.carrier)?.name+' ждёт ребёнка')+' — он родится '+when27519(9)+'.','Семья',true);
 }else if(surr){
  z27519().retry={dest:t.dest,until:s.clock.ticks+24};
  log('Перенос эмбриона не удался','Беременность не наступила. Агентство предлагает новую попытку в течение двух лет — за 40% прежней цены.','Семья',true);
 }else log('Цикл ЭКО без результата','Беременность не наступила. Новый цикл можно начать сразу.','Семья',true);
}
finishTask=function(t){
 if(t?.kind!=='parent27519')return fixesBase27519.finishTask.apply(this,arguments);
 if(['cancelled','paused','completed'].includes(t.state))return;
 return finish27519(t);
};
// Второй родитель ребёнка пары одного пола по документам: 'joint' — сразу в свидетельстве, 'adopt' — через усыновление,
// 'none' — никак. Пара женщин — по закону страны (co); пара мужчин — программа дома по закону: оба в свидетельстве,
// за границей — дома через усыновление, если стране известна вторая мама или второй отец и пары одного пола усыновляют.
function secondMode27519(comp,dest){
 const law=law27519();
 if(comp==='mm')return dest===s.country?(law.order?'order':'joint'):law.co!=='none'&&law.adoptPair?'adopt':'none';
 return law.co;
}
function second27519(x,dest){
 const m=secondMode27519(x.kind,dest);
 return m==='joint'?{value:'сразу в свидетельстве',note:x.kind==='mm'?'два отца':'две мамы'}:
  m==='adopt'?{value:'через усыновление',note:'суд, около полугода после рождения'}:
  m==='order'?{value:'по решению суда после родов',note:'родителями суд запишет вас обоих — около полугода'}:
  {value:'по документам — нет',note:In27519(s.country)+' у ребёнка '+(x.kind==='mm'?'один отец':'одна мама')};
}
// Кто ребёнку родитель по крови и по документам — после того как обычный путь (relationships.js) создал ребёнка.
function legal27519(b){
 if(!b.parentId)return ['player'];
 if(b.via27519==='adoption')return ['player',b.parentId];
 const bio=b.bio27519||'player',other=bio==='player'?b.parentId:'player';
 const second=secondMode27519(b.comp27519,b.dest27519);
 return second==='joint'?[bio,other]:second==='adopt'?[bio,other+':adopt']:second==='order'?[bio,other+':order']:[bio];
}
function mark27519(child,b){
 const legal=legal27519(b);
 child.origin27519={via:b.via27519,bio:b.bio27519||null,carrier:b.carrier27519||null,dest:b.dest27519||null,legal};
 if(b.via27519==='adoption')return;
 child.birth49={...(child.birth49||{}),method:'birth',parents:[b.bio27519||'player'],via27519:b.via27519};
 const p=b.parentId&&living(b.parentId);
 if(!p)return;
 const bioId=b.bio27519||'player',second=legal.find(id=>id!==bioId),bioName=bioId==='player'?'вы':p.name;
 const otherName=bioId==='player'?p.name:'вы',mm=b.comp27519==='mm';
 const text=!second?'По документам у ребёнка '+(mm?'один отец':'одна мама')+' — '+bioName+'. '+(otherName==='вы'?'Вы':otherName)+' по документам — без прав родителя, но дома вы — семья.':
  second.endsWith(':order')?'По закону сначала матерью считается суррогатная мать; родителями вас обоих суд запишет после родов — около полугода. Дома '+(child.gender==='f'?'она':'он')+' уже с вами.':
  second.endsWith(':adopt')?'В свидетельстве — '+bioName+'. '+(otherName==='вы'?'Вы станете':otherName+' станет')+' вторым родителем через усыновление: суд, около полугода.':
  'В свидетельстве о рождении записаны вы '+(mm?'оба: два отца.':'обе: две мамы.');
 log('Документы ребёнка',text,'Семья',true);
 if(second&&/:(adopt|order)$/.test(second)){const [who,kind]=second.split(':');(z27519().court??=[]).push({child:child.id,who,kind,due:s.clock.ticks+6,comp:b.comp27519});}
}
// Через полгода суд оформляет второго родителя (усыновление ребёнка партнёра или решение о родительстве).
function court27519(){
 const z=s.parent27519;if(!z?.court?.length)return;
 const said=new Set(); /* 287: двойня, тройня — решение суда каждому ребёнку, запись одна на набор (p.multi287) */
 z.court=z.court.filter(c=>{
  if(s.clock.ticks<c.due)return true;
  const child=living(c.child),p=c.who==='player'?s:living(c.who);
  if(!child||!p)return false;
  if(child.origin27519?.legal)child.origin27519.legal=child.origin27519.legal.map(id=>id===c.who+':'+c.kind?c.who:id);
  const mm=c.comp==='mm',key=c.who+'|'+c.kind+'|'+(Array.isArray(child.multi287)?child.multi287.join(','):child.id);
  if(said.has(key))return false;said.add(key);
  log('Суд оформил родительство',c.kind==='order'?'Решение суда вступило в силу: в свидетельстве о рождении теперь вы '+(mm?'оба — два отца.':'обе — две мамы.'):
   (c.who==='player'?'Вы теперь':p.name+' теперь')+' и по документам '+(mm?'отец':'мама')+': суд утвердил усыновление.','Семья',true);
  return false;
 });
}
autonomousMonth=function(){
 const b=s?.familyLife?.birth,before=b?.via27519?new Set((s.people||[]).map(p=>p.id)):null;
 const r=fixesBase27519.autonomousMonth.apply(this,arguments);
 if(before&&s.familyLife?.birth!==b)try{
  const child=(s.people||[]).find(p=>!before.has(p.id)&&p.role==='Ребенок'&&(p.parentId??null)===(b.parentId??null));
  if(child)mark27519(child,b);
 }catch(e){console.error(e);}
 try{if(s&&!s.dead)court27519();}catch(e){console.error(e);}
 return r;
};
// Портрет ребёнка — по родителю по крови (portraits49 берёт birth49.parents): ничего добавлять не нужно.
// Старые входы (план «Стать родителями» в chapter.js, семья в game.js) у пары одного пола и у одного героя ведут в
// «Стать родителем», а не в зачатие.
{
 const base=planChild;
 planChild=function(...args){return pair27519().kind==='mf'?base.apply(this,args):reproductionMenu65();};
}

// «Расписание и нагрузка»: оплаченную программу не отменяют одним кликом и не ставят на паузу — она идёт без вас.
{
 const baseCancel=cancelTask,basePause=pauseTask05,baseList=taskList05;
 cancelTask=function(id,...rest){
  const t=s?.clock?.tasks?.find(t=>t.id===id);
  if(t?.kind!=='parent27519'||t.confirm27519)return baseCancel.call(this,id,...rest);
  const surr=t.via==='surrogacy';
  show(surr?'Отменить программу?':'Отменить цикл?','Оплаченное — '+money(t.cost||0)+' — не вернётся.',[
   {label:surr?'Отменить программу':'Отменить цикл',fn:()=>{t.confirm27519=true;baseCancel(id);}},
   {label:'Оставить',fn:()=>{}}]);
 };
 pauseTask05=function(id,...rest){
  const t=s?.clock?.tasks?.find(t=>t.id===id);
  if(t?.kind==='parent27519'&&t.state!=='paused'){if(typeof toast==='function')toast(t.label+': клиника и агентство не ждут — приостановить нельзя.');return;}
  return basePause.call(this,id,...rest);
 };
 taskList05=function(...args){
  let html=baseList.apply(this,args);
  try{for(const t of s.clock.tasks||[])if(t.kind==='parent27519')html=String(html).split(`<button class="small" onclick="pauseTask05('${t.id}')">Приостановить</button>`).join('<button class="small" disabled title="Клиника и агентство не ждут">Приостановить</button>');}catch(e){console.error(e);}
  return html;
 };
}
