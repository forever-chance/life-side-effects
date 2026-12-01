'use strict';
// 275.24: вилка зарплаты и ступени должности.
//
// Откуда брался бесконечный рост. Прибавка (careerOffer18: +12%, в 3 случаях из 10 +5%) не знала рынка: разговор можно
// повторять раз в полгода, а руководитель сам предлагает прибавку раз в год (careerIncident18), так что за 20 лет
// зарплата росла в 6–10 раз — у социального работника 28 756 C$/мес. при рынке 3,5–6,7 тыс. C$.
//
// 1. Вилка должности — band27524Of(j): из той же формулы, что зарплата вакансии (vacancySalary97 в economy97.js:
//    чистая зарплата города × 12 × множитель профессии), × доля ставки (часы / полная неделя, как hoursMenu) ×
//    множитель ступени. Нижняя граница — 0,8 рынка, верхняя — 1,5 (опытный: ×1,5 от входной; вакансии дают 0,8–1,3 ×
//    надбавку за стаж до 1,55). Деньги игры — в ценах 2021 года (economy97), роста цен в игре нет: prices27524() = 1;
//    если он появится, вилка пойдёт за ним сама.
// 2. Прибавка — только внутри вилки: careerOffer18 режет сумму до верхней границы, raiseInfo2732 показывает ту же сумму;
//    у верхней границы «Повышение зарплаты» серая с причиной («Вы у верхней границы вилки «…»: N/мес. Дальше — новая
//    должность») и кнопкой «Повышение в должности» (или «Внутренние вакансии и перевод»), ниже — рынок: такие же места
//    у других работодателей (вакансии сейчас или их формула) и кнопка «Вакансии». Руководитель у верхней границы
//    прибавку сам не предлагает. Остальные пути прибавки (условия agreements21 «Повысить зарплату», старые меню) тоже
//    не выходят за вилку; страховка — проверка месяца.
// 3. Старое сохранение выше вилки (работа до 275.24 — legacy27524): зарплата не урезается (договор), прибавок нет, пока
//    вы на этой должности; одна запись «Зарплата выше вилки» за карьеру. Новая работа (любой путь найма) «выше вилки» не
//    бывает: верх её вилки — не ниже зарплаты при найме (hireFull27524), вакансии платят до ≈1,8–2 базы.
// 4. Ступень должности (1–4: исполнитель → старший → координатор/ведущий → руководитель) — rank27524(j). Прежние лестницы
//    (careerPaths178 продавец 1 → менеджер смены 2 → управляющий 3, грейды Junior/Middle/Senior, «Старший учитель») — те же,
//    со своими сроками и без порога результатов, у них просто есть ступень; где лестницы не было, promotion178 даёт следующую ступень (названия — ladder27524,
//    иначе «Старший …», «Ведущий …», руководитель по направлению). Повышение — то же предложение руководителя (273.2)
//    и тот же разговор «Повышение в должности»: зарплата +12%, но в новой вилке (выше её — нет). Ступень 2 — через
//    3 года на ступени, 3 — через 5 лет и результаты 75, 4 — через 7 лет и результаты 85 (generic27524); в небольшой
//    организации ступени 4 нет; потолок профессии — maxRank27524.
// 5. Что даёт ступень: часы ответственности в неделе 276 (0 / 1 / 3 / 5 ч — у ступени, полученной повышением с 275.24; строка «Работа · ответственность»; новое
//    обязательство при «Принять» — через окно «Неделя не сходится»), команда (наставник двух новичков, команда или смена
//    по размеру компании; коллеги из круга работы — «среди них …»), разногласия в команде чаще (circleInvite48),
//    шанс следующего повышения: опыт на ступени + до 8%, каждая ступень выше −4%. На карточке предложения — что изменится:
//    «+12% к зарплате · +2 ч/нед. · вы отвечаете за команду из 6 человек»; те же числа считает неделя и acceptCareer18.
// Подписи кнопок не меняются. В сохранении: j.rank27524, j.rankSince27524, j.over27524, j.v27524, j.hireFull27524,
// j.legacy27524, у предложения rank27524, fromRank27524, generic27524, ladderTitle27524.

const fix27524Base={promotion178,careerChance18,careerOffer18,acceptCareer18,autonomousMonth,schedule23,startJob16,
 loadCharacter:typeof loadCharacter==='function'?loadCharacter:null,raiseHint2732:typeof raiseHint2732==='function'?raiseHint2732:null,
 raiseInfo2732:typeof raiseInfo2732==='function'?raiseInfo2732:null,raiseWhy2732:typeof raiseWhy2732==='function'?raiseWhy2732:null,
 employerBuild2732:typeof employerBuild2732==='function'?employerBuild2732:null,offerBuild2732:typeof offerBuild2732==='function'?offerBuild2732:null,
 patchOpt2732:typeof patchOpt2732==='function'?patchOpt2732:null,workCard2732:typeof workCard2732==='function'?workCard2732:null,
 acceptWork21:typeof acceptWork21==='function'?acceptWork21:null,workEffect21:typeof workEffect21==='function'?workEffect21:null,
 circleInvite48:typeof circleInvite48==='function'?circleInvite48:null};

