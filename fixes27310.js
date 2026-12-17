'use strict';
// Сборка 273.10 «Окна близких, детей и быта» (слова — fixes27310-data.js). Последним перед forks306.js: все обёртки
// внешние. Только окна и то, что делает кнопка игрока: месяц, прогноз и деньги не трогаются, случайные числа игры не
// тратятся (rel — под calm282), отрисовка ничего не пишет.
//
// 1. Причина у серой кнопки и дата, когда можно снова:
//    • «Предложить жить вместе» (разговор с партнёром, chapter.js) и «Обсудить съезд / раздельное жильё» («Быт и
//      договорённости», family54): другой город или страна, доверие, напряжение, повтор после отказа (family54 retry) —
//      раньше кнопка тратила инициативу и молча ничего не делала; у доступной — «согласие около N%» по той же формуле,
//      что бросает requestHousehold54 (cohabitChance27310).
//    • «Обсудить совместную жизнь · Имя» (family270): доверие, кто уже живёт с вами, жильё не своё.
//    • Свидания подростка (social68 teenWhy68): «Встреча уже назначена» / «Следующая встреча — с …» вместо «Дайте пройти
//      предыдущей встрече», город; «Предложить встречаться» и «Пригласить на свидание» — первая причина
//      relationshipReasons63; у прогулки, кино, занятий — часы и деньги задачи (2 ч/нед., startCostRatio).
//    • Встречи (meetingWhy53): «Встреча уже назначена» / «Следующая встреча — с …»; отказ «В этот раз не получилось» —
//      «Позвать снова можно с …»; в списках встреч — «согласие около N%» (meetAccept27310 = формула planMeeting53 и 316).
//    • Гражданство и ПМЖ: «До минимального срока ещё N мес. — подать можно с …», «Повторная подача — с …».
//    • Творческая заявка (offerMenu47): карточка 273 — гонорар, объём, шанс (creativeCheck47 — то, что запишет заявка),
//      «Не хватает» — требования; серые «Подать заявку», «Записаться на пробы», «Принять предложение» — с причиной.
//    • «Имя · возраст и помощь» (aging58): у «Нанять помощника», «Обсудить помощника за счёт близкого», «Договориться с
//      родственником» — причина (деньги, повтор после отказа — с датой) и подсказка с числами (часы, цена, согласие
//      около N% — формула setElderCare58); отказ больше не молчит — тост «Имя пока не согласна. Снова обсудить — с …».
//      Окна 311 и правила 275.61 не трогаются: правится только список вариантов окна.
// 2. Детские окна:
//    • Подарок транспорта герою до 18 (fixes2758 giftText2758/giftBuild2758): содержание до 18 лет платят родители или
//      опекун (minorExpenseAdults137 — с них его списывает payExpense23), а не «вы».
//    • Секцию ребёнка можно бросить: «Участие в секции» — карточка с «Бросить секцию» (последним вариантом; прежние
//      «Приостановить», «Возобновить» — те же), реакция ребёнка по 275.26 (интерес, кто выбирал, как давно, усталость —
//      quitReact27310), запись «Секция брошена · Имя»; секция уходит в архив clubArchive67 (как завершённая группа).
//      Герой-ребёнок: «Выйти из клуба» до 18 лет — окно «Бросить кружок?» (кто платит взнос и как отнесётся взрослый —
//      parentType289), реакция — строкой в записи «Вы вышли из клуба».
//    • Отмена лагеря 307: окно «Смена» — карточка (когда, где, цена — спишется при отъезде, обещание), у «Отменить» —
//      как отнесётся ребёнок (fit307); после отмены — запись «Смена отменена · Имя», доверие по реакции, память
//      p.camps307.cancel27310 {t, name, n}. Обещание — как было (cancelled без reason: снова открыто).
//    • Отмена языковой программы до отъезда: запись «Языковая программа отменена» — правда: программа не оплачена,
//      взнос за заявку не возвращается (а не «Вы дома… оплаченная часть не возвращается»); окно поездки — карточка.
// Подписи вариантов и порядок прежние (новые кнопки — в конце окна).

const B27310={
 familyHouseholdPerson270:typeof familyHouseholdPerson270==='function'?familyHouseholdPerson270:null,
 householdMenu54:typeof householdMenu54==='function'?householdMenu54:null,
 teenDateMenu54:typeof teenDateMenu54==='function'?teenDateMenu54:null,
 teenWhy68:typeof teenWhy68==='function'?teenWhy68:null,
 relationshipMenu63:typeof relationshipMenu63==='function'?relationshipMenu63:null,
 meetingWhy53:typeof meetingWhy53==='function'?meetingWhy53:null,
 planMeeting53:typeof planMeeting53==='function'?planMeeting53:null,
 meetingList255:typeof meetingList255==='function'?meetingList255:null,
 naturalizationQuote45:typeof naturalizationQuote45==='function'?naturalizationQuote45:null,
 settlementQuote124:typeof settlementQuote124==='function'?settlementQuote124:null,
 offerMenu47:typeof offerMenu47==='function'?offerMenu47:null,
 elderMenu58:typeof elderMenu58==='function'?elderMenu58:null,
 giftText2758:typeof giftText2758==='function'?giftText2758:null,
 giftBuild2758:typeof giftBuild2758==='function'?giftBuild2758:null,
 childOverview55:typeof childOverview55==='function'?childOverview55:null,
 clubDetail19:typeof clubDetail19==='function'?clubDetail19:null,
 campsMenu54:typeof campsMenu54==='function'?campsMenu54:null,
 cancelCamp54:typeof cancelCamp54==='function'?cancelCamp54:null,
 languageStayMenu53:typeof languageStayMenu53==='function'?languageStayMenu53:null,
 cancelLanguageStay53:typeof cancelLanguageStay53==='function'?cancelLanguageStay53:null,
 languageStayWhy53:typeof languageStayWhy53==='function'?languageStayWhy53:null
};
const T27310=typeof fixes27310T==='object'?fixes27310T:null;
const on27310=!!T27310;

