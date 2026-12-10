'use strict';
/* Сборка 275.78 «Пачка P1: забота и переезды» (CHANGES-275.txt, раздел 275.78; план backlog-0512, пункт 12). Подключается
   последним перед forks306.js; числа и слова — fixes27578-data.js. Тест — tools/verify27578_care.js (BASE=1 — без файлов).
   Случайные числа игры не тратятся (h2752; rel — под calm282); окна и отрисовка ничего не пишут; прогноз = факт.
   1. Диагноз родителя создаёт потребность в уходе: болезнь или травма parentHealth143 (деменция, инсульт, сердечная
      недостаточность…) даёт часы помощи в быту по таблице diag27578 — обёртки updateAging58 и need27561 (то же число в
      месяце, в строке «Уход за родными» и прогнозе). Окно уведомления «Поставили диагноз» и травм — не «Прочитано», а
      «Приехать» (в своём городе — встречи meetingsMenu53, в другом — поездка в гости visitPersonMenu62), «Позвонить»
      (call27543 — прежнее дело «Наладить разговор») и «Организовать уход» (окно «… · возраст и помощь», elderMenu58).
   2. «Помогать самому» не срабатывает молча: setElderCare58 'self' — часы по неделе 276 без запаса (нужно минус то, что
      уже идёт сейчас; приостановленный уход часов не освобождает): помещается — договорённость ставится, нет — окно
      «Неделя не сходится» (time276). Любой отказ без окна (не тот город, поездка, деньги, повтор раньше срока, родные не
      согласны) — всплывающая причина (elderWhy27578), если вызвано нажатием. Причины серых кнопок 273.10/275.75 — свои.
   3. Окно переезда (moveConfirm68 → карточка 273 moveBuild2734): строка «Что изменится» и раздел «Что изменится с
      переездом» в «Подробнее» — работа (за границей кончается в finishMove16; в другом городе — дорога commuteFor16:
      120 мин, гибрид ×0,4, удалённая остаётся), учёба (t.blocked trajectory16), своё дело (businessPresent263), заказчики
      (clientInvitation50 — только в стране), дети и новая школа, секции детей и ваши клубы (пауза childClubMonth55,
      clubs19), аренда и залог (leaveHome, finance43 — через delay мес.), уход за родными (пауза elderCareMonth58), смена
      в лагере (campsMonth307 отменяет с reason 'move'), обещание 307, транспорт — строкой 273.7 (leaving2737, план
      choiceText2737). Под главной кнопкой — «Передумать можно до переезда».
   4. Партнёр в переезде по пути (finishMove16) и «Присоединиться к семье» (relocateWithFamily): ответ партнёра
      (ans27578: близость, доверие, напряжение, брак, общие дети, работа, граница, возраст, климат prefs2772; h2752 по
      человеку, месту и полугодию) — «согласен ехать» / «не хочет уезжать» / «тогда всё»; в карточке — ряд «Партнёр»
      («Вместе · Имя», «Без партнёра · Имя»), выбор — память страницы до «Запланировать переезд», потом поле задачи
      t.mate27578. При переезде (обёртка familyAfterMove270): вместе — партнёр переезжает (работа остаётся там),
      запись «Переезд вдвоём · Имя»; остаётся — прощание (текст записи «Живёте раздельно», напряжение +3/+5); «тогда
      всё» (не в браке) — расставание той же записью. Другие пути (moveHome, enterDorm68…) — только честное прощание.
   5. Дети при переезде (familyWithMove270 — как было): у детей 6–17, переехавших с вами, — новая школа: оценки −3
      (за границей −5, если прежний путь их уже не снизил), реакция по возрасту (kid27578, h2752), напряжение с вами;
      дописка к записи «Дети переехали с вами».
   6. Родитель-пенсионер, переехавший к вам (inviteMove family61), — занятие «Пенсия», а не «Поиск работы после
      переезда»; старые сохранения поправляет месяц.
   По проверке: помощь больше не нужна — договорённость снимается в месяце (careEnds27578), травма на тике срока — 0 часов;
   «Вернуться к родителям» партнёра не трогает; план «Присоединиться к семье» — pend27578 (и через окно питомцев); работа
   партнёра — jobPlan27578 (сохраняет или находит по профессии через 1–3 / 3–12 мес.); задача без выбора — только прощание. */

const B27578={};
for(const k of ['updateAging58','need27561','openDecision24','setElderCare58','moveBuild2734','moveOpts2734','movePayRow2734',
 'task16','finishMove16','relocateWithFamily','familyAfterMove270','familyWithMove270','finishTask','autonomousMonth','advanceMonth',
 'rollYear','resolvePending','elderCareMonth58','extras27514','monthlyBudget','monthlyFinance','partnerIncome54'])
 B27578[k]=typeof window[k]==='function'?window[k]:null;
const on27578=typeof diag27578!=='undefined'&&typeof T27578!=='undefined';

// ---------- 0. Помощники ----------
function fill27578(t,o={}){let x=String(t??'');for(const [k,v] of Object.entries(o))if(v!=null)x=x.split('{'+k+'}').join(String(v));return x;}
function tick27578(){return s?.clock?.ticks??0;}
function given27578(p){try{return typeof given27536==='function'?given27536(p):String(p?.name||'').split(' ')[0];}catch(e){return String(p?.name||'');}}
function gen27578(p,pair){return Array.isArray(pair)?pair[p?.gender==='f'?1:0]:pair;}
function low27578(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}
function cap27578(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function role27578(p){let r='';try{r=typeof kinLabel2757==='function'?kinLabel2757(p):(p.role||'');}catch(e){r=p?.role||'';}r=low27578(r);return (r?r+' — ':'')+(p?.name||'');}
function since27578(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):String(dateLabel86(t));}catch(e){return '';}}
function calm27578(fn){return typeof calm282==='function'?calm282(fn):fn();}
function userAct27578(){try{const e=typeof window!=='undefined'?window.event:null;return !!e&&/^(click|pointer|mouse|touch|key)/.test(String(e.type||''));}catch(e){return false;}}
function list27578(a){a=a.filter(Boolean);return a.length>1?a.slice(0,-1).join(', ')+' и '+a.at(-1):a[0]||'';}
let month27578=0;
for(const name of ['advanceMonth','rollYear'])if(B27578[name])window[name]=function(...args){month27578++;try{return B27578[name].apply(this,args);}finally{month27578--;}};