const band27524={lo:.8,hi:1.5,rank:[1,1.2,1.4,1.6],step:1.12,respHours:[0,0,1,3,5],
 // Сколько месяцев на ступени до следующей (где своей лестницы у игры не было) и результаты для ступени 3 и 4.
 wait:[0,36,60,84],perf:[0,0,0,75,85],
 team3:{small:[3,4],medium:[4,7],large:[5,9]},team4:{small:[5,8],medium:[9,16],large:[15,30]},
 // Разногласия в команде: доля приглашений круга работы, которые станут разговором о распределении задач (сверх
 // обычного «каждое четвёртое»), по ступени.
 conflict:[0,0,0,.25,.4]};
// Ступень, с которой профессия начинается: прежние лестницы careerPaths178 — по номеру шага (продавец 1 → менеджер
// смены 2 → управляющий 3; ассистент оператора 1 → оператор 2 → оператор-постановщик 3).
const baseRank27524={shiftManager:2,store:3,cameraOperator:2,cinematographer:3};
// Выше какой ступени профессия не растёт (по умолчанию 4).
const maxRank27524={nanny54:2,dogwalker38:3};
// Названия ступеней 2–4 по профессиям. Чего нет — «Старший …», «Ведущий …», руководитель по направлению.
const ladder27524={
 socialworker:['Старший социальный работник','Координатор социальной службы','Руководитель социальной службы'],
 careworker:['Старший помощник по уходу','Координатор службы ухода','Руководитель службы ухода'],
 nurse:['Старшая медсестра / старший медбрат','Главная медсестра / главный медбрат','Руководитель сестринской службы'],
 doctor:['Старший врач','Заведующий отделением','Главный врач'],
 surgeon:['Старший хирург','Заведующий хирургическим отделением','Главный хирург клиники'],
 teacher:[null,'Руководитель методического объединения','Заместитель директора школы'],
 kindergarten:['Старший воспитатель','Методист детского сада','Заведующий детским садом'],
 lecturer:['Старший преподаватель','Доцент','Заведующий кафедрой'],
 barista:['Старший бариста','Менеджер смены кофейни','Управляющий кофейней'],
 cook16:['Старший повар','Су-шеф','Шеф-повар'],
 baker:['Старший пекарь','Бригадир пекарни','Управляющий пекарней'],
 hotel:['Старший администратор отеля','Менеджер службы приёма','Управляющий отелем'],
 warehouse:['Старший сотрудник склада','Бригадир склада','Начальник склада'],
 courier:['Старший курьер','Координатор доставки','Руководитель службы доставки'],
 cleaner:['Старший сотрудник уборки','Бригадир уборки','Руководитель службы уборки'],
 accountant:['Старший бухгалтер','Заместитель главного бухгалтера','Главный бухгалтер'],
 lawyer:['Старший адвокат','Ведущий адвокат','Руководитель адвокатского бюро'],
 paralegal:['Старший помощник юриста','Ведущий помощник юриста','Руководитель юридической службы'],
 pharmacyassistant:['Старший ассистент аптеки','Заведующий отделом аптеки','Заведующий аптекой'],
 hair:['Старший парикмахер','Ведущий мастер салона','Управляющий салоном'],
 librarian:['Старший библиотекарь','Заведующий отделом библиотеки','Директор библиотеки'],
 journalist:['Старший корреспондент','Редактор отдела','Главный редактор'],
 civil:['Старший специалист госслужбы','Ведущий специалист госслужбы','Начальник отдела'],
 researcher:['Старший научный сотрудник','Ведущий научный сотрудник','Заведующий лабораторией'],
 cinematographer:[null,null,'Главный оператор студии'],
 store:[null,null,'Управляющий сетью магазинов'],
 support:['Старший специалист техподдержки','Ведущий специалист техподдержки','Руководитель службы поддержки'],
 editor:['Старший монтажёр','Ведущий монтажёр','Руководитель монтажной группы'],
 sound16:['Старший звукорежиссёр','Ведущий звукорежиссёр','Главный звукорежиссёр студии'],
 nanny54:['Няня-наставник'],
 bookshop:['Старший продавец-консультант','Заведующий отделом книжного магазина','Управляющий книжным магазином'],
 proofreader:['Старший корректор','Ведущий корректор','Руководитель корректорской группы'],
 archivist:['Старший архивист','Ведущий архивист','Заведующий архивом'],
 archiveassistant:['Старший помощник архивиста','Ведущий помощник архивиста','Заведующий архивом'],
 literarytranslator:[null,null,'Руководитель группы переводчиков'],
 literaryagent:[null,null,'Руководитель литературного агентства'],
 rightsmanager:[null,null,'Руководитель отдела прав'],
 dogwalker38:['Старший выгульщик собак','Координатор выгула'],
 groomer38:['Старший грумер','Ведущий грумер','Управляющий салоном груминга'],
 tutor:['Старший репетитор','Ведущий репетитор','Руководитель репетиторского центра'],
 museumeducator:['Старший музейный педагог','Ведущий музейный педагог','Руководитель образовательных программ музея'],
 landscaper:['Старший садовник','Бригадир садовников','Главный садовник'],
 tailor:['Старший портной','Ведущий портной','Руководитель ателье'],
 mechanic16:['Старший автомеханик','Ведущий автомеханик','Начальник автосервиса'],
 galleryassistant:[null,null,'Управляющий галереей'],
 curator:[null,null,'Главный куратор музея'],
 restorer:[null,null,'Руководитель реставрационной мастерской'],
 stagehand:[null,null,'Начальник монтировочного цеха'],
 lightingtech:[null,null,'Главный художник по свету'],
 setdesigner:[null,null,'Главный художник театра'],
 stageactor:[null,null,'Художественный руководитель труппы'],
 dancer:[null,null,'Руководитель танцевальной труппы'],
 musician:[null,null,'Руководитель ансамбля'],
 screenwriter:[null,null,'Главный сценарист студии'],
 cameraoperator:[null,null,'Главный оператор'],
 filmdirector:[null,null,'Художественный руководитель студии'],
 photographer:[null,null,'Руководитель фотостудии'],
 studioassistant:[null,null,'Руководитель фотостудии']
};
const head27524={computing:'Руководитель группы разработки',engineering:'Руководитель конструкторской группы',medicine:'Заведующий отделением',
 care:'Руководитель службы',business:'Руководитель отдела',law:'Руководитель юридической группы',education:'Руководитель методического объединения',
 science:'Заведующий лабораторией',arts:'Руководитель творческой группы',media:'Руководитель редакции',trade:'Начальник участка',service:'Управляющий заведением'};