// ---------- мелочи ----------
function tick27310(){return s?.clock?.ticks||0;}
function since27310(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'через '+Math.max(1,t-tick27310())+' мес.';}catch(e){return '';}}
function pct27310(p){return Math.round(Math.max(0,Math.min(1,Number(p)||0))*100)+'%';}
function given27310(p){try{return typeof given27536==='function'?given27536(p):String(p?.name||'').split(/\s+/)[0];}catch(e){return p?.name||'';}}
function cap27310(x){x=String(x||'');return x.charAt(0).toUpperCase()+x.slice(1);}
// <м|ж> — род человека окна (o.p), [м|ж] — род героя; {K} — поля o.
function fill27310(text,o={}){
 const f=o.p?.gender==='f',hf=s?.gender==='f';
 return String(text||'')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>f?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
function calm27310(fn){return typeof calm282==='function'?calm282(fn):fn();}
function modalOpen27310(){try{return !!document.getElementById('modal')?.open;}catch(e){return false;}}
// Первый вызов show(), который подходит под match, правится edit(title, text, opts) → {opts, text, card}.
function once27310(match,edit,fn){
 const old=show;let done=false;
 const tmp=function(title,text,opts,...rest){
  if(!done&&Array.isArray(opts)){
   let ok=false;try{ok=match(String(title??''),opts);}catch(e){}
   if(ok){
    done=true;
    try{
     const r=edit(String(title??''),text,opts);
     if(r){if(Array.isArray(r.opts))opts=r.opts;if(r.text!=null)text=r.text;if(r.card&&typeof nextCard273!=='undefined')nextCard273=r.card;}
    }catch(e){console.error(e);}
   }
  }
  return old.call(this,title,text,opts,...rest);
 };
 show=tmp;
 try{return fn();}finally{if(show===tmp)show=old;}
}
const lab27310=o=>String(o?.label||'').replace(/\s+/g,' ').trim();
function grey27310(o,why){return why?{...o,disabled:true,why}:o;}

// ======================= 1. Жить вместе =======================
function cohabitRetry27310(p,topic='cohabit'){return Number(s?.family54?.retry?.[p?.id+':'+topic])||0;}
// Та же формула, что бросает requestHousehold54 (family54.js) для съезда (unfair = 0).
function cohabitChance27310(p){return bounded(.45+(p?.inner?.trust||0)/180-(p?.inner?.strain||0)/200,.1,.95);}
function cohabitWhy27310(p,talk=true){
 const C=T27310.cohabit,o={p,N:given27310(p)};
 if(!p)return '';
 if(s.age<18||p.age<18)return C.minor;
 if(p.country!==s.country)return fill27310(C.abroad,o);
 if(typeof coupleLocal54==='function'&&!coupleLocal54(p))return fill27310(C.far,o);
 if(talk&&!p.cohabit){
  const tr=Math.round(p.inner?.trust??0),st=Math.round(p.inner?.strain??0);
  if(tr<55)return fill27310(C.trust,{v:tr});
  if(st>45)return fill27310(C.strain,{v:st});
 }
 const at=cohabitRetry27310(p);
 if(at>tick27310())return fill27310(C.retry,{D:since27310(at)});
 return '';
}
// Окно «Разговор · Имя» (chapter.js talk) открывается и прямо, и кнопкой «Обсудить планы и границы сейчас» из окна
// «Не разговор на бегу» (social270 зовёт сохранённую talk) — поэтому постоянная внешняя обёртка show() по заголовку и
// точной подписи: только варианты, без кнопок в #modal.
function cohabitOpts27310(title,opts){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||P.cohabit||title!=='Разговор · '+P.name||!opts.some(x=>lab27310(x)==='Предложить жить вместе'))return opts;
 return opts.map(o=>{
  if(lab27310(o)!=='Предложить жить вместе')return o;
  const why=cohabitWhy27310(P,true);
  return why?{...o,disabled:true,why}:{...o,disabled:false,hint:fill27310(T27310.cohabit.chance,{P:pct27310(cohabitChance27310(P))})};
 });
}
if(on27310&&typeof show==='function'){
 const showBase27310=show;
 show=function(title,text,opts,...rest){
  if(s&&!s.dead&&Array.isArray(opts)&&typeof title==='string'&&title.startsWith('Разговор · '))try{opts=cohabitOpts27310(title,opts);}catch(e){console.error(e);}
  return showBase27310.call(this,title,text,opts,...rest);
 };
}
if(on27310&&B27310.householdMenu54)householdMenu54=function(...args){
 const p=typeof currentPartner==='function'?currentPartner():null;
 if(!p||s.dead)return B27310.householdMenu54.apply(this,args);
 return once27310(t=>t==='Быт и договорённости',(t,text,opts)=>({opts:opts.map(o=>{
  const l=lab27310(o);
  if(l!=='Обсудить съезд'&&l!=='Обсудить раздельное жильё')return o;
  if(o.disabled)return o; // город — причина из fixes273
  const at=cohabitRetry27310(p);
  if(at>tick27310())return {...o,disabled:true,why:fill27310(T27310.cohabit.retry,{D:since27310(at)})};
  return {...o,hint:fill27310(T27310.cohabit.chance2,{P:pct27310(cohabitChance27310(p))})};
 })}),()=>B27310.householdMenu54.apply(this,args));
};
if(on27310&&B27310.familyHouseholdPerson270)familyHouseholdPerson270=function(id,...rest){
 const p=typeof living==='function'?living(id):null;
 if(!p||s.dead)return B27310.familyHouseholdPerson270.call(this,id,...rest);
 const h=s.housing||{},trust=Math.round(p.inner?.trust??0),hosted=['parents','host'].includes(h.mode),C=T27310.together;
 const other=h.occupant&&h.occupant!==p.id?living(h.occupant):null;
 const wTrust=trust<45?fill27310(C.trust,{p,N:given27310(p),v:trust}):'';
 return once27310(t=>/^Обсудить совместную жизнь · /.test(t),(t,text,opts)=>({opts:opts.map(o=>{
  if(!o?.disabled)return o;
  const l=lab27310(o);
  if(l==='Пригласить к себе'||l==='Пригласить переехать к себе')
   return grey27310(o,wTrust||(hosted?C.hosted:'')||(h.occupant?fill27310(C.occupant,{M:other?.name||given27310(p)}):''));
  if(l==='Переехать к этому человеку'||l==='Вернуться к родителям')return grey27310(o,wTrust);
  return o;
 })}),()=>B27310.familyHouseholdPerson270.call(this,id,...rest));
};

