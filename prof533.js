'use strict';
// 533 «Предельный возраст службы, рейсы моряка и пилота». Числа и тексты — prof533-data.js, что сделано и что нет —
// CHANGES-533.txt.
// 1. Предельный возраст: у силовых 488 и у пилота и бортпроводника 489 работа кончается сама в начале месяца после дня
//    рождения, в который исполнилось limit533[страна места работы][профессия] лет (begin533 снаружи monthlyFinance, до
//    денег) — запись в experience.employment {type:'redundancy', reason:'age533'} (поиск 305, пособие 283, «Трудовая
//    история» 415), запись «Конец службы · …» / «Последний рейс · …». Срок — чистая due533(): «якорь» — тик, в который
//    герою было бы 0 месяцев (life-константа, s.prof533.a — пишет только месяц, до него — по часам), + 12·предел + 1.
//    Прогноз и monthlyBudget — обёртка contractEnds27530 (как 315 и 353), индексация 294 — до срока, пособие 283 —
//    lossReason283. Нанять старше предела нельзя — причина у вакансии (jobEligibility16, jobs299Base).
// 2. Рейсы: моряк торгового флота — по кругу месяцы в море и дома (sea533(t) — чистая, по образцу вахты 500): где герой —
//    heroAt278 (at 'sea533'), heroBlock278, heroAway278, away0_416 (why 'sea533'), heroAway341; без городских событий 99 и
//    заметок 105 в море; неделя 276 — подпись строки работы и jobHours27516, усталость месяца (monthWeek276); командировок
//    275.77 «Дальний рейс» у моряка нет — его рейсы и так в этом круге. Пилот и бортпроводник — подпись недели и усталость
//    ночёвок (их дальние рейсы — прежние командировки 275.77). Зарплата, часы и деньги не меняются.
// Под navigator.webdriver всё — только с window.__prof533On (без флага s побайтово как без файлов).
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.
const B533={};
for(const k of ['monthlyFinance','contractEnds27530','lossReason283','forecast27514','salarySim294','jobEligibility16',
 'whyWork415','heroAt278','heroBlock278','heroAway278','heroAway341','away0_416','lineLabelWork276','jobHours27516',
 'monthWeek276','localEvent99','lifeNote105','businessEligible54'])
 B533[k]=typeof window[k]==='function'?window[k]:null;
B533.jobs299=typeof jobs299Base!=='undefined'&&jobs299Base&&typeof jobs299Base.jobEligibility16==='function'?jobs299Base.jobEligibility16:null;
function on533(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__prof533On;}catch(e){return false;}}
function t533(){return s?.clock?.ticks??0;}
function fin533(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function fill533(t,o){let r=String(t??'');for(const [k,v] of Object.entries(o||{}))if(v!=null)r=r.split('{'+k+'}').join(String(v));return r;}
function cap533(t){t=String(t||'');return t?t[0].toUpperCase()+t.slice(1):t;}
function yrs533(n){try{return years(n);}catch(e){return n+' лет';}}
function inCc533(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}catch(e){return 'в '+cc;}}
const Z533={endT:null};