// Ступень 3 словами: где команда — координатор, где мастерство — ведущий.
const lead27524=new Set(['computing','engineering','medicine','science','arts','media','law']);

function prices27524(){return 1;}
function hash27524(key){let h=2166136261;for(const ch of String(key))h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0)/4294967296;}
function prof27524(j){return j&&typeof profession16==='function'?profession16(j.professionId):null;}
function baseRankOf27524(p){return baseRank27524[p?.id]||1;}
function rank27524(j=s?.job,c=j?.company18){
 if(!j)return 0;
 if(Number.isFinite(j.rank27524))return Math.max(1,Math.min(4,Math.round(j.rank27524)));
 const p=prof27524(j),b=baseRankOf27524(p);
 if(typeof techCareer178==='function'&&techCareer178(j.professionId))return Math.max(b,Math.min(3,c?.grade||1));
 if(j.teacherLead178)return Math.max(b,2);
 return b;
}
function rankName27524(r,j=s?.job){
 const f=prof27524(j)?.field;
 return ['','исполнитель','старший',lead27524.has(f)?'ведущий':'координатор','руководитель'][r]||'исполнитель';
}
function respHours27524(r){return band27524.respHours[r]||0;}
// Часы ответственности, которые есть у работы сейчас: только у ступени, полученной повышением с 275.24 (j.rank27524).
// Старые сохранения и наём сразу на ступень выше первой — 0 ч до следующего повышения.
function jobResp27524(j=s?.job){return j&&Number.isFinite(j.rank27524)?respHours27524(rank27524(j)):0;}
// Команда на ступени: детерминированно по компании (без случайных чисел игры).
function team27524(r,c=s?.job?.company18){
 if(r<=1)return 0;
 if(r===2)return 2;
 const t=(r===3?band27524.team3:band27524.team4)[c?.size]||(r===3?band27524.team3.medium:band27524.team4.medium);
 return t[0]+Math.floor(hash27524((c?.id||'co')+'|'+r)*(t[1]-t[0]+1));
}
function teamNoun27524(j=s?.job){return prof27524(j)?.field==='service'?'смену':'команду';}
function teamText27524(r,c,j=s?.job){
 const n=team27524(r,c);
 if(r===2)return 'вы наставник двух новичков';
 if(r>=3)return 'вы отвечаете за '+teamNoun27524(j)+' из '+n+' человек';
 return '';
}
// Полная неделя должности и доля ставки — как hoursMenu (employment28): зарплата меняется пропорционально часам.
function frac27524(j){const full=j.fullHours28||40,h=Number.isFinite(s.workHours)?s.workHours:(j.hours28??full);return Math.max(.05,h/full);}
function wage27524(country,city){
 let w=0;try{w=typeof vacancyWage97==='function'?vacancyWage97(country,city):0;}catch(e){}
 if(!(w>0))w=countries[country]?.wage||countries[s.country]?.wage||0;
 return w;
}
// Вилка должности в год, на руки (в тех же единицах, что j.salary и вакансии). rank — ступень (по умолчанию нынешняя),
// p — профессия (по умолчанию нынешняя).
function band27524Of(j=s?.job,rank=null,p=undefined){
 if(!j||!s)return null;
 seen27524(j);
 const own=(rank==null||rank===rank27524(j))&&(p===undefined||p?.id===j.professionId);
 if(p===undefined)p=prof27524(j);
 const country=j.workplace?.country||s.country,city=j.workplace?.city||(typeof residenceCity==='function'?residenceCity():null);
 const r=rank??rank27524(j),b=baseRankOf27524(p),R=band27524.rank;
 const mult=R[Math.max(0,Math.min(3,r-1))]/R[Math.max(0,Math.min(3,b-1))];
 const base=wage27524(country,city)*(p?.salary??1)*frac27524(j)*Math.max(1,mult)*prices27524();
 if(!(base>0)||!Number.isFinite(base))return null;
 let max=Math.round(base*band27524.hi);
 const hire=own&&Number.isFinite(j.hireFull27524)?Math.round(j.hireFull27524*frac27524(j)):0;
 if(hire>max)max=hire;
 return {min:Math.round(base*band27524.lo),max,base,rank:r,country,city,profession:p?.id||null,hire:hire>Math.round(base*band27524.hi)};
}
function atTop27524(j=s?.job){const b=band27524Of(j);return !!(b&&j.salary>=b.max*.995);}
function over27524(j=s?.job){const b=band27524Of(j);return !!(b&&j.salary>b.max*1.02);}
// Рынок: такие же места у других работодателей. Есть в вакансиях сейчас — их зарплата за те же часы; нет — формула
// вакансии (vacancySalary97) у самого щедрого работодателя: 1,15 рынка × надбавка за ваш опыт.
function market27524(j=s?.job){
 if(!j)return null;
 const p=prof27524(j);if(!p)return null;
 const fr=frac27524(j),x=typeof path16==='function'?path16():null;
 const seen=(x?.vacancies||[]).filter(v=>v&&v.profession===p.id&&v.country===s.country).map(v=>(v.salaryFull28??v.salary/(v.fraction28||1))*fr).filter(Number.isFinite);
 if(seen.length)return {max:Math.round(Math.max(...seen)),seen:true};
 const ex=x?.experience,exact=ex?.jobs?.[p.id]??((j.tenure||0)*12),adj=Math.max(0,(ex?.fields?.[p.field]||0)-exact),m=Math.max(0,exact)+Math.min(48,adj)*.25;
 const prem=1+.55*Math.log1p(Math.min(m,240)/24)/Math.log(11);
 const b=band27524Of(j,baseRankOf27524(p));
 return b?{max:Math.round(b.base*1.15*prem),seen:false}:null;
}
function title27524(j=s?.job){return typeof jobTitle270==='function'?jobTitle270(j.title):String(j.title||'');}
function lowerTitle27524(t){t=String(t||'');return /^[А-ЯЁA-Z][а-яёa-z]/.test(t)?t.charAt(0).toLocaleLowerCase('ru')+t.slice(1):t;}
function ladderTitle27524(j,r){
 const p=prof27524(j),own=ladder27524[p?.id]?.[r-2];
 if(own)return own;
 const t=p?p.title:'Специалист';
 if(r===2)return 'Старший '+lowerTitle27524(t);
 if(r===3)return 'Ведущий '+lowerTitle27524(t);
 return head27524[p?.field]||'Руководитель группы';
}
// Зарплата при повышении: +12%, но не ниже нижней и не выше верхней границы новой вилки; выше вилки — прежняя.
function promoSalary27524(j,rank,p=undefined){
 const b=band27524Of(j,rank,p);
 if(!b)return Math.round(j.salary*band27524.step);
 if(j.salary>=b.max)return j.salary;
 return Math.round(Math.min(b.max,Math.max(b.min,j.salary*band27524.step)));
}
// Работа, начатая до 275.24 (в сохранении), — «старая»: у неё запись «Зарплата выше вилки» и часы ответственности
// только после следующего повышения. Новая работа (startJob16, продолжение 274, любой путь) — зарплата при найме
// сама задаёт верх вилки этой работы (hireFull27524 — за полную неделю), «выше вилки» она не бывает.
function legacyMark27524(){try{if(s?.job&&!s.job.v27524&&!s.job.legacy27524)s.job.legacy27524=1;}catch(e){}}
function seen27524(j){
 if(!j||j!==s?.job||j.v27524||j.legacy27524)return;
 j.v27524=1;
 const f=frac27524(j);
 if(Number.isFinite(j.salary)&&f>0)j.hireFull27524=Math.round(j.salary/f);
}
function rankSince27524(j,c){return Number.isFinite(j.rankSince27524)?j.rankSince27524:(c?.roleStarted178??0);}