// ======================= 2. Встречи и свидания =======================
function meetBooked27310(p,kinds){return (s?.clock?.tasks||[]).some(t=>kinds.includes(t.kind)&&(t.person53===p.id||t.person54===p.id)&&!['completed','cancelled'].includes(t.state));}
if(on27310&&B27310.teenWhy68)teenWhy68=function(p,kind,...rest){
 const w=B27310.teenWhy68.call(this,p,kind,...rest);
 try{
  if(w==='Дайте пройти предыдущей встрече')return meetBooked27310(p,['teenDate54','teenMoment68'])||!(p.teenAfter54>tick27310())?T27310.meetBooked:fill27310(T27310.meetNext,{D:since27310(p.teenAfter54)});
  if(w==='Нужен один город')return fill27310(T27310.meetFar,{p,N:given27310(p)});
 }catch(e){console.error(e);}
 return w;
};
if(on27310&&B27310.meetingWhy53)meetingWhy53=function(p,kind,...rest){
 const why=B27310.meetingWhy53.call(this,p,kind,...rest);
 try{
  if(Array.isArray(why)&&why.includes('Встреча уже назначена или нужно время до следующей')){
   const w=meetBooked27310(p,['meeting53'])||!((p.meetingAfter53||0)>tick27310())?T27310.meetBooked:fill27310(T27310.meetNext,{D:since27310(p.meetingAfter53)});
   return why.map(x=>x==='Встреча уже назначена или нужно время до следующей'?w:x);
  }
 }catch(e){console.error(e);}
 return why;
};
// Согласие прийти — та же формула, что бросает planMeeting53 (meetings53.js), у свидания со знакомым — 316 (accept316).
function meetAccept27310(p,cfg){
 if(!p||!cfg)return null;
 if(typeof dateFor316==='function'&&typeof accept316==='function'&&dateFor316(p,cfg))return accept316(p);
 return cfg.intimate?bounded(.15+(p.inner?.affection||0)/150+(p.inner?.trust||0)/400,.1,.92):bounded(.3+(p.bond||0)/180,.3,.95);
}
if(on27310&&B27310.planMeeting53)planMeeting53=function(id,kind,...rest){
 const head=s?.log?.[0],after0=living(id)?.meetingAfter53;
 const out=B27310.planMeeting53.call(this,id,kind,...rest);
 try{
  const p=living(id),e=s.log[0];
  // Отказ: planMeeting53 ставит паузу meetingAfter53 (запись «В этот раз не получилось» режиссёр может не пустить).
  if(out===false&&p&&(p.meetingAfter53||0)===tick27310()+2&&after0!==p.meetingAfter53){
   const add=fill27310(T27310.meetAgain,{D:since27310(p.meetingAfter53)});
   if(e&&e!==head&&e.title==='В этот раз не получилось'&&!e.again27310){e.text=String(e.text||'')+' '+add;e.again27310=1;}
   if(typeof toast==='function')toast(p.name+' не принимает приглашение. '+add);
  }
 }catch(e){console.error(e);}
 return out;
};
if(on27310&&B27310.meetingList255)meetingList255=function(id,romantic,...rest){
 const p=living(id);
 if(!p||s.dead)return B27310.meetingList255.call(this,id,romantic,...rest);
 return once27310(t=>t==='Свидания'||t==='Дружеские встречи',(t,text,opts)=>({opts:opts.map(o=>{
  if(!o||o.disabled)return o;
  const k=Object.keys(meetingKinds53).find(k=>meetingKinds53[k].name===lab27310(o)),pr=k?meetAccept27310(p,meetingKinds53[k]):null;
  return Number.isFinite(pr)?{...o,hint:[o.hint,fill27310(T27310.meetChance,{P:pct27310(pr)})].filter(Boolean).join(' · ')}:o;
 })}),()=>B27310.meetingList255.call(this,id,romantic,...rest));
};
// Свидания подростка: часы и деньги у прогулки, кино, занятий (planTeenDate54: 2 ч/нед., startCostRatio кино .0003),
// причина у «Предложить встречаться».
const teenCost27310={walk:0,cinema:.0003,study:0};
const teenLabels27310={'Позвать погулять':'walk','Сходить в кино':'cinema','Заниматься вместе':'study'};
if(on27310&&B27310.teenDateMenu54)teenDateMenu54=function(id,...rest){
 const p=typeof teenPerson54==='function'?teenPerson54(id):null;
 if(!p||s.dead)return B27310.teenDateMenu54.call(this,id,...rest);
 return once27310(t=>/^Встречи · /.test(t),(t,text,opts)=>({opts:opts.map(o=>{
  const l=lab27310(o);
  if(l==='Предложить встречаться'&&o.disabled&&!o.why){const w=typeof relationshipReasons63==='function'?relationshipReasons63(p):[];return w.length?{...o,why:w[0]}:o;}
  const k=teenLabels27310[l];
  if(k&&!o.disabled){const r=teenCost27310[k];return {...o,hint:fill27310(T27310.teen.hint,{F:r?money(c().cost*r):T27310.teen.free})};}
  return o;
 })}),()=>B27310.teenDateMenu54.call(this,id,...rest));
};
if(on27310&&B27310.relationshipMenu63)relationshipMenu63=function(id,...rest){
 const p=living(id);
 if(!p||s.dead)return B27310.relationshipMenu63.call(this,id,...rest);
 return once27310(t=>/^Предложить встречаться · /.test(t),(t,text,opts)=>({opts:opts.map(o=>{
  if(lab27310(o)!=='Пригласить на свидание'||!o.disabled||o.why)return o;
  const teen=s.age<18||p.age<18;
  let w='';
  if(teen){const r=typeof relationshipReasons63==='function'?relationshipReasons63(p):[];w=r[0]||'';}
  else if(p.country!==s.country||p.city18!==residenceCity())w=fill27310(T27310.meetFar,{p,N:given27310(p)});
  else w=(typeof relationshipReasons63==='function'?relationshipReasons63(p):[])[0]||'';
  return w?{...o,why:w}:o;
 })}),()=>B27310.relationshipMenu63.call(this,id,...rest));
};