// ---------- 1. Предельный возраст ----------
function jobCc533(j){return j?.workplace?.country||s?.country;}
function lim533(pid,cc){try{const r=limit533[cc];const v=r?r[pid]:null;return Number.isFinite(v)&&v>0?v:null;}catch(e){return null;}}
function kind533(pid){return cfg533.fly.includes(pid)?'fly':cfg533.svc.includes(pid)?'svc':null;}
function ageM533(){return fin533(s?.age)*12+((fin533(s?.clock?.month)-fin533(s?.birthMonth??0))%12+12)%12;}
// Тик «как в покое», которому соответствует s.clock.month: в покое — сам тик; внутри хода месяца (тик уже новый, месяц
// прежний — mark307 307) и внутри прогноза at27514 (тик T+k, месяц m0+k−1 — base93 275.93) — на один меньше.
function ref533(){
 let r=t533();
 try{if(typeof base93!=='undefined'&&base93!=null)r--;}catch(e){}
 try{if(typeof inMonth307==='function'&&inMonth307())r--;}catch(e){}
 return r;
}
// Якорь — тик, в который герою было бы ровно 0 месяцев: месяц пишет точное значение (s.prof533.a), до первого месяца —
// по часам (ref533). Возраст в месяцах на тике t = t − якорь.
function anchor533(){const a=s?.prof533?.a;return Number.isFinite(a)?a:ref533()-ageM533();}
// Тик, с которого работы нет: месяц после дня рождения, в который исполнилось L лет (в тот месяц зарплата ещё есть).
function due533(j){
 j=j||s?.job;if(!j)return null;
 const L=lim533(j.professionId,jobCc533(j));if(!L)return null;
 return anchor533()+12*L+1;
}
function ends533(){
 try{if(!on533()||!s||s.dead||!s.job)return false;const d=due533(s.job);return d!=null&&t533()>=d;}catch(e){return false;}
}
function pension533(){
 try{
  if(typeof grant488!=='function'||!(typeof svc488!=='undefined'&&svc488.has))return false;
  return !!grant488();
 }catch(e){return false;}
}
function endJob533(){
 const j=s.job,T=t533(),pid=j.professionId,cc=jobCc533(j),k=kind533(pid)||'svc',L=lim533(pid,cc),co=j.company18||null;
 try{path16().experience.employment.push({employerId:co?.id,title:j.title,profession:pid||null,end:T,type:'redundancy',reason:'age533',companyHistory:co?.history});}catch(e){console.error(e);}
 try{s.flags.lastSalary=j.salary;s.flags.lastSalaryCountry=s.country;}catch(e){}
 s.job=null;s.workHours=null;
 const R=T533.rec,C=inCc533(cc),A=yrs533(L);
 let text=k==='fly'?(pid==='pilot'?fill533(R.pilotText,{A,C:cap533(C)}):fill533(R.faText,{A,C})):fill533(R.svcText,{A,C});
 if(k==='svc'&&pension533())text+=R.pension;
 try{log((k==='fly'?R.fly:R.svc)+' · '+(j.title||profession16(pid)?.title||''),text,'Работа');}catch(e){console.error(e);}
}
// Начало месяца, до денег: якорь (тик уже новый, месяц прежний — точный «покой» на тике−1) и конец работы.
function begin533(){
 if(!on533()||!s||s.dead||!s.clock)return;
 s.prof533??={v:533};
 s.prof533.a=(t533()-1)-ageM533();
 if(s.job&&ends533())endJob533();
}
try{if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['must',{g:'Работа',re:/^(Конец службы|Последний рейс) · /}]);}catch(e){}
try{if(typeof lost305!=='undefined'&&lost305 instanceof Set)lost305.add('age533');}catch(e){}