// ======================= 1. Диагноз — потребность в уходе и окно =======================
// Часы по болезни или травме родителя — чистая функция (читает только parentHealth143 и возраст).
function diagNeed27578(p){
 const H=p?.parentHealth143;
 if(!on27578||!p||!p.alive||!H||!(p.age>=18))return 0;
 // Травма кончается в месяц срока (parentHealthMonth143 — раньше agingMonth58): на тике прогноза её уже нет.
 if(H.kind==='injury'&&H.status==='active'&&Number.isFinite(H.due)&&H.due<=tick27578())return 0;
 const v=diag27578.need[H.name]?.[H.status]||0;
 if(!(v>0))return 0;
 return H.name==='Деменция'&&p.age>=diag27578.oldAge?Math.max(v,8):v;
}
if(on27578&&B27578.updateAging58)updateAging58=function(p,...rest){
 const a=B27578.updateAging58.call(this,p,...rest);
 try{const d=diagNeed27578(p);if(a&&d>(a.need||0))a.need=d;}catch(e){console.error(e);}
 return a;
};
// Прогноз и строка «Уход за родными» (275.61) — та же потребность без записи.
if(on27578&&B27578.need27561)need27561=function(p,...rest){
 const n=B27578.need27561.call(this,p,...rest);
 try{return Math.max(n||0,diagNeed27578(p));}catch(e){return n;}
};
// Потребность на сегодня без записи: возраст (формула updateAging58) и диагноз.
function needNow27578(p){
 if(!p)return 0;
 if(typeof need27561==='function')return need27561(p);
 const health=p.bio27?.health??90,ind=Math.round(bounded(100-Math.max(0,p.age-65)*1.7-Math.max(0,70-health)*.45,15,100));
 return Math.max(p.age<65?0:ind<40?8:ind<60?5:ind<78?2:0,diagNeed27578(p));
}
function diagFor27578(q){
 if(!on27578||!q||q.type!=='parentCare136'||!s||s.dead||s.age<18)return null;
 if(!diag27578.titles.includes(String(q.title||'')))return null;
 const p=typeof living==='function'?living(q.personId):null;
 if(!p||p.parentHealth143?.status!=='active')return null;
 if(typeof relative2757==='function'&&!relative2757(p))return null;
 return p;
}
function local27578(p){try{return typeof elderLocal58==='function'?elderLocal58(p):p.country===s.country&&(!p.city18||p.city18===residenceCity());}catch(e){return false;}}
function careText27578(p){
 const c=p.aging58?.care,D=T27578.diag.care;if(!c)return '';
 if(c.status!=='active')return D.paused;
 return fill27578(D[c.mode]||'',{N:c.mode==='relative'?living(c.helper)?.name||'':''});
}
function diagOpts27578(q,p){
 const D=T27578.diag,need=needNow27578(p),read=()=>{if(q.status==='offered')q.status='read';};
 const run=fn=>()=>{read();try{fn();}catch(e){console.error(e);}if(typeof save==='function')save();};
 const out=[];
 if(local27578(p))out.push({label:D.goHere,fn:run(()=>meetingsMenu53(p.id))});
 else{
  let trip=null;try{trip=typeof trip27543==='function'?trip27543(p):null;}catch(e){trip=null;}
  const city=p.city18||'';
  out.push(trip?{label:fill27578(D.go,{X:trip.city}),fn:run(()=>visitPersonMenu62(p.id))}
   :{label:fill27578(D.go,{X:city}),disabled:true,why:s.age<18?D.goWhyAge:D.goWhyFar,fn:()=>{}});
 }
 let busy=false;try{busy=typeof talkBusy27543==='function'&&talkBusy27543(p);}catch(e){}
 out.push({label:D.call,disabled:busy,why:busy?D.callBusy:'',hint:busy?'':D.callHint,fn:run(()=>{if(typeof call27543==='function')call27543(p.id);else assign('talk',p.id);})});
 out.push(need>0?{label:D.organize,hint:fill27578(D.organizeHint,{H:need}),fn:run(()=>elderMenu58(p.id))}
  :{label:D.organize,disabled:true,why:D.organizeNo,fn:()=>{}});
 out.push({label:D.read,fn:()=>{read();if(typeof save==='function')save();if(typeof render==='function')render();}});
 return out;
}
function diagMenu27578(q,p){
 const D=T27578.diag,need=needNow27578(p),care=careText27578(p);
 const rows=[{label:D.what,value:q.title==='Поставили диагноз'?String(p.parentHealth143?.name||q.note||''):String(q.title),note:role27578(p)},
  {label:D.need,value:need>0?fill27578(D.needYes,{H:need}):D.needNo,note:[care?fill27578(D.careNow,{X:care}):'',diagNeed27578(p)>needNow27578({...p,parentHealth143:null})?(needNow27578({...p,parentHealth143:null})>0?D.needMore:D.needNote):''].filter(Boolean).join(' · ')},
  {label:D.where,value:local27578(p)?D.here:[p.city18,p.country!==s.country&&typeof countries==='object'?countries[p.country]?.name:''].filter(Boolean).join(', ')}];
 const opts=diagOpts27578(q,p),labels=opts.map(o=>o.label);
 const card={kind:'diag27578',area:T27578.area,rows,need:[],main:labels.slice(0,3),foot:[D.read],text:false};
 const open=()=>show(q.title,p.name+' · '+String(q.note||'').replace(p.name+' · ',''),opts);
 if(typeof nextCard273==='undefined'||nextCard273)return open();
 nextCard273=card;
 try{return open();}finally{nextCard273=null;}
}
if(on27578&&B27578.openDecision24)openDecision24=function(kind,id,...rest){
 try{
  if(kind==='life61'&&typeof liveNotice61==='function'){
   const q=decisionRecord24({kind,id});
   if(liveNotice61(q)){const p=diagFor27578(q);if(p)return diagMenu27578(q,p);}
  }
 }catch(e){console.error(e);}
 return B27578.openDecision24.call(this,kind,id,...rest);
};