// ======================= 3. Гражданство и ПМЖ: даты =======================
function dateReasons27310(list,retry){
 if(!Array.isArray(list))return list;
 const t=tick27310();
 return list.map(r=>{
  const m=/^До минимального срока ещё (\d+) мес\.$/.exec(String(r));
  if(m)return fill27310(T27310.natMin,{X:r,D:since27310(t+Number(m[1]))});
  if(r==='Повторная подача после срока ожидания'&&retry>t)return fill27310(T27310.natRetry,{D:since27310(retry)});
  return r;
 });
}
if(on27310&&B27310.naturalizationQuote45)naturalizationQuote45=function(...args){
 const q=B27310.naturalizationQuote45.apply(this,args);
 try{if(q&&Array.isArray(q.reasons))q.reasons=dateReasons27310(q.reasons,Number(s.documents45?.nextNaturalization)||0);}catch(e){console.error(e);}
 return q;
};
if(on27310&&B27310.settlementQuote124)settlementQuote124=function(...args){
 const q=B27310.settlementQuote124.apply(this,args);
 try{if(q&&Array.isArray(q.reasons))q.reasons=dateReasons27310(q.reasons,0);}catch(e){console.error(e);}
 return q;
};

// ======================= 4. Творческая заявка =======================
const applyRe27310=/^(Подать заявку|Записаться на пробы) · 2 ч\/нед\.$/;
if(on27310&&B27310.offerMenu47)offerMenu47=function(id,application=false,...rest){
 const x=typeof creative47==='function'?creative47():null,a=application?x?.applications.find(a=>a.id===id):null,o=a?.offer||x?.offers.find(o=>o.id===id);
 if(!o||s.dead)return B27310.offerMenu47.call(this,id,application,...rest);
 const C=T27310.creative,t=tick27310();
 const q=creativeCheck47(o),applied=!a&&x.applications.some(z=>z.offer.id===id),closed=!a&&o.expires<=t;
 const three=typeof creativeTasks47==='function'&&creativeTasks47().length>=3;
 const applyWhy=q.why[0]||(closed?C.closed:'')||(applied?C.sent:'');
 const accWhy=()=>{
  if(!a||a.status!=='offered')return '';
  if(t>=a.until)return C.late;
  const w=o.network50||o.bridge193?creativeCheck47(o).why:creativeRights47(o);
  return w[0]||(three?C.three:'');
 };
 const card={kind:'creative27310',area:C.area,build:ctx=>{
  const first=String(ctx.text||'').split('\n')[0].trim();
  const c={rows:[{label:'Получите',value:fill27310(C.fee,{F:money(o.fee)})},{label:'Объём',value:fill27310(C.size,{M:o.duration,H:o.hours})}],
   need:[],more:[],main:[applyRe27310,'Принять предложение'],side:['Отклонить'],sub:first&&first.length<200&&!/^Гонорар назначен/.test(first)?first:''};
  if(!a){
   for(const w of q.why)c.need.push({text:w});
   if(!q.why.length&&!closed&&!applied)c.chance={p:q.probability,label:C.chance,note:C.chanceNote};
   if(applied)c.status={text:C.sent,tone:'wait'};else if(closed)c.status={text:C.closed,tone:'bad'};
  }else c.status={text:statusNames47[a.status]||'',tone:a.status==='offered'?'wait':['rejected','expired','cancelled','declined'].includes(a.status)?'bad':'ok'};
  return c;
 }};
 return once27310(tt=>tt===o.title,(tt,text,opts)=>({card,opts:opts.map(z=>{
  const l=lab27310(z);
  if(applyRe27310.test(l))return z.disabled?{...z,why:applyWhy}:{...z,hint:fill27310(C.hintApply,{P:pct27310(q.probability)})};
  if(l==='Принять предложение'&&z.disabled){const w=accWhy();return w?{...z,why:w}:z;}
  return z;
 })}),()=>B27310.offerMenu47.call(this,id,application,...rest));
};

