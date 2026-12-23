'use strict';
// 417 «Служба: что можно в армии» (жалоба владелицы 22.12: «на время армии вообще все действия стоит пересмотреть»).
// На обязательной службе 333 (полной, не по субботам) игра предлагала то, чего в армии не сделать: свидания и кино,
// поездки и отпуск, переезд и аренду, новые клубы, курсы, практику, питомца из приюта, своё дело, «Стать родителем».
// Одно правило «на службе» — dutyAt417(t) поверх heroAway416(t) (why 'service': full333svc — идущая служба и месяцы
// по плану призыва; служба по субботам — дома). Аудит и решения — CHANGES-417.txt.
//  1) Кнопки: невозможное — серым с причиной «Вы на службе до …» (show — по таблице заголовков и подписей окон;
//     «Найти действие» — cfg417.ids; причины — travelWhy52, languageStayWhy53, meetingWhy53, initiativeWhy68 (партнёр не
//     зовёт жить вместе и не заводит разговор о ребёнке, новые люди не зовут на свидание), toPartnerWhy377).
//     Запасной замок — сами функции (joinClub19, assign, startDate18, start343, startEnterprise152, rentHouse41,
//     buyHouse41, enterDorm68, queueMove68, requestPet38, requestHousehold54 'cohabit'): тост и ничего.
//     Новое обязательство с часами (gate276) — окно «Вы на службе» вместо «Неделя не сходится»; лечение 281 и
//     признание диплома — как были.
//  2) Замена: «Встречи · Имя» — окно «Общение · Имя», как с человеком далеко 275.43 (написать, созвониться), без
//     «Съездить в гости». Предложить брак можно (по телефону) — свадьба 359 на месяцы службы переносится на месяц после.
//  3) События: приглашения на праздники близких не приходят; на прощание — только с самыми близкими (родители, братья и
//     сёстры, бабушки и дедушки, дети, партнёр): в вашем городе — отпустят, в другом — соболезнования (поездка серая);
//     командировки, передержка питомца, местные события, каталог и заметки города молчат (как в поездке 278);
//     сцены «жизни у родителей» 303 и переломы 379 ждут конца службы; мысли 277.1 с кнопками в недоступное не приходят;
//     месячный шанс беременности пары не бросается.
//  4) Ход месяца: в месяц службы дела расписания, которые на службе не идут (cfg417.pause), — на паузе, после службы
//     продолжаются; клубы не платятся и не занимают часы (clubParticipation245 — одна проверка для взноса, строки
//     «Финансов», прогноза и недели: прогноз = факт).
// Самостоятельные шаги 325/385/386/412 уже смотрят heroAt278 (служба — не дома), решения 382 — по кнопкам окна.
// Под navigator.webdriver ход жизни меняется только с window.__fix417On. Отрисовка не пишет в s, Math.random не
// тратится, верхних let/var нет.
const B417={};
for(const k of ['actionCatalog24','show','gate276','assign','joinClub19','startDate18','start343','startEnterprise152','rentHouse41',
 'buyHouse41','enterDorm68','queueMove68','moveOptions68','requestPet38','requestHousehold54','travelWhy52','languageStayWhy53',
 'meetingWhy53','initiativeWhy68','toPartnerWhy377','offerOccasion54','createFuneral27523','offerBusiness54','makeSittingOffer38',
 'pregnancyChance','tripNow278','candidateList2771','cond379','month303','clubParticipation245','meetingsMenu53','trip27543',
 'placeLine27543','advanceMonth','at27514','pauseTask05','taskList05','due359','charge359','engMonth359','decide359','wedMenu359',
 'items359','moveEng359','monthly412'])B417[k]=typeof window[k]==='function'?window[k]:null;