if(B533.monthlyFinance)monthlyFinance=function(...args){
 try{begin533();}catch(e){console.error(e);}
 return B533.monthlyFinance.apply(this,args);
};
if(B533.contractEnds27530)contractEnds27530=function(...args){
 if(B533.contractEnds27530.apply(this,args))return true;
 const e=ends533();if(e)Z533.endT=t533();
 return e;
};
// Пособие 283: месяц без работы, которую прогноз убрал (withoutJob27530), — «не по своей воле».
if(B533.lossReason283)lossReason283=function(since,...rest){
 try{
  const e=typeof employment283==='function'?employment283().filter(e=>e&&Number.isFinite(e.end)&&e.end>=since).at(-1):null;
  if(on533()&&!e&&!s.job&&Z533.endT===t533())return 'fired';
 }catch(err){console.error(err);}
 return B533.lossReason283.call(this,since,...rest);
};
if(B533.forecast27514)forecast27514=function(...args){
 const out=B533.forecast27514.apply(this,args);
 try{
  if(on533()&&s?.job&&Array.isArray(out)){
   const d=due533(s.job);
   if(d!=null)for(const row of out)if(row.tick===Math.max(d,t533()+1)){row.notes?.push(T533.forecast[kind533(s.job.professionId)||'svc']);break;}
  }
 }catch(e){console.error(e);}
 return out;
};
// Индексация 294 в прогнозе — до месяца конца работы (как 315 и 353).
if(B533.salarySim294)salarySim294=function(j,t,...rest){
 try{if(on533()&&j&&j===s?.job){const d=due533(j);if(d!=null&&t>=d)return B533.salarySim294.call(this,j,d-1,...rest);}}catch(e){console.error(e);}
 return B533.salarySim294.call(this,j,t,...rest);
};
// Нанять на работу с пределом, когда возраст его уже достиг, — нельзя.
function hire533(r,v){
 try{
  if(!on533()||!r||!Array.isArray(r.why)||!v||!s)return r;
  if(s.job&&s.job.professionId===v.profession)return r;
  const cc=v.country||v.workplace?.country||s.country,L=lim533(v.profession,cc);
  if(L&&fin533(s.age)>=L){const w=fill533(T533.why,{C:inCc533(cc),A:yrs533(L)});if(!r.why.includes(w))r.why.push(w);}
 }catch(e){console.error(e);}
 return r;
}
if(B533.jobEligibility16)jobEligibility16=function(v,...rest){return hire533(B533.jobEligibility16.call(this,v,...rest),v);};
if(B533.jobs299)jobs299Base.jobEligibility16=function(v,...rest){return hire533(B533.jobs299.call(this,v,...rest),v);};
if(B533.whyWork415)whyWork415=function(e,...rest){
 try{if(e&&e.reason==='age533')return T533.workWhy;}catch(err){}
 return B533.whyWork415.call(this,e,...rest);
};

// ---------- 2. Рейсы моряка, пилота и бортпроводника ----------
function off533(t){
 try{
  if(typeof leaveNow302==='function'&&leaveNow302(t))return true;
  if(typeof parentalLeave54==='function'&&parentalLeave54('player'))return true;
  if(typeof sickMonth284==='function'&&fin533(sickMonth284(t)?.days)>0)return true;
 }catch(e){}
 return false;
}
function atWork533(t){return !!s&&!s.dead&&!!s.job&&fin533(s.age)>=16&&!off533(t);}
function h533(k){try{return typeof h2752==='function'?h2752('533|'+k):.5;}catch(e){return .5;}}
// Моряк: null — не моряк или не на работе (или и без того не дома в этот месяц: поездка, служба, стража, лечение —
// прежняя heroAt278 до 533); иначе {k:'sea', on — в море, until — тик, когда вернётся}.
function sea533(t){
 if(!on533()||!s||s.dead||!s.job||!cfg533.sea.prof.includes(s.job.professionId))return null;
 const T=Number.isFinite(t)?t:t533();
 if(!atWork533(T))return null;
 try{const b=B533.heroAt278?B533.heroAt278(T):null;if(b&&b.at&&b.at!=='home')return null;}catch(e){}
 const C=cfg533.sea.cycle,O=cfg533.sea.on,ph=Math.floor(h533('sea|'+(s.job.employer||'')+'|'+(s.job.company18?.id||''))*C)%C;
 const inS=x=>((x+ph)%C+C)%C<O;
 if(!inS(T))return {k:'sea',on:false,until:null};
 let u=T+1;while(u<T+C&&inS(u))u++;
 return {k:'sea',on:true,until:u};
}
function seaNow533(t){const v=sea533(t);return v&&v.on?v:null;}
function fly533(){return on533()&&!!s&&!!s.job&&cfg533.fly.includes(s.job.professionId)&&atWork533(t533());}
window.sea533=sea533;window.due533=due533;window.lim533=lim533;