// ======================= 5. «Имя · возраст и помощь» =======================
// Согласие на помощника за свой счёт или на уход родственника — та же формула, что бросает setElderCare58 (aging58.js).
function elderChance27310(person){return bounded(.3+(person?.inner?.trust||50)*.006-(person?.inner?.strain||0)*.003,.2,.95);}
function elderRetry27310(p,mode,helper=''){return Number(s?.generations58?.retry?.[p.id+':'+mode+':'+(helper||'')])||0;}
function elderGuard27310(p,mode,helper,fn){
 return function(...args){
  const t=tick27310(),before=agingPerson58(p).care;
  const out=fn?.apply(this,args);
  try{
   if(modalOpen27310())return out;
   const care=agingPerson58(p).care;
   if(care&&care!==before&&care.mode===mode)return out;
   if(mode==='relative'||mode==='serviceSelf'){
    const at=elderRetry27310(p,mode,helper);
    if(at===t+3){const who=helper?living(helper):p;if(typeof toast==='function')toast(fill27310(T27310.elder.refused,{p:who,N:given27310(who),D:since27310(at)}));}
   }
  }catch(e){console.error(e);}
  return out;
 };
}
if(on27310&&B27310.elderMenu58)elderMenu58=function(id,...rest){
 const p=typeof living==='function'?living(id):null;
 if(!p||s.dead||s.age<18||typeof agingPerson58!=='function')return B27310.elderMenu58.call(this,id,...rest);
 const E=T27310.elder,t=tick27310();
 return once27310(tt=>tt.endsWith(' · возраст и помощь'),(tt,text,opts)=>{
  const a=agingPerson58(p),need=a.need||0;
  if(!need)return null;
  const fee=typeof elderCareFee58==='function'?elderCareFee58(p):0,feeHere=localAmount16(fee,p.country),helpers=typeof elderHelpers58==='function'?elderHelpers58(p):[];
  return {opts:opts.map(o=>{
   const l=lab27310(o);
   if(/^Помогать самому · /.test(l)){
    if(o.disabled)return o.why?o:{...o,why:E.far};
    const away=typeof travelActive52==='function'&&travelActive52()?.status==='away'||typeof languageStayActive53==='function'&&!!languageStayActive53();
    if(away)return {...o,disabled:true,why:E.away};
    return {...o,hint:o.hint||(l.includes(need+' ч/нед.')&&E.selfShort?E.selfShort:fill27310(E.self,{H:need}))/* 275.99: число уже в подписи — без повтора */,fn:elderGuard27310(p,'self','',o.fn)};
   }
   if(/^Нанять помощника · /.test(l)){
    if(o.disabled)return {...o,why:o.why||fill27310(E.payWhy,{F:money(feeHere)})};
    return {...o,hint:o.hint||(l.replace(/\s+/g,' ').includes(money(feeHere).replace(/\s+/g,' ')+'/мес.')&&E.payShort?E.payShort:fill27310(E.pay,{F:money(feeHere)}))/* 275.99 */,fn:elderGuard27310(p,'servicePlayer','',o.fn)};
   }
   if(l==='Обсудить помощника за счёт близкого'){
    if(o.disabled)return {...o,why:o.why||fill27310(E.selfPayWhy,{p,N:given27310(p),F:money(feeHere)})};
    const at=elderRetry27310(p,'serviceSelf','');
    if(at>t)return {...o,disabled:true,why:fill27310(E.retry,{D:since27310(at)})};
    return {...o,hint:o.hint||fill27310(E.selfPay,{p,N:given27310(p),F:money(feeHere),P:pct27310(elderChance27310(p))}),fn:elderGuard27310(p,'serviceSelf','',o.fn)};
   }
   const m=/^Договориться с родственником · (.+)$/.exec(l);
   if(m){
    const q=helpers.find(q=>q.name===m[1]);if(!q||o.disabled)return o;
    const at=elderRetry27310(p,'relative',q.id);
    if(at>t)return {...o,disabled:true,why:fill27310(E.retry,{D:since27310(at)})};
    return {...o,hint:fill27310(E.rel,{P:pct27310(elderChance27310(q))}),fn:elderGuard27310(p,'relative',q.id,o.fn)};
   }
   return o;
  })};
 },()=>B27310.elderMenu58.call(this,id,...rest));
};

// ======================= 6. Подарок транспорта несовершеннолетнему =======================
// Содержание транспорта героя до 18 лет списывает payExpense23 — с денег взрослых minorExpenseAdults137 (родители или опекун).
function giftPayer27310(){
 const G=T27310.gift;let A=[];
 try{A=typeof minorExpenseAdults137==='function'?minorExpenseAdults137().filter(Boolean):[];}catch(e){A=[];}
 if(!A.length)return {V:G.pays1,P:G.family};
 if(A.length>1)return {V:G.pays2,P:G.parents};
 const q=A[0],role=typeof kinLabel2757==='function'?kinLabel2757(q):q.role;
 return {V:G.pays1,P:String(role||'').toLocaleLowerCase('ru')+' '+given27310(q)};
}
function giftMinor27310(chk){return on27310&&s&&s.age<18&&!chk?.closed;}
if(on27310&&B27310.giftText2758)giftText2758=function(q,chk,...rest){
 const text=B27310.giftText2758.call(this,q,chk,...rest);
 try{if(giftMinor27310(chk))return String(text).replace('Содержание после передачи оплачиваете вы',fill27310(T27310.gift.text,giftPayer27310()));}catch(e){console.error(e);}
 return text;
};
if(on27310&&B27310.giftBuild2758)giftBuild2758=function(q,chk,...rest){
 const card=B27310.giftBuild2758.call(this,q,chk,...rest);
 try{
  if(giftMinor27310(chk)&&card){
   const P=giftPayer27310();
   for(const r of card.rows||[])if(r.label==='Цена'){const extra=fill27310(T27310.gift.priceNote,P);r.note=r.note?extra+' · '+r.note:extra;}
   for(const m of card.more||[]){
    const x=/^Транспорт станет вашим, содержание — около (.+?) в месяц — списывается с месяца передачи\./.exec(m.text||'');
    if(x)m.text=fill27310(T27310.gift.after,{...P,F:x[1]})+m.text.slice(x[0].length);
   }
  }
 }catch(e){console.error(e);}
 return card;
};