promotion178=function(job,company){
 const r0=rank27524(job,company),base=fix27524Base.promotion178(job,company);
 if(base){
  const p=base.profession?profession16(base.profession):prof27524(job);
  let r=base.profession?baseRankOf27524(p):base.teacherLead178?2:(typeof techCareer178==='function'&&techCareer178(job.professionId))?base.grade:r0+1;
  r=Math.max(r0,Math.min(4,r));
  return {...base,rank27524:r,fromRank27524:r0,salary:Math.max(job.salary,promoSalary27524(job,r,p))};
 }
 if(r0>=(maxRank27524[job.professionId]||4)||!company)return null;
 // В небольшой организации руководитель — сам владелец: ступени 4 нет.
 if(r0>=3&&company.size==='small')return null;
 const r=r0+1,need=band27524.wait[r0]||24,months=Math.max(0,company.months-rankSince27524(job,company));
 const title=ladderTitle27524(job,r);
 return {title,ladderTitle27524:title,generic27524:true,grade:company.grade,wait:Math.max(0,need-months),rank27524:r,fromRank27524:r0,salary:promoSalary27524(job,r)};
};

// Что изменится при повышении: «+12% к зарплате · +2 ч/нед. · вы отвечаете за команду из 6 человек».
function promoEffect27524(o,j=s?.job){
 if(!o||!j||!Number.isFinite(o.rank27524))return '';
 const r0=Number.isFinite(o.fromRank27524)?o.fromRank27524:rank27524(j),c=j.company18,parts=[];
 const pct=Math.round((o.salary/Math.max(1,j.salary)-1)*100);
 parts.push(pct>0?'+'+pct+'% к зарплате':'зарплата прежняя');
 const dh=respHours27524(o.rank27524)-jobResp27524(j);
 if(dh>0)parts.push('+'+dh+' ч/нед.');
 const pj=o.profession?{...j,professionId:o.profession}:j,t=teamText27524(o.rank27524,c,pj);
 if(t)parts.push(t);
 return parts.join(' · ');
}

