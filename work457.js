'use strict';
// 457 «Работа: из поездки, переезд творца, сам на заработках» (данные — work457-data.js, окна очереди — work457-win.js).
// 1. Работа из поездки: у удалённой или гибридной работы 336 в окне поездки — «Работать из поездки · да/нет»: рабочие дни
//    не тратят отпуск (leaveNeed 0), согласие руководителя — бросок chance436 при заявке (число на кнопке = исход), ответ —
//    в следующем месяце (travelBeginMonth52), поездка забирает из недели меньше (travelTimeFactor52), восстановление меньше
//    (travelEndMonth52). Прогноз 421 видит то же согласие (approve421).
// 2. Творческая карьера при переезде: в первый месяц в новой стране заказчики 50 онлайн-направлений помечаются online457 и
//    продолжают звать (clientsMonth50 и clientInvitation50 видят их на время вызова в вашей стране), местные — нет;
//    репутация 262 — доля прежней сверх единицы (своя по стране запоминается и возвращается), идущие онлайн-заказы
//    переезжают с вами (страна и гонорар по курсу), местные — по 275.93.
// 3. Сами на заработках: переводы домой близким в другой стране — `s.work457.rm` (как пожертвования 275.82: строка
//    «Перевод домой · Имя» в строках 282 — обязательная, monthlyBudget, списание после месяца; «хватит ли» решает конец
//    прошлого хода, в прогнозе дальше — at27514Cash), получатель — в свой кошелёк по курсу за вычетом комиссии; окна
//    очереди: «Деньги домой» (после переезда с работой), «Видеозвонок · Имя», «Просьба · Имя»; факт финала 309.
// 4. Ступень у нового работодателя: та же профессия, прежняя ступень 275.24 от 2, стаж — ступень на одну ниже прежней,
//    зарплата не ниже нижней границы вилки этой ступени (startJob16; часы ответственности — через gate276).
// Под navigator.webdriver всё выключено без window.__work457On. Отрисовка не пишет в s, Math.random игры не тратится (h2752,
// chance436, rel — под calm282), верхних let/var нет. Продолжение 274 снимает s.work457.
const B457={};
for(const k of ['travelWhy52','bookTravel52','travelDraftMenu52','travelDepartureWhy52','travelBeginMonth52','travelTimeFactor52','travelEndMonth52','approve421','clientInvitation50','clientsMonth50','autonomousMonth','advanceMonth','rollYear','monthlyBudget','monthlyFinance','lines27514','startJob16','actionCatalog24','transformLife274','facts309','cancelTravel52','workFraction28','lastRest435','rest331','vacKind331','vacancyBuild273','fakeJob411'])if(typeof window[k]==='function')B457[k]=window[k];
function wd457(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on457(){return !!s&&!s.dead&&(!wd457()||!!window.__work457On);}
function fin457(v,d=0){return Number.isFinite(v)?v:d;}
function cl457(x,a,b){return Math.max(a,Math.min(b,x));}
function tick457(){return s?.clock?.ticks??0;}
function h457(key){return typeof h2752==='function'?h2752('457|'+key):.5;}
function st457r(){return s&&s.work457&&typeof s.work457==='object'?s.work457:null;}
function st457(){
 if(!s)return null;
 if(!s.work457||typeof s.work457!=='object')s.work457={v:457,t0:null,mt:null,cc:null,tn:0,tripNo:-1,rep:{},rm:[],asked:{},callAt:null,ab:0,hp:0,lj:null};
 const z=s.work457;z.rep??={};z.rm??=[];z.asked??={};
 return z;
}
function money457(v){return typeof money==='function'?money(v):String(Math.round(v));}
function nice457(v){v=fin457(v);if(v<=0)return 0;const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.max(1,Math.round(v/p)*p);}
function nm457(p){try{const g=typeof given27536==='function'?given27536(p):'';return g||String(p?.name||'').split(' ')[0]||'';}catch(e){return p?.name||'';}}
function fill457(text,o={}){
 const P=o.p||null;
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>s?.gender==='f'?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>P?.gender==='f'?f:m)
  .replace(/\{(N|R|X|C|K|D|P|Y|T|A|W|L)\}/g,(_,x)=>x==='N'&&o.N==null?nm457(P):String(o[x]??''));
}
function date457(t){try{return typeof since436==='function'?since436(t):(typeof sinceMonth273==='function'?sinceMonth273(t):'');}catch(e){return '';}}
function rec457(pair,o={}){
 if(!Array.isArray(pair))return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('work457');
 try{log(fill457(pair[0],o),fill457(pair[1],o),T457.area,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('work457');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function rel457(p,d){if(!p||p.alive===false||!d)return;try{if(typeof calm282==='function')calm282(()=>rel(p,d));else rel(p,d);}catch(e){console.error(e);}}
function birth457(){return s?.birthCountry||s?.country;}
function person457(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}

// ======================= 1. Работа из поездки =======================
function fmt457(){const f=s?.job?.format;return f==='remote'||f==='hybrid'?f:null;}
function tripOdds457(){
 const f=fmt457();if(!f)return 0;
 const C=cfg457.trip,[b,w]=C.odds[f];
 let sh={h:.1};
 try{const cc=typeof emp336==='function'?emp336():s.job?.workplace?.country||s.country;sh=typeof share336==='function'?share336(cc):(typeof remote336Country==='object'&&remote336Country[cc])||sh;}catch(e){}
 let perf=60;try{perf=fin457(s.job?.company18?.performance,60);}catch(e){}
 return cl457(b+fin457(sh.h,.1)*w+(perf-60)*C.perf,C.min,C.max);
}
// Номер попытки растёт только после ответа руководителя или отмены ждущей заявки: в одном месяце бросок один.
function tripKey457(n){return '457|trip|'+tick457()+'|'+n;}
function tripRes457(){const z=st457r(),n=fin457(z?.tn);const p=tripOdds457();return typeof chance436==='function'?chance436(tripKey457(n),p):{p,n:Math.round(p*100),ok:h457('trip|'+tick457()+'|'+n)<p};}
// Можно ли сейчас просить работать из поездки (только чтение).
function tripWhy457(d){
 const T=T457.trip.optWhy;
 if(!fmt457())return T.fmt;
 if(typeof travelWorkDays52==='function'&&!(travelWorkDays52(d?.days)>0))return T.days;
 if(typeof permission16==='function'&&!permission16(s.country,'work'))return T.work;
 if(d?.unpaid86)return T.unpaid;
 const t=tick457();
 try{if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return T.off;}catch(e){}
 try{if(typeof leaveNow302==='function'&&leaveNow302(t))return T.off;}catch(e){}
 try{if(typeof sickMonth284==='function'&&fin457(sickMonth284(t))>0)return T.off;}catch(e){}
 const z=st457r();if(z&&fin457(z.tripNo,-1)>tick457())return fill457(T.retry,{D:date457(z.tripNo)});
 return '';
}
function tripOn457(d){return on457()&&!!d?.work457&&!tripWhy457(d);}
const LEAVE457=/^(Для оплачиваемого отпуска нужно действующее право на работу|Недостаточно накопленных дней отпуска|Вернуться к согласованию можно через)/;
if(B457.travelWhy52)travelWhy52=function(d,...a){
 const why=B457.travelWhy52.call(this,d,...a);
 try{if(tripOn457(d)&&Array.isArray(why))return why.filter(w=>!LEAVE457.test(String(w)));}catch(e){console.error(e);}
 return why;
};
if(B457.bookTravel52)bookTravel52=function(d,...a){
 if(!tripOn457(d))return B457.bookTravel52.call(this,d,...a);
 const z=st457(),n=fin457(z.tn),res=tripRes457(),co=typeof company18==='function'?company18():null;
 const before=new Set((s.travel52?.trips||[]).map(t=>t.id));
 const ok=B457.bookTravel52.call(this,d,...a);
 try{
  const t=(s.travel52?.trips||[]).find(x=>x&&!before.has(x.id));
  if(ok&&t){
   const T=tick457();
   t.leaveNeed=0;t.status='requested';t.review=T+1;t.departure=Math.max(fin457(t.departure),T+2);
   t.employer=co?.id||t.employer;t.hours=s.workHours??40;
   t.work457={p:Math.round(res.p*100)/100,ok:!!res.ok,fmt:fmt457(),n,t:T};
   const e=(s.log||[]).slice(0,4).find(x=>x&&/^(Запрошен отпуск|Поездка запланирована)$/.test(x.title)&&String(x.text||'').startsWith(t.city));
   if(e){
    e.title=T457.trip.bookRec[0];e.text=fill457(T457.trip.bookRec[1],{C:t.city,Y:t.days+' дн.'});
   }
  }
 }catch(e){console.error(e);}
 return ok;
};
function tripTarget457(t){
 if(!t?.work457)return false;
 const co=s.job?.company18;
 return !!fmt457()&&!!co&&co.id===t.employer&&(s.workHours??40)===t.hours;
}
if(B457.travelDepartureWhy52)travelDepartureWhy52=function(t,...a){
 if(!on457()||!t?.work457)return B457.travelDepartureWhy52.call(this,t,...a);
 if(!tripTarget457(t))return T457.trip.depWhy;
 if(!['approved','away'].includes(t.status))return 'Работу из поездки ещё не согласовали';
 const r=B457.travelDepartureWhy52.call(this,t,...a);
 return r==='После трудоустройства поездку нужно согласовать с работодателем'?'':r;
};
if(B457.approve421)approve421=function(tr,d,...a){
 if(on457()&&tr?.work457){
  if(tr.status!=='requested'||fin457(tr.review,Infinity)>d)return true;
  return !!tr.work457.ok&&tripTarget457(tr);
 }
 return B457.approve421.call(this,tr,d,...a);
};
function tripReview457(){
 const x=s.travel52,T=tick457();if(!x||x.lastBegin>=T)return;
 const t=typeof travelActive52==='function'?travelActive52():null;
 if(!t?.work457||t.status!=='requested'||T<fin457(t.review))return;
 const z=st457();
 if(t.work457.ok&&tripTarget457(t)){
  z.tn=fin457(z.tn)+1;t.status='approved';rec457(T457.trip.okRec,{C:t.city});
 }else{
  z.tn=fin457(z.tn)+1;t.status='declined';t.closed=T;t.reason=T457.trip.noRec[0];z.tripNo=T+cfg457.trip.retry;
  rec457(T457.trip.noRec,{C:t.city,D:date457(z.tripNo)});
 }
}
// Отмена ждущей ответа поездки с работой — тоже попытка: снова попросить можно через retry месяцев.
if(B457.cancelTravel52)cancelTravel52=function(id,...a){
 try{
  if(on457()){const t=(s.travel52?.trips||[]).find(x=>x&&x.id===id);
   if(t?.work457&&t.status==='requested'){const z=st457();z.tn=fin457(z.tn)+1;z.tripNo=tick457()+cfg457.trip.retry;}}
 }catch(e){console.error(e);}
 return B457.cancelTravel52.call(this,id,...a);
};
// Месяц поездки с работой — рабочий: опыт и навык не режутся (как командировки events54).
if(B457.workFraction28)workFraction28=function(...a){
 try{
  if(on457()&&typeof travelActive52==='function'){const t=travelActive52();
   if(t?.work457?.ok&&t.status==='away'&&t.departed===tick457()&&typeof travelBase52==='object'&&typeof travelBase52.workFraction28==='function')return travelBase52.workFraction28();}
 }catch(e){console.error(e);}
 return B457.workFraction28.apply(this,a);
};
// Поездка с работой — не отдых для 435 и не отпуск для 331: на время их вызовов такие поездки не видны.
function hideWork457(fn){
 const hid=[];
 try{
  if(on457())for(const t of s?.travel52?.trips||[])if(t&&t.work457?.ok&&t.status==='completed'){hid.push(t);t.status='work457';}
  return fn();
 }finally{for(const t of hid)t.status='completed';}
}
for(const k of ['lastRest435','rest331','vacKind331'])if(B457[k])window[k]=function(...a){return hideWork457(()=>B457[k].apply(this,a));};
if(B457.travelBeginMonth52)travelBeginMonth52=function(...a){
 try{if(on457())tripReview457();}catch(e){console.error(e);}
 return B457.travelBeginMonth52.apply(this,a);
};
if(B457.travelTimeFactor52)travelTimeFactor52=function(...a){
 try{
  if(on457()){const t=typeof travelActive52==='function'?travelActive52():null;
   if(t?.work457?.ok&&t.status==='away'&&t.departed===tick457())return 1-t.days/30*cfg457.trip.time;}
 }catch(e){console.error(e);}
 return B457.travelTimeFactor52.apply(this,a);
};
function recTrip457(r){return Math.round(fin457(r)*cfg457.trip.rec);}
if(B457.travelEndMonth52)travelEndMonth52=function(...a){
 let t=null;const f0=fin457(s?.clock?.fatigue);
 try{if(on457())t=(s.travel52?.trips||[]).find(x=>x&&x.status==='away'&&x.departed===tick457()&&x.work457?.ok)||null;}catch(e){}
 const r=B457.travelEndMonth52.apply(this,a);
 try{
  if(t&&t.status==='completed'&&fin457(t.recovery)>0&&!t.cut457){
   const nw=recTrip457(t.recovery),cut=t.recovery-nw;
   if(cut>0){s.clock.fatigue=cl457(f0-nw,0,100);t.recovery=nw;t.cut457=cut;}
   const e=(s.log||[]).slice(0,4).find(x=>x&&/^(Поездка осталась в памяти|Отпуск закончился)$/.test(x.title)&&String(x.text||'').includes(t.city));
   if(e&&!String(e.text).includes(T457.trip.endTail.trim()))e.text=String(e.text).replace(/Усталость снизилась на \d+\./,'Усталость снизилась на '+t.recovery+'.')+T457.trip.endTail;
  }
 }catch(e){console.error(e);}
 return r;
};
// Подсказка 435 на кнопке согласия — с восстановлением поездки с работой (число = исход).
function hintTrip457(d,h){
 try{
  if(!h||typeof restFx435!=='function'||typeof depMonth435!=='function'||typeof T435!=='object')return h;
  const f=restFx435(d,depMonth435(d));if(!f||!(f.rec>0))return h;
  const was=fill435(T435.hintRec,{X:f.rec}),now=fill435(T435.hintRec,{X:recTrip457(f.rec)})+T457.trip.hintTail;
  return String(h).includes(was)?String(h).replace(was,now):h;
 }catch(e){return h;}
}
if(B457.travelDraftMenu52)travelDraftMenu52=function(d,...a){
 if(!on457()||!s.job||!d||d.stayHome86||d.business54)return B457.travelDraftMenu52.call(this,d,...a);
 const old=show;
 show=function(title,text,opts,...r){
  show=old;
  try{
   const i=Array.isArray(opts)?opts.findIndex(o=>/^(Запросить отпуск и запланировать поездку|Запросить отпуск и запланировать|Запланировать поездку)$/.test(String(o?.label||''))):-1;
   if(i>=0&&fmt457()){
    const why=tripWhy457(d),on=!!d.work457&&!why,res=tripRes457(),T=T457.trip;
    const tog={label:fill457(T.opt,{W:on?T.on:T.off}),keep:true,disabled:!!why&&!d.work457,why,hint:why||fill457(T.optHint,{P:res.n}),
     fn:()=>{d.work457=!d.work457;if(d.work457)d.unpaid86=false;travelDraftMenu52(d);}};
    opts=[...opts];
    if(on)opts[i]={...opts[i],label:T.confirm,hint:hintTrip457(d,opts[i].hint)};
    opts.splice(i,0,tog);
   }
  }catch(e){console.error(e);}
  return old(title,text,opts,...r);
 };
 try{return B457.travelDraftMenu52.call(this,d,...a);}finally{show=old;}
};

// ======================= 2. Творческая карьера при переезде =======================
function online457(track){return cfg457.creative.online.includes(track);}
// На время вызова онлайн-заказчики прежних стран — «в вашей стране» (зовут по-прежнему); после — как были.
function flip457(fn){
 const flipped=[];
 try{
  if(on457()&&s.clients50?.clients){
   for(const c of Object.values(s.clients50.clients))if(c&&c.online457&&c.country!==s.country&&online457(c.track)){flipped.push([c,c.country]);c.country=s.country;}
  }
  return fn();
 }finally{for(const [c,cc] of flipped)c.country=cc;}
}
if(B457.clientsMonth50)clientsMonth50=function(...a){return flip457(()=>B457.clientsMonth50.apply(this,a));};
if(B457.clientInvitation50)clientInvitation50=function(...a){return flip457(()=>B457.clientInvitation50.apply(this,a));};
function fx457(a,b){try{return a===b?1:fin457(typeof fxRate86==='function'?fxRate86(a,b):1,1);}catch(e){return 1;}}
function creativeMove457(z,from,to){
 let on=0,off=0,tasks=[];
 const C=s.clients50?.clients;
 if(C)for(const c of Object.values(C)){
  if(!c||c.country!==from||!(c.completed||[]).length)continue;
  if(online457(c.track)){c.online457=true;on++;}else off++;
 }
 // Онлайн-заказчики страны, в которую вернулись, снова местные.
 if(C)for(const c of Object.values(C))if(c&&c.online457&&c.country===to)delete c.online457;
 // Идущие онлайн-заказы переезжают с вами: страна и гонорар — по курсу.
 for(const t of (s.clock?.tasks||[])){
  const o=t&&t.kind==='creativeWork47'&&!['completed','cancelled'].includes(t.state)?t.offer47:null;
  if(!o||o.country!==from||!online457(o.track))continue;
  const k=fx457(from,to);
  for(const q of [o,(s.creative47?.applications||[]).find(x=>x&&x.id===t.application47)?.offer].filter((q,i,A)=>q&&A.indexOf(q)===i)){
   if(q.country!==from)continue;q.country=to;if(Number.isFinite(q.fee))q.fee=Math.round(q.fee*k);q.mv457={from,k};
  }
  delete t.blk93;if(t.country47===from)t.country47=to;tasks.push(t.title47||o.title||'');
 }
 // Репутация 262: запомнить прежнюю для страны, в новой — доля сверх единицы (или та, что была здесь раньше).
 let any=false,back=false;
 const R=s.reputation262;
 if(R)for(const [k,r] of Object.entries(R)){
  if(!r||!Number.isFinite(r.value))continue;
  (z.rep[from]??={})[k]=r.value;(z.repT??={})[from]=tick457();
  if(r.value<=1.001&&!(z.rep[to]?.[k]>1))continue;
  
  const keep=cfg457.creative.keep[online457(k)?'online':'local'];
  let v=1+(r.value-1)*keep;
  const yrs=Math.max(0,(tick457()-fin457(z.repT?.[to],tick457()))/12),ro=z.rep[to]?.[k];
  const old=Number.isFinite(ro)?1+(ro-1)*Math.pow(cfg457.creative.fade,yrs):ro;
  if(Number.isFinite(old)&&old>v){v=old;back=true;}
  if(Math.abs(v-r.value)>1e-9){r.value=Math.round(v*1000)/1000;any=true;}
 }
 if(!(on||off||tasks.length||any))return;
 const T=T457.move,parts=[];
 if(on)parts.push(fill457(T.online,{A:on}));
 if(off)parts.push(fill457(T.local,{A:off}));
 if(!on&&!off&&!tasks.length)parts.push(T.text);
 for(const x of tasks)parts.push(fill457(T.task,{T:x}));
 if(any)parts.push(back?T.repBack:T.rep);
 const K=countries?.[to]?.name||to;
 rec457([T.rec,parts.join(' ')],{K});
}

// ======================= 3. Переводы домой =======================
function role457(p){
 const R=T457.roles;
 if(!p)return R.other;
 if(p.role==='Мать')return R.f;if(p.role==='Отец')return R.m;
 if(p.role==='Партнер')return p.married?(p.gender==='f'?R.wife:R.husband):(p.gender==='f'?R.partnerF:R.partner);
 if(typeof ownChild53==='function'&&ownChild53(p))return p.gender==='f'?R.daughter:R.son;
 return R.other;
}
function salaryMonth457(){const j=s?.job;return j&&Number.isFinite(j.salary)?j.salary/12:0;}
function abroad457(){return !!s&&s.country!==birth457();}
// Кому можно переводить: мама, папа, нынешний партнёр, свои дети до ageKid (только чтение); '' — можно, иначе почему нет.
function elig457(p){
 if(!p||p.alive===false)return 'gone';
 if(p.role==='Мать'||p.role==='Отец')return '';
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(p===P)return '';
 if(typeof ownChild53==='function'&&ownChild53(p))return fin457(p.age)<cfg457.home.ageKid?'':'grown';
 return 'ex';
}
function working457(){return !!s?.job&&salaryMonth457()>0;}
// Близкие, которые живут в другой стране, пока за границей вы сами и у вас работа (только чтение).
function cands457(){
 if(!s||s.dead||!(s.age>=18)||!working457()||!abroad457())return [];
 const out=[];
 for(const p of s.people||[]){
  if(!p||p.alive===false||!p.country||p.country===s.country||elig457(p))continue;
  out.push(p);
 }
 return out.slice(0,cfg457.home.max);
}
// Кто получает деньги: несовершеннолетнему — тот, у кого он живёт (275.81), иначе сам человек.
function payee457(p){
 try{if(p&&fin457(p.age,99)<18&&typeof with27581==='function'){const E=with27581(p);if(E)return E;}}catch(e){}
 return p;
}
function rms457(){return (st457r()?.rm||[]).filter(r=>r&&r.cc===s.country);}
function reserve457(){return fin457(c().cost)/12*cfg457.home.reserve;}
function total457(){return rms457().reduce((n,r)=>n+fin457(r.amt),0);}
function due457(r){
 if(!r||!s||s.dead||!(s.age>=18)||r.cc!==s.country)return 0;
 const t=tick457();if(t<=fin457(r.t0)||r.paid===t)return 0;
 const p=person457(r.id);if(!p||p.alive===false||p.country===s.country||elig457(p))return 0;
 if(!working457())return 0; // без работы — пауза: перевод вернётся с новой работой
 if(typeof at27514Cash!=='undefined'&&Number.isFinite(at27514Cash))return at27514Cash>=total457()+reserve457()?r.amt:0;
 return r.ok===false?0:r.amt;
}
function dueAll457(){return rms457().reduce((n,r)=>n+due457(r),0);}
function lines457(L){
 try{
  if(L&&!L.minor&&Array.isArray(L.out)&&on457())for(const r of rms457()){const v=due457(r);if(v>=.5)L.out.push({id:'home457:'+r.id,label:fill457(T457.home.line,{p:person457(r.id)}),v,note:T457.home.lineNote});}
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines457(b.apply(this,a));};
}else if(B457.lines27514)lines27514=function(...a){return lines457(B457.lines27514.apply(this,a));};
if(B457.monthlyBudget)monthlyBudget=function(...a){
 const b=B457.monthlyBudget.apply(this,a);
 try{
  if(b&&on457()&&rms457().length&&typeof at27514==='function'){
   const v=at27514(1,dueAll457);
   if(v>=.5){b.cost=fin457(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.home457=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
function charge457(){
 if(!on457())return;
 const t=tick457();
 for(const r of rms457()){
  const v=due457(r);if(!(v>=.5))continue;
  const pay=Math.min(v,Math.max(0,fin457(s.cash)));
  if(pay>0){
   s.cash-=pay;s.clock.spent=fin457(s.clock.spent)+pay;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;
   const p=payee457(person457(r.id));if(p)p.privateCash=fin457(p.privateCash)+pay*fx457(r.cc,p.country)*(1-cfg457.home.fee);
   r.tot=fin457(r.tot)+pay;r.n=fin457(r.n)+1;
  }
  r.paid=t;
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge457();}catch(e){console.error(e);}return out;};
}else if(B457.monthlyFinance)monthlyFinance=function(...a){const r=B457.monthlyFinance.apply(this,a);try{charge457();}catch(e){console.error(e);}return r;};
function totText457(r){return money457(typeof localAmount16==='function'&&r.cc!==s.country?localAmount16(fin457(r.tot),r.cc):fin457(r.tot));}
// Хватит ли на следующий месяц — после всего хода; переезд, смерть, близкий рядом — перевод кончается.
function decide457(){
 const z=st457r();if(!z||!on457()||!(z.rm||[]).length)return;
 const keep=[];
 for(const r of z.rm){
  const p=person457(r.id),T=T457.home,why=elig457(p);
  if(!p||p.alive===false){rec457(T.goneRec,{p:p||{name:r.name||'',gender:r.g}});continue;}
  if(why==='ex'){rec457(T.exRec,{p,X:totText457(r)});continue;}
  if(why==='grown'){rec457(T.grownRec,{p,X:totText457(r)});continue;}
  if(p.country===s.country){rec457(T.nearRec,{p,X:totText457(r)});continue;}
  if(r.cc!==s.country){rec457(T.movedRec,{p});continue;}
  keep.push(r);
 }
 z.rm=keep;
 if(!keep.length)return;
 const res=typeof at27514==='function'?at27514(1,reserve457):reserve457();
 const ok=fin457(s.cash)>=total457()+fin457(res);
 for(const r of keep)r.ok=ok;
}
if(B457.advanceMonth)advanceMonth=function(...a){const r=B457.advanceMonth.apply(this,a);try{decide457();}catch(e){console.error(e);}return r;};
if(B457.rollYear)rollYear=function(...a){const r=B457.rollYear.apply(this,a);try{decide457();}catch(e){console.error(e);}return r;};
function amounts457(){const m=salaryMonth457();return cfg457.home.shares.map(k=>({k,v:nice457(m*k)})).filter(x=>x.v>0);}
function reach457(p,v){const q=payee457(p),x=Math.round(v*fx457(s.country,q.country)*(1-cfg457.home.fee));return x.toLocaleString('ru-RU')+'\u00a0'+(typeof countries==='object'&&countries[q.country]?.currency||'');}
function startRemit457(p,v,quiet){
 if(!on457()||!p||!(v>0))return false;
 const z=st457();z.rm=(z.rm||[]).filter(r=>r.id!==p.id);
 z.rm.push({id:p.id,name:nm457(p),g:p.gender,amt:v,cc:s.country,t0:tick457(),ok:true,paid:null,tot:0,n:0,more:null});
 decide457();
 if(!quiet)rec457(T457.home.startRec,{p,X:money457(v),R:role457(p)});
 try{save();}catch(e){}
 return true;
}
function stopRemit457(id){
 const z=st457r();if(!z)return false;const r=(z.rm||[]).find(x=>x.id===id);if(!r)return false;
 const q=person457(id)||{name:r.name||'',gender:r.g};z.rm=z.rm.filter(x=>x!==r);rec457(T457.home.stopRec,{p:q,R:role457(q),X:totText457(r)});
 try{save();}catch(e){}return true;
}
function show457(kind,title,text,rows,opts,foot){
 if(typeof nextCard273!=='undefined'){
  const main=opts.filter(o=>!o.disabled&&!(foot||[]).includes(o.label)).slice(0,2).map(o=>o.label);
  nextCard273={kind,area:T457.area,build:()=>({rows,need:[],more:[],main,foot:foot||[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function homeRows457(){
 const T=T457.home,R=rms457(),rows=[];
 rows.push({label:T.rowNow,value:R.length?R.map(r=>fill457(T.nowList,{R:role457(person457(r.id)||{name:r.name}),X:money457(r.amt)})+(!working457()?T.nowPause:r.ok===false?T.nowSkip:'')).join('; '):T.nowNone});
 const tot=(st457r()?.rm||[]).reduce((n,r)=>n+fin457(r.tot),0);if(tot>=.5)rows.push({label:T.rowTot,value:money457(tot)});
 rows.push({label:T.rowFee,value:T.fee});
 return rows;
}
function remitMenu457(){
 if(!on457())return;
 const T=T457.home,C=cands457(),R=rms457(),opts=[];
 for(const r of R){const q=person457(r.id)||{name:r.name,gender:r.g};opts.push({label:fill457(T.stop,{R:role457(q),X:money457(r.amt)}),fn:()=>{stopRemit457(r.id);remitMenu457();}});}
 for(const p of C){
  if(R.some(x=>x.id===p.id))continue;
  for(const a of amounts457())opts.push({label:fill457(T.send,{R:role457(p),X:money457(a.v)}),hint:fill457(T.sendHint,{A:Math.round(a.k*100),Y:reach457(p,a.v)}),fn:()=>{startRemit457(p,a.v);remitMenu457();}});
 }
 opts.push({label:T.close,fn:()=>{}});
 return show457('home457',T.title,C.length||R.length?(abroad457()?T.text:T.textHome):T.textNone,homeRows457(),opts,[T.close]);
}
window.remitMenu457=remitMenu457;
if(B457.actionCatalog24)actionCatalog24=function(...a){
 const list=B457.actionCatalog24.apply(this,a);
 try{if(on457()&&s.age>=18)list.push({id:'home457',group:'Деньги',label:T457.home.act,keywords:T457.home.actKeys,reason:cands457().length||rms457().length?'':T457.home.actWhy,fn:()=>remitMenu457()});}catch(e){console.error(e);}
 return list;
};
// ---------- окна очереди ----------
function winAsk457(q){
 const C=cands457();if(!C.length||rms457().length)return null;
 const T=T457.ask,H=T457.home,opts=[];
 for(const p of C){const a=amounts457()[0];if(!a)continue;
  opts.push({label:fill457(H.send,{R:role457(p),X:money457(a.v)}),hint:fill457(H.sendHint,{A:Math.round(a.k*100),Y:reach457(p,a.v)}),fn:()=>startRemit457(p,a.v)});}
 opts.push({label:H.later,fn:()=>{}});
 return {kind:'home457',title:T.head,text:fill457(T.text,{L:homeWord457(C)}),rows:homeRows457(),opts,foot:[H.later]};
}
function homeWord457(C){
 const w=C.map(p=>p.role==='Мать'?'мама':p.role==='Отец'?'папа':nm457(p));
 return w.length>1?w.slice(0,-1).join(', ')+T457.ask.andWord+w[w.length-1]:w[0]||'';
}
function winCall457(q){
 const p=person457(q.n);if(!p||p.alive===false||p.country===s.country||!s.job)return null;
 const T=T457.call,paid=rms457().some(r=>r.id===p.id&&fin457(r.tot)>0),L=paid?T.text:T.text.filter((x,i)=>!(T.paidOnly||[]).includes(i));
 const text=fill457(L[Math.min(L.length-1,Math.floor(h457('call|'+p.id+'|'+q.t)*L.length))],{p});
 const R=k=>()=>{rec457(T.rec[k],{p});};
 return {kind:'call457',title:fill457(T.head,{p}),text,rows:[],foot:[T.short],opts:[
  {label:T.long,hint:T.longHint,fn:()=>{rel457(p,{affection:3});s.mood=Math.min(100,fin457(s.mood)+1);R('long')();}},
  {label:T.promise,hint:T.promiseHint,fn:()=>{rel457(p,{affection:2,trust:1});R('promise')();}},
  {label:T.short,fn:()=>{R('short')();}}]};
}
function winMore457(q){
 const p=person457(q.n),r=rms457().find(x=>x.id===q.n);if(!p||!r||p.alive===false)return null;
 const T=T457.more,v=nice457(r.amt*cfg457.home.more.k);
 return {kind:'more457',title:fill457(T.head,{p}),text:fill457(T.text,{p}),rows:homeRows457(),foot:[T.no],opts:[
  {label:fill457(T.yes,{X:money457(v)}),hint:fill457(T.yesHint,{Y:money457(r.amt)}),fn:()=>{r.amt=v;decide457();rel457(p,{trust:1});rec457(T.rec.yes,{p,X:money457(v)});}},
  {label:T.explain,hint:T.explainHint,fn:()=>{rel457(p,{trust:1});rec457(T.rec.explain,{p});}},
  {label:T.no,hint:T.noHint,fn:()=>{rel457(p,{strain:2});rec457(T.rec.no,{p});}}]};
}
function openWin457(q){
 const skip=()=>{
  s.pending.shift();try{save();}catch(e){}
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead||!on457())return skip();
 let v=null;
 try{st457();v=q.k==='ask'?winAsk457(q):q.k==='call'?winCall457(q):q.k==='more'?winMore457(q):null;}catch(e){console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){console.error(e);}}}));
 return show457(v.kind,v.title,v.text,v.rows,opts,v.foot);
}
window.openWin457=openWin457;

// ======================= 4. Ступень у нового работодателя =======================
function snapJob457(z){
 const j=s?.job;if(!z||!j||!j.professionId)return;
 let r=1;try{r=typeof rank27524==='function'?rank27524(j):1;}catch(e){}
 z.lj={pid:j.professionId,rank:r,t:tick457(),job:{employer:j.employer||'',company18:{name:j.company18?.name||''},workplace:j.workplace?{country:j.workplace.country,city:j.workplace.city}:null,professionId:j.professionId}};
}
function rankTarget457(v){
 const z=st457r(),L=z?.lj,C=cfg457.rank;
 if(!v||!v.profession||v.inbound297||v.trainee305||!L||L.pid!==v.profession)return 0;
 if(tick457()-fin457(L.t)>C.gap||!(L.rank>=2))return 0;
 let exp=0;try{exp=fin457(path16().experience?.jobs?.[v.profession]);}catch(e){}
 if(exp<C.exp)return 0;
 const p=typeof profession16==='function'?profession16(v.profession):null,b=typeof baseRankOf27524==='function'?baseRankOf27524(p):1;
 // Тот же работодатель (427: та же организация) — ступень не опускается.
 let same=false;try{same=typeof sameOrg427==='function'&&!!L.job&&sameOrg427(L.job,v);}catch(e){}
 const t=Math.min(4,Math.max(b,same?L.rank:L.rank-1));
 return t>b?t:0;
}
// Что получит работа по этой вакансии со ступенью: ступень, название, зарплата (не ниже нижней границы вилки) — одна
// функция для найма (startJob16), карточки вакансии и прогноза решения 382 (fakeJob411). Только чтение.
function rankPlan457(v){
 if(!on457())return null;
 const R=rankTarget457(v);if(!R)return null;
 const h=fin457(v.hours28,40)||40,full=fin457(v.fullHours28,40)||40;
 const j={title:v.title,employer:v.employer,professionId:v.profession,salary:v.salary,workplace:{country:v.country,city:v.city},hours28:h,fullHours28:full,fraction28:h/full,rank27524:R};
 let title=v.title,sal=v.salary;
 try{if(typeof ladderTitle27524==='function'){const tt=ladderTitle27524(j,R);if(tt)title=tt;}}catch(e){}
 try{const b=typeof band27524Of==='function'?band27524Of(j,R):null;if(b&&Number.isFinite(sal)&&sal<b.min)sal=b.min;}catch(e){}
 return {R,title,sal};
}
if(B457.startJob16)startJob16=function(id,...args){
 if(!on457())return B457.startJob16.call(this,id,...args);
 let a=null,v=null,R=0,plan=null;
 try{
  const z=st457();if(s.job)snapJob457(z);
  a=path16().jobApplications.find(q=>q.id===id);v=a?.vacancy;plan=rankPlan457(v);R=plan?.R||0;
  if(R&&a?.status==='accepted'&&typeof gate276==='function'&&typeof week276==='function'&&typeof respHours27524==='function'){
   const dh=respHours27524(R);
   if(dh>0){
    const L=week276(),h=v.hours28??40,road=(typeof commuteFor16==='function'?commuteFor16(v)||0:0)*10/60*Math.min(1,h/40);
    const now=L.lines.filter(l=>l.key==='work'||l.key==='resp27524').reduce((n,l)=>n+l.hours,0);
    const lbl=typeof cleanTitle276==='function'&&typeof jobTitle270==='function'?cleanTitle276(jobTitle270(v.title)):v.title;
    if(!gate276({label:'Работа · '+lbl+' · '+h+' ч + '+dh+' ч ответственности',hours:h+road+dh-now,area:'work',skip:{work:true},
     blocked:()=>typeof jobBlocked276==='function'&&jobBlocked276(id),go:()=>startJob16(id,...args)}))return false;
   }
  }
 }catch(e){console.error(e);R=0;}
 const before=s.job,out=B457.startJob16.call(this,id,...args);
 try{
  const j=s.job;
  if(R&&j&&j!==before&&a?.status==='employed'&&!(Number.isFinite(j.rank27524)&&j.rank27524>=R)){
   const from=st457r()?.lj?.rank,old=j.salary;
   j.rank27524=R;j.title=plan.title;
   if(Number.isFinite(j.salary)&&Number.isFinite(plan.sal)&&j.salary<plan.sal)j.salary=plan.sal;
   // Запись «Первый рабочий день» — с должностью и доходом, которые правда будут.
   const e=(s.log||[]).slice(0,6).find(x=>x&&x.title==='Первый рабочий день'&&String(x.text||'').startsWith(v.title));
   if(e)e.text=String(e.text).replace(v.title,plan.title).replace('Доход '+money457(old)+'/год','Доход '+money457(j.salary)+'/год');
   if(typeof frac27524==='function'&&Number.isFinite(j.salary))j.hireFull27524=Math.round(j.salary/frac27524(j));
   j.rank457={from,to:R,t:tick457()};
   rec457(T457.rank.rec,{T:j.title});
  }
 }catch(e){console.error(e);}
 return out;
};

if(B457.vacancyBuild273)vacancyBuild273=function(v,a,...rest){
 const card=B457.vacancyBuild273.call(this,v,a,...rest);
 try{
  const P=card&&a?.status!=='employed'?rankPlan457(v):null;
  if(P){(card.rows||(card.rows=[])).push({label:T457.rank.row,value:fill457(T457.rank.rowVal,{T:P.title,X:money457(P.sal)})});
   const got=card.rows.find(r=>r.label==='Получите');if(got&&P.sal>fin457(v.salary))got.note=(got.note?got.note+' · ':'')+fill457(T457.rank.got,{X:money457(P.sal)});}
 }catch(e){console.error(e);}
 return card;
};
if(B457.fakeJob411)fakeJob411=function(v,...rest){
 const j=B457.fakeJob411.call(this,v,...rest);
 try{const P=j?rankPlan457(v):null;if(P){j.rank27524=P.R;j.title=P.title;if(Number.isFinite(P.sal)&&P.sal>fin457(j.salary))j.salary=P.sal;}}catch(e){console.error(e);}
 return j;
};

// ======================= Месяц =======================
function month457(){
 if(!on457()||!s.clock)return;
 const z=st457(),T=tick457();if(z.mt===T)return;z.mt=T;
 if(z.t0==null)z.t0=T;
 const from=z.cc;z.cc=s.country;
 if(from&&from!==s.country){try{creativeMove457(z,from,s.country);}catch(e){console.error(e);}}
 snapJob457(z);
 if(!(s.age>=18))return;
 const working=!!s.job&&salaryMonth457()>0;
 if(working&&abroad457()){z.ab=fin457(z.ab)+1;if(rms457().length)z.hp=fin457(z.hp)+1;}
 const C=cands457(),busy=(s.pending||[]).length>0,away=typeof heroAway416==='function'?!!heroAway416(T):false;
 if(!C.length||busy||away)return;
 // «Деньги домой» — раз на страну, когда вы живёте за границей с работой и переводов нет.
 if(abroad457()&&working&&!z.asked[s.country]&&!rms457().length){z.asked[s.country]=T;s.pending.push({type:'work457',k:'ask',t:T});return;}
 const H=cfg457.home;
 if(z.callAt==null)z.callAt=T+H.call.gap[0]+Math.floor(h457('callAt|'+T)*(H.call.gap[1]-H.call.gap[0]+1));
 if(T>=z.callAt){
  z.callAt=T+H.call.gap[0]+Math.floor(h457('callAt|'+T)*(H.call.gap[1]-H.call.gap[0]+1));
  if(h457('call|'+T)<H.call.p){
   const R=rms457().map(r=>person457(r.id)).filter(p=>C.includes(p)),L=R.length?R:C;
   const p=L[Math.min(L.length-1,Math.floor(h457('who|'+T)*L.length))];
   if(p){s.pending.push({type:'work457',k:'call',n:p.id,t:T});return;}
  }
 }
 for(const r of rms457()){
  if(T-fin457(r.t0)<H.more.after||(Number.isFinite(r.more)&&T-r.more<H.more.gap))continue;
  r.more=T;
  if(h457('more|'+r.id+'|'+T)<H.more.p){s.pending.push({type:'work457',k:'more',n:r.id,t:T});return;}
 }
}
if(B457.autonomousMonth)autonomousMonth=function(...a){
 const r=B457.autonomousMonth.apply(this,a);
 try{if(s&&!s.dead)month457();}catch(e){console.error(e);}
 return r;
};
// ---------- продолжение 274: переводы и стаж — личное дело прежнего героя ----------
if(B457.transformLife274)transformLife274=function(...a){
 const out=B457.transformLife274.apply(this,a);
 try{const F=s;if(F)delete F.work457;}catch(e){}
 return out;
};
// ---------- финал 309 ----------
if(B457.facts309)facts309=function(L,...rest){
 const out=B457.facts309.call(this,L,...rest);
 try{
  const z=L?.H?.work457;
  if(!L?.child&&Array.isArray(out)&&z&&fin457(z.ab)>=cfg457.home.fact){
   const y=Math.floor(fin457(z.ab)/12),pl=typeof plural273==='function'?plural273:(n,a,b,c)=>c;
   const Y=y+' '+pl(y,'год','года','лет'),help=fin457(z.hp)>=12&&fin457(z.hp)>=fin457(z.ab)*cfg457.home.helpShare;
   const text=fill457(help?T457.fact:T457.factNoHelp,{Y});
   out.push({k:'abroad457',v:y,score:Math.round((1+Math.min(1,y/10))*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
   out.sort((x,q)=>q.score-x.score||String(x.k).localeCompare(String(q.k)));
  }
 }catch(e){console.error(e);}
 return out;
};