// ======================= 7. Секция ребёнка: бросить =======================
// Реакция ребёнка — по тому же, что 275.26 спрашивает у ребёнка «что бросить» (kidScore27526: интерес, успехи, кто
// выбирал, как давно), и по усталости. Чистая функция: и подсказка, и то, что применится.
function quitReact27310(p,m){
 const a=p?.child55||{};
 const sc=typeof kidScore27526==='function'?kidScore27526(p,m):{rank:9,skill:0,months:0};
 let k='meh';
 if((a.fatigue||0)>=70)k='tired';
 else if(m.parentChosen61&&sc.rank>1)k='relief';
 else if(sc.rank<=1&&!m.parentChosen61)k='upset';
 else if(sc.months>=24&&sc.rank>=2)k='bored';
 const delta={upset:{trust:-2,strain:2},relief:{trust:1},tired:{trust:1},bored:null,meh:null}[k];
 const [hint,line]=T27310.club.react[k];
 const o={p,N:given27310(p)};
 return {k,delta,hint:fill27310(hint,o),line:fill27310(line,o)};
}
function clubName27310(m){return clubsCatalog19[m.type]?.name||m.type;}
function quitClub27310(pid,mid){
 const p=living(pid);if(!p||s.dead)return false;
 const a=typeof childState55==='function'?childState55(p):p.child55,m=a?.clubs?.find(x=>x.id===mid);
 if(!m||m.status==='left')return false;
 const r=quitReact27310(p,m);
 m.status='left';m.blocked=T27310.club.left;m.quit27310=tick27310();
 if(m.cond27526&&!m.cond27526.done)m.cond27526.done='left27310';
 a.clubArchive67??=[];a.clubArchive67.push(m);a.clubs=a.clubs.filter(x=>x!==m);
 if(r.delta)calm27310(()=>rel(p,r.delta));
 try{if(typeof childNote55==='function')childNote55(p,'Бросил'+(p.gender==='f'?'а':'')+' «'+clubName27310(m)+'».');}catch(e){}
 log(fill27310(T27310.club.rec,{N:p.name}),fill27310(T27310.club.recText,{X:clubName27310(m),Y:r.line}),'Дети');
 save();
 return true;
}
function clubResumeWhy27310(p,m){
 const C=T27310.club;
 if(m.status!=='paused')return C.resumeNot;
 if(typeof childLocal55==='function'&&!childLocal55(p))return fill27310(C.resumeLocal,{p,N:given27310(p)});
 if(typeof clubAgeForChild55==='function'&&!clubAgeForChild55(p,m.type))return C.resumeAge;
 const fee=c().cost*clubsCatalog19[m.type].fee;
 if(expenseAvailable231()<fee)return fill27310(C.resumeMoney,{F:money(fee)});
 return '';
}
// «Участие в секции» — то же окно, что children55.js, плюс «Бросить секцию» последним вариантом.
function clubMenu27310(pid,mid){
 const p=living(pid),a=p&&(p.child55||null),m=a?.clubs?.find(x=>x.id===mid);
 if(!p||!m)return typeof childOverview55==='function'?childOverview55(pid):undefined;
 const C=T27310.club,r=quitReact27310(p,m),rw=clubResumeWhy27310(p,m),fee=c().cost*(clubsCatalog19[m.type]?.fee||0);
 const months=Math.max(0,tick27310()-(m.joined??tick27310()));
 if(typeof nextCard273!=='undefined')nextCard273={kind:'club27310',area:C.area,build:()=>({
  sub:p.name+' · '+clubName27310(m),
  rows:[{label:'Взнос',value:fee>0?fill27310(C.rowFee,{F:money(fee)}):C.rowFeeFree},{label:'Ходит',value:fill27310(C.rowSince,{M:months,V:m.sessions||0})},
   {label:'Сейчас',value:m.status==='active'?'занимается':'на паузе'+(m.blocked?' · '+m.blocked:'')}],
  need:[],more:[],main:[m.status==='active'?'Приостановить':'Возобновить',C.quit],side:[C.quit]
 })};
 show(C.title,C.text,[
  {label:'Приостановить',disabled:m.status!=='active',why:m.status!=='active'?C.pauseNot:'',fn:()=>{m.status='paused';save();childOverview55(pid);}},
  {label:'Возобновить',disabled:!!rw,why:rw,fn:()=>{m.status='active';m.blocked=null;save();childOverview55(pid);}},
  {label:C.quit,hint:fill27310(C.quitHint,{X:r.hint}),fn:()=>{quitClub27310(pid,mid);childOverview55(pid);}}
 ]);
}
if(on27310&&B27310.childOverview55)childOverview55=function(id,...rest){
 const p=typeof living==='function'?living(id):null,a=p?.child55;
 if(!p||!a||!Array.isArray(a.clubs)||!a.clubs.length||s.dead)return B27310.childOverview55.call(this,id,...rest);
 const list=a.clubs.slice();
 return once27310((t,o)=>t===p.name&&o.some(x=>list.some(m=>lab27310(x)===clubName27310(m))),(t,text,opts)=>{
  let j=0;
  return {opts:opts.map(o=>{
   if(j>=list.length||lab27310(o)!==clubName27310(list[j]))return o;
   const m=list[j++];
   return {...o,fn:()=>clubMenu27310(p.id,m.id)};
  })};
 },()=>B27310.childOverview55.call(this,id,...rest));
};