// Помощь больше не нужна (выздоровление, конец травмы): договорённость снимается сама — в месяце, до оплаты; прогноз
// и monthlyBudget её уже не видят (та же проверка на тике расчёта). Правило «всегда оплачивать» 275.61 — своё.
function careEnds27578(p){
 const c=p?.alive&&p.aging58?.care;
 return !!(c&&p.elder27561?.mode!=='pay'&&!(needNow27578(p)>0));
}
function dropCare27578(p,month){
 const a=p.aging58,c=a?.care;if(!c)return;
 a.care=null;
 try{ageNote58(p,T27578.ended.note);}catch(e){}
 if(month)log(fill27578(T27578.ended.title,{N:p.name}),fill27578(gen27578(p,T27578.ended.text),{N:given27578(p),X:T27578.ended.mode[c.mode]||''}),'Семья',true);
}
if(on27578&&B27578.elderCareMonth58)elderCareMonth58=function(p,...rest){
 try{if(careEnds27578(p))dropCare27578(p,true);}catch(e){console.error(e);}
 return B27578.elderCareMonth58.call(this,p,...rest);
};
function endedFees27578(){
 return (s?.people||[]).filter(p=>p.aging58?.care?.mode==='servicePlayer'&&p.aging58.care.status==='active'&&careEnds27578(p)).reduce((n,p)=>n+localAmount16(p.aging58.care.fee,p.aging58.care.country),0);
}
if(on27578&&B27578.extras27514)extras27514=function(...args){
 const out=B27578.extras27514.apply(this,args);
 try{const d=endedFees27578(),e=out.find(x=>x.id==='elder');if(d>0&&e){e.v=Math.max(0,e.v-d);if(e.v<.5)out.splice(out.indexOf(e),1);}}catch(e){console.error(e);}
 return out;
};
if(on27578&&B27578.monthlyBudget)monthlyBudget=function(...args){
 const b=B27578.monthlyBudget.apply(this,args);
 try{if(b&&s&&!s.dead&&typeof at27514==='function'){const d=at27514(1,endedFees27578);if(d>0){b.cost-=d;b.free+=d;}}}catch(e){console.error(e);}
 return b;
};

