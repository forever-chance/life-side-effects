'use strict';
// 381 «Фон III» (числа и тексты — fixes381-data.js). Перезамер 20.12 (docs/plans/diversity/report-2012.md) после 375–380.
//  1. (всегда, и без флага) Страховка хода месяца. Сборка 380.1 нашла: исключение одного источника внутри advanceMonth
//     (clock.js) — после x.ticks++ и до смены месяца — повторялось каждый ход: тики растут, месяц и возраст стоят,
//     «жизнь застывает» навсегда (у 275.98 такая защита была только для года). Теперь:
//     • шаги месяца, которые clock.js зовёт по имени (familyBeginMonth54, travelBeginMonth52, monthlyFinance, monthWeek276,
//       startTask05, finishTask, autonomousMonth, rollYear, resolvePending), изолированы: исключение шага ловится, месяц
//       идёт дальше и заканчивается (календарь, день рождения, очередь). Изоляция — только у шагов самого месяца (вложенные
//       вызовы внутри шага не ловятся отдельно: их исключение доходит до своего шага);
//     • исключение, которое всё же вышло из advanceMonth (код вне шагов), ловит внешняя обёртка: если тик уже прибавился,
//       а месяц нет — месяц доводится (месяц, год, день рождения — через yearDue);
//     • после месяца с ошибкой — console.error, время на паузе и тост — один раз на каждую новую ошибку в жизни (та же
//       ошибка в следующих месяцах — только console.error: месяц идёт, жизнь не застывает); под navigator.webdriver —
//       счётчик window.__month381 {n, err} (tools/harness.js считает его ошибкой) и исключение после доведённого месяца
//       бросается дальше (тесты и стенды видят ошибку, как раньше; window.__month381Prod — поведение страницы).
//     Обёртки ставятся поверх всех (после загрузки страницы, DOMContentLoaded) — так изолированы и обёртки поздних файлов.
//  2. «Приглашение без ответа» — только о самых близких (close350), не чаще раза в 3 года и о том же человеке — раз в
//     5 лет (было — раз в год); люди зовут в поездку сами не чаще раза в 2 года (было — раз в полгода).
//  3. Одиночные шаблоны: «Дорога» без доплаты — без записи (поездка и так в «Истории»), «Появились силы», «Прайд
//     закончился» / «Вечер в гей-баре», «Перегрузка сказывается на здоровье», «Наследство готово к решению»,
//     «После происшествия», «Украли телефон» — варианты по h2752; «Имущество после утраты» о других — без записи
//     (через три месяца придёт «Наследство готово к решению»; о себе — как было).
//  4. «Переезд · Имя», «Новая пара» и «Одна семья» родни — только close350 (у «Переезда» без флага 375 была ещё
//     «близость от 50») и о том же человеке — не чаще раза в cfg381.pair.gap месяцев (каждый вид отдельно).
//  5. «Имя: нужна помощь в быту» о том, кто далеко, — одна запись на человека за жизнь (пункт «Ожидают ответа» прежний).
//  6. «Год спустя» 379 — свои тексты к каждому исходу и одна-две фразы о том, что правда изменилось за год (работа,
//     город, страна, учёба, пара, дети, деньги) — по снимку в момент выбора.
//  7. Уведомления о жилье (housingNotice42) окном — одно на договор и не больше cfg381.house.max за жизнь; «Договор
//     аренды завершён» и «до конца проживания месяц» — только записью.
//  8. «Согласиться с условием» о секции (275.26) — и когда секция помещается (точечно в fixes27526.js); «Пообещать на
//     ближайшую смену» (307) — и когда записать можно сейчас (обещание на следующую смену).
//  9. Мёртвые виды режиссёра (отчёт 20.12, девять) — оставлены в таблицах director277-data.js: все они могут прийти
//     из очереди старого сохранения или ещё ставятся кодом. conflict (game.js — только без annualLife) и rentScene
//     (events.js — у старых сохранений с rentStory) — в очереди старых сохранений, verify277b §12 проверяет её открытие;
//     preparedGoal и move — цели ещё заводят chapter.js (переезд следом за партнёром) и 275.86 (createGoal('move'));
//     petPair2772 — сцена из очереди старого сохранения тихо отпадает по своему классу, verify2772 его проверяет;
//     записи «Без праздника» и «Свадьба не состоялась» — окно 275.80 второго брака 275.88; «Новость» — правило и делает
//     её рутиной. Удаление ничего не меняет в игре, а старые очереди перестали бы открываться по своему классу.
// Состояние s.fon381 {v, elf — о ком уже была запись «помощь в быту» далеко, pp — «Новая пара»/«Одна семья» по людям,
// na {t, h} — «Приглашение без ответа»,
// hn {n, L} — окна о жилье, ts — снимки выбора 379}; пишет только ход месяца, запись и кнопка. Продолжение 274 его снимает.
// Под navigator.webdriver без window.__fon381On пп. 2–8 выключены (п. 1 — всегда). Отрисовка не пишет, случайные
// числа игры не тратятся (h2752), деньги и прогноз не трогаются. Верхних let/var нет (проба 351).
const C381=cfg381;
const B381={};
for(const k of ['log','kinChange277','offerTravel53','housingNotice42','transformLife274','decide379','echoMonth379',
 'childRequestMenu55'])
 B381[k]=typeof window[k]==='function'?window[k]:null;

