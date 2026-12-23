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
const Z421={k:0,base:null,bx:-1,fit:null,cap:null};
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
// Что спишет travelBeginMonth52 в месяц тика t (только первая живая поездка — travelActive52).
function tripDue421(){
 if(!s||s.dead||s.age<18||!s.travel52)return null;
 const tr=(s.travel52.trips||[]).find(x=>x&&['planned','requested','approved','away'].includes(x.status));
 if(!tr||tr.status==='away'||tr.paid||tr.departed!=null)return null;
 if(tr.plans412&&typeof on412==='function'&&on412())return null; /* у своих планов 412 — своя строка */
 const t=t421(),base=Z421.base!=null?Z421.base:t-1,d=Math.max(fin421(tr.departure),base+1);
 if(d!==t)return null;
 try{if(tr.hold57||typeof held27577==='function'&&held27577(tr))return null;}catch(e){return null;}
 if(!approve421(tr,d))return null;
 if(s.country!==tr.home)return null;
 let v=0;
 if(tr.business54){if(tr.journeyPaid57)return null;v=fin421(tr.journey57?.quote?.extra57);}
 else if(tr.party53){
  if(tr.partyPaid53)return null;
  v=fin421(tr.quote53?.charges?.player);
  // Остальные участники — их деньги сейчас (groupFundsWhy53 без вашей части: она — по деньгам к началу месяца ниже).
  try{for(const [id,amount] of Object.entries(tr.quote53?.charges||{})){if(id==='player')continue;const p=living(id);if(!p||parentAvailable17(p)+1e-6<fin421(amount))return null;}}catch(e){return null;}
 }else v=fin421(tr.fee);
 if(!(v>=.5)||cash421()+1e-6<v)return null;
 return {v,city:tr.city||''};
}
// Повод близкого: плата при начале дела occasion54 (startTask05 events54) — только ближайший месяц.
function occDue421(){
 if(!s||s.dead||s.age<18||Z421.k>1)return [];
 const out=[];
 for(const t of s.clock?.tasks||[]){
  if(!t||t.kind!=='occasion54'||t.state!=='planned')continue;
  const q=(s.events54?.invitations||[]).find(q=>q&&q.id===t.occasion54);
  if(!q||q.status!=='active'||q.paid54||q.paid||!(fin421(q.fee)>=.5))continue;
  try{if(typeof living==='function'&&!living(q.host))continue;if(q.country!==s.country||q.city!==residenceCity())continue;}catch(e){continue;}
  out.push({v:fin421(q.fee),n:String(q.title||'').replace(/ · .*$/,'')});
 }
 return out;
}
if(B421.lines27514)lines27514=function(...a){
 const L=B421.lines27514.apply(this,a);
 try{
  if(on421()&&L&&!L.minor&&Array.isArray(L.out)&&!L.out.some(r=>r&&r.id==='trip421')){
   const x=tripDue421();
   if(x)L.out.push({id:'trip421',label:fill421(T421.tripLine,{C:x.city}),v:x.v,note:T421.tripNote,once:1});
  }
 }catch(e){console.error(e);}
 return L;
};
// Повод — в строках образа жизни 282 (обязательное, как «Занятия по записи»): дело начинается после денег месяца.
function occRows421(L){
 try{
  if(on421()&&L&&!L.minor&&Array.isArray(L.out)&&!L.out.some(r=>r&&r.id==='occ421')){
   for(const o of occDue421())L.out.push({id:'occ421',label:fill421(T421.occLine,{N:o.n}),v:o.v,note:T421.occNote,once:1});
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
 try{const x=tripDue421();if(x)v+=x.v;}catch(e){}
 try{for(const o of occDue421())v+=o.v;}catch(e){}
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

// ---------- 2. Фоновый поиск и неделя ----------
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
   if(r&&Array.isArray(r.why)&&!r.why.length&&Z421.fit&&v&&on421()&&!s.job){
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
 const t=t421();if(Z421.bx===t)return;Z421.bx=t;
 let list=[];try{list=typeof ownedEnterprises168==='function'?ownedEnterprises168():[];}catch(e){list=[];}
 if(!list.length)return;
 const x=s.path16?.experience;if(!x)return;
 let room=1;
 try{if(s.job&&permission16(s.country,'work'))room-=fin421(typeof workFraction28==='function'?workFraction28():1);}catch(e){}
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
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 4. Прибавка за стаж ----------
function tenRate421(year){for(const [y,r] of cfg421.tenure.rates)if(year<=y)return r;return 0;}
function tenTop421(j,sal){
 try{
  if(typeof band27524Of!=='function')return null;
  const keep=j.salary;j.salary=sal;
  try{const b=band27524Of(j);return b&&Number.isFinite(b.max)?b.max:null;}finally{j.salary=keep;}
 }catch(e){return null;}
}
function tenOk421(j){return !!(j&&Number.isFinite(j.salary)&&j.salary>0&&!j.trainee305&&!j.svc321&&j.professionId&&(j.v27524||j.legacy27524));}
// Зарплата и отметка на тике t: годовщины t0 + 12·(n+1) ≤ t (чистая функция: та же, что поставит месяц).
function tenSim421(j,t){
 const z=j?.ten421;if(!z||!tenOk421(j))return {sal:j?.salary,tag:z,steps:[]};
 let n=fin421(z.n),sal=j.salary;const steps=[];
 for(let g=0;g<4;g++){
  const at=fin421(z.t0)+12*(n+1);if(at>t)break;
  n++;const r=tenRate421(n);
  if(r>0){
   const top=tenTop421(j,sal);
   if(top!=null&&sal<top){
    const nv=Math.min(Math.round(sal*(1+r)),Math.max(sal,Math.round(top)));
    if((nv-sal)/sal*100>=cfg421.tenure.minPct){steps.push({at,year:n,from:sal,to:nv,top:nv>=Math.round(top)});sal=nv;}
   }
  }
 }
 return {sal,tag:{t0:fin421(z.t0),n},steps};
}
function tenInit421(j,t){
 if(!j||j.ten421)return;
 const m=Math.max(0,Math.floor(fin421(j.company18?.months)));
 j.ten421={t0:t-m,n:Math.floor(m/12)};
}
if(B421.startJob16)startJob16=function(...a){
 const before=s?.job;
 const r=B421.startJob16.apply(this,a);
 try{if(on421()&&s?.job&&s.job!==before&&!s.job.ten421)s.job.ten421={t0:t421(),n:0};}catch(e){}
 return r;
};
// Месяц: после индексации 294 (обёртка salaryStep294 — её зовёт monthlyFinance 294 до денег).
function tenStep421(){
 const j=s?.job;if(!j||!on421()||s.dead)return;
 const t=t421();
 if(!j.ten421){tenInit421(j,t);return;}
 const x=tenSim421(j,t);
 if(!x.steps.length){if(x.tag)j.ten421=x.tag;return;}
 j.salary=x.sal;j.ten421=x.tag;
 const last=x.steps[x.steps.length-1],first=x.steps[0];
 let who='';try{who=j.employer||j.company18?.name||'';}catch(e){}
 ctx421(()=>log(T421.tenTitle,fill421(T421.tenText,{Y:last.year,W:who||j.title||'',A:nb421(first.from),B:nb421(last.to)})+(last.top?T421.tenTop:''),'Карьера'));
}
salaryStep294=function(...a){
 const r=B421.salaryStep294?B421.salaryStep294.apply(this,a):undefined;
 try{tenStep421();}catch(e){console.error(e);}
 return r;
};
if(B421.withSteps294)withSteps294=function(t,fn){
 return B421.withSteps294.call(this,t,()=>{
  const j=s?.job;
  if(!on421()||!j||!j.ten421)return fn();
  const keep=[j.salary,j.ten421];
  try{const x=tenSim421(j,t);j.salary=x.sal;j.ten421=x.tag;return fn();}
  finally{j.salary=keep[0];j.ten421=keep[1];}
 });
};
if(B421.forecast27514)forecast27514=function(...a){
 const out=B421.forecast27514.apply(this,a);
 try{
  const j=s?.job;
  if(on421()&&Array.isArray(out)&&j?.ten421){
   const x=tenSim421(j,t421()+out.length);
   for(const st of x.steps){const row=out.find(r=>r&&r.tick===st.at);if(row&&Array.isArray(row.notes))row.notes.push(T421.tenNote);}
  }
 }catch(e){console.error(e);}
 return out;
};