careerChance18=function(kind,v){
 const e=fix27524Base.careerChance18(kind,v),j=s?.job,c=j&&company18();
 if(!j||!c||!e)return e;
 try{
  if(kind==='salary'){
   const b=band27524Of(j);
   if(b&&j.salary>=b.max*.995){
    const t=title27524(j);
    e.why.unshift(j.salary>b.max*1.02?'Зарплата выше вилки «'+t+'» (до '+money(b.max/12)+'/мес.) — прибавок не будет, пока вы на этой должности. Дальше — новая должность'
     :'Вы у верхней границы вилки «'+t+'»: '+money(b.max/12)+'/мес. Дальше — новая должность');
    const m=market27524(j);
    if(m&&m.max>j.salary*1.02)e.why.push((m.seen?'У других работодателей такие места сейчас — до ':'У других работодателей такие места — обычно до ')+money(m.max/12)+'/мес.');
   }
  }
  // Прежние лестницы (careerPaths178, грейды, «Старший учитель») — как были: без порога результатов и без сдвига шанса.
  const n=kind==='promotion'?promotion178(j,c):null;
  if(n?.generic27524){
   const need=band27524.perf[n.rank27524]||0;
   if(need&&c.performance<need&&!e.why.some(w=>/^Сначала результаты/.test(w)))e.why.push('Сначала результаты '+need+'/100');
   const r=rank27524(j,c),since=Math.max(0,c.months-rankSince27524(j,c)),add=Math.min(.08,since/12*.02)-.04*(r-1);
   e.probability=Math.max(.05,Math.min(.9,e.probability+add));
   e.factors=(e.factors||'')+', ступень «'+rankName27524(r,j)+'» '+since+' мес.';
  }
 }catch(err){console.error(err);}
 return e;
};

careerOffer18=function(kind,q=null,...rest){
 const j=s?.job;
 if(kind==='promotion'&&j){
  const c=company18(),n=c&&promotion178(j,c),need=n?.generic27524?band27524.perf[n.rank27524]||0:0;
  if(need&&c.performance<need){
   // Инициатива руководителя (q нет): ступень 3–4 — только при результатах не ниже порога, иначе прибавка, если есть куда.
   if(!q)kind='salary';
   // Запрошенное повышение: честный отказ с причиной — тот же «вернёмся после результатов» (finishNegotiation18).
   else{
    q.outcome='conditions';q.requiredPerformance=need;q.revisit=s.clock.ticks+6;
    log('Повышение пока не согласовали','Для должности «'+jobTitle270(n.title)+'» нужны результаты '+need+'/100, сейчас '+Math.floor(c.performance)+'. Вернуться к разговору можно '+sinceMonth273(q.revisit)+'; проекты и подготовка помогут.','Карьера');
    return;
   }
  }
 }
 if(kind==='salary'&&j&&atTop27524(j))return;
 const o=fix27524Base.careerOffer18.call(this,kind,q,...rest);
 if(o&&kind==='salary'&&j){const b=band27524Of(j);if(b)o.salary=Math.max(j.salary,Math.min(o.salary,b.max));}
 // teaching26 называет любое повышение учителя «Старший учитель …»: ступени 3–4 — своё название.
 if(o&&kind==='promotion'&&o.rank27524>=3&&o.ladderTitle27524)o.title=o.ladderTitle27524;
 return o;
};

