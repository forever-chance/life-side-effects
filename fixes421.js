'use strict';
// 421 «Деньги и работа: хвосты» (BACKLOG 3.13, 3.24). Данные и тексты — fixes421-data.js. После fixes420.js, перед
// fixes27590*.js. Под navigator.webdriver ход жизни меняется только с window.__fix421On (без флага — s побайтово).
//  1. Оплата поездки при отъезде (travelPay53: своя, совместная, доплата за командировку) — строка «Поездка · Город» в
//     прогнозе 27514 и в monthlyBudget в месяц отъезда; плата за повод близкого (events54, при начале дела occasion54) —
//     строка «Повод · …» в ближайший месяц (как «Занятия по записи» 275.90). Прогноз = факт.
//  2. Пассивный герой без работы: фоновый поиск 299 не шлёт отклики на места, на которые по неделе 276 не выйти (их всё
//     равно не принять — 382 и startJob16 проверяют неделю), и не стоит целиком, когда неделя забита: шлёт на места,
//     которые помещаются. «Ждали человека с опытом» — только там, где опыт правда нужен.
//  3. Своё дело даёт опыт: месяц владения — в общий стаж, опыт направления и профессии вида дела (как работа и практика
//     343; практика теперь — и в опыт направления, по которому считают отклик 299).
//  4. Прибавка за стаж: в годовщину работы у того же работодателя — по году стажа, не выше верха вилки 275.24; в прогнозе
//     и monthlyBudget — тем же расчётом (обёртка withSteps294 после индексации 294), запись «Прибавка за стаж».
// Отрисовка не пишет в s, Math.random игры не тратится, верхних let/var нет.
const B421={
 lines27514:typeof lines27514==='function'?lines27514:null,
 at27514:typeof at27514==='function'?at27514:null,
 monthlyBudget:typeof monthlyBudget==='function'?monthlyBudget:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 startJob16:typeof startJob16==='function'?startJob16:null,
 withSteps294:typeof withSteps294==='function'?withSteps294:null,
 salaryStep294:typeof salaryStep294==='function'?salaryStep294:null,
 reason299:typeof reason299==='function'?reason299:null,
 grow343:typeof grow343==='function'?grow343:null,
 backgroundJobSearch78:typeof backgroundJobSearch78==='function'?backgroundJobSearch78:null,
 capacity:typeof capacity==='function'?capacity:null
};
const Z421={k:0,base:null,bx:-1,bxS:null,pr:null,fit:null,cap:null};
function on421(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix421On;}catch(e){return false;}}
function t421(){return s?.clock?.ticks??0;}
function fin421(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill421(t,o={}){return String(t??'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):'');}
function nb421(v){return typeof money==='function'?String(money(v)).replace(/ (?=\S+$)/,'\u00a0'):String(Math.round(v));}
function ctx421(fn){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('fix421');
 try{return fn();}finally{if(on){const i=ctx277.lastIndexOf('fix421');if(i>=0)ctx277.splice(i,1);}}
}

// ---------- 1. Поездка и повод в прогнозе ----------
// Тик начала прогноза (покой) и сдвиг k: внутри at27514 тик — T + k.
if(B421.at27514)at27514=function(k,...rest){
 const outer=Z421.base==null,o=Z421.k;
 if(outer&&s?.clock)Z421.base=s.clock.ticks;
 Z421.k=o+fin421(k);
 try{return B421.at27514.call(this,k,...rest);}finally{Z421.k=o;if(outer)Z421.base=null;}
};
function cash421(){return typeof at27514Cash!=='undefined'&&at27514Cash!=null&&Number.isFinite(at27514Cash)?at27514Cash:fin421(s?.cash);}
// Согласование отпуска к отъезду (travelBeginMonth52: status 'requested' и наступил review) — по нынешним условиям.
function approve421(tr,d){
 if(tr.status!=='requested'||fin421(tr.review,Infinity)>d)return true;
 try{
  const co=s.job?.company18,lv=co?s.travel52?.leave?.[co.id]:null;
  if(!co||co.id!==tr.employer||(s.workHours??40)!==tr.hours||!permission16(s.country,'work'))return false;
  if(fin421(co.performance)<35)return false;
  return !!tr.unpaid86||fin421(lv?.balance)+1e-6>=fin421(tr.leaveNeed);
 }catch(e){return false;}
}
// Песочница: проверки, которые на ходу заводят состояние (ensureJourneyTrip57, familyReviewHold270), — на копии: s и
// состояние страницы возвращаются, Math.random не тратится.
function pure421(fn){
 const S0=s,mr=Math.random,seen=typeof snap351==='function'?snap351(S0):null,page=typeof pageSnap351==='function'?pageSnap351():null;
 const sv=typeof save==='function'?save:null,ts=typeof toast==='function'?toast:null;
 Math.random=()=>.5;
 try{if(sv)save=function(){return true;};if(ts)toast=function(){};}catch(e){}
 try{return fn();}
 finally{
  Math.random=mr;
  try{if(sv)save=sv;if(ts)toast=ts;}catch(e){}
  try{if(s!==S0)s=S0;if(seen)back351(seen);if(page&&typeof pageBack351==='function')pageBack351(page);}catch(e){console.error(e);}
 }
}
// Что спишет travelBeginMonth52 в месяц тика t (только первая живая поездка — travelActive52). L — строки того же месяца:
// из денег к началу месяца уходит то, что familyBeginMonth54 платит раньше поездки (уход за родными, смена лагеря 307).
function tripDue421(L){
 if(!s||s.dead||s.age<18||!s.travel52)return null;
 const tr=(s.travel52.trips||[]).find(x=>x&&['planned','requested','approved','away'].includes(x.status));
 if(!tr||tr.status==='away'||tr.paid||tr.departed!=null)return null;
 if(tr.plans412&&typeof on412==='function'&&on412())return null; /* у своих планов 412 — своя строка */
 const t=t421(),base=Z421.base!=null?Z421.base:t-1;
 if(s.country!==tr.home)return null;
 // Дёшево, без снимка: не месяц отъезда и паузы нет — строки нет (снимок — только для месяца отъезда или при паузе;
 // пауза снимается в первом же месяце).
 if(!tr.hold57&&Math.max(fin421(tr.departure),base+1)!==t)return null;
 if(tr.hold57&&t!==base+1)return null;
 // Как месяц: снять паузу ухода за питомцами (familyReviewHold270 — тогда отъезд в первом же месяце), потом
 // travelDepartureWhy52 — на копии.
 let res={why:'err',dep:fin421(tr.departure)};
 try{res=pure421(()=>{
  const x=(s.travel52.trips||[]).find(q=>q&&q.id===tr.id);if(!x)return {why:'нет'};
  let dep=fin421(x.departure);
  if(x.hold57){
   try{if(typeof familyReviewHold270==='function')familyReviewHold270();}catch(e){}
   if(x.hold57)return {why:'hold'};
   dep=Math.min(dep,base+1);
  }
  if(x.status==='requested')x.status='approved';
  return {why:typeof travelDepartureWhy52==='function'?travelDepartureWhy52(x)||'':'',dep};
 });}catch(e){res={why:'err'};}
 if(res.why)return null;
 const d=Math.max(fin421(res.dep),base+1);
 if(d!==t)return null;
 if(!approve421(tr,d))return null;
 let v=0,need=0;
 if(tr.business54){
  if(tr.journeyPaid57)return null;
  v=fin421(tr.journey57?.quote?.extra57);
  const co=s.job?.company18;
  if(!co||co.id!==tr.employer||!tr.companyPaid54&&fin421(co.budget)<fin421(tr.total53))return null;
 }else if(tr.party53){
  if(tr.partyPaid53)return null;
  v=fin421(tr.quote53?.charges?.player);
  // Остальные участники — их деньги сейчас (groupFundsWhy53 без вашей части: она — по деньгам к началу месяца ниже).
  try{for(const [id,amount] of Object.entries(tr.quote53?.charges||{})){if(id==='player')continue;const p=living(id);if(!p||parentAvailable17(p)+1e-6<fin421(amount))return null;}}catch(e){return null;}
 }else v=fin421(tr.fee);
 need=v;
 // Доплаты 275.77 (помощник по уходу, няня): обёртка travelDepartureWhy52 сверяет деньги с ними вместе.
 try{
  const ex=(typeof tripDue27577==='function'?tripDue27577(tr).reduce((n,q)=>n+fin421(q.v),0):0);
  if(ex>0)need=v+ex+(typeof sitterDue27577==='function'?fin421(sitterDue27577(tr)):0);
 }catch(e){}
 let cash=cash421();
 try{for(const r of (L&&L.out)||[])if(r&&(r.id==='elder'||/^camp307:/.test(String(r.id))))cash-=fin421(r.v);}catch(e){}
 if(!(v>=.5)||cash+1e-6<need)return null;
 return {v,city:tr.city||''};
}
// Повод близкого: плата при начале дела occasion54 (startTask05 events54) — только ближайший месяц.
function occDue421(L){
 if(!s||s.dead||s.age<18||Z421.k>1)return [];
 const out=[];
 // Повод платится после денег месяца (transaction17 без денег отменяет повод): остаток к началу + приход − обязательное.
 let cash=cash421();
 try{if(L){for(const r of L.inc||[])cash+=fin421(r?.v);for(const r of L.out||[])cash-=fin421(r?.v);}}catch(e){}
 for(const t of s.clock?.tasks||[]){
  if(!t||t.kind!=='occasion54'||t.state!=='planned')continue;
  const q=(s.events54?.invitations||[]).find(q=>q&&q.id===t.occasion54);
  if(!q||q.status!=='active'||q.paid54||q.paid||!(fin421(q.fee)>=.5))continue;
  try{if(typeof living==='function'&&!living(q.host))continue;if(q.country!==s.country||q.city!==residenceCity())continue;}catch(e){continue;}
  if(cash+1e-6<fin421(q.fee))continue;
  cash-=fin421(q.fee);
  out.push({v:fin421(q.fee),n:String(q.title||'').replace(/ · .*$/,'')});
 }
 return out;
}
if(B421.lines27514)lines27514=function(...a){
 const L=B421.lines27514.apply(this,a);
 try{
  if(on421()&&L&&!L.minor&&Array.isArray(L.out)&&!L.out.some(r=>r&&r.id==='trip421')){
   const x=tripDue421(L);
   if(x)L.out.push({id:'trip421',label:fill421(T421.tripLine,{C:x.city}),v:x.v,note:T421.tripNote,once:1});
  }
 }catch(e){console.error(e);}
 return L;
};
// Повод — в строках образа жизни 282 (обязательное, как «Занятия по записи»): дело начинается после денег месяца.
function occRows421(L){
 try{
  if(on421()&&L&&!L.minor&&Array.isArray(L.out)&&!L.out.some(r=>r&&r.id==='occ421')){
   for(const o of occDue421(L))L.out.push({id:'occ421',label:fill421(T421.occLine,{N:o.n}),v:o.v,note:T421.occNote,once:1});
  }
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return occRows421(b.apply(this,a));};
}
function due421(){
 let v=0;
 try{const L=lines27514();for(const r of (L&&L.out)||[])if(r&&(r.id==='trip421'||r.id==='occ421'))v+=fin421(r.v);}catch(e){}
 return v;
}
if(B421.monthlyBudget)monthlyBudget=function(...a){
 const b=B421.monthlyBudget.apply(this,a);
 try{
  if(b&&on421()&&s&&!s.dead&&s.age>=18&&typeof at27514==='function'&&Z421.base==null){
   const v=at27514(1,due421);
   if(v>=.5){b.cost=fin421(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;b.trip421=v;}
  }
 }catch(e){console.error(e);}
 return b;
};

// «Что изменилось» 351: поездка и повод платятся вне monthlyFinance (travelBeginMonth52, startTask05) — в «Обычный месяц»
// (plan351 — строки at27514(1, lines27514)) их строки не идут, иначе трата видна дважды (как 385).
if(typeof plan351==='function'){
 const b=plan351;
 plan351=function(...a){
  const o=b.apply(this,a);
  try{
   if(!on421())return o;
   const pre=[String(T421.tripLine).split('{')[0],String(T421.occLine).split('{')[0]];
   if(o&&Array.isArray(o.out))o.out=o.out.filter(x=>!pre.some(p=>String(x?.[0]||'').startsWith(p)));
  }catch(e){}
  return o;
 };
}

// ---------- 2. Фоновый поиск и неделя ----------
// Решает ли герой сам (382): только тогда место, на которое по неделе не выйти, в фоновый поиск не берётся — 382 его
// всё равно не примет. Живой игрок принимает такое место через окно «Неделя не сходится» — его отклики не трогаем.
function auto421(){try{return typeof on382==='function'&&!!on382();}catch(e){return false;}}
// Помещается ли место в неделю 276 (как startJob16 и 382 — weekOk420; без 420 — та же формула).
function weekFits421(v){
 try{
  if(typeof weekOk420==='function')return weekOk420(v);
  if(typeof week276!=='function'||typeof gateNumbers276!=='function'||typeof workHoursNow276!=='function')return true;
  const h=fin421(v.hours28,40)||40,road=fin421(typeof commuteFor16==='function'?commuteFor16(v):0)*10/60*Math.min(1,h/40),L=week276();
  const add=h+road-fin421(workHoursNow276(L));
  return !(add>0)||gateNumbers276(L,{label:'',hours:add,area:'work',skip:{work:true}}).fits;
 }catch(e){return true;}
}
// В фоновом поиске (bg299) место, на которое по неделе не выйти, не подходит: jobEligibility16 даёт причину.
if(typeof jobEligibility16==='function'){
 const je=jobEligibility16;
 jobEligibility16=function(v,...rest){
  const r=je.call(this,v,...rest);
  try{
   if(r&&Array.isArray(r.why)&&!r.why.length&&Z421.fit&&v&&on421()&&!s.job&&auto421()){
    // Неделя — по настоящей capacity (на время поиска её подменяет обёртка ниже).
    const fake=capacity;if(Z421.cap)capacity=Z421.cap;
    let ok=true;try{ok=weekFits421(v);}finally{capacity=fake;}
    if(!ok)r.why=[...r.why,T421.weekWhy];
   }
  }catch(e){}
  return r;
 };
}
if(B421.backgroundJobSearch78)backgroundJobSearch78=function(...a){
 if(!on421()||!s||s.job)return B421.backgroundJobSearch78.apply(this,a);
 Z421.fit=1;
 const cap=capacity,need=typeof jobSteps273!=='undefined'?fin421(jobSteps273.resume?.hours,2):2;
 // Неделя забита (учёба, уход, практика): на отклик нужен час-другой — места, которые помещаются, ищем всё равно.
 try{
  Z421.cap=cap;
  if(typeof totalHours==='function'&&capacity()<totalHours()+need)capacity=function(){return totalHours()+need+1;};
  return B421.backgroundJobSearch78.apply(this,a);
 }finally{capacity=cap;Z421.fit=null;Z421.cap=null;}
};
// «Ждали человека с опытом побольше» у курьера и выгульщика собак: опыт там не нужен — причина другая.
if(B421.reason299)reason299=function(a,...rest){
 const r=B421.reason299.call(this,a,...rest);
 try{
  if(!on421())return r;
  const p=profession16(a?.vacancy?.profession),T=jobs299Texts.why;
  if(p&&!p.required&&fin421(a.vacancy.minSkill23??p.minSkill)<=cfg421.entrySkill&&(T.exp.includes(r)||T.skill.includes(r))){
   const list=T421.why;
   return list[Math.floor(h2752('421|why|'+a.id)*list.length)%list.length];
  }
 }catch(e){}
 return r;
};

// ---------- 3. Своё дело и практика — в опыт ----------
function bizKind421(b){try{return typeof bzKind272==='function'?bzKind272(b):null;}catch(e){return null;}}
function bizExp421(){
 if(!on421()||!s||s.dead||fin421(s.age)<16)return;
 const t=t421();if(Z421.bx===t&&Z421.bxS===s)return;Z421.bx=t;Z421.bxS=s;
 let list=[];try{list=typeof ownedEnterprises168==='function'?ownedEnterprises168():[];}catch(e){list=[];}
 if(!list.length)return;
 const x=s.path16?.experience;if(!x)return;
 let room=1;
 try{if(s.job&&permission16(s.country,'work'))room-=fin421(typeof workFraction28==='function'?workFraction28():1);}catch(e){}
 // Практика 343 этого месяца уже дала стаж — вместе не больше месяца.
 if(Z421.pr&&Z421.pr.t===t&&Z421.pr.s===s)room-=fin421(Z421.pr.f);
 if(!(room>0))return;
 const C=cfg421.biz;
 for(const b of list){
  if(!b||b.status!=='active'||!(room>0))continue;
  const fr=Math.min(room,fin421(C.mode[b.mode263]??C.mode.partial));if(!(fr>0))continue;
  room-=fr;
  const m=C.kind[bizKind421(b)]||null;
  x.total=fin421(x.total)+fr;
  if(m){
   x.fields??={};x.fields[m[0]]=fin421(x.fields[m[0]])+fr;
   if(m[1]&&typeof profession16==='function'&&profession16(m[1])){x.jobs??={};x.jobs[m[1]]=fin421(x.jobs[m[1]])+fr;}
  }
 }
}
if(B421.autonomousMonth)autonomousMonth=function(...a){
 const r=B421.autonomousMonth.apply(this,a);
 try{bizExp421();}catch(e){console.error(e);}
 return r;
};
// Практика 343: стаж в профессии шёл, а опыт направления (по нему 299 считает «насколько подходите») — нет.
if(B421.grow343)grow343=function(c,v,...rest){
 const r=B421.grow343.call(this,c,v,...rest);
 try{
  if(on421()&&v>0&&c){
   const frac=Math.min(1,fin421(c.h)/40),p=typeof profession16==='function'?profession16(c.pid):null,x=s.path16?.experience;
   if(frac>0&&p&&p.field&&x){x.fields??={};x.fields[p.field]=fin421(x.fields[p.field])+frac;}
   if(frac>0)Z421.pr={t:t421(),s,f:frac};
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 4. Прибавка за стаж ----------
function tenRate421(year){for(const [y,r] of cfg421.tenure.rates)if(year<=y)return r;return 0;}
// Верх вилки в год месяца t (как месяц: band27524Of читает s.year — год списываемого месяца).
function tenTop421(j,t){
 try{
  if(typeof band27524Of!=='function')return null;
  const y0=s.year;let y=y0;
  try{if(typeof yearAt294==='function'){const v=yearAt294(t);if(Number.isFinite(v))y=v;}}catch(e){}
  s.year=y;
  try{const b=band27524Of(j);return b&&Number.isFinite(b.max)?b.max:null;}finally{s.year=y0;}
 }catch(e){return null;}
}
// Подходит ли работа: с профессией и вилкой, не место стажёра 305 (и служба 321 — trainee305.svc321).
function tenOk421(j){return !!(j&&Number.isFinite(j.salary)&&j.salary>0&&!j.trainee305&&j.professionId&&(j.v27524||j.legacy27524));}
// Отметка без записи: старая работа — от прихода в компанию (company18.months на тике покоя T), новая — от startJob16.
function tenTag421(j,T){
 if(j?.ten421)return j.ten421;
 const m=Math.max(0,Math.floor(fin421(j?.company18?.months)));
 return {t0:T-m,n:Math.floor(m/12)};
}
// Один шаг месяца t (после индексации 294 этого месяца): годовщина t0 + 12·(n+1) ≤ t. Пока работа не подходит (стажёр,
// служба, нет вилки) — годовщины проходят без прибавки (n догоняет), чтобы после ординатуры не выплатить их разом.
function tenStepAt421(j,sal,tag,t,ok){
 let n=fin421(tag.n);const t0=fin421(tag.t0),steps=[];
 const good=ok==null?tenOk421(j):ok;
 for(let g=0;g<4;g++){
  const at=t0+12*(n+1);if(at>t)break;
  n++;
  if(!good)continue;
  const r=tenRate421(n);if(!(r>0))continue;
  const top=tenTop421(j,t);
  if(top==null||sal>=top)continue;
  const nv=Math.min(Math.round(sal*(1+r)),Math.max(sal,Math.round(top)));
  if((nv-sal)/sal*100>=cfg421.tenure.minPct){steps.push({at,year:n,from:sal,to:nv,top:nv>=Math.round(top)});sal=nv;}
 }
 return {sal,tag:{t0,n},steps};
}
// Есть ли годовщина в (T, t] — для пометки прогноза.
function tenAhead421(j,T,t){
 const z=tenTag421(j,T),out=[];
 for(let n=fin421(z.n)+1;n<fin421(z.n)+20;n++){const at=fin421(z.t0)+12*n;if(at<=T)continue;if(at>t)break;if(tenRate421(n)>0)out.push(at);}
 return out;
}
if(B421.startJob16)startJob16=function(...a){
 const before=s?.job;
 const r=B421.startJob16.apply(this,a);
 try{if(on421()&&s?.job&&s.job!==before&&!s.job.ten421)s.job.ten421={t0:t421(),n:0};}catch(e){}
 return r;
};
function tenWho421(n){return n===1?T421.tenYear1:(typeof years==='function'?years(n):n+' лет');}
// Месяц: после индексации 294 (обёртка salaryStep294 — её зовёт monthlyFinance 294 до денег). Тик уже T+1: отметка —
// от тика покоя T (как прогноз).
function tenStep421(){
 const j=s?.job;if(!j||!on421()||s.dead)return;
 const t=t421(),tag=tenTag421(j,t-1);
 const x=tenStepAt421(j,j.salary,tag,t);
 j.ten421=x.tag;
 if(!x.steps.length)return;
 j.salary=x.sal;
 const last=x.steps[x.steps.length-1],first=x.steps[0];
 // В «Историю» — не каждый год: в первые годы и когда упёрлись в верх вилки (мимо «6 за 10 лет»).
 if(!(cfg421.tenure.rec.includes(last.year)||last.top))return;
 let who='';try{who=j.employer||j.company18?.name||'';}catch(e){}
 ctx421(()=>log(T421.tenTitle,fill421(T421.tenText,{Y:tenWho421(last.year),W:who||j.title||'',A:nb421(first.from),B:nb421(last.to)})+(last.top?T421.tenTop:''),'Карьера'));
}
if(B421.salaryStep294)salaryStep294=function(...a){
 const r=B421.salaryStep294.apply(this,a);
 try{tenStep421();}catch(e){console.error(e);}
 return r;
};
// Прогноз и monthlyBudget: месяц за месяцем, как в ходе месяца — индексация 294 этого месяца (salarySim294 на s.job со
// всеми обёртками), затем годовщина (верх вилки — по году месяца). Без годовщины в окне — как было (только 294).
if(B421.withSteps294)withSteps294=function(t,fn,...rest){
 const j=s?.job;
 if(!on421()||!j||!s.clock)return B421.withSteps294.call(this,t,fn,...rest);
 let T=s.clock.ticks;try{if(typeof rest294Now==='function')T=rest294Now().T;}catch(e){}
 const tag0=tenTag421(j,T);
 if(fin421(tag0.t0)+12*(fin421(tag0.n)+1)>t)return B421.withSteps294.call(this,t,fn,...rest);
 const keep=[j.salary,j.idx294,j.ten421],kT=j.trainee305;
 return B421.withSteps294.call(this,t,()=>{
  const kb=[j.salary,j.idx294,j.ten421];
  try{
   if(tenOk421(j)){
    // Место стажёра 305 / служба 321, переведённое обёрткой 305/321 к тику t: до конца срока годовщины без прибавки.
    const end=kT?fin421(kT.until)+fin421(kT.svc321?.m):-Infinity;
    if(!kT){j.salary=keep[0];if(keep[1]===undefined)delete j.idx294;else j.idx294=keep[1];}
    let tag=tag0;
    for(let m=T+1;m<=t;m++){
     if(!kT&&typeof salarySim294==='function'){const x=salarySim294(j,m);if(Number.isFinite(x?.sal))j.salary=x.sal;if(x?.tag)j.idx294=x.tag;}
     const y=tenStepAt421(j,j.salary,tag,m,m<end?false:null);j.salary=y.sal;tag=y.tag;
    }
    j.ten421=tag;
   }else j.ten421=tenStepAt421(j,j.salary,tag0,t).tag;
   return fn();
  }finally{
   j.salary=kb[0];if(kb[1]===undefined)delete j.idx294;else j.idx294=kb[1];
   if(kb[2]===undefined)delete j.ten421;else j.ten421=kb[2];
  }
 },...rest);
};
// Будет ли прибавка в годовщину at: зарплата прогноза в этот месяц со стажем и без него (при упоре в вилку — нет).
function tenUp421(j,at){
 try{
  const k=at-t421();if(k<1)return false;
  const w=at27514(k,()=>s.job?.salary);
  const keep=j.ten421;let wo;
  try{j.ten421={t0:at,n:0};wo=at27514(k,()=>s.job?.salary);}finally{if(keep===undefined)delete j.ten421;else j.ten421=keep;}
  return Number.isFinite(w)&&Number.isFinite(wo)&&w>wo+.5;
 }catch(e){return false;}
}
if(B421.forecast27514)forecast27514=function(...a){
 const out=B421.forecast27514.apply(this,a);
 try{
  const j=s?.job;
  if(on421()&&Array.isArray(out)&&j&&tenOk421(j)){
   // Пометка — только если прибавка будет: тот же расчёт, что строка месяца (at27514 → withSteps294).
   for(const at of tenAhead421(j,t421(),t421()+out.length)){
    const row=out.find(r=>r&&r.tick===at);if(!row||!Array.isArray(row.notes))continue;
    if(tenUp421(j,at))row.notes.push(T421.tenNote);
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Надпись фонового поиска (jobs299 searchBlock2732) — правдой: у живого игрока забитая неделя поиск не останавливает
// (отклики уходят, место — через «Неделя не сходится»); у героя 382, когда в неделю не помещается даже подработка, —
// откликов не будет.
if(typeof searchBlock2732==='function'){
 const b=searchBlock2732;
 searchBlock2732=function(...args){
  let html=b.apply(this,args);
  try{
   if(!on421()||!s||s.job)return html;
   const x=path16(),C=jobs299Cfg;
   if(!x.search||s.age<16||s.age>=67||x.jobApplications.some(a=>['offered','accepted'].includes(a.status))||bgLive299(x)>=C.k)return html;
   let state='';
   if(auto421()&&!weekFits421({hours28:10,format:'office'}))state=T421.searchNone;
   else if(capacity()<=totalHours()){
    const inv=x.jobApplications.filter(a=>a.status==='interview').length;
    state='следующая проверка '+inMonth273(Math.max(s.clock.ticks+1,(x.lastSearch??-99)+C.cycle))+(inv?'; ждут ответа приглашения на собеседование: '+inv:'')+T421.searchFull;
   }
   if(state)html=html.replace(/(<b>Фоновый поиск: включён<\/b>) · [^<]*(<br>)/,'$1 · '+esc(state)+'$2');
  }catch(e){console.error(e);}
  return html;
 };
}