// ---------- кружок героя-ребёнка ----------
function heroAdult27310(){try{return (typeof minorExpenseAdults137==='function'?minorExpenseAdults137():[]).filter(Boolean)[0]||null;}catch(e){return null;}}
function heroWho27310(A){
 if(!A)return '';
 const role=typeof kinLabel2757==='function'?kinLabel2757(A):A.role;
 return cap27310(role)+' '+given27310(A);
}
function heroReact27310(m){
 const A=heroAdult27310();if(!A)return null;
 let type='calm';try{if(typeof parentType289==='function')type=parentType289(A)||'calm';}catch(e){}
 const months=Math.max(0,tick27310()-(m.joined??tick27310()));
 const k=type==='strict'&&months>=3?'strictLong':['strict','calm','anxious','indiff'].includes(type)?type:'calm';
 const delta={strictLong:{strain:2},strict:{strain:1}}[k]||null;
 const [pre,line]=T27310.heroClub.react[k],o={p:A,P:heroWho27310(A),M:months};
 return {A,k,delta,pre:fill27310(pre,o),line:fill27310(line,o)};
}
function heroQuit27310(id){
 const m=clubState19().memberships.find(x=>x.id===id);
 if(!m||s.dead)return;
 const H=T27310.heroClub,r=heroReact27310(m),fee=typeof clubFee19==='function'?clubFee19(m):0;
 const text=r&&fee>0?fill27310(H.text,{F:money(fee),P:String(heroWho27310(r.A)),Y:r.pre}):fill27310(H.textFree,{Y:r?.pre||''});
 show(H.title,text.trim(),[
  {label:H.yes,fn:()=>{
   const head=s.log[0];
   changeClub19(id,'left');
   if(m.status!=='left')return;
   try{
    if(r?.delta)calm27310(()=>rel(r.A,r.delta));
    const e=s.log[0];
    if(r&&e&&e!==head&&e.title==='Вы вышли из клуба'&&!e.react27310){e.text=String(e.text||'')+' '+r.line;e.react27310=1;save();}
   }catch(e){console.error(e);}
  }},
  {label:H.no,fn:()=>clubDetail19(id)}
 ]);
}
if(on27310&&B27310.clubDetail19)clubDetail19=function(id,...rest){
 if(!s||s.dead||s.age>=18)return B27310.clubDetail19.call(this,id,...rest);
 return once27310((t,o)=>o.some(x=>lab27310(x)==='Выйти из клуба'),(t,text,opts)=>({opts:opts.map(o=>lab27310(o)==='Выйти из клуба'&&!o.disabled?{...o,fn:()=>heroQuit27310(id)}:o)}),
  ()=>B27310.clubDetail19.call(this,id,...rest));
};

// ======================= 8. Отмена лагеря =======================
function campSh27310(t){return t?.v307?{kind:t.v307.kind,fmt:t.v307.fmt,name:t.v307.name,id:t.v307.sid}:null;}
function campReact27310(t){
 const p=living(t?.child);if(!p)return null;
 let wish='meh';
 try{const sh=campSh27310(t);if(sh&&p.child55&&typeof fit307==='function'&&camps307Kinds?.[sh.kind])wish=fit307(p,sh,{friend:t.v307?.friend}).wish;}catch(e){wish='meh';}
 if(t.v307?.forced)wish='no';
 const promised=!!t.v307?.promise;
 const k=promised?'promise':wish==='yes'?'upset':wish==='no'?'relief':'meh';
 const delta={promise:{trust:-3,strain:1},upset:{trust:-2,strain:1},relief:{trust:1},meh:null}[k];
 const [hint,line]=T27310.camp.react[k],o={p,N:given27310(p)};
 return {p,k,delta,hint:fill27310(hint,o),line:fill27310(line,o)};
}
function campName27310(t){return t?.v307?.name||(countries[t?.country]?.name||'');}
function campMonth27310(t){try{return typeof month273==='function'?month273(t.departure,{}):String(dateLabel86(t.departure)).toLowerCase();}catch(e){return '';}}
const campStatus27310={planned:'Запланировано',documents:'Документы',away:'На смене',completed:'Вернулся',cancelled:'Отменено',refused:'Документы не согласованы'};
function campShift27310(id){
 const t=family54().camps.find(x=>x.id===id);
 if(!t)return campsMenu54();
 const C=T27310.camp,can=['planned','documents'].includes(t.status),r=can?campReact27310(t):null,p=living(t.child);
 if(typeof nextCard273!=='undefined')nextCard273={kind:'camp27310',area:C.area,build:()=>({
  sub:(p?.name||'')+(t.v307?.name?' · «'+t.v307.name+'»':''),
  rows:[{label:C.when,value:Number.isFinite(t.departure)?campMonth27310(t):''},{label:C.where,value:(t.v307?.place?t.v307.place+' · ':'')+(countries[t.country]?.name||'')},
   {label:C.cost,value:money(t.fee),note:t.paid?C.costPaid:can?C.costNote:''}],
  need:[],more:t.v307?.promise&&can?[{title:C.title,text:C.promise}]:[],main:can?[C.cancel]:[],mainSecondary:true,
  status:can?null:{text:campStatus27310[t.status]||t.status,tone:t.status==='cancelled'||t.status==='refused'?'bad':'ok'}
 })};
 show(C.title,money(t.fee)+'. До отправления отмена бесплатна.',[
  {label:C.cancel,disabled:!can,why:can?'':(campStatus27310[t.status]||''),hint:r?.hint||'',fn:()=>{cancelCamp54(t.id);campsMenu54();}},
  {label:'Назад',fn:campsMenu54}
 ]);
}
if(on27310&&B27310.campsMenu54)campsMenu54=function(...args){
 if(!s||s.dead)return B27310.campsMenu54.apply(this,args);
 const list=(family54().camps||[]).slice(-15).reverse();
 const L=t=>(living(t.child)?.name||'Ребёнок')+' · '+(countries[t.country]?.name||'');
 return once27310(t=>t==='Детские лагеря',(tt,text,opts)=>{
  let j=0;const start=opts.length-list.length;
  return {opts:opts.map((o,i)=>{
   if(i<start||j>=list.length||lab27310(o)!==L(list[j]))return o;
   const t=list[j++];
   return {...o,fn:()=>campShift27310(t.id)};
  })};
 },()=>B27310.campsMenu54.apply(this,args));
};
if(on27310&&B27310.cancelCamp54)cancelCamp54=function(id,...rest){
 const t=s?.family54?.camps?.find(x=>x.id===id);
 const r=t&&['planned','documents'].includes(t.status)?campReact27310(t):null;
 const ok=B27310.cancelCamp54.call(this,id,...rest);
 try{
  if(ok&&r&&t.status==='cancelled'&&!t.reason){
   const p=r.p;
   t.byYou27310=tick27310();
   if(r.delta)calm27310(()=>rel(p,r.delta));
   const M=p.camps307??={broken:0,kept:0,last:null,no:null,again:null};
   const prev=M.cancel27310;M.cancel27310={t:tick27310(),name:campName27310(t),n:(prev?.n||0)+1};
   try{if(typeof childNote55==='function')childNote55(p,'Смену «'+campName27310(t)+'» отменили.');}catch(e){}
   log(fill27310(T27310.camp.rec,{N:p.name}),fill27310(T27310.camp.recText,{X:campName27310(t),M:campMonth27310(t),Y:r.line}),'Дети');
   save();
  }
 }catch(e){console.error(e);}
 return ok;
};