acceptCareer18=function(id,...rest){
 const c=s?.job&&company18(),o=c?.offers?.find(o=>o.id===id),j=s?.job;
 if(!o||!j||o.status!=='offered')return fix27524Base.acceptCareer18.call(this,id,...rest);
 const r0=rank27524(j,c),prof0=j.professionId;
 const go=()=>{
  fix27524Base.acceptCareer18.call(this,id,...rest);
  if(o.status!=='accepted'||s.job!==j)return;
  if(o.kind==='promotion'||o.kind==='transfer'||j.professionId!==prof0){
   // Перевод и предложения из старых сохранений (без ступени) — ступень по самой должности (rank27524).
   delete j.rank27524;
   if(o.kind!=='transfer'&&Number.isFinite(o.rank27524))j.rank27524=o.rank27524;
   j.rankSince27524=c.months;
   // Запись «Зарплата выше вилки» — одна за карьеру: отметка j.over27524 не снимается.
   save();
  }
 };
 // Окно «Неделя не сходится» — только если само принятие состоится (те же проверки, что в acceptCareer18 и fixes2756).
 const blocked=o.expires<s.clock.ticks||o.employerId!==c.id||!permission16(s.country,'work')||
  (typeof workRightLost2756==='function'&&workRightLost2756())||o.oldTitle!==j.title||o.oldSalary!==j.salary||o.oldGrade!==c.grade||
  (o.kind==='transfer'&&o.vacancy&&jobEligibility16(o.vacancy).why.length>0);
 const r1=o.kind==='promotion'&&Number.isFinite(o.rank27524)?o.rank27524:r0,dh=respHours27524(r1)-jobResp27524(j);
 if(!blocked&&dh>0&&typeof gate276==='function'&&!gate276({label:'Работа · ответственность: '+rankName27524(r1,j),hours:dh,area:'work',skip:{work:true},go}))return;
 return go();
};

// Новая работа: зарплата при найме — верх вилки этой работы (seen27524). Старые сохранения — legacy27524.
startJob16=function(...args){
 const before=s?.job;
 const out=fix27524Base.startJob16.apply(this,args);
 try{if(s?.job&&s.job!==before)seen27524(s.job);}catch(e){console.error(e);}
 return out;
};
if(fix27524Base.loadCharacter)loadCharacter=function(...args){
 const out=fix27524Base.loadCharacter.apply(this,args);
 legacyMark27524();
 return out;
};
legacyMark27524();

// Новые условия (agreements21): «Повысить зарплату на 6%» — тоже внутри вилки.
if(fix27524Base.acceptWork21)acceptWork21=function(...args){
 const j=s?.job,before=j?.salary,hours=s?.workHours;
 const out=fix27524Base.acceptWork21.apply(this,args);
 if(j&&s.job===j&&Number.isFinite(before)&&j.salary>before&&s.workHours===hours){const b=band27524Of(j);if(b&&j.salary>b.max)j.salary=Math.max(before,b.max);}
 return out;
};
if(fix27524Base.workEffect21)workEffect21=function(o,...rest){
 const t=fix27524Base.workEffect21.call(this,o,...rest),j=s?.job;
 if(o?.detail!=='pay'||!j||o.duty)return t;
 const b=band27524Of(j);if(!b)return t;
 const want=Math.round(j.salary*(o.partial?1.03:1.06));
 if(j.salary>=b.max)return 'Зарплата у верхней границы вилки — прибавки не будет.';
 if(want>b.max)return 'Повысить зарплату до верхней границы вилки: +'+money((b.max-j.salary)/12)+'/мес.';
 return t;
};