function wd381(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on381(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 return !wd381()||!!window.__fon381On;
}
function h381(k){return typeof h2752==='function'?h2752('381|'+k):.5;}
function t381(){return s?.clock?.ticks??0;}
function fin381(x,d=0){return Number.isFinite(+x)?+x:d;}
function st381(){
 const z=s.fon381??={v:1};
 z.elf??={};z.pp??={};z.hn??={n:0,L:[]};z.ts??={};
 return z;
}
function pickV381(list,k){return Array.isArray(list)&&list.length?list[Math.floor(h381(k)*list.length)%list.length]:'';}
function fill381(text,o={},g=null){
 return String(text??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a)
  .replace(/\{([A-Za-z])\}/g,(m,k)=>o[k]==null?m:String(o[k]));
}
function byName381(name){return (s.people||[]).find(p=>p&&p.alive!==false&&p.name===name)||null;}
function close381(p){return typeof close350==='function'?close350(p):false;}

// ======================= 1. Страховка хода месяца =======================
const M381={depth:0,step:0,bad:null,seen:new Set(),notes:new Set(),rep:{},stf:{},stNow:new Set(),drop:[],fail:[],pp:null,t0:null};
const STEPS381=['familyBeginMonth54','travelBeginMonth52','monthlyFinance','monthWeek276','startTask05','finishTask',
 'autonomousMonth','rollYear','resolvePending'];
function sig381(where,e){return where+'|'+String(e&&e.message||e).slice(0,160);}
function note381(where,e){
 const sg=sig381(where,e);
 if(!M381.notes.has(sg)){M381.notes.add(sg);try{console.error('381: исключение в ходе месяца — '+where,e);}catch(x){}}
 if(wd381()){
  const W=window.__month381||(window.__month381={n:0,err:[]});
  if(W.err.length<C381.month.err)W.err.push(where+': '+String(e&&e.stack||e).slice(0,1500));
 }
 if(M381.bad)M381.bad.push({where,e,sg});
}
function stop381(){
 if(!s||!s.clock)return;
 const x=s.clock;x.running=false;x.resumeAfterChoice=false;
 // как toggleClock и 275.98: списки, которые сами возвращают ход, и «До следующего важного» сняты
 delete x.stop27563;delete x.gone27567;
 try{if(typeof clockCarry!=='undefined')clockCarry=0;}catch(e){}
 try{if(typeof skip277!=='undefined')skip277=null;}catch(e){}
}
// Тик прибавился, а месяц — нет (исключение вне изолированных шагов): довести календарь, день рождения — через yearDue.
function finishCal381(){
 const x=s.clock;
 x.month=(fin381(x.month)+1)%12;
 if(x.month===0)s.year++;
 if(x.month===(s.birthMonth??0))x.yearDue=true;
}
function isoStep381(name){
 const f=window[name];
 if(typeof f!=='function'||f.iso381)return;
 const g=function(...a){
  // до x.ticks++ (решения героя 382 и обёртки advanceMonth до базы) шаги ещё не шаги месяца — как были
  if(M381.depth<1||M381.step>0||!s||!s.clock||s.clock.ticks===M381.t0)return f.apply(this,a);
  M381.step++;
  try{return f.apply(this,a);}
  catch(e){
   note381(name,e);
   // 4, 10: дело, на котором шаг падает, не висит в неделе — см. tasks381 после месяца.
   try{
    const t=a[0];
    if(t&&typeof t==='object'&&t.id!=null){
     if(name==='startTask05'){M381.stNow.add(String(t.id));const n=M381.stf[t.id]=(M381.stf[t.id]||0)+1;if(n>=C381.month.task&&!M381.drop.includes(t))M381.drop.push(t);}
     if(name==='finishTask'&&!M381.fail.includes(t))M381.fail.push(t);
    }
   }catch(x){}
   return name==='startTask05'?false:undefined;
  }
  finally{M381.step--;}
 };
 g.iso381=true;
 window[name]=g;
}
// 4, 10: дело, на котором шаг месяца падает. startTask05 падает cfg381.month.task месяцев подряд — дело снимается
// (archiveTask05 'cancelled'), иначе его часы висели бы в неделе; finishTask упал — дело уже вынуто из расписания,
// его итог не случился: в архив 'failed'. Предоплата 27573, которую возвращают при отмене, — тем, кто платил.
function tasks381(){
 const x=s.clock,L=[];
 const back=t=>{
  try{
   const info=typeof prepayInfo27573==='function'?prepayInfo27573(t):null;
   if(info&&info.P&&info.P.back&&!t.refund27573){
    let W='';try{W=typeof backTo27573==='function'?backTo27573(info):'';}catch(e){}
    refund27573(info);if(typeof undo27573==='function')undo27573(t);t.refund27573=info.sum;
    return fill381(T381.month.back,{M:typeof money==='function'?money(info.sum):Math.round(info.sum),W});
   }
  }catch(e){}
  return '';
 };
 const arch=(t,st)=>{try{if(!(s.taskArchive05||[]).some(a=>a&&a.id===t.id)&&typeof archiveTask05==='function')archiveTask05(t,st);else t.state=st;}catch(e){t.state=st;}};
 for(const t of M381.drop.splice(0)){
  if(!Array.isArray(x.tasks)||!x.tasks.includes(t))continue;
  x.tasks=x.tasks.filter(q=>q!==t);delete M381.stf[t.id];
  arch(t,'cancelled');
  L.push([fill381(T381.month.dropT,{L:String(t.label||'')}),fill381(T381.month.drop,{L:String(t.label||'')})+back(t)]);
 }
 for(const t of M381.fail.splice(0)){
  if(Array.isArray(x.tasks)&&x.tasks.includes(t))continue;
  arch(t,'failed');
  L.push([fill381(T381.month.failT,{L:String(t.label||'')}),fill381(T381.month.fail,{L:String(t.label||'')})+back(t)]);
 }
 for(const [a,b] of L){try{log(a,b,'Время');}catch(e){}}
 // счёт сбоев startTask05 — только подряд: дело, которое в этом месяце не упало, счёт сбрасывает
 for(const id of Object.keys(M381.stf))if(!M381.stNow.has(String(id)))delete M381.stf[id];
}
function guardMonth381(){
 const base=window.advanceMonth;
 if(typeof base!=='function'||base.guard381)return;
 const g=function(...a){
  if(M381.depth>0||typeof s==='undefined'||!s||!s.clock)return base.apply(this,a);
  const x=s.clock,t0=x.ticks,m0=x.month,y0=s.year;
  M381.t0=t0;M381.depth++;M381.bad=[];M381.drop=[];M381.fail=[];M381.stNow=new Set();
  let r;
  try{r=base.apply(this,a);}
  catch(e){note381('advanceMonth',e);}
  finally{M381.depth--;}
  const bad=M381.bad;M381.bad=null;
  if(!bad.length){M381.stf={};return r;}
  try{
   const started=!!(s&&s.clock)&&s.clock.ticks!==t0,outer=bad.some(b=>b.where==='advanceMonth');
   if(s&&s.clock&&!s.dead&&started&&s.clock.month===m0&&s.year===y0)finishCal381();
   if(s&&s.clock&&!s.dead)tasks381();
   if(wd381()){const W=window.__month381||(window.__month381={n:0,err:[]});W.n++;}
   const me=String(s?.saveId||s?.name||'')+'|';
   let pause=false,text=T381.month.toast;
   if(!started){
    // 2. Обёртка advanceMonth упала до базы: месяц не начался. Каждый раз — пауза и честный тост, иначе часы
    // шли бы, а календарь стоял.
    pause=true;text=T381.month.toastNo;
   }else if(outer){
    // 3. Месяц доведён снаружи — autonomousMonth и дела в нём не случились: пауза в первый раз и потом раз в
    // cfg381.month.rep повторов той же ошибки.
    const k=me+bad.find(b=>b.where==='advanceMonth').sg,n=M381.rep[k]=(M381.rep[k]||0)+1;
    pause=n===1||n%C381.month.rep===0;text=T381.month.toastOut;
   }else{
    // 7. Новая — любая из ошибок месяца, а не только первая.
    const keys=bad.map(b=>me+b.sg);
    pause=keys.some(k=>!M381.seen.has(k));
    for(const k of keys)M381.seen.add(k);
   }
   if(pause){
    stop381();
    // 6. Сбой при смене года уже показал свой тост (275.98) — второй не нужен.
    if(!bad.some(b=>b.where==='rollYear')){try{if(typeof toast==='function')toast(text);}catch(e){}}
    try{if(typeof save==='function')save();if(typeof render==='function')render();}catch(e){}
   }else{
    // 11. Повтор той же ошибки: время идёт, но «До следующего важного» не крутится по сломанным месяцам.
    try{if(typeof skip277!=='undefined')skip277=null;}catch(e){}
   }
  }catch(e){try{console.error(e);}catch(x){}}
  if(wd381()&&!window.__month381Prod)throw bad[0].e;
  return r;
 };
 g.guard381=true;
 window.advanceMonth=g;
}
function install381(){
 try{for(const k of STEPS381)isoStep381(k);guardMonth381();}catch(e){try{console.error(e);}catch(x){}}
}
if(typeof document!=='undefined'&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',install381,{once:true});
else install381();

// ======================= 2. Приглашения в поездку =======================
if(B381.offerTravel53)offerTravel53=function(host=null,pay=null,...rest){
 if(on381()&&host==null){
  try{const x=familyTravel53();if(t381()-fin381(x.lastOffer,-999)<C381.trip.gap)return null;}catch(e){}
 }
 return B381.offerTravel53.call(this,host,pay,...rest);
};

// ======================= 4. Жизнь родни =======================
if(B381.kinChange277)kinChange277=function(title,text,tag,...rest){
 const r=B381.kinChange277.call(this,title,text,tag,...rest);
 if(!r||!on381())return r;
 try{
  const m=/^(.+): (своя жизнь|новости)$/.exec(String(title));
  const p=m?byName381(m[1]):null;
  if(r==='Переезд'||r==='Новая пара'||r==='Одна семья'){
   if(!p||!close381(p))return false;
   const z=st381(),k=r+'|'+p.id,last=z.pp[k];
   if(last!=null&&t381()-fin381(last)<C381.pair.gap)return false;
   M381.pp=k; // пауза ставится, только когда запись попала в «Историю» (обёртка log)
  }
 }catch(e){}
 return r;
};

// ======================= 7. Уведомления о жилье =======================
// «Срок для решения вопроса с арендой» (notice) — всегда окно, как было: время встаёт, запись не режется. Остальные
// стадии — окно один раз на договор и стадию, не больше cfg381.house.max за жизнь; повтор — только записью.
// Счёт — только когда окно правда встало в очередь.
if(B381.housingNotice42)housingNotice42=function(stage,lease,message,...rest){
 if(!on381()||stage==='notice')return B381.housingNotice42.call(this,stage,lease,message,...rest);
 const z=st381(),H=z.hn,key=String(lease)+':'+String(stage),sid=String(lease)+':'+String(stage);
 const has=()=>(s.pending||[]).some(q=>q&&q.type==='housingNotice42'&&q.storyId===sid);
 const win=fin381(H.n)<C381.house.max&&!H.L.includes(key);
 if(win){
  const before=has();
  const out=B381.housingNotice42.call(this,stage,lease,message,...rest);
  try{if(!before&&has()){H.n=fin381(H.n)+1;H.L.push(key);if(H.L.length>40)H.L.splice(0,H.L.length-40);}}catch(e){}
  return out;
 }
 const q0=queueOnce;
 queueOnce=function(ev,...r2){if(ev&&ev.type==='housingNotice42')return;return q0.call(this,ev,...r2);};
 try{return B381.housingNotice42.call(this,stage,lease,message,...rest);}
 finally{if(queueOnce!==q0)queueOnce=q0;}
};

// ======================= 6. «Год спустя» 379 =======================
function kids381(){return (s.people||[]).filter(p=>p&&p.alive!==false&&(typeof ownChild53==='function'?ownChild53(p):Array.isArray(p.bio27?.parents)&&p.bio27.parents.includes('player'))).length;}
function snap381(){
 let P=null;try{P=typeof currentPartner==='function'?currentPartner():null;}catch(e){P=null;}
 const j=s.job;
 return {j:j?String(j.professionId||j.title||'')+'|'+String(j.employer||''):'',jt:j?String(j.title||''):'',
  city:String(s.housing?.city||''),cc:String(s.country||''),st:!!s.path16?.study,p:P?P.id:'',k:kids381(),cash:cap381()};
}
// 5. Деньги — счёт и вложения 378 (capital379), а не только s.cash.
function cap381(){try{return fin381(typeof capital379==='function'?capital379():s.cash);}catch(e){return fin381(s.cash);}}
function lc381(t){t=String(t||'');return t.length>1&&t[1]===t[1].toLowerCase()?t.charAt(0).toLowerCase()+t.slice(1):t;}
function change381(a,key){
 if(!a)return [];
 const b=snap381(),out=[],k='add|'+key;
 const ph=(kind,o={})=>out.push(fill381(pickV381(T381.add[kind],k+'|'+kind),o));
 if(b.cc!==a.cc){let C=b.cc;try{C=countries[b.cc]?.name||b.cc;}catch(e){}ph('country',{C});}
 else if(b.city&&b.city!==a.city)ph('city',{C:b.city});
 if(b.j!==a.j){if(!b.j)ph('jobLost');else if(!a.j)ph('jobNew',{J:lc381(s.job.title)});else ph('job',{J:lc381(s.job.title)});}
 if(b.p&&b.p!==a.p){const P=(s.people||[]).find(x=>x.id===b.p);let n=P?.name||'';try{n=(typeof given27536==='function'&&P?given27536(P):'')||String(n).split(' ')[0];}catch(e){}if(n)ph('partner',{P:n});}
 else if(!b.p&&a.p)ph('alone');
 if(b.k>a.k)ph('kid');
 if(b.st&&!a.st)ph('study');
 let cost=0;try{cost=fin381(countries[s.country]?.cost)/12;}catch(e){cost=0;}
 if(cost>0&&b.cc===a.cc){const d=(b.cash-a.cash)/cost;if(d>=C381.echo.money)ph('rich');else if(d<=-C381.echo.money)ph('poor');}
 if(!out.length&&h381(k+'|same')<.5)ph('same');
 return out.slice(0,C381.echo.max);
}
if(B381.decide379)decide379=function(k,d,v,all,...rest){
 const on=on381();let a=null;
 if(on){try{a=snap381();}catch(e){a=null;}}
 const r=B381.decide379.call(this,k,d,v,all,...rest);
 if(on&&a){try{const z=st381(),t=t381();z.ts[k+'|'+t]=a;const ks=Object.keys(z.ts);if(ks.length>12)for(const x of ks.slice(0,ks.length-12))delete z.ts[x];}catch(e){}}
 return r;
};
if(B381.echoMonth379&&typeof T379!=='undefined')echoMonth379=function(z,t,...rest){
 if(!on381())return B381.echoMonth379.call(this,z,t,...rest);
 const e=(z?.hist||[]).find(x=>x&&x.at!=null&&x.ok==null&&t>=x.at);
 if(!e||t-e.at>C379.echoRetry)return B381.echoMonth379.call(this,z,t,...rest);
 let how='keep';try{how=outcome379(e);}catch(er){}
 const E=T379.echo[e.k],orig=E?.[how],extra=T381.echo[e.k]?.[how];
 const list=[orig,...(Array.isArray(extra)?extra:[])].filter(Boolean);
 const pickT=pickV381(list,'echo|'+e.k+'|'+e.t);
 const add=change381(s.fon381?.ts?.[e.k+'|'+e.t],e.k+'|'+e.t);
 if(E&&pickT)E[how]=pickT;
 const r0=rec379;
 rec379=function(title,text,...r2){
  if(/^Год спустя/.test(String(title))&&add.length)text=String(text).replace(/\s*$/,'')+' '+add.join(' ');
  return r0.call(this,title,text,...r2);
 };
 try{return B381.echoMonth379.call(this,z,t,...rest);}
 finally{if(E)E[how]=orig;if(rec379!==r0)rec379=r0;}
};

// ======================= 8. «Пообещать на ближайшую смену» (307) =======================
// Когда «Разрешить и организовать» доступна, обещание — не на эту смену, а на следующую.
if(B381.childRequestMenu55&&typeof promiseShift307==='function'&&typeof makePromise307==='function')childRequestMenu55=function(id,...args){
 const q=on381()&&typeof childhood55==='function'?childhood55().requests.find(x=>x.id===id):null;
 if(!(q?.kind==='camp'&&q.v307&&q.shift307&&typeof childRequestActive55==='function'&&childRequestActive55(q)))return B381.childRequestMenu55.call(this,id,...args);
 const old=show;let done=false;
 const tmp=function(title,text,opts,...rest){
  if(!done&&title===q.title&&Array.isArray(opts)){
   done=true;
   try{
    const p=living(q.person),sup=opts.find(o=>o?.label==='Разрешить и организовать');
    const has=opts.some(o=>/^Пообещать на (ближайшую|следующую) смену/.test(String(o?.label||'')));
    if(p&&sup&&!sup.disabled&&!has&&!(typeof promiseWhy307==='function'&&promiseWhy307(p))){
     const later={...q.shift307,t:fin381(q.shift307.t)+1};
     const sh=promiseShift307(p,later);
     if(sh&&sh.id!==q.shift307.id){
      const o=typeof o307==='function'?o307(sh,p):{X:sh.name,K:'',Ml:''};
      const L=fill307(T381.promiseOpt,o);
      const i=opts.findIndex(x=>x?.label==='Обсудить и отложить решение');
      const opt={label:L,hint:fill307(T381.promiseHint,o),fn:()=>{
       // обещание берёт копию смены; синтетическая «следующая» в просьбе не остаётся
       const keep=q.shift307;q.shift307=later;let ok=false;
       try{ok=makePromise307(q);}finally{q.shift307=keep;}
       if(ok&&typeof childLifeMenu55==='function')childLifeMenu55();
      }};
      opts=i>=0?[...opts.slice(0,i),opt,...opts.slice(i)]:[...opts,opt];
     }
    }
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...rest);
 };
 show=tmp;
 try{return B381.childRequestMenu55.call(this,id,...args);}finally{if(show===tmp)show=old;}
};
// «Согласиться с условием» о секции, когда секция помещается (fixes27526.js зовёт это по имени).
function kidWide381(p,q){return on381()&&!!p&&!!q;}

// ======================= 2, 3, 5. Записи =======================
function variant381(tt,x){
 const T=t381();
 if(tt==='Появились силы'&&x===T381.rest[0])return pickV381(T381.rest,'rest|'+T);
 if((tt==='Прайд закончился'||tt==='Вечер в гей-баре')&&x===T381.pride[0])return pickV381(T381.pride,'pride|'+T);
 if(tt==='Наследство готово к решению'){
  const m=/^(.+): можно принять свою долю или отказаться\.$/.exec(x);
  if(m)return fill381(pickV381(T381.estate,'est|'+T+'|'+m[1]),{N:m[1]});
 }
 if(tt==='Украли телефон'&&x===T381.phone[0])return pickV381(T381.phone,'phone|'+T);
 if(tt==='После происшествия'){
  for(const [k,list] of Object.entries(T381.after)){
   const tail=String(list[0]).replace(/^\{T\}: /,'');
   if(x.endsWith(': '+tail)){const T0=x.slice(0,x.length-tail.length-2);return fill381(pickV381(list,'after|'+T+'|'+k),{T:T0});}
  }
 }
 if(tt==='Перегрузка сказывается на здоровье'){
  const m=/^Неделе не хватает около (\d+(?:[.,]\d+)?) ч(.*?)(, а сил почти не осталось: здоровье|, и даже без сильной усталости здоровье) начинает сдавать\. Облегчить неделю можно в «Нагрузке»\.$/.exec(x);
  if(m){
   const O=T381.over,tired=/сил почти не осталось/.test(m[3]);
   return fill381(pickV381(O.lead,'over|l|'+T),{H:m[1],R:m[2]})+pickV381(tired?O.tired:O.fresh,'over|m|'+T)+pickV381(O.tail,'over|t|'+T);
  }
 }
 return null;
}
function estateOther381(ref){
 if(ref?.kind!=='estate58')return false;
 try{const q=(typeof estates58==='function'?estates58().cases:[]).find(c=>c.id===ref.id);return !!q&&q.person!=='player';}catch(e){return false;}
}
if(B381.log)log=function(title,text,...rest){
 if(!on381()||!s||!Array.isArray(s.log))return B381.log.call(this,title,text,...rest);
 const tt=String(title),x=String(text??'');
 // 3. «Дорога» без доплаты — поездка и так в «Истории».
 if(tt==='Дорога'&&!/Дополнительно/.test(x))return;
 // 3. «Имущество после утраты» о другом человеке — одной записью «Наследство готово к решению» через три месяца.
 if(tt==='Имущество после утраты'&&estateOther381(rest[2]))return;
 // 2. «Приглашение без ответа» — только о самых близких.
 const mi=/^Приглашение без ответа · (.+)$/.exec(tt);
 let na=null;
 if(mi){
  const p=byName381(mi[1]);if(!p||!close381(p))return;
  const N=s.fon381?.na,T=t381();
  if(N&&(T-fin381(N.t,-999)<C381.noAns.gap||T-fin381(N.h?.[p.id],-999)<C381.noAns.host))return;
  na=p.id;
 }
 // 5. «нужна помощь в быту» о том, кто далеко, — одна запись на человека.
 let elf=null;
 const me=/^(.+): нужна помощь в быту$/.exec(tt);
 if(me&&/Живёт далеко от вас/.test(x)){
  const q=(s.generations58?.requests||[]).slice().reverse().find(r=>r&&r.title===tt);
  elf=q?q.person:byName381(me[1])?.id||null;
  if(elf&&s.fon381?.elf?.[elf])return;
 }
 const v=variant381(tt,x);
 if(v)text=v;
 const head=s.log[0];
 M381.pp=null;
 const out=B381.log.call(this,title,text,...rest);
 try{
  if(s.log[0]&&s.log[0]!==head){
   if(elf)st381().elf[elf]=1;
   if(na){const z=st381(),N=z.na??={t:-999,h:{}};N.t=t381();N.h[na]=t381();}
   if(M381.pp)st381().pp[M381.pp]=t381();
  }
 }catch(e){}
 M381.pp=null;
 return out;
};
// 4, 10: записи о снятом деле — обязательные (их пишет страховка после месяца, вне хода).
if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['must',{g:'Время',re:/^(Дело снято|Дело не завершилось) · /}]);

// ======================= Продолжение 274 =======================
if(B381.transformLife274)transformLife274=function(F,O,...rest){
 const out=B381.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object')delete F.fon381;}catch(e){}
 return out;
};