// ======================= 9. Языковая программа: отмена до отъезда =======================
function langTrip27310(id){
 const z=languageStays53(),t=z.trips.find(x=>x.id===id);
 if(!t)return languageStayMenu53();
 const L=T27310.lang,live=['visa','ready','away'].includes(t.status),away=t.status==='away';
 const label=away?'Вернуться домой раньше':'Отменить заявку';
 if(typeof nextCard273!=='undefined')nextCard273={kind:'lang27310',area:L.area,build:()=>({
  sub:(lang16[t.language]||'')+' · '+(countries[t.country]?.name||'')+' · '+t.months+' мес.',
  rows:[{label:L.rowCost,value:money(t.fee),note:['visa','ready'].includes(t.status)?L.rowCostNote:''},
   {label:L.rowFee,value:money(t.visaFee||0),note:L.rowFeeNote}],
  need:[],more:[],main:live?[label]:[],mainSecondary:true,
  status:live?null:{text:({returned:'Вернулись',refused:'Отказ',cancelled:'Отменено'})[t.status]||'',tone:t.status==='returned'?'ok':'bad'}
 })};
 show(L.title,lang16[t.language]+' · '+money(t.fee)+'. Посещено '+t.attended+' мес.',[
  {label,disabled:!live,hint:live?fill27310(away?L.returnHint:L.cancelHint,{F:money(t.visaFee||0)}):'',fn:()=>{cancelLanguageStay53(t.id);languageStayMenu53();}},
  {label:'Назад',fn:languageStayMenu53}
 ]);
}
if(on27310&&B27310.languageStayMenu53)languageStayMenu53=function(...args){
 if(!s||s.dead)return B27310.languageStayMenu53.apply(this,args);
 const list=(languageStays53().trips||[]).slice(-8).reverse();
 return once27310(t=>t==='Курсы в стране языка',(tt,text,opts)=>{
  let j=0;
  return {opts:opts.map(o=>{
   if(j>=list.length||lab27310(o)!==(countries[list[j].country]?.name||'')+' · '+list[j].months+' мес.')return o;
   const t=list[j++];
   return {...o,fn:()=>langTrip27310(t.id)};
  })};
 },()=>B27310.languageStayMenu53.apply(this,args));
};
// «Повторная заявка после окончания срока ожидания» (после отказа в визе) — с датой.
if(on27310&&B27310.languageStayWhy53)languageStayWhy53=function(...args){
 const why=B27310.languageStayWhy53.apply(this,args);
 try{
  const at=Number(s?.languageStays53?.retry)||0;
  if(Array.isArray(why)&&at>tick27310())return why.map(w=>w==='Повторная заявка после окончания срока ожидания'?fill27310(T27310.lang.retry,{D:since27310(at)}):w);
 }catch(e){console.error(e);}
 return why;
};
if(on27310&&B27310.cancelLanguageStay53)cancelLanguageStay53=function(id,...rest){
 const t=s?.languageStays53?.trips?.find(x=>x.id===id)||(typeof languageStays53==='function'?languageStays53().trips.find(x=>x.id===id):null);
 const was=t?.status,head=s?.log?.[0];
 const ok=B27310.cancelLanguageStay53.call(this,id,...rest);
 try{
  const e=s.log[0];
  if(ok&&(was==='visa'||was==='ready')&&e&&e!==head&&e.title==='Языковая программа завершена'){
   const L=T27310.lang;
   e.title=L.recTitle;
   e.text=fill27310(was==='visa'?L.recVisa:L.recReady,{X:countries[t.country]?.name||'',F:money(t.fee),V:money(t.visaFee||0)});
   save();
  }
 }catch(e){console.error(e);}
 return ok;
};