const Z417={inMenu:0,at:0,rec:null};
function on417(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix417On;}catch(e){return false;}}
function t417(){return s?.clock?.ticks??0;}
function fin417(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
// На службе в месяц t: {why:'service', until, text} или null. Только чтение.
function duty417(t){
 try{if(!s||s.dead||typeof heroAway416!=='function')return null;const A=heroAway416(Number.isFinite(t)?t:t417());return A&&A.why==='service'?A:null;}catch(e){return null;}
}
function onDuty417(t){return !!duty417(t);}
window.onDuty417=onDuty417;
// Новое дело начнётся со следующего месяца: на службе сейчас или с ближайшего месяца.
function dutyAt417(){if(!on417())return null;const T=t417();return duty417(T)||duty417(T+1);}
function ym417(t,f){try{return ymLabel333(tickYM333(t)+(typeof draftShift408==='function'?draftShift408():0),f);}catch(e){return '';}}
function why417(A){
 A=A||dutyAt417();if(!A)return '';
 const T=t417(),D=Number.isFinite(A.until)?ym417(A.until,'since'):'';
 if(!duty417(T))return T417.whySoon.replace('{S}',ym417(T+1,'since')).replace('{D}',D);
 return T417.why.replace('{D}',D);
}
function quiet417(){try{return typeof quiet403==='function'&&!!quiet403();}catch(e){return false;}}
function no417(A){const w=why417(A);if(w&&!quiet417())try{toast(w+'.');}catch(e){}return w;}
// Нажатие игрока, а не ход месяца, год или исполнение очереди (там шаги уже проверены: 385/412, покупка из очереди).
function click417(){try{return !(typeof time276==='object'&&time276&&(time276.auto>0||time276.force>0));}catch(e){return true;}}
// Только сейчас на службе (не в месяц перед ней): то, что не занимает часов и кончается до службы, — можно.
function dutyNow417(){return on417()?duty417(t417()):null;}
// Тик, за который считают: ход месяца и прогноз (at27514) — свой тик; экран и monthlyBudget — ближайший месяц.
function tgt417(){const T=t417();try{return Z417.at>0||typeof time276==='object'&&time276&&time276.auto>0?T:T+1;}catch(e){return T+1;}}

// ---------- 1. «Найти действие» ----------
if(B417.actionCatalog24)actionCatalog24=function(...a){
 const L=B417.actionCatalog24.apply(this,a);
 try{const A=dutyAt417();if(A&&Array.isArray(L)){const w=why417(A);for(const x of L)if(x&&!x.reason&&cfg417.ids.includes(x.id))x.reason=w;}}catch(e){console.error(e);}
 return L;
};

// ---------- 1. Окна: невозможное — серым с причиной ----------
// t — заголовок окна, l — начало подписи варианта (без них — все варианты окна, кроме «Назад», «Закрыть»…).
const R417=[
 {t:/^Чем хочется заняться/},
 {t:/^Хобби и общение$/,l:/^Разовое занятие/},
 {t:/^(Клубы и секции|Клубы и регулярные занятия|Клубы по языкам)$/,join:1},
 {l:/^Записаться · /},
 {l:/^Сон и восстановление/},
 {t:/^Поездки и отпуск$/,l:/^(Отпуск дома|Поездка по стране|Отпуск за границей)/},
 {t:/^(Отпуск дома|Куда поехать · |Страна поездки)/},
 {t:/^Жильё и дорога$/,l:/^(Снять комнату|Купить квартиру или дом|Студенческое общежитие|Искать работу ближе)/,now:1},
 {t:/^(Аренда|Покупка) · /,l:/^(Квартира|Комната|Дом|Таунхаус|Апартаменты|Студенческое|Место)/,now:1},
 {t:/^С кем жить\?$/,now:1},
 {t:/^Транспорт домохозяйства$/,l:/^(Купить автомобиль|Купить велосипед)/,now:1},
 {t:/^Транспорт домохозяйства$/,l:/^Обучение и допуск/},
 {l:/^(Обсудить съезд|Предложить жить вместе|Пригласить к себе|Пригласить переехать к себе|Переехать к партнёру|Лучше я к тебе)/},
 {t:/^Животные дома$/,l:/^(Взять из приюта|Взять у прежних хозяев|Найти заводчика|Просьбы о передержке)/},
 {t:/^Личная жизнь$/,l:/^(Романтический поиск|Близость без отношений|Гей-бар)/},
 {t:/^Знакомства на стороне$/,l:/^(Включить романтический поиск|Знакомые и продолжение)/},
 {t:/^(Уже знакомы|ЛГБТ и сообщество|Связь на стороне)$/},
 {t:/^Стать родителем$/,l:/^(Зачатие|ЭКО|Усыновление|Суррогатное)/},
 {t:/^(Цикл ЭКО|Попытка зачатия|Донорское ЭКО|Суррогатное материнство|ЭКО с донорской)/,l:/^(Оплатить|Попробовать|Начать)/},
 {l:/^(Пригласить на свидание|Предложить тайные отношения|Сходить в гей-бар|Записаться на выставку|Сходить в кафе с собакой)/},
 {l:/^(Помогать сам|Взять к себе|Приезжать по выходным|Взять уход на себя)/},
 {t:/^Открыть своё дело/},
 {t:/^Встречи · /},
 {l:/^В гости · /},
 {t:/^Общение · /,l:/^Позвать к себе в гости/,force:1} // 323: «живёт в вашем городе — позовите на встречу» — неправда на службе
];
const KEEP417=/^(Назад|Закрыть|Отмена|Отказаться|Не сейчас|Понятно|Регулярная помощь|Решить позже|Тихо|Остаться)/;
function clubNames417(){try{return (s.clubs19?.memberships||[]).filter(m=>m&&m.status!=='left').map(m=>clubsCatalog19[m.type]?.name).filter(Boolean);}catch(e){return [];}}
function gray417(title,opts){
 const A=dutyAt417();if(!A||!Array.isArray(opts))return opts;
 const now=!!duty417(t417()),wed=Z417.wedGray||null;
 const T=String(title||''),rules=R417.filter(r=>(!r.t||r.t.test(T))&&(!r.now||now));if(!rules.length&&!wed)return opts;
 const w=why417(A),mine=clubNames417();
 return opts.map(o=>{
  if(!o||o.keep)return o;
  const L=String(o.label||'').replace(/\s+/g,' ').trim();
  if(KEEP417.test(L))return o;
  if(wed&&wed.has(L))return {...o,disabled:true,why:wed.get(L),hint:wed.get(L),svc417:1}; // «Дата · …» свадьбы на месяц службы
  for(const r of rules){
   if(o.disabled&&!r.force)continue;
   if(r.l&&!r.l.test(L))continue;
   if(!r.l&&!r.t)continue;
   if(r.join&&/ · /.test(L)&&mine.some(n=>L.startsWith(n)))continue; // свой клуб: открыть, поставить на паузу, выйти
   return {...o,disabled:true,why:w,hint:w,svc417:1};
  }
  return o;
 });
}
if(B417.show)show=function(title,text,opts,...a){
 try{if(on417())opts=gray417(title,opts);}catch(e){console.error(e);}
 return B417.show.call(this,title,text,opts,...a);
};

// Новое обязательство с часами (gate276): на службе — окно «Вы на службе» вместо «Неделя не сходится».
if(B417.gate276)gate276=function(item,...a){
 try{
  const A=item&&item.hours>0&&click417()?dutyAt417():null;
  if(A&&item.area!=='work'&&!cfg417.gateOk.test(String(item.label||''))){
   let blocked=false;try{blocked=!!(item.blocked&&item.blocked());}catch(e){}
   if(blocked)return true;
   if(quiet417())return false; // решение 382, шаг 385/386, проба 351 — без окна
   const w=why417(A);
   setTimeout(()=>{try{show(T417.gate.title,(duty417(t417())?T417.gate.text:T417.gate.textSoon).replace('{W}',w),[{label:T417.gate.ok,fn:()=>{if(item.back)item.back();else closeModal();}}]);}catch(e){console.error(e);}},0);
   return false;
  }
 }catch(e){console.error(e);}
 return B417.gate276.call(this,item,...a);
};
if(B417.assign)assign=function(kind,...a){
 try{const A=cfg417.assign.includes(kind)&&click417()?dutyAt417():null;if(A){no417(A);return;}}catch(e){console.error(e);}
 return B417.assign.call(this,kind,...a);
};
// Запасной замок: нажатие игрока на то, что на службе не начать. Дела с часами — и в месяц перед службой (начнутся уже
// там); без часов (аренда, покупка, общежитие, переезд — в том числе «Уехать из страны» по повестке) — только на службе.
// Ход месяца, год и очередь (шаги 385/412, покупка queueHouseBuy41) замок не трогает: они проверены раньше.
const hoursLock417=['joinClub19','startDate18','start343','startEnterprise152','requestPet38'],nowLock417=['rentHouse41','buyHouse41','enterDorm68','queueMove68'];
for(const k of [...hoursLock417,...nowLock417])
 if(B417[k])window[k]=function(...a){try{const A=click417()?(nowLock417.includes(k)?dutyNow417():dutyAt417()):null;if(A){no417(A);return false;}}catch(e){console.error(e);}return B417[k].apply(this,a);};
if(B417.requestHousehold54)requestHousehold54=function(topic,...a){
 try{const A=topic==='cohabit'&&click417()?dutyAt417():null;if(A){no417(A);return false;}}catch(e){console.error(e);}
 return B417.requestHousehold54.call(this,topic,...a);
};
// Переезд по пути «Документы и переезд»: на службе — окно с причиной вместо бюджета переезда (в месяц перед службой —
// можно: «Уехать из страны» снимает службу).
if(B417.moveOptions68)moveOptions68=function(...a){
 try{const A=click417()?dutyNow417():null;if(A){show(T417.gate.title,T417.move.replace('{W}',why417(A)),[{label:T417.gate.ok,fn:()=>closeModal()}]);return;}}catch(e){console.error(e);}
 return B417.moveOptions68.apply(this,a);
};
// Причины в списках «почему нельзя».
function addWhy417(why,t){
 const A=on417()?(Number.isFinite(t)?duty417(t)||duty417(t417()):dutyAt417()):null;if(!A)return why;
 const w=why417(A);if(Array.isArray(why)){if(!why.includes(w))why.push(w);return why;}
 return why||w;
}
if(B417.travelWhy52)travelWhy52=function(d,...a){
 const r=B417.travelWhy52.call(this,d,...a);
 try{return addWhy417(r,fin417(d?.departure,t417()+1));}catch(e){console.error(e);return r;}
};
if(B417.languageStayWhy53)languageStayWhy53=function(...a){const r=B417.languageStayWhy53.apply(this,a);try{return addWhy417(r);}catch(e){return r;}};
if(B417.meetingWhy53)meetingWhy53=function(p,kind,...a){
 const r=B417.meetingWhy53.call(this,p,kind,...a);
 try{if(Array.isArray(r)&&dutyAt417()){const w=why417();const out=r.filter(x=>!/^служба до /.test(String(x)));if(!out.includes(w))out.push(w);return out;}}catch(e){console.error(e);}
 return r;
};
if(B417.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 const r=B417.initiativeWhy68.call(this,p,kind,...a);
 try{
  if(r||!p||!dutyAt417())return r;
  const partner=typeof currentPartner==='function'&&currentPartner()?.id===p.id;
  if(partner?['cohabit','children'].includes(kind):['date','pair'].includes(kind))return why417();
 }catch(e){console.error(e);}
 return r;
};
if(B417.toPartnerWhy377)toPartnerWhy377=function(...a){
 const r=B417.toPartnerWhy377.apply(this,a);
 try{if(!r&&dutyAt417())return why417();}catch(e){console.error(e);}
 return r;
};

// ---------- 2. Встречи на службе — написать или созвониться ----------
if(B417.meetingsMenu53)meetingsMenu53=function(id,...a){
 try{
  const p=typeof living==='function'?living(id):null;
  if(p&&dutyAt417()&&typeof distanceMenu27543==='function'&&typeof distanceText27543==='object'){
   const T=distanceText27543,o=T.offline;
   T.offline=T417.meet.offline.replace('{W}',why417());Z417.inMenu++;
   try{return distanceMenu27543(id);}finally{T.offline=o;Z417.inMenu--;}
  }
 }catch(e){console.error(e);}
 return B417.meetingsMenu53.call(this,id,...a);
};
if(B417.trip27543)trip27543=function(p,...a){try{if(dutyAt417())return null;}catch(e){}return B417.trip27543.call(this,p,...a);};
if(B417.placeLine27543)placeLine27543=function(p,...a){
 try{
  if(Z417.inMenu&&p&&!(typeof far27543==='function'&&far27543(p))){
   const R=typeof role27543==='function'?role27543(p):(p.role||''),C=(typeof cityOf27543==='function'?cityOf27543(p):p.city18)||residenceCity();
   return (duty417(t417())?T417.meet.place:T417.meet.placeSoon).replace('{R}',R).replace('{C}',C);
  }
 }catch(e){console.error(e);}
 return B417.placeLine27543.call(this,p,...a);
};

// ---------- 3. События, которые приходят сами ----------
function closeKin417(p){
 if(!p)return false;
 try{if(typeof currentPartner==='function'&&currentPartner()?.id===p.id)return true;}catch(e){}
 if(p.married||p.role==='Партнер')return true;
 return ['Мать','Отец','Брат','Сестра','Сиблинг','Ребенок','Сын','Дочь','Бабушка','Дедушка'].includes(p.role);
}
if(B417.offerOccasion54)offerOccasion54=function(host,kind,...a){
 try{if(kind!=='funeral'&&dutyAt417())return null;}catch(e){console.error(e);}
 return B417.offerOccasion54.call(this,host,kind,...a);
};
// Прощание: на службе — только с самыми близкими (в своём городе отпустят; в другом поездка серая — соболезнования).
if(B417.createFuneral27523)createFuneral27523=function(dead,...a){
 try{if(dead&&!dead.funeral27523&&dutyAt417()&&!closeKin417(dead)){dead.funeral27523=true;return null;}}catch(e){console.error(e);}
 return B417.createFuneral27523.call(this,dead,...a);
};
for(const k of ['offerBusiness54','makeSittingOffer38'])if(B417[k])window[k]=function(...a){try{if(dutyAt417())return null;}catch(e){}return B417[k].apply(this,a);};
if(B417.pregnancyChance)pregnancyChance=function(p,explicit=false,...a){
 try{if(!explicit&&on417()&&duty417(t417()))return;}catch(e){}
 return B417.pregnancyChance.call(this,p,explicit,...a);
};
// Местные события, заметки города и каталог молчат, как в поездке (278 withTripNow278 смотрит tripNow278).
if(B417.tripNow278)tripNow278=function(...a){try{if(on417()&&duty417(t417()))return true;}catch(e){}return B417.tripNow278.apply(this,a);};
if(B417.candidateList2771)candidateList2771=function(...a){
 const L=B417.candidateList2771.apply(this,a);
 try{if(Array.isArray(L)&&on417()&&duty417(t417()))return L.filter(c=>c&&!cfg417.thoughtsOff.includes(c.src)&&!cfg417.thoughtsOffRe.test(String(c.src||'')));}catch(e){console.error(e);}
 return L;
};
if(B417.cond379)cond379=function(...a){try{if(on417()&&duty417(t417()))return null;}catch(e){}return B417.cond379.apply(this,a);};
if(B417.month303)month303=function(...a){try{if(on417()&&duty417(t417()))return;}catch(e){}return B417.month303.apply(this,a);};

// ---------- 4. Клубы и дела расписания на службе ----------
// Прогноз 27514 считает на сдвинутом тике (at27514): глубину вызова помним, чтобы знать, за какой месяц считаем.
if(B417.at27514)at27514=function(...a){Z417.at++;try{return B417.at27514.apply(this,a);}finally{Z417.at--;}};
// Одна проверка для взноса (clubCharges19 — в ходе месяца), строки «Клубы» (lines27514, в прогнозе — на тике at27514,
// monthlyBudget и неделя 276 на экране — ближайший месяц): клуб на службе не платится и не занимает часы.
if(B417.clubParticipation245)clubParticipation245=function(m,...a){
 try{if(on417()&&duty417(tgt417()))return false;}catch(e){}
 return B417.clubParticipation245.call(this,m,...a);
};
// Взнос клуба после шага «своего плана» 412 в прогнозе — то же правило: на службе клуб не платится.
if(B417.monthly412)monthly412=function(pl,...a){try{if(pl&&pl.k==='hobby'&&on417()&&duty417(tgt417()))return 0;}catch(e){}return B417.monthly412.call(this,pl,...a);};
function names417(list){const L=[...new Set(list)];return L.length>3?L.slice(0,3).join(', ')+' и ещё '+(L.length-3):L.join(', ');}
// Дело «вживую», которое на службе не идёт (прощание с близким — идёт: отпускают).
function pauseKind417(t){
 if(!t||!cfg417.pause.includes(t.kind))return false;
 if(t.kind==='occasion54'){try{const q=(s.events54?.invitations||[]).find(q=>q&&q.id===t.occasion54);if(q&&q.kind==='funeral')return false;}catch(e){}}
 return true;
}
function liveState417(t){return t.progress>0||t.svc417==='running'?'running':'planned';}
// Месяц T (тот, что сейчас начнётся): на службе — дела на паузу, после службы — снова. Записи — после хода месяца
// (после «Служба началась» / «Служба окончена»): Z417.rec.
function tasks417(T){
 const tasks=s?.clock?.tasks;if(!Array.isArray(tasks))return;
 const A=duty417(T),out=[];
 if(A){
  for(const t of tasks)if(pauseKind417(t)&&!['paused','completed','cancelled'].includes(t.state)){t.svc417=t.state||'planned';t.state='paused';out.push(t.label||'');}
  if(out.length){
   const z=s.fix417??={},key=fin417(A.until);
   if(z.rec!==key){z.rec=key;Z417.rec={k:'on',L:out};}
  }
 }else{
  for(const t of tasks)if(t&&t.svc417){if(t.state==='paused')t.state=liveState417(t);delete t.svc417;out.push(t.label||'');}
  if(out.length)Z417.rec={k:'off',L:out};
 }
}
function rec417(){
 const R=Z417.rec;Z417.rec=null;if(!R)return;
 const L=names417(R.L.filter(Boolean));
 if(R.k==='on')log(T417.tasks.title,T417.tasks.text.replace('{L}',L),'Служба');
 else log(T417.tasks.back,T417.tasks.backText.replace('{L}',L),'Служба');
}
// «Занятия по записи» (startDue90, 275.90): плата при начале — только за дела, которые в этот месяц правда начнутся
// (на службе — на паузе; после службы — снова). Обёртка ставится после загрузки (fixes27590.js — позже этого файла).
function wrapStart417(){
 if(typeof startDue90!=='function'||startDue90.w417)return;
 const b=startDue90;
 startDue90=function(...a){
  if(!on417()||!s?.clock?.tasks)return b.apply(this,a);
  const T=tgt417(),on=!!duty417(T),keep=[];
  try{for(const t of s.clock.tasks){if(!t)continue;if(on&&t.state==='planned'&&pauseKind417(t)){keep.push([t,t.state]);t.state='paused';}else if(!on&&t.svc417&&t.state==='paused'){keep.push([t,t.state]);t.state=liveState417(t);}}}catch(e){console.error(e);}
  try{return b.apply(this,a);}finally{for(const [t,st] of keep)t.state=st;}
 };
 startDue90.w417=1;
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{try{wrapStart417();}catch(e){console.error(e);}});
// «Продолжить» у дела, поставленного на паузу службой, — на службе нельзя.
if(B417.pauseTask05)pauseTask05=function(id,...a){
 try{const t=(s?.clock?.tasks||[]).find(t=>t&&t.id===id);const A=t&&t.svc417&&t.state==='paused'?dutyAt417():null;if(A){no417(A);return;}}catch(e){console.error(e);}
 return B417.pauseTask05.call(this,id,...a);
};
if(B417.taskList05)taskList05=function(...a){
 let html=B417.taskList05.apply(this,a);
 try{
  const A=dutyAt417();
  if(A&&typeof html==='string'){const w=why417(A);for(const t of s.clock.tasks||[])if(t&&t.svc417&&t.state==='paused')html=html.split(`<button class="small" onclick="pauseTask05('${t.id}')">Продолжить</button>`).join(`<button class="small" disabled title="${esc(w)}">Продолжить</button>`);}
 }catch(e){console.error(e);}
 return html;
};
// Свадьба 359 на месяц службы — на месяц после неё. Дата — чистая функция: служба по svc333 на тике свадьбы (идущая и
// по плану призыва; без ответа на повестку месяц сам решит «служба», отсрочка, плата и отзыв повестки — переноса нет).
// Её видят прогноз (due359 на тике at27514), месяц (charge359, engMonth359), «хватит ли» (decide359), окно и пункт.
function wedAt417(W){
 if(!W||!Number.isFinite(W.at)||!on417())return W?.at;
 const A=duty417(W.at);return A&&Number.isFinite(A.until)&&A.until>W.at?A.until:W.at;
}
function withWed417(fn){
 return function(...a){
  const W=s?.wed359?.eng;let at0=null,eff=null;
  try{if(W&&W.st==='eng'){eff=wedAt417(W);if(eff!==W.at){at0=W.at;W.at=eff;}}}catch(e){console.error(e);}
  try{return fn.apply(this,a);}finally{if(at0!=null&&W.at===eff)W.at=at0;}
 };
}
for(const k of ['due359','charge359','engMonth359','decide359','items359'])if(B417[k])window[k]=withWed417(B417[k]);
// Окно свадьбы: дата — с учётом службы; «Дата · …» на месяц службы — серая с причиной.
if(B417.wedMenu359)wedMenu359=withWed417(function(...a){
 const P=typeof engP359==='function'?engP359():null,map=new Map();
 try{
  if(P&&on417()&&typeof wed359Cfg==='object'){
   const t=typeof t359==='function'?t359():t417();
   for(const k of wed359Cfg.dates||[]){const A=duty417(t+k);if(A)map.set(String(fill359(T359.eng.date,P,{D:nom359(t+k)})).replace(/\s+/g,' ').trim(),why417(A));}
  }
 }catch(e){console.error(e);}
 const o=Z417.wedGray;Z417.wedGray=map.size?map:null;
 try{return B417.wedMenu359.apply(this,a);}finally{Z417.wedGray=o;}
});
if(B417.moveEng359)moveEng359=function(at,...a){
 try{const A=on417()&&click417()?duty417(at):null;if(A){no417(A);return;}}catch(e){console.error(e);}
 return B417.moveEng359.call(this,at,...a);
};
// Запись «Свадьба после службы» — один раз на новую дату (после хода месяца).
function wedRec417(){
 const W=s?.wed359?.eng;if(!W||W.st!=='eng')return;
 const eff=wedAt417(W);if(eff===W.at||W.rec417===eff)return;
 W.rec417=eff;
 const P=typeof living==='function'?living(W.pid):null;
 log(T417.wed.title.replace('{N}',P?.name||''),T417.wed.text.replace('{D}',typeof mon359==='function'?mon359(eff):ym417(eff,'in')),'Семья',true);
}
if(B417.advanceMonth)advanceMonth=function(...a){
 let go=false;
 try{if(on417()&&s&&!s.dead&&!(s.pending||[]).length){go=true;Z417.rec=null;tasks417(t417()+1);}}catch(e){console.error(e);}
 const T0=t417();
 const r=B417.advanceMonth.apply(this,a);
 try{if(go&&s&&!s.dead&&t417()>T0){rec417();wedRec417();}else Z417.rec=null;}catch(e){console.error(e);}
 return r;
};