if(B533.heroAt278)heroAt278=function(tick,...a){
 const b=B533.heroAt278.call(this,tick,...a);
 try{
  if(on533()&&b&&b.at==='home'){
   const t=tick==null?t533():tick,v=seaNow533(t);
   if(v)return {at:'sea533',kind:'sea',until:v.until,text:fill533(T533.at.sea,{W:typeof when278==='function'?when278(v.until):''})};
  }
 }catch(e){console.error(e);}
 return b;
};
function atSea533(tick){try{const h=heroAt278(tick);return h&&h.at==='sea533'?h:null;}catch(e){return null;}}
if(B533.heroBlock278)heroBlock278=function(tick,...a){const h=on533()?atSea533(tick):null;return h?h.text:B533.heroBlock278.call(this,tick,...a);};
if(B533.heroAway278)heroAway278=function(tick,...a){const h=on533()?atSea533(tick):null;return h?h.text:B533.heroAway278.call(this,tick,...a);};
if(B533.away0_416){
 away0_416=function(t,...a){
  const A=B533.away0_416.call(this,t,...a);
  if(A)return A;
  try{const v=on533()?seaNow533(Number.isFinite(t)?t:t533()):null;if(v)return {why:'sea533',until:v.until,k:'sea'};}catch(e){console.error(e);}
  return A;
 };
 window.away0_416=away0_416;
}
try{
 if(typeof T416==='object'&&T416){
  if(T416.where&&!('sea533' in T416.where))Object.defineProperty(T416.where,'sea533',{configurable:true,enumerable:false,get(){return T533.where.sea;}});
  if(T416.bd?.winText&&!('sea533' in T416.bd.winText))Object.defineProperty(T416.bd.winText,'sea533',{configurable:true,enumerable:false,get(){return T533.bdWin.sea;}});
 }
}catch(e){console.error(e);}
// Встречи с детьми по графику 341: рейс — уважительная причина.
if(B533.heroAway341)heroAway341=function(...a){
 const r=B533.heroAway341.apply(this,a);
 try{if(r==='away'&&on533()&&atSea533(t533()))return 'ok';}catch(e){}
 return r;
};
function seaMonth533(){return on533()&&!!s&&!s.dead&&!!atSea533(t533());}
if(B533.localEvent99)localEvent99=function(...a){if(seaMonth533())return;return B533.localEvent99.apply(this,a);};
if(B533.lifeNote105)lifeNote105=function(...a){if(seaMonth533())return;return B533.lifeNote105.apply(this,a);};
// Командировок «Дальний рейс» 275.77 у моряка нет: его рейсы — этот круг.
if(B533.businessEligible54)businessEligible54=function(...a){
 try{if(on533()&&s?.job&&cfg533.sea.prof.includes(s.job.professionId))return false;}catch(e){}
 return B533.businessEligible54.apply(this,a);
};
function tail533(t){
 const v=sea533(t);
 if(v)return v.on?T533.line.sea:T533.line.home;
 return fly533()?T533.line.fly:'';
}
if(B533.lineLabelWork276)lineLabelWork276=function(...a){
 const r=B533.lineLabelWork276.apply(this,a);
 try{return r+tail533(t533());}catch(e){return r;}
};
if(B533.jobHours27516)jobHours27516=function(...a){
 const r=B533.jobHours27516.apply(this,a);
 try{return typeof r==='string'&&r?r+tail533(t533()):r;}catch(e){return r;}
};
if(B533.monthWeek276)monthWeek276=function(...a){
 const r=B533.monthWeek276.apply(this,a);
 try{
  if(!on533())return r;
  const m=typeof timeState276==='function'?timeState276().month:null;
  if(r&&Number.isFinite(r.fatigue)&&!(r.short||m?.short)){
   const v=sea533(t533());
   const k=v?(v.on?cfg533.sea.fat.sea:cfg533.sea.fat.home):fly533()?cfg533.flyFat:0;
   if(k){r.fatigue=+(r.fatigue+k).toFixed(3);if(m&&m.tick===t533())m.fat533=k;}
  }
 }catch(e){console.error(e);}
 return r;
};