// Неделя: часы ответственности — обязательство работы.
schedule23=function(...args){
 const q=fix27524Base.schedule23.apply(this,args);
 try{
  const j=s?.job;
  if(j&&q&&(q.work>0)){const h=jobResp27524(j);if(h>0){q.resp27524=h;q.total+=h;}}
 }catch(e){console.error(e);}
 return q;
};
function respLine27524(){
 const j=s?.job;if(!j)return '';
 const r=rank27524(j),n=team27524(r,j.company18);
 return 'Работа · ответственность: '+rankName27524(r,j)+(r>=3?', '+n+' человек':r===2?', наставничество':'');
}
// week276 (time276.js подключается позже): строка вместо части «Прочих обязанностей».
function wrapWeek27524(){
 if(typeof week276!=='function'||week276.fix27524)return;
 const b=week276;
 week276=function(...args){
  const L=b.apply(this,args);
  try{
   const q=s?.job?schedule23():null,h=q?.resp27524||0;
   if(h>0&&L&&Array.isArray(L.lines)){
    const i=L.lines.findIndex(l=>l.key==='other');
    if(i>=0){const o=L.lines[i];o.hours-=h;if(Math.abs(o.hours)<.05)L.lines.splice(i,1);}
    let at=L.lines.findIndex(l=>l.key==='duties');if(at<0)at=L.lines.findIndex(l=>l.key==='work');
    L.lines.splice(at+1,0,{key:'resp27524',label:respLine27524(),hours:h,kind:'commitment',lighten:'',area:'work'});
   }
  }catch(e){console.error(e);}
  return L;
 };
 week276.fix27524=true;
}
wrapWeek27524();
if(typeof document!=='undefined'&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',wrapWeek27524);

// Разногласия в команде: у координатора и руководителя приглашение круга работы чаще становится разговором
// о распределении задач (то же событие circles48; по зерну компании и номеру приглашения, случайных чисел игры не тратит).
if(fix27524Base.circleInvite48)circleInvite48=function(sc,kind=null,...rest){
 try{
  if(kind==null&&sc?.kind==='work'&&s?.job){
   const r=rank27524(s.job),p=band27524.conflict[r]||0,rec=circles48().scopes?.[sc.key];
   if(p>0&&rec&&hash27524(sc.key+'|'+(rec.sequence||0)+'|'+s.clock.ticks)<p)kind='conflict';
  }
 }catch(e){console.error(e);}
 return fix27524Base.circleInvite48.call(this,sc,kind,...rest);
};

// Месяц: старая зарплата выше вилки — одна запись; прибавка любым прежним путём сверх вилки — до верхней границы.
autonomousMonth=function(...args){
 const j0=s?.job,snap=j0?{salary:j0.salary,prof:j0.professionId,rank:rank27524(j0),hours:s.workHours}:null;
 const out=fix27524Base.autonomousMonth.apply(this,args);
 try{
  const j=s?.job;
  if(j&&j===j0&&snap&&j.salary>snap.salary&&j.professionId===snap.prof&&rank27524(j)===snap.rank&&s.workHours===snap.hours){
   const b=band27524Of(j);if(b&&j.salary>b.max)j.salary=Math.max(snap.salary,b.max);
  }
  if(j&&j.legacy27524&&!j.over27524&&over27524(j)){
   const b=band27524Of(j),was=s.log?.[0];
   log('Зарплата выше вилки',title27524(j)+': '+money(j.salary/12)+'/мес. на руки — выше верхней границы для этой должности ('+money(b.max/12)+'/мес.). Договор в силе, зарплату не уменьшат, но прибавок не будет, пока вы на этой должности. Дальше — новая должность или другой работодатель.','Карьера');
   // Отметка — только если запись попала в «Историю» (режиссёр 277 мог её не пустить; тогда попробуем через месяц).
   if(s.log?.[0]!==was&&s.log?.[0]?.title==='Зарплата выше вилки')j.over27524=s.clock.ticks;
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- окна 273.2: сумма прибавки, причина у верха, ступень ----------

if(fix27524Base.raiseInfo2732)raiseInfo2732=function(...args){
 const r=fix27524Base.raiseInfo2732.apply(this,args),j=s?.job,b=j&&band27524Of(j);
 if(b){
  const cap=Math.max(j.salary,b.max),full=Math.min(Math.round(j.salary*raise2732.full),cap)-j.salary,part=Math.min(Math.round(j.salary*raise2732.part),cap)-j.salary;
  if(full<r.full){r.full=full;r.part=Math.min(r.part,part);r.cap27524=true;}
  r.band27524=b;
 }
 return r;
};
function promoOpt27524(opts){return (opts||[]).find(o=>o?.label==='Повышение в должности');}
if(fix27524Base.raiseWhy2732)raiseWhy2732=function(w,opts=[],...rest){
 const s0=String(w||'');
 if(/^(Вы у верхней границы вилки|Зарплата выше вилки)/.test(s0)){
  const j=s.job,c=company18(),n=promotion178(j,c),o=promoOpt27524(opts),tr=(opts||[]).find(o=>o?.label==='Внутренние вакансии и перевод'&&!o.disabled&&typeof o.fn==='function');
  // «…Дальше — новая должность «Руководитель социальной службы», с июня 2046» — без второго тире.
  if(n&&o&&!o.disabled&&typeof o.fn==='function')return {text:s0+' «'+jobTitle270(n.title)+'»',fix:{label:'Повышение в должности',hint:jobTitle270(n.title)+' · '+promoEffect27524(n,j),fn:o.fn}};
  if(n&&n.wait>0)return {text:s0+' «'+jobTitle270(n.title)+'», '+sinceMonth273(s.clock.ticks+n.wait),when:''};
  if(n)return {text:s0+' «'+jobTitle270(n.title)+'»',when:''};
  if(tr)return {text:s0,fix:{label:'Внутренние вакансии и перевод',hint:'другие должности у того же работодателя',fn:tr.fn}};
  return {text:s0,when:''};
 }
 if(/^У других работодателей такие места/.test(s0))return {text:s0,fix:{label:'Вакансии',hint:'поиск работы',fn:()=>openPath16('jobs')}};
 return fix27524Base.raiseWhy2732.call(this,w,opts,...rest);
};
// Подпись серой «Повышение зарплаты» у верха — сама причина, без «— поможет …» (кнопка помощи стоит рядом).
if(fix27524Base.raiseHint2732)raiseHint2732=function(r,panel,opts=[],...rest){
 const w0=r?.e?.why?.[0];
 if(typeof w0==='string'&&/^(Вы у верхней границы вилки|Зарплата выше вилки)/.test(w0))return raiseWhy2732(w0,opts).text;
 return fix27524Base.raiseHint2732.call(this,r,panel,opts,...rest);
};
function bandLine27524(j=s?.job){
 const b=band27524Of(j);if(!b)return '';
 return money(b.min/12)+' – '+money(b.max/12)+'/мес. на руки';
}
function respNote27524(j=s?.job){
 const c=j?.company18,r=rank27524(j,c),parts=[];
 const n=team27524(r,c);
 if(r===2)parts.push('наставник двух новичков');
 else if(r>=3)parts.push(n+' человек в '+(teamNoun27524(j)==='смену'?'смене':'команде'));
 const h=jobResp27524(j);if(h>0)parts.push('+'+h+' ч/нед.');
 if(r>=3){const names=teamNames27524();if(names.length)parts.push('среди них '+names.join(', '));}
 return parts.join(' · ');
}
// Коллеги из круга работы (circles48) у координатора и руководителя — «в вашей команде».
function teamNames27524(){
 try{
  const c=s.job?.company18,rec=c&&typeof circles48==='function'?circles48().scopes?.['work:'+c.id]:null;
  return (rec?.roster||[]).map(id=>typeof living==='function'?living(id):null).filter(p=>p&&p.contexts48?.['work:'+c.id]==='colleague').slice(0,2).map(p=>p.name);
 }catch(e){return [];}
}
if(fix27524Base.employerBuild2732)employerBuild2732=function(ctx,hubOnly,...rest){
 const card=fix27524Base.employerBuild2732.call(this,ctx,hubOnly,...rest),j=s?.job;
 try{
  const r=raiseInfo2732();
  if(card.chance&&r.cap27524)card.chance.note='до верхней границы вилки — +'+money(r.full/12)+'/мес.'+(r.part<r.full?'; в 3 случаях из 10 — +'+money(r.part/12)+'/мес.':'');
  const offer=offers2732()[0];
  if(offer?.kind==='promotion'){const row=card.rows.find(x=>x.label==='Предлагают'),t=promoEffect27524(offer,j);if(row&&t)row.note=[row.note,t].filter(Boolean).join(' · ');}
  const rk=rank27524(j);
  card.more.unshift({title:'Должность',text:'Вилка: '+bandLine27524(j)+'. Ответственность: '+rankName27524(rk,j)+(respNote27524(j)?' — '+respNote27524(j):'')+'.'});
 }catch(e){console.error(e);}
 return card;
};
if(fix27524Base.offerBuild2732)offerBuild2732=function(o,ctx,...rest){
 const card=fix27524Base.offerBuild2732.call(this,o,ctx,...rest);
 try{if(o?.kind==='promotion'){const t=promoEffect27524(o);if(t)card.rows.push({label:'Изменится',value:t});}}catch(e){console.error(e);}
 return card;
};
if(fix27524Base.patchOpt2732)patchOpt2732=function(o,r,back,...rest){
 const out=fix27524Base.patchOpt2732.call(this,o,r,back,...rest);
 try{
  if(out?.label==='Повышение в должности'&&!out.disabled){const n=promotion178(s.job,company18()),t=n&&promoEffect27524(n);if(t)out.hint=String(out.hint||'').replace(/ · шанс /,' · '+t+' · шанс ');}
 }catch(e){console.error(e);}
 return out;
};
// «Моя работа»: строка ступени и вилки под главными кнопками; сумма прибавки у верхней границы — словами вилки.
if(fix27524Base.workCard2732)workCard2732=function(sec,...rest){
 const out=fix27524Base.workCard2732.call(this,sec,...rest);
 try{
  const j=s?.job;if(!j||!sec)return out;
  const r=raiseInfo2732();
  if(r.cap27524)for(const p of sec.querySelectorAll('.more-body2732 p'))if(/^Прибавка\./.test(p.textContent)){
   const b=p.querySelector('b'),tail=p.innerHTML.replace(/^[\s\S]*?<\/b>\s*\+12% — это \+[^;]*; в 3 случаях из 10 соглашаются только на \+5% \([^)]*\)\./,'');
   p.innerHTML=(b?b.outerHTML:'<b>Прибавка.</b>')+' '+esc('До верхней границы вилки — +'+money(r.full/12)+'/мес.'+(r.part<r.full?'; в 3 случаях из 10 — +'+money(r.part/12)+'/мес.':''))+'.'+tail;
  }
  const offer=offers2732()[0];
  if(offer?.kind==='promotion'){const el=sec.querySelector('.offer2732'),t=promoEffect27524(offer,j);if(el&&t)el.textContent+=' · '+t;}
  // Под главными кнопками, а не над ними: «Повышение зарплаты» остаётся на первом экране телефона.
  const m=sec.querySelector('.main2732')||sec.querySelector('.money2732');
  if(m){
   const rk=rank27524(j),note=respNote27524(j),line=document.createElement('p');
   line.className='resp27524 sub2732';
   line.textContent='Ответственность: '+rankName27524(rk,j)+(note?' — '+note:'')+' · вилка '+bandLine27524(j).replace(' на руки','');
   m.after(line);
  }
 }catch(e){console.error(e);}
 return out;
};