// ======================= 2. «Помогать самому» — не молча, часы без запаса =======================
function retryAt27578(p,mode,helper){return Number(s?.generations58?.retry?.[p.id+':'+mode+':'+(helper||'')])||0;}
// Почему договориться не вышло — по тем же проверкам, что setElderCare58 (aging58.js) и time276; '' — причины нет.
function elderWhy27578(p,mode,helperId,t,retry0){
 const E=T27578.elder,N=given27578(p);
 if(s.age<18)return E.age;
 const need=needNow27578(p);
 if(!(need>0))return E.noNeed;
 if(mode==='self'){
  if(!local27578(p))return fill27578(E.far,{N});
  if(typeof travelActive52==='function'&&travelActive52()?.status==='away')return E.away;
  if(typeof languageStayActive53==='function'&&languageStayActive53())return E.lang;
  return fill27578(E.hours,{H:need});
 }
 if(mode==='relative'){
  const h=living(helperId),ok=typeof elderHelpers58==='function'&&elderHelpers58(p).some(x=>x.id===helperId);
  if(!ok)return fill27578(E.helper,{N:given27578(h)||''});
 }
 const fee=typeof elderCareFee58==='function'?elderCareFee58(p):0;
 if(mode==='serviceSelf'&&(p.privateCash||0)<fee)return fill27578(gen27578(p,E.cashSelf),{N});
 if(mode==='servicePlayer'){
  const v=typeof localAmount16==='function'?localAmount16(fee,p.country):fee,cash=typeof expenseAvailable231==='function'?expenseAvailable231():s.cash;
  if(cash<v)return fill27578(E.cashMe,{X:money(v-Math.max(0,cash))});
 }
 if(mode==='relative'||mode==='serviceSelf'){
  const at=retryAt27578(p,mode,helperId),who=mode==='relative'?living(helperId)||p:p;
  if(at>t&&at===retry0)return fill27578(E.retry,{X:since27578(at)});
  if(at===t+3&&at!==retry0)return fill27578(gen27578(who,E.refused),{N:given27578(who),X:since27578(at)});
 }
 return E.other;
}
if(on27578&&B27578.setElderCare58)setElderCare58=function(id,mode,helperId=null,...rest){
 const base=()=>B27578.setElderCare58.call(this,id,mode,helperId,...rest);
 const p=typeof living==='function'?living(id):null;
 if(!p||!s||s.dead||month27578)return base();
 const t=tick27578(),retry0=retryAt27578(p,mode,helperId);
 // «Остановить помощь», когда помощь уже не нужна: aging58 без потребности отвечал false — договорённость оставалась.
 if(mode==='none'&&p.aging58?.care&&!(needNow27578(p)>0)){dropCare27578(p,false);if(typeof save==='function')save();if(typeof render==='function')render();return true;}
 let out;
 // Часы — по неделе 276 и без запаса: нужно минус уход, который идёт сейчас; приостановленный уход часов не освобождает.
 // Помещается — договорённость ставится сразу (мерка capacity() в aging58 с прибавкой приостановленных часов не решает);
 // не помещается — прежнее окно «Неделя не сходится» (обёртка time276).
 if(mode==='self'&&s.age>=18&&typeof time276!=='undefined'&&!(time276.force>0)&&typeof week276==='function'&&typeof gateNumbers276==='function'&&typeof forceRun276==='function'){
  let fits=false;
  try{
   const blocked=typeof elderBlocked276==='function'&&elderBlocked276(p),a=p.aging58,now=a?.care?.mode==='self'&&a.care.status==='active'?a.care.hours||0:0,add=needNow27578(p)-now;
   fits=!blocked&&add>0&&gateNumbers276(week276(),{hours:add}).fits;
  }catch(e){console.error(e);fits=false;}
  if(fits){
   const r0=window.render;let drew=false;
   window.render=function(){drew=true;};
   try{out=forceRun276(base);}finally{window.render=r0;}
   if(drew&&typeof render==='function')render();
  }
 }
 if(out===undefined)out=base();
 try{
  const gate=typeof time276!=='undefined'&&time276.swallow;
  if(!out&&!gate&&userAct27578()&&typeof toast==='function'){
   const why=elderWhy27578(p,mode,helperId,t,retry0),el0=document.querySelector('.toast');
   // Окно «… · возраст и помощь» (273.10) само говорит об отказе родных — тогда второй тост не нужен.
   if(why)setTimeout(()=>{try{const el=document.querySelector('.toast');if(!el||el===el0)toast(why);}catch(e){}},0);
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 3. Окно переезда: что изменится =======================
function destOf27578(kind,id){try{const t=moveTarget68(kind,id);return t?{country:t.country,city:t.city,host:t.host||null,p:t.p||null}:null;}catch(e){return null;}}
function moved27578(d){return !!d&&(d.country!==s.country||d.city!==residenceCity());}
function lineV27578(id){
 try{const L=typeof at27514==='function'&&typeof lines27514==='function'?at27514(1,lines27514):null;const a=L&&[...(L.inc||[]),...(L.out||[])].find(l=>l.id===id);return a?Number(a.v)||0:0;}catch(e){return 0;}
}
function jobTitle27578(){return typeof jobTitle27516==='function'?jobTitle27516(s.job.title):String(s.job?.title||'');}
// Что изменится — пункты {short, text}; только то, что правда сделают переезд и следующий месяц.
function moveLoss27578(kind,id,d,home){
 const M=T27578.move,out=[];
 if(!on27578||!d||!moved27578(d)||!s||s.dead)return out;
 const abroad=d.country!==s.country,here=residenceCity();
 // Работа
 if(s.job){
  const title=jobTitle27578(),w=s.job.workplace||{};
  if(abroad)out.push({short:M.jobAbroadShort,text:fill27578(M.jobAbroad,{X:title,M:money(lineV27578('own')||Number(s.job.salary||0)/12)})});
  else if(kind==='work')out.push({short:M.jobNewShort,text:fill27578(M.jobNew,{X:title})});
  else if(s.job.format==='remote')out.push({short:'',text:fill27578(M.jobRemote,{X:title})});
  else if((w.city||here)!==d.city){
   const min=s.job.format==='hybrid'?Math.round(120*.4):120,h=Math.round(min*2*5/60*((s.workHours||40)/40));
   out.push({short:fill27578(M.jobRoadShort,{H:h}),text:fill27578(M.jobRoad,{X:title,C:w.city||here,M:min,H:h})});
  }
 }
 // Учёба
 try{
  const t=s.path16?.study,p=t&&t.status!=='paused'&&typeof prog16==='function'?prog16(t.program):null;
  if(p&&(p.country!==d.country||p.city!==d.city)&&!(kind==='study'&&d.p&&d.p.id===p.id)){
   const name=typeof programName26==='function'?programName26(p):p.id;
   out.push({short:M.studyShort,text:fill27578(M.study,{X:name,C:p.city})});
  }
 }catch(e){}
 // Своё дело
 try{
  for(const b of (typeof ownedEnterprises168==='function'?ownedEnterprises168():[])){
   if(b.country!==s.country||b.city!==here||(b.country===d.country&&b.city===d.city))continue;
   out.push({short:M.bizShort,text:fill27578(b.mode263==='manager'?M.bizManager:M.biz,{X:b.title,C:b.city})});
  }
 }catch(e){}
 // Заказчики — зовут снова только в своей стране (clientInvitation50)
 if(abroad&&s.clients50?.clients){
  const list=Object.values(s.clients50.clients).filter(c=>c&&c.country===s.country&&(c.completed||[]).length);
  if(list.length)out.push({short:M.clientsShort,text:fill27578(M.clients,{K:list.length,X:list.slice(0,3).map(c=>'«'+String(c.name||'').split(' · ')[0]+'»').join(', ')})});
 }
 // Дети: кто едет (правило familyWithMove270), новая школа, секции
 try{
  const kids=(typeof ownChildren55==='function'?ownChildren55():[]).filter(p=>typeof childLocal55==='function'?childLocal55(p):p.country===s.country);
  if(kids.length&&s.age>=18){
   const school=kids.filter(p=>p.age>=6&&p.age<18);
   if(school.length)out.push({short:M.schoolShort,text:fill27578(M.school,{X:list27578(school.map(p=>p.name))})});
   const clubs=[];
   for(const p of kids)for(const m of p.child55?.clubs||[])if(m.status==='active')clubs.push('«'+(clubsCatalog19[m.type]?.name||m.type)+'» ('+p.name+')');
   if(clubs.length)out.push({short:M.kidClubsShort,text:fill27578(M.kidClubs,{X:clubs.join(', ')})});
  }
 }catch(e){}
 // Ваши клубы
 try{
  const mine=(s.clubs19?.memberships||[]).filter(m=>m.status==='active'&&(typeof clubLocal19!=='function'||clubLocal19(m))&&(m.country!==d.country||m.city!==d.city));
  if(mine.length)out.push({short:M.clubsShort,text:fill27578(M.clubs,{X:mine.map(m=>'«'+(clubsCatalog19[m.type]?.name||m.type)+'»').join(', ')})});
 }catch(e){}
 // Жильё и залог (leaveHome; finance43 — через delay мес.)
 const h=s.housing||{};
 if(h.active&&s.age>=18){
  if(h.mode==='rent'&&!h.listing41?.dorm68)out.push({short:'',text:M.rent});
  if(h.mode==='parents')out.push({short:'',text:M.parents});
  if(h.mode==='own')out.push({short:'',text:M.own});
  if(h.deposit>0){
   const v=h.deposit*(typeof fxRate86==='function'?fxRate86(h.depositCountry||s.country):1),x=money(v),c43=h.deposit43;
   out.push({short:fill27578(M.depositShort,{X:x}),text:c43&&c43.delay>0?fill27578(M.depositLater,{X:x,K:c43.delay}):fill27578(M.deposit,{X:x})});
  }
 }
 // Уход за родными «сам»: встанет — вы в другом городе (elderCareMonth58)
 for(const p of s.people||[]){
  const c=p.alive&&p.aging58?.care;
  if(!c||c.mode!=='self'||c.status!=='active'||!local27578(p)||(p.country===d.country&&(p.city18||'')===d.city))continue;
  const fee=typeof elderCareFee58==='function'?(typeof localAmount16==='function'?localAmount16(elderCareFee58(p),p.country):elderCareFee58(p)):0;
  out.push({short:M.careShort,text:fill27578(M.care,{X:role27578(p),H:c.hours||0,M:money(fee)})});
 }
 // Лагерь 307: записанная смена отменится (campsMonth307, reason 'move'); обещание перенесётся
 try{
  for(const cp of s.family54?.camps||[]){
   if(!cp.v307||!['planned','documents'].includes(cp.status)||cp.home!==s.country||cp.city!==here)continue;
   const p=living(cp.child);
   out.push({short:M.campShort,text:fill27578(M.camp,{X:cp.v307.name||'',N:p?.name||'',C:String(dateLabel86(cp.departure)).toLowerCase()})});
  }
  if(abroad)for(const pr of s.camps307?.promises||[]){
   if(pr.status!=='open'||pr.cc&&pr.cc!==s.country)continue;
   const p=living(pr.child);if(p)out.push({short:'',text:fill27578(M.promise,{N:p.name})});
  }
 }catch(e){}
 // Транспорт — решение 273.7 перед «Запланировать переезд»
 try{
  if(typeof leaving2737==='function'){
   for(const v of leaving2737(d)){
    const name=typeof vname27371==='function'?vname27371(v):String(v.model||'');
    let plan=null;try{plan=typeof planFor2737==='function'?planFor2737(d)?.items?.[v.id]:null;}catch(e){}
    let choice='';try{choice=plan&&typeof choiceText2737==='function'?choiceText2737(v,plan,d):'';}catch(e){}
    out.push({short:M.carShort,text:choice?fill27578(M.carChoice,{X:cap27578(name),C:low27578(choice)}):fill27578(M.car,{X:cap27578(name)})});
   }
  }
 }catch(e){}
 return out;
}

// ======================= 4. Партнёр в переезде =======================
// Партнёр, которого задевает переезд: живёт с вами или в вашем городе и не живёт там, куда вы едете.
function mate27578(d){
 if(!s||s.dead||s.age<18||!d)return null;
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||!P.alive||P.age<18)return null;
 if(d.host&&d.host.id===P.id)return null;
 const city=typeof personCity62==='function'?personCity62(P):P.city18;
 const withMe=P.cohabit||s.housing?.occupant===P.id||P.country===s.country&&city===residenceCity();
 if(!withMe)return null;
 if(P.country===d.country&&city===d.city)return null;
 return P;
}
function hasJob27578(P){return !!(P.bio27?.job||P.agency55?.job);}
// Что будет с работой партнёра, который едет с вами (h2752 по человеку и месту): в своей стране — сохранит (удалённо
// или переводом) или найдёт по своей профессии через 1–3 мес.; за границей — через 3–12 мес.
function jobPlan27578(P,d){
 const C=mate27578Cfg,abroad=d.country!==P.country,key='matejob27578|'+P.id+'|'+d.country+'|'+d.city;
 const r=typeof h2752==='function'?h2752(key):.5,r2=typeof h2752==='function'?h2752(key+'|m'):.5;
 if(!abroad&&r<C.jobKeep)return {keep:true,months:0};
 const [a,b]=abroad?C.jobAbroad:C.jobHome;
 return {keep:false,months:a+Math.min(b-a,Math.floor(r2*(b-a+1)))};
}
function jobText27578(P,d){
 const T=T27578.mate,X=jobName27578(P),j=jobPlan27578(P,d);
 return j.keep?fill27578(T.jobKeep,{X}):fill27578(T.jobLost,{X,K:j.months});
}
function jobName27578(P){const j=P.bio27?.job||P.agency55?.job;return String(j?.title||P.occupation||'');}
function retired27578(p){return !!(p&&(p.aging58?.retired||p.occupation==='Пенсия'||(p.bio27?.pension||0)>0||(p.agency55?.pension||0)>0));}
// Ответ партнёра: 'go' — согласен ехать, 'stay' — не хочет уезжать, 'split' — не поедет, и тогда отношения закончатся.
function ans27578(P,d){
 const C=mate27578Cfg,inner=P.inner||{},abroad=d.country!==P.country;
 const bond=P.bond??50,trust=inner.trust??50,strain=inner.strain??0;
 let kids=false;try{kids=(typeof ownChildren55==='function'?ownChildren55():[]).some(k=>(k.bio27?.parents||k.birth49?.parents||[]).includes(P.id));}catch(e){}
 const job=hasJob27578(P)&&!retired27578(P);
 let climate=0;
 try{
  if(abroad&&typeof prefs2772==='function'&&typeof climateCountry2772==='object'){
   const want=prefs2772(P)?.climate,cl=climateCountry2772[d.country];
   if(want&&want!=='any'&&cl)climate=want===cl?C.climate*.6:-C.climate;
  }
 }catch(e){}
 const parts={job:job?-C.job:0,abroad:abroad?-C.abroad:0,strain:-strain/C.strain,age:P.age>=65?-C.old:0,climate:Math.min(0,climate)};
 const w=bounded(C.base+(bond-50)/C.bond+(trust-50)/C.trust+(P.married?C.married:0)+(P.cohabit?C.cohabit:0)+(kids?C.kids:0)+climate
  +parts.job+parts.abroad+parts.strain+parts.age,.05,.95);
 const roll=typeof h2752==='function'?h2752('mate27578|'+P.id+'|'+d.country+'|'+d.city+'|'+Math.floor(tick27578()/6)):.5;
 let k='go';
 if(roll>=w)k=!P.married&&(bond<C.splitBond||strain>=C.splitStrain||roll>w+C.splitGap)?'split':'stay';
 const worst=Object.entries(parts).filter(([,v])=>v<0).sort((a,b)=>a[1]-b[1])[0]?.[0]||'home';
 return {k,w,why:T27578.mate.why[worst]||T27578.mate.why.home,job};
}
function ansText27578(P,a){
 const T=T27578.mate,N=given27578(P);
 return a.k==='go'?fill27578(gen27578(P,T.ansGo),{N}):a.k==='split'?fill27578(gen27578(P,T.ansSplit),{N}):fill27578(gen27578(P,T.ansStay),{N,X:a.why});
}
// Выбор в окне — память страницы (не в сохранении) до «Запланировать переезд»; потом поле задачи t.mate27578.
let draft27578=null;
function draftKey27578(kind,id,P){return [s?.saveId||'',tick27578(),kind,id,P?.id||''].join('|');}
function plan27578(kind,id,P,a){
 const k=draftKey27578(kind,id,P);
 if(draft27578&&draft27578.key===k&&(draft27578.plan!=='go'||a.k==='go'))return draft27578.plan;
 return a.k==='go'?'go':'stay';
}
function goWhy27578(P,a,home){
 const T=T27578.mate;
 if(a.k!=='go')return fill27578(T.goWhyNo,{N:given27578(P)});
 if(home==='dorm')return T.goWhyDorm;
 if(home==='family')return T.goWhyFamily;
 return '';
}

// Карточка переезда (money2734): строки «Партнёр» и «Что изменится», раздел в «Подробнее», подпись под главной кнопкой.
if(on27578&&B27578.moveBuild2734)moveBuild2734=function(kind,id,home,parent,petIds,ctx,...rest){
 const card=B27578.moveBuild2734.call(this,kind,id,home,parent,petIds,ctx,...rest);
 try{
  if(!card||!card.rows)return card;
  const d=destOf27578(kind,id);if(!moved27578(d))return card;
  const M=T27578.move,T=T27578.mate;
  const P=mate27578(d);
  if(P){
   const a=ans27578(P,d),why=goWhy27578(P,a,home),plan=why?'stay':plan27578(kind,id,P,a);
   const note=[ansText27578(P,a),plan==='go'&&a.job?jobText27578(P,d):''].filter(Boolean).join(' · ');
   // Строка «Семья» (familyMoveParts270) про партнёра говорит «жить вместе вы перестанете» — теперь это решает ряд «Партнёр».
   const fam=card.rows.find(r=>r.label==='Семья');
   if(fam)fam.value=String(fam.value||'').split(P.name+' остаётся по прежнему адресу: жить вместе вы перестанете.').join('').trim();
   card.rows.push({label:T.label,value:given27578(P)+': '+(plan==='go'?T.goNow:fill27578(T.stayNow,{C:residenceCity()})),note});
   card.settings=[...(card.settings||[]),/^(Вместе|Без партнёра) · /];
  }
  const loss=moveLoss27578(kind,id,d,home);
  const shorts=[...new Set(loss.map(x=>x.short).filter(Boolean))];
  // Подпись под главной кнопкой (месяц переезда) не трогаем: «передумать можно» — примечанием к «Что изменится».
  if(shorts.length)card.rows.push({label:M.lossLabel,value:shorts.join(' · '),note:M.cancelNote.trim()});
  card.more=card.more||[];
  card.more.unshift({title:M.moreTitle,text:[...loss.map(x=>x.text),M.cancelNote.trim()].join(' ')});
  if(loss.length)card.moreHint=M.moreHint;
 }catch(e){console.error(e);}
 return card;
};
if(on27578&&B27578.moveOpts2734)moveOpts2734=function(kind,id,home,parent,petIds,opts,...rest){
 const list=B27578.moveOpts2734.call(this,kind,id,home,parent,petIds,opts,...rest);
 try{
  const d=destOf27578(kind,id);if(!moved27578(d))return list;
  const P=mate27578(d);if(!P)return list;
  const T=T27578.mate,a=ans27578(P,d),why=goWhy27578(P,a,home),plan=why?'stay':plan27578(kind,id,P,a),N=given27578(P);
  const pick=v=>()=>{draft27578={key:draftKey27578(kind,id,P),plan:v};moveConfirm68(kind,id,home,parent,petIds);};
  return [...list,
   {label:fill27578(T.go,{N}),disabled:!!why,why,hint:[plan==='go'?'сейчас':'',a.job?jobText27578(P,d):''].filter(Boolean).join(' · '),fn:pick('go')},
   {label:fill27578(T.stay,{N}),hint:[plan==='stay'?'сейчас':'',a.k==='split'?T.splitHint:T.stayHint].filter(Boolean).join(' · '),fn:pick('stay')}];
 }catch(e){console.error(e);}
 return list;
};
// Ряд «Партнёр» в «Что поменять» — как «Кто платит» (movePayRow2734): кнопки только переносятся, choose(i) те же.
if(on27578&&B27578.movePayRow2734)movePayRow2734=function(...args){
 const r=B27578.movePayRow2734.apply(this,args);
 try{
  const set=document.querySelector('#modal .set273'),box=set?.querySelector('.setopts273');
  if(set&&box&&!set.querySelector('.mate27578')){
   const btns=[...box.querySelectorAll(':scope > button')].filter(b=>/^(Вместе|Без партнёра) · /.test(typeof optLabel273==='function'?optLabel273(b):b.textContent));
   if(btns.length){
    const h=document.createElement('h4');h.className='mate27578h';h.textContent=T27578.mate.head;
    const row=document.createElement('div');row.className='options setopts273 mate27578';row.append(...btns);
    set.append(h,row);
   }
  }
 }catch(e){console.error(e);}
 return r;
};
// «Запланировать переезд» — выбор переходит в задачу pathMove.
if(on27578&&B27578.task16)task16=function(kind,...rest){
 const t=B27578.task16.call(this,kind,...rest);
 try{
  if(kind==='pathMove'&&t&&!t.mate27578){
   const d=t.country?{country:t.country,city:t.city,host:null}:null,P=d&&mate27578(d);
   if(P){const a=ans27578(P,d),plan=goWhy27578(P,a,t.home68)?'stay':plan27578(t.basis,t.source,P,a);t.mate27578={pid:P.id,plan,k:a.k};}
  }
 }catch(e){console.error(e);}
 return t;
};
let cur27578=null,grades27578=null;
// Переезд по пути: план партнёра — из задачи (или ответ на сегодня); исполняет familyAfterMove270 после хода.
if(on27578&&B27578.finishMove16)finishMove16=function(t,...rest){
 if(!s||s.dead||typeof familyWithMove270!=='function')return B27578.finishMove16.call(this,t,...rest);
 let plan=null;
 try{
  const d=t?.country?{country:t.country,city:t.city,host:null}:null,P=d&&mate27578(d);
  // Задача без записанного выбора (поставлена до 275.78) — за игрока не решаем: только честное прощание.
  const m=P&&t.mate27578&&t.mate27578.pid===P.id?t.mate27578:null;
  if(m)plan={pid:P.id,plan:m.plan,k:m.k};
 }catch(e){console.error(e);}
 const prev=cur27578;cur27578=plan;
 try{return familyWithMove270(()=>B27578.finishMove16.call(this,t,...rest));}finally{cur27578=prev;}
};
// «Присоединиться к семье» (окно familyMove): ответ партнёра — в подсказке кнопки, исполнение — тот же план.
// План партнёра — только по кнопке «Присоединиться к семье» окна «Поехать вслед за семьёй?» (там его ответ в подсказке):
// нажатие кладёт план в память страницы (pend27578), и его берёт тот переезд к этим родным в этом месяце — сразу или
// позже (решение о машине 273.7, окно питомцев pet-household183 переезжают мимо обёрток). «Вернуться к родителям» (тот же
// relocateWithFamily) партнёра не трогает — честное прощание.
let pend27578=null;
function pendFor27578(country,host){
 const q=pend27578;
 return q&&q.sid===(s?.saveId||'')&&q.tick===tick27578()&&q.country===country&&(!host||!q.host||q.host===host)?q:null;
}
// За границу с питомцами (pet-household183) переезд делает кнопка «Взять с собой · …» окна «Питомцы и переезд» — мимо
// familyWithMove270 (обёртка 270 стоит выше файла 183): дети, партнёр и прощание — так же, через familyWithMove270.
if(on27578&&B27578.relocateWithFamily)relocateWithFamily=function(country,pid,...rest){
 if(!s||s.dead||typeof familyWithMove270!=='function')return B27578.relocateWithFamily.call(this,country,pid,...rest);
 const plan=pendFor27578(country,pid);
 const prev=cur27578,old=show;cur27578=plan;
 const mine=function(title,text,opts,...more){
  if(title==='Питомцы и переезд'&&Array.isArray(opts))opts=opts.map(o=>o&&/^Взять с собой · /.test(String(o.label||''))&&typeof o.fn==='function'?{...o,fn:(...a)=>{
   const p0=cur27578;cur27578=plan;
   try{return familyWithMove270(()=>o.fn(...a));}finally{cur27578=p0;}}}:o);
  return old.call(this,title,text,opts,...more);
 };
 show=mine;
 try{return familyWithMove270(()=>B27578.relocateWithFamily.call(this,country,pid,...rest));}
 finally{cur27578=prev;if(show===mine)show=old;}
};
if(on27578&&B27578.resolvePending)resolvePending=function(...args){
 const q=s?.pending?.[0];
 if(!q||q.type!=='familyMove'||s.dead||s.age<18)return B27578.resolvePending.apply(this,args);
 const old=show;let done=false;
 show=function(title,text,opts,...more){
  if(!done){done=true;show=old;try{
   const host=living(q.id),d={country:q.country,city:host?(typeof personCity62==='function'?personCity62(host):host.city18):cities[q.country]?.[0],host:null},P=mate27578(d);
   if(P){const a=ans27578(P,d),line=fill27578(T27578.mate.familyHint,{N:given27578(P),X:a.k==='go'?T27578.mate.goNow:a.k==='split'?T27578.mate.splitHint:low27578(fill27578(T27578.mate.stayNow,{C:residenceCity()}))});
    /* 275.83: при «поедет» — и что будет с его работой, как у других переездов */
    const jt=a.k==='go'&&a.job?jobText27578(P,d):'';
    opts=(opts||[]).map(o=>o&&o.label==='Присоединиться к семье'?{...o,hint:[o.hint,line,jt].filter(Boolean).join(' · ')}:o);}
   opts=(opts||[]).map(o=>o&&o.label==='Присоединиться к семье'&&typeof o.fn==='function'?{...o,fn:(...a)=>{
    try{
     const host=living(q.id),d={country:q.country,city:host?(typeof personCity62==='function'?personCity62(host):host.city18):cities[q.country]?.[0],host:null},P=mate27578(d);
     if(P){const x=ans27578(P,d);pend27578={pid:P.id,plan:x.k==='go'?'go':'stay',k:x.k,country:q.country,host:q.id,tick:tick27578(),sid:s.saveId||''};}
    }catch(e){console.error(e);}
    return o.fn(...a);}}:o);
  }catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...more);
 };
 try{return B27578.resolvePending.apply(this,args);}finally{show=old;}
};
// Партнёр едет с вами: как переезд к семье (family61) — страна, город, вместе; прежняя работа остаётся там.
function joinMate27578(P){
 const from=P.country,t=tick27578(),job=hasJob27578(P)&&!retired27578(P)?jobName27578(P):'';
 const jp=job?jobPlan27578(P,{country:s.country,city:residenceCity()}):null;
 if(from!==s.country){P.privateCash=(P.privateCash||0)*(typeof fxRate86==='function'?fxRate86(from,s.country):1);P.residence61={country:s.country,basis:'Переезд с партнёром',since:t};}
 P.country=s.country;P.city18=residenceCity();P.cohabit=true;P.separateHome61=false;P.npcMove=null;
 P.lastMove={initiator:'partner27578',from,to:s.country,year:s.year,city:P.city18};
 if(job&&!jp.keep){
  const old=P.bio27?.job||P.agency55?.job;
  P.job27578={job:{...old,months:0},slots:[P.bio27?.job?'bio27':'',P.agency55?.job?'agency55':''].filter(Boolean),at:t+jp.months,cc:s.country};
  P.occupation='Поиск работы после переезда';if(P.bio27)P.bio27.job=null;if(P.agency55){P.agency55.job=null;if(P.agency55.plan?.kind==='career')P.agency55.plan=null;}
 }
 try{const z=typeof family54==='function'?family54():null,ag=z?.agreements?.[P.id];if(ag){ag.country=s.country;ag.city=residenceCity();}else if(z&&typeof householdDefault54==='function')z.agreements[P.id]=householdDefault54(P);}catch(e){console.error(e);}
 return job?{job,keep:jp.keep,months:jp.months}:null;
}
// Работа партнёра после переезда: в месяц плана — та же профессия (новое место), если он не нашёл работу сам.
function jobDue27578(P){const j=P?.job27578;return !!(j&&!hasJob27578(P)&&tick27578()>=j.at);}
function jobBack27578(){
 for(const P of s?.people||[]){
  const j=P.job27578;if(!j)continue;
  if(!P.alive||hasJob27578(P)){delete P.job27578;continue;}
  if(tick27578()<j.at)continue;
  for(const k of j.slots||[])if(P[k])P[k].job={...j.job};
  if(!(j.slots||[]).length&&P.agency55)P.agency55.job={...j.job};
  P.occupation=j.job.title||P.occupation;
  delete P.job27578;
 }
}
if(on27578&&B27578.monthlyFinance)monthlyFinance=function(...args){
 try{if(s&&!s.dead)jobBack27578();}catch(e){console.error(e);}
 return B27578.monthlyFinance.apply(this,args);
};
// Прогноз (at27514 сдвигает тик): в месяц плана партнёр уже с зарплатой — как сделает monthlyFinance.
// 275.83: и сама работа — на время вызова в тех же полях, что вернёт jobBack27578 (autonomy55 платит по agency55.job,
// а не wage×0,8 по занятию): месяц и прогноз видят одну зарплату. В ходе месяца работа возвращается раньше —
// в начале familyBeginMonth54 (ниже).
if(on27578&&B27578.partnerIncome54)partnerIncome54=function(p,...rest){
 if(!jobDue27578(p))return B27578.partnerIncome54.call(this,p,...rest);
 const j=p.job27578,slots=(j.slots||[]).length?j.slots:(p.agency55?['agency55']:[]);
 const keep=p.occupation,jobs=slots.map(k=>[k,p[k]?p[k].job:undefined]);
 for(const k of slots)if(p[k])p[k].job={...j.job};
 p.occupation=j.job.title||keep;
 try{return B27578.partnerIncome54.call(this,p,...rest);}finally{p.occupation=keep;for(const [k,v] of jobs)if(p[k])p[k].job=v;}
};
if(on27578&&typeof familyBeginMonth54==='function'){
 const fb27583=familyBeginMonth54;
 familyBeginMonth54=function(...args){try{if(s&&!s.dead)jobBack27578();}catch(e){console.error(e);}return fb27583.apply(this,args);};
}
// Отношения закончились: те же шаги, что «Расстаться» (game.js breakup) — без окна и без инициативы.
function split27578(P){
 P.role='Бывший партнер';P.cohabit=false;P.bond=clamp(P.bond-20);s.mood=clamp(s.mood-8);
 if(s.housing?.occupant===P.id)s.housing.occupant=null;
}
function kidReact27578(p,abroad){
 const band=kid27578.bands.find(b=>p.age<=b.to)||kid27578.bands.at(-1);
 let r=typeof h2752==='function'?h2752('kid27578|'+p.id+'|'+tick27578()):.5,k='ok';
 for(const [key,v] of Object.entries(band.share)){if(r<v){k=key;break;}r-=v;}
 if(abroad&&k==='ok'&&p.age>=10)k='miss';
 return k;
}
if(on27578&&B27578.familyWithMove270)familyWithMove270=function(run,...rest){
 if(typeof familyMoveDepth270!=='undefined'&&familyMoveDepth270||!s||s.dead)return B27578.familyWithMove270.call(this,run,...rest);
 const keep=grades27578;
 try{grades27578=new Map((typeof ownChildren55==='function'?ownChildren55():[]).map(p=>[p.id,p.school?.grades]));}catch(e){grades27578=null;}
 try{return B27578.familyWithMove270.call(this,run,...rest);}finally{grades27578=keep;}
};
if(on27578&&B27578.familyAfterMove270)familyAfterMove270=function(from,stay,before,...rest){
 let plan=cur27578;cur27578=null;
 if(!plan&&s&&from&&s.country!==from.country){
  // 275.83: запасной путь — только переезд к тем же родным (вы теперь в их городе); чужой переезд в ту же страну в тот
  // же месяц план «Присоединиться к семье» не берёт, а сам план тогда устарел.
  const q=pend27578,H=q&&q.host?living(q.host):null;
  const hc=H?(typeof personCity62==='function'?personCity62(H):H.city18):null;
  if(q&&(!H||H.country!==s.country||(hc&&hc!==residenceCity())))pend27578=null;
  else plan=pendFor27578(s.country,null);
 }
 if(plan&&plan===pend27578)pend27578=null;
 if(!s||s.dead||s.age<18||!from)return B27578.familyAfterMove270.call(this,from,stay,before,...rest);
 const moved=s.country!==from.country||residenceCity()!==from.city,abroad=s.country!==from.country,T=T27578.mate;
 const P0=typeof currentPartner==='function'?currentPartner():null;
 let P=null,joined='',splitNow=false;
 try{
  if(moved&&P0&&P0.alive&&P0.age>=18&&(stay&&stay.id===P0.id||P0.country===from.country&&(P0.city18||'')===from.city)&&!(P0.country===s.country&&(P0.city18||'')===residenceCity()&&P0.cohabit)){
   P=P0;
   if(plan&&plan.pid===P.id&&plan.plan==='go'&&plan.k==='go')joined=joinMate27578(P)||{none:true};
   else if(plan&&plan.pid===P.id&&plan.k==='split'&&!P.married){split27578(P);splitNow=true;}
  }
 }catch(e){console.error(e);}
 const L0=s.log?.[0];
 const r=B27578.familyAfterMove270.call(this,from,stay,before,...rest);
 const fresh=()=>{const L=s.log||[],i=L0?L.indexOf(L0):L.length;return L.slice(0,i<0?0:i);};
 try{
  // Партнёр: вместе — запись; остаётся — прощание в записи «Живёте раздельно» (или своей); расставание — та же запись.
  if(P&&moved){
   const N=given27578(P),there=from.city;
   if(joined){
    const jt=joined.none?'':joined.keep?fill27578(T.joinKeep,{N,X:joined.job}):fill27578(T.joinJob,{N,X:joined.job,K:joined.months});
    log(fill27578(T.joinTitle,{N}),fill27578(T.joinText,{N,C:residenceCity()+(abroad?', '+(countries[s.country]?.name||''):'')})+jt,'Отношения',true);
   }else{
    const text=splitNow?fill27578(gen27578(P,T.splitText),{N}):fill27578(abroad?T.stayAbroad:T.stayText,{N,C:there});
    const e=fresh().find(x=>x.title==='Живёте раздельно'&&String(x.text||'').startsWith(P.name));
    if(e){e.text=text;if(splitNow)e.title=fill27578(T.splitTitle,{N});}
    else log(splitNow?fill27578(T.splitTitle,{N}):'Живёте раздельно',text,'Отношения',true);
    if(!splitNow)calm27578(()=>rel(P,{strain:abroad?mate27578Cfg.stayStrainAbroad:mate27578Cfg.stayStrain}));
   }
  }
  // Дети: новая школа — оценки и реакция по возрасту, дописка к «Дети переехали с вами».
  if(moved&&before){
   const lines=[],names=[];
   for(const p of (typeof ownChildren55==='function'?ownChildren55():[])){
    const b=before.get(p.id);
    if(!b||!(p.age>=6&&p.age<18)||!p.school||p.country!==s.country||(p.city18||'')!==residenceCity())continue;
    if(b.country===s.country&&b.city===residenceCity())continue;
    const g0=grades27578?.get(p.id),drop=abroad?kid27578.grades.abroad:kid27578.grades.city;
    if(Number.isFinite(p.school.grades)&&(g0===undefined||p.school.grades>=g0))p.school.grades=clamp(p.school.grades-drop);
    const k=kidReact27578(p,abroad),st=kid27578.strain[k]||0;
    if(st)calm27578(()=>rel(p,{strain:st}));
    lines.push(fill27578(gen27578(p,T27578.kid[k]),{N:given27578(p)}));names.push(p);
   }
   if(lines.length){
    const e=fresh().find(x=>x.title==='Дети переехали с вами');
    if(e)e.text=String(e.text||'').replace(/\s*$/,'')+' '+lines.join('. ')+'.';
    else log(names.length>1?T27578.kid.titleMany:fill27578(T27578.kid.title,{N:names[0].name}),lines.join('. ')+'.','Семья',true);
   }
  }
 }catch(e){console.error(e);}
 return r;
};

// ======================= 6. Родитель-пенсионер, переехавший к вам =======================
if(on27578&&B27578.finishTask)finishTask=function(t,...rest){
 if(t?.kind!=='inviteMove')return B27578.finishTask.call(this,t,...rest);
 const p=living(t.personId),was=retired27578(p)||(p?.age>=67);
 const out=B27578.finishTask.call(this,t,...rest);
 try{if(p&&was&&p.occupation==='Поиск работы после переезда')p.occupation='Пенсия';}catch(e){console.error(e);}
 return out;
};
if(on27578&&B27578.autonomousMonth)autonomousMonth=function(...args){
 const r=B27578.autonomousMonth.apply(this,args);
 try{for(const p of s?.people||[])if(p.alive&&p.occupation==='Поиск работы после переезда'&&(p.aging58?.retired||(p.bio27?.pension||0)>0||(p.agency55?.pension||0)>0))p.occupation='Пенсия';}catch(e){console.error(e);}
 return r;
};
